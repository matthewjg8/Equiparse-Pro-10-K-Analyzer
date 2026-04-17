"use client";

import { P, C_OK, C_WARN } from "@/lib/constants";
import { fmtVal, statusColor, statusBg } from "@/lib/utils";
import type { MetricDef } from "@/lib/types";
import Spark from "./spark";

interface MetricCardProps {
  k: string;
  val: number | null | undefined;
  def: MetricDef;
  bench?: number | null;
  compact: boolean;
}

export default function MetricCard({ k, val, def, bench, compact }: MetricCardProps): JSX.Element {
  const color = statusColor(val, def);
  const st    = statusBg(val, def);
  const ok    = val == null ? null : def.hib ? val >= def.green  : val <= def.green;
  const mid   = val == null ? null : def.hib ? val >= def.yellow : val <= def.yellow;
  const vsBench = bench != null && val != null ? val - bench : null;

  if (compact) {
    return (
      <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 10, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
        <div>
          <p style={{ fontSize: 10, color: P.muted, margin: 0, textTransform: "uppercase", letterSpacing: "0.07em" }}>{def.label}</p>
          <p style={{ fontSize: 18, fontWeight: 700, color, margin: "2px 0 0" }}>{fmtVal(val, def.unit)}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <Spark val={val} def={def} />
          {vsBench != null && (
            <p style={{ fontSize: 9, color: vsBench >= 0 ? C_OK : C_WARN, margin: 0 }}>
              {vsBench >= 0 ? "+" : ""}{fmtVal(vsBench, def.unit)} vs industry
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderLeft: `3px solid ${color}`, borderRadius: 10, padding: "14px 16px", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <p style={{ fontSize: 10, color: P.muted, margin: 0, textTransform: "uppercase", letterSpacing: "0.07em" }}>{def.cat}</p>
          <p style={{ fontSize: 13, fontWeight: 600, color: P.text, margin: "2px 0 0" }}>{def.label}</p>
        </div>
        <span style={{ background: st.bg, border: `1px solid ${st.border}`, color: st.text, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 }}>
          {val == null ? "N/A" : ok ? "Healthy" : mid ? "Moderate" : "Warning"}
        </span>
      </div>
      <p style={{ fontSize: 28, fontWeight: 800, color, margin: "4px 0" }}>{fmtVal(val, def.unit)}</p>
      <p style={{ fontSize: 11, color: P.muted, margin: 0 }}>{def.desc}</p>
      {vsBench != null && (
        <div style={{ marginTop: 8, paddingTop: 8, borderTop: `1px solid ${P.border}`, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: P.muted }}>Industry avg: {fmtVal(bench, def.unit)}</span>
          <span style={{ fontSize: 11, color: vsBench >= 0 ? C_OK : C_WARN, fontWeight: 600 }}>
            {vsBench >= 0 ? "+" : ""}{fmtVal(vsBench, def.unit)}
          </span>
        </div>
      )}
    </div>
  );
}
