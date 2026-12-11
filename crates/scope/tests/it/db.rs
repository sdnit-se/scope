use reqwest::Url;
use serde_json::Value;
use sqlx::{AssertSqlSafe, PgPool};

pub const ANNA: &str = "10000000-0000-4000-8000-000000000001";

const PEOPLE: &str = r#"
INSERT INTO company (id, name, "deletedAt") VALUES
  ('20000000-0000-4000-8000-000000000001', 'Nordkraft AB', NULL),
  ('20000000-0000-4000-8000-000000000002', 'Nedlagd AB', now());
INSERT INTO person (id, "nameFirstName", "nameLastName", "emailsPrimaryEmail", "jobTitle", "companyId", "deletedAt") VALUES
  ('10000000-0000-4000-8000-000000000001', 'Anna', 'Berg', 'anna.berg@nordkraft.se', 'VD', '20000000-0000-4000-8000-000000000001', NULL),
  ('10000000-0000-4000-8000-000000000002', 'Östen', 'Öberg', 'osten@example.se', '', NULL, NULL),
  ('10000000-0000-4000-8000-000000000003', 'Zara', 'Lind', 'zara@example.se', NULL, '20000000-0000-4000-8000-000000000002', NULL),
  ('10000000-0000-4000-8000-000000000004', 'Åke', 'Ågren', NULL, NULL, NULL, NULL),
  ('10000000-0000-4000-8000-000000000005', 'Bo', 'Dahl', 'bo@nordkraft.se', NULL, '20000000-0000-4000-8000-000000000001', now()),
  ('10000000-0000-4000-8000-000000000006', 'Ärla', 'Holm', 'arla@example.se', NULL, NULL, NULL),
  ('10000000-0000-4000-8000-000000000007', 'Erik', 'Lund', '', NULL, NULL, NULL),
  ('10000000-0000-4000-8000-000000000008', '  Cecilia ', NULL, NULL, NULL, NULL, NULL);
"#;

pub async fn twenty() -> String {
    let admin = std::env::var("SCOPE_TEST_DATABASE_URL").expect(
        "SCOPE_TEST_DATABASE_URL must name a Postgres 16 where the tests may create databases",
    );
    let server = PgPool::connect(&admin).await.unwrap();
    let name = format!("scope_{}", uuid::Uuid::new_v4().simple());
    let role = "DO $$ BEGIN CREATE ROLE scope_reader LOGIN PASSWORD 'scope-reader';
        EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$;";
    for statement in [format!("CREATE DATABASE {name}"), role.to_owned()] {
        sqlx::raw_sql(AssertSqlSafe(statement)).execute(&server).await.unwrap();
    }
    let mut url = Url::parse(&admin).unwrap();
    url.set_path(&name);
    let database = PgPool::connect(url.as_str()).await.unwrap();
    let setup = format!(
        "{}
        SET search_path = workspace_snapshot, public;
        {}
        {PEOPLE}
        {}",
        include_str!("../../../twenty/schema.sql"),
        include_str!("../../../twenty/rows.sql"),
        include_str!("../../../twenty/reader.sql"),
    );
    sqlx::raw_sql(AssertSqlSafe(setup)).execute(&database).await.unwrap();
    url.set_username("scope_reader").unwrap();
    url.set_password(Some("scope-reader")).unwrap();
    url.to_string()
}

pub fn captured(name: &str, id: &str) -> String {
    let tokens: Value = serde_json::from_str(include_str!("../../../twenty/tokens.json")).unwrap();
    tokens[name][id].as_str().unwrap().to_owned()
}

pub fn now() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs()
}
