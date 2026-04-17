import type { FinancialRecord } from "./types";

const KEY = "equiparse-records";

export function load(): FinancialRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const s = localStorage.getItem(KEY);
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

export function save(records: FinancialRecord[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(records));
}
