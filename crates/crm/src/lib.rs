use model::{Actor, Caller, MemberId, Need, Object, PersonId, Refusal};
use ops::{Effect, Operation, operation};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use store::Store;
use twenty::person::{PersonChanges, Settable};
use twenty::records::search::{self, SearchRecords, SearchResults};
use twenty::records::{self, DescribeObject, Description, FindRecords, FoundRecords};
use twenty::{Person, PersonField};

pub async fn describe_records(
    store: Store,
    actor: Actor,
    input: DescribeObject,
) -> Result<Description, Refusal> {
    records::describe(&store, &actor.rights, input).await
}

pub async fn search_records(
    store: Store,
    actor: Actor,
    input: SearchRecords,
) -> Result<SearchResults, Refusal> {
    search::search(&store, &actor.rights, input).await
}

pub async fn find_records(
    store: Store,
    actor: Actor,
    input: FindRecords,
) -> Result<FoundRecords, Refusal> {
    let member = match actor.caller {
        Caller::Member(MemberId(id)) => Some(id),
        Caller::ApiKey(_) => None,
    };
    records::find(&store, &actor.rights, member, input).await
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
            "records.describe",
            "The fields of one object in the CRM, such as person, company or opportunity, that your role in Twenty may read: name, label, type, whether rows can be sorted by it, a select's options with label and colour, and a relation's target object. A list builds its columns from this.",
            Effect::Read,
            Need::SignedIn,
            describe_records,
        ),
        operation(
            "records.find",
            "Records of one object in the CRM, 50 to a page unless `limit` says otherwise (at most 2000, enough for a whole list). `object` and `fields` are the names records.describe gives; all readable fields when `fields` is left out. Each row has `id` and the fields asked for, shaped by type: composites as objects of their parts, a relation as { id, name, image } and a one-to-many relation as { count, first: [{ id, name, image }] } (up to five), where `image` is the target's image field exactly as records.find returns that field on the target, left out when the target has none, it is empty, or your role may not read it; an empty field is left out. `sort` orders by one field, empty values last. By default rows come in Twenty's manual order, `position`, as Twenty's table shows them; an object without `position` comes by its name the Swedish way. `search` keeps records whose name or e-mail contains it, ignoring case. Pass `next` back as `after` for the following page; `next` is null on the last page. Deleted records are left out. With `deletedSince` (a timestamp) the answer also lists in `deleted` the ids of this object's records deleted since then, so a list that polls with `filters` on `updatedAt` IS_AFTER sees deletions too. `asOf` is the database's time when the answer was read (the start of its read), in the form `updatedAt` is served in: a poller passes the previous answer's `asOf`, less some overlap, as the next IS_AFTER and `deletedSince`, so an object nobody writes to gives an empty answer. Every page carries its own `asOf`; a pager uses the first page's. A field your role in Twenty may not read is left out of every row and named in `withheld`; a search does not look inside it, and sorting by it is refused.",
            Effect::Read,
            Need::SignedIn,
            find_records,
        ),
        operation(
            "records.search",
            "Find literal text ignoring case in an object's readable fields and many-to-one names. Returns the id, one matching field name and a short excerpt per record. Pass currency labels to search those as well as currency codes.",
            Effect::Read,
            Need::SignedIn,
            search_records,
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
