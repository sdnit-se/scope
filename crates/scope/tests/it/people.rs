use model::Object;
use ops::Registry;
use serde_json::{Value, json};
use store::Store;
use twenty::sign_in::actor;

use crate::db::{ANNA, captured, now, twenty};

struct Scope {
    store: Store,
    registry: Registry,
}

async fn scope() -> Scope {
    let store = Store::connect(&twenty().await, None).await.unwrap();
    let operations = crm::operations().into_iter().map(|op| op.bind(store.clone())).collect();
    Scope { store, registry: Registry { name: "scope", instructions: "", operations } }
}

impl Scope {
    async fn find(&self, who: &str, input: Value) -> Result<Value, &'static str> {
        let actor = actor(&self.store, &captured(who, "token"), now(), "30d", &Object::NAMES)
            .await
            .unwrap();
        self.registry.call(actor, "people.find", input).await.map_err(|refusal| refusal.code)
    }
}

fn names(found: &Value) -> Vec<&str> {
    let people = found["rows"].as_array().unwrap();
    people.iter().map(|person| person["name"]["last"].as_str().unwrap()).collect()
}

#[tokio::test]
async fn an_agent_pages_through_people_in_swedish_name_order_without_the_deleted_ones() {
    let scope = scope().await;

    let first = scope.find("admin", json!({ "limit": 3 })).await.unwrap();
    assert_eq!(names(&first), ["Berg", "", "Lund"]);
    assert_eq!(first["rows"][0]["id"], ANNA);
    assert_eq!(first["rows"][0]["company"]["name"], "Nordkraft AB");
    assert_eq!(first["rows"][0]["jobTitle"], "VD");
    assert_eq!(
        first["rows"][0]["emails"],
        json!({ "primary": "anna.berg@nordkraft.se", "additional": [] })
    );
    assert_eq!(first["rows"][1]["name"]["first"], "Cecilia");
    assert_eq!(first["rows"][2]["emails"]["primary"], Value::Null);
    assert_eq!(first["withheld"], json!([]));
    let second = scope.find("admin", json!({ "limit": 3, "after": first["next"] })).await.unwrap();
    assert_eq!(names(&second), ["Lind", "Ågren", "Holm"]);
    assert_eq!(second["rows"][0]["company"], Value::Null);
    let last = scope.find("admin", json!({ "limit": 3, "after": second["next"] })).await.unwrap();
    assert_eq!(names(&last), ["Öberg"]);
    assert_eq!(last["rows"][0]["jobTitle"], Value::Null);
    assert_eq!(last["next"], Value::Null);

    let found = scope.find("admin", json!({ "search": " NORDKRAFT " })).await.unwrap();
    assert_eq!(names(&found), ["Berg"]);
    assert_eq!(scope.find("admin", json!({ "limit": 0 })).await, Err("input.invalid"));
    assert_eq!(scope.find("admin", json!({ "serach": "Berg" })).await, Err("input.invalid"));
}

#[tokio::test]
async fn a_member_whose_role_may_not_read_people_is_refused() {
    let scope = scope().await;
    assert_eq!(scope.find("blind", json!({})).await, Err("forbidden"));
}

#[tokio::test]
async fn a_field_the_role_may_not_read_comes_back_null_and_named_as_withheld() {
    let scope = scope().await;
    for (who, field) in [("masked", "emails"), ("untitled", "jobTitle"), ("companyless", "company")]
    {
        let found = scope.find(who, json!({ "limit": 200 })).await.unwrap();
        assert_eq!(found["withheld"], json!([field]), "{who}");
        let people = found["rows"].as_array().unwrap();
        assert_eq!(people.len(), 7, "{who}");
        assert!(people.iter().all(|person| person[field].is_null()), "{who} sees {field}");
        let shown = people.iter().filter(|person| !person["jobTitle"].is_null()).count();
        assert_eq!(shown, if field == "jobTitle" { 0 } else { 1 }, "{who}");
    }
    let searched = scope.find("masked", json!({ "search": "anna.berg@" })).await.unwrap();
    assert_eq!(names(&searched), Vec::<&str>::new());
}

#[tokio::test]
async fn a_list_asks_for_its_columns_sorts_by_one_and_takes_up_to_two_thousand_rows() {
    let scope = scope().await;
    let input = json!({ "fields": ["name", "company"], "sort": { "field": "company", "direction": "desc" }, "limit": 2000 });
    let found = scope.find("admin", input).await.unwrap();
    let rows = found["rows"].as_array().unwrap();
    assert_eq!(rows.len(), 7);
    assert_eq!(rows[0]["company"]["name"], "Nordkraft AB");
    assert!(rows[0].get("jobTitle").is_none() && rows[0]["updatedAt"].is_string());
    assert!(rows.last().unwrap().get("company").is_none(), "people without a company come last");
    let ids = |found: Value| {
        found["rows"].as_array().unwrap().iter().map(|row| row["id"].clone()).collect::<Vec<_>>()
    };
    let by_created = |limit: usize, after: &Value| json!({ "fields": [], "sort": { "field": "createdAt", "direction": "desc" }, "limit": limit, "after": after });
    let first = scope.find("admin", by_created(3, &Value::Null)).await.unwrap();
    let rest = scope.find("admin", by_created(2000, &first["next"])).await.unwrap();
    let whole = ids(scope.find("admin", by_created(2000, &Value::Null)).await.unwrap());
    assert_eq!([ids(first), ids(rest)].concat(), whole, "pages join into the whole list");
    assert_eq!(whole.len(), 7);
    assert_eq!(scope.find("admin", json!({ "limit": 2001 })).await, Err("input.invalid"));
    assert_eq!(
        scope.find("admin", json!({ "sort": { "field": "phone" } })).await,
        Err("input.invalid")
    );
    assert_eq!(
        scope.find("masked", json!({ "sort": { "field": "emails" } })).await,
        Err("forbidden")
    );
}
