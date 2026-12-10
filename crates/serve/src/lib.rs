use std::borrow::Cow;
use std::sync::Arc;

use axum::extract::{Path, Request, State};
use axum::http::StatusCode;
use axum::http::header::AUTHORIZATION;
use axum::http::request::Parts;
use axum::middleware::{Next, from_fn_with_state};
use axum::response::{IntoResponse, Response};
use axum::routing::post;
use axum::{Extension, Json, Router};
use model::{Actor, Refusal};
use ops::{Effect, Registry, Schema};
use rmcp::model::{
    CallToolRequestParams, CallToolResponse, CallToolResult, Implementation, JsonObject,
    ListToolsResult, PaginatedRequestParams, ProtocolVersion, ServerCapabilities, ServerConfig,
    Tool, ToolAnnotations,
};
use rmcp::service::{RequestContext, RoleServer};
use rmcp::transport::streamable_http_server::session::local::LocalSessionManager;
use rmcp::transport::streamable_http_server::{StreamableHttpServerConfig, StreamableHttpService};
use rmcp::{ErrorData, ServerHandler};
use serde_json::{Value, json};

pub struct Key {
    pub secret: String,
    pub actor: Actor,
}

fn refused(refusal: Refusal) -> Response {
    let status = match refusal.code.split('.').next() {
        Some("input") => StatusCode::BAD_REQUEST,
        Some("auth") => StatusCode::UNAUTHORIZED,
        Some("operation") => StatusCode::NOT_FOUND,
        _ => StatusCode::INTERNAL_SERVER_ERROR,
    };
    (status, Json(refusal)).into_response()
}

fn same(presented: &[u8], secret: &[u8]) -> bool {
    presented.len() == secret.len()
        && presented.iter().zip(secret).fold(0, |differs, (a, b)| differs | (a ^ b)) == 0
}

async fn admit(State(key): State<Arc<Key>>, mut request: Request, next: Next) -> Response {
    let presented = request.headers().get(AUTHORIZATION).and_then(|value| value.to_str().ok());
    match presented.and_then(|value| value.strip_prefix("Bearer ")) {
        Some(secret) if same(secret.as_bytes(), key.secret.as_bytes()) => {
            request.extensions_mut().insert(key.actor);
            next.run(request).await
        }
        _ => refused(Refusal::new("auth.refused", "Send the agent key as a bearer token.")),
    }
}

pub fn router(registry: Registry, key: Key) -> Router {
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
        .layer(from_fn_with_state(Arc::new(key), admit))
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

fn inlined(value: &Value, defs: &Value) -> Value {
    match value {
        Value::Object(object) => match object.get("$ref").and_then(Value::as_str) {
            Some(reference) => inlined(&defs[reference.trim_start_matches("#/$defs/")], defs),
            None => object
                .iter()
                .filter(|(key, _)| *key != "$defs")
                .map(|(key, value)| (key.clone(), inlined(value, defs)))
                .collect(),
        },
        Value::Array(items) => items.iter().map(|item| inlined(item, defs)).collect(),
        _ => value.clone(),
    }
}

fn flat(schema: &Schema) -> Arc<JsonObject> {
    let defs = schema.get("$defs").cloned().unwrap_or_default();
    match inlined(&Value::Object((**schema).clone()), &defs) {
        Value::Object(object) => Arc::new(object),
        _ => Arc::default(),
    }
}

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
                Tool::new(operation.name, operation.description, flat(&operation.input))
                    .with_raw_output_schema(flat(&operation.output))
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
        let actor = context.extensions.get::<Parts>().and_then(|parts| parts.extensions.get());
        let input = Value::Object(request.arguments.unwrap_or_default());
        let answer = match actor {
            Some(actor) => self.0.call(*actor, &request.name, input).await,
            None => Err(Refusal::new("auth.refused", "Send the agent key as a bearer token.")),
        };
        Ok(match answer {
            Ok(answer) => CallToolResult::structured(answer),
            Err(refusal) => CallToolResult::structured_error(json!(refusal)),
        }
        .into())
    }
}
