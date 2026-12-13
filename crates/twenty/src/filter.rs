use model::Refusal;
use schemars::JsonSchema;
use serde::Deserialize;
use uuid::Uuid;

#[derive(Deserialize, JsonSchema)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub struct Filter {
    pub field: String,
    pub operand: String,
    #[serde(default)]
    pub value: String,
    pub sub_field_name: Option<String>,
}

pub const MOST: usize = 20;
const LONGEST: usize = 4000;

pub enum Bind {
    Text(String),
    Texts(Vec<String>),
    Ids(Vec<Uuid>),
    Number(f64),
    Flag(bool),
}

pub struct Binds {
    pub first: usize,
    pub values: Vec<Bind>,
}

impl Binds {
    pub(crate) fn add(&mut self, bind: Bind) -> String {
        self.values.push(bind);
        format!("${}", self.first + self.values.len())
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Chosen {
    #[serde(default)]
    is_current_workspace_member_selected: bool,
    selected_record_ids: Vec<String>,
}

fn invalid(filter: &Filter) -> Refusal {
    Refusal::on(
        "filters",
        "input.invalid",
        format!("The value of the {} filter on {} cannot be read.", filter.operand, filter.field),
    )
}

fn options(filter: &Filter) -> Result<(Vec<String>, bool), Refusal> {
    let options: Vec<String> = serde_json::from_str(&filter.value).map_err(|_| invalid(filter))?;
    let empty = options.iter().any(String::is_empty);
    Ok((options.into_iter().filter(|option| !option.is_empty()).collect(), empty))
}

fn ids(filter: &Filter, member: Option<Uuid>) -> Result<Vec<Uuid>, Refusal> {
    let chosen = serde_json::from_str::<Chosen>(&filter.value).unwrap_or_else(|_| Chosen {
        is_current_workspace_member_selected: false,
        selected_record_ids: serde_json::from_str(&filter.value).unwrap_or_default(),
    });
    let mut ids: Vec<Uuid> =
        chosen.selected_record_ids.iter().filter_map(|id| id.parse().ok()).collect();
    if chosen.is_current_workspace_member_selected {
        ids.push(member.ok_or_else(|| {
            let sentence = format!(
                "The {} filter on {} means the signed-in member, and an API key has none.",
                filter.operand, filter.field
            );
            Refusal::on("filters", "input.invalid", sentence)
        })?);
    }
    Ok(ids)
}

pub fn condition(
    kind: &str,
    name: &str,
    filter: &Filter,
    member: Option<Uuid>,
    binds: &mut Binds,
) -> Result<Option<String>, Refusal> {
    if filter.value.len() > LONGEST {
        let sentence = format!("A filter value may be at most {LONGEST} characters long.");
        return Err(Refusal::on("filters", "input.invalid", sentence));
    }
    let operand = filter.operand.as_str();
    let without_value = matches!(operand, "IS_EMPTY" | "IS_NOT_EMPTY" | "IS_IN_PAST");
    if !without_value && (filter.value.is_empty() || filter.value == "[]") {
        return Ok(None);
    }
    let own = format!(r#"t."{name}""#);
    let part = |part: &str| {
        let (first, rest) = part.split_at(1);
        format!(r#"t."{name}{}{rest}""#, first.to_uppercase())
    };
    let any_of = |condition: Vec<String>, joined: &str| match condition.len() {
        0 => None,
        _ => Some(format!("({})", condition.join(joined))),
    };
    let condition = match (kind, operand, filter.sub_field_name.as_deref()) {
        ("SELECT", "IS_EMPTY", None) | ("DATE_TIME", "IS_EMPTY", None) => {
            Some(format!("{own} IS NULL"))
        }
        ("RELATION", "IS_EMPTY", None) => Some(format!(r#"t."{name}Id" IS NULL"#)),
        ("DATE_TIME", "IS_NOT_EMPTY", None) => Some(format!("NOT ({own} IS NULL)")),
        ("MULTI_SELECT", "IS_NOT_EMPTY", None) => {
            Some(format!("NOT ({own} IS NULL OR {own} = '{{}}')"))
        }
        ("TEXT", "IS_NOT_EMPTY", None) => Some(format!("NOT ({own} ILIKE '' OR {own} IS NULL)")),
        ("SELECT", "IS" | "IS_NOT", None) => {
            let (some, empty) = options(filter)?;
            let mut parts = Vec::new();
            if !some.is_empty() {
                parts.push(format!("{own}::text = ANY({})", binds.add(Bind::Texts(some))));
            }
            if empty {
                parts.push(format!("{own} IS NULL"));
            }
            if operand == "IS" {
                any_of(parts, " OR ")
            } else {
                any_of(parts.into_iter().map(|part| format!("NOT ({part})")).collect(), " AND ")
            }
        }
        ("MULTI_SELECT", "CONTAINS", None) => {
            let (some, empty) = options(filter)?;
            let mut parts = Vec::new();
            if !some.is_empty() {
                parts.push(format!("{own}::text[] && {}", binds.add(Bind::Texts(some))));
            }
            if empty {
                parts.push(format!("({own} = '{{}}' OR {own} IS NULL)"));
            }
            any_of(parts, " OR ")
        }
        ("MULTI_SELECT", "DOES_NOT_CONTAIN", None) => {
            let (some, _) = options(filter)?;
            let placeholder = binds.add(Bind::Texts(some));
            Some(format!(
                "(NOT ({own}::text[] && {placeholder}) OR {own} = '{{}}' OR {own} IS NULL)"
            ))
        }
        ("RELATION", "IS", None) => {
            let ids = ids(filter, member)?;
            (!ids.is_empty())
                .then(|| format!(r#"t."{name}Id" = ANY({})"#, binds.add(Bind::Ids(ids))))
        }
        ("ACTOR", "IS", Some("workspaceMemberId")) => {
            let ids = ids(filter, member)?;
            let column = part("workspaceMemberId");
            (!ids.is_empty()).then(|| format!("{column} = ANY({})", binds.add(Bind::Ids(ids))))
        }
        ("ACTOR", "IS", Some("source")) => {
            let sources: Vec<String> =
                serde_json::from_str(&filter.value).map_err(|_| invalid(filter))?;
            Some(format!("{}::text = ANY({})", part("source"), binds.add(Bind::Texts(sources))))
        }
        ("DATE_TIME", "IS_IN_PAST", None) => {
            Some(format!("{own} < date_trunc('minute', now() + interval '30 seconds')"))
        }
        ("DATE_TIME", "IS_AFTER", None) => {
            Some(format!("{own} >= {}::timestamptz", binds.add(Bind::Text(filter.value.clone()))))
        }
        ("TEXT", "CONTAINS", None) => {
            Some(format!("{own} ILIKE {}", binds.add(Bind::Text(format!("%{}%", filter.value)))))
        }
        ("NUMBER", "GREATER_THAN_OR_EQUAL", None) => {
            let number = filter.value.trim().parse().map_err(|_| invalid(filter))?;
            Some(format!("{own} >= {}", binds.add(Bind::Number(number))))
        }
        ("BOOLEAN", "IS", None) => {
            Some(format!("{own} = {}", binds.add(Bind::Flag(filter.value == "true"))))
        }
        ("EMAILS", "CONTAINS", sub @ (None | Some("primaryEmail" | "additionalEmails"))) => {
            let pattern = binds.add(Bind::Text(format!("%{}%", filter.value)));
            let primary = format!("{} ILIKE {pattern}", part("primaryEmail"));
            let additional = format!("{}::text LIKE {pattern}", part("additionalEmails"));
            Some(match sub {
                Some("primaryEmail") => primary,
                Some(_) => additional,
                None => format!("({primary} OR {additional})"),
            })
        }
        ("EMAILS", "IS_NOT_EMPTY", sub @ (None | Some("primaryEmail" | "additionalEmails"))) => {
            let (primary, additional) = (part("primaryEmail"), part("additionalEmails"));
            let no_primary = format!("({primary} = '' OR {primary} IS NULL)");
            let no_additional = format!("({additional} IS NULL OR {additional}::text LIKE '[]')");
            Some(match sub {
                Some("primaryEmail") => format!("NOT {no_primary}"),
                Some(_) => format!("NOT {no_additional}"),
                None => format!("NOT ({no_primary} AND {no_additional})"),
            })
        }
        _ => {
            return Err(Refusal::on(
                "filters",
                "input.invalid",
                format!(
                    "A {operand} filter on a {kind} field such as {} is not supported.",
                    filter.field
                ),
            ));
        }
    };
    Ok(condition)
}
