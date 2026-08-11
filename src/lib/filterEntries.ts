import type { NamecardEntry } from "../types/namecard";

const UNFILTERED_LIMIT = 25;

function sortByRegisteredDateDesc(entries: NamecardEntry[]): NamecardEntry[] {
  return [...entries].sort((a, b) =>
    b.registeredDate.localeCompare(a.registeredDate),
  );
}

function matchesQuery(entry: NamecardEntry, query: string): boolean {
  const fields = [
    entry.name,
    entry.company,
    entry.department,
    entry.position,
    entry.email,
    entry.phone,
  ];
  return fields.some((field) => field.toLowerCase().includes(query));
}

export function filterEntries(
  entries: NamecardEntry[],
  query: string,
): NamecardEntry[] {
  const sorted = sortByRegisteredDateDesc(entries);
  const trimmed = query.trim();

  if (trimmed === "") {
    return sorted.slice(0, UNFILTERED_LIMIT);
  }

  const lowerQuery = trimmed.toLowerCase();
  return sorted.filter((entry) => matchesQuery(entry, lowerQuery));
}
