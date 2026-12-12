use std::time::{Duration, Instant};

use sqlx::{Connection, PgConnection, PgPool};

use crate::db::{ANNA, database};

const HOLD: &str = "CREATE FUNCTION public.hold() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN PERFORM pg_advisory_xact_lock(20251212); RETURN NEW; END $$;
CREATE TRIGGER a_hold BEFORE UPDATE ON workspace_snapshot.person FOR EACH ROW EXECUTE FUNCTION public.hold();";

const WAITING: &str = "SELECT EXISTS (SELECT FROM pg_stat_activity
  WHERE datname = current_database() AND wait_event = $1)";

const PASSWORD: &str = "SELECT rolpassword FROM pg_authid WHERE rolname = 'scope_server'";

async fn waiting(admin: &PgPool, event: &str) {
    while !sqlx::query_scalar::<_, bool>(WAITING).bind(event).fetch_one(admin).await.unwrap() {
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

#[tokio::test]
async fn a_start_never_aborts_a_save_that_holds_person_in_its_trigger() {
    let database = database().await;
    let admin = PgPool::connect(&database.admin).await.unwrap();
    sqlx::raw_sql(HOLD).execute(&admin).await.unwrap();
    let mut holder = PgConnection::connect(&database.admin).await.unwrap();
    sqlx::query("SELECT pg_advisory_lock(20251212)").execute(&mut holder).await.unwrap();
    let twenty = database.twenty.clone();
    let save = tokio::spawn(async move {
        let mut connection = PgConnection::connect(&twenty).await.unwrap();
        sqlx::query(
            r#"UPDATE workspace_snapshot.person SET "jobTitle" = 'Held' WHERE id = $1::uuid"#,
        )
        .bind(ANNA)
        .execute(&mut connection)
        .await
    });
    waiting(&admin, "advisory").await;

    let password = || sqlx::query_scalar::<_, Option<String>>(PASSWORD).fetch_one(&admin);
    let before = password().await.unwrap();
    let started = Instant::now();
    store::migrate(&database.admin, None, Some("scope-server")).await.unwrap();
    assert!(started.elapsed() < Duration::from_secs(1), "an unchanged start waited for the save");
    assert!(!save.is_finished(), "the save is still held in its trigger");
    assert_ne!(password().await.unwrap(), before, "an unchanged start still sets the password");

    sqlx::raw_sql("COMMENT ON TRIGGER scope_capture ON workspace_snapshot.person IS NULL")
        .execute(&admin)
        .await
        .unwrap();
    let url = database.admin.clone();
    let start = tokio::spawn(async move { store::migrate(&url, None, None).await });
    waiting(&admin, "relation").await;
    sqlx::query("SELECT pg_advisory_unlock(20251212)").execute(&mut holder).await.unwrap();
    assert_eq!(save.await.unwrap().unwrap().rows_affected(), 1, "the save went through");
    start.await.unwrap().unwrap();
    let started = Instant::now();
    store::migrate(&database.admin, None, None).await.unwrap();
    assert!(started.elapsed() < Duration::from_secs(1), "the changed start recorded what it ran");
}

#[tokio::test]
async fn a_start_after_an_older_binary_ran_migrates_again() {
    let database = database().await;
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let mark = || {
        sqlx::query_scalar::<_, Option<String>>(
            "SELECT obj_description(oid, 'pg_trigger') FROM pg_trigger WHERE tgname = 'scope_capture'",
        )
        .fetch_one(&admin)
    };
    let recorded = mark().await.unwrap();
    store::migrate(&database.admin, None, None).await.unwrap();
    assert_eq!(mark().await.unwrap(), recorded, "an unchanged start records nothing");
    sqlx::raw_sql(
        "CREATE OR REPLACE TRIGGER scope_capture AFTER INSERT OR UPDATE OR DELETE ON workspace_snapshot.person
        FOR EACH ROW EXECUTE FUNCTION scope.capture()",
    )
    .execute(&admin)
    .await
    .unwrap();
    store::migrate(&database.admin, None, None).await.unwrap();
    assert_ne!(
        mark().await.unwrap(),
        recorded,
        "every older start replaces the trigger, so this one ran again"
    );
}
