use std::time::Duration;

use model::Refusal;
use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
use sqlx::types::Uuid;
use sqlx::{Connection, PgConnection, PgPool};

mod migrate;
mod write;
pub use migrate::migrate;
pub use write::{Change, Field, Written, timestamp, write};

const WORKSPACE: &str = r"SELECT nspname::text FROM pg_namespace
WHERE nspname LIKE 'workspace\_%' AND has_schema_privilege(oid, 'USAGE')";

const WORKSPACE_ID: &str = r#"SELECT id FROM core.workspace WHERE "databaseSchema" = $1"#;

#[derive(Clone)]
pub struct Store {
    pub pool: PgPool,
    writer: PgPool,
    pub workspace: Uuid,
}

impl Store {
    pub async fn connect(url: &str, password: Option<&str>) -> Result<Self, String> {
        let unreachable = |error: sqlx::Error| format!("The database cannot be reached: {error}");
        let options = options("SCOPE_DATABASE_URL", url, password)?
            .application_name("scope")
            .options([("statement_timeout", "10000")]);
        let mut first = PgConnection::connect_with(&options).await.map_err(unreachable)?;
        let (schema, workspace) = workspace(&mut first).await?;
        first.close().await.map_err(unreachable)?;
        let options = options.options([("search_path", schema.as_str())]);
        let pool = PgPoolOptions::new()
            .max_connections(8)
            .acquire_timeout(Duration::from_secs(5))
            .connect_with(options.clone().options([("default_transaction_read_only", "on")]))
            .await
            .map_err(unreachable)?;
        let writer = PgPoolOptions::new()
            .max_connections(4)
            .acquire_timeout(Duration::from_secs(5))
            .connect_lazy_with(options);
        Ok(Self { pool, writer, workspace })
    }

    pub async fn readable(&self) -> bool {
        sqlx::query("SELECT 1").execute(&self.pool).await.is_ok()
    }
}

fn options(name: &str, url: &str, password: Option<&str>) -> Result<PgConnectOptions, String> {
    let options: PgConnectOptions =
        url.parse().map_err(|_| format!("{name} is not a Postgres URL"))?;
    Ok(match password {
        Some(password) => options.password(password),
        None => options,
    })
}

async fn workspace(connection: &mut PgConnection) -> Result<(String, Uuid), String> {
    let unreachable = |error: sqlx::Error| format!("The database cannot be reached: {error}");
    let schemas: Vec<String> =
        sqlx::query_scalar(WORKSPACE).fetch_all(&mut *connection).await.map_err(unreachable)?;
    let [schema] = schemas.as_slice() else {
        return Err(format!(
            "The database role may read {} workspaces, and Scope reads exactly one.",
            schemas.len()
        ));
    };
    let id = sqlx::query_scalar(WORKSPACE_ID)
        .bind(schema)
        .fetch_one(&mut *connection)
        .await
        .map_err(unreachable)?;
    Ok((schema.clone(), id))
}

pub fn failed(error: sqlx::Error) -> Refusal {
    tracing::error!(%error, "the database refused a query");
    Refusal::internal()
}
