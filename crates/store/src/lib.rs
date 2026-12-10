use std::time::Duration;

use model::Refusal;
use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
use sqlx::{Connection, PgConnection, PgPool};

const WORKSPACE: &str = r"SELECT nspname::text FROM pg_namespace
WHERE nspname LIKE 'workspace\_%' AND has_schema_privilege(oid, 'USAGE')";

#[derive(Clone)]
pub struct Store {
    pub pool: PgPool,
}

impl Store {
    pub async fn connect(url: &str, password: Option<&str>) -> Result<Self, String> {
        let unreachable = |error: sqlx::Error| format!("The database cannot be reached: {error}");
        let mut options: PgConnectOptions =
            url.parse().map_err(|_| "SCOPE_DATABASE_URL is not a Postgres URL".to_owned())?;
        if let Some(password) = password {
            options = options.password(password);
        }
        let options = options
            .application_name("scope")
            .options([("default_transaction_read_only", "on"), ("statement_timeout", "10000")]);
        let mut first = PgConnection::connect_with(&options).await.map_err(unreachable)?;
        let schemas: Vec<String> =
            sqlx::query_scalar(WORKSPACE).fetch_all(&mut first).await.map_err(unreachable)?;
        first.close().await.map_err(unreachable)?;
        let [schema] = schemas.as_slice() else {
            return Err(format!(
                "The database role may read {} workspaces, and Scope reads exactly one.",
                schemas.len()
            ));
        };
        let pool = PgPoolOptions::new()
            .max_connections(8)
            .acquire_timeout(Duration::from_secs(5))
            .connect_with(options.options([("search_path", schema.as_str())]))
            .await
            .map_err(unreachable)?;
        Ok(Self { pool })
    }
}

pub fn failed(error: sqlx::Error) -> Refusal {
    tracing::error!(%error, "the database refused a query");
    Refusal::internal()
}
