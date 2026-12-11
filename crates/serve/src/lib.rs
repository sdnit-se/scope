use std::borrow::Cow;
use std::future::Future;
use std::pin::Pin;
use std::sync::Arc;

use axum::extract::{Path, Request, State};
use axum::http::HeaderMap;
use axum::http::StatusCode;
use axum::http::header::{AUTHORIZATION, COOKIE, ORIGIN};
use axum::http::request::Parts;
use axum::middleware::{Next, from_fn_with_state};
use axum::response::{IntoResponse, Response};
use axum::routing::{MethodRouter, get, post};
use axum::{Extension, Json, Router};
use model::{Actor, Refusal};
use ops::{Effect, Registry};
use rmcp::model::{
    CallToolRequestParams, CallToolResponse, CallToolResult, Implementation, ListToolsResult,
    PaginatedRequestParams, ProtocolVersion, ServerCapabilities, ServerConfig, Tool,
    ToolAnnotations,
};
use rmcp::service::{RequestContext, RoleServer};
use rmcp::transport::streamable_http_server::session::local::LocalSessionManager;
use rmcp::transport::streamable_http_server::{StreamableHttpServerConfig, StreamableHttpService};
use rmcp::{ErrorData, ServerHandler};
use serde_json::{Value, json};

pub type Admit = Arc<
    dyn Fn(String) -> Pin<Box<dyn Future<Output = Result<Actor, Refusal>> + Send>> + Send + Sync,
>;

fn refused(refusal: Refusal) -> Response {
    let status = match refusal.code.split('.').next() {
        Some("input") => StatusCode::BAD_REQUEST,
        Some("auth") => StatusCode::UNAUTHORIZED,
        Some("forbidden") => StatusCode::FORBIDDEN,
        Some("operation" | "not_found") => StatusCode::NOT_FOUND,
        Some("conflict") => StatusCode::CONFLICT,
        _ => StatusCode::INTERNAL_SERVER_ERROR,
    };
    (status, Json(refusal)).into_response()
}

#[derive(Clone)]
pub struct Gate {
    pub admit: Admit,
    pub origin: Option<String>,
}

fn session_cookie<'a>(headers: &'a HeaderMap, origin: &str) -> Option<&'a str> {
    let plain = origin.starts_with("http:");
    headers
        .get_all(COOKIE)
        .iter()
        .filter_map(|value| value.to_str().ok())
        .flat_map(|value| value.split(';'))
        .filter_map(|part| part.trim().split_once('='))
        .find(|(name, value)| {
            (*name == "__Host-twenty-session" || plain && *name == "twenty-session")
                && value.starts_with("sess_")
        })
        .map(|(_, value)| value)
}

async fn admit(State(gate): State<Gate>, mut request: Request, next: Next) -> Response {
    let headers = request.headers();
    let bearer = headers.get(AUTHORIZATION).and_then(|value| value.to_str().ok());
    let cookie = gate.origin.as_deref().and_then(|origin| {
        let sent = headers.get(ORIGIN).and_then(|value| value.to_str().ok());
        session_cookie(headers, origin).map(|token| (token, sent == Some(origin)))
    });
    let bearer = bearer.and_then(|value| value.strip_prefix("Bearer "));
    if bearer.is_some_and(|token| token.starts_with("sess_")) {
        return refused(Refusal::new(
            "auth.refused",
            "A Twenty session is accepted only as its cookie, not as a bearer token.",
        ));
    }
    let token = match (bearer, cookie) {
        (Some(token), _) | (None, Some((token, true))) => token.to_owned(),
        (None, Some((_, false))) => {
            return refused(Refusal::new(
                "forbidden",
                "Twenty's session cookie is accepted only from Scope's own origin.",
            ));
        }
        (None, None) => {
            return refused(Refusal::new(
                "auth.refused",
                "Send a Twenty session token or API key as a bearer token.",
            ));
        }
    };
    match (gate.admit)(token).await {
        Ok(actor) => {
            request.extensions_mut().insert(actor);
            next.run(request).await
        }
        Err(refusal) => refused(refusal),
    }
}

pub fn router(registry: Registry, gate: Gate) -> Router {
    let registry = Arc::new(registry);
    let mcp = Mcp(registry.clone());
    let service = StreamableHttpService::new(
        move || Ok(mcp.clone()),
        Arc::new(LocalSessionManager::default()),
        StreamableHttpServerConfig::default().with_sse_keep_alive(None),
    );
    Router::new()
        .route("/api/{name}", post(over_http))
        .with_state(registry)
        .route_service("/mcp", service)
        .layer(from_fn_with_state(gate, admit))
}

pub fn version(revision: Option<String>) -> MethodRouter {
    let answer = Json(json!({ "revision": revision }));
    get(move || std::future::ready(answer.clone()))
}

async fn over_http(
    State(registry): State<Arc<Registry>>,
    Extension(actor): Extension<Actor>,
    Path(name): Path<String>,
    Json(input): Json<Value>,
) -> Response {
    match registry.call(actor, &name, input).await {
        Ok(answer) => Json(answer).into_response(),
        Err(refusal) => refused(refusal),
    }
}

#[derive(Clone)]
struct Mcp(Arc<Registry>);

impl ServerHandler for Mcp {
    fn get_info(&self) -> ServerConfig {
        ServerConfig::new(ServerCapabilities::builder().enable_tools().build())
            .with_server_info(Implementation::new(self.0.name, env!("CARGO_PKG_VERSION")))
            .with_instructions(self.0.instructions)
    }

    fn supported_protocol_versions(&self) -> Cow<'static, [ProtocolVersion]> {
        Cow::Borrowed(&[ProtocolVersion::V_2026_07_28])
    }

    async fn list_tools(
        &self,
        _request: Option<PaginatedRequestParams>,
        _context: RequestContext<RoleServer>,
    ) -> Result<ListToolsResult, ErrorData> {
        let tools = self
            .0
            .operations
            .iter()
            .map(|operation| {
                let read = operation.effect == Effect::Read;
                Tool::new(operation.name, operation.description, operation.input.inlined.clone())
                    .with_raw_output_schema(operation.output.inlined.clone())
                    .with_annotations(
                        ToolAnnotations::new()
                            .read_only(read)
                            .destructive(false)
                            .idempotent(read)
                            .open_world(false),
                    )
            })
            .collect();
        Ok(ListToolsResult::with_all_items(tools))
    }

    async fn call_tool(
        &self,
        request: CallToolRequestParams,
        context: RequestContext<RoleServer>,
    ) -> Result<CallToolResponse, ErrorData> {
        let parts = context.extensions.get::<Parts>();
        let actor = parts.and_then(|parts| parts.extensions.get::<Actor>());
        let input = Value::Object(request.arguments.unwrap_or_default());
        let answer = match actor {
            Some(actor) => self.0.call(actor.clone(), &request.name, input).await,
            None => Err(Refusal::new("auth.refused", "Send a Twenty session token or API key.")),
        };
        Ok(match answer {
            Ok(answer) => {
                CallToolResult::structured(serde_json::from_str(answer.get()).unwrap_or_default())
            }
            Err(refusal) => CallToolResult::structured_error(json!(refusal)),
        }
        .into())
    }
}
