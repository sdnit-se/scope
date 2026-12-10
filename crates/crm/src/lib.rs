use model::{Actor, Refusal};
use ops::{Effect, Operation, operation};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use store::Store;
use twenty::{Cursor, Person};

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct FindPeople {
    pub search: Option<String>,
    pub after: Option<Cursor>,
    #[schemars(range(min = 1, max = 200))]
    pub limit: Option<usize>,
}

#[derive(Serialize, JsonSchema)]
pub struct FoundPeople {
    pub people: Vec<Person>,
    pub next: Option<Cursor>,
}

pub async fn find_people(
    store: Store,
    _actor: Actor,
    input: FindPeople,
) -> Result<FoundPeople, Refusal> {
    let limit = input.limit.unwrap_or(50);
    if !(1..=200).contains(&limit) {
        return Err(Refusal::new("input.invalid", "limit must be 1 to 200."));
    }
    let search = input.search.as_deref().unwrap_or_default().trim();
    let (people, next) = twenty::people(&store, search, input.after.as_ref(), limit).await?;
    Ok(FoundPeople { people, next })
}

pub fn operations() -> Vec<Operation<Store>> {
    vec![operation(
        "people.find",
        "People in the CRM, sorted by name the Swedish way, 50 to a page unless `limit` says otherwise. `search` keeps people whose name or e-mail contains it, ignoring case. Pass `next` back as `after` for the following page; `next` is null on the last page. Deleted people are left out.",
        Effect::Read,
        find_people,
    )]
}
