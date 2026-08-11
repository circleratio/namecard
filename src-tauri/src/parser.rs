use crate::models::NamecardEntry;

/// namecard.md の Markdown テーブルをパースする。
/// 見出し行・ヘッダ行・セパレータ行はスキップし、列数が合わない行は無視する。
pub fn parse_namecard_md(content: &str) -> Vec<NamecardEntry> {
    let table_rows: Vec<&str> = content
        .lines()
        .map(|line| line.trim())
        .filter(|line| line.starts_with('|'))
        .collect();

    table_rows
        .into_iter()
        .skip(2) // ヘッダ行 + セパレータ行
        .filter_map(parse_row)
        .collect()
}

fn parse_row(line: &str) -> Option<NamecardEntry> {
    let trimmed = line.trim_start_matches('|').trim_end_matches('|');
    let cells: Vec<&str> = trimmed.split('|').map(|c| c.trim()).collect();

    if cells.len() != 8 {
        return None;
    }

    Some(NamecardEntry {
        name: cells[0].to_string(),
        company: cells[1].to_string(),
        department: cells[2].to_string(),
        position: cells[3].to_string(),
        email: cells[4].to_string(),
        phone: cells[5].to_string(),
        image_path: cells[6].to_string(),
        registered_date: cells[7].to_string(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAMPLE: &str = "\
# 名刺一覧

| 氏名 | 会社名 | 部署 | 役職 | メールアドレス | 電話番号 | 画像パス | 登録日 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 中野浩二 | NEDO | 半導体部 | 部長 | a@example.com | 000-0000 | done/a.jpg | 2026-08-11 |
| 内堀大輔 | NEDO | 情報部 | 主査 | b@example.com | 111-1111 | done/b.jpg | 2026-08-10 |
";

    #[test]
    fn parses_valid_rows() {
        let entries = parse_namecard_md(SAMPLE);
        assert_eq!(entries.len(), 2);
        assert_eq!(entries[0].name, "中野浩二");
        assert_eq!(entries[0].company, "NEDO");
        assert_eq!(entries[0].image_path, "done/a.jpg");
        assert_eq!(entries[0].registered_date, "2026-08-11");
        assert_eq!(entries[1].name, "内堀大輔");
    }

    #[test]
    fn skips_blank_lines_and_non_table_lines() {
        let content = "\
# 名刺一覧

| 氏名 | 会社名 | 部署 | 役職 | メールアドレス | 電話番号 | 画像パス | 登録日 |
| --- | --- | --- | --- | --- | --- | --- | --- |

| 中野浩二 | NEDO | 半導体部 | 部長 | a@example.com | 000-0000 | done/a.jpg | 2026-08-11 |

備考: これは表ではない行
";
        let entries = parse_namecard_md(content);
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].name, "中野浩二");
    }

    #[test]
    fn skips_rows_with_wrong_column_count() {
        let content = "\
# 名刺一覧

| 氏名 | 会社名 | 部署 | 役職 | メールアドレス | 電話番号 | 画像パス | 登録日 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 列が足りない行 | NEDO |
| 中野浩二 | NEDO | 半導体部 | 部長 | a@example.com | 000-0000 | done/a.jpg | 2026-08-11 |
";
        let entries = parse_namecard_md(content);
        assert_eq!(entries.len(), 1);
        assert_eq!(entries[0].name, "中野浩二");
    }

    #[test]
    fn empty_content_returns_empty_vec() {
        let entries = parse_namecard_md("");
        assert!(entries.is_empty());
    }
}
