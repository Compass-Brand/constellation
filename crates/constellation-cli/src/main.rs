mod app;
mod commands;
mod exit_codes;
mod output;

fn main() {
    std::process::exit(app::run());
}
