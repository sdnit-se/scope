use std::fmt;

use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

macro_rules! id {
    ($($name:ident),*) => {$(
        #[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, JsonSchema)]
        #[serde(transparent)]
        pub struct $name(pub Uuid);
    )*};
}

id!(PersonId, CompanyId, MemberId, ApiKeyId);

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Caller {
    Member(MemberId),
    ApiKey(ApiKeyId),
}

impl fmt::Display for Caller {
    fn fmt(&self, formatter: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Caller::Member(id) => write!(formatter, "member:{}", id.0),
            Caller::ApiKey(id) => write!(formatter, "api-key:{}", id.0),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Object {
    Person,
    Company,
}

impl Object {
    pub const NAMES: [&str; 2] = ["person", "company"];

    pub fn name(self) -> &'static str {
        match self {
            Object::Person => "person",
            Object::Company => "company",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Need {
    Read(Object),
    SignedIn,
}

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Rights {
    pub reads: Vec<String>,
    pub row_restricted: Vec<String>,
    pub unreadable: Vec<(String, String)>,
    pub updates: Vec<String>,
    pub unwritable: Vec<(String, String)>,
}

impl Rights {
    pub fn refusal(&self, need: Need) -> Option<Refusal> {
        match need {
            Need::Read(object) => self.read_refusal(object.name()),
            Need::SignedIn => None,
        }
    }

    pub fn read_refusal(&self, object: &str) -> Option<Refusal> {
        if self.reads_named(object, None) {
            return None;
        }
        let sentence = if self.row_restricted.iter().any(|name| name == object) {
            format!(
                "Your role has row-level permissions on {object}. Open it in the full workspace."
            )
        } else {
            format!("Your role may not read {object}.")
        };
        Some(Refusal::new("forbidden", sentence))
    }

    pub fn reads_field(&self, object: Object, field: &str) -> bool {
        self.reads_named(object.name(), Some(field))
    }

    pub fn reads_named(&self, object: &str, field: Option<&str>) -> bool {
        self.reads.iter().any(|name| name == object)
            && field.is_none_or(|field| {
                !self.unreadable.iter().any(|(hidden, name)| hidden == object && name == field)
            })
    }

    pub fn writes_field(&self, object: Object, field: &str) -> bool {
        self.updates.iter().any(|name| name == object.name())
            && !self
                .unwritable
                .iter()
                .any(|(locked, name)| locked == object.name() && name == field)
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Actor {
    pub caller: Caller,
    pub name: String,
    pub rights: Rights,
}

#[derive(Debug, PartialEq, Eq, Serialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct Refusal {
    pub code: &'static str,
    pub sentence: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub field: Option<&'static str>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub updated_at: Option<String>,
}

impl Refusal {
    pub fn new(code: &'static str, sentence: impl Into<String>) -> Self {
        Self { code, sentence: sentence.into(), field: None, updated_at: None }
    }

    pub fn on(field: &'static str, code: &'static str, sentence: impl Into<String>) -> Self {
        Self { field: Some(field), ..Self::new(code, sentence) }
    }

    pub fn internal() -> Self {
        Self::new("internal", "Something went wrong on the server. It has been logged.")
    }
}
