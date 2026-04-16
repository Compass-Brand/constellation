#![allow(deprecated)]

use assert_cmd::Command;
use chrono::DateTime;
use predicates::str::contains;
use serde_json::Value;

fn cli_command() -> Command {
    Command::cargo_bin("constellation-cli").expect("binary should compile")
}

#[test]
fn version_json_should_match_output_envelope_contract() {
    let output = cli_command()
        .args(["version", "--format", "json"])
        .output()
        .expect("command should run");

    assert!(
        output.status.success(),
        "version command failed unexpectedly: {}",
        String::from_utf8_lossy(&output.stderr)
    );

    let value: Value =
        serde_json::from_slice(&output.stdout).expect("stdout should contain valid JSON");
    let obj = value
        .as_object()
        .expect("version output should be a JSON object");

    assert_eq!(obj.len(), 5, "envelope should only include canonical keys");
    assert!(obj.contains_key("version"));
    assert!(obj.contains_key("command"));
    assert!(obj.contains_key("timestamp"));
    assert!(obj.contains_key("data"));
    assert!(obj.contains_key("warnings"));

    assert_eq!(obj.get("version"), Some(&serde_json::json!(1)));
    assert_eq!(obj.get("command"), Some(&serde_json::json!("version")));

    let timestamp = obj
        .get("timestamp")
        .and_then(Value::as_str)
        .expect("timestamp should be a string");
    DateTime::parse_from_rfc3339(timestamp).expect("timestamp should be RFC 3339");

    let data = obj
        .get("data")
        .and_then(Value::as_object)
        .expect("data should be a JSON object");
    assert_eq!(
        data.get("crate_version"),
        Some(&serde_json::json!(env!("CARGO_PKG_VERSION")))
    );

    assert!(
        obj.get("warnings").and_then(Value::as_array).is_some(),
        "warnings should be an array"
    );
}

#[test]
fn unimplemented_command_should_return_explicit_non_zero_exit_code() {
    cli_command()
        .args(["status"])
        .assert()
        .code(1)
        .stderr(contains("What happened:"))
        .stderr(contains("What is affected:"))
        .stderr(contains("What to do next:"));
}
