use clap::{Parser, Subcommand};

use crate::commands::version::VersionArgs;
use crate::exit_codes::{GENERAL_ERROR, SUCCESS};

#[derive(Parser, Debug)]
#[command(name = "constellation")]
#[command(about = "CLI-first orchestration tool for polyrepo teams")]
pub struct Cli {
    #[command(subcommand)]
    command: Option<Commands>,
}

#[derive(Subcommand, Debug)]
pub enum Commands {
    Init,
    Status,
    Graph,
    Cascade {
        #[command(subcommand)]
        command: CascadeCommands,
    },
    History,
    Diff,
    Doctor,
    Config,
    Completion,
    Version(VersionArgs),
}

#[derive(Subcommand, Debug)]
pub enum CascadeCommands {
    Plan,
    Apply,
    Resume,
}

pub fn run() -> i32 {
    let cli = Cli::parse();

    match cli.command {
        Some(Commands::Version(args)) => crate::commands::version::run(&args),
        Some(Commands::Init) => unimplemented_command("init"),
        Some(Commands::Status) => unimplemented_command("status"),
        Some(Commands::Graph) => unimplemented_command("graph"),
        Some(Commands::Cascade {
            command: CascadeCommands::Plan,
        }) => unimplemented_command("cascade plan"),
        Some(Commands::Cascade {
            command: CascadeCommands::Apply,
        }) => unimplemented_command("cascade apply"),
        Some(Commands::Cascade {
            command: CascadeCommands::Resume,
        }) => unimplemented_command("cascade resume"),
        Some(Commands::History) => unimplemented_command("history"),
        Some(Commands::Diff) => unimplemented_command("diff"),
        Some(Commands::Doctor) => unimplemented_command("doctor"),
        Some(Commands::Config) => unimplemented_command("config"),
        Some(Commands::Completion) => unimplemented_command("completion"),
        None => {
            println!(
                "Constellation CLI scaffold initialized. Try `constellation version --format json`."
            );
            SUCCESS
        }
    }
}

fn unimplemented_command(command_name: &str) -> i32 {
    eprintln!("What happened: `{command_name}` is reserved for MVP but is not implemented yet.");
    eprintln!("What is affected: this command path cannot run in the current build.");
    eprintln!(
        "What to do next: run `constellation version --format json` to verify baseline output contracts."
    );
    GENERAL_ERROR
}
