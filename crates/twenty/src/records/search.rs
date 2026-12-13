use super::{Meta, fields, named, quoted};
use model::{Refusal, Rights};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use serde_json::json;
use sqlx::{AssertSqlSafe, FromRow, Postgres, Transaction};
use store::{Store, failed};
use uuid::Uuid;

#[derive(Deserialize, JsonSchema)]
struct SearchLabel {
    value: String,
    label: String,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct SearchRecords {
    object: String,
    search: String,
    currencies: Option<Vec<SearchLabel>>,
}

#[derive(Serialize, JsonSchema)]
pub struct SearchResults {
    matches: Vec<SearchMatch>,
}

#[derive(Serialize, JsonSchema, FromRow)]
struct SearchMatch {
    id: Uuid,
    field: String,
    snippet: String,
}

fn text(field: &Meta, index: usize, joins: &mut Vec<String>) -> Option<String> {
    let name = &field.name;
    let own = format!("t.{}", quoted(name)?);
    let strings = |suffix: &str| {
        format!(
            r#"(SELECT string_agg(v #>> '{{}}', ' ') FROM jsonb_path_query(t."{name}{suffix}", 'strict $.** ? (@.type() == "string")') v)"#
        )
    };
    Some(match field.kind.as_str() {
        "TEXT" | "NUMBER" | "NUMERIC" => format!("{own}::text"),
        "FULL_NAME" => named(name, Some("FULL_NAME"), "t")?,
        "ACTOR" => format!(r#"t."{name}Name""#),
        "ARRAY" => format!("array_to_string({own}, ' ')"),
        "ADDRESS" => format!(
            r#"concat_ws(' ', t."{name}AddressStreet1", t."{name}AddressStreet2", t."{name}AddressCity", t."{name}AddressPostcode", t."{name}AddressState", t."{name}AddressCountry")"#
        ),
        "EMAILS" => {
            format!(r#"concat_ws(' ', t."{name}PrimaryEmail", {})"#, strings("AdditionalEmails"))
        }
        "LINKS" => format!(
            r#"concat_ws(' ', t."{name}PrimaryLinkLabel", t."{name}PrimaryLinkUrl", {})"#,
            strings("SecondaryLinks")
        ),
        "PHONES" => format!(
            r#"concat_ws(' ', concat(t."{name}PrimaryPhoneCallingCode", t."{name}PrimaryPhoneNumber"), {})"#,
            strings("AdditionalPhones")
        ),
        "CURRENCY" => format!(
            r#"concat_ws(' ', trim_scale(t."{name}AmountMicros" / 1000000::numeric), $2::jsonb -> '{name}' ->> t."{name}CurrencyCode", t."{name}CurrencyCode")"#
        ),
        "SELECT" => format!("$2::jsonb -> '{name}' ->> {own}::text"),
        "MULTI_SELECT" => format!(
            "(SELECT string_agg($2::jsonb -> '{name}' ->> v::text, ' ') FROM unnest({own}) v)"
        ),
        "RICH_TEXT" => {
            let doc = format!(r#"coalesce(nullif(t."{name}Tiptap", ''), t."{name}Blocknote")"#);
            format!(
                r#"coalesce(nullif(t."{name}Markdown", ''), (SELECT string_agg(v #>> '{{}}', ' ') FROM jsonb_path_query(CASE WHEN pg_input_is_valid({doc}, 'jsonb') THEN {doc}::jsonb END, 'strict $.** ? (exists(@.text)).text', '{{}}', true) v))"#
            )
        }
        "RELATION"
            if !field.many()
                && matches!(field.target_label_kind.as_deref(), Some("TEXT" | "FULL_NAME")) =>
        {
            joins.push(field.column(index)?.join?);
            named(
                field.target_label.as_deref()?,
                field.target_label_kind.as_deref(),
                &format!("r{index}"),
            )?
        }
        _ => return None,
    })
}

pub struct SearchStatement {
    pub transaction: Transaction<'static, Postgres>,
    pub sql: String,
    labels: Option<String>,
}

pub async fn prepare(
    store: &Store,
    rights: &Rights,
    input: &SearchRecords,
) -> Result<Option<SearchStatement>, Refusal> {
    let fields = fields(store, rights, &input.object).await?;
    let table = fields
        .first()
        .and_then(|field| quoted(&field.object_table))
        .ok_or_else(Refusal::internal)?;
    let mut joins = Vec::new();
    let mut values = Vec::new();
    let mut labels = json!({});
    for (index, field) in fields.iter().enumerate() {
        if !field.readable(rights, &input.object) {
            continue;
        }
        if let Some(body) = text(field, index, &mut joins) {
            values.push(format!("('{}', {body})", field.name));
            if matches!(field.kind.as_str(), "SELECT" | "MULTI_SELECT" | "CURRENCY") {
                let options = field
                    .options
                    .as_deref()
                    .and_then(|s| serde_json::from_str::<Vec<SearchLabel>>(s).ok());
                let choices = if field.kind == "CURRENCY" { &input.currencies } else { &options };
                labels[&field.name] = json!({});
                for choice in choices.iter().flatten() {
                    labels[&field.name][&choice.value] = json!(choice.label);
                }
            }
        }
    }
    if values.is_empty() || input.search.trim().is_empty() {
        return Ok(None);
    }
    let sql = format!(
        r#"SELECT t.id, hit.field, substr(hit.body, greatest(1, hit.pos - 24), 64) AS snippet
FROM {table} t {joins}
CROSS JOIN LATERAL (
  SELECT * FROM (
    SELECT field, body, strpos(lower(body COLLATE "sv-x-icu"), lower($1 COLLATE "sv-x-icu")) AS pos
    FROM (VALUES {values}) parts(field, body)
  ) hits WHERE pos > 0 LIMIT 1
) hit WHERE t."deletedAt" IS NULL"#,
        joins = joins.join(" "),
        values = values.join(", ")
    );
    let labels = (labels != json!({})).then(|| labels.to_string());
    let mut transaction = store.pool.begin().await.map_err(failed)?;
    sqlx::query("SET LOCAL enable_memoize = off")
        .execute(&mut *transaction)
        .await
        .map_err(failed)?;
    Ok(Some(SearchStatement { transaction, sql, labels }))
}

pub async fn search(
    store: &Store,
    rights: &Rights,
    input: SearchRecords,
) -> Result<SearchResults, Refusal> {
    let Some(SearchStatement { mut transaction, sql, labels }) =
        prepare(store, rights, &input).await?
    else {
        return Ok(SearchResults { matches: Vec::new() });
    };
    let mut query = sqlx::query_as(AssertSqlSafe(sql)).bind(input.search.trim());
    if let Some(labels) = labels {
        query = query.bind(labels);
    }
    let matches = query.fetch_all(&mut *transaction).await.map_err(failed)?;
    transaction.commit().await.map_err(failed)?;
    Ok(SearchResults { matches })
}
