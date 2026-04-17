"use client";

import { useState } from "react";
import { P, C_OK, C_MID, C_WARN } from "@/lib/constants";
import type { FinancialRecord } from "@/lib/types";
import Ring from "./ring";

interface ListViewProps {
  records: FinancialRecord[];
  onNew: () => void;
  onView: (r: FinancialRecord) => void;
  onDelete: (id: string) => void;
  onCompare: (ids: string[]) => void;
}

export default function ListView({ records, onNew, onView, onDelete, onCompare }: ListViewProps): JSX.Element {
  const [sel, setSel] = useState<string[]>([]);

  const toggle = (id: string): void =>
    setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id].slice(-2));

  const sorted = [...records].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: P.text, margin: 0 }}>Analysis Dashboard</h2>
          <p style={{ color: P.muted, fontSize: 13, marginTop: 4 }}>{records.length} compan{records.length !== 1 ? "ies" : "y"} analyzed</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {sel.length === 2 && (
            <button onClick={() => onCompare(sel)}
              style={{ background: P.card, border: `1px solid ${P.borderStrong}`, borderRadius: 8, color: P.textSub, padding: "8px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
              ⚡ Compare Selected
            </button>
          )}
          <button onClick={onNew}
            style={{ background: P.midGreen, border: "none", borderRadius: 8, color: "#ffffff", padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            ＋ New Analysis
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 16, padding: "56px 24px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
          <p style={{ fontSize: 18, fontWeight: 700, color: P.text, margin: "0 0 8px" }}>No analyses yet</p>
          <p style={{ color: P.muted, fontSize: 14, marginBottom: 24 }}>Upload a 10-K filing or enter data manually to get started</p>
          <button onClick={onNew}
            style={{ background: P.midGreen, border: "none", borderRadius: 10, color: "#ffffff", padding: "12px 24px", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            ＋ Upload First 10-K
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {sel.length > 0 && <p style={{ color: P.muted, fontSize: 12, margin: "0 0 4px" }}>Select 2 companies to compare ↗</p>}
          {sorted.map(r => {
            const st    = r._status ?? "Unknown";
            const sc    = r._score  ?? 0;
            const gr    = r._grade  ?? "—";
            const color = st === "Healthy" ? C_OK : st === "Moderate" ? C_MID : C_WARN;
            const isSel = sel.includes(r.id);

            return (
              <div key={r.id} onClick={() => onView(r)}
                style={{ background: isSel ? P.accentLight : P.card, border: `1px solid ${isSel ? P.midGreen : P.border}`, borderRadius: 12, padding: "16px 20px", cursor: "pointer", transition: "all 0.15s", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  <input type="checkbox" checked={isSel}
                    onChange={e => { e.stopPropagation(); toggle(r.id); }}
                    onClick={e => e.stopPropagation()}
                    style={{ width: 16, height: 16, accentColor: P.midGreen }} />
                  <Ring val={sc} color={color} size={40} stroke={4} />
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <p style={{ fontWeight: 700, fontSize: 15, color: P.text, margin: 0 }}>{r.company_name}</p>
                      {r.ticker && <span style={{ fontSize: 10, color: P.midGreen, background: P.accentLight, padding: "2px 6px", borderRadius: 4, border: `1px solid ${P.okBorder}`, fontWeight: 600 }}>{r.ticker as string}</span>}
                      {r.fiscal_year && <span style={{ fontSize: 10, color: P.muted }}>FY{r.fiscal_year as string}</span>}
                    </div>
                    <div style={{ display: "flex", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, color: P.muted }}>{r.industry}</span>
                      <span style={{ fontSize: 11, color: P.muted }}>Score: {sc}/100</span>
                      <span style={{ fontSize: 11, color: P.muted }}>Grade: {gr}</span>
                      <span style={{ fontSize: 11, color: P.muted }}>{new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ background: color === C_OK ? P.okBg : color === C_MID ? P.midBg : P.warnBg, color, border: `1px solid ${color === C_OK ? P.okBorder : color === C_MID ? P.midBorder : P.warnBorder}`, borderRadius: 999, padding: "4px 12px", fontSize: 12, fontWeight: 700 }}>{st}</span>
                    <span style={{ fontSize: 24, fontWeight: 800, color, minWidth: 32, textAlign: "center" }}>{gr}</span>
                    <button onClick={e => { e.stopPropagation(); onDelete(r.id); }}
                      style={{ background: P.warnBg, border: `1px solid ${P.warnBorder}`, borderRadius: 6, color: P.warnText, padding: "4px 8px", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
