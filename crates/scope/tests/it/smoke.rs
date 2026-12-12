use std::path::PathBuf;
use std::process::{Child, Command};
use std::time::Duration;

use reqwest::Url;
use serde_json::{Value, json};
use sqlx::{AssertSqlSafe, PgPool};

use crate::db::{ANNA, captured, database};

const REVISION: &str = "8e45ca25267baae4517d000dcb8d20208abf667a";

const ORIGIN: &str = "http://crm.scope.test";

struct Running {
    child: Child,
    base: String,
    log: PathBuf,
}

impl Drop for Running {
    fn drop(&mut self) {
        let _ = self.child.kill();
        let _ = std::fs::remove_file(&self.log);
    }
}

fn scratch(text: &str) -> PathBuf {
    let path = std::env::temp_dir().join(format!("scope-{}", uuid::Uuid::new_v4().simple()));
    std::fs::write(&path, text).unwrap();
    path
}

async fn serve(url: &str, password: Option<&PathBuf>) -> Running {
    let address = std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap();
    let log = scratch("");
    let mut command = Command::new(env!("CARGO_BIN_EXE_scope"));
    command
        .arg("api")
        .env("SCOPE_DATABASE_URL", url)
        .env("SCOPE_LISTEN", address.to_string())
        .env("SCOPE_REVISION", REVISION)
        .env("SCOPE_ORIGIN", ORIGIN)
        .env("SESSION_IDLE_TIMEOUT", "100y")
        .stdout(std::fs::File::create(&log).unwrap());
    if let Some(password) = password {
        command.env("SCOPE_DATABASE_PASSWORD_FILE", password);
    }
    let running =
        Running { child: command.spawn().unwrap(), base: format!("http://{address}"), log };
    for _ in 0..100 {
        if tokio::net::TcpStream::connect(address).await.is_ok() {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }
    running
}

async fn health(server: &Running, expected: u16) {
    let mut status = 0;
    for _ in 0..50 {
        let response = reqwest::get(format!("{}/healthz", server.base)).await.unwrap();
        status = response.status().as_u16();
        if status == expected {
            return;
        }
        tokio::time::sleep(Duration::from_millis(200)).await;
    }
    assert_eq!(status, expected, "/healthz");
}

async fn mcp(base: &str, token: &str, method: &str, mut params: Value) -> Value {
    params["_meta"] = json!({
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
    });
    let mut request = reqwest::Client::new()
        .post(format!("{base}/mcp"))
        .bearer_auth(token)
        .header("accept", "application/json, text/event-stream")
        .header("mcp-protocol-version", "2026-07-28")
        .header("mcp-method", method);
    if let Some(name) = params["name"].as_str() {
        request = request.header("mcp-name", name);
    }
    let body = json!({ "jsonrpc": "2.0", "id": 1, "method": method, "params": params });
    let text = request.json(&body).send().await.unwrap().text().await.unwrap();
    let json = text.lines().find_map(|line| line.strip_prefix("data:")).unwrap_or(&text);
    let answer: Value = serde_json::from_str(json.trim()).unwrap_or_else(|_| panic!("{text}"));
    assert!(answer.get("error").is_none(), "{answer}");
    answer["result"].clone()
}

async fn http(base: &str, key: &str, name: &str, input: Value) -> (u16, Value) {
    let response = reqwest::Client::new()
        .post(format!("{base}/api/{name}"))
        .bearer_auth(key)
        .json(&input)
        .send()
        .await
        .unwrap();
    (response.status().as_u16(), response.json().await.unwrap())
}

#[tokio::test]
async fn the_server_starts_and_gives_an_agent_the_same_people_over_mcp_and_http() {
    let server = serve(&database().await.server, None).await;
    let base = &server.base;
    let member = captured("admin", "token");
    let discovered = mcp(base, &member, "server/discover", json!({})).await;
    assert_eq!(discovered["supportedVersions"], json!(["2026-07-28"]));
    let listed = mcp(base, &member, "tools/list", json!({})).await;
    let tools = listed["tools"].as_array().unwrap();
    let tool = tools.iter().find(|tool| tool["name"] == "records.find").unwrap();
    assert_eq!(tool["annotations"]["readOnlyHint"], true);
    let output = tool["outputSchema"].to_string();
    assert!(output.contains("withheld") && !output.contains("$ref"), "{output}");
    let arguments = json!({ "object": "person", "limit": 200 });
    let call = json!({ "name": "records.find", "arguments": arguments });
    let called = mcp(base, &member, "tools/call", call).await;
    let key = captured("key", "token");
    let (status, over_http) = http(base, &key, "records.find", arguments.clone()).await;
    assert_eq!(status, 200);
    let (mut called, mut over_http) = (called["structuredContent"].clone(), over_http);
    for answer in [&mut called, &mut over_http] {
        assert!(
            answer.as_object_mut().unwrap().remove("asOf").is_some(),
            "the answer says when it was read"
        );
    }
    assert_eq!(called, over_http);
    assert_eq!(over_http["rows"].as_array().unwrap().len(), 7);
    for (token, status, code) in [
        ("not-a-token".to_owned(), 401, "auth.refused"),
        (captured("revoked", "token"), 401, "auth.refused"),
        (captured("blind", "token"), 403, "forbidden"),
    ] {
        let (answered, refusal) = http(base, &token, "records.find", arguments.clone()).await;
        assert_eq!((answered, refusal["code"].as_str()), (status, Some(code)));
    }
    let anna = over_http["rows"].as_array().unwrap().iter().find(|one| one["id"] == ANNA);
    let input = json!({ "id": ANNA, "ifUpdatedAt": anna.unwrap()["updatedAt"], "set": { "jobTitle": "Loggad" } });
    assert_eq!(http(base, &key, "people.update", input).await.0, 200);
    let log = std::fs::read_to_string(&server.log).unwrap();
    let written = log.lines().filter(|line| line.contains(r#""message":"written""#));
    assert_eq!(written.count(), 1, "an operator sees one line per write:\n{log}");
}

#[tokio::test]
async fn a_deployment_sets_the_servers_password_and_the_server_signs_in_with_it() {
    let database = database().await;
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let verifier = "SELECT rolpassword FROM pg_authid WHERE rolname = 'scope_server'";
    let before: String = sqlx::query_scalar(verifier).fetch_one(&admin).await.unwrap();
    let password = scratch("scope-server\n");
    let migrated = Command::new(env!("CARGO_BIN_EXE_scope"))
        .arg("migrate")
        .env("SCOPE_ADMIN_DATABASE_URL", &database.admin)
        .env("SCOPE_DATABASE_PASSWORD_FILE", &password)
        .status()
        .unwrap();
    assert!(migrated.success());
    let after: String = sqlx::query_scalar(verifier).fetch_one(&admin).await.unwrap();
    assert_ne!(after, before, "the password was not set again");
    let mut url = Url::parse(&database.server).unwrap();
    url.set_password(None).unwrap();
    let server = serve(url.as_str(), Some(&password)).await;
    health(&server, 200).await;
    let _ = std::fs::remove_file(password);
}

#[tokio::test]
async fn health_answers_without_sign_in_and_follows_whether_the_database_can_be_read() {
    let database = database().await;
    let server = serve(&database.server, None).await;
    health(&server, 200).await;
    let version = reqwest::get(format!("{}/version", server.base)).await.unwrap();
    assert_eq!(version.json::<Value>().await.unwrap(), json!({ "revision": REVISION }));
    let name = Url::parse(&database.admin).unwrap().path().trim_start_matches('/').to_owned();
    let maintenance = std::env::var("SCOPE_TEST_DATABASE_URL").unwrap();
    let maintenance = PgPool::connect(&maintenance).await.unwrap();
    let close = format!(
        "ALTER DATABASE {name} ALLOW_CONNECTIONS false;
        SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '{name}'"
    );
    sqlx::raw_sql(AssertSqlSafe(close)).execute(&maintenance).await.unwrap();
    health(&server, 503).await;
    let open = format!("ALTER DATABASE {name} ALLOW_CONNECTIONS true");
    sqlx::raw_sql(AssertSqlSafe(open)).execute(&maintenance).await.unwrap();
    health(&server, 200).await;
}

#[tokio::test]
async fn a_request_in_flight_when_the_server_is_told_to_stop_gets_its_answer() {
    let database = database().await;
    let mut server = serve(&database.server, None).await;
    let key = captured("key", "token");
    let (_, found) =
        http(&server.base, &key, "records.find", json!({ "object": "person", "limit": 200 })).await;
    let anna = found["rows"].as_array().unwrap().iter().find(|one| one["id"] == ANNA).unwrap();
    let input =
        json!({ "id": ANNA, "ifUpdatedAt": anna["updatedAt"], "set": { "jobTitle": "Kvar" } });
    let admin = PgPool::connect(&database.admin).await.unwrap();
    let mut lock = admin.begin().await.unwrap();
    let hold = format!("SELECT FROM workspace_snapshot.person WHERE id = '{ANNA}' FOR UPDATE");
    sqlx::raw_sql(AssertSqlSafe(hold)).execute(&mut *lock).await.unwrap();
    let base = server.base.clone();
    let update = tokio::spawn(async move { http(&base, &key, "people.update", input).await });
    let waiting = "SELECT count(*) FROM pg_stat_activity WHERE application_name = 'scope' AND wait_event_type = 'Lock'";
    while sqlx::query_scalar::<_, i64>(waiting).fetch_one(&admin).await.unwrap() == 0 {
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    let pid = server.child.id().to_string();
    assert!(Command::new("kill").args(["-TERM", &pid]).status().unwrap().success());
    tokio::time::sleep(Duration::from_millis(500)).await;
    assert!(reqwest::get(format!("{}/healthz", server.base)).await.is_err(), "still accepting");
    lock.rollback().await.unwrap();
    assert_eq!(update.await.unwrap().0, 200);
    assert!(server.child.wait().unwrap().success());
}

#[tokio::test]
async fn the_browser_signs_in_with_twentys_session_cookie_but_only_from_scopes_own_origin() {
    let server = serve(&database().await.server, None).await;
    let session = captured("admin", "session");
    let post = |origin: Option<&str>, cookie: String| {
        let mut request = reqwest::Client::new()
            .post(format!("{}/api/records.find", server.base))
            .header("cookie", cookie.clone())
            .json(&json!({ "object": "person", "limit": 1 }));
        if let Some(origin) = origin {
            request = request.header("origin", origin);
        }
        if let Some(token) = cookie.strip_prefix("bearer=") {
            request = request.bearer_auth(token);
        }
        async move { request.send().await.unwrap().status().as_u16() }
    };
    let rows = [
        ("from Scope's own page", Some(ORIGIN), format!("twenty-session={session}"), 200),
        (
            "under Twenty's secure name",
            Some(ORIGIN),
            format!("__Host-twenty-session={session}"),
            200,
        ),
        ("from another site", Some("https://evil.test"), format!("twenty-session={session}"), 403),
        (
            "from a sibling subdomain",
            Some("http://other.scope.test"),
            format!("twenty-session={session}"),
            403,
        ),
        ("with no origin at all", None, format!("twenty-session={session}"), 403),
        ("without the cookie", Some(ORIGIN), "theme=dark".to_owned(), 401),
        ("as a bearer token", Some(ORIGIN), format!("bearer={session}"), 401),
    ];
    for (case, origin, cookie, expected) in rows {
        assert_eq!(post(origin, cookie).await, expected, "{case}");
    }
}
