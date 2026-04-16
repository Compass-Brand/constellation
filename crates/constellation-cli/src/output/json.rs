use serde::Serialize;

use constellation_core::contracts::output_envelope::OutputEnvelope;

pub fn print_envelope<T: Serialize>(envelope: &OutputEnvelope<T>) -> Result<(), serde_json::Error> {
    println!("{}", serde_json::to_string(envelope)?);
    Ok(())
}
