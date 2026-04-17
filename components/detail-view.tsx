"use client";

import { useState } from "react";
import { P, METRICS, CATS, BENCHMARKS, C_OK, C_MID, C_WARN, ALL_FIELDS } from "@/lib/constants";
import { fmtVal, exportCSV } from "@/lib/utils";
import type { FinancialRecord } from "@/lib/types";
import Gauge from "./gauge";
import MetricCard from "./metric-card";
import AIInsight from "./ai-insight";
import DuPont from "./du-pont";
import RadarChart from "./radar-chart";
import Waterfall from "./waterfall";
import ZScore from "./z-score";

interface DetailViewProps {
  record: FinancialRecord;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
}

type Tab = "overview" | "metrics" | "analysis" | "advanced" | "export";
const TABS: Tab[] = ["overview", "metrics", "analysis", "advanced", "export"];

const OVERVIEW_KEYS = ["current_ratio", "debt_to_equity", "return_on_equity", "net_profit_margin", "operating_margin", "return_on_assets"];

export default function DetailView({ record, onEdit, onDelete, onBack }: DetailViewProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const st    = record._status ?? "Unknown";
  const sc    = record._score  ?? 0;
  const gr    = record._grade  ?? "—";
  const color = st === "Healthy" ? C_OK : st === "Moderate" ? C_MID : C_WARN;
  const bench = BENCHMARKS[record.industry ?? "Technology"] ?? {};

  return (
    <div>
      {/* Header card */}
      <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, marginBottom: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={onBack} style={{ background: "transparent", border: "none", color: P.muted, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>← Back</button>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: P.text, margin: 0 }}>{record.company_name}</h2>
                {record.ticker && <span style={{ fontSize: 11, color: P.midGreen, background: P.accentLight, padding: "2px 8px", borderRadius: 4, fontWeight: 600, border: `1px solid ${P.okBorder}` }}>{record.ticker as string}</span>}
              </div>
              <p style={{ color: P.muted, fontSize: 13, margin: "2px 0 0" }}>{record.industry} · FY{record.fiscal_year as string}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onEdit}      style={{ background: P.card2, border: `1px solid ${P.border}`, borderRadius: 8, color: P.textSub, padding: "7px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>✏️ Edit</button>
            <button onClick={() => exportCSV(record)} style={{ background: P.card2, border: `1px solid ${P.border}`, borderRadius: 8, color: P.textSub, padding: "7px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>⬇️ Export CSV</button>
            <button onClick={onDelete}   style={{ background: P.warnBg, border: `1px solid ${P.warnBorder}`, borderRadius: 8, color: P.warnText, padding: "7px 14px", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>🗑 Delete</button>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
          <Gauge pct={sc} grade={gr} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{ background: color === C_OK ? P.okBg : color === C_MID ? P.midBg : P.warnBg, color, border: `1px solid ${color === C_OK ? P.okBorder : color === C_MID ? P.midBorder : P.warnBorder}`, borderRadius: 999, padding: "5px 14px", fontSize: 13, fontWeight: 700 }}>{st}</span>
              {(record._strengths ?? []).slice(0, 2).map(s => (
                <span key={s.key} style={{ background: P.okBg, color: C_OK, border: `1px solid ${P.okBorder}`, borderRadius: 999, padding: "5px 12px", fontSize: 11, fontWeight: 600 }}>✓ {s.label}</span>
              ))}
              {(record._warnings ?? []).slice(0, 2).map(w => (
                <span key={w.key} style={{ background: P.warnBg, color: C_WARN, border: `1px solid ${P.warnBorder}`, borderRadius: 999, padding: "5px 12px", fontSize: 11, fontWeight: 600 }}>⚠ {w.label}</span>
              ))}
            </div>
            <div style={{ marginTop: 10, background: P.border, borderRadius: 999, height: 8 }}>
              <div style={{ height: 8, borderRadius: 999, background: color, width: `${sc}%`, transition: "width 1s" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span style={{ fontSize: 10, color: P.dim }}>0</span>
              <span style={{ fontSize: 10, color: P.dim }}>Financial Health Score: {sc}/100</span>
              <span style={{ fontSize: 10, color: P.dim }}>100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: "flex", gap: 2, background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: 4, marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ flex: 1, background: activeTab === t ? P.midGreen : "transparent", border: "none", borderRadius: 8, color: activeTab === t ? "#ffffff" : P.muted, padding: "7px 4px", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", textTransform: "capitalize" }}>
            {t}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10 }}>
            {Object.entries(METRICS).filter(([k]) => OVERVIEW_KEYS.includes(k)).map(([k, def]) => (
              <MetricCard key={k} k={k} val={record[k] as number | null} def={def} bench={bench[k]} compact={false} />
            ))}
          </div>
          <RadarChart m={record} industry={record.industry ?? "Technology"} />
          <Waterfall m={record} />
        </div>
      )}

      {activeTab === "metrics" && (
        <div>
          {CATS.map(cat => {
            const catMetrics = Object.entries(METRICS).filter(([, d]) => d.cat === cat);
            return (
              <div key={cat} style={{ marginBottom: 20 }}>
                <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 10px" }}>{cat}</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 10 }}>
                  {catMetrics.map(([k, def]) => (
                    <MetricCard key={k} k={k} val={record[k] as number | null} def={def} bench={bench[k]} compact={true} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "analysis" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <AIInsight record={record} industry={record.industry ?? "Technology"} />
          <DuPont m={record} />
          {(record._warnings?.length ?? 0) > 0 && (
            <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
              <p style={{ fontSize: 11, color: C_WARN, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 14px" }}>Risk Flags</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {record._warnings!.map((w, i) => (
                  <div key={i} style={{ background: P.warnBg, border: `1px solid ${P.warnBorder}`, borderRadius: 10, padding: "12px 16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: 13, color: C_WARN, margin: 0 }}>⚠️ {w.label}</p>
                        <p style={{ fontSize: 11, color: P.muted, margin: "4px 0 0" }}>Current: {fmtVal(w.val, w.def.unit)} · Healthy threshold: {fmtVal(w.def.green, w.def.unit)}</p>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {[
                          { l: "🟢 Healthy",  v: "≥" + w.def.green,  bg: P.okBg,   bd: P.okBorder,   c: C_OK   },
                          { l: "🟡 Moderate", v: "~" + w.def.yellow, bg: P.midBg,  bd: P.midBorder,  c: C_MID  },
                          { l: "🔴 Warning",  v: "<" + w.def.yellow, bg: P.warnBg, bd: P.warnBorder, c: C_WARN },
                        ].map(t => (
                          <span key={t.l} style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 999, background: t.bg, color: t.c, border: `1px solid ${t.bd}` }}>{t.l}: {t.v}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "advanced" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <ZScore m={record} />
          <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 14px" }}>Raw Financial Data</p>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                {ALL_FIELDS.map(({ k, label }, i) => (
                  <tr key={k} style={{ background: i % 2 === 0 ? P.card2 : P.card }}>
                    <td style={{ padding: "9px 14px", fontSize: 12, color: P.muted }}>{label}</td>
                    <td style={{ padding: "9px 14px", fontSize: 12, fontWeight: 600, color: record[k] != null ? P.textSub : P.dim, textAlign: "right" }}>
                      {record[k] != null ? Number(record[k]).toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "export" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ color: P.muted, fontSize: 14, margin: 0 }}>Export your analysis in multiple formats.</p>
          {[
            { label: "Export All Metrics as CSV", desc: "All calculated ratios and raw financials", action: () => exportCSV(record), color: C_OK, bg: P.okBg, bd: P.okBorder },
            { label: "Copy JSON to Clipboard",    desc: "Full record as JSON for programmatic use",  action: () => navigator.clipboard.writeText(JSON.stringify(record, null, 2)), color: P.muted, bg: P.card2, bd: P.border },
          ].map(item => (
            <div key={item.label} style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14, color: P.text, margin: 0 }}>{item.label}</p>
                <p style={{ fontSize: 12, color: P.muted, margin: "3px 0 0" }}>{item.desc}</p>
              </div>
              <button onClick={item.action} style={{ background: item.bg, border: `1px solid ${item.bd}`, borderRadius: 8, color: item.color, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                Download ↗
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
