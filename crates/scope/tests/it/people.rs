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
        let actor = actor(&self.store, &captured(who, "token"), now()).await.unwrap();
        self.registry.call(actor, "people.find", input).await.map_err(|refusal| refusal.code)
    }
}

fn names(found: &Value) -> Vec<&str> {
    let people = found["people"].as_array().unwrap();
    people.iter().map(|person| person["lastName"].as_str().unwrap()).collect()
}

#[tokio::test]
async fn an_agent_pages_through_people_in_swedish_name_order_without_the_deleted_ones() {
    let scope = scope().await;

    let first = scope.find("admin", json!({ "limit": 3 })).await.unwrap();
    assert_eq!(names(&first), ["Berg", "", "Lund"]);
    assert_eq!(first["people"][0]["id"], ANNA);
    assert_eq!(first["people"][0]["company"]["name"], "Nordkraft AB");
    assert_eq!(first["people"][0]["jobTitle"], "VD");
    assert_eq!(first["people"][1]["firstName"], "Cecilia");
    assert_eq!(first["people"][2]["email"], Value::Null);
    assert_eq!(first["withheld"], json!([]));
    let second = scope.find("admin", json!({ "limit": 3, "after": first["next"] })).await.unwrap();
    assert_eq!(names(&second), ["Lind", "Ågren", "Holm"]);
    assert_eq!(second["people"][0]["company"], Value::Null);
    let last = scope.find("admin", json!({ "limit": 3, "after": second["next"] })).await.unwrap();
    assert_eq!(names(&last), ["Öberg"]);
    assert_eq!(last["people"][0]["jobTitle"], Value::Null);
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
async fn an_e_mail_the_role_may_not_read_comes_back_null_and_named_as_withheld() {
    let scope = scope().await;
    let found = scope.find("masked", json!({ "limit": 200 })).await.unwrap();
    assert_eq!(found["withheld"], json!(["email"]));
    assert_eq!(names(&found).len(), 7);
    assert!(found["people"].as_array().unwrap().iter().all(|person| person["email"].is_null()));
    assert_eq!(found["people"][0]["jobTitle"], "VD");
    assert_eq!(found["people"][0]["company"]["name"], "Nordkraft AB");
    let searched = scope.find("masked", json!({ "search": "anna.berg@" })).await.unwrap();
    assert_eq!(names(&searched), Vec::<&str>::new());
}
