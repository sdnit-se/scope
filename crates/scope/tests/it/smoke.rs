use std::process::{Child, Command};
use std::time::Duration;

use serde_json::{Value, json};

use crate::db::twenty;

struct Running(Child);

impl Drop for Running {
    fn drop(&mut self) {
        let _ = self.0.kill();
    }
}

const KEY: &str = "smoke-test-key";

async fn mcp(base: &str, method: &str, mut params: Value) -> Value {
    params["_meta"] = json!({
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
    });
    let mut request = reqwest::Client::new()
        .post(format!("{base}/mcp"))
        .bearer_auth(KEY)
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

async fn http(base: &str, key: &str) -> (u16, Value) {
    let response = reqwest::Client::new()
        .post(format!("{base}/api/people.find"))
        .bearer_auth(key)
        .json(&json!({ "limit": 200 }))
        .send()
        .await
        .unwrap();
    (response.status().as_u16(), response.json().await.unwrap())
}

#[tokio::test]
async fn the_server_starts_and_gives_an_agent_the_same_people_over_mcp_and_http() {
    let database = twenty().await;
    let address = std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap();
    let key = std::env::temp_dir().join(format!("scope-key-{}", address.port()));
    std::fs::write(&key, format!("{KEY}\n")).unwrap();
    let _server = Running(
        Command::new(env!("CARGO_BIN_EXE_scope"))
            .arg("api")
            .env("SCOPE_DATABASE_URL", database)
            .env("SCOPE_AGENT_KEY_FILE", &key)
            .env("SCOPE_AGENT_MEMBER", "30000000-0000-4000-8000-000000000001")
            .env("SCOPE_LISTEN", address.to_string())
            .spawn()
            .unwrap(),
    );
    let base = format!("http://{address}");
    for _ in 0..100 {
        if tokio::net::TcpStream::connect(address).await.is_ok() {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }

    let discovered = mcp(&base, "server/discover", json!({})).await;
    assert_eq!(discovered["supportedVersions"], json!(["2026-07-28"]));
    let listed = mcp(&base, "tools/list", json!({})).await;
    let tool = &listed["tools"][0];
    assert_eq!(tool["name"], "people.find");
    assert_eq!(tool["annotations"]["readOnlyHint"], true);
    let output = tool["outputSchema"].to_string();
    assert!(output.contains("firstName") && !output.contains("$ref"), "{output}");
    let arguments = json!({ "limit": 200 });
    let called =
        mcp(&base, "tools/call", json!({ "name": "people.find", "arguments": arguments })).await;
    let (status, over_http) = http(&base, KEY).await;
    assert_eq!(status, 200);
    assert_eq!(called["structuredContent"], over_http);
    assert_eq!(over_http["people"].as_array().unwrap().len(), 7);
    let (status, refusal) = http(&base, "wrong-key").await;
    assert_eq!((status, refusal["code"].as_str()), (401, Some("auth.refused")));
}
