use chrono::{SecondsFormat, Utc};
use serde::{Deserialize, Serialize};

pub const ENVELOPE_VERSION: u32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct OutputEnvelope<T> {
    pub version: u32,
    pub command: String,
    pub timestamp: String,
    pub data: T,
    #[serde(default)]
    pub warnings: Vec<String>,
}

impl<T> OutputEnvelope<T> {
    pub fn new(command: impl Into<String>, data: T) -> Self {
        Self {
            version: ENVELOPE_VERSION,
            command: command.into(),
            timestamp: Utc::now().to_rfc3339_opts(SecondsFormat::Secs, true),
            data,
            warnings: Vec::new(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_serialize_output_envelope_with_expected_keys() {
        let envelope = OutputEnvelope::new(
            "version",
            serde_json::json!({
                "crate_version": "0.1.0"
            }),
        );

        let value = serde_json::to_value(&envelope).expect("envelope should serialize to json");
        let obj = value
            .as_object()
            .expect("serialized envelope should be a JSON object");

        assert_eq!(obj.len(), 5);
        assert_eq!(obj.get("version").unwrap(), &serde_json::json!(1));
        assert_eq!(obj.get("command").unwrap(), &serde_json::json!("version"));
        assert!(obj.get("timestamp").unwrap().as_str().is_some());
        assert!(obj.get("data").unwrap().is_object());
        assert!(obj.get("warnings").unwrap().is_array());
    }
}
