"use client";

import { useState } from "react";
import { P } from "@/lib/constants";
import type { FinancialRecord } from "@/lib/types";

interface AIInsightProps {
  record: FinancialRecord;
  industry: string;
}

export default function AIInsight({ record, industry }: AIInsightProps): JSX.Element {
  const [text, setText]       = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);

  async function generate(): Promise<void> {
    setLoading(true); setText(""); setDone(false);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ record, industry }),
      });
      const data = await res.json() as { text?: string; error?: string };
      setText(data.text ?? "Unable to generate analysis.");
    } catch {
      setText("Unable to generate analysis.");
    }
    setLoading(false); setDone(true);
  }

  return (
    <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <p style={{ fontSize: 11, color: P.midGreen, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>AI Analyst Report</p>
          <p style={{ fontSize: 16, fontWeight: 600, color: P.text, margin: "4px 0 0" }}>Claude-Powered Assessment</p>
        </div>
        {!done && (
          <button onClick={generate} disabled={loading}
            style={{ background: loading ? "transparent" : P.midGreen, border: `1px solid ${loading ? P.border : P.midGreen}`, borderRadius: 8, color: "#ffffff", padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: loading ? "wait" : "pointer", fontFamily: "inherit" }}>
            {loading ? "Analyzing…" : "Generate Report ↗"}
          </button>
        )}
      </div>
      {loading && (
        <div style={{ display: "flex", gap: 4, padding: "20px 0", alignItems: "center" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: P.midGreen, animation: `pulse 1s ${i * 0.2}s infinite` }} />
          ))}
          <span style={{ color: P.muted, fontSize: 13, marginLeft: 8 }}>Claude is reading the financials…</span>
        </div>
      )}
      {text && <p style={{ color: P.textSub, fontSize: 13, lineHeight: 1.8, margin: 0, whiteSpace: "pre-line" }}>{text}</p>}
      {!text && !loading && (
        <p style={{ color: P.muted, fontSize: 13, fontStyle: "italic" }}>
          Click &ldquo;Generate Report&rdquo; for a Claude-powered professional analysis of this company&apos;s financial position.
        </p>
      )}
    </div>
  );
}
