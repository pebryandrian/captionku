import { LIMITS } from "@/lib/constants";
import type { HistoryEntry } from "@/types";

const STORAGE_KEY = "captionku:history:v1";

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === "string" &&
    typeof entry.createdAt === "number" &&
    Array.isArray(entry.variations) &&
    typeof entry.input === "object" &&
    entry.input !== null
  );
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryEntry).slice(0, LIMITS.historyMax);
  } catch {
    return [];
  }
}

function persist(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Kuota penuh / mode privat: abaikan, riwayat hanya fitur tambahan.
  }
}

export function addHistoryEntry(entry: HistoryEntry): HistoryEntry[] {
  // Foto tidak disimpan: base64 besar bisa memenuhi kuota localStorage.
  const lightweight: HistoryEntry = { ...entry, input: { ...entry.input, image: undefined } };
  const next = [lightweight, ...loadHistory()].slice(0, LIMITS.historyMax);
  persist(next);
  return next;
}

export function removeHistoryEntry(id: string): HistoryEntry[] {
  const next = loadHistory().filter((entry) => entry.id !== id);
  persist(next);
  return next;
}

export function clearHistory(): HistoryEntry[] {
  persist([]);
  return [];
}
