import type { MetricDef } from "./types";

export const P = {
  bg:           "#f0f2f0",
  card:         "#ffffff",
  card2:        "#f7f8f7",
  cardHover:    "#f2f5f2",
  border:       "#dde3dd",
  borderStrong: "#c4cfc4",
  navBg:        "#1a472a",
  navBorder:    "#2a623d",
  green:        "#1a472a",
  midGreen:     "#2a623d",
  accent:       "#2a623d",
  accentLight:  "rgba(42,98,61,0.08)",
  text:         "#1a1f1a",
  textSub:      "#3d4d3d",
  muted:        "#6b7a6b",
  dim:          "#a0ada0",
  okBg:         "rgba(42,98,61,0.10)",
  okBorder:     "rgba(42,98,61,0.25)",
  okText:       "#1a472a",
  midBg:        "rgba(120,100,30,0.10)",
  midBorder:    "rgba(120,100,30,0.25)",
  midText:      "#6b5a0f",
  warnBg:       "rgba(160,40,40,0.08)",
  warnBorder:   "rgba(160,40,40,0.22)",
  warnText:     "#8b2020",
} as const;

export const C_OK   = P.okText;
export const C_MID  = P.midText;
export const C_WARN = P.warnText;

export const BENCHMARKS: Record<string, Record<string, number>> = {
  Technology:    { current_ratio:2.1, debt_to_equity:0.5, roe:0.22, npm:0.18, roa:0.12, asset_turnover:0.7, interest_coverage:15, quick_ratio:1.9 },
  Healthcare:    { current_ratio:1.8, debt_to_equity:0.8, roe:0.15, npm:0.12, roa:0.08, asset_turnover:0.6, interest_coverage:10, quick_ratio:1.5 },
  Finance:       { current_ratio:1.2, debt_to_equity:2.5, roe:0.12, npm:0.20, roa:0.02, asset_turnover:0.1, interest_coverage:5,  quick_ratio:1.0 },
  Consumer:      { current_ratio:1.5, debt_to_equity:1.2, roe:0.18, npm:0.08, roa:0.09, asset_turnover:1.2, interest_coverage:8,  quick_ratio:1.1 },
  Energy:        { current_ratio:1.3, debt_to_equity:1.5, roe:0.10, npm:0.07, roa:0.05, asset_turnover:0.5, interest_coverage:6,  quick_ratio:0.9 },
  Industrial:    { current_ratio:1.6, debt_to_equity:1.0, roe:0.14, npm:0.09, roa:0.07, asset_turnover:0.8, interest_coverage:9,  quick_ratio:1.2 },
  "Real Estate": { current_ratio:1.1, debt_to_equity:2.0, roe:0.09, npm:0.25, roa:0.04, asset_turnover:0.2, interest_coverage:4,  quick_ratio:0.8 },
  Retail:        { current_ratio:1.4, debt_to_equity:1.3, roe:0.20, npm:0.04, roa:0.10, asset_turnover:1.8, interest_coverage:7,  quick_ratio:0.7 },
};

export const METRICS: Record<string, MetricDef> = {
  current_ratio:     { label:"Current Ratio",       cat:"Liquidity",     unit:"x", desc:"Ability to cover short-term obligations", green:2.0,  yellow:1.0,  hib:true  },
  quick_ratio:       { label:"Quick Ratio",          cat:"Liquidity",     unit:"x", desc:"Liquidity excluding inventory",           green:1.5,  yellow:0.8,  hib:true  },
  cash_ratio:        { label:"Cash Ratio",           cat:"Liquidity",     unit:"x", desc:"Most conservative liquidity measure",     green:0.5,  yellow:0.2,  hib:true  },
  debt_to_equity:    { label:"Debt / Equity",        cat:"Leverage",      unit:"x", desc:"Financial leverage ratio",                green:1.0,  yellow:2.0,  hib:false },
  debt_to_assets:    { label:"Debt / Assets",        cat:"Leverage",      unit:"%", desc:"Asset financing from debt",               green:0.4,  yellow:0.6,  hib:false },
  interest_coverage: { label:"Interest Coverage",    cat:"Leverage",      unit:"x", desc:"EBIT / Interest Expense",                 green:5.0,  yellow:2.0,  hib:true  },
  equity_multiplier: { label:"Equity Multiplier",    cat:"Leverage",      unit:"x", desc:"Total Assets / Equity",                   green:2.0,  yellow:4.0,  hib:false },
  net_profit_margin: { label:"Net Profit Margin",    cat:"Profitability", unit:"%", desc:"Net income as % of revenue",              green:0.10, yellow:0.0,  hib:true  },
  gross_margin:      { label:"Gross Margin",         cat:"Profitability", unit:"%", desc:"Revenue minus COGS / Revenue",            green:0.40, yellow:0.20, hib:true  },
  operating_margin:  { label:"Operating Margin",     cat:"Profitability", unit:"%", desc:"Operating income / Revenue",              green:0.15, yellow:0.05, hib:true  },
  return_on_equity:  { label:"Return on Equity",     cat:"Profitability", unit:"%", desc:"Net income / Shareholder equity",         green:0.15, yellow:0.05, hib:true  },
  return_on_assets:  { label:"Return on Assets",     cat:"Profitability", unit:"%", desc:"Net income / Total assets",               green:0.08, yellow:0.02, hib:true  },
  return_on_capital: { label:"Return on Capital",    cat:"Profitability", unit:"%", desc:"EBIT / Invested Capital",                 green:0.12, yellow:0.05, hib:true  },
  asset_turnover:    { label:"Asset Turnover",       cat:"Efficiency",    unit:"x", desc:"Revenue / Total assets",                  green:1.0,  yellow:0.5,  hib:true  },
  receivables_turn:  { label:"Receivables Turnover", cat:"Efficiency",    unit:"x", desc:"Revenue / Accounts receivable",           green:8.0,  yellow:4.0,  hib:true  },
  inventory_turn:    { label:"Inventory Turnover",   cat:"Efficiency",    unit:"x", desc:"COGS / Average inventory",                green:6.0,  yellow:3.0,  hib:true  },
  eps:               { label:"EPS",                  cat:"Valuation",     unit:"$", desc:"Earnings per share",                      green:3.0,  yellow:0.0,  hib:true  },
};

export const CATS = ["Liquidity", "Leverage", "Profitability", "Efficiency", "Valuation"] as const;

export const ALL_FIELDS = [
  { k: "total_assets",         label: "Total Assets" },
  { k: "total_liabilities",    label: "Total Liabilities" },
  { k: "total_equity",         label: "Stockholders Equity" },
  { k: "current_assets",       label: "Current Assets" },
  { k: "current_liabilities",  label: "Current Liabilities" },
  { k: "net_income",           label: "Net Income" },
  { k: "revenue",              label: "Revenue / Net Sales" },
  { k: "operating_income",     label: "Operating Income (EBIT)" },
  { k: "long_term_debt",       label: "Long-Term Debt" },
  { k: "cash_and_equivalents", label: "Cash & Equivalents" },
  { k: "cogs",                 label: "Cost of Goods Sold (COGS)" },
  { k: "interest_expense",     label: "Interest Expense" },
  { k: "accounts_receivable",  label: "Accounts Receivable" },
  { k: "inventory",            label: "Inventory" },
  { k: "shares_outstanding",   label: "Shares Outstanding" },
] as const;
