"use client";

import { P, C_OK, C_MID, C_WARN } from "@/lib/constants";
import type { FinancialRecord } from "@/lib/types";

interface ZScoreProps {
  m: FinancialRecord;
}

export default function ZScore({ m }: ZScoreProps): JSX.Element | null {
  if (!m.total_assets || !m.revenue) return null;

  const ta   = m.total_assets   as number;
  const wc   = ((m.current_assets   as number) ?? 0) - ((m.current_liabilities as number) ?? 0);
  const re   = (m.total_equity      as number) ?? 0;
  const ebit = (m.operating_income  as number) ?? 0;
  const liab = (m.total_liabilities as number) ?? 1;
  const rev  = m.revenue as number;

  const A = 1.2 * (wc / ta);
  const B = 1.4 * (re / ta);
  const C = 3.3 * (ebit / ta);
  const D = 0.6 * (re / liab);
  const E = 1.0 * (rev / ta);
  const z = A + B + C + D + E;

  const zone  = z > 2.99 ? "Safe" : z > 1.81 ? "Grey" : "Distress";
  const color = zone === "Safe" ? C_OK : zone === "Grey" ? C_MID : C_WARN;

  const components = [
    { label: "Working Capital / TA",  coef: "1.2×", val: A },
    { label: "Retained Earnings / TA",coef: "1.4×", val: B },
    { label: "EBIT / TA",             coef: "3.3×", val: C },
    { label: "Equity / Liabilities",  coef: "0.6×", val: D },
    { label: "Revenue / TA",          coef: "1.0×", val: E },
  ];

  const zones = [
    { label: "Safe >2.99",     c: C_OK,  bg: P.okBg,   bd: P.okBorder  },
    { label: "Grey 1.81–2.99", c: C_MID, bg: P.midBg,  bd: P.midBorder },
    { label: "Distress <1.81", c: C_WARN,bg: P.warnBg, bd: P.warnBorder},
  ];

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 4px" }}>Bankruptcy Predictor</p>
      <p style={{ fontSize: 16, fontWeight: 600, color: P.text, margin: "0 0 16px" }}>Altman Z-Score</p>
      <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 48, fontWeight: 800, color, margin: 0, lineHeight: 1 }}>{z.toFixed(2)}</p>
          <p style={{ fontSize: 13, fontWeight: 600, color, margin: "4px 0 0" }}>{zone} Zone</p>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            {zones.map(b => (
              <div key={b.label} style={{ flex: 1, background: b.bg, border: `1px solid ${b.bd}`, borderRadius: 6, padding: "6px 8px", textAlign: "center" }}>
                <p style={{ fontSize: 10, color: b.c, fontWeight: 600, margin: 0 }}>{b.label}</p>
              </div>
            ))}
          </div>
          <div style={{ background: P.border, borderRadius: 4, height: 8, position: "relative" }}>
            <div style={{ position: "absolute", left: `${Math.min(Math.max((z / 5) * 100, 0), 100)}%`, top: -4, width: 4, height: 16, background: color, borderRadius: 2, transform: "translateX(-50%)" }} />
            <div style={{ position: "absolute", left: `${(1.81 / 5) * 100}%`, top: 0, width: 1, height: 8, background: C_MID }} />
            <div style={{ position: "absolute", left: `${(2.99 / 5) * 100}%`, top: 0, width: 1, height: 8, background: C_OK }} />
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        {components.map(c => (
          <div key={c.label} style={{ background: P.card2, border: `1px solid ${P.border}`, borderRadius: 8, padding: "8px 12px", display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: P.muted }}>{c.coef} {c.label}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: P.textSub }}>{c.val.toFixed(3)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
