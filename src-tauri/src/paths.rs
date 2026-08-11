use std::path::PathBuf;

/// namecard.md / 画像ファイルの基準ディレクトリを解決する。
/// 開発時（`tauri dev`）はビルド時に埋め込まれる src-tauri の親ディレクトリ（プロジェクトルート）、
/// リリースビルドでは実行ファイルと同じディレクトリを基準とする。
pub fn base_dir() -> PathBuf {
    if cfg!(debug_assertions) {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .parent()
            .expect("src-tauri directory should have a parent directory")
            .to_path_buf()
    } else {
        std::env::current_exe()
            .ok()
            .and_then(|exe| exe.parent().map(|dir| dir.to_path_buf()))
            .unwrap_or_else(|| PathBuf::from("."))
    }
}
