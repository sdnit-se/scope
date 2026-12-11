pub mod sign_in;
mod token;

use model::{CompanyId, Object, PersonId, Refusal, Rights};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use store::{Store, failed};
use uuid::Uuid;

#[derive(Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct Person {
    pub id: PersonId,
    pub first_name: String,
    pub last_name: String,
    pub email: Option<String>,
    pub job_title: Option<String>,
    pub company: Option<Company>,
}

#[derive(Serialize, JsonSchema)]
pub struct Company {
    pub id: CompanyId,
    pub name: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub enum PersonField {
    Email,
    JobTitle,
    Company,
}

impl PersonField {
    const ALL: [PersonField; 3] = [PersonField::Email, PersonField::JobTitle, PersonField::Company];

    fn needs(self) -> &'static [(Object, &'static str)] {
        match self {
            PersonField::Email => &[(Object::Person, "emails")],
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
    job_title: Option<String>,
    company: Option<Uuid>,
    company_name: String,
    sort_name: String,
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
    let withheld: Vec<PersonField> = PersonField::ALL
        .into_iter()
        .filter(|field| {
            !field.needs().iter().all(|(object, name)| rights.reads_field(*object, name))
        })
        .collect();
    let shown = |field| !withheld.contains(&field);
    let mut rows: Vec<Row> = sqlx::query_as(include_str!("people.sql"))
        .bind(search)
        .bind(after.map(|cursor| cursor.id.0))
        .bind(after.map(|cursor| cursor.name.as_str()))
        .bind(limit as i64 + 1)
        .bind(shown(PersonField::Email))
        .bind(shown(PersonField::JobTitle))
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
    let people = rows
        .into_iter()
        .map(|row| Person {
            id: PersonId(row.id),
            first_name: row.first_name,
            last_name: row.last_name,
            email: row.email,
            job_title: row.job_title,
            company: row.company.map(|id| Company { id: CompanyId(id), name: row.company_name }),
        })
        .collect();
    Ok(Page { people, next, withheld })
}
