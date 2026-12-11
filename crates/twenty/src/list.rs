use model::{Object, Refusal, Rights};
use schemars::JsonSchema;
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use sqlx::{AssertSqlSafe, FromRow};
use store::{Store, failed};
use uuid::Uuid;

pub const MOST: usize = 2000;

pub trait Field: Copy + PartialEq + 'static {
    fn name(self) -> &'static str;
    fn all() -> Vec<Self>;
}

pub struct Column {
    pub name: &'static str,
    pub value: &'static str,
    pub text: Option<&'static str>,
    pub sort: Option<(&'static str, &'static str)>,
    pub needs: &'static [(Object, &'static str)],
}

pub struct Table {
    pub from: &'static str,
    pub columns: &'static [Column],
}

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

pub struct Ask<'a, F> {
    pub fields: Option<Vec<F>>,
    pub sort: Option<(F, Direction)>,
    pub search: &'a str,
    pub after: Option<&'a Cursor>,
    pub limit: usize,
}

pub struct Page<R, F> {
    pub rows: Vec<R>,
    pub next: Option<Cursor>,
    pub withheld: Vec<F>,
}

#[derive(FromRow)]
struct Found {
    row: String,
    key: Option<String>,
    id: Uuid,
}

impl Table {
    fn column(&self, name: &str) -> Result<&Column, Refusal> {
        self.columns.iter().find(|column| column.name == name).ok_or_else(Refusal::internal)
    }

    pub fn withheld<F: Field>(&self, rights: &Rights) -> Vec<F> {
        F::all()
            .into_iter()
            .filter(|field| {
                self.column(field.name()).is_ok_and(|column| {
                    !column.needs.iter().all(|(object, name)| rights.reads_field(*object, name))
                })
            })
            .collect()
    }

    pub async fn find<F: Field, R: DeserializeOwned>(
        &self,
        store: &Store,
        rights: &Rights,
        ask: Ask<'_, F>,
    ) -> Result<Page<R, F>, Refusal> {
        let Ask { fields, sort, search, after, limit } = ask;
        if !(1..=MOST).contains(&limit) {
            return Err(Refusal::new("input.invalid", format!("limit must be 1 to {MOST}.")));
        }
        let withheld = self.withheld::<F>(rights);
        let shown = |field: &F| !withheld.contains(field);
        let (by, direction) = match sort {
            Some((field, _)) if !shown(&field) => {
                return Err(Refusal::on(field.name(), "forbidden", "Your role may not read it."));
            }
            Some((field, direction)) => (self.column(field.name())?, direction),
            None => (&self.columns[0], Direction::Asc),
        };
        let (key, cast) = by
            .sort
            .ok_or_else(|| Refusal::on(by.name, "input.invalid", "Rows cannot be sorted by it."))?;
        let mut values = String::new();
        for field in fields.unwrap_or_else(F::all).iter().filter(|field| shown(field)) {
            values.push_str(&format!(", '{}', {}", field.name(), self.column(field.name())?.value));
        }
        let texts: Vec<&str> = F::all()
            .into_iter()
            .filter(shown)
            .filter_map(|field| self.column(field.name()).ok()?.text)
            .collect();
        let (order, beyond) =
            if direction == Direction::Asc { ("ASC", ">") } else { ("DESC", "<") };
        let sql = format!(
            r#"SELECT jsonb_strip_nulls(jsonb_build_object('id', t.id, 'updatedAt',
  to_char(t."updatedAt" AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'){values}))::text AS row,
  ({key})::text AS key, t.id
FROM {from}
WHERE t."deletedAt" IS NULL AND strpos(lower(concat_ws(' ', {texts})), lower($1)) > 0
  AND ($2::uuid IS NULL OR ($3::text IS NULL AND ({key}) IS NULL AND t.id {beyond} $2)
    OR ($3::text IS NOT NULL AND (({key}) {beyond} $3::{cast} OR (({key}) = $3::{cast} AND t.id {beyond} $2) OR ({key}) IS NULL)))
ORDER BY ({key}) {order} NULLS LAST, t.id {order}
LIMIT $4"#,
            from = self.from,
            texts = if texts.is_empty() { "''".to_owned() } else { texts.join(", ") },
        );
        let mut found: Vec<Found> = sqlx::query_as(AssertSqlSafe(sql))
            .bind(search)
            .bind(after.map(|cursor| cursor.id))
            .bind(after.and_then(|cursor| cursor.key.as_deref()))
            .bind(limit as i64 + 1)
            .fetch_all(&store.pool)
            .await
            .map_err(failed)?;
        let next = (found.len() > limit).then(|| {
            found.truncate(limit);
            found.last().map(|last| Cursor { key: last.key.clone(), id: last.id })
        });
        let rows = found
            .iter()
            .map(|found| serde_json::from_str(&found.row))
            .collect::<Result<_, _>>()
            .map_err(|error| failed(sqlx::Error::Decode(Box::new(error))))?;
        Ok(Page { rows, next: next.flatten(), withheld })
    }
}

#[macro_export]
macro_rules! list {
    ($field:ident, $row:ident, $id:ty, $sort:ident, $find:ident, $found:ident,
     { $($variant:ident $member:ident $json:literal: $kind:ty),* $(,)? }) => {
        #[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize, serde::Deserialize, schemars::JsonSchema)]
        #[serde(rename_all = "camelCase")]
        pub enum $field { $($variant),* }

        impl $crate::list::Field for $field {
            fn name(self) -> &'static str { match self { $(Self::$variant => $json),* } }
            fn all() -> Vec<Self> { vec![$(Self::$variant),*] }
        }

        #[derive(serde::Serialize, serde::Deserialize, schemars::JsonSchema)]
        #[serde(rename_all = "camelCase")]
        pub struct $row {
            pub id: $id,
            pub updated_at: String,
            $(#[serde(default, skip_serializing_if = "Option::is_none")] pub $member: Option<$kind>,)*
        }

        #[derive(serde::Deserialize, schemars::JsonSchema)]
        #[serde(deny_unknown_fields)]
        pub struct $sort {
            pub field: $field,
            #[serde(default)]
            pub direction: $crate::list::Direction,
        }

        #[derive(serde::Deserialize, schemars::JsonSchema)]
        #[serde(deny_unknown_fields)]
        pub struct $find {
            pub fields: Option<Vec<$field>>,
            pub sort: Option<$sort>,
            pub search: Option<String>,
            pub after: Option<$crate::list::Cursor>,
            #[schemars(range(min = 1, max = 2000))]
            pub limit: Option<usize>,
        }

        #[derive(serde::Serialize, schemars::JsonSchema)]
        pub struct $found {
            pub rows: Vec<$row>,
            pub next: Option<$crate::list::Cursor>,
            pub withheld: Vec<$field>,
        }
    };
}
