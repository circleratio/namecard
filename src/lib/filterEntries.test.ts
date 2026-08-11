import { describe, expect, it } from "vitest";
import type { NamecardEntry } from "../types/namecard";
import { filterEntries } from "./filterEntries";

function makeEntry(overrides: Partial<NamecardEntry>): NamecardEntry {
  return {
    name: "山田太郎",
    company: "サンプル株式会社",
    department: "営業部",
    position: "課長",
    email: "yamada@example.com",
    phone: "090-0000-0000",
    imagePath: "done/yamada.jpg",
    registeredDate: "2026-01-01",
    ...overrides,
  };
}

function makeEntries(count: number): NamecardEntry[] {
  return Array.from({ length: count }, (_, i) =>
    makeEntry({
      name: `名刺${i}`,
      registeredDate: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
    }),
  );
}

describe("filterEntries", () => {
  it("未入力時は登録日の新しい順に並べ、先頭25件に絞る", () => {
    const entries = [
      makeEntry({ name: "古い", registeredDate: "2026-01-01" }),
      makeEntry({ name: "新しい", registeredDate: "2026-08-11" }),
      makeEntry({ name: "中間", registeredDate: "2026-05-05" }),
    ];

    const result = filterEntries(entries, "");

    expect(result.map((e) => e.name)).toEqual(["新しい", "中間", "古い"]);
  });

  it("未入力時は30件あっても先頭25件のみ返す", () => {
    const entries = makeEntries(30);

    const result = filterEntries(entries, "");

    expect(result).toHaveLength(25);
  });

  it("氏名・会社名・部署・役職・メール・電話のいずれかに部分一致すればヒットする", () => {
    const entries = [
      makeEntry({ name: "検索対象太郎" }),
      makeEntry({ name: "別人", company: "検索対象商事" }),
      makeEntry({ name: "無関係", company: "他社", email: "kensaku@example.com" }),
      makeEntry({ name: "マッチしない", company: "無関係商事", email: "noone@example.com" }),
    ];

    const result = filterEntries(entries, "検索対象");

    expect(result.map((e) => e.name)).toEqual(
      expect.arrayContaining(["検索対象太郎", "別人"]),
    );
    expect(result).toHaveLength(2);
  });

  it("大文字小文字を区別しない", () => {
    const entries = [makeEntry({ email: "Yamada@Example.com" })];

    const result = filterEntries(entries, "yamada@example.com");

    expect(result).toHaveLength(1);
  });

  it("検索結果は25件を超えても件数制限しない", () => {
    const entries = makeEntries(30).map((e) => ({ ...e, company: "共通商事" }));

    const result = filterEntries(entries, "共通商事");

    expect(result).toHaveLength(30);
  });

  it("該当0件の場合は空配列を返す", () => {
    const entries = [makeEntry({})];

    const result = filterEntries(entries, "該当しない文字列");

    expect(result).toEqual([]);
  });
});
