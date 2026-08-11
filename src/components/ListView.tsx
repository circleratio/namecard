import type { NamecardEntry } from "../types/namecard";
import { NamecardTable } from "./NamecardTable";
import { SearchField } from "./SearchField";

interface ListViewProps {
  loadState: "loading" | "loaded" | "error";
  errorMessage: string | null;
  entries: NamecardEntry[];
  onSearch: (query: string) => void;
  onSelect: (entry: NamecardEntry) => void;
  onReload: () => void;
}

export function ListView({
  loadState,
  errorMessage,
  entries,
  onSearch,
  onSelect,
  onReload,
}: ListViewProps) {
  return (
    <div className="list-view">
      <div className="toolbar">
        <SearchField onSearch={onSearch} />
        <button type="button" onClick={onReload}>
          再読み込み
        </button>
      </div>

      {loadState === "loading" && <p>読み込み中...</p>}
      {loadState === "error" && (
        <p className="error-message">{errorMessage}</p>
      )}
      {loadState === "loaded" && (
        <NamecardTable entries={entries} onSelect={onSelect} />
      )}
    </div>
  );
}
