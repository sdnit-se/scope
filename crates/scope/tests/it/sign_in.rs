use model::{ApiKeyId, Caller, MemberId, Object};
use store::Store;
use twenty::sign_in::actor;

use sqlx::{AssertSqlSafe, PgPool};

use crate::db::{captured, database, now, twenty};

const LONG_AFTER: u64 = 10_000_000_000;

#[tokio::test]
async fn only_a_live_token_twenty_signed_for_a_current_member_or_unrevoked_key_gets_in() {
    let store = Store::connect(&twenty().await, None).await.unwrap();
    let admin: Vec<String> = captured("admin", "token").split('.').map(str::to_owned).collect();
    let blind: Vec<String> = captured("blind", "token").split('.').map(str::to_owned).collect();
    let member = Caller::Member(MemberId(captured("admin", "member").parse().unwrap()));
    let key = Caller::ApiKey(ApiKeyId(captured("key", "key").parse().unwrap()));
    let rows = [
        ("a member's session token", captured("admin", "token"), now(), Ok(member)),
        ("an API key made in Twenty", captured("key", "token"), now(), Ok(key)),
        (
            "a session token past its expiry",
            captured("admin", "token"),
            LONG_AFTER,
            Err("auth.refused"),
        ),
        ("an API key revoked in Twenty", captured("revoked", "token"), now(), Err("auth.refused")),
        (
            "another token's signature",
            format!("{}.{}.{}", admin[0], admin[1], blind[2]),
            now(),
            Err("auth.refused"),
        ),
        (
            "claims changed after signing",
            format!("{}.{}.{}", admin[0], blind[1], admin[2]),
            now(),
            Err("auth.refused"),
        ),
        (
            "an unsigned token",
            format!("eyJhbGciOiJub25lIn0.{}.", admin[1]),
            now(),
            Err("auth.refused"),
        ),
        ("not a token", "smoke-test-key".to_owned(), now(), Err("auth.refused")),
    ];
    for (case, token, now, expected) in rows {
        let answer = actor(&store, &token, now, "30d", &Object::NAMES).await;
        assert_eq!(
            answer.map(|actor| actor.caller).map_err(|refusal| refusal.code),
            expected,
            "{case}"
        );
    }
}

#[tokio::test]
async fn a_caller_reads_only_what_twenty_lets_their_role_read() {
    let store = Store::connect(&twenty().await, None).await.unwrap();
    let objects = ["person", "company", "recordShare", "scopeProbe"];
    let rows = [
        ("an Admin reads people", "admin", "person", None, true),
        ("an Admin reads e-mails", "admin", "person", Some("emails"), true),
        ("no role reads an object switched off in metadata", "admin", "recordShare", None, false),
        ("nor through an API key", "key", "recordShare", None, false),
        (
            "no role reads a field switched off in metadata",
            "admin",
            "scopeProbe",
            Some("person"),
            false,
        ),
        ("nor the other side of that relation", "admin", "person", Some("scopeProbes"), false),
        ("a role without people", "blind", "person", None, false),
        ("a role without e-mails", "masked", "person", Some("emails"), false),
        ("a role without job titles", "untitled", "person", Some("jobTitle"), false),
        ("a role without companies", "companyless", "company", None, false),
    ];
    for (case, who, object, field, expected) in rows {
        let actor = actor(&store, &captured(who, "token"), now(), "30d", &objects).await.unwrap();
        let rights = actor.rights;
        let reads = rights.reads.iter().any(|name| name == object)
            && field.is_none_or(|field| {
                !rights.unreadable.iter().any(|(hidden, name)| hidden == object && name == field)
            });
        assert_eq!(reads, expected, "{case}");
    }
}

#[tokio::test]
async fn a_twenty_session_counts_while_twenty_would_still_accept_it() {
    let database = database().await;
    let store = Store::connect(&database.server, None).await.unwrap();
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let session = captured("admin", "session");
    let member = Caller::Member(MemberId(captured("admin", "member").parse().unwrap()));
    let rows = [
        ("a live session", session.clone(), now(), "100y", Ok(member)),
        ("past its lifetime", session.clone(), LONG_AFTER, "100y", Err("auth.refused")),
        ("idle longer than Twenty allows", session.clone(), now(), "1s", Err("auth.refused")),
        (
            "a session Twenty never issued",
            "sess_unknown".to_owned(),
            now(),
            "100y",
            Err("auth.refused"),
        ),
    ];
    for (case, token, now, idle, expected) in rows {
        let answer = actor(&store, &token, now, idle, &Object::NAMES).await;
        assert_eq!(
            answer.map(|actor| actor.caller).map_err(|refusal| refusal.code),
            expected,
            "{case}"
        );
    }
    for (case, who, change) in [
        ("signed out", "masked", r#""revokedAt" = now()"#),
        ("impersonating", "untitled", r#""isImpersonating" = true"#),
    ] {
        let token = captured(who, "session");
        let sql = format!(
            r#"UPDATE core."userSession" SET {change} WHERE "tokenHash" = encode(sha256(convert_to($1, 'UTF8')), 'hex')"#
        );
        sqlx::query(AssertSqlSafe(sql)).bind(&token).execute(&admin).await.unwrap();
        let answer = actor(&store, &token, now(), "100y", &Object::NAMES).await;
        assert_eq!(answer.map_err(|refusal| refusal.code).err(), Some("auth.refused"), "{case}");
    }
}

#[tokio::test]
async fn a_disabled_user_is_refused_with_a_token_or_a_session() {
    let database = database().await;
    let store = Store::connect(&database.server, None).await.unwrap();
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let disable = r#"UPDATE core."user" SET disabled = true WHERE id = (
        SELECT w."userId" FROM core."userWorkspace" w JOIN workspace_snapshot."workspaceMember" m ON m."userId" = w."userId" WHERE m.id = $1::uuid)"#;
    sqlx::query(disable).bind(captured("frozen", "member")).execute(&admin).await.unwrap();
    for (case, token) in
        [("a token", captured("frozen", "token")), ("a session", captured("frozen", "session"))]
    {
        let answer = actor(&store, &token, now(), "100y", &Object::NAMES).await;
        assert_eq!(answer.map_err(|refusal| refusal.code).err(), Some("auth.refused"), "{case}");
    }
}
