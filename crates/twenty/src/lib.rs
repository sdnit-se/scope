pub mod list;
pub mod person;
pub mod sign_in;
mod token;

use list::{Column, Table};
use model::{CompanyId, Object, PersonId, Rights};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use uuid::Uuid;

#[derive(Serialize, Deserialize, JsonSchema)]
pub struct Emails {
    pub primary: Option<String>,
    pub additional: Vec<String>,
}

#[derive(Serialize, Deserialize, JsonSchema)]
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

#[derive(Serialize, Deserialize, JsonSchema)]
pub struct Company {
    pub id: CompanyId,
    pub name: String,
}

list!(PersonField, PersonRow, PersonId, SortPeople, FindPeople, FoundPeople, {
    Name name "name": Name,
    Emails emails "emails": Emails,
    Phone phone "phone": String,
    JobTitle job_title "jobTitle": String,
    Linkedin linkedin "linkedin": String,
    Company company "company": Company,
    CreatedAt created_at "createdAt": String,
});

pub const PEOPLE: Table = Table {
    from: r#"person t LEFT JOIN company c ON c.id = t."companyId" AND c."deletedAt" IS NULL"#,
    columns: &[
        Column {
            name: "name",
            value: r#"jsonb_build_object('first', coalesce(btrim(t."nameFirstName"), ''), 'last', coalesce(btrim(t."nameLastName"), ''))"#,
            text: Some(r#"concat_ws(' ', t."nameFirstName", t."nameLastName")"#),
            sort: Some((
                r#"btrim(concat_ws(' ', btrim(t."nameFirstName"), btrim(t."nameLastName"))) COLLATE "sv-x-icu""#,
                "text",
            )),
            needs: &[],
        },
        Column {
            name: "emails",
            value: r#"jsonb_build_object('primary', nullif(btrim(t."emailsPrimaryEmail"), ''), 'additional',
  CASE WHEN jsonb_typeof(t."emailsAdditionalEmails") = 'array' THEN t."emailsAdditionalEmails" ELSE '[]' END)"#,
            text: Some(r#"t."emailsPrimaryEmail""#),
            sort: Some((r#"nullif(lower(btrim(t."emailsPrimaryEmail")), '')"#, "text")),
            needs: &[(Object::Person, "emails")],
        },
        Column {
            name: "phone",
            value: r#"to_jsonb(CASE WHEN nullif(btrim(t."phonesPrimaryPhoneNumber"), '') IS NOT NULL
  THEN concat_ws(' ', nullif(btrim(t."phonesPrimaryPhoneCallingCode"), ''), btrim(t."phonesPrimaryPhoneNumber")) END)"#,
            text: None,
            sort: None,
            needs: &[(Object::Person, "phones")],
        },
        Column {
            name: "jobTitle",
            value: r#"to_jsonb(nullif(btrim(t."jobTitle"), ''))"#,
            text: None,
            sort: Some((r#"nullif(btrim(t."jobTitle"), '') COLLATE "sv-x-icu""#, "text")),
            needs: &[(Object::Person, "jobTitle")],
        },
        Column {
            name: "linkedin",
            value: r#"to_jsonb(nullif(btrim(t."linkedinLinkPrimaryLinkUrl"), ''))"#,
            text: None,
            sort: None,
            needs: &[(Object::Person, "linkedinLink")],
        },
        Column {
            name: "company",
            value: r#"CASE WHEN c.id IS NOT NULL THEN jsonb_build_object('id', c.id, 'name', coalesce(btrim(c.name), '')) END"#,
            text: None,
            sort: Some((r#"nullif(btrim(c.name), '') COLLATE "sv-x-icu""#, "text")),
            needs: &[(Object::Person, "company"), (Object::Company, "name")],
        },
        Column {
            name: "createdAt",
            value: r#"to_jsonb(to_char(t."createdAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'))"#,
            text: None,
            sort: Some((r#"t."createdAt""#, "timestamptz")),
            needs: &[(Object::Person, "createdAt")],
        },
    ],
};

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
    PEOPLE.withheld(rights)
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
