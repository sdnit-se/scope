use std::io::Write;
use std::process::ExitCode;

use model::{Actor, MemberId};
use ops::{Registry, schema_document};
use serve::{Key, router};
use store::Store;
use tracing::Level;
use tracing_subscriber::filter::filter_fn;
use tracing_subscriber::layer::SubscriberExt;
use tracing_subscriber::util::SubscriberInitExt;
use tracing_subscriber::{Layer, fmt};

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

async fn api() -> Result<(), String> {
    let member = required("SCOPE_AGENT_MEMBER")?
        .parse()
        .map_err(|_| "SCOPE_AGENT_MEMBER must be a workspace member id".to_owned())?;
    let key =
        Key { secret: file("SCOPE_AGENT_KEY_FILE")?, actor: Actor { member: MemberId(member) } };
    let password = match variable("SCOPE_DATABASE_PASSWORD_FILE") {
        Some(_) => Some(file("SCOPE_DATABASE_PASSWORD_FILE")?),
        None => None,
    };
    let store = Store::connect(&required("SCOPE_DATABASE_URL")?, password.as_deref()).await?;
    let operations = crm::operations().into_iter().map(|op| op.bind(store.clone())).collect();
    let registry = Registry {
        name: "scope",
        instructions: "Scope is Shebang's CRM. Find people with people.find.",
        operations,
    };
    let address = variable("SCOPE_LISTEN").unwrap_or_else(|| "127.0.0.1:8791".to_owned());
    let listener = tokio::net::TcpListener::bind(&address)
        .await
        .map_err(|error| format!("SCOPE_LISTEN {address} cannot be bound: {error}"))?;
    tracing::info!(address, "listening");
    axum::serve(listener, router(registry, key))
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .map_err(|error| error.to_string())
}

#[tokio::main]
async fn main() -> ExitCode {
    let ours = filter_fn(|meta| {
        ["scope", "ops", "serve", "store"].iter().any(|crate_name| meta.target() == *crate_name)
            || *meta.level() <= Level::WARN
    });
    tracing_subscriber::registry().with(fmt::layer().json().with_filter(ours)).init();
    let answer = match std::env::args().nth(1).as_deref() {
        Some("api") => api().await,
        Some("schema") => writeln!(std::io::stdout(), "{:#}", schema_document(&crm::operations()))
            .map_err(|error| error.to_string()),
        _ => Err("usage: scope api | scope schema".to_owned()),
    };
    match answer {
        Ok(()) => ExitCode::SUCCESS,
        Err(reason) => {
            tracing::error!(reason, "stopped");
            ExitCode::FAILURE
        }
    }
}
