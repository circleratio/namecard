import { useState, type KeyboardEvent } from "react";

interface SearchFieldProps {
  onSearch: (query: string) => void;
}

export function SearchField({ onSearch }: SearchFieldProps) {
  const [value, setValue] = useState("");

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) {
      return;
    }
    onSearch(value);
  }

  return (
    <input
      type="text"
      className="search-field"
      placeholder="絞り込み条件を入力してEnter"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
    />
  );
}
