mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_sql::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            commands::detect_mmx_installation,
            commands::detect_mmx_auth,
            commands::login_mmx,
            commands::exec_music_generate,
            commands::exec_music_cover,
            commands::exec_cover_preprocess,
            commands::exec_text_chat,
            commands::get_default_music_dir,
            commands::save_api_key,
            commands::download_audio,
            commands::ensure_dir,
            commands::open_in_file_manager,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
