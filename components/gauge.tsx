"use client";

import { P, C_OK, C_MID, C_WARN } from "@/lib/constants";

interface GaugeProps {
  pct: number;
  grade: string;
}

export default function Gauge({ pct, grade }: GaugeProps): JSX.Element {
  const r = 54, cx = 64, cy = 64, stroke = 10;
  const circ = Math.PI * r;
  const filled = circ * (pct / 100);
  const color = pct >= 70 ? C_OK : pct >= 45 ? C_MID : C_WARN;
  return (
    <svg width="128" height="72" viewBox="0 0 128 72">
      <path
        d={`M ${cx - r},${cy} A ${r},${r} 0 0,1 ${cx + r},${cy}`}
        fill="none" stroke={P.border} strokeWidth={stroke} strokeLinecap="round"
      />
      <path
        d={`M ${cx - r},${cy} A ${r},${r} 0 0,1 ${cx + r},${cy}`}
        fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={`${filled} ${circ}`}
        style={{ transition: "stroke-dasharray 1s ease" }}
      />
      <text x={cx} y={cy - 8} textAnchor="middle" fill={color} fontSize="20" fontWeight="700">{grade}</text>
      <text x={cx} y={cy + 6} textAnchor="middle" fill={P.muted} fontSize="11">{pct}%</text>
    </svg>
  );
}
