use serde::{Deserialize, Serialize};
use std::process::Command as SysCommand;
#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;
#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

// ─── Data Models ───────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct MusicRecord {
    pub id: String,
    pub title: String,
    pub r#type: String,
    pub prompt: Option<String>,
    pub lyrics: Option<String>,
    pub vocals: Option<String>,
    pub genre: Option<String>,
    pub mood: Option<String>,
    pub instruments: Option<String>,
    pub bpm: Option<i32>,
    pub key_signature: Option<String>,
    pub structure: Option<String>,
    pub references: Option<String>,
    pub avoid: Option<String>,
    pub use_case: Option<String>,
    pub extra: Option<String>,
    pub format: Option<String>,
    pub sample_rate: Option<i32>,
    pub bitrate: Option<i32>,
    pub duration: Option<f64>,
    pub file_path: String,
    pub file_size: Option<i64>,
    pub cover_prompt: Option<String>,
    pub cover_source: Option<String>,
    pub seed: Option<i64>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LyricsRecord {
    pub id: String,
    pub title: String,
    pub content: String,
    pub template_type: Option<String>,
    pub source: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

// ─── CLI Execution Helper ─────────────────────────────────

/// Returns (program, optional_script_arg).
/// On Windows we try to find the actual .mjs entry point so we can call
/// `node.exe mmx.mjs ...` directly, which avoids cmd.exe mangling special
/// characters (parentheses, Chinese text, etc.) in arguments.
fn resolve_mmx_path() -> (String, Option<String>) {
    // Helper: given an npm global dir, look for the actual JS entry point
    fn find_node_script(npm_dir: &std::path::Path) -> Option<(String, String)> {
        let script = npm_dir
            .join("node_modules")
            .join("mmx-cli")
            .join("dist")
            .join("mmx.mjs");
        if script.exists() {
            // Find node.exe
            let node = if let Ok(output) = SysCommand::new("where").arg("node").output() {
                let s = String::from_utf8_lossy(&output.stdout).trim().lines().next().unwrap_or("node").to_string();
                if s.is_empty() { "node".to_string() } else { s }
            } else {
                "node".to_string()
            };
            return Some((node, script.to_string_lossy().into_owned()));
        }
        None
    }

    // 1. Check common npm global dirs for the JS entry point
    let npm_dirs: Vec<std::path::PathBuf> = {
        let mut dirs = Vec::new();
        if let Ok(appdata) = std::env::var("APPDATA") {
            dirs.push(std::path::PathBuf::from(appdata).join("npm"));
        }
        if let Ok(userprofile) = std::env::var("USERPROFILE") {
            dirs.push(std::path::PathBuf::from(&userprofile).join("AppData\\Roaming\\npm"));
            dirs.push(std::path::PathBuf::from(&userprofile).join(".npm-global"));
        }
        if let Ok(nvm) = std::env::var("NVM_SYMLINK") {
            dirs.push(std::path::PathBuf::from(nvm));
        }
        dirs
    };

    for dir in &npm_dirs {
        if let Some((node, script)) = find_node_script(dir) {
            return (node, Some(script));
        }
    }

    // 2. Fallback: try mmx.cmd (may have escaping issues but better than nothing)
    for dir in &npm_dirs {
        let cmd_path = dir.join("mmx.cmd");
        if cmd_path.exists() {
            return (cmd_path.to_string_lossy().into_owned(), None);
        }
    }

    // 3. Last resort: hope "mmx" is in PATH
    ("mmx".to_string(), None)
}

fn run_mmx(args: Vec<String>) -> Result<String, String> {
    let (program, script) = resolve_mmx_path();
    let mut cmd = SysCommand::new(&program);
    if let Some(ref s) = script {
        cmd.arg(s);
    }
    cmd.args(&args)
        .arg("--non-interactive")
        .arg("--quiet")
        .arg("--output")
        .arg("json")
        .arg("--timeout")
        .arg("300");

    // Debug: save command line to file for inspection
    {
        let mut all_args: Vec<String> = Vec::new();
        if let Some(ref s) = script { all_args.push(s.clone()); }
        all_args.extend(args.clone());
        all_args.push("--non-interactive".into());
        all_args.push("--quiet".into());
        all_args.push("--output".into());
        all_args.push("json".into());
        all_args.push("--timeout".into());
        all_args.push("300".into());
        let debug_line = format!("PROGRAM: {}\nARGS:\n{}\n\nFull command:\n{} {}",
            program,
            all_args.iter().enumerate().map(|(i,a)| format!("  [{}] {}", i, a)).collect::<Vec<_>>().join("\n"),
            program,
            all_args.iter().map(|a| {
                if a.contains(' ') || a.contains('"') || a.contains('(') || a.contains(')') {
                    format!("\"{}\"", a.replace('"', "\\\""))
                } else {
                    a.clone()
                }
            }).collect::<Vec<_>>().join(" ")
        );
        let debug_path = dirs::audio_dir()
            .or_else(dirs::home_dir)
            .map(|d| d.join("MiniMaxStudio").join("mmx_debug.txt"))
            .unwrap_or_else(|| std::path::PathBuf::from("mmx_debug.txt"));
        let _ = std::fs::OpenOptions::new().append(true).create(true).write(true).open(&debug_path)
            .and_then(|mut f| { use std::io::Write; f.write_all(format!("\n\n==========\n{}", debug_line).as_bytes()) });
    }

    #[cfg(target_os = "windows")] cmd.creation_flags(CREATE_NO_WINDOW);
    let output = cmd.output()
        .map_err(|e| format!("Failed to execute mmx ({}): {}. Is mmx-cli installed?", program, e))?;

    let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();

    // Debug: append result info
    {
        let debug_path = dirs::audio_dir()
            .or_else(dirs::home_dir)
            .map(|d| d.join("MiniMaxStudio").join("mmx_debug.txt"))
            .unwrap_or_else(|| std::path::PathBuf::from("mmx_debug.txt"));
        let result_info = format!("\n\n--- RESULT ---\nExit code: {:?}\nSTDOUT ({} chars): {}\nSTDERR ({} chars): {}",
            output.status.code(),
            stdout.len(),
            if stdout.len() > 2000 { &stdout[..2000] } else { &stdout },
            stderr.len(),
            if stderr.len() > 2000 { &stderr[..2000] } else { &stderr },
        );
        let _ = std::fs::OpenOptions::new().append(true).write(true).open(&debug_path)
            .and_then(|mut f| { use std::io::Write; f.write_all(result_info.as_bytes()) });
    }

    if output.status.success() {
        Ok(stdout)
    } else {
        match output.status.code() {
            Some(3) => Err("Authentication error. Please run 'mmx auth login' first.".into()),
            Some(4) => Err("Quota exceeded. Please check your MiniMax plan.".into()),
            Some(5) => Err("Request timed out.".into()),
            Some(10) => Err("Content filter triggered. Please modify your prompt.".into()),
            Some(code) => Err(format!("mmx exited with code {}: {}", code, stderr)),
            None => Err(format!("mmx process terminated: {}", stderr)),
        }
    }
}

// ─── Detection Commands ────────────────────────────────────

#[tauri::command]
pub fn detect_mmx_installation() -> Result<String, String> {
    let (program, script) = resolve_mmx_path();
    let mut cmd = SysCommand::new(&program);
    if let Some(ref s) = script { cmd.arg(s); }
    cmd.arg("--version");
    #[cfg(target_os = "windows")] cmd.creation_flags(CREATE_NO_WINDOW);
    let output = cmd.output()
        .map_err(|_| "mmx is not installed. Run: npm install -g mmx-cli".to_string())?;

    if output.status.success() {
        let version = String::from_utf8_lossy(&output.stdout).trim().to_string();
        Ok(version)
    } else {
        Err("mmx is not installed. Run: npm install -g mmx-cli".to_string())
    }
}

#[tauri::command]
pub fn detect_mmx_auth() -> Result<String, String> {
    run_mmx(vec!["auth".into(), "status".into()])
}

#[tauri::command]
pub fn login_mmx(api_key: String) -> Result<(), String> {
    let (program, script) = resolve_mmx_path();
    let mut cmd = SysCommand::new(&program);
    if let Some(ref s) = script { cmd.arg(s); }
    cmd.args(["auth", "login", "--api-key", &api_key]);
    #[cfg(target_os = "windows")] cmd.creation_flags(CREATE_NO_WINDOW);
    let output = cmd.output()
        .map_err(|e| format!("Failed to execute mmx auth login: {}", e))?;

    if output.status.success() {
        Ok(())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        Err(format!("Login failed: {}", stderr))
    }
}

// ─── Music Generation Commands ─────────────────────────────

#[derive(Debug, Deserialize)]
pub struct AudioSetting {
    pub sample_rate: Option<i32>,
    pub bitrate: Option<i32>,
    pub format: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct MusicGenerateParams {
    pub model: Option<String>,
    pub prompt: String,
    pub lyrics: Option<String>,
    pub lyrics_optimizer: Option<bool>,
    pub is_instrumental: Option<bool>,
    pub audio_setting: Option<AudioSetting>,
    pub output_format: Option<String>,
    pub music_dir: Option<String>,
    pub file_prefix: Option<String>,
}

#[tauri::command]
pub async fn exec_music_generate(params: MusicGenerateParams) -> Result<String, String> {
    // Debug: log entry
    let debug_path = dirs::audio_dir()
        .or_else(dirs::home_dir)
        .map(|d| d.join("MiniMaxStudio").join("mmx_debug.txt"))
        .unwrap_or_else(|| std::path::PathBuf::from("mmx_debug.txt"));
    let _ = std::fs::OpenOptions::new().append(true).create(true).write(true).open(&debug_path)
        .and_then(|mut f| { use std::io::Write; f.write_all(format!("\n\n========== MUSIC GENERATE ENTRY ==========\nPrompt: {}\nLyrics present: {}\nInstrumental: {:?}\nAudio setting: {:?}\nOutput format: {:?}\nModel: {:?}\n",
            &params.prompt[..params.prompt.len().min(200)],
            params.lyrics.is_some(),
            params.is_instrumental,
            params.audio_setting,
            params.output_format,
            params.model,
        ).as_bytes()) });

    // Determine output file path - use user-specified dir or default
    let fmt = params.audio_setting.as_ref()
        .and_then(|a| a.format.clone())
        .unwrap_or_else(|| "mp3".to_string());
    let music_dir = if let Some(ref dir) = params.music_dir {
        std::path::PathBuf::from(dir)
    } else {
        dirs::audio_dir()
            .or_else(dirs::home_dir)
            .ok_or("Cannot determine music directory")?
            .join("MiniMaxStudio")
    };
    if let Err(e) = std::fs::create_dir_all(&music_dir) {
        let _ = std::fs::OpenOptions::new().append(true).create(true).write(true).open(&debug_path)
            .and_then(|mut f| { use std::io::Write; f.write_all(format!("\nERROR: Failed to create music dir: {}\n", e).as_bytes()) });
        return Err(format!("Failed to create music dir: {}", e));
    }
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis();
    let file_name = if let Some(ref prefix) = params.file_prefix {
        let safe = prefix.replace(['/', '\\', ':', '*', '?', '"', '<', '>', '|'], "_");
        format!("{}_{}.{}", safe, ts, fmt)
    } else {
        format!("MiniMax_{}.{}", ts, fmt)
    };
    let out_path = music_dir.join(&file_name);
    let out_str = out_path.to_string_lossy().to_string();

    let mut args = vec!["music".into(), "generate".into()];

    if let Some(ref model) = params.model {
        args.push("--model".into());
        args.push(model.clone());
    }

    args.push("--prompt".into());
    args.push(params.prompt);

    if let Some(lyrics) = params.lyrics {
        args.push("--lyrics".into());
        args.push(lyrics);
    } else if params.lyrics_optimizer == Some(true) {
        args.push("--lyrics-optimizer".into());
    }

    if params.is_instrumental == Some(true) {
        args.push("--instrumental".into());
    }

    if let Some(audio) = params.audio_setting {
        if let Some(v) = audio.format { args.push("--format".into()); args.push(v); }
        if let Some(v) = audio.sample_rate { args.push("--sample-rate".into()); args.push(v.to_string()); }
        if let Some(v) = audio.bitrate { args.push("--bitrate".into()); args.push(v.to_string()); }
    }

    args.push("--out".into());
    args.push(out_str.clone());

    // Debug: log the args we're about to pass
    let args_debug = args.join(" | ");
    let dp = debug_path.clone();
    let _ = std::fs::OpenOptions::new().append(true).create(true).write(true).open(&dp)
        .and_then(|mut f| { use std::io::Write; f.write_all(format!("\nAbout to call run_mmx with {} args: {}\nOut path: {}\n", args.len(), args_debug, out_str).as_bytes()) });

    // Run in a separate thread to avoid blocking the Tauri async runtime
    let result = tokio::task::spawn_blocking(move || run_mmx(args)).await;

    // Debug: log the result
    let dp2 = debug_path.clone();
    let _ = std::fs::OpenOptions::new().append(true).create(true).write(true).open(&dp2)
        .and_then(|mut f| {
            use std::io::Write;
            let msg = match &result {
                Ok(Ok(s)) => format!("\nrun_mmx SUCCESS: {} chars\n", s.len()),
                Ok(Err(e)) => format!("\nrun_mmx ERROR: {}\n", e),
                Err(e) => format!("\nspawn_blocking JOIN ERROR: {}\n", e),
            };
            f.write_all(msg.as_bytes())
        });

    result.map_err(|e| format!("Task join error: {}", e))??;

    // Return JSON with file info so frontend can parse it
    Ok(format!(r#"{{"file_path":"{}","file_name":"{}"}}"#,
        out_str.replace('\\', "\\\\").replace('"', "\\\""),
        file_name))
}

// ─── Cover Generation Commands ─────────────────────────────

#[derive(Debug, Deserialize)]
pub struct CoverGenerateParams {
    pub model: Option<String>,
    pub prompt: String,
    pub audio_url: Option<String>,
    pub audio_file: Option<String>,
    pub cover_feature_id: Option<String>,
    pub lyrics: Option<String>,
    pub audio_setting: Option<AudioSetting>,
    pub output_format: Option<String>,
    pub music_dir: Option<String>,
    pub file_prefix: Option<String>,
}

#[tauri::command]
pub async fn exec_music_cover(params: CoverGenerateParams) -> Result<String, String> {
    let fmt = params.audio_setting.as_ref()
        .and_then(|a| a.format.clone())
        .unwrap_or_else(|| "mp3".to_string());

    // mmx music cover ignores --out and writes to its own default dir.
    // Pre-create that dir so the command doesn't fail with ENOENT.
    let mmx_default_dir = dirs::data_local_dir()
        .unwrap_or_else(|| dirs::home_dir().unwrap_or_default())
        .join("minimax-music-studio");
    let _ = std::fs::create_dir_all(&mmx_default_dir);

    // User-specified destination directory
    let dest_dir: Option<std::path::PathBuf> = params.music_dir.as_ref().map(|d| {
        let p = std::path::PathBuf::from(d);
        let _ = std::fs::create_dir_all(&p);
        p
    });

    let mut args = vec!["music".into(), "cover".into()];

    args.push("--prompt".into());
    args.push(params.prompt);

    if let Some(v) = params.cover_feature_id { args.push("--cover-feature-id".into()); args.push(v); }
    else if let Some(v) = params.audio_url { args.push("--audio".into()); args.push(v); }
    else if let Some(v) = params.audio_file { args.push("--audio-file".into()); args.push(v); }

    if let Some(v) = params.lyrics { args.push("--lyrics".into()); args.push(v); }

    if let Some(audio) = params.audio_setting {
        if let Some(v) = audio.format { args.push("--format".into()); args.push(v); }
        if let Some(v) = audio.sample_rate { args.push("--sample-rate".into()); args.push(v.to_string()); }
        if let Some(v) = audio.bitrate { args.push("--bitrate".into()); args.push(v.to_string()); }
    }

    // Note: --out is intentionally omitted; mmx cover saves to mmx_default_dir.
    let stdout = tokio::task::spawn_blocking(move || run_mmx(args))
        .await
        .map_err(|e| format!("Task join error: {}", e))??;

    // Parse the file path from mmx stdout.
    // mmx typically outputs JSON like {"file_path":"...","file_name":"..."}
    // or a plain file path string.
    let src_path = {
        let trimmed = stdout.trim();
        // Try JSON first
        if let Ok(v) = serde_json::from_str::<serde_json::Value>(trimmed) {
            v["file_path"].as_str()
                .map(|s| std::path::PathBuf::from(s))
                .unwrap_or_else(|| std::path::PathBuf::from(trimmed))
        } else {
            std::path::PathBuf::from(trimmed)
        }
    };

    // Build the final file name (with optional prefix + timestamp)
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis();
    let base_name = src_path.file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("cover");
    let final_name = if let Some(ref prefix) = params.file_prefix {
        let safe = prefix.replace(['/', '\\', ':', '*', '?', '"', '<', '>', '|'], "_");
        format!("{}_{}.{}", safe, ts, fmt)
    } else {
        format!("{}_{}.{}", base_name, ts, fmt)
    };

    // Copy to dest_dir if specified and source exists
    let final_path = if let Some(ref dest) = dest_dir {
        let target = dest.join(&final_name);
        if src_path.exists() {
            std::fs::copy(&src_path, &target)
                .map_err(|e| format!("Failed to copy cover file: {}", e))?;
            target
        } else {
            src_path
        }
    } else {
        src_path
    };

    let final_str = final_path.to_string_lossy().to_string();
    Ok(format!(r#"{{"file_path":"{}","file_name":"{}"}}"#,
        final_str.replace('\\', "\\\\").replace('"', "\\\""),
        final_name))
}

// ─── Cover Preprocess Command ─────────────────────────────

#[tauri::command]
pub fn exec_cover_preprocess(model: Option<String>, audio_url: Option<String>, audio_file: Option<String>) -> Result<String, String> {
    let mut args = vec!["music".into(), "cover-preprocess".into()];

    if let Some(m) = model {
        args.push("--model".into());
        args.push(m);
    }

    if let Some(v) = audio_url { args.push("--audio".into()); args.push(v); }
    else if let Some(v) = audio_file { args.push("--audio-file".into()); args.push(v); }

    run_mmx(args)
}

// ─── Text Chat (for lyrics generation) ─────────────────────

#[tauri::command]
pub async fn exec_text_chat(message: String, system: Option<String>) -> Result<String, String> {
    let mut args = vec!["text".into(), "chat".into()];

    if let Some(sys) = system {
        args.push("--system".into());
        args.push(sys);
    }

    args.push("--message".into());
    args.push(message);

    tokio::task::spawn_blocking(move || run_mmx(args))
        .await
        .map_err(|e| format!("Task join error: {}", e))?
}

// ─── API Key Management ─────────────────────────────────────

#[tauri::command]
pub fn save_api_key(api_key: String) -> Result<String, String> {
    let (program, script) = resolve_mmx_path();
    let mut cmd = SysCommand::new(&program);
    if let Some(ref s) = script { cmd.arg(s); }
    cmd.args(["auth", "login", "--api-key", &api_key]);
    #[cfg(target_os = "windows")] cmd.creation_flags(CREATE_NO_WINDOW);
    let output = cmd.output()
        .map_err(|e| format!("Failed to execute mmx auth login: {}", e))?;

    if output.status.success() {
        Ok("ok".to_string())
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        Err(format!("API Key 保存失败: {}", stderr))
    }
}

// ─── Audio Download ─────────────────────────────────────────

#[tauri::command]
pub fn download_audio(url: String, file_name: String, music_dir: Option<String>) -> Result<String, String> {
    let dir = match music_dir {
        Some(d) => std::path::PathBuf::from(d),
        None => {
            let music = dirs::audio_dir()
                .or_else(dirs::home_dir)
                .ok_or("Cannot determine music directory")?;
            music.join("MiniMaxStudio")
        }
    };
    std::fs::create_dir_all(&dir).map_err(|e| format!("Failed to create directory: {}", e))?;

    let dest = dir.join(&file_name);
    let dest_str = dest.to_string_lossy().to_string();

    // Use PowerShell to download (avoids needing reqwest dependency)
    let mut cmd = SysCommand::new("powershell");
    cmd.args([
        "-NoProfile", "-Command",
        &format!(
            "Invoke-WebRequest -Uri '{}' -OutFile '{}' -UseBasicParsing",
            url.replace("'", "''"),
            dest_str.replace("'", "''")
        ),
    ]);
    #[cfg(target_os = "windows")] cmd.creation_flags(CREATE_NO_WINDOW);
    let output = cmd.output()
        .map_err(|e| format!("Failed to start download: {}", e))?;

    if output.status.success() {
        Ok(dest_str)
    } else {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        Err(format!("Download failed: {}", stderr))
    }
}

// ─── File Management Commands ──────────────────────────────

#[tauri::command]
pub fn get_default_music_dir() -> Result<String, String> {
    let music_dir = dirs::audio_dir()
        .or_else(dirs::home_dir)
        .ok_or("Cannot determine default music directory")?;
    let dir = music_dir.join("MiniMaxStudio");
    Ok(dir.to_string_lossy().into_owned())
}

#[tauri::command]
pub fn ensure_dir(path: String) -> Result<(), String> {
    std::fs::create_dir_all(&path).map_err(|e| format!("Failed to create directory: {}", e))
}

#[tauri::command]
pub fn open_in_file_manager(path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        SysCommand::new("explorer")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open file manager: {}", e))?;
    }
    #[cfg(target_os = "macos")]
    {
        SysCommand::new("open")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open file manager: {}", e))?;
    }
    #[cfg(target_os = "linux")]
    {
        SysCommand::new("xdg-open")
            .arg(&path)
            .spawn()
            .map_err(|e| format!("Failed to open file manager: {}", e))?;
    }
    Ok(())
}
