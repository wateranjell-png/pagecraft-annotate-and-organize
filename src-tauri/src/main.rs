#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{collections::HashMap, path::PathBuf, sync::Mutex};
use tauri::{Manager, State};
use tauri_plugin_dialog::DialogExt;

#[derive(Default)]
struct Documents(Mutex<HashMap<String, PathBuf>>);
#[derive(serde::Serialize)]
struct Target { token: String, name: String }

fn register(state: &Documents, path: PathBuf) -> Result<Target, String> {
    let token = uuid::Uuid::new_v4().to_string();
    let name = path.file_name().ok_or("Invalid filename")?.to_string_lossy().into_owned();
    state.0.lock().map_err(|_| "File registry unavailable")?.insert(token.clone(), path);
    Ok(Target { token, name })
}
fn authorized(state: &Documents, token: &str) -> Result<PathBuf, String> {
    state.0.lock().map_err(|_| "File registry unavailable")?.get(token).cloned().ok_or("Select a file first".into())
}
#[tauri::command]
async fn open_documents(app: tauri::AppHandle) -> Result<Vec<Target>, String> {
    let paths = app.dialog().file().add_filter("PDF", &["pdf"]).blocking_pick_files().unwrap_or_default();
    let state = app.state::<Documents>();
    paths.into_iter().map(|file| register(&state, file.into_path().map_err(|e| e.to_string())?)).collect()
}
#[tauri::command]
async fn choose_save_target(app: tauri::AppHandle, name: String) -> Result<Option<Target>, String> {
    let extension = if name.to_lowercase().ends_with(".zip") { "zip" } else { "pdf" };
    let safe_name = PathBuf::from(&name).file_name().ok_or("Invalid filename")?.to_string_lossy().into_owned();
    let path = app.dialog().file().set_file_name(safe_name).add_filter(extension.to_uppercase(), &[extension]).blocking_save_file();
    path.map(|file| register(&app.state::<Documents>(), file.into_path().map_err(|e| e.to_string())?)).transpose()
}
#[tauri::command]
async fn read_document(state: State<'_, Documents>, token: String) -> Result<Vec<u8>, String> {
    std::fs::read(authorized(&state, &token)?).map_err(|e| e.to_string())
}
#[tauri::command]
async fn write_document(state: State<'_, Documents>, token: String, bytes: Vec<u8>) -> Result<(), String> {
    let path = authorized(&state, &token)?;
    // Stage beside the destination. A failed write never truncates the original PDF.
    let temp = path.with_file_name(format!(".pdf-edit-{}.tmp", uuid::Uuid::new_v4()));
    let result = (|| {
        use std::io::Write;
        let mut file = std::fs::OpenOptions::new().write(true).create_new(true).open(&temp)?;
        file.write_all(&bytes)?;
        file.sync_all()?;
        drop(file);
        std::fs::rename(&temp, &path)
    })();
    if result.is_err() { let _ = std::fs::remove_file(&temp); }
    result.map_err(|e: std::io::Error| e.to_string())
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(Documents::default())
        .invoke_handler(tauri::generate_handler![open_documents, choose_save_target, read_document, write_document])
        .run(tauri::generate_context!())
        .expect("Unable to start PDF editor");
}