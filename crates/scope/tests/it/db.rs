use reqwest::Url;
use serde_json::Value;
use std::hash::{DefaultHasher, Hash, Hasher};

use sqlx::{AssertSqlSafe, Connection, PgConnection};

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

pub struct Database {
    pub admin: String,
    pub twenty: String,
    pub server: String,
}

pub async fn database() -> Database {
    let admin = std::env::var("SCOPE_TEST_DATABASE_URL").expect(
        "SCOPE_TEST_DATABASE_URL must name a Postgres 16 where the tests may create databases",
    );
    let setup = format!(
        "{}
        SET search_path = workspace_snapshot, public;
        {}
        {PEOPLE}
        GRANT USAGE ON SCHEMA workspace_snapshot TO scope_twenty;
        ALTER TABLE person OWNER TO scope_twenty;",
        include_str!("../../../twenty/schema.sql"),
        include_str!("../../../twenty/rows.sql"),
    );
    let mut hasher = DefaultHasher::new();
    setup.hash(&mut hasher);
    let template = format!("scope_template_{:x}", hasher.finish());
    let mut server = PgConnection::connect(&admin).await.unwrap();
    let mut url = Url::parse(&admin).unwrap();
    sqlx::raw_sql("SELECT pg_advisory_lock(20251211)").execute(&mut server).await.unwrap();
    let exists = "SELECT EXISTS (SELECT FROM pg_database WHERE datname = $1)";
    if !sqlx::query_scalar::<_, bool>(exists).bind(&template).fetch_one(&mut server).await.unwrap()
    {
        for (role, password) in [("scope_server", "scope-server"), ("scope_twenty", "scope-twenty")]
        {
            let create = format!(
                "DO $$ BEGIN CREATE ROLE {role} LOGIN PASSWORD '{password}';
                EXCEPTION WHEN duplicate_object THEN NULL; END $$;"
            );
            sqlx::raw_sql(AssertSqlSafe(create)).execute(&mut server).await.unwrap();
        }
        let create = format!("CREATE DATABASE {template}");
        sqlx::raw_sql(AssertSqlSafe(create)).execute(&mut server).await.unwrap();
        url.set_path(&template);
        let mut database = PgConnection::connect(url.as_str()).await.unwrap();
        sqlx::raw_sql(AssertSqlSafe(setup)).execute(&mut database).await.unwrap();
        database.close().await.unwrap();
    }
    sqlx::raw_sql("SELECT pg_advisory_unlock(20251211)").execute(&mut server).await.unwrap();
    let name = format!("scope_{}", uuid::Uuid::new_v4().simple());
    let create = format!("CREATE DATABASE {name} TEMPLATE {template}");
    sqlx::raw_sql(AssertSqlSafe(create)).execute(&mut server).await.unwrap();
    let revoke = format!(
        "REVOKE CONNECT ON DATABASE {name} FROM PUBLIC; GRANT CONNECT ON DATABASE {name} TO scope_twenty"
    );
    sqlx::raw_sql(AssertSqlSafe(revoke)).execute(&mut server).await.unwrap();
    url.set_path(&name);
    store::migrate(url.as_str(), None, None).await.unwrap();
    let as_role = |role: &str, password: &str| {
        let mut url = url.clone();
        url.set_username(role).unwrap();
        url.set_password(Some(password)).unwrap();
        url.to_string()
    };
    Database {
        twenty: as_role("scope_twenty", "scope-twenty"),
        server: as_role("scope_server", "scope-server"),
        admin: url.to_string(),
    }
}

pub async fn twenty() -> String {
    database().await.server
}

pub fn captured(name: &str, id: &str) -> String {
    let tokens: Value = serde_json::from_str(include_str!("../../../twenty/tokens.json")).unwrap();
    tokens[name][id].as_str().unwrap().to_owned()
}

pub fn now() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs()
}
