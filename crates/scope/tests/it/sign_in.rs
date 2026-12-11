use model::{ApiKeyId, Caller, MemberId};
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
        let answer = actor(&store, &token, now).await;
        assert_eq!(
            answer.map(|actor| actor.caller).map_err(|refusal| refusal.code),
            expected,
            "{case}"
        );
    }
}
