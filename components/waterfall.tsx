"use client";

import { P, C_OK, C_WARN } from "@/lib/constants";
import type { FinancialRecord } from "@/lib/types";

interface WaterfallProps {
  m: FinancialRecord;
}

export default function Waterfall({ m }: WaterfallProps): JSX.Element | null {
  if (!m.revenue) return null;

  const rev  = m.revenue  as number;
  const cogs = (m.cogs    as number) ?? 0;
  const opIncome = (m.operating_income as number) ?? 0;
  const opex = m.operating_income != null ? rev - cogs - opIncome : 0;

  const items = [
    { label: "Revenue",      val: rev,       cumStart: 0,       color: "#2a7a8a" },
    { label: "COGS",         val: -cogs,     cumStart: rev,     color: C_WARN    },
    { label: "Op. Expenses", val: -opex,     cumStart: rev-cogs,color: "#8a6a10" },
    { label: "Op. Income",   val: opIncome,  cumStart: 0,       color: C_OK, total: true },
  ];

  const maxV = Math.max(...items.map(i => Math.abs(i.val) + Math.abs(i.cumStart)));
  const W = 300, H = 120, pad = 40, bw = (W - pad * 2) / items.length - 8;

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 4px" }}>Income Waterfall</p>
      <p style={{ fontSize: 16, fontWeight: 600, color: P.text, margin: "0 0 12px" }}>Revenue to Operating Income</p>
      <svg width="100%" viewBox={`0 0 ${W} ${H + 40}`}>
        {items.map((item, i) => {
          const x    = pad + i * (bw + 8);
          const barH = Math.abs(item.val) / maxV * (H - 10);
          const y    = item.total
            ? H - barH
            : H - (item.cumStart + Math.max(item.val, 0)) / maxV * (H - 10);
          return (
            <g key={i}>
              <rect x={x} y={y} width={bw} height={barH} fill={item.color} fillOpacity="0.8" rx="3" />
              <text x={x + bw / 2} y={H + 14} textAnchor="middle" fontSize="9" fill={P.muted}>{item.label}</text>
              <text x={x + bw / 2} y={y - 4} textAnchor="middle" fontSize="9" fill={item.color} fontWeight="700">
                {item.val >= 0 ? "" : "-"}${(Math.abs(item.val) / 1e9).toFixed(1)}B
              </text>
            </g>
          );
        })}
        <line x1={pad} y1={H} x2={W - pad} y2={H} stroke={P.border} strokeWidth="1" />
      </svg>
    </div>
  );
}
