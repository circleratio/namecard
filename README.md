# namecard-view

`namecard.md` に記録された名刺情報を閲覧するための、読み取り専用のビューアアプリ。

- フレームワーク: Tauri v2
- フロントエンド: React 19 / TypeScript 5 / Vite 5

要件・設計・実装計画は `docs/requirement.md` / `docs/spec.md` / `docs/plan.md` を参照。

## 前提条件

- Node.js / npm
- Rust ツールチェーン（`cargo`, `rustc`）

## セットアップ

```bash
npm install
```

## アプリの起動方法

### 開発モードで起動

```bash
npm run tauri dev
```

Vite の開発サーバーが起動した後、Tauri のデスクトップウィンドウが開く。`namecard.md` と `done/` はプロジェクトルート（このディレクトリ）から読み込まれる。

### ビルド（配布用実行ファイルの生成）

```bash
npm run tauri build
```

生成された実行ファイルは、`namecard.md` / `done/` と同じディレクトリに配置して起動する（固定パス運用のため）。

### テスト

```bash
npm run test
```

フロントエンドの検索・ソートロジック（`src/lib/filterEntries.ts`）の単体テストを実行する。Rust側のテストは `cd src-tauri && cargo test` で実行する。

## 名刺データの取り込み（namecard-scan スキルの使い方）

名刺データ（`namecard.md` および `done/` の画像）は、本アプリでは編集できない（読み取り専用）。データの追加・更新は、Claude Code の `namecard-scan` スキルで行う。

### 手順

1. 取り込みたい名刺の画像ファイルを `new/` ディレクトリに置く。
2. Claude Code に「名刺を処理して」のように指示する（`/namecard-scan` のように明示的にスキルを呼び出してもよい）。
3. スキルが `new/` 内の画像を1枚ずつ読み取り、氏名・会社名・部署・役職・メールアドレス・電話番号を抽出して `namecard.md` に記録する。
   - 「氏名＋会社名」が既存行と一致する場合は、その行を最新の内容で上書き更新する（重複追加はしない）。
   - 一致しない場合は新しい行として追記する。
4. 処理済みの画像は「氏名_登録日（YYYYMMDD）.jpg」にリネームされ、`done/` ディレクトリへ移動される。
5. 完了後、更新内容（`namecard.md` の変更点と `done/` へ移動したファイル一覧）が報告される。

### 補足

- `new/` に対象画像がない場合、スキルは何もせず終了する。
- 画像が横向き・逆さの場合は、スキルが向きを補正してから読み取る。
- 読み取れない項目は空欄にせず「不明」と記録される。
- 取り込み後は `namecard-view` アプリの一覧画面で「再読み込み」ボタンを押すと、最新の `namecard.md` の内容が反映される。

## 名刺データについて

`namecard.md` / `new/` / `done/` は個人情報を含むため `.gitignore` で除外しており、git 管理対象外。
