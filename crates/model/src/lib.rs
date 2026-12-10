use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use uuid::Uuid;

macro_rules! id {
    ($($name:ident),*) => {$(
        #[derive(Clone, Copy, Serialize, Deserialize, JsonSchema)]
        #[serde(transparent)]
        pub struct $name(pub Uuid);
    )*};
}

id!(PersonId, CompanyId, MemberId);

#[derive(Clone, Copy)]
pub struct Actor {
    pub member: MemberId,
}

#[derive(Debug, Serialize, JsonSchema)]
pub struct Refusal {
    pub code: &'static str,
    pub sentence: String,
}

impl Refusal {
    pub fn new(code: &'static str, sentence: impl Into<String>) -> Self {
        Self { code, sentence: sentence.into() }
    }

    pub fn internal() -> Self {
        Self::new("internal", "Something went wrong on the server. It has been logged.")
    }
}
