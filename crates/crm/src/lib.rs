use model::{Actor, Need, Object, Refusal};
use ops::{Effect, Operation, operation};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use store::Store;
use twenty::{Cursor, Person, PersonField};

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
    pub withheld: Vec<PersonField>,
}

pub async fn find_people(
    store: Store,
    actor: Actor,
    input: FindPeople,
) -> Result<FoundPeople, Refusal> {
    let limit = input.limit.unwrap_or(50);
    if !(1..=200).contains(&limit) {
        return Err(Refusal::new("input.invalid", "limit must be 1 to 200."));
    }
    let search = input.search.as_deref().unwrap_or_default().trim();
    let page = twenty::people(&store, &actor.rights, search, input.after.as_ref(), limit).await?;
    Ok(FoundPeople { people: page.people, next: page.next, withheld: page.withheld })
}

pub fn operations() -> Vec<Operation<Store>> {
    vec![operation(
        "people.find",
        "People in the CRM, sorted by name the Swedish way, 50 to a page unless `limit` says otherwise. `search` keeps people whose name or e-mail contains it, ignoring case. Pass `next` back as `after` for the following page; `next` is null on the last page. Deleted people are left out. A field your role in Twenty may not read is null on every person and named in `withheld`, and a search does not look inside it.",
        Effect::Read,
        Need::Read(Object::Person),
        find_people,
    )]
}
