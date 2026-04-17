import { METRICS, BENCHMARKS } from "./constants";
import type { FinancialRecord, ScoreResult } from "./types";
import { sd } from "./utils";

export function computeAll(r: FinancialRecord): FinancialRecord {
  const m: FinancialRecord = { ...r };
  m.current_ratio     = sd(r.current_assets, r.current_liabilities);
  m.quick_ratio       = sd((r.current_assets ?? 0) - (r.inventory ?? 0), r.current_liabilities);
  m.cash_ratio        = sd(r.cash_and_equivalents, r.current_liabilities);
  m.debt_to_equity    = sd(r.total_liabilities, r.total_equity);
  m.debt_to_assets    = sd(r.total_liabilities, r.total_assets);
  m.interest_coverage = sd(r.operating_income, r.interest_expense);
  m.equity_multiplier = sd(r.total_assets, r.total_equity);
  m.net_profit_margin = sd(r.net_income, r.revenue);
  m.gross_margin      = sd((r.revenue ?? 0) - (r.cogs ?? 0), r.revenue);
  m.operating_margin  = sd(r.operating_income, r.revenue);
  m.return_on_equity  = sd(r.net_income, r.total_equity);
  m.return_on_assets  = sd(r.net_income, r.total_assets);
  m.return_on_capital = sd(r.operating_income, (r.total_equity ?? 0) + (r.long_term_debt ?? 0));
  m.asset_turnover    = sd(r.revenue, r.total_assets);
  m.receivables_turn  = sd(r.revenue, r.accounts_receivable);
  m.inventory_turn    = sd(r.cogs, r.inventory);
  m.eps               = sd(r.net_income, r.shares_outstanding);
  return m;
}

export function score(m: FinancialRecord, industry: string): ScoreResult {
  const bench = BENCHMARKS[industry] ?? {};
  let total = 0, maxPts = 0;
  const warnings: ScoreResult["warnings"] = [];
  const strengths: ScoreResult["strengths"] = [];

  Object.entries(METRICS).forEach(([key, def]) => {
    const val = m[key] as number | null | undefined;
    if (val == null) return;
    maxPts += 20;
    const ok  = def.hib ? val >= def.green  : val <= def.green;
    const mid = def.hib ? val >= def.yellow : val <= def.yellow;
    if (ok) { total += 20; strengths.push({ key, label: def.label, val, def }); }
    else if (mid) { total += 10; }
    else warnings.push({ key, label: def.label, val, def });
    if (bench[key] != null) { m[key + "_vs_bench"] = val - bench[key]; }
  });

  const pct = maxPts > 0 ? Math.round(total / maxPts * 100) : 0;
  return {
    score:    pct,
    status:   pct >= 70 ? "Healthy" : pct >= 45 ? "Moderate" : "Warning",
    grade:    pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : pct >= 40 ? "D" : "F",
    warnings,
    strengths,
  };
}
