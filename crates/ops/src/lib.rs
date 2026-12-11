use std::future::Future;
use std::pin::Pin;
use std::sync::Arc;
use std::time::Instant;

use model::{Actor, Need, Refusal};
use schemars::JsonSchema;
use schemars::generate::SchemaSettings;
use serde::Serialize;
use serde::de::DeserializeOwned;
use serde_json::value::RawValue;
use serde_json::{Map, Value, json};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Effect {
    Read,
    Write,
}

pub type Schema = Arc<Map<String, Value>>;
pub type Answer = Pin<Box<dyn Future<Output = Result<Box<RawValue>, Refusal>> + Send>>;
type Run<C> = Box<dyn Fn(&C, Actor, Value) -> Answer + Send + Sync>;

pub struct Operation<C = ()> {
    pub name: &'static str,
    pub description: &'static str,
    pub effect: Effect,
    pub need: Need,
    pub input: Shape,
    pub output: Shape,
    run: Run<C>,
}

pub struct Shape {
    pub named: Schema,
    pub inlined: Schema,
}

fn schema<T: JsonSchema>(settings: SchemaSettings) -> Schema {
    match settings.into_generator().into_root_schema_for::<T>().to_value() {
        Value::Object(object) => Arc::new(object),
        _ => Arc::default(),
    }
}

fn shape<T: JsonSchema>(settings: SchemaSettings) -> Shape {
    let inlined = settings.clone().with(|settings| settings.inline_subschemas = true);
    Shape { named: schema::<T>(settings), inlined: schema::<T>(inlined) }
}

pub fn operation<C, I, O, F, Fut>(
    name: &'static str,
    description: &'static str,
    effect: Effect,
    need: Need,
    run: F,
) -> Operation<C>
where
    C: Clone + Send + 'static,
    I: DeserializeOwned + JsonSchema,
    O: Serialize + JsonSchema,
    F: Fn(C, Actor, I) -> Fut + Send + Sync + 'static,
    Fut: Future<Output = Result<O, Refusal>> + Send + 'static,
{
    Operation {
        name,
        description,
        effect,
        need,
        input: shape::<I>(SchemaSettings::draft2020_12()),
        output: shape::<O>(SchemaSettings::draft2020_12().for_serialize()),
        run: Box::new(move |context, actor, input| match serde_json::from_value(input) {
            Err(error) => {
                Box::pin(async move { Err(Refusal::new("input.invalid", error.to_string())) })
            }
            Ok(input) => {
                let answer = run(context.clone(), actor, input);
                Box::pin(async move {
                    serde_json::value::to_raw_value(&answer.await?).map_err(|_| Refusal::internal())
                })
            }
        }),
    }
}

impl<C: Send + Sync + 'static> Operation<C> {
    pub fn bind(self, context: C) -> Operation {
        let run = self.run;
        Operation {
            name: self.name,
            description: self.description,
            effect: self.effect,
            need: self.need,
            input: self.input,
            output: self.output,
            run: Box::new(move |_, actor, input| run(&context, actor, input)),
        }
    }
}

pub fn schema_document<C>(operations: &[Operation<C>]) -> Value {
    let operations: Vec<Value> = operations
        .iter()
        .map(|operation| {
            json!({
                "name": operation.name,
                "description": operation.description,
                "effect": operation.effect,
                "input": *operation.input.named,
                "output": *operation.output.named,
            })
        })
        .collect();
    json!({
        "refusal": *schema::<Refusal>(SchemaSettings::draft2020_12().for_serialize()),
        "operations": operations,
    })
}

pub struct Registry {
    pub name: &'static str,
    pub instructions: &'static str,
    pub operations: Vec<Operation>,
}

impl Registry {
    pub async fn call(
        &self,
        actor: Actor,
        name: &str,
        input: Value,
    ) -> Result<Box<RawValue>, Refusal> {
        let started = Instant::now();
        let caller = actor.caller;
        let answer = match self.operations.iter().find(|operation| operation.name == name) {
            None => {
                Err(Refusal::new("operation.unknown", format!("There is no operation {name}.")))
            }
            Some(operation) if !actor.rights.allows(operation.need) => Err(Refusal::new(
                "forbidden",
                format!("Your role in Twenty does not allow {name}."),
            )),
            Some(operation) => (operation.run)(&(), actor, input).await,
        };
        let outcome = answer.as_ref().map_or_else(|refusal| refusal.code, |_| "ok");
        let ms = started.elapsed().as_millis() as u64;
        tracing::info!(operation = name, actor = %caller, outcome, ms);
        answer
    }
}
