"use client";

import { useState } from "react";
import { P, C_OK, C_MID, C_WARN } from "@/lib/constants";
import { load, save } from "@/lib/storage";
import type { FinancialRecord, ScoreResult } from "@/lib/types";
import ListView    from "@/components/list-view";
import FormView    from "@/components/form-view";
import DetailView  from "@/components/detail-view";
import CompareView from "@/components/compare-view";

type View = "list" | "new" | "detail" | "edit" | "compare";

export default function App(): JSX.Element {
  const [records,    setRecords]    = useState<FinancialRecord[]>(() => load());
  const [view,       setView]       = useState<View>("list");
  const [active,     setActive]     = useState<FinancialRecord | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  function persist(r: FinancialRecord[]): void {
    setRecords(r);
    save(r);
  }

  function handleSave(computed: FinancialRecord, scoreData: ScoreResult): void {
    const full: FinancialRecord = {
      ...computed,
      _score:    scoreData.score,
      _status:   scoreData.status,
      _grade:    scoreData.grade,
      _warnings: scoreData.warnings,
      _strengths:scoreData.strengths,
    };
    const existing = records.find(r => r.id === full.id);
    const next = existing ? records.map(r => r.id === full.id ? full : r) : [full, ...records];
    persist(next);
    setActive(full);
    setView("detail");
  }

  function handleDelete(id: string): void {
    persist(records.filter(r => r.id !== id));
    setConfirmDel(null);
    setView("list");
    setActive(null);
  }

  return (
    <div style={{ minHeight: "100vh", background: P.bg, color: P.text, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      {/* Nav */}
      <div style={{ background: P.navBg, borderBottom: `2px solid ${P.navBorder}`, padding: "0 24px", display: "flex", alignItems: "center", gap: 12, height: 56, position: "sticky", top: 0, zIndex: 10 }}>
        <div onClick={() => setView("list")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <rect x="2"  y="26" width="5" height="10" rx="1" fill="rgba(255,255,255,0.3)" />
            <rect x="9"  y="20" width="5" height="16" rx="1" fill="rgba(255,255,255,0.5)" />
            <rect x="16" y="13" width="5" height="23" rx="1" fill="rgba(255,255,255,0.7)" />
            <rect x="23" y="7"  width="5" height="29" rx="1" fill="rgba(255,255,255,0.9)" />
            <polyline points="4,27 11,21 18,14 25,8" stroke="#86efac" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="29" cy="29" r="7.5" stroke="white" strokeWidth="2.2" fill="none" />
            <line x1="34.5" y1="34.5" x2="38.5" y2="38.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <polyline points="25,31 27.5,28.5 30,30 33,26" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <div>
            <span style={{ fontWeight: 800, fontSize: 16, color: "#ffffff", letterSpacing: "0.02em" }}>equiparse</span>
            <span style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", marginLeft: 8, letterSpacing: "0.12em" }}>PRO</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ background: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.85)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 999, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>
            {records.length} records
          </span>
          {view !== "new" && (
            <button onClick={() => { setActive(null); setView("new"); }}
              style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 8, color: "#ffffff", padding: "6px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
              ＋ New
            </button>
          )}
        </div>
      </div>

      {/* Main content */}
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "28px 20px" }}>
        {view === "list" && (
          <ListView
            records={records}
            onNew={() => { setActive(null); setView("new"); }}
            onView={r => { setActive(r); setView("detail"); }}
            onDelete={id => setConfirmDel(id)}
            onCompare={ids => { setCompareIds(ids); setView("compare"); }}
          />
        )}
        {view === "new" && (
          <FormView onSave={handleSave} onCancel={() => setView("list")} />
        )}
        {view === "detail" && active && (
          <DetailView
            record={active}
            onEdit={() => setView("edit")}
            onDelete={() => setConfirmDel(active.id)}
            onBack={() => setView("list")}
          />
        )}
        {view === "edit" && active && (
          <FormView initial={active} onSave={handleSave} onCancel={() => setView("detail")} />
        )}
        {view === "compare" && (
          <CompareView records={records} ids={compareIds} onBack={() => setView("list")} />
        )}
      </div>

      {/* Delete confirmation modal */}
      {confirmDel && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
          <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 28, maxWidth: 340, width: "90%", boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}>
            <p style={{ fontWeight: 700, fontSize: 16, color: P.text, marginBottom: 8 }}>Delete this analysis?</p>
            <p style={{ color: P.muted, fontSize: 13, marginBottom: 22 }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setConfirmDel(null)} style={{ background: P.card2, border: `1px solid ${P.border}`, borderRadius: 8, color: P.muted, padding: "8px 16px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Cancel</button>
              <button onClick={() => handleDelete(confirmDel)} style={{ background: P.warnBg, border: `1px solid ${P.warnBorder}`, borderRadius: 8, color: P.warnText, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
