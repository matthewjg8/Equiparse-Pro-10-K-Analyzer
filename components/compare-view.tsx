"use client";

import { P, METRICS, C_OK } from "@/lib/constants";
import { fmtVal } from "@/lib/utils";
import type { FinancialRecord } from "@/lib/types";
import Gauge from "./gauge";

interface CompareViewProps {
  records: FinancialRecord[];
  ids: string[];
  onBack: () => void;
}

const COLOR_B = "#2a6a8a";

export default function CompareView({ records, ids, onBack }: CompareViewProps): JSX.Element {
  const [a, b] = ids.map(id => records.find(r => r.id === id)).filter((r): r is FinancialRecord => !!r);
  if (!a || !b) return <div style={{ color: P.muted }}>Select 2 records</div>;

  const metrics = Object.entries(METRICS);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <button onClick={onBack} style={{ background: "transparent", border: "none", color: P.muted, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>← Back</button>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: P.text, margin: 0 }}>Head-to-Head Comparison</h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        {([{ r: a, c: C_OK }, { r: b, c: COLOR_B }] as const).map(({ r, c }) => (
          <div key={r.id} style={{ background: P.card, border: `2px solid ${c}44`, borderRadius: 14, padding: 20, textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
            <Gauge pct={r._score ?? 0} grade={r._grade ?? "—"} />
            <p style={{ fontSize: 18, fontWeight: 700, color: P.text, margin: "8px 0 2px" }}>{r.company_name}</p>
            <p style={{ fontSize: 12, color: P.muted, margin: 0 }}>{r.industry} · FY{r.fiscal_year as string}</p>
          </div>
        ))}
      </div>

      <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${P.border}`, background: P.card2 }}>
              <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: P.muted, fontWeight: 600, textTransform: "uppercase" }}>Metric</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 13, color: C_OK,   fontWeight: 700 }}>{a.company_name}</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 13, color: COLOR_B, fontWeight: 700 }}>{b.company_name}</th>
              <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 11, color: P.muted, fontWeight: 600 }}>Winner</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map(([k, def], i) => {
              const va = a[k] as number | null;
              const vb = b[k] as number | null;
              if (va == null && vb == null) return null;
              const aWins = va != null && vb != null && (def.hib ? va > vb : va < vb);
              const bWins = va != null && vb != null && (def.hib ? vb > va : vb < va);
              return (
                <tr key={k} style={{ background: i % 2 === 0 ? P.card2 : P.card, borderBottom: `1px solid ${P.border}` }}>
                  <td style={{ padding: "10px 16px", fontSize: 12, color: P.muted }}>{def.label}</td>
                  <td style={{ padding: "10px 16px", textAlign: "center", fontSize: 13, fontWeight: 600, color: aWins ? C_OK : P.textSub }}>{fmtVal(va, def.unit)}</td>
                  <td style={{ padding: "10px 16px", textAlign: "center", fontSize: 13, fontWeight: 600, color: bWins ? COLOR_B : P.textSub }}>{fmtVal(vb, def.unit)}</td>
                  <td style={{ padding: "10px 16px", textAlign: "center", fontSize: 11, color: aWins ? C_OK : bWins ? COLOR_B : P.dim }}>
                    {aWins ? "✓ " + a.company_name.split(" ")[0] : bWins ? "✓ " + b.company_name.split(" ")[0] : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
