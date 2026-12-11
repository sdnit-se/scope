use sqlx::{AssertSqlSafe, Connection, PgConnection};

use crate::workspace;

const MIGRATIONS: [&str; 3] = [
    include_str!("migrations/1_capture.sql"),
    include_str!("migrations/2_bridge.sql"),
    include_str!("migrations/3_write.sql"),
];

pub async fn migrate(url: &str) -> Result<(), String> {
    let refused = |error: sqlx::Error| format!("The migration was refused: {error}");
    let mut connection = PgConnection::connect(url).await.map_err(refused)?;
    let (schema, _) = workspace(&mut connection).await?;
    let mut transaction = connection.begin().await.map_err(refused)?;
    sqlx::query("SELECT set_config('search_path', $1, true)")
        .bind(format!("\"{schema}\""))
        .execute(&mut *transaction)
        .await
        .map_err(refused)?;
    for migration in MIGRATIONS {
        sqlx::raw_sql(AssertSqlSafe(migration))
            .execute(&mut *transaction)
            .await
            .map_err(refused)?;
    }
    transaction.commit().await.map_err(refused)
}
