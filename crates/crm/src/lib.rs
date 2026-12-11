use model::{Actor, Need, Object, PersonId, Refusal};
use ops::{Effect, Operation, operation};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use store::Store;
use twenty::list::Ask;
use twenty::person::{PersonChanges, Settable};
use twenty::{FindPeople, FoundPeople, PEOPLE, Person, PersonField};

pub async fn find_people(
    store: Store,
    actor: Actor,
    input: FindPeople,
) -> Result<FoundPeople, Refusal> {
    let ask = Ask {
        fields: input.fields,
        sort: input.sort.map(|sort| (sort.field, sort.direction)),
        search: input.search.as_deref().unwrap_or_default().trim(),
        after: input.after.as_ref(),
        limit: input.limit.unwrap_or(50),
    };
    let page = PEOPLE.find(&store, &actor.rights, ask).await?;
    Ok(FoundPeople { rows: page.rows, next: page.next, withheld: page.withheld })
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct UpdatePerson {
    pub id: PersonId,
    pub if_updated_at: String,
    pub set: PersonChanges,
    #[serde(default)]
    pub dry_run: bool,
}

#[derive(Serialize, JsonSchema)]
pub struct UpdatedPerson {
    pub person: Person,
    pub changed: Vec<Settable>,
    pub withheld: Vec<PersonField>,
}

pub async fn update_person(
    store: Store,
    actor: Actor,
    input: UpdatePerson,
) -> Result<UpdatedPerson, Refusal> {
    let updated = twenty::person::update(
        &store,
        &actor,
        input.id,
        input.if_updated_at,
        input.set,
        input.dry_run,
    )
    .await?;
    Ok(UpdatedPerson {
        person: updated.person,
        changed: updated.changed,
        withheld: updated.withheld,
    })
}

pub fn operations() -> Vec<Operation<Store>> {
    vec![
        operation(
            "people.find",
            "People in the CRM, 50 to a page unless `limit` says otherwise (at most 2000, enough for the whole list). Each row has `id`, `updatedAt` and the `fields` you ask for (all when left out); a field that is empty is left out of the row. `sort` orders by one field, empty values last; by default by name the Swedish way. `search` keeps people whose name or e-mail contains it, ignoring case. Pass `next` back as `after` for the following page; `next` is null on the last page. Deleted people are left out. A field your role in Twenty may not read is left out of every row and named in `withheld`; a search does not look inside it, and sorting by it is refused.",
            Effect::Read,
            Need::Read(Object::Person),
            find_people,
        ),
        operation(
            "people.update",
            "Change one person's name, job title or e-mails. Send `ifUpdatedAt` as the person's `updatedAt` from people.find or an earlier update; if the person changed since, the answer is the refusal `conflict` with the current `updatedAt`, and nothing is written. Each field in `set` replaces the whole field and a field left out is untouched: `emails` sets the primary address and the complete list of additional ones, so send the additional addresses you want to keep. Twenty's rules apply: addresses are stored in lower case, an empty string clears a value, and a primary address another person has, a deleted one included, is refused with `input.taken`. With `dryRun` the answer shows the person as it would be and nothing is written. `changed` names the fields whose stored value changed; when it is empty nothing was written. A field your role in Twenty may not change is refused with `forbidden` naming it.",
            Effect::Write,
            Need::Read(Object::Person),
            update_person,
        ),
    ]
}
