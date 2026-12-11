use model::{ApiKeyId, Caller, MemberId, Object};
use store::Store;
use twenty::sign_in::actor;

use crate::db::{captured, now, twenty};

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
        let answer = actor(&store, &token, now, &Object::NAMES).await;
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
        let actor = actor(&store, &captured(who, "token"), now(), &objects).await.unwrap();
        let rights = actor.rights;
        let reads = rights.reads.iter().any(|name| name == object)
            && field.is_none_or(|field| {
                !rights.unreadable.iter().any(|(hidden, name)| hidden == object && name == field)
            });
        assert_eq!(reads, expected, "{case}");
    }
}
