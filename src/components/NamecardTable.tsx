import type { NamecardEntry } from "../types/namecard";

interface NamecardTableProps {
  entries: NamecardEntry[];
  onSelect: (entry: NamecardEntry) => void;
}

export function NamecardTable({ entries, onSelect }: NamecardTableProps) {
  if (entries.length === 0) {
    return <p className="empty-message">該当する名刺がありません</p>;
  }

  return (
    <table className="namecard-table">
      <thead>
        <tr>
          <th>氏名</th>
          <th>会社名</th>
          <th>部署</th>
          <th>役職</th>
          <th>登録日</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.imagePath} onClick={() => onSelect(entry)}>
            <td>{entry.name}</td>
            <td>{entry.company}</td>
            <td>{entry.department}</td>
            <td>{entry.position}</td>
            <td>{entry.registeredDate}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
