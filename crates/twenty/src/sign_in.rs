use model::{Actor, ApiKeyId, Caller, MemberId, Refusal, Rights};
use sha2::{Digest, Sha256};
use sqlx::FromRow;
use store::{Store, failed};
use uuid::Uuid;

use crate::token::{Presented, key_id, refused, verify};

const KEY: &str =
    r#"SELECT "publicKey" FROM core."signingKey" WHERE id = $1 AND "revokedAt" IS NULL"#;

const MEMBER: &str = r#"SELECT m.id, coalesce(m."nameFirstName", '') || ' ' || coalesce(m."nameLastName", '')
FROM core."userWorkspace" w
JOIN core."user" u ON u.id = w."userId" AND u."deletedAt" IS NULL AND NOT u.disabled
JOIN "workspaceMember" m ON m."userId" = w."userId" AND m."deletedAt" IS NULL
WHERE w.id = $1 AND w."userId" = $2 AND w."workspaceId" = $3 AND w."deletedAt" IS NULL"#;

const SESSION: &str = r#"SELECT "userId", "userWorkspaceId", "workspaceId" FROM core."userSession"
WHERE "tokenHash" = $1 AND "revokedAt" IS NULL AND NOT "isImpersonating"
  AND "expiresAt" > to_timestamp($2) AND "lastActiveAt" + $3::interval > to_timestamp($2)"#;

const API_KEY: &str = r#"SELECT "revokedAt" IS NOT NULL, extract(epoch FROM "expiresAt")::bigint, name
FROM core."apiKey" WHERE id = $1 AND "workspaceId" = $2"#;

#[derive(FromRow)]
struct Grant {
    object: String,
    reads: bool,
    restricted: bool,
    unreadable: Vec<String>,
    updates: bool,
    unwritable: Vec<String>,
}

async fn presented(store: &Store, token: &str, now: u64, idle: &str) -> Result<Presented, Refusal> {
    if token.starts_with("sess_") {
        let hash = Sha256::digest(token.as_bytes());
        let hash: String = hash.iter().map(|byte| format!("{byte:02x}")).collect();
        let session: Option<(Uuid, Option<Uuid>, Option<Uuid>)> = sqlx::query_as(SESSION)
            .bind(hash)
            .bind(now as f64)
            .bind(idle)
            .fetch_optional(&store.pool)
            .await
            .map_err(failed)?;
        return match session {
            Some((user, Some(user_workspace), Some(workspace))) => {
                Ok(Presented::Session { user, user_workspace, workspace })
            }
            _ => Err(refused("The session has ended. Sign in to Twenty again.")),
        };
    }
    let kid = key_id(token)?;
    let key: Option<String> =
        sqlx::query_scalar(KEY).bind(kid).fetch_optional(&store.pool).await.map_err(failed)?;
    let key =
        key.ok_or_else(|| refused("The token was signed with a key Twenty no longer holds."))?;
    verify(token, &key, now)
}

pub async fn actor(
    store: &Store,
    token: &str,
    now: u64,
    idle: &str,
    objects: &[&str],
) -> Result<Actor, Refusal> {
    let (caller, name, user_workspace, api_key) = match presented(store, token, now, idle).await? {
        Presented::Session { workspace, .. } | Presented::ApiKey { workspace, .. }
            if workspace != store.workspace =>
        {
            return Err(refused("The token belongs to another Twenty workspace."));
        }
        Presented::Session { user, user_workspace, workspace } => {
            let member: Option<(Uuid, String)> = sqlx::query_as(MEMBER)
                .bind(user_workspace)
                .bind(user)
                .bind(workspace)
                .fetch_optional(&store.pool)
                .await
                .map_err(failed)?;
            let (member, name) =
                member.ok_or_else(|| refused("You are no longer a member of Twenty."))?;
            (Caller::Member(MemberId(member)), name, Some(user_workspace), None)
        }
        Presented::ApiKey { key, workspace } => {
            let state: Option<(bool, i64, String)> = sqlx::query_as(API_KEY)
                .bind(key)
                .bind(workspace)
                .fetch_optional(&store.pool)
                .await
                .map_err(failed)?;
            let name = match state {
                Some((false, expires, name)) if expires > now as i64 => name,
                Some((false, ..)) => return Err(refused("The API key has expired.")),
                _ => return Err(refused("The API key was revoked in Twenty.")),
            };
            (Caller::ApiKey(ApiKeyId(key)), name, None, Some(key))
        }
    };
    let grants: Vec<Grant> = sqlx::query_as(include_str!("rights.sql"))
        .bind(store.workspace)
        .bind(user_workspace)
        .bind(api_key)
        .bind(objects)
        .fetch_all(&store.pool)
        .await
        .map_err(failed)?;
    Ok(Actor { caller, name, rights: rights(&grants) })
}

fn rights(grants: &[Grant]) -> Rights {
    let mut rights = Rights::default();
    for grant in grants {
        if grant.restricted {
            rights.row_restricted.push(grant.object.clone());
        }
        let denied = grants
            .iter()
            .any(|other| other.object == grant.object && (!other.reads || other.restricted));
        if !denied && !rights.reads.contains(&grant.object) {
            rights.reads.push(grant.object.clone());
        }
        let frozen = grants
            .iter()
            .any(|other| other.object == grant.object && (!other.updates || other.restricted));
        if !frozen && !rights.updates.contains(&grant.object) {
            rights.updates.push(grant.object.clone());
        }
        for field in &grant.unreadable {
            rights.unreadable.push((grant.object.clone(), field.clone()));
        }
        for field in &grant.unwritable {
            rights.unwritable.push((grant.object.clone(), field.clone()));
        }
    }
    rights
}
