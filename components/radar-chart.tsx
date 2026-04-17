"use client";

import { P, BENCHMARKS, METRICS, C_OK, C_WARN } from "@/lib/constants";
import { fmtVal } from "@/lib/utils";
import type { FinancialRecord } from "@/lib/types";

interface RadarChartProps {
  m: FinancialRecord;
  industry: string;
}

const AXES = [
  { k: "current_ratio",    label: "Liquidity",   max: 3,   inv: false },
  { k: "return_on_equity", label: "ROE",         max: 0.3, inv: false },
  { k: "net_profit_margin",label: "Margin",      max: 0.3, inv: false },
  { k: "debt_to_equity",   label: "Low Debt",    max: 3,   inv: true  },
  { k: "asset_turnover",   label: "Efficiency",  max: 2,   inv: false },
  { k: "operating_margin", label: "Op. Margin",  max: 0.3, inv: false },
];

export default function RadarChart({ m, industry }: RadarChartProps): JSX.Element {
  const bench = BENCHMARKS[industry] ?? {};
  const cx = 120, cy = 120, R = 90, n = AXES.length;
  const angle = (i: number): number => (Math.PI * 2 * i / n) - Math.PI / 2;
  const norm = (v: number | null | undefined, max: number, inv: boolean): number => {
    const val = v != null ? Math.min(Math.max(v, 0), max) / max : 0;
    return inv ? 1 - val : val;
  };
  const pt = (i: number, r: number): [number, number] => [cx + R * r * Math.cos(angle(i)), cy + R * r * Math.sin(angle(i))];

  const compPts  = AXES.map((a, i) => pt(i, norm(m[a.k] as number | null, a.max, a.inv)));
  const benchPts = AXES.map((a, i) => pt(i, norm(bench[a.k], a.max, a.inv)));

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 4px" }}>Radar Analysis</p>
      <p style={{ fontSize: 16, fontWeight: 600, color: P.text, margin: "0 0 8px" }}>Multi-Dimensional Comparison</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}>
        <svg width="240" height="240" viewBox="0 0 240 240">
          {[0.25, 0.5, 0.75, 1].map(r => (
            <polygon key={r} points={AXES.map((_, i) => pt(i, r).join(",")).join(" ")} fill="none" stroke={P.border} strokeWidth="0.8" />
          ))}
          {AXES.map((_, i) => <line key={i} x1={cx} y1={cy} x2={pt(i, 1)[0]} y2={pt(i, 1)[1]} stroke={P.border} strokeWidth="0.8" />)}
          <polygon points={benchPts.map(p => p.join(",")).join(" ")} fill={P.muted} fillOpacity="0.08" stroke={P.muted} strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon points={compPts.map(p => p.join(",")).join(" ")} fill={P.midGreen} fillOpacity="0.15" stroke={P.midGreen} strokeWidth="2" />
          {compPts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill={P.midGreen} />)}
          {AXES.map((a, i) => {
            const lp = pt(i, 1.2);
            return <text key={i} x={lp[0]} y={lp[1]} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill={P.muted}>{a.label}</text>;
          })}
        </svg>
        <div style={{ flex: 1, minWidth: 120 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <div style={{ width: 16, height: 2, background: P.midGreen, borderRadius: 1 }} />
            <span style={{ fontSize: 12, color: P.text }}>{m.company_name as string || "Company"}</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 16, height: 2, background: P.muted, borderRadius: 1 }} />
            <span style={{ fontSize: 12, color: P.muted }}>Industry ({industry})</span>
          </div>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 4 }}>
            {AXES.map(a => {
              const v = m[a.k] as number | null | undefined;
              const b = bench[a.k];
              const better = v != null && b != null && (a.inv ? v < b : v > b);
              return (
                <div key={a.k} style={{ fontSize: 11, color: P.muted, display: "flex", justifyContent: "space-between" }}>
                  <span>{a.label}</span>
                  <span style={{ color: v == null ? P.dim : better ? C_OK : C_WARN, fontWeight: 600 }}>
                    {fmtVal(v, METRICS[a.k]?.unit ?? "x")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
