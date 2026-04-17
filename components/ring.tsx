"use client";

import { P, C_OK } from "@/lib/constants";

interface RingProps {
  val: number;
  max?: number;
  color?: string;
  size?: number;
  stroke?: number;
}

export default function Ring({ val, max = 100, color = C_OK, size = 44, stroke = 5 }: RingProps): JSX.Element {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const filled = circ * (val / max);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={P.border} strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
    </svg>
  );
}
