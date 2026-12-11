use model::{Actor, Object, PersonId, Refusal};
use schemars::JsonSchema;
use serde::{Deserialize, Deserializer, Serialize};
use serde_json::{Map, Value, json};
use store::{Change, Field, Store, write};

use crate::{Person, PersonField, Row, person, withheld};

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct SetName {
    pub first: String,
    pub last: String,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct SetEmails {
    pub primary: Option<String>,
    pub additional: Vec<String>,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct PersonChanges {
    pub name: Option<SetName>,
    #[serde(default, deserialize_with = "present")]
    pub job_title: Option<Option<String>>,
    pub emails: Option<SetEmails>,
}

fn present<'de, D: Deserializer<'de>>(input: D) -> Result<Option<Option<String>>, D::Error> {
    Option::deserialize(input).map(Some)
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub enum Settable {
    Name,
    JobTitle,
    Emails,
}

impl Settable {
    const ALL: [Settable; 3] = [Settable::Name, Settable::JobTitle, Settable::Emails];

    fn name(self) -> &'static str {
        match self {
            Settable::Name => "name",
            Settable::JobTitle => "jobTitle",
            Settable::Emails => "emails",
        }
    }
}

pub struct Updated {
    pub person: Person,
    pub changed: Vec<Settable>,
    pub withheld: Vec<PersonField>,
}

const RETURNING: &str = r#"p.id, coalesce(btrim(p."nameFirstName"), '') AS first_name,
  coalesce(btrim(p."nameLastName"), '') AS last_name, nullif(btrim(p."emailsPrimaryEmail"), '') AS email,
  CASE WHEN jsonb_typeof(p."emailsAdditionalEmails") = 'array'
    THEN ARRAY(SELECT jsonb_array_elements_text(p."emailsAdditionalEmails")) ELSE '{}' END AS additional,
  nullif(btrim(p."jobTitle"), '') AS job_title,
  (SELECT c.id FROM company c WHERE c.id = p."companyId" AND c."deletedAt" IS NULL) AS company,
  coalesce((SELECT btrim(c.name) FROM company c WHERE c.id = p."companyId" AND c."deletedAt" IS NULL), '') AS company_name"#;

fn text(value: String) -> Value {
    if value.is_empty() { Value::Null } else { Value::String(value) }
}

fn columns(pairs: Vec<(&str, Value)>) -> Map<String, Value> {
    pairs.into_iter().map(|(column, value)| (column.to_owned(), value)).collect()
}

fn javascript_space(c: char) -> bool {
    matches!(
        c,
        '\t' | '\n' | '\u{b}' | '\u{c}' | '\r' | ' ' | '\u{a0}' | '\u{1680}' | '\u{2000}'
            ..='\u{200a}'
                | '\u{2028}'
                | '\u{2029}'
                | '\u{202f}'
                | '\u{205f}'
                | '\u{3000}'
                | '\u{feff}'
    )
}

fn address(value: &str) -> bool {
    let Some((local, domain)) = value.split_once('@') else { return false };
    let part = |text: &str, most: usize, quote: bool| {
        (1..=most).contains(&text.chars().count())
            && !text.chars().any(|c| c == '@' || javascript_space(c) || (quote && c == '"'))
    };
    value.encode_utf16().count() <= 255 && part(local, 64, true) && part(domain, 255, false)
}

fn emails(emails: SetEmails) -> Result<Map<String, Value>, Refusal> {
    let given = emails.primary.iter().chain(&emails.additional);
    if let Some(bad) = given.filter(|one| !one.is_empty()).find(|one| !address(one)) {
        return Err(Refusal::on(
            "emails",
            "input.invalid",
            format!("{bad:?} is not an e-mail address Twenty accepts."),
        ));
    }
    let additional: Vec<Value> =
        emails.additional.iter().map(|one| Value::String(one.to_lowercase())).collect();
    Ok(columns(vec![
        ("emailsPrimaryEmail", text(emails.primary.unwrap_or_default().to_lowercase())),
        (
            "emailsAdditionalEmails",
            if additional.is_empty() { Value::Null } else { json!(additional) },
        ),
    ]))
}

pub async fn update(
    store: &Store,
    actor: &Actor,
    id: PersonId,
    if_updated_at: String,
    changes: PersonChanges,
    dry_run: bool,
) -> Result<Updated, Refusal> {
    let mut set = Vec::new();
    if let Some(name) = changes.name {
        let columns =
            columns(vec![("nameFirstName", text(name.first)), ("nameLastName", text(name.last))]);
        set.push(Field { name: "name", columns });
    }
    if let Some(title) = changes.job_title {
        let columns = columns(vec![("jobTitle", text(title.unwrap_or_default()))]);
        set.push(Field { name: "jobTitle", columns });
    }
    if let Some(given) = changes.emails {
        set.push(Field { name: "emails", columns: emails(given)? });
    }
    let change = Change { object: Object::Person, id: id.0, if_updated_at, set, dry_run };
    let written = write::<Row>(store, actor, change, RETURNING).await?;
    let withheld = withheld(&actor.rights);
    let changed = Settable::ALL
        .into_iter()
        .filter(|field| written.changed.iter().any(|name| name == field.name()))
        .collect();
    let person = person(written.row, &withheld, Some(written.updated_at));
    Ok(Updated { person, changed, withheld })
}
