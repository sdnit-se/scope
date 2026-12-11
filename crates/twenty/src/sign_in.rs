use model::{Actor, ApiKeyId, Caller, MemberId, Object, Refusal, Rights};
use sqlx::FromRow;
use store::{Store, failed};
use uuid::Uuid;

use crate::token::{Presented, key_id, refused, verify};

const KEY: &str =
    r#"SELECT "publicKey" FROM core."signingKey" WHERE id = $1 AND "revokedAt" IS NULL"#;

const MEMBER: &str = r#"SELECT m.id FROM core."userWorkspace" w
JOIN core."user" u ON u.id = w."userId" AND u."deletedAt" IS NULL
JOIN "workspaceMember" m ON m."userId" = w."userId" AND m."deletedAt" IS NULL
WHERE w.id = $1 AND w."userId" = $2 AND w."workspaceId" = $3 AND w."deletedAt" IS NULL"#;

const API_KEY: &str = r#"SELECT "revokedAt" IS NOT NULL, extract(epoch FROM "expiresAt")::bigint
FROM core."apiKey" WHERE id = $1 AND "workspaceId" = $2"#;

#[derive(FromRow)]
struct Grant {
    object: String,
    reads: bool,
    unreadable: Vec<String>,
}

pub async fn actor(store: &Store, token: &str, now: u64) -> Result<Actor, Refusal> {
    let kid = key_id(token)?;
    let key: Option<String> =
        sqlx::query_scalar(KEY).bind(kid).fetch_optional(&store.pool).await.map_err(failed)?;
    let key =
        key.ok_or_else(|| refused("The token was signed with a key Twenty no longer holds."))?;
    let (caller, user_workspace, api_key) = match verify(token, &key, now)? {
        Presented::Session { workspace, .. } | Presented::ApiKey { workspace, .. }
            if workspace != store.workspace =>
        {
            return Err(refused("The token belongs to another Twenty workspace."));
        }
        Presented::Session { user, user_workspace, workspace } => {
            let member: Option<Uuid> = sqlx::query_scalar(MEMBER)
                .bind(user_workspace)
                .bind(user)
                .bind(workspace)
                .fetch_optional(&store.pool)
                .await
                .map_err(failed)?;
            let member = member.ok_or_else(|| refused("You are no longer a member of Twenty."))?;
            (Caller::Member(MemberId(member)), Some(user_workspace), None)
        }
        Presented::ApiKey { key, workspace } => {
            let state: Option<(bool, i64)> = sqlx::query_as(API_KEY)
                .bind(key)
                .bind(workspace)
                .fetch_optional(&store.pool)
                .await
                .map_err(failed)?;
            match state {
                Some((false, expires)) if expires > now as i64 => {}
                Some((false, _)) => return Err(refused("The API key has expired.")),
                _ => return Err(refused("The API key was revoked in Twenty.")),
            }
            (Caller::ApiKey(ApiKeyId(key)), None, Some(key))
        }
    };
    let names: Vec<&str> = Object::ALL.iter().map(|object| object.name()).collect();
    let grants: Vec<Grant> = sqlx::query_as(include_str!("rights.sql"))
        .bind(store.workspace)
        .bind(user_workspace)
        .bind(api_key)
        .bind(names)
        .fetch_all(&store.pool)
        .await
        .map_err(failed)?;
    Ok(Actor { caller, rights: rights(&grants) })
}

fn rights(grants: &[Grant]) -> Rights {
    let object = |name: &str| Object::ALL.into_iter().find(|object| object.name() == name);
    let reads = Object::ALL
        .into_iter()
        .filter(|candidate| {
            let rows = grants.iter().filter(|grant| object(&grant.object) == Some(*candidate));
            rows.clone().count() > 0 && rows.clone().all(|grant| grant.reads)
        })
        .collect();
    let unreadable = grants
        .iter()
        .filter_map(|grant| Some((object(&grant.object)?, &grant.unreadable)))
        .flat_map(|(object, fields)| fields.iter().map(move |field| (object, field.clone())))
        .collect();
    Rights { reads, unreadable }
}
