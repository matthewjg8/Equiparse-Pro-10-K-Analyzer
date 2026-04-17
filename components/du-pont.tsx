"use client";

import { P, C_OK } from "@/lib/constants";
import type { FinancialRecord } from "@/lib/types";

interface DuPontProps {
  m: FinancialRecord;
}

function Box({ label, val, color = C_OK }: { label: string; val: number | null | undefined; color?: string }): JSX.Element {
  return (
    <div style={{ background: P.card2, border: `1px solid ${P.border}`, borderRadius: 10, padding: "12px 16px", textAlign: "center", minWidth: 100 }}>
      <p style={{ fontSize: 10, color: P.muted, margin: 0, textTransform: "uppercase" }}>{label}</p>
      <p style={{ fontSize: 20, fontWeight: 700, color, margin: "4px 0 0" }}>
        {val != null ? `${(val * 100).toFixed(1)}%` : "—"}
      </p>
    </div>
  );
}

export default function DuPont({ m }: DuPontProps): JSX.Element {
  const npm = m.net_profit_margin as number | null;
  const at  = m.asset_turnover    as number | null;
  const em  = m.equity_multiplier as number | null;
  const roe = m.return_on_equity  as number | null;
  const arr = <span style={{ color: P.dim, fontSize: 20, fontWeight: 700, padding: "0 8px" }}>×</span>;

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 4px" }}>DuPont Analysis</p>
      <p style={{ fontSize: 16, fontWeight: 600, color: P.text, margin: "0 0 16px" }}>ROE Decomposition</p>
      <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <Box label="Net Margin"      val={npm} color="#2a7a8a" />
        {arr}
        <Box label="Asset Turnover"  val={at}  color="#6a4a9a" />
        {arr}
        <Box label="Equity Multiplier" val={em != null ? em / 100 : null} color="#8a6a10" />
        <span style={{ color: P.dim, fontSize: 20, padding: "0 8px" }}>=</span>
        <Box label="ROE" val={roe} color={C_OK} />
      </div>
      <p style={{ fontSize: 12, color: P.muted, margin: "12px 0 0" }}>
        ROE = Net Profit Margin × Asset Turnover × Equity Multiplier (Financial Leverage)
      </p>
    </div>
  );
}
