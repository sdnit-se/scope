use model::{CompanyId, PersonId, Refusal};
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
    Ok((people, next))
}
