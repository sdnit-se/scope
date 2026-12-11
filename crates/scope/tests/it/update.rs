use model::Object;
use ops::Registry;
use serde_json::{Value, json};
use sqlx::PgPool;
use store::Store;
use twenty::sign_in::actor;
use uuid::Uuid;

use crate::capture::seeded;
use crate::db::{ANNA, Database, captured, database, now};

const STORED: &str = r#"SELECT jsonb_build_object(
  'name', jsonb_build_object('first', p."nameFirstName", 'last', p."nameLastName"), 'jobTitle', p."jobTitle",
  'emails', jsonb_build_object('primary', p."emailsPrimaryEmail", 'additional', p."emailsAdditionalEmails"))::text
FROM workspace_snapshot.person p WHERE id = $1"#;

const TRACES: &str = "SELECT (SELECT count(*) FROM scope.history WHERE record_id = $1),
  (SELECT count(*) FROM scope.event WHERE record_id = $1)";

type Credit = (String, Option<String>, Option<Uuid>, Option<String>, bool, String);

struct Scope {
    database: Database,
    store: Store,
    registry: Registry,
    admin: PgPool,
}

async fn scope() -> Scope {
    let database = database().await;
    let store = Store::connect(&database.server, None).await.unwrap();
    let operations = crm::operations().into_iter().map(|op| op.bind(store.clone())).collect();
    let admin = PgPool::connect(&database.admin).await.unwrap();
    Scope {
        database,
        store,
        registry: Registry { name: "scope", instructions: "", operations },
        admin,
    }
}

impl Scope {
    async fn call(&self, who: &str, name: &str, input: Value) -> Result<Value, Value> {
        let actor = actor(&self.store, &captured(who, "token"), now(), "30d", &Object::NAMES)
            .await
            .unwrap();
        let answer = self.registry.call(actor, name, input).await;
        answer.map(|raw| serde_json::from_str(raw.get()).unwrap()).map_err(|refusal| json!(refusal))
    }

    async fn update(
        &self,
        who: &str,
        id: &str,
        if_updated_at: &Value,
        set: Value,
    ) -> Result<Value, Value> {
        let input = json!({ "id": id, "ifUpdatedAt": if_updated_at, "set": set });
        self.call(who, "people.update", input).await
    }

    async fn anna(&self) -> Value {
        let found = self
            .call("admin", "records.find", json!({ "object": "person", "search": "Anna Berg" }))
            .await
            .unwrap();
        found["rows"][0].clone()
    }

    async fn stored(&self, id: &str) -> Value {
        let id: Uuid = id.parse().unwrap();
        let text: String =
            sqlx::query_scalar(STORED).bind(id).fetch_one(&self.admin).await.unwrap();
        serde_json::from_str(&text).unwrap()
    }

    async fn traces(&self) -> (i64, i64) {
        sqlx::query_as(TRACES)
            .bind(ANNA.parse::<Uuid>().unwrap())
            .fetch_one(&self.admin)
            .await
            .unwrap()
    }
}

#[tokio::test]
async fn every_input_twenty_was_given_is_stored_or_refused_as_twenty_did() {
    let inputs: Value = serde_json::from_str(include_str!("../../../twenty/inputs.json")).unwrap();
    let cases = inputs["cases"].as_array().unwrap();
    let scope = scope().await;
    let mut rows = inputs["others"].as_array().unwrap().clone();
    rows.extend(cases.iter().map(|case| case["before"].clone()));
    seeded(&scope.database, &rows).await;
    for case in cases {
        let (name, before) = (&case["name"], &case["before"]);
        let id = before["id"].as_str().unwrap();
        let was = scope.stored(id).await;
        let answer = scope.update("admin", id, &before["updatedAt"], case["set"].clone()).await;
        match &case["twenty"]["stored"] {
            Value::Null => {
                let message = case["twenty"]["message"].as_str().unwrap();
                let code =
                    if message.contains("duplicate") { "input.taken" } else { "input.invalid" };
                let refusal = answer.expect_err(&format!("{name}: Twenty refused it"));
                assert_eq!(
                    (&refusal["code"], &refusal["field"]),
                    (&json!(code), &json!("emails")),
                    "{name}"
                );
                assert_eq!(scope.stored(id).await, was, "{name}: a refusal changed the row");
            }
            stored => {
                answer.unwrap_or_else(|refusal| {
                    panic!("{name}: Twenty stored it, Scope said {refusal}")
                });
                assert_eq!(&scope.stored(id).await, stored, "{name}");
            }
        }
    }
}

#[tokio::test]
async fn a_role_that_may_not_update_people_or_a_field_is_refused_naming_it() {
    let scope = scope().await;
    let anna = scope.anna().await;
    let title = json!({ "jobTitle": "Säljare" });
    let frozen = scope.update("frozen", ANNA, &anna["updatedAt"], title.clone()).await.unwrap_err();
    assert_eq!((&frozen["code"], &frozen["field"]), (&json!("forbidden"), &Value::Null));
    let locked = scope.update("titleLocked", ANNA, &anna["updatedAt"], title).await.unwrap_err();
    assert_eq!((&locked["code"], &locked["field"]), (&json!("forbidden"), &json!("jobTitle")));
    let name = json!({ "name": { "first": "Annika", "last": "Berg" } });
    let renamed = scope.update("titleLocked", ANNA, &anna["updatedAt"], name).await.unwrap();
    assert_eq!(renamed["person"]["name"]["first"], "Annika");
    assert_eq!(renamed["changed"], json!(["name"]));
}

#[tokio::test]
async fn a_write_made_from_a_stale_read_is_refused_with_the_current_updated_at() {
    let scope = scope().await;
    let anna = scope.anna().await;
    let first = scope
        .update("admin", ANNA, &anna["updatedAt"], json!({ "jobTitle": "Först" }))
        .await
        .unwrap();
    assert_ne!(first["person"]["updatedAt"], anna["updatedAt"]);
    let late = scope.update("admin", ANNA, &anna["updatedAt"], json!({ "jobTitle": "Sist" })).await;
    let refusal = late.unwrap_err();
    assert_eq!(
        (&refusal["code"], &refusal["updatedAt"]),
        (&json!("conflict"), &first["person"]["updatedAt"])
    );
    assert_eq!(scope.anna().await["jobTitle"], "Först");
    let retried =
        scope.update("admin", ANNA, &refusal["updatedAt"], json!({ "jobTitle": "Sist" })).await;
    assert_eq!(retried.unwrap()["person"]["jobTitle"], "Sist");
}

#[tokio::test]
async fn a_dry_run_shows_the_change_and_writes_nothing() {
    let scope = scope().await;
    let anna = scope.anna().await;
    let traces = scope.traces().await;
    let input = json!({ "id": ANNA, "ifUpdatedAt": anna["updatedAt"], "set": { "jobTitle": "Prövad" }, "dryRun": true });
    let tried = scope.call("admin", "people.update", input).await.unwrap();
    assert_eq!(
        (&tried["changed"], &tried["person"]["jobTitle"]),
        (&json!(["jobTitle"]), &json!("Prövad"))
    );
    assert_eq!(tried["person"]["updatedAt"], anna["updatedAt"]);
    assert_eq!(scope.anna().await, anna);
    assert_eq!(scope.traces().await, traces);
    let same =
        scope.update("admin", ANNA, &anna["updatedAt"], json!({ "jobTitle": "VD" })).await.unwrap();
    assert_eq!((&same["changed"], &same["person"]["updatedAt"]), (&json!([]), &anna["updatedAt"]));
    assert_eq!(scope.traces().await, traces);
}

#[tokio::test]
async fn history_credits_the_caller_and_the_request_of_each_write() {
    let scope = scope().await;
    let tokens: Value = serde_json::from_str(include_str!("../../../twenty/tokens.json")).unwrap();
    let tim = &tokens["writes"]["authors"][0];
    let anna = scope.anna().await;
    let by_member = scope
        .update("admin", ANNA, &anna["updatedAt"], json!({ "jobTitle": "Medlem" }))
        .await
        .unwrap();
    let by_key = scope
        .update("key", ANNA, &by_member["person"]["updatedAt"], json!({ "jobTitle": "Nyckel" }))
        .await;
    by_key.unwrap();
    let rows: Vec<Credit> = sqlx::query_as(
        "SELECT via, actor_source, actor_member, actor_name, request IS NOT NULL, after::text
        FROM scope.history WHERE record_id = $1 ORDER BY id DESC LIMIT 2",
    )
    .bind(ANNA.parse::<Uuid>().unwrap())
    .fetch_all(&scope.admin)
    .await
    .unwrap();
    let member = tim["member"].as_str().map(|member| member.parse().unwrap());
    assert_eq!(
        rows,
        [
            (
                "scope".into(),
                Some("API".into()),
                None,
                Some("Scope test".into()),
                true,
                r#"{"jobTitle": "Nyckel"}"#.into()
            ),
            (
                "scope".into(),
                Some("MANUAL".into()),
                member,
                tim["name"].as_str().map(Into::into),
                true,
                r#"{"jobTitle": "Medlem"}"#.into()
            ),
        ]
    );
}

#[tokio::test]
async fn a_missing_person_or_an_unusable_change_is_refused_naming_what_is_wrong() {
    let scope = scope().await;
    let anna = scope.anna().await;
    let at = &anna["updatedAt"];
    let title = json!({ "jobTitle": "X" });
    for (id, at, set, code, field) in [
        ("10000000-0000-4000-8000-000000000005", at, &title, "not_found", Value::Null),
        ("10000000-0000-4000-8000-0000000000ff", at, &title, "not_found", Value::Null),
        (ANNA, &json!("yesterday-ish"), &title, "input.invalid", json!("ifUpdatedAt")),
        (ANNA, at, &json!({}), "input.invalid", json!("set")),
    ] {
        let refusal = scope.update("admin", id, at, set.clone()).await.unwrap_err();
        assert_eq!((&refusal["code"], &refusal["field"]), (&json!(code), &field), "{id} {set}");
    }
}
