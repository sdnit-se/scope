use std::future::IntoFuture;
use std::io::Write;
use std::process::ExitCode;
use std::sync::Arc;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use axum::http::StatusCode;
use axum::routing::get;

use model::Object;
use ops::{Registry, schema_document};
use serve::{Admit, Gate, router, version};
use store::Store;
use tokio::signal::unix::{SignalKind, signal};
use tokio::sync::Notify;
use tracing::Level;
use tracing_subscriber::filter::filter_fn;
use tracing_subscriber::layer::SubscriberExt;
use tracing_subscriber::util::SubscriberInitExt;
use tracing_subscriber::{Layer, fmt};

const GRACE: Duration = Duration::from_secs(45);

fn variable(name: &str) -> Option<String> {
    std::env::var(name).ok().filter(|value| !value.trim().is_empty())
}

fn required(name: &str) -> Result<String, String> {
    variable(name).ok_or(format!("{name} must be set"))
}

fn file(name: &str) -> Result<String, String> {
    let text = std::fs::read_to_string(required(name)?)
        .map_err(|_| format!("{name} names a file that cannot be read"))?;
    Some(text.trim().to_owned()).filter(|text| !text.is_empty()).ok_or(format!("{name} is empty"))
}

fn secret(name: &str) -> Result<Option<String>, String> {
    variable(name).map(|_| file(name)).transpose()
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(u64::MAX, |since| since.as_secs())
}

async fn api() -> Result<(), String> {
    let password = secret("SCOPE_DATABASE_PASSWORD_FILE")?;
    let store = Store::connect(&required("SCOPE_DATABASE_URL")?, password.as_deref()).await?;
    let signing_in = store.clone();
    let idle: Arc<str> =
        variable("SESSION_IDLE_TIMEOUT").unwrap_or_else(|| "30d".to_owned()).into();
    let admit: Admit = Arc::new(move |token| {
        let (store, idle) = (signing_in.clone(), idle.clone());
        Box::pin(async move {
            twenty::sign_in::actor(&store, &token, now(), &idle, &Object::NAMES).await
        })
    });
    let origin = variable("SCOPE_ORIGIN").map(|origin| origin.trim_end_matches('/').to_owned());
    let operations = crm::operations().into_iter().map(|op| op.bind(store.clone())).collect();
    let registry = Registry {
        name: "scope",
        instructions: "Scope is Shebang's CRM. Find people with people.find and change one with people.update.",
        operations,
    };
    let health = store.clone();
    let healthz = get(move || {
        let store = health.clone();
        async move {
            match tokio::time::timeout(Duration::from_secs(2), store.readable()).await {
                Ok(true) => StatusCode::OK,
                _ => StatusCode::SERVICE_UNAVAILABLE,
            }
        }
    });
    let address = variable("SCOPE_LISTEN").unwrap_or_else(|| "127.0.0.1:8791".to_owned());
    let listener = tokio::net::TcpListener::bind(&address)
        .await
        .map_err(|error| format!("SCOPE_LISTEN {address} cannot be bound: {error}"))?;
    tracing::info!(address, "listening");
    let app = router(registry, Gate { admit, origin })
        .route("/healthz", healthz)
        .route("/version", version(variable("SCOPE_REVISION")));
    let mut terminate = signal(SignalKind::terminate()).map_err(|error| error.to_string())?;
    let stopping = Arc::new(Notify::new());
    let stopped = stopping.clone();
    let serving = axum::serve(listener, app)
        .with_graceful_shutdown(async move { stopped.notified().await })
        .into_future();
    tokio::select! {
        answer = serving => answer.map_err(|error| error.to_string()),
        () = async {
            tokio::select! { _ = terminate.recv() => {}, _ = tokio::signal::ctrl_c() => {} }
            tracing::info!("stopping");
            stopping.notify_one();
            tokio::time::sleep(GRACE).await;
        } => Err(format!("requests still running after {} s were cut", GRACE.as_secs())),
    }
}

#[tokio::main]
async fn main() -> ExitCode {
    let ours = filter_fn(|meta| {
        let target = meta.target();
        ["scope", "ops", "serve", "store"].iter().any(|name| {
            target.strip_prefix(name).is_some_and(|rest| rest.is_empty() || rest.starts_with("::"))
        }) || *meta.level() <= Level::WARN
    });
    tracing_subscriber::registry().with(fmt::layer().json().with_filter(ours)).init();
    let answer = match std::env::args().nth(1).as_deref() {
        Some("api") => api().await,
        Some("migrate") => {
            async {
                let password = secret("SCOPE_ADMIN_DATABASE_PASSWORD_FILE")?;
                let server = secret("SCOPE_DATABASE_PASSWORD_FILE")?;
                let url = required("SCOPE_ADMIN_DATABASE_URL")?;
                store::migrate(&url, password.as_deref(), server.as_deref()).await
            }
            .await
        }
        Some("schema") => writeln!(std::io::stdout(), "{:#}", schema_document(&crm::operations()))
            .map_err(|error| error.to_string()),
        _ => Err("usage: scope api | scope migrate | scope schema".to_owned()),
    };
    match answer {
        Ok(()) => ExitCode::SUCCESS,
        Err(reason) => {
            tracing::error!(reason, "stopped");
            ExitCode::FAILURE
        }
    }
}
