# 設計書

`docs/requirement.md` の要件に基づく namecard-view の技術設計。

## 1. アーキテクチャ概要

Tauri v2 のデスクトップアプリとして構成する。

- **フロントエンド（React 18 + TypeScript 5、Vite 5 でビルド）**: 画面表示、検索・ソートなどのロジックを担当。
- **バックエンド（Rust / Tauri Core）**: `namecard.md` の読み込み・パース、名刺画像ファイルの読み込みを担当し、`invoke` 経由でフロントエンドに JSON / Base64 データを返す。

データ量が数百件規模であるため、検索・ソート・25件制限などのロジックはすべてフロントエンド側でメモリ上の配列に対して行う（バックエンドに検索用のAPIは作らない）。

```
[起動]
  React App ──invoke('read_namecards')──> Rust: namecard.md を読み込みパース
            <──────── NamecardEntry[] ────────
  （名刺ビュー表示時）
  React App ──invoke('read_image', {path})──> Rust: 画像ファイルをBase64で読み込み
            <──────── data URL (base64) ──────
```

## 2. 画面設計

### 2.1 画面遷移

画面はSPA内の1コンポーネントで、状態（`screen: 'list' | 'detail'`）によって描画を切り替える（ルーティングライブラリは使用しない）。

```mermaid
stateDiagram-v2
    [*] --> 一覧画面: 起動
    一覧画面 --> 名刺ビュー: 行をクリック
    名刺ビュー --> 一覧画面: 戻るボタン
```

### 2.2 一覧画面（ListView）

- 画面上部に検索テキストフィールドを配置。
  - 入力中は確定しない。**Enterキー押下で検索条件を確定**し、一覧を再計算する。
  - 条件をクリアして再度Enterすると、未入力時の表示（新しい順25件）に戻る。
- 検索フィールドの隣（または近く）に **「再読み込み」ボタン** を配置し、押下で `namecard.md` を再取得する（`namecard-scan` による更新の反映用）。
- テーブルには主要項目のみを表示する: **氏名・会社名・部署・役職・登録日**（メールアドレス・電話番号・画像は一覧には出さず、名刺ビューで確認する）。
- 行をクリックすると、その名刺のデータを保持したまま名刺ビューに遷移する。
- 表示件数:
  - 検索条件が空の場合: 登録日の新しい順に並べ替え、**先頭25件のみ**表示。
  - 検索条件がある場合: 氏名・会社名・部署・役職・メールアドレス・電話番号のいずれかに、大文字小文字を区別しない**部分一致（OR条件）**で該当する行を、**件数制限なしで**、登録日の新しい順に表示。
- 該当0件の場合は「該当する名刺がありません」等のメッセージを表示する。
- `namecard.md` の読み込み・パースに失敗した場合は、一覧の代わりにエラーメッセージを表示する。

### 2.3 名刺ビュー（DetailView）

- 選択された1件の名刺について、namecard.md の全項目（氏名・会社名・部署・役職・メールアドレス・電話番号・登録日）をキー・バリューの表で表示する。
- 名刺画像を表として表示する。
  - `imagePath` を元にRustコマンドで画像を読み込み、Base64データとして表示する。
  - 画像ファイルが存在しない・読み込みに失敗した場合は、「画像なし」のプレースホルダー（アイコン＋テキスト）を表示する（エラーにはしない）。
- 画面上部に「一覧に戻る」ボタンを配置する。戻った際、検索条件と検索結果（スクロール位置含め厳密には不問）は維持する。

## 3. データ設計

### 3.1 namecard.md フォーマット

既存フォーマット（Markdownテーブル）をそのまま踏襲する。

```
# 名刺一覧

| 氏名 | 会社名 | 部署 | 役職 | メールアドレス | 電話番号 | 画像パス | 登録日 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 中野浩二 | ... | ... | ... | ... | ... | done/中野浩二_20260811.jpg | 2026-08-11 |
```

パース仕様:
- 1行目の見出し（`# 名刺一覧`）は無視する。
- ヘッダ行（列名）とセパレータ行（`| --- | ...`）はデータとして扱わずスキップする。
- データ行は先頭・末尾の `|` を除去し、`|` で分割、各セルを trim して列にマッピングする。
- 列順は固定: 氏名 / 会社名 / 部署 / 役職 / メールアドレス / 電話番号 / 画像パス / 登録日。
- 空行・パース不能な行は無視する（アプリを落とさない）。

### 3.2 型定義（フロントエンド）

```typescript
// src/types/namecard.ts
export interface NamecardEntry {
  name: string;           // 氏名
  company: string;        // 会社名
  department: string;     // 部署
  position: string;       // 役職
  email: string;          // メールアドレス
  phone: string;          // 電話番号
  imagePath: string;      // 画像パス（namecard.md 記載の相対パス）
  registeredDate: string; // 登録日 "YYYY-MM-DD"
}
```

Rust側も同構造の `struct NamecardEntry`（`serde::Serialize`）を定義し、`camelCase` で JSON化する。

### 3.3 データ配置とパス解決

- `namecard.md` ・ `done/`（画像）は、**実行ファイルと同じディレクトリ**に配置される固定パス運用とする。
- Rust側で `namecard.md` のパスは以下の優先順で解決する:
  - 開発時（`tauri dev`）: プロジェクトルート（カレントディレクトリ）
  - ビルド後: 実行ファイル（.exe）が存在するディレクトリ
- `imagePath` は namecard.md に記載された相対パス（例: `done/中野浩二_20260811.jpg`）を、上記の基準ディレクトリからの相対パスとして解決する。

## 4. Tauriコマンド（Rust側API）

| コマンド | 引数 | 戻り値 | 概要 |
| --- | --- | --- | --- |
| `read_namecards` | なし | `Result<Vec<NamecardEntry>, String>` | `namecard.md` を読み込みパースして全件返す |
| `read_image` | `path: String` | `Result<String, String>` | 画像ファイルを読み込み、`data:image/jpeg;base64,...` 形式の文字列を返す。ファイルが無い/読み込み失敗時は `Err` を返す |

画像はTauriのasset protocolやファイルシステムscope設定を使わず、Base64変換して返すシンプルな方式とする（配布・権限設定の複雑さを避けるため）。件数規模が数百件・詳細画面で1枚ずつ読み込むだけなので性能上の問題はない想定。

## 5. コンポーネント構成（フロントエンド）

```
src/
├── main.tsx
├── App.tsx                 # 画面状態(screen/selectedEntry/entries)を保持し画面を出し分け
├── types/
│   └── namecard.ts
├── lib/
│   └── tauriApi.ts         # invoke('read_namecards') / invoke('read_image') のラッパー
├── components/
│   ├── ListView.tsx        # 検索フィールド＋再読み込みボタン＋NamecardTable
│   ├── SearchField.tsx     # Enter確定の検索入力
│   ├── NamecardTable.tsx   # 一覧テーブル（主要項目・行クリックでonSelect）
│   └── DetailView.tsx      # 名刺ビュー（全項目テーブル＋画像＋戻るボタン）
└── lib/
    └── filterEntries.ts    # 検索・ソート・25件制限のロジック（純粋関数、テスト対象）
```

`App.tsx` が持つ状態:
- `entries: NamecardEntry[]`（読み込んだ全件）
- `loadState: 'loading' | 'loaded' | 'error'`
- `screen: 'list' | 'detail'`
- `selectedEntry: NamecardEntry | null`
- `searchQuery: string`（Enterで確定された検索条件）

### 5.1 検索・ソートロジック（`filterEntries.ts`）

```typescript
export function filterEntries(entries: NamecardEntry[], query: string): NamecardEntry[] {
  const sorted = [...entries].sort((a, b) => b.registeredDate.localeCompare(a.registeredDate));
  if (query.trim() === '') {
    return sorted.slice(0, 25);
  }
  const q = query.trim().toLowerCase();
  return sorted.filter((e) =>
    [e.name, e.company, e.department, e.position, e.email, e.phone]
      .some((field) => field.toLowerCase().includes(q))
  );
}
```

## 6. エラーハンドリング方針

| ケース | 挙動 |
| --- | --- |
| `namecard.md` が存在しない | 一覧画面にエラーメッセージ表示（「namecard.md が見つかりません」） |
| `namecard.md` のパースに一部失敗 | パースできた行のみ表示し、アプリは継続動作 |
| 検索結果0件 | 「該当する名刺がありません」を表示 |
| 名刺ビューで画像ファイルが存在しない | 「画像なし」プレースホルダーを表示 |
| 再読み込みボタン押下時に読み込み失敗 | エラーをトースト等で通知し、直前のデータ表示を維持 |

## 7. ディレクトリ構成（プロジェクト全体）

```
namecard-view/
├── src/                      # Reactフロントエンド（上記5章）
├── src-tauri/
│   ├── src/
│   │   ├── main.rs
│   │   └── commands.rs       # read_namecards / read_image
│   ├── Cargo.toml
│   └── tauri.conf.json
├── namecard.md                # 既存データ
├── done/ new/                  # 既存の名刺画像
├── docs/
│   ├── requirement.md
│   └── spec.md
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 8. 前提・今後の課題

- 全角・半角の正規化（例: `080` と `０８０`）は行わない。必要になった場合は別途対応を検討する。
- 検索条件の複数キーワード（AND検索、スペース区切り等）には対応しない。1つの文字列としてそのまま部分一致させる。
- 名刺件数が数千件規模に増えた場合、全件フロントエンドメモリ保持・毎回全走査というシンプルな実装では性能劣化の可能性がある（非機能要件の想定規模：〜数百件の範囲内では問題ない）。
