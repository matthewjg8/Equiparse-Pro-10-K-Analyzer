"use client";

import { P } from "@/lib/constants";
import { statusColor } from "@/lib/utils";
import type { MetricDef } from "@/lib/types";

interface SparkProps {
  val: number | null | undefined;
  def: MetricDef;
}

export default function Spark({ val, def }: SparkProps): JSX.Element {
  const pts = [
    0.2, 0.45, 0.3, 0.6, 0.5, 0.75,
    val != null ? (def.hib ? Math.min(val / (def.green || 1), 1.2) : Math.max(1.2 - val / (def.green || 1), 0)) : 0.5,
  ];
  const W = 60, H = 20;
  const color = statusColor(val, def);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
      <polyline
        points={pts.map((p, i) => `${(i / (pts.length - 1)) * W},${H - p * H}`).join(" ")}
        fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      />
      {val != null && (
        <circle cx={W} cy={H - pts[pts.length - 1] * H} r="2.5" fill={color} />
      )}
    </svg>
  );
}
