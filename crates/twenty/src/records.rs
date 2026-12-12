use model::{Refusal, Rights};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use serde_json::value::RawValue;
use sqlx::{AssertSqlSafe, FromRow};
use store::{Store, failed, timestamp};

use crate::filter::{self, Bind, Binds, Filter};
use uuid::Uuid;

const MOST: usize = 2000;

const FIELDS: &str = r#"SELECT f.name, f.label, f.type AS kind, f.options::text AS options,
  f.settings ->> 'joinColumnName' AS join_column, t."nameSingular" AS target,
  CASE WHEN ta."universalIdentifier" = $3 THEN '' ELSE '_' END || t."nameSingular" AS target_table,
  tl.name AS target_label, tl.type AS target_label_kind, o."labelSingular" AS object_label,
  CASE WHEN a."universalIdentifier" = $3 THEN '' ELSE '_' END || o."nameSingular" AS object_table,
  f.id = o."labelIdentifierFieldMetadataId" AS is_label, f.settings ->> 'relationType' AS relation,
  bf.name AS back, bf.settings ->> 'joinColumnName' AS back_column,
  t."isSystem" AS target_system, ti.name AS target_image, ti.type AS target_image_kind
FROM core."objectMetadata" o
JOIN core.application a ON a.id = o."applicationId"
JOIN core."fieldMetadata" f ON f."objectMetadataId" = o.id AND {f}
LEFT JOIN core."objectMetadata" t ON t.id = f."relationTargetObjectMetadataId"
LEFT JOIN core.application ta ON ta.id = t."applicationId"
LEFT JOIN core."fieldMetadata" tl ON tl.id = t."labelIdentifierFieldMetadataId"
LEFT JOIN core."fieldMetadata" bf ON bf.id = f."relationTargetFieldMetadataId"
LEFT JOIN core."fieldMetadata" ti ON ti.id = t."imageIdentifierFieldMetadataId" AND {ti}
WHERE o."workspaceId" = $1 AND o."nameSingular" = $2 AND {o} AND NOT o."isSystem" AND (t.id IS NULL OR {t})
  AND f.type NOT IN ('TS_VECTOR', 'MORPH_RELATION') AND f.name NOT IN ('id', 'deletedAt')
  AND (f.type <> 'RELATION' OR f.settings ->> 'relationType' = 'MANY_TO_ONE'
    OR f.settings ->> 'relationType' = 'ONE_TO_MANY' AND NOT t."isSystem" AND {bf})
ORDER BY f."createdAt", f.name"#;

const BUDGET: i64 = 2_000_000;

fn active(alias: &str) -> String {
    format!(
        r#"coalesce(CASE WHEN jsonb_typeof({alias}.overrides -> 'isActive') = 'boolean' THEN ({alias}.overrides ->> 'isActive')::boolean END,
  (SELECT (e.value ->> 'isActive')::boolean FROM jsonb_each(CASE WHEN jsonb_typeof({alias}.overrides) = 'object' THEN {alias}.overrides END) e
    WHERE jsonb_typeof(e.value -> 'isActive') = 'boolean' LIMIT 1), {alias}."isActive")"#
    )
}

const STANDARD: &str = "20202020-64aa-4b6f-b003-9c74b97cee20";

const PARTS: [(&str, &[&str]); 8] = [
    ("FULL_NAME", &["firstName", "lastName"]),
    ("EMAILS", &["primaryEmail", "additionalEmails"]),
    (
        "PHONES",
        &[
            "primaryPhoneNumber",
            "primaryPhoneCountryCode",
            "primaryPhoneCallingCode",
            "additionalPhones",
        ],
    ),
    ("LINKS", &["primaryLinkLabel", "primaryLinkUrl", "secondaryLinks"]),
    ("CURRENCY", &["amountMicros", "currencyCode"]),
    (
        "ADDRESS",
        &[
            "addressStreet1",
            "addressStreet2",
            "addressCity",
            "addressPostcode",
            "addressState",
            "addressCountry",
            "addressLat",
            "addressLng",
        ],
    ),
    ("ACTOR", &["source", "workspaceMemberId", "name", "context"]),
    ("RICH_TEXT", &["blocknote", "markdown", "tiptap"]),
];

#[derive(Clone, Copy, Default, PartialEq, Eq, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub enum Direction {
    #[default]
    Asc,
    Desc,
}

#[derive(Serialize, Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Cursor {
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub key: Option<String>,
    pub id: Uuid,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct Sort {
    pub field: String,
    #[serde(default)]
    pub direction: Direction,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct FindRecords {
    pub object: String,
    pub fields: Option<Vec<String>>,
    pub sort: Option<Sort>,
    pub search: Option<String>,
    pub after: Option<Cursor>,
    #[schemars(range(min = 1, max = 2000))]
    pub limit: Option<usize>,
    pub filters: Option<Vec<Filter>>,
    #[serde(rename = "deletedSince")]
    pub deleted_since: Option<String>,
}

fn rows(_: &mut schemars::SchemaGenerator) -> schemars::Schema {
    schemars::json_schema!({ "type": "array", "items": { "type": "object", "required": ["id"],
        "properties": { "id": { "type": "string" } }, "additionalProperties": true } })
}

#[derive(Serialize, JsonSchema)]
pub struct FoundRecords {
    #[schemars(schema_with = "rows")]
    pub rows: Box<RawValue>,
    pub next: Option<Cursor>,
    pub withheld: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub deleted: Option<Vec<Uuid>>,
    #[serde(rename = "asOf")]
    pub as_of: String,
}

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct DescribeObject {
    pub object: String,
}

#[derive(Serialize, JsonSchema)]
pub struct Description {
    pub label: String,
    pub fields: Vec<FieldInfo>,
}

#[derive(Serialize, JsonSchema)]
pub struct FieldInfo {
    pub name: String,
    pub label: String,
    #[serde(rename = "type")]
    pub kind: String,
    pub sortable: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub options: Option<Vec<Choice>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub target: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub relation: Option<String>,
}

#[derive(Serialize, Deserialize, JsonSchema)]
pub struct Choice {
    pub value: String,
    pub label: String,
    pub color: Option<String>,
}

#[derive(FromRow)]
struct Meta {
    name: String,
    label: String,
    kind: String,
    options: Option<String>,
    join_column: Option<String>,
    target: Option<String>,
    target_table: Option<String>,
    target_label: Option<String>,
    target_label_kind: Option<String>,
    object_label: String,
    object_table: String,
    is_label: bool,
    relation: Option<String>,
    back: Option<String>,
    back_column: Option<String>,
    target_system: Option<bool>,
    target_image: Option<String>,
    target_image_kind: Option<String>,
    #[sqlx(skip)]
    image_shown: bool,
}

struct Column {
    value: String,
    sort: Option<(String, &'static str)>,
    text: Option<String>,
    join: Option<String>,
}

#[derive(FromRow)]
struct Found {
    rows: String,
    shown: i64,
    found: i64,
    key: Option<String>,
    id: Option<Uuid>,
    as_of: String,
}

fn quoted(name: &str) -> Option<String> {
    let plain = !name.is_empty() && name.chars().all(|c| c.is_ascii_alphanumeric() || c == '_');
    plain.then(|| format!("\"{name}\""))
}

fn value(kind: &str, name: &str, alias: &str) -> Option<String> {
    let own = format!("{alias}.{}", quoted(name)?);
    if let Some((_, parts)) = PARTS.iter().find(|(composite, _)| *composite == kind) {
        let pairs: Option<Vec<String>> = parts
            .iter()
            .map(|part| {
                let (first, rest) = part.split_at(1);
                let column = quoted(&format!("{name}{}{rest}", first.to_uppercase()))?;
                Some(format!("'{part}', nullif(to_jsonb({alias}.{column}), '\"\"')"))
            })
            .collect();
        return Some(format!(
            "nullif(jsonb_strip_nulls(jsonb_build_object({})), '{{}}')",
            pairs?.join(", ")
        ));
    }
    Some(match kind {
        "TEXT" => format!("to_jsonb(nullif({own}, ''))"),
        "DATE_TIME" => format!("to_jsonb({})", timestamp(&own)),
        _ => format!("to_jsonb({own})"),
    })
}

fn ordered(expression: &str) -> String {
    format!(r#"nullif(btrim({expression}), '') COLLATE "sv-x-icu""#)
}

impl Meta {
    fn column(&self, index: usize) -> Option<Column> {
        let own = format!("t.{}", quoted(&self.name)?);
        let at = |part: &str| {
            let (first, rest) = part.split_at(1);
            quoted(&format!("{}{}{rest}", self.name, first.to_uppercase()))
                .map(|c| format!("t.{c}"))
        };
        let full_name =
            || Some(format!("concat_ws(' ', {}, {})", at("firstName")?, at("lastName")?));
        let mut column = Column {
            value: value(&self.kind, &self.name, "t")?,
            sort: None,
            text: None,
            join: None,
        };
        let image =
            |alias: &str| match (self.image_shown, &self.target_image, &self.target_image_kind) {
                (true, Some(name), Some(kind)) => {
                    value(kind, name, alias).or(Some("NULL".to_owned()))
                }
                _ => Some("NULL".to_owned()),
            };
        if PARTS.iter().any(|(kind, _)| *kind == self.kind) {
            column.sort = match self.kind.as_str() {
                "FULL_NAME" => Some((ordered(&full_name()?), "text")),
                "EMAILS" => {
                    Some((format!("nullif(lower(btrim({})), '')", at("primaryEmail")?), "text"))
                }
                "LINKS" => Some((ordered(&at("primaryLinkUrl")?), "text")),
                "CURRENCY" => Some((at("amountMicros")?, "numeric")),
                "ADDRESS" => Some((ordered(&at("addressCity")?), "text")),
                "ACTOR" => Some((ordered(&at("name")?), "text")),
                _ => None,
            };
            column.text = match self.kind.as_str() {
                "FULL_NAME" if self.is_label => full_name(),
                "EMAILS" => at("primaryEmail"),
                _ => None,
            };
            return Some(column);
        }
        match self.kind.as_str() {
            "RELATION" if self.relation.as_deref() == Some("ONE_TO_MANY") => {
                let label = self.target_label.as_deref()?;
                let name = if self.target_label_kind.as_deref() == Some("FULL_NAME") {
                    let part = |suffix| quoted(&format!("{label}{suffix}"));
                    format!("concat_ws(' ', r.{}, r.{})", part("FirstName")?, part("LastName")?)
                } else {
                    format!("r.{}::text", quoted(label)?)
                };
                column.value = format!(
                    r#"(SELECT CASE WHEN count(*) > 0 THEN jsonb_build_object('count', count(*), 'first',
  jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'image', x.image) ORDER BY x.n) FILTER (WHERE x.n <= 5)) END
  FROM (SELECT r.id, coalesce(btrim({name}), '') AS name, ({}) AS image,
    row_number() OVER (ORDER BY {} NULLS LAST, r.id) AS n
    FROM {} r WHERE r.{} = t.id AND r."deletedAt" IS NULL) x)"#,
                    image("r")?,
                    ordered(&name),
                    quoted(self.target_table.as_deref()?)?,
                    quoted(self.back_column.as_deref()?)?
                );
            }
            "RELATION" => {
                let alias = format!("r{index}");
                let label = quoted(self.target_label.as_deref()?)?;
                let name = if self.target_label_kind.as_deref() == Some("FULL_NAME") {
                    let part =
                        |suffix| quoted(&format!("{}{suffix}", self.target_label.as_deref()?));
                    format!(
                        "concat_ws(' ', {alias}.{}, {alias}.{})",
                        part("FirstName")?,
                        part("LastName")?
                    )
                } else {
                    format!("{alias}.{label}::text")
                };
                column.value = format!(
                    "CASE WHEN {alias}.id IS NOT NULL THEN jsonb_build_object('id', {alias}.id, 'name', coalesce(btrim({name}), ''), 'image', {}) END",
                    image(&alias)?
                );
                column.sort = Some((ordered(&name), "text"));
                column.join = Some(format!(
                    r#"LEFT JOIN {} {alias} ON {alias}.id = t.{} AND {alias}."deletedAt" IS NULL"#,
                    quoted(self.target_table.as_deref()?)?,
                    quoted(self.join_column.as_deref()?)?
                ));
            }
            "TEXT" => {
                column.sort = Some((ordered(&own), "text"));
                column.text = self.is_label.then(|| own.clone());
            }
            "SELECT" | "RATING" => column.sort = Some((format!("{own}::text"), "text")),
            "POSITION" => column.sort = Some((own, "float8")),
            kind => {
                let cast = match kind {
                    "UUID" => "uuid",
                    "NUMBER" | "NUMERIC" => "numeric",
                    "BOOLEAN" => "boolean",
                    "DATE_TIME" => "timestamptz",
                    "DATE" => "date",
                    _ => return Some(column),
                };
                column.sort = Some((own, cast));
            }
        }
        Some(column)
    }

    fn readable(&self, rights: &Rights, object: &str) -> bool {
        rights.reads_named(object, Some(&self.name))
            && self.target.as_deref().is_none_or(|target| {
                rights.reads_named(target, self.back.as_deref().filter(|_| self.many()))
            })
    }

    fn many(&self) -> bool {
        self.relation.as_deref() == Some("ONE_TO_MANY")
    }
}

async fn fields(store: &Store, rights: &Rights, object: &str) -> Result<Vec<Meta>, Refusal> {
    let sql = FIELDS
        .replace("{ti}", &active("ti"))
        .replace("{bf}", &active("bf"))
        .replace("{o}", &active("o"))
        .replace("{f}", &active("f"))
        .replace("{t}", &active("t"));
    let fields: Vec<Meta> = sqlx::query_as(AssertSqlSafe(sql))
        .bind(store.workspace)
        .bind(object)
        .bind(Uuid::parse_str(STANDARD).map_err(|_| Refusal::internal())?)
        .fetch_all(&store.pool)
        .await
        .map_err(failed)?;
    match fields.first() {
        None => Err(Refusal::on(
            "object",
            "input.invalid",
            format!("The workspace has no object {object}."),
        )),
        Some(_) if !rights.reads_named(object, None) => {
            Err(Refusal::new("forbidden", format!("Your role in Twenty may not read {object}.")))
        }
        Some(_) => Ok(fields
            .into_iter()
            .map(|mut field| {
                field.image_shown = field.target_system == Some(false)
                    && field
                        .target
                        .as_deref()
                        .zip(field.target_image.as_deref())
                        .is_some_and(|(target, image)| rights.reads_named(target, Some(image)));
                field
            })
            .filter(|field| field.column(0).is_some())
            .collect()),
    }
}

pub async fn describe(
    store: &Store,
    rights: &Rights,
    input: DescribeObject,
) -> Result<Description, Refusal> {
    let fields = fields(store, rights, &input.object).await?;
    let label = fields.first().map(|field| field.object_label.clone()).unwrap_or_default();
    let fields = fields
        .into_iter()
        .filter(|field| field.readable(rights, &input.object))
        .map(|field| FieldInfo {
            sortable: field.column(0).is_some_and(|column| column.sort.is_some()),
            options: field
                .options
                .as_deref()
                .and_then(|options| serde_json::from_str(options).ok()),
            name: field.name,
            label: field.label,
            kind: field.kind,
            target: field.target,
            relation: field.relation,
        })
        .collect();
    Ok(Description { label, fields })
}

pub async fn find(
    store: &Store,
    rights: &Rights,
    member: Option<Uuid>,
    input: FindRecords,
) -> Result<FoundRecords, Refusal> {
    let limit = input.limit.unwrap_or(50);
    if !(1..=MOST).contains(&limit) {
        return Err(Refusal::new("input.invalid", format!("limit must be 1 to {MOST}.")));
    }
    let object = input.object.as_str();
    let fields = fields(store, rights, object).await?;
    let named = |name: &str| {
        fields.iter().position(|field| field.name == name).ok_or_else(|| {
            Refusal::on("fields", "input.invalid", format!("{object} has no field {name}."))
        })
    };
    let wanted = match &input.fields {
        Some(names) => names.iter().map(|name| named(name)).collect::<Result<Vec<_>, _>>()?,
        None => (0..fields.len()).collect(),
    };
    let readable = |index: &usize| fields[*index].readable(rights, object);
    let withheld = wanted
        .iter()
        .filter(|index| !readable(index))
        .map(|index| fields[*index].name.clone())
        .collect();
    let by = match &input.sort {
        Some(sort) => named(&sort.field)?,
        None => fields
            .iter()
            .position(|field| field.kind == "POSITION" && field.readable(rights, object))
            .or_else(|| fields.iter().position(|field| field.is_label))
            .unwrap_or_default(),
    };
    if !readable(&by) {
        return Err(Refusal::on(
            "sort",
            "forbidden",
            "Your role in Twenty may not read that field.",
        ));
    }
    let column = |index: usize| fields[index].column(index).ok_or_else(Refusal::internal);
    let sorted = column(by)?;
    let (key, cast) = sorted.sort.clone().ok_or_else(|| {
        Refusal::on("sort", "input.invalid", "Rows cannot be sorted by that field.")
    })?;
    let (mut values, mut joins) = (String::new(), sorted.join.clone().unwrap_or_default());
    for index in wanted.iter().copied().filter(|index| readable(index)) {
        let shown = column(index)?;
        values.push_str(&format!(", '{}', {}", fields[index].name, shown.value));
        if let Some(join) = shown.join.filter(|join| !joins.contains(join.as_str())) {
            joins.push_str(&format!("\n{join}"));
        }
    }
    let texts: Vec<String> = (0..fields.len())
        .filter(|index| readable(index))
        .filter_map(|index| column(index).ok()?.text)
        .collect();
    let (order, beyond) =
        if input.sort.as_ref().is_some_and(|sort| sort.direction == Direction::Desc) {
            ("DESC", "<")
        } else {
            ("ASC", ">")
        };
    if input.filters.as_ref().is_some_and(|filters| filters.len() > filter::MOST) {
        let sentence = format!("A request may carry at most {} filters.", filter::MOST);
        return Err(Refusal::on("filters", "input.invalid", sentence));
    }
    let mut binds = Binds { first: 5, values: Vec::new() };
    let mut filtered = String::new();
    for filter in input.filters.iter().flatten() {
        let index = named(&filter.field)?;
        if !readable(&index) {
            return Err(Refusal::on(
                "filters",
                "forbidden",
                "Your role in Twenty may not read that field.",
            ));
        }
        let meta = &fields[index];
        if let Some(condition) = filter::condition(
            if meta.many() { "ONE_TO_MANY" } else { &meta.kind },
            &meta.name,
            filter,
            member,
            &mut binds,
        )? {
            filtered.push_str(&format!(" AND {condition}"));
        }
    }
    let table = fields
        .first()
        .and_then(|field| quoted(&field.object_table))
        .ok_or_else(Refusal::internal)?;
    let sql = format!(
        r#"SELECT coalesce('[' || string_agg(row, ',' ORDER BY n) FILTER (WHERE n < $4) || ']', '[]') AS rows, {as_of} AS as_of,
  count(*) FILTER (WHERE n < $4) AS shown, coalesce(max(found), 0) AS found,
  (array_agg(key ORDER BY n DESC) FILTER (WHERE n < $4))[1] AS key, (array_agg(id ORDER BY n DESC) FILTER (WHERE n < $4))[1] AS id FROM (
  SELECT page.*, count(*) OVER () AS found, sum(octet_length(row)) OVER (ORDER BY n) - octet_length(row) AS before FROM (
    SELECT jsonb_strip_nulls(jsonb_build_object('id', t.id{values}))::text AS row, ({key})::text AS key, t.id,
      row_number() OVER (ORDER BY ({key}) {order} NULLS LAST, t.id {order}) AS n
    FROM {table} t {joins}
    WHERE t."deletedAt" IS NULL AND strpos(lower(concat_ws(' ', {texts})), lower($1)) > 0{filtered}
      AND ($2::uuid IS NULL OR ($3::text IS NULL AND ({key}) IS NULL AND t.id {beyond} $2)
        OR ($3::text IS NOT NULL AND (({key}) {beyond} $3::{cast} OR (({key}) = $3::{cast} AND t.id {beyond} $2) OR ({key}) IS NULL)))
    ORDER BY n LIMIT $4) page
) budgeted WHERE before < $5"#,
        texts = if texts.is_empty() { "''".to_owned() } else { texts.join(", ") },
        as_of = timestamp("now()"),
    );
    let after = input.after.as_ref();
    let mut query = sqlx::query_as::<_, Found>(AssertSqlSafe(sql))
        .bind(input.search.as_deref().unwrap_or_default().trim())
        .bind(after.map(|cursor| cursor.id))
        .bind(after.and_then(|cursor| cursor.key.as_deref()))
        .bind(limit as i64 + 1)
        .bind(BUDGET);
    for value in binds.values {
        query = match value {
            Bind::Text(text) => query.bind(text),
            Bind::Texts(texts) => query.bind(texts),
            Bind::Ids(ids) => query.bind(ids),
            Bind::Number(number) => query.bind(number),
            Bind::Flag(flag) => query.bind(flag),
        };
    }
    let page = query.fetch_one(&store.pool).await.map_err(failed)?;
    let next = page.id.filter(|_| page.found > page.shown).map(|id| Cursor { key: page.key, id });
    let rows = RawValue::from_string(page.rows)
        .map_err(|error| failed(sqlx::Error::Decode(Box::new(error))))?;
    let deleted = match input.deleted_since {
        None => None,
        Some(since) => Some(
            sqlx::query_scalar(AssertSqlSafe(format!(
                r#"SELECT id FROM {table} WHERE "deletedAt" >= $1::timestamptz ORDER BY "deletedAt", id LIMIT {MOST}"#
            )))
            .bind(since)
            .fetch_all(&store.pool)
            .await
            .map_err(|error| match &error {
                sqlx::Error::Database(database) if database.code().is_some_and(|code| code.starts_with("22")) => {
                    Refusal::on("deletedSince", "input.invalid", "deletedSince must be a timestamp.")
                }
                _ => failed(error),
            })?,
        ),
    };
    Ok(FoundRecords { rows, next, withheld, deleted, as_of: page.as_of })
}
