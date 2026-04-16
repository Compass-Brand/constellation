use clap::{Args, ValueEnum};
use constellation_core::contracts::output_envelope::OutputEnvelope;

use crate::exit_codes::{GENERAL_ERROR, SUCCESS};

#[derive(Clone, Copy, Debug, Default, Eq, PartialEq, ValueEnum)]
pub enum VersionFormat {
    #[default]
    Human,
    Json,
}

#[derive(Args, Debug)]
pub struct VersionArgs {
    #[arg(long, value_enum, default_value_t = VersionFormat::Human)]
    pub format: VersionFormat,
}

pub fn run(args: &VersionArgs) -> i32 {
    match args.format {
        VersionFormat::Human => {
            println!("constellation {}", env!("CARGO_PKG_VERSION"));
            SUCCESS
        }
        VersionFormat::Json => {
            let envelope = OutputEnvelope::new(
                "version",
                serde_json::json!({
                    "crate_version": env!("CARGO_PKG_VERSION")
                }),
            );

            if let Err(err) = crate::output::json::print_envelope(&envelope) {
                eprintln!(
                    "What happened: failed to serialize machine-readable output: {err}\n\
                     What is affected: automation consumers cannot parse this command output.\n\
                     What to do next: rerun with `constellation version` and inspect local changes."
                );
                return GENERAL_ERROR;
            }

            SUCCESS
        }
    }
}
