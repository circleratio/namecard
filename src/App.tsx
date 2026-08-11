import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { DetailView } from "./components/DetailView";
import { ListView } from "./components/ListView";
import { filterEntries } from "./lib/filterEntries";
import { readNamecards } from "./lib/tauriApi";
import type { NamecardEntry } from "./types/namecard";

type LoadState = "loading" | "loaded" | "error";
type Screen = "list" | "detail";

function App() {
  const [entries, setEntries] = useState<NamecardEntry[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>("list");
  const [selectedEntry, setSelectedEntry] = useState<NamecardEntry | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");

  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const result = await readNamecards();
      setEntries(result);
      setLoadState("loaded");
      setErrorMessage(null);
    } catch (error) {
      setLoadState("error");
      setErrorMessage(
        typeof error === "string" ? error : "namecard.md の読み込みに失敗しました",
      );
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleSelect(entry: NamecardEntry) {
    setSelectedEntry(entry);
    setScreen("detail");
  }

  function handleBack() {
    setScreen("list");
  }

  const visibleEntries = filterEntries(entries, searchQuery);

  return (
    <main className="app">
      {screen === "list" && (
        <ListView
          loadState={loadState}
          errorMessage={errorMessage}
          entries={visibleEntries}
          onSearch={setSearchQuery}
          onSelect={handleSelect}
          onReload={load}
        />
      )}
      {screen === "detail" && selectedEntry && (
        <DetailView entry={selectedEntry} onBack={handleBack} />
      )}
    </main>
  );
}

export default App;
