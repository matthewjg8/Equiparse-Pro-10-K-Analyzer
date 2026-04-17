import { P, C_OK, C_MID, C_WARN, METRICS } from "./constants";
import type { MetricDef, FinancialRecord } from "./types";

export function sd(a: number | null | undefined, b: number | null | undefined): number | null {
  return a == null || b == null || b === 0 ? null : a / b;
}

export function fmtVal(val: unknown, unit: string): string {
  if (val == null) return "—";
  const n = val as number;
  if (unit === "%") return `${(n * 100).toFixed(1)}%`;
  if (unit === "$") return `$${n.toFixed(2)}`;
  return n.toFixed(2) + "x";
}

export function statusColor(val: number | null | undefined, def: MetricDef): string {
  if (val == null) return P.dim;
  const ok  = def.hib ? val >= def.green  : val <= def.green;
  const mid = def.hib ? val >= def.yellow : val <= def.yellow;
  return ok ? C_OK : mid ? C_MID : C_WARN;
}

export function statusBg(val: number | null | undefined, def: MetricDef): { bg: string; border: string; text: string } {
  if (val == null) return { bg: "transparent", border: P.border, text: P.dim };
  const ok  = def.hib ? val >= def.green  : val <= def.green;
  const mid = def.hib ? val >= def.yellow : val <= def.yellow;
  return ok  ? { bg: P.okBg,   border: P.okBorder,   text: C_OK   }
       : mid ? { bg: P.midBg,  border: P.midBorder,  text: C_MID  }
             : { bg: P.warnBg, border: P.warnBorder, text: C_WARN };
}

export function exportCSV(rec: FinancialRecord): void {
  const rows: string[][] = [["Metric", "Value", "Category", "Unit"]];
  Object.entries(METRICS).forEach(([k, d]) => {
    if (rec[k] != null) rows.push([d.label, fmtVal(rec[k], d.unit), d.cat, d.unit]);
  });
  const csv = rows.map(r => r.join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `${rec.company_name || "analysis"}.csv`;
  a.click();
}
