# 実装計画

`docs/spec.md` に基づく実装タスクの一覧。フェーズ順に上から実施する（各フェーズは基本的に前フェーズに依存）。

## フェーズ0: プロジェクト初期化

- [x] `npm create tauri-app@latest` 等で Tauri v2 + React + TypeScript 5（Vite 5 テンプレート）のプロジェクトを現在のディレクトリに作成する（既存の `namecard.md` / `new/` / `done/` / `docs/` は残す）。※実行時にテンプレートの `--force` オプションが既存ファイルを削除してしまい、`namecard.md` / `docs/` / `done/` / `new/` / `.claude/` を一度喪失した。テキストは会話ログから復元済み。名刺画像（JPG）と `.claude/skills/namecard-scan` の内容は復元不能。
- [x] `package.json` のパッケージマネージャーは npm を使用する。
- [x] Vitest を devDependencies に追加し、`npm run test` スクリプトを設定する。
- [x] `.gitignore` に `node_modules/`, `src-tauri/target/`, `dist/` 等を追加する（テンプレート生成分 + `src-tauri/.gitignore` の `/target/` で対応済み）。
- [x] `npm run tauri dev` でテンプレートのデフォルト画面が起動することを確認する。

## フェーズ1: Rustバックエンド（spec.md 3章・4章）

- [x] `src-tauri/src/models.rs` に `NamecardEntry` 構造体を定義する（`serde::Serialize`, `camelCase` 変換）。
- [x] `namecard.md` のパス解決ロジックを実装する（開発時は `CARGO_MANIFEST_DIR` の親ディレクトリ、ビルド後は実行ファイルと同じディレクトリ）。
- [x] `namecard.md` の Markdown テーブルをパースする関数を実装する（見出し行・セパレータ行のスキップ、`|` 分割、trim、パース不能行のスキップ）。
- [x] `read_namecards` コマンドを実装し、`Vec<NamecardEntry>` を返す。ファイル不在時は `Err` を返す。
- [x] `read_image` コマンドを実装し、指定パスの画像ファイルを Base64 の data URL 文字列として返す。ファイル不在・読み込み失敗時は `Err` を返す（パストラバーサル簡易ガードも追加）。
- [x] `lib.rs` の `invoke_handler` に上記2コマンドを登録する。
- [x] Rust側の単体テスト（`#[cfg(test)]`）で、namecard.md パーサーの正常系・異常系（空行、列数不一致行）を検証する（4テスト、全て pass）。

## フェーズ2: フロントエンド 型・API層（spec.md 3.2章・4章）

- [x] `src/types/namecard.ts` に `NamecardEntry` 型を定義する。
- [x] `src/lib/tauriApi.ts` に `readNamecards()` / `readImage(path: string)` の `invoke` ラッパーを実装する。

## フェーズ3: 検索・ソートロジック（spec.md 5.1章）

- [x] `src/lib/filterEntries.ts` に `filterEntries(entries, query)` を実装する（登録日降順ソート、未入力時25件制限、部分一致OR検索）。
- [x] Vitest で `filterEntries` の単体テストを書く（6テスト、全て pass）。
  - [x] 未入力時: 登録日降順で先頭25件に絞られること
  - [x] 検索時: 各項目（氏名・会社名・部署・役職・メール・電話）いずれかにマッチすること、大文字小文字を区別しないこと
  - [x] 検索時: 25件を超えてもすべて返ること（件数制限なし）
  - [x] 該当0件のケース

## フェーズ4: UIコンポーネント実装（spec.md 2章・5章）

- [x] `src/components/SearchField.tsx`: テキスト入力、Enterキーで `onSearch(query)` を呼ぶ（IME変換確定のEnterと誤反応しないよう `isComposing` を考慮）。
- [x] `src/components/NamecardTable.tsx`: 一覧テーブル（氏名・会社名・部署・役職・登録日列）、行クリックで `onSelect(entry)` を呼ぶ。
- [x] `src/components/ListView.tsx`: `SearchField` + 再読み込みボタン + `NamecardTable` を組み合わせ、0件時のメッセージ・読み込みエラー時のメッセージを表示する。
- [x] `src/components/DetailView.tsx`: 全項目のキー・バリュー表 + 画像表示（`readImage` 呼び出し、失敗時は「画像なし」プレースホルダー）+ 「一覧に戻る」ボタン。
- [x] `src/App.tsx`: `entries` / `loadState` / `screen` / `selectedEntry` / `searchQuery` の状態を持ち、起動時に `readNamecards()` を呼び出し、`screen` に応じて `ListView` / `DetailView` を出し分ける。

## フェーズ5: スタイリング

- [x] 最低限のCSS（テーブル・検索欄・画像プレースホルダー・エラーメッセージ、ダークモード対応）を当てた。

## フェーズ6: エラーハンドリング確認（spec.md 6章）

- [ ] `namecard.md` を一時的にリネームして起動し、一覧画面にエラーメッセージが出ることを確認する。
- [x] 存在しない画像パスを持つ行で名刺ビューを開き、プレースホルダーが出ることを確認する（画像ファイル自体が事故により全件喪失しているため、実データ6件すべてで確認できた）。
- [ ] 該当しない検索文字列を入力し、「該当する名刺がありません」が出ることを確認する（ロジックはVitestで確認済み、実画面での目視確認は未実施）。
- [ ] 再読み込みボタンで、`namecard.md` 編集後の内容が反映されることを確認する。

## フェーズ7: 動作確認（実データ）

- [x] `npm run tauri dev` で実際の `namecard.md`（6件）を用いて一覧表示・検索（「NEDO」で3件に絞り込み）・名刺ビュー・戻る導線をユーザーが目視確認済み。
- [x] Windows環境での動作確認。
- [ ] 可能であればLinux環境でも起動確認する（非機能要件の対応OS、未実施）。

## フェーズ8: ビルド

- [ ] `npm run tauri build` でWindows向け実行ファイルを生成し、`namecard.md` / `done/` と同じディレクトリに配置して単体で起動できることを確認する。

## 対象外（今回のスコープ外）

- namecard.md の編集・削除機能（namecard-scan 側の責務、spec.md 8章）
- ファイル選択ダイアログによるデータパス変更
- 全角・半角正規化、AND検索などの高度な検索機能
