pub mod person;
pub mod sign_in;
mod token;

use model::{CompanyId, Object, PersonId, Refusal, Rights};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use store::{Store, failed};
use uuid::Uuid;

#[derive(Serialize, JsonSchema)]
pub struct Emails {
    pub primary: Option<String>,
    pub additional: Vec<String>,
}

#[derive(Serialize, JsonSchema)]
pub struct Name {
    pub first: String,
    pub last: String,
}

#[derive(Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct Person {
    pub id: PersonId,
    pub name: Name,
    pub emails: Option<Emails>,
    pub job_title: Option<String>,
    pub company: Option<Company>,
    pub updated_at: String,
}

#[derive(Serialize, JsonSchema)]
pub struct Company {
    pub id: CompanyId,
    pub name: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub enum PersonField {
    Emails,
    JobTitle,
    Company,
}

impl PersonField {
    const ALL: [PersonField; 3] =
        [PersonField::Emails, PersonField::JobTitle, PersonField::Company];

    fn needs(self) -> &'static [(Object, &'static str)] {
        match self {
            PersonField::Emails => &[(Object::Person, "emails")],
            PersonField::JobTitle => &[(Object::Person, "jobTitle")],
            PersonField::Company => &[(Object::Person, "company"), (Object::Company, "name")],
        }
    }
}

#[derive(Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Cursor {
    pub name: String,
    pub id: PersonId,
}

#[derive(FromRow)]
struct Row {
    id: Uuid,
    first_name: String,
    last_name: String,
    email: Option<String>,
    additional: Vec<String>,
    job_title: Option<String>,
    company: Option<Uuid>,
    company_name: String,
    #[sqlx(default)]
    sort_name: String,
    #[sqlx(default)]
    updated_at: String,
}

fn withheld(rights: &Rights) -> Vec<PersonField> {
    PersonField::ALL
        .into_iter()
        .filter(|field| {
            !field.needs().iter().all(|(object, name)| rights.reads_field(*object, name))
        })
        .collect()
}

fn person(row: Row, withheld: &[PersonField], updated_at: Option<String>) -> Person {
    let shown = |field| !withheld.contains(&field);
    Person {
        id: PersonId(row.id),
        name: Name { first: row.first_name, last: row.last_name },
        emails: shown(PersonField::Emails)
            .then_some(Emails { primary: row.email, additional: row.additional }),
        job_title: row.job_title.filter(|_| shown(PersonField::JobTitle)),
        company: row
            .company
            .filter(|_| shown(PersonField::Company))
            .map(|id| Company { id: CompanyId(id), name: row.company_name }),
        updated_at: updated_at.unwrap_or(row.updated_at),
    }
}

pub struct Page {
    pub people: Vec<Person>,
    pub next: Option<Cursor>,
    pub withheld: Vec<PersonField>,
}

pub async fn people(
    store: &Store,
    rights: &Rights,
    search: &str,
    after: Option<&Cursor>,
    limit: usize,
) -> Result<Page, Refusal> {
    let withheld = withheld(rights);
    let shown = |field| !withheld.contains(&field);
    let mut rows: Vec<Row> = sqlx::query_as(include_str!("people.sql"))
        .bind(search)
        .bind(after.map(|cursor| cursor.id.0))
        .bind(after.map(|cursor| cursor.name.as_str()))
        .bind(limit as i64 + 1)
        .bind(shown(PersonField::Emails))
        .bind(shown(PersonField::Company))
        .fetch_all(&store.pool)
        .await
        .map_err(failed)?;
    let next = if rows.len() > limit {
        rows.truncate(limit);
        rows.last().map(|row| Cursor { name: row.sort_name.clone(), id: PersonId(row.id) })
    } else {
        None
    };
    let people = rows.into_iter().map(|row| person(row, &withheld, None)).collect();
    Ok(Page { people, next, withheld })
}
