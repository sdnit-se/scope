use sqlx::{AssertSqlSafe, Connection, PgConnection};

use crate::{options, workspace};

const MIGRATIONS: [&str; 8] = [
    include_str!("migrations/1_capture.sql"),
    include_str!("migrations/2_bridge.sql"),
    include_str!("migrations/3_write.sql"),
    include_str!("migrations/4_connect.sql"),
    include_str!("migrations/5_session.sql"),
    include_str!("migrations/6_list.sql"),
    include_str!("migrations/7_image.sql"),
    include_str!("migrations/8_junction.sql"),
];

const PASSWORD: &str = "DO $$ BEGIN
  EXECUTE format('ALTER ROLE scope_server LOGIN PASSWORD %L', current_setting('scope.password'));
EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'The password of scope_server cannot be set: %', SQLERRM;
END $$";

pub async fn migrate(
    url: &str,
    password: Option<&str>,
    server_password: Option<&str>,
) -> Result<(), String> {
    let refused = |error: sqlx::Error| format!("The migration was refused: {error}");
    let options = options("SCOPE_ADMIN_DATABASE_URL", url, password)?;
    let mut connection = PgConnection::connect_with(&options).await.map_err(refused)?;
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
    if let Some(server_password) = server_password {
        sqlx::query("SELECT set_config('scope.password', $1, true)")
            .bind(server_password)
            .execute(&mut *transaction)
            .await
            .map_err(refused)?;
        sqlx::raw_sql(PASSWORD).execute(&mut *transaction).await.map_err(refused)?;
    }
    transaction.commit().await.map_err(refused)
}
