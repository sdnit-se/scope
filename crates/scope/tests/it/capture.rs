use serde_json::Value;
use sqlx::{AssertSqlSafe, PgPool};
use uuid::Uuid;

use crate::db::{Database, database};

type History = (String, String, Option<String>, Option<Uuid>, Option<String>, Option<String>);

const COLUMNS: &str = "SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
FROM information_schema.columns
WHERE table_schema = 'workspace_snapshot' AND table_name = 'person' AND is_generated = 'NEVER'";

const NEWEST: &str =
    "SELECT action, via, actor_source, actor_member, actor_name, actor_context::text
FROM scope.history WHERE record_id = $1 ORDER BY id DESC LIMIT 1";

const CATALOG: &str = r"SELECT string_agg(item, E'\n' ORDER BY item) FROM (
  SELECT pg_get_functiondef(oid) || proowner::regrole::text || coalesce(proacl::text, '') AS item
  FROM pg_proc WHERE pronamespace = 'scope'::regnamespace
  UNION ALL SELECT pg_get_triggerdef(oid) FROM pg_trigger WHERE NOT tgisinternal
  UNION ALL SELECT oid::regclass::text || relowner::regrole::text || coalesce(relacl::text, '') FROM pg_class
  WHERE relnamespace IN ('scope'::regnamespace, 'core'::regnamespace, 'workspace_snapshot'::regnamespace)
  UNION ALL SELECT attrelid::regclass::text || attname || attacl::text FROM pg_attribute WHERE attacl IS NOT NULL
  UNION ALL SELECT nspname || nspowner::regrole::text || coalesce(nspacl::text, '') FROM pg_namespace
  UNION ALL SELECT rolname || rolcanlogin || rolsuper FROM pg_roles WHERE rolname LIKE 'scope%'
) items";

fn captured() -> (Vec<(Value, Value)>, Vec<Value>, Uuid) {
    let pairs: Vec<Value> =
        serde_json::from_str(include_str!("../../../twenty/writes.json")).unwrap();
    let tokens: Value = serde_json::from_str(include_str!("../../../twenty/tokens.json")).unwrap();
    let writes = &tokens["writes"];
    (
        pairs.into_iter().map(|pair| (pair["old"].clone(), pair["new"].clone())).collect(),
        writes["authors"].as_array().unwrap().clone(),
        writes["person"].as_str().unwrap().parse().unwrap(),
    )
}

pub async fn seeded(database: &Database, rows: &[Value]) -> (PgPool, String) {
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let columns: String = sqlx::query_scalar(COLUMNS).fetch_one(&admin).await.unwrap();
    let mut seed = admin.begin().await.unwrap();
    sqlx::raw_sql("SET LOCAL session_replication_role = replica")
        .execute(&mut *seed)
        .await
        .unwrap();
    sqlx::query(AssertSqlSafe(format!(
        "INSERT INTO workspace_snapshot.person ({columns})
        SELECT {columns} FROM jsonb_populate_recordset(NULL::workspace_snapshot.person, $1::text::jsonb)"
    )))
    .bind(Value::Array(rows.to_vec()).to_string())
    .execute(&mut *seed)
    .await
    .unwrap();
    seed.commit().await.unwrap();
    (admin, columns)
}

async fn replayed(database: &Database) -> (PgPool, Vec<History>) {
    let (writes, _, person) = captured();
    let (admin, columns) = seeded(database, std::slice::from_ref(&writes[0].0)).await;
    let twenty = PgPool::connect(&database.twenty).await.unwrap();
    let mut newest = Vec::new();
    for (_, new) in &writes {
        let write = match new {
            Value::Null => sqlx::query("DELETE FROM workspace_snapshot.person WHERE id = $1"),
            _ => sqlx::query(AssertSqlSafe(format!(
                "UPDATE workspace_snapshot.person SET ({columns}) = (SELECT {columns}
                FROM jsonb_populate_record(NULL::workspace_snapshot.person, $1::text::jsonb)) WHERE id = $2"
            )))
            .bind(new.to_string()),
        };
        write.bind(person).execute(&twenty).await.unwrap();
        newest.push(sqlx::query_as(NEWEST).bind(person).fetch_one(&admin).await.unwrap());
    }
    (admin, newest)
}

#[tokio::test]
async fn every_person_twenty_changes_gets_history_naming_who_changed_it() {
    let (_, authors, _) = captured();
    let (_, newest) = replayed(&database().await).await;
    assert_eq!(newest.len(), authors.len(), "the snapshot captured a write it names no author for");
    for (row, author) in newest.iter().zip(&authors).filter(|(_, author)| !author.is_null()) {
        let expected = (
            "twenty".to_owned(),
            author["source"].as_str().map(str::to_owned),
            author["member"].as_str().map(|member| member.parse().unwrap()),
            author["name"].as_str().map(str::to_owned),
            Some(author["context"].clone()),
        );
        let context = row.5.as_deref().map(|text| serde_json::from_str::<Value>(text).unwrap());
        assert_eq!((row.1.clone(), row.2.clone(), row.3, row.4.clone(), context), expected);
    }
}

#[tokio::test]
async fn a_destroyed_person_leaves_a_tombstone_and_nothing_personal() {
    let (_, _, person) = captured();
    let (admin, newest) = replayed(&database().await).await;
    assert_eq!(
        newest.last().map(|row| (row.0.as_str(), row.1.as_str())),
        Some(("destroyed", "database"))
    );
    let left: (i64, bool, i64, bool) = sqlx::query_as(
        "SELECT (SELECT count(*) FROM scope.history WHERE record_id = $1),
          (SELECT bool_and(before IS NULL AND after IS NULL AND actor_name IS NULL) FROM scope.history WHERE record_id = $1),
          (SELECT count(*) FROM scope.event WHERE record_id = $1),
          (SELECT bool_and(old_row IS NULL AND new_row IS NULL) FROM scope.event WHERE record_id = $1)",
    )
    .bind(person)
    .fetch_one(&admin)
    .await
    .unwrap();
    assert_eq!(left, (1, true, 1, true));
}

async fn as_server(
    database: &Database,
    person: Uuid,
    settings: &str,
    set: &str,
) -> Result<(), String> {
    let server = PgPool::connect(&database.server).await.unwrap();
    let mut transaction = server.begin().await.unwrap();
    sqlx::raw_sql(AssertSqlSafe(settings.to_owned())).execute(&mut *transaction).await.unwrap();
    sqlx::query(AssertSqlSafe(format!("UPDATE workspace_snapshot.person SET {set} WHERE id = $1")))
        .bind(person)
        .execute(&mut *transaction)
        .await
        .map_err(|error| error.to_string())?;
    transaction.commit().await.map_err(|error| error.to_string())
}

fn stamp(author: &Value) -> String {
    format!(
        r#""updatedAt" = now(), "updatedBySource" = '{}', "updatedByWorkspaceMemberId" = '{}', "updatedByName" = '{}'"#,
        author["source"].as_str().unwrap(),
        author["member"].as_str().unwrap(),
        author["name"].as_str().unwrap(),
    )
}

#[tokio::test]
async fn twenty_may_claim_and_clear_a_scope_write_to_hand_itself_the_event() {
    let (writes, authors, person) = captured();
    let database = database().await;
    seeded(&database, std::slice::from_ref(&writes[0].0)).await;
    let set = format!(r#""jobTitle" = 'Bridged', {}"#, stamp(&authors[0]));
    as_server(&database, person, "SET LOCAL scope.actor = 'member'", &set).await.unwrap();
    let twenty = PgPool::connect(&database.twenty).await.unwrap();
    let mut claim = twenty.begin().await.unwrap();
    let (event, member): (i64, Option<Uuid>) = sqlx::query_as(
        "SELECT e.id, h.actor_member FROM scope.event e JOIN scope.history h ON h.id = e.history_id
        WHERE e.new_row IS NOT NULL ORDER BY e.id LIMIT 1 FOR UPDATE OF e SKIP LOCKED",
    )
    .fetch_one(&mut *claim)
    .await
    .unwrap();
    sqlx::query(
        "UPDATE scope.event SET old_row = NULL, new_row = NULL, bridged_at = now() WHERE id = $1",
    )
    .bind(event)
    .execute(&mut *claim)
    .await
    .unwrap();
    claim.commit().await.unwrap();
    assert_eq!(member, authors[0]["member"].as_str().map(|member| member.parse().unwrap()));
}

#[tokio::test]
async fn the_scope_server_may_write_a_person_only_as_a_named_actor_who_stamps_it() {
    let (writes, authors, person) = captured();
    let database = database().await;
    let (admin, _) = seeded(&database, std::slice::from_ref(&writes[0].0)).await;
    let tim = &authors[0];
    let stamp = stamp(tim);
    let unnamed = format!(r#""jobTitle" = 'Unnamed', {stamp}"#);
    let unnamed = as_server(&database, person, "SELECT 1", &unnamed).await;
    assert!(unnamed.is_err_and(|error| error.contains("names no actor")));
    let actor = "SET LOCAL scope.actor = 'member'";
    let unstamped = as_server(&database, person, actor, r#""jobTitle" = 'Unstamped'"#).await;
    assert!(unstamped.is_err_and(|error| error.contains("must stamp")));
    let request = Uuid::new_v4();
    let named = format!("SET LOCAL scope.actor = 'member'; SET LOCAL scope.request = '{request}'");
    as_server(&database, person, &named, &format!(r#""jobTitle" = 'Named', {stamp}"#))
        .await
        .unwrap();
    let recorded: (String, Option<String>, Option<Uuid>, String) = sqlx::query_as(
        "SELECT via, actor_name, request, after::text FROM scope.history WHERE record_id = $1 ORDER BY id DESC LIMIT 1",
    )
    .bind(person)
    .fetch_one(&admin)
    .await
    .unwrap();
    assert_eq!(
        (recorded.0.as_str(), recorded.1.as_deref(), recorded.2, recorded.3.as_str()),
        ("scope", tim["name"].as_str(), Some(request), r#"{"jobTitle": "Named"}"#)
    );
}

#[tokio::test]
async fn migrating_again_changes_nothing_even_after_twenty_adds_a_field() {
    let database = database().await;
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let catalog =
        || async { sqlx::query_scalar::<_, String>(CATALOG).fetch_one(&admin).await.unwrap() };
    let before = catalog().await;
    store::migrate(&database.admin, None, None).await.unwrap();
    assert_eq!(catalog().await, before);
    let twenty = PgPool::connect(&database.twenty).await.unwrap();
    sqlx::raw_sql(r#"ALTER TABLE workspace_snapshot.person ADD COLUMN "addedLater" text"#)
        .execute(&twenty)
        .await
        .unwrap();
    store::migrate(&database.admin, None, None).await.unwrap();
    assert_eq!(catalog().await, before);
}
