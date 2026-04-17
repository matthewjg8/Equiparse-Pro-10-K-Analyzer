"use client";

import { useState, useCallback } from "react";
import { P, BENCHMARKS, ALL_FIELDS } from "@/lib/constants";
import { computeAll, score } from "@/lib/ratios";
import type { FinancialRecord, ScoreResult } from "@/lib/types";

interface FormProps {
  initial?: FinancialRecord;
  onSave: (computed: FinancialRecord, scoreData: ScoreResult) => void;
  onCancel: () => void;
}

type Step = "idle" | "reading" | "extracting" | "error";

export default function FormView({ initial, onSave, onCancel }: FormProps): JSX.Element {
  const [company,  setCompany]  = useState(initial?.company_name ?? "");
  const [industry, setIndustry] = useState(initial?.industry ?? "Technology");
  const [ticker,   setTicker]   = useState(initial?.ticker ?? "");
  const [year,     setYear]     = useState(initial?.fiscal_year ?? new Date().getFullYear().toString());
  const [file,     setFile]     = useState<File | null>(null);
  const [step,     setStep]     = useState<Step>("idle");
  const [error,    setError]    = useState("");
  const [drag,     setDrag]     = useState(false);
  const [tab,      setTab]      = useState<"upload" | "manual">("upload");
  const [raw,      setRaw]      = useState<FinancialRecord>(initial ?? { id: "", company_name: "", industry: "", created_at: "" });
  const editing = !!initial;

  const handleFile = (f: File | null): void => {
    if (!f) return;
    if (!f.name.endsWith(".pdf") && !f.name.endsWith(".csv")) { setError("PDF or CSV only."); return; }
    setFile(f); setError("");
  };

  const drop = useCallback((e: React.DragEvent): void => {
    e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0] ?? null);
  }, []);

  async function run(): Promise<void> {
    if (tab === "manual") {
      const result: FinancialRecord = {
        ...raw, company_name: company, industry, ticker, fiscal_year: year,
        id: initial?.id ?? crypto.randomUUID(),
        created_at: initial?.created_at ?? new Date().toISOString(),
      };
      const computed = computeAll(result);
      onSave(computed, score(computed, industry));
      return;
    }

    if (!file || !company) return;
    setError(""); setStep("reading");

    try {
      let metrics: Record<string, unknown>;

      if (file.name.endsWith(".csv")) {
        const text = await file.text();
        setStep("extracting");
        const res = await fetch("/api/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "csv", content: text }),
        });
        const data = await res.json() as { metrics?: Record<string, unknown>; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Parse failed");
        metrics = data.metrics ?? {};
      } else {
        const ab = await file.arrayBuffer();
        const bytes = new Uint8Array(ab);
        let bin = "";
        for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
        setStep("extracting");
        const res = await fetch("/api/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "pdf", content: btoa(bin) }),
        });
        const data = await res.json() as { metrics?: Record<string, unknown>; error?: string };
        if (!res.ok) throw new Error(data.error ?? "Parse failed");
        metrics = data.metrics ?? {};
      }

      const full: FinancialRecord = {
        ...metrics, company_name: company, industry, ticker, fiscal_year: year,
        id: initial?.id ?? crypto.randomUUID(),
        created_at: initial?.created_at ?? new Date().toISOString(),
      };
      const computed = computeAll(full);
      onSave(computed, score(computed, industry));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setStep("error");
    }
  }

  const busy = step === "reading" || step === "extracting";
  const inp: React.CSSProperties = {
    width: "100%", background: P.card, border: `1.5px solid ${P.border}`,
    borderRadius: 9, padding: "9px 12px", fontSize: 13, color: P.text,
    outline: "none", boxSizing: "border-box", fontFamily: "inherit",
  };

  const headerFields = [
    { v: company, fn: setCompany, ph: "Company Name", lbl: "COMPANY" },
    { v: ticker,  fn: setTicker,  ph: "e.g. AAPL",    lbl: "TICKER"  },
    { v: year,    fn: setYear,    ph: "2024",          lbl: "FISCAL YEAR" },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <button onClick={onCancel} style={{ background: "transparent", border: "none", color: P.muted, cursor: "pointer", fontSize: 13, fontFamily: "inherit", padding: 0 }}>← Back</button>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: P.text, margin: 0 }}>{editing ? "Edit Analysis" : "New Analysis"}</h2>
      </div>

      <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 14, padding: 24, display: "flex", flexDirection: "column", gap: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 12 }}>
          {headerFields.map((f, i) => (
            <div key={i}>
              <label style={{ fontSize: 10, color: P.muted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>{f.lbl}</label>
              <input value={f.v} onChange={e => f.fn(e.target.value)} placeholder={f.ph} style={inp} />
            </div>
          ))}
          <div>
            <label style={{ fontSize: 10, color: P.muted, display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>INDUSTRY</label>
            <select value={industry} onChange={e => setIndustry(e.target.value)} style={{ ...inp, cursor: "pointer" }}>
              {Object.keys(BENCHMARKS).map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", gap: 2, background: P.card2, border: `1px solid ${P.border}`, borderRadius: 10, padding: 3, width: "fit-content" }}>
          {(["upload", "manual"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ background: tab === t ? P.midGreen : "transparent", border: "none", borderRadius: 8, color: tab === t ? "#ffffff" : P.muted, padding: "6px 18px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s" }}>
              {t === "upload" ? "📄 Upload Document" : "✏️ Manual Entry"}
            </button>
          ))}
        </div>

        {tab === "upload" && (
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={drop}
            onClick={() => document.getElementById("file-input")?.click()}
            style={{ border: `2px dashed ${drag || file ? P.midGreen : P.borderStrong}`, borderRadius: 12, padding: "32px 20px", textAlign: "center", cursor: "pointer", background: file ? P.accentLight : "transparent", transition: "all 0.2s" }}>
            <input id="file-input" type="file" accept=".pdf,.csv" style={{ display: "none" }} onChange={e => handleFile(e.target.files?.[0] ?? null)} />
            {file ? (
              <>
                <p style={{ color: P.midGreen, fontWeight: 700, fontSize: 14, margin: 0 }}>📄 {file.name}</p>
                <p style={{ color: P.muted, fontSize: 12, margin: "4px 0 0" }}>Click to replace</p>
              </>
            ) : (
              <>
                <p style={{ color: P.text, fontWeight: 600, fontSize: 15, margin: 0 }}>Drop 10-K PDF or CSV here</p>
                <p style={{ color: P.muted, fontSize: 12, margin: "6px 0 0" }}>Claude will extract all financial data automatically</p>
              </>
            )}
          </div>
        )}

        {tab === "manual" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {ALL_FIELDS.map(f => (
              <div key={f.k}>
                <label style={{ fontSize: 10, color: P.muted, display: "block", marginBottom: 3 }}>{f.label}</label>
                <input
                  type="number"
                  value={(raw[f.k] as number | null | undefined) ?? ""}
                  placeholder="0"
                  style={{ ...inp, padding: "7px 10px" }}
                  onChange={e => setRaw(p => ({ ...p, [f.k]: e.target.value === "" ? null : parseFloat(e.target.value) }))}
                />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div style={{ background: P.warnBg, border: `1px solid ${P.warnBorder}`, borderRadius: 9, padding: "10px 14px", color: P.warnText, fontSize: 13 }}>
            ❌ {error}
          </div>
        )}

        <button
          onClick={run}
          disabled={busy || (tab === "upload" && (!file || !company)) || (tab === "manual" && !company)}
          style={{ width: "100%", padding: "13px", background: P.midGreen, border: "none", borderRadius: 10, color: "#ffffff", fontSize: 14, fontWeight: 700, cursor: busy ? "wait" : "pointer", fontFamily: "inherit", opacity: (busy || (tab === "upload" && (!file || !company))) ? 0.45 : 1 }}>
          {busy
            ? step === "reading" ? "Reading file…" : "Claude is extracting data…"
            : editing ? "Save Changes" : "Run Full Analysis"}
        </button>
      </div>
    </div>
  );
}
