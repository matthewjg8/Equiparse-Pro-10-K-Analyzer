export interface MetricDef {
  label: string;
  cat: string;
  unit: string;
  desc: string;
  green: number;
  yellow: number;
  hib: boolean;
}

export interface WarningFlag {
  key: string;
  label: string;
  val: number;
  def: MetricDef;
}

export interface ScoreResult {
  score: number;
  status: "Healthy" | "Moderate" | "Warning";
  grade: string;
  warnings: WarningFlag[];
  strengths: WarningFlag[];
}

export interface FinancialRecord {
  id: string;
  company_name: string;
  industry: string;
  ticker?: string;
  fiscal_year?: string;
  created_at: string;
  // Raw financials
  total_assets?: number | null;
  total_liabilities?: number | null;
  total_equity?: number | null;
  current_assets?: number | null;
  current_liabilities?: number | null;
  net_income?: number | null;
  revenue?: number | null;
  operating_income?: number | null;
  long_term_debt?: number | null;
  cash_and_equivalents?: number | null;
  cogs?: number | null;
  interest_expense?: number | null;
  accounts_receivable?: number | null;
  inventory?: number | null;
  shares_outstanding?: number | null;
  // Computed ratios
  current_ratio?: number | null;
  quick_ratio?: number | null;
  cash_ratio?: number | null;
  debt_to_equity?: number | null;
  debt_to_assets?: number | null;
  interest_coverage?: number | null;
  equity_multiplier?: number | null;
  net_profit_margin?: number | null;
  gross_margin?: number | null;
  operating_margin?: number | null;
  return_on_equity?: number | null;
  return_on_assets?: number | null;
  return_on_capital?: number | null;
  asset_turnover?: number | null;
  receivables_turn?: number | null;
  inventory_turn?: number | null;
  eps?: number | null;
  // Score metadata
  _score?: number;
  _status?: string;
  _grade?: string;
  _warnings?: WarningFlag[];
  _strengths?: WarningFlag[];
  // Dynamic keys (benchmark comparisons etc.)
  [key: string]: unknown;
}
