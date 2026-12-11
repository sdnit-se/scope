use model::{Actor, Caller, Object, Refusal};
use serde_json::{Map, Value};
use sqlx::postgres::PgRow;
use sqlx::types::Uuid;
use sqlx::{AssertSqlSafe, FromRow, Row};

use crate::{Store, failed};

pub struct Field {
    pub name: &'static str,
    pub columns: Map<String, Value>,
}

pub struct Change {
    pub object: Object,
    pub id: Uuid,
    pub if_updated_at: String,
    pub set: Vec<Field>,
    pub dry_run: bool,
}

pub struct Written<R> {
    pub row: R,
    pub changed: Vec<String>,
    pub updated_at: String,
}

pub fn timestamp(column: &str) -> String {
    format!(r#"to_char({column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')"#)
}

const NAMED: &str = "SELECT set_config('scope.actor', $1, true), set_config('scope.request', gen_random_uuid()::text, true)";

const UNIQUE: &str =
    "SELECT a.attname::text FROM pg_class c JOIN pg_index i ON i.indexrelid = c.oid
JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY (i.indkey) WHERE c.relname = $1";

fn quoted(name: &str) -> String {
    format!("\"{}\"", name.replace('"', "\"\""))
}

fn update(change: &Change, returning: &str) -> String {
    let table = quoted(change.object.name());
    let columns: Vec<String> =
        change.set.iter().flat_map(|field| field.columns.keys()).map(|c| quoted(c)).collect();
    let list = columns.join(", ");
    let changed: Vec<String> = change
        .set
        .iter()
        .map(|field| {
            let of = |row: &str| {
                field.columns.keys().map(|c| format!("{row}.{}", quoted(c))).collect::<Vec<_>>()
            };
            format!(
                "CASE WHEN ({}) IS DISTINCT FROM ({}) THEN '{}' END",
                of("o").join(", "),
                of("p").join(", "),
                field.name
            )
        })
        .collect();
    format!(
        r#"UPDATE {table} p SET ({list}, "updatedAt", "updatedBySource", "updatedByWorkspaceMemberId", "updatedByName", "updatedByContext")
  = (SELECT {list}, now(), "updatedBySource", "updatedByWorkspaceMemberId", "updatedByName", "updatedByContext"
     FROM jsonb_populate_record(NULL::{table}, $3::text::jsonb))
FROM (SELECT id, "updatedAt", {list} FROM {table} WHERE id = $1 AND "deletedAt" IS NULL FOR UPDATE) o
WHERE p.id = o.id AND p."updatedAt" = $2::timestamptz
RETURNING {returning}, array_remove(ARRAY[{}]::text[], NULL) AS scope_changed,
  {} AS scope_was, {} AS scope_now"#,
        changed.join(", "),
        timestamp(r#"o."updatedAt""#),
        timestamp(r#"p."updatedAt""#),
    )
}

pub async fn write<R>(
    store: &Store,
    actor: &Actor,
    change: Change,
    returning: &str,
) -> Result<Written<R>, Refusal>
where
    R: for<'r> FromRow<'r, PgRow> + Send + Unpin,
{
    let object = change.object.name();
    if change.set.is_empty() {
        return Err(Refusal::on("set", "input.invalid", "set must name at least one field."));
    }
    if !actor.rights.updates.iter().any(|name| name == object) {
        return Err(Refusal::new(
            "forbidden",
            format!("Your role in Twenty may not update a {object}."),
        ));
    }
    if let Some(field) =
        change.set.iter().find(|field| !actor.rights.writes_field(change.object, field.name))
    {
        return Err(Refusal::on(
            field.name,
            "forbidden",
            format!("Your role in Twenty may not change {} on a {object}.", field.name),
        ));
    }
    let (source, member) = match actor.caller {
        Caller::Member(member) => ("MANUAL", Value::String(member.0.to_string())),
        Caller::ApiKey(_) => ("API", Value::Null),
    };
    let mut values: Map<String, Value> =
        change.set.iter().flat_map(|field| field.columns.clone()).collect();
    for (column, value) in [
        ("updatedBySource", Value::String(source.to_owned())),
        ("updatedByWorkspaceMemberId", member),
        ("updatedByName", Value::String(actor.name.clone())),
        ("updatedByContext", Value::Object(Map::new())),
    ] {
        values.insert(column.to_owned(), value);
    }
    let mut transaction = store.writer.begin().await.map_err(failed)?;
    let (_, request): (String, String) = sqlx::query_as(NAMED)
        .bind(actor.caller.to_string())
        .fetch_one(&mut *transaction)
        .await
        .map_err(failed)?;
    let answer = sqlx::query(AssertSqlSafe(update(&change, returning)))
        .bind(change.id)
        .bind(&change.if_updated_at)
        .bind(Value::Object(values).to_string())
        .fetch_optional(&mut *transaction)
        .await;
    let row = match answer {
        Ok(row) => row,
        Err(error) => {
            drop(transaction);
            return Err(refused(store, &change, error).await);
        }
    };
    let Some(row) = row else {
        let current: Option<String> = sqlx::query_scalar(AssertSqlSafe(format!(
            r#"SELECT {} FROM {} WHERE id = $1 AND "deletedAt" IS NULL"#,
            timestamp(r#""updatedAt""#),
            quoted(object)
        )))
        .bind(change.id)
        .fetch_optional(&mut *transaction)
        .await
        .map_err(failed)?;
        return Err(match current {
            None => Refusal::new("not_found", format!("There is no {object} with that id.")),
            Some(current) => Refusal {
                updated_at: Some(current),
                ..Refusal::new(
                    "conflict",
                    format!(
                        "The {object} changed after ifUpdatedAt. Read it again and send its updatedAt."
                    ),
                )
            },
        });
    };
    let changed: Vec<String> = row.try_get("scope_changed").map_err(failed)?;
    let kept = !change.dry_run && !changed.is_empty();
    let updated_at: String =
        row.try_get(if kept { "scope_now" } else { "scope_was" }).map_err(failed)?;
    let row = R::from_row(&row).map_err(failed)?;
    if kept {
        transaction.commit().await.map_err(failed)?;
    } else {
        transaction.rollback().await.map_err(failed)?;
    }
    tracing::info!(request, object, record = %change.id, ?changed, dry_run = change.dry_run, "written");
    Ok(Written { row, changed, updated_at })
}

async fn refused(store: &Store, change: &Change, error: sqlx::Error) -> Refusal {
    let Some(database) = error.as_database_error() else {
        return failed(error);
    };
    match database.code().as_deref() {
        Some("22007" | "22008") => Refusal::on(
            "ifUpdatedAt",
            "input.invalid",
            "ifUpdatedAt must be a timestamp, as updatedAt is given.",
        ),
        Some("23505") => {
            let index = database.constraint().unwrap_or_default().to_owned();
            let columns: Vec<String> = sqlx::query_scalar(UNIQUE)
                .bind(index)
                .fetch_all(&store.pool)
                .await
                .unwrap_or_default();
            let field = change
                .set
                .iter()
                .find(|field| columns.iter().any(|column| field.columns.contains_key(column)));
            match field {
                Some(field) => Refusal::on(
                    field.name,
                    "input.taken",
                    format!(
                        "Another {}, perhaps a deleted one, already has this {}.",
                        change.object.name(),
                        field.name
                    ),
                ),
                None => failed(error),
            }
        }
        _ => failed(error),
    }
}
