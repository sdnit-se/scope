use base64::Engine;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use model::Refusal;
use p256::ecdsa::signature::Verifier;
use p256::ecdsa::{Signature, VerifyingKey};
use p256::pkcs8::DecodePublicKey;
use serde::Deserialize;
use serde::de::DeserializeOwned;
use uuid::Uuid;

#[derive(Debug, PartialEq, Eq)]
pub enum Presented {
    Session { user: Uuid, user_workspace: Uuid, workspace: Uuid },
    ApiKey { key: Uuid, workspace: Uuid },
}

#[derive(Deserialize)]
struct Header {
    alg: String,
    kid: Option<Uuid>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Claims {
    #[serde(rename = "type")]
    kind: Option<String>,
    sub: Option<Uuid>,
    exp: Option<u64>,
    jti: Option<Uuid>,
    workspace_id: Option<Uuid>,
    user_workspace_id: Option<Uuid>,
    is_impersonating: Option<bool>,
}

pub fn refused(sentence: &str) -> Refusal {
    Refusal::new("auth.refused", sentence)
}

fn segment<T: DeserializeOwned>(text: &str) -> Option<T> {
    serde_json::from_slice(&URL_SAFE_NO_PAD.decode(text).ok()?).ok()
}

pub fn key_id(token: &str) -> Result<Uuid, Refusal> {
    let header = token.split('.').next().and_then(segment::<Header>);
    match header {
        Some(Header { alg, kid: Some(kid) }) if alg == "ES256" => Ok(kid),
        _ => Err(refused(
            "Send a Twenty session token or API key signed with Twenty's current keys.",
        )),
    }
}

pub fn verify(token: &str, public_key: &str, now: u64) -> Result<Presented, Refusal> {
    let invalid = || refused("The token's signature does not match Twenty's key.");
    let (signed, signature) = token.rsplit_once('.').ok_or_else(invalid)?;
    let key = VerifyingKey::from_public_key_pem(public_key).map_err(|_| invalid())?;
    let signature = URL_SAFE_NO_PAD.decode(signature).map_err(|_| invalid())?;
    let signature = Signature::from_slice(&signature).map_err(|_| invalid())?;
    key.verify(signed.as_bytes(), &signature).map_err(|_| invalid())?;
    let claims: Claims = signed.split('.').nth(1).and_then(segment).ok_or_else(invalid)?;
    if claims.exp.is_none_or(|exp| exp <= now) {
        return Err(refused("The token has expired. Sign in to Twenty again."));
    }
    match claims {
        Claims {
            kind: Some(kind),
            sub: Some(user),
            user_workspace_id: Some(user_workspace),
            workspace_id: Some(workspace),
            is_impersonating: None | Some(false),
            ..
        } if kind == "ACCESS" => Ok(Presented::Session { user, user_workspace, workspace }),
        Claims { kind: Some(kind), jti: Some(key), sub: Some(workspace), .. }
            if kind == "API_KEY" =>
        {
            Ok(Presented::ApiKey { key, workspace })
        }
        _ => Err(refused("Only a Twenty session token or an API key is accepted.")),
    }
}
