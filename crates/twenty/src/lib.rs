mod filter;
pub mod person;
pub mod records;
pub mod sign_in;
mod token;

use model::{CompanyId, Object, PersonId, Rights};
use schemars::JsonSchema;
use serde::Serialize;
use sqlx::FromRow;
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
