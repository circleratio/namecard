use crate::models::NamecardEntry;
use crate::parser::parse_namecard_md;
use crate::paths::base_dir;
use base64::{engine::general_purpose::STANDARD, Engine};
use std::fs;

#[tauri::command]
pub fn read_namecards() -> Result<Vec<NamecardEntry>, String> {
    let path = base_dir().join("namecard.md");
    let content = fs::read_to_string(&path)
        .map_err(|_| "namecard.md が見つかりません".to_string())?;
    Ok(parse_namecard_md(&content))
}

#[tauri::command]
pub fn read_image(path: String) -> Result<String, String> {
    if path.contains("..") {
        return Err("不正な画像パスです".to_string());
    }

    let full_path = base_dir().join(&path);
    let bytes =
        fs::read(&full_path).map_err(|_| "画像ファイルが見つかりません".to_string())?;

    let mime = match full_path
        .extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| ext.to_lowercase())
    {
        Some(ext) if ext == "png" => "image/png",
        Some(ext) if ext == "gif" => "image/gif",
        Some(ext) if ext == "webp" => "image/webp",
        _ => "image/jpeg",
    };

    let encoded = STANDARD.encode(&bytes);
    Ok(format!("data:{mime};base64,{encoded}"))
}
