use model::{CompanyId, PersonId, Refusal};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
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

#[derive(Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Cursor {
    pub name: String,
    pub id: PersonId,
}

type Row = (Uuid, String, String, Option<String>, Option<String>, Option<Uuid>, String, String);

pub async fn people(
    store: &Store,
    search: &str,
    after: Option<&Cursor>,
    limit: usize,
) -> Result<(Vec<Person>, Option<Cursor>), Refusal> {
    let mut rows: Vec<Row> = sqlx::query_as(include_str!("people.sql"))
        .bind(search)
        .bind(after.map(|cursor| cursor.id.0))
        .bind(after.map(|cursor| cursor.name.as_str()))
        .bind(limit as i64 + 1)
        .fetch_all(&store.pool)
        .await
        .map_err(failed)?;
    let next = if rows.len() > limit {
        rows.truncate(limit);
        rows.last().map(|row| Cursor { name: row.7.clone(), id: PersonId(row.0) })
    } else {
        None
    };
    let people = rows
        .into_iter()
        .map(|(id, first_name, last_name, email, job_title, company, company_name, _)| Person {
            id: PersonId(id),
            first_name,
            last_name,
            email,
            job_title,
            company: company.map(|id| Company { id: CompanyId(id), name: company_name }),
        })
        .collect();
    Ok((people, next))
}
