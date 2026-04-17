import { useState, useCallback, useEffect, type CSSProperties } from "react";

const API_KEY = process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY ?? "";

type MetricDef = { label: string; cat: string; unit: string; desc: string; green: number; yellow: number; hib: boolean };
type ScoreItem = { key: string; label: string; val: number; def: MetricDef };
type ScoreData = { score: number; status: string; grade: string; warnings: ScoreItem[]; strengths: ScoreItem[] };
interface FinancialRecord {
  [key: string]: unknown;
  company_name?: string;
  industry?: string;
  ticker?: string;
  fiscal_year?: string;
  id?: string;
  created_at?: string;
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
  _score?: number;
  _status?: string;
  _grade?: string;
  _warnings?: ScoreItem[];
  _strengths?: ScoreItem[];
}
declare global {
  interface Window { _equiparseData?: string; }
}

const P = {
  // Backgrounds — light whites/grays
  bg:       "#f0f2f0",   // slight green-tinted white page bg
  card:     "#ffffff",   // pure white cards
  card2:    "#f7f8f7",   // off-white secondary cards
  cardHover:"#f2f5f2",
  // Borders
  border:   "#dde3dd",
  borderStrong: "#c4cfc4",
  // Greens (for banner, accents, badges)
  navBg:    "#1a472a",
  navBorder:"#2a623d",
  green:    "#1a472a",
  midGreen: "#2a623d",
  accent:   "#2a623d",
  accentLight:"rgba(42,98,61,0.08)",
  // Text
  text:     "#1a1f1a",   // near-black
  textSub:  "#3d4d3d",
  muted:    "#6b7a6b",
  dim:      "#a0ada0",
  // Status
  okBg:     "rgba(42,98,61,0.10)",
  okBorder: "rgba(42,98,61,0.25)",
  okText:   "#1a472a",
  midBg:    "rgba(120,100,30,0.10)",
  midBorder:"rgba(120,100,30,0.25)",
  midText:  "#6b5a0f",
  warnBg:   "rgba(160,40,40,0.08)",
  warnBorder:"rgba(160,40,40,0.22)",
  warnText: "#8b2020",
};

const C_OK   = P.okText;
const C_MID  = P.midText;
const C_WARN = P.warnText;

const BENCHMARKS = {
  Technology:    { current_ratio:2.1, debt_to_equity:0.5, roe:0.22, npm:0.18, roa:0.12, asset_turnover:0.7, interest_coverage:15, quick_ratio:1.9 },
  Healthcare:    { current_ratio:1.8, debt_to_equity:0.8, roe:0.15, npm:0.12, roa:0.08, asset_turnover:0.6, interest_coverage:10, quick_ratio:1.5 },
  Finance:       { current_ratio:1.2, debt_to_equity:2.5, roe:0.12, npm:0.20, roa:0.02, asset_turnover:0.1, interest_coverage:5,  quick_ratio:1.0 },
  "Consumer":    { current_ratio:1.5, debt_to_equity:1.2, roe:0.18, npm:0.08, roa:0.09, asset_turnover:1.2, interest_coverage:8,  quick_ratio:1.1 },
  Energy:        { current_ratio:1.3, debt_to_equity:1.5, roe:0.10, npm:0.07, roa:0.05, asset_turnover:0.5, interest_coverage:6,  quick_ratio:0.9 },
  Industrial:    { current_ratio:1.6, debt_to_equity:1.0, roe:0.14, npm:0.09, roa:0.07, asset_turnover:0.8, interest_coverage:9,  quick_ratio:1.2 },
  "Real Estate": { current_ratio:1.1, debt_to_equity:2.0, roe:0.09, npm:0.25, roa:0.04, asset_turnover:0.2, interest_coverage:4,  quick_ratio:0.8 },
  Retail:        { current_ratio:1.4, debt_to_equity:1.3, roe:0.20, npm:0.04, roa:0.10, asset_turnover:1.8, interest_coverage:7,  quick_ratio:0.7 },
};

const METRICS = {
  current_ratio:     { label:"Current Ratio",      cat:"Liquidity",    unit:"x",  desc:"Ability to cover short-term obligations", green:2.0, yellow:1.0, hib:true  },
  quick_ratio:       { label:"Quick Ratio",         cat:"Liquidity",    unit:"x",  desc:"Liquidity excluding inventory",           green:1.5, yellow:0.8, hib:true  },
  cash_ratio:        { label:"Cash Ratio",          cat:"Liquidity",    unit:"x",  desc:"Most conservative liquidity measure",     green:0.5, yellow:0.2, hib:true  },
  debt_to_equity:    { label:"Debt / Equity",       cat:"Leverage",     unit:"x",  desc:"Financial leverage ratio",                green:1.0, yellow:2.0, hib:false },
  debt_to_assets:    { label:"Debt / Assets",       cat:"Leverage",     unit:"%",  desc:"Asset financing from debt",               green:0.4, yellow:0.6, hib:false },
  interest_coverage: { label:"Interest Coverage",   cat:"Leverage",     unit:"x",  desc:"EBIT / Interest Expense",                 green:5.0, yellow:2.0, hib:true  },
  equity_multiplier: { label:"Equity Multiplier",   cat:"Leverage",     unit:"x",  desc:"Total Assets / Equity",                   green:2.0, yellow:4.0, hib:false },
  net_profit_margin: { label:"Net Profit Margin",   cat:"Profitability",unit:"%",  desc:"Net income as % of revenue",              green:0.10, yellow:0.0, hib:true  },
  gross_margin:      { label:"Gross Margin",        cat:"Profitability",unit:"%",  desc:"Revenue minus COGS / Revenue",            green:0.40, yellow:0.20,hib:true  },
  operating_margin:  { label:"Operating Margin",    cat:"Profitability",unit:"%",  desc:"Operating income / Revenue",              green:0.15, yellow:0.05,hib:true  },
  return_on_equity:  { label:"Return on Equity",    cat:"Profitability",unit:"%",  desc:"Net income / Shareholder equity",         green:0.15, yellow:0.05,hib:true  },
  return_on_assets:  { label:"Return on Assets",    cat:"Profitability",unit:"%",  desc:"Net income / Total assets",               green:0.08, yellow:0.02,hib:true  },
  return_on_capital: { label:"Return on Capital",   cat:"Profitability",unit:"%",  desc:"EBIT / Invested Capital",                 green:0.12, yellow:0.05,hib:true  },
  asset_turnover:    { label:"Asset Turnover",      cat:"Efficiency",   unit:"x",  desc:"Revenue / Total assets",                  green:1.0,  yellow:0.5, hib:true  },
  receivables_turn:  { label:"Receivables Turnover",cat:"Efficiency",   unit:"x",  desc:"Revenue / Accounts receivable",           green:8.0,  yellow:4.0, hib:true  },
  inventory_turn:    { label:"Inventory Turnover",  cat:"Efficiency",   unit:"x",  desc:"COGS / Average inventory",                green:6.0,  yellow:3.0, hib:true  },
  eps:               { label:"EPS",                 cat:"Valuation",    unit:"$",  desc:"Earnings per share",                      green:3.0,  yellow:0.0, hib:true  },
};

const CATS = ["Liquidity","Leverage","Profitability","Efficiency","Valuation"];

function statusColor(val: number | null | undefined, def: MetricDef): string {
  if (val == null) return P.dim;
  const ok  = def.hib ? val >= def.green  : val <= def.green;
  const mid = def.hib ? val >= def.yellow : val <= def.yellow;
  return ok ? C_OK : mid ? C_MID : C_WARN;
}
function statusBg(val: number | null | undefined, def: MetricDef): { bg: string; border: string; text: string } {
  if (val == null) return { bg: "transparent", border: P.border, text: P.dim };
  const ok  = def.hib ? val >= def.green  : val <= def.green;
  const mid = def.hib ? val >= def.yellow : val <= def.yellow;
  return ok  ? { bg: P.okBg,   border: P.okBorder,   text: C_OK   }
       : mid ? { bg: P.midBg,  border: P.midBorder,  text: C_MID  }
             : { bg: P.warnBg, border: P.warnBorder, text: C_WARN };
}

function sd(a: number | null | undefined, b: number | null | undefined): number | null {
  return (a==null||b==null||b===0)?null:a/b;
}

function computeAll(r: FinancialRecord): FinancialRecord {
  const m: FinancialRecord={...r};
  m.current_ratio     = sd(r.current_assets, r.current_liabilities);
  m.quick_ratio       = sd((r.current_assets||0)-(r.inventory||0), r.current_liabilities);
  m.cash_ratio        = sd(r.cash_and_equivalents, r.current_liabilities);
  m.debt_to_equity    = sd(r.total_liabilities, r.total_equity);
  m.debt_to_assets    = sd(r.total_liabilities, r.total_assets);
  m.interest_coverage = sd(r.operating_income, r.interest_expense);
  m.equity_multiplier = sd(r.total_assets, r.total_equity);
  m.net_profit_margin = sd(r.net_income, r.revenue);
  m.gross_margin      = sd((r.revenue||0)-(r.cogs||0), r.revenue);
  m.operating_margin  = sd(r.operating_income, r.revenue);
  m.return_on_equity  = sd(r.net_income, r.total_equity);
  m.return_on_assets  = sd(r.net_income, r.total_assets);
  m.return_on_capital = sd(r.operating_income, (r.total_equity||0)+(r.long_term_debt||0));
  m.asset_turnover    = sd(r.revenue, r.total_assets);
  m.receivables_turn  = sd(r.revenue, r.accounts_receivable);
  m.inventory_turn    = sd(r.cogs, r.inventory);
  m.eps               = sd(r.net_income, r.shares_outstanding);
  return m;
}

function score(m: FinancialRecord, industry: string): ScoreData {
  const bench = (BENCHMARKS[industry as keyof typeof BENCHMARKS] ?? {}) as Record<string, number>;
  let total=0, maxPts=0, warnings: ScoreItem[]=[], strengths: ScoreItem[]=[];
  Object.entries(METRICS).forEach(([key,def])=>{
    const val = m[key] as number | null | undefined;
    if(val==null) return;
    maxPts+=20;
    const ok  = def.hib ? val>=def.green : val<=def.green;
    const mid = def.hib ? val>=def.yellow: val<=def.yellow;
    if(ok){total+=20; strengths.push({key,label:def.label,val,def});}
    else if(mid){total+=10;}
    else warnings.push({key,label:def.label,val,def});
    if(bench[key]!=null){ m[key+"_vs_bench"] = val - bench[key]; }
  });
  const pct = maxPts>0 ? Math.round(total/maxPts*100) : 0;
  return {
    score:pct,
    status: pct>=70?"Healthy":pct>=45?"Moderate":"Warning",
    grade: pct>=90?"A+":pct>=80?"A":pct>=70?"B+":pct>=60?"B":pct>=50?"C":pct>=40?"D":"F",
    warnings, strengths,
  };
}

function load(): FinancialRecord[] {try{const s=window._equiparseData;return s?JSON.parse(s):[];}catch{return [];}}
function save(r: FinancialRecord[]): void {window._equiparseData=JSON.stringify(r);}

function fmtVal(val: number | null | undefined, unit: string): string {
  if(val==null) return "—";
  if(unit==="%") return `${(val*100).toFixed(1)}%`;
  if(unit==="$") return `$${val.toFixed(2)}`;
  return val.toFixed(2)+"x";
}

function exportCSV(rec: FinancialRecord): void {
  const rows=[["Metric","Value","Category","Unit"]];
  Object.entries(METRICS).forEach(([k,d])=>{
    if(rec[k]!=null) rows.push([d.label, fmtVal(rec[k] as number, d.unit), d.cat, d.unit]);
  });
  const csv=rows.map(r=>r.join(",")).join("\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
  a.download=`${rec.company_name||"analysis"}.csv`;
  a.click();
}

function Spark({val, def}: {val: number | null | undefined; def: MetricDef}){
  const pts=[0.2,0.45,0.3,0.6,0.5,0.75,val!=null?(def.hib?Math.min(val/(def.green||1),1.2):Math.max(1.2-val/(def.green||1),0)):0.5];
  const W=60,H=20;
  const color=statusColor(val,def);
  return(
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
      <polyline points={pts.map((p,i)=>`${(i/(pts.length-1))*W},${H-p*H}`).join(" ")} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      {val!=null&&<circle cx={W} cy={H-pts[pts.length-1]*H} r="2.5" fill={color}/>}
    </svg>
  );
}

function Gauge({pct, grade}: {pct: number; grade: string}){
  const r=54,cx=64,cy=64,stroke=10;
  const circ=Math.PI*r;
  const filled=circ*(pct/100);
  const color=pct>=70?C_OK:pct>=45?C_MID:C_WARN;
  return(
    <svg width="128" height="72" viewBox="0 0 128 72">
      <path d={`M ${cx-r},${cy} A ${r},${r} 0 0,1 ${cx+r},${cy}`} fill="none" stroke={P.border} strokeWidth={stroke} strokeLinecap="round"/>
      <path d={`M ${cx-r},${cy} A ${r},${r} 0 0,1 ${cx+r},${cy}`} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={`${filled} ${circ}`} style={{transition:"stroke-dasharray 1s ease"}}/>
      <text x={cx} y={cy-8} textAnchor="middle" fill={color} fontSize="20" fontWeight="700">{grade}</text>
      <text x={cx} y={cy+6} textAnchor="middle" fill={P.muted} fontSize="11">{pct}%</text>
    </svg>
  );
}

function Ring({val, max=100, color=C_OK, size=44, stroke=5}: {val: number; max?: number; color?: string; size?: number; stroke?: number}){
  const r=(size-stroke*2)/2, circ=2*Math.PI*r;
  const filled=circ*(val/max);
  return(
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{transform:"rotate(-90deg)"}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={P.border} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
        style={{transition:"stroke-dasharray 0.8s ease"}}/>
    </svg>
  );
}

function MCard({k, val, def, bench, compact}: {k: string; val: number | null | undefined; def: MetricDef; bench: number | null | undefined; compact: boolean}){
  const color = statusColor(val, def);
  const st = statusBg(val, def);
  const ok  = val==null?null: def.hib?(val>=def.green):(val<=def.green);
  const mid = val==null?null: def.hib?(val>=def.yellow):(val<=def.yellow);
  const vsBench = bench!=null && val!=null ? val-bench : null;
  if(compact) return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:10,padding:"10px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
      <div>
        <p style={{fontSize:10,color:P.muted,margin:0,textTransform:"uppercase",letterSpacing:"0.07em"}}>{def.label}</p>
        <p style={{fontSize:18,fontWeight:700,color,margin:"2px 0 0"}}>{fmtVal(val,def.unit)}</p>
      </div>
      <div style={{textAlign:"right"}}>
        <Spark val={val} def={def}/>
        {vsBench!=null&&<p style={{fontSize:9,color:vsBench>=0?C_OK:C_WARN,margin:0}}>{vsBench>=0?"+":""}{fmtVal(vsBench,def.unit)} vs industry</p>}
      </div>
    </div>
  );
  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderLeft:`3px solid ${color}`,borderRadius:10,padding:"14px 16px",boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
        <div>
          <p style={{fontSize:10,color:P.muted,margin:0,textTransform:"uppercase",letterSpacing:"0.07em"}}>{def.cat}</p>
          <p style={{fontSize:13,fontWeight:600,color:P.text,margin:"2px 0 0"}}>{def.label}</p>
        </div>
        <span style={{background:st.bg,border:`1px solid ${st.border}`,color:st.text,fontSize:11,fontWeight:700,padding:"3px 8px",borderRadius:6}}>
          {val==null?"N/A":ok?"Healthy":mid?"Moderate":"Warning"}
        </span>
      </div>
      <p style={{fontSize:28,fontWeight:800,color,margin:"4px 0"}}>{fmtVal(val,def.unit)}</p>
      <p style={{fontSize:11,color:P.muted,margin:0}}>{def.desc}</p>
      {vsBench!=null&&(
        <div style={{marginTop:8,paddingTop:8,borderTop:`1px solid ${P.border}`,display:"flex",justifyContent:"space-between"}}>
          <span style={{fontSize:11,color:P.muted}}>Industry avg: {fmtVal(bench,def.unit)}</span>
          <span style={{fontSize:11,color:vsBench>=0?C_OK:C_WARN,fontWeight:600}}>{vsBench>=0?"+":""}{fmtVal(vsBench,def.unit)}</span>
        </div>
      )}
    </div>
  );
}

function AIInsight({record, industry}: {record: FinancialRecord; industry: string}){
  const [text,setText]=useState("");
  const [loading,setLoading]=useState(false);
  const [done,setDone]=useState(false);

  async function generate(){
    setLoading(true); setText(""); setDone(false);
    const snap=Object.entries(METRICS).filter(([k])=>record[k]!=null)
      .map(([k,d])=>`${d.label}: ${fmtVal(record[k] as number, d.unit)}`).join(", ");
    const res=await fetch("https://api.anthropic.com/v1/messages",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-api-key":API_KEY,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:800,stream:false,messages:[{role:"user",
        content:`You are a senior equity research analyst. Write a concise, professional financial health assessment for ${record.company_name} (${industry} sector).\n\nMetrics: ${snap}\n\nWrite 3-4 paragraphs covering: (1) overall financial health and key strengths, (2) risk areas and concerns, (3) comparison to ${industry} sector norms, (4) one specific actionable recommendation. Be precise, cite specific numbers, use professional finance language. No bullet points — pure prose.`}]})
    });
    const d=await res.json();
    setText(d.content?.[0]?.text||"Unable to generate analysis.");
    setLoading(false); setDone(true);
  }

  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div>
          <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:0}}>AI Analyst Report</p>
          <p style={{fontSize:16,fontWeight:600,color:P.text,margin:"4px 0 0"}}>Claude-Powered Assessment</p>
        </div>
        {!done&&<button onClick={generate} disabled={loading}
          style={{background:loading?"transparent":P.midGreen,border:`1px solid ${loading?P.border:P.midGreen}`,borderRadius:8,color:"#ffffff",padding:"8px 16px",fontSize:13,fontWeight:600,cursor:loading?"wait":"pointer",fontFamily:"inherit"}}>
          {loading?"Analyzing…":"Generate Report ↗"}
        </button>}
      </div>
      {loading&&<div style={{display:"flex",gap:4,padding:"20px 0",alignItems:"center"}}>
        {[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:P.midGreen,animation:`pulse 1s ${i*0.2}s infinite`}}/>)}
        <span style={{color:P.muted,fontSize:13,marginLeft:8}}>Claude is reading the financials…</span>
      </div>}
      {text&&<p style={{color:P.textSub,fontSize:13,lineHeight:1.8,margin:0,whiteSpace:"pre-line"}}>{text}</p>}
      {!text&&!loading&&<p style={{color:P.muted,fontSize:13,fontStyle:"italic"}}>Click "Generate Report" for a Claude-powered professional analysis of this company&apos;s financial position.</p>}
    </div>
  );
}

function DuPont({m}: {m: FinancialRecord}){
  const npm=m.net_profit_margin,at=m.asset_turnover,em=m.equity_multiplier,roe=m.return_on_equity;
  const box=(label: string, val: number | null | undefined, color: string = C_OK)=>(
    <div style={{background:P.card2,border:`1px solid ${P.border}`,borderRadius:10,padding:"12px 16px",textAlign:"center",minWidth:100}}>
      <p style={{fontSize:10,color:P.muted,margin:0,textTransform:"uppercase"}}>{label}</p>
      <p style={{fontSize:20,fontWeight:700,color,margin:"4px 0 0"}}>{val!=null?`${(val*100).toFixed(1)}%`:"—"}</p>
    </div>
  );
  const arr=<span style={{color:P.dim,fontSize:20,fontWeight:700,padding:"0 8px"}}>×</span>;
  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 4px"}}>DuPont Analysis</p>
      <p style={{fontSize:16,fontWeight:600,color:P.text,margin:"0 0 16px"}}>ROE Decomposition</p>
      <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:8}}>
        {box("Net Margin",npm,"#2a7a8a")}
        {arr}
        {box("Asset Turnover",at,"#6a4a9a")}
        {arr}
        {box("Equity Multiplier",em!=null?em/100:null,"#8a6a10")}
        <span style={{color:P.dim,fontSize:20,padding:"0 8px"}}>=</span>
        {box("ROE",roe,C_OK)}
      </div>
      <p style={{fontSize:12,color:P.muted,margin:"12px 0 0"}}>ROE = Net Profit Margin × Asset Turnover × Equity Multiplier (Financial Leverage)</p>
    </div>
  );
}

function RadarChart({m, industry}: {m: FinancialRecord; industry: string}){
  const bench = (BENCHMARKS[industry as keyof typeof BENCHMARKS] ?? {}) as Record<string, number>;
  const axes=[
    {k:"current_ratio",  label:"Liquidity",   max:3,   inv:false},
    {k:"return_on_equity",label:"ROE",        max:0.3, inv:false},
    {k:"net_profit_margin",label:"Margin",    max:0.3, inv:false},
    {k:"debt_to_equity", label:"Low Debt",    max:3,   inv:true},
    {k:"asset_turnover", label:"Efficiency",  max:2,   inv:false},
    {k:"operating_margin",label:"Op. Margin", max:0.3, inv:false},
  ];
  const cx=120,cy=120,R=90,n=axes.length;
  const angle=(i: number): number=>(Math.PI*2*i/n)-Math.PI/2;
  const norm=(_k: string, v: number | null | undefined, max: number, inv: boolean): number=>{const val=v!=null?Math.min(Math.max(v,0),max)/max:0;return inv?1-val:val;};
  const pt=(i: number, r: number): [number, number]=>[cx+R*r*Math.cos(angle(i)),cy+R*r*Math.sin(angle(i))];
  const compPts=axes.map((a,i)=>pt(i,norm(a.k,m[a.k] as number | null | undefined,a.max,a.inv)));
  const benchPts=axes.map((a,i)=>pt(i,norm(a.k,bench[a.k],a.max,a.inv)));
  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 4px"}}>Radar Analysis</p>
      <p style={{fontSize:16,fontWeight:600,color:P.text,margin:"0 0 8px"}}>Multi-Dimensional Comparison</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:16,alignItems:"flex-start"}}>
        <svg width="240" height="240" viewBox="0 0 240 240">
          {[0.25,0.5,0.75,1].map(r=>(
            <polygon key={r} points={axes.map((_,i)=>pt(i,r).join(",")).join(" ")} fill="none" stroke={P.border} strokeWidth="0.8"/>
          ))}
          {axes.map((_,i)=>(<line key={i} x1={cx} y1={cy} x2={pt(i,1)[0]} y2={pt(i,1)[1]} stroke={P.border} strokeWidth="0.8"/>))}
          <polygon points={benchPts.map(p=>p.join(",")).join(" ")} fill={P.muted} fillOpacity="0.08" stroke={P.muted} strokeWidth="1.5" strokeDasharray="3 2"/>
          <polygon points={compPts.map(p=>p.join(",")).join(" ")} fill={P.midGreen} fillOpacity="0.15" stroke={P.midGreen} strokeWidth="2"/>
          {compPts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill={P.midGreen}/>)}
          {axes.map((a,i)=>{
            const lp=pt(i,1.2);
            return <text key={i} x={lp[0]} y={lp[1]} textAnchor="middle" dominantBaseline="middle" fontSize="9" fill={P.muted}>{a.label}</text>;
          })}
        </svg>
        <div style={{flex:1,minWidth:120}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
            <div style={{width:16,height:2,background:P.midGreen,borderRadius:1}}/><span style={{fontSize:12,color:P.text}}>{m.company_name||"Company"}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:16,height:2,background:P.muted,borderRadius:1}}/><span style={{fontSize:12,color:P.muted}}>Industry ({industry})</span>
          </div>
          <div style={{marginTop:12,display:"flex",flexDirection:"column",gap:4}}>
            {axes.map(a=>{
              const v = m[a.k] as number | null | undefined;
              const b=bench[a.k];
              const better=v!=null&&b!=null&&(a.inv?v<b:v>b);
              return <div key={a.k} style={{fontSize:11,color:P.muted,display:"flex",justifyContent:"space-between"}}>
                <span>{a.label}</span>
                <span style={{color:v==null?P.dim:better?C_OK:C_WARN,fontWeight:600}}>{fmtVal(v,METRICS[a.k as keyof typeof METRICS]?.unit||"x")}</span>
              </div>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Waterfall({m}: {m: FinancialRecord}){
  if(!m.revenue) return null;
  const rev=m.revenue,cogs=m.cogs||0,opex=(m.operating_income!=null?rev-cogs-m.operating_income:0);
  const items=[
    {label:"Revenue",      val:rev,               cumStart:0,        color:"#2a7a8a"},
    {label:"COGS",         val:-cogs,              cumStart:rev,      color:C_WARN},
    {label:"Op. Expenses", val:-opex,              cumStart:rev-cogs, color:"#8a6a10"},
    {label:"Op. Income",   val:m.operating_income||0, cumStart:0,    color:C_OK, total:true},
  ];
  const maxV=Math.max(...items.map(i=>Math.abs(i.val)+Math.abs(i.cumStart)));
  const W=300,H=120,pad=40,bw=(W-pad*2)/items.length-8;
  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 4px"}}>Income Waterfall</p>
      <p style={{fontSize:16,fontWeight:600,color:P.text,margin:"0 0 12px"}}>Revenue to Operating Income</p>
      <svg width="100%" viewBox={`0 0 ${W} ${H+40}`}>
        {items.map((item,i)=>{
          const x=pad+i*(bw+8);
          const barH=Math.abs(item.val)/maxV*(H-10);
          const y=(item as {total?: boolean}).total?H-barH:H-(item.cumStart+Math.max(item.val,0))/maxV*(H-10);
          return(
            <g key={i}>
              <rect x={x} y={y} width={bw} height={barH} fill={item.color} fillOpacity="0.8" rx="3"/>
              <text x={x+bw/2} y={H+14} textAnchor="middle" fontSize="9" fill={P.muted}>{item.label}</text>
              <text x={x+bw/2} y={y-4} textAnchor="middle" fontSize="9" fill={item.color} fontWeight="700">
                {item.val>=0?"":"-"}${(Math.abs(item.val)/1e9).toFixed(1)}B
              </text>
            </g>
          );
        })}
        <line x1={pad} y1={H} x2={W-pad} y2={H} stroke={P.border} strokeWidth="1"/>
      </svg>
    </div>
  );
}

function ZScore({m}: {m: FinancialRecord}){
  if(!m.total_assets||!m.revenue) return null;
  const wc=(m.current_assets||0)-(m.current_liabilities||0);
  const re=m.total_equity||0,ebit=m.operating_income||0,ta=m.total_assets;
  const A=1.2*(wc/ta),B=1.4*(re/ta),C=3.3*(ebit/ta),D=0.6*(re/(m.total_liabilities||1)),E=1.0*(m.revenue/ta);
  const z=A+B+C+D+E;
  const zone=z>2.99?"Safe":z>1.81?"Grey":"Distress";
  const color=zone==="Safe"?C_OK:zone==="Grey"?C_MID:C_WARN;
  const components=[
    {label:"Working Capital / TA",coef:"1.2×",val:A},
    {label:"Retained Earnings / TA",coef:"1.4×",val:B},
    {label:"EBIT / TA",coef:"3.3×",val:C},
    {label:"Equity / Liabilities",coef:"0.6×",val:D},
    {label:"Revenue / TA",coef:"1.0×",val:E},
  ];
  return(
    <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
      <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 4px"}}>Bankruptcy Predictor</p>
      <p style={{fontSize:16,fontWeight:600,color:P.text,margin:"0 0 16px"}}>Altman Z-Score</p>
      <div style={{display:"flex",alignItems:"center",gap:24,flexWrap:"wrap",marginBottom:16}}>
        <div style={{textAlign:"center"}}>
          <p style={{fontSize:48,fontWeight:800,color,margin:0,lineHeight:1}}>{z.toFixed(2)}</p>
          <p style={{fontSize:13,fontWeight:600,color,margin:"4px 0 0"}}>{zone} Zone</p>
        </div>
        <div style={{flex:1}}>
          <div style={{display:"flex",gap:8,marginBottom:8}}>
            {[{label:"Safe >2.99",c:C_OK,bg:P.okBg,bd:P.okBorder},{label:"Grey 1.81–2.99",c:C_MID,bg:P.midBg,bd:P.midBorder},{label:"Distress <1.81",c:C_WARN,bg:P.warnBg,bd:P.warnBorder}].map(b=>(
              <div key={b.label} style={{flex:1,background:b.bg,border:`1px solid ${b.bd}`,borderRadius:6,padding:"6px 8px",textAlign:"center"}}>
                <p style={{fontSize:10,color:b.c,fontWeight:600,margin:0}}>{b.label}</p>
              </div>
            ))}
          </div>
          <div style={{background:P.border,borderRadius:4,height:8,position:"relative"}}>
            <div style={{position:"absolute",left:`${Math.min(Math.max((z/5)*100,0),100)}%`,top:-4,width:4,height:16,background:color,borderRadius:2,transform:"translateX(-50%)"}}/>
            <div style={{position:"absolute",left:`${(1.81/5)*100}%`,top:0,width:1,height:8,background:C_MID}}/>
            <div style={{position:"absolute",left:`${(2.99/5)*100}%`,top:0,width:1,height:8,background:C_OK}}/>
          </div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
        {components.map(c=>(
          <div key={c.label} style={{background:P.card2,border:`1px solid ${P.border}`,borderRadius:8,padding:"8px 12px",display:"flex",justifyContent:"space-between"}}>
            <span style={{fontSize:11,color:P.muted}}>{c.coef} {c.label}</span>
            <span style={{fontSize:11,fontWeight:600,color:P.textSub}}>{c.val.toFixed(3)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ALL_FIELDS=[
  {k:"total_assets",label:"Total Assets"},{k:"total_liabilities",label:"Total Liabilities"},
  {k:"total_equity",label:"Stockholders Equity"},{k:"current_assets",label:"Current Assets"},
  {k:"current_liabilities",label:"Current Liabilities"},{k:"net_income",label:"Net Income"},
  {k:"revenue",label:"Revenue / Net Sales"},{k:"operating_income",label:"Operating Income (EBIT)"},
  {k:"long_term_debt",label:"Long-Term Debt"},{k:"cash_and_equivalents",label:"Cash & Equivalents"},
  {k:"cogs",label:"Cost of Goods Sold (COGS)"},{k:"interest_expense",label:"Interest Expense"},
  {k:"accounts_receivable",label:"Accounts Receivable"},{k:"inventory",label:"Inventory"},
  {k:"shares_outstanding",label:"Shares Outstanding"},
];

function Form({initial, onSave, onCancel}: {initial?: FinancialRecord; onSave: (computed: FinancialRecord, scoreData: ScoreData) => void; onCancel: () => void}){
  const [company,setCompany]=useState(initial?.company_name||"");
  const [industry,setIndustry]=useState(initial?.industry||"Technology");
  const [ticker,setTicker]=useState(initial?.ticker||"");
  const [year,setYear]=useState(initial?.fiscal_year||new Date().getFullYear().toString());
  const [file,setFile]=useState<File | null>(null);
  const [step,setStep]=useState("idle");
  const [error,setError]=useState("");
  const [drag,setDrag]=useState(false);
  const [tab,setTab]=useState("upload");
  const [raw,setRaw]=useState<FinancialRecord>(initial??{});
  const editing=!!initial;

  const hf=(f: File | null | undefined)=>{if(!f)return;if(!f.name.endsWith(".pdf")&&!f.name.endsWith(".csv")){setError("PDF or CSV only.");return;}setFile(f);setError("");};
  const drop=useCallback((e: React.DragEvent<HTMLDivElement>)=>{e.preventDefault();setDrag(false);hf(e.dataTransfer.files[0]);},[]);

  async function run(){
    if(tab==="manual"){
      const result={...raw,company_name:company,industry,ticker,fiscal_year:year,id:initial?.id||crypto.randomUUID(),created_at:initial?.created_at||new Date().toISOString()};
      onSave(computeAll(result),score(computeAll(result),industry));return;
    }
    if(!file||!company)return;
    setError("");setStep("reading");
    try{
      let metrics: FinancialRecord;
      if(file.name.endsWith(".csv")){
        const t=await file.text();setStep("extracting");
        const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":API_KEY,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
          body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1200,messages:[{role:"user",content:`Extract financial data from this CSV as JSON only. No markdown. Include any of these keys if found (numbers, no formatting): total_assets, total_liabilities, total_equity, current_assets, current_liabilities, net_income, revenue, operating_income, long_term_debt, cash_and_equivalents, cogs, interest_expense, accounts_receivable, inventory, shares_outstanding\n\nCSV:\n${t.slice(0,8000)}`}]})});
        const d=await res.json();if(!res.ok)throw new Error(d.error?.message);
        metrics=JSON.parse(d.content.find((b: {type: string}) =>b.type==="text").text.replace(/```json|```/g,"").trim());
      }else{
        const ab=await file.arrayBuffer();const bytes=new Uint8Array(ab);let bin="";
        for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));
        setStep("extracting");
        const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":API_KEY,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
          body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:1200,messages:[{role:"user",content:[
            {type:"document",source:{type:"base64",media_type:"application/pdf",data:btoa(bin)}},
            {type:"text",text:"Extract all financial data from this 10-K filing as JSON only. No markdown. Extract as many of these as you can find (plain numbers, in original units): total_assets, total_liabilities, total_equity, current_assets, current_liabilities, net_income, revenue, operating_income, long_term_debt, cash_and_equivalents, cogs, interest_expense, accounts_receivable, inventory, shares_outstanding"}
          ]}]})});
        const d=await res.json();if(!res.ok)throw new Error(d.error?.message);
        metrics=JSON.parse(d.content.find((b: {type: string})=>b.type==="text").text.replace(/```json|```/g,"").trim());
      }
      const full={...metrics,company_name:company,industry,ticker,fiscal_year:year,id:initial?.id||crypto.randomUUID(),created_at:initial?.created_at||new Date().toISOString()};
      const computed=computeAll(full);
      onSave(computed,score(computed,industry));
    }catch(e){setError(e instanceof Error ? e.message : String(e));setStep("error");}
  }

  const busy=step==="reading"||step==="extracting";
  const inp: CSSProperties = {width:"100%",background:P.card,border:`1.5px solid ${P.border}`,borderRadius:9,padding:"9px 12px",fontSize:13,color:P.text,outline:"none",boxSizing:"border-box",fontFamily:"inherit"};

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
        <button onClick={onCancel} style={{background:"transparent",border:"none",color:P.muted,cursor:"pointer",fontSize:13,fontFamily:"inherit",padding:0}}>← Back</button>
        <h2 style={{fontSize:18,fontWeight:700,color:P.text,margin:0}}>{editing?"Edit Analysis":"New Analysis"}</h2>
      </div>
      <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,display:"flex",flexDirection:"column",gap:16,boxShadow:"0 2px 8px rgba(0,0,0,0.06)"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr",gap:12}}>
          {[{v:company,fn:setCompany,ph:"Company Name",lbl:"COMPANY"},{v:ticker,fn:setTicker,ph:"e.g. AAPL",lbl:"TICKER"},{v:year,fn:setYear,ph:"2024",lbl:"FISCAL YEAR"}].map((f,i)=>(
            <div key={i}>
              <label style={{fontSize:10,color:P.muted,display:"block",marginBottom:4,textTransform:"uppercase",letterSpacing:"0.07em"}}>{f.lbl}</label>
              <input value={f.v} onChange={e=>f.fn(e.target.value)} placeholder={f.ph} style={inp}/>
            </div>
          ))}
          <div>
            <label style={{fontSize:10,color:P.muted,display:"block",marginBottom:4,textTransform:"uppercase",letterSpacing:"0.07em"}}>INDUSTRY</label>
            <select value={industry} onChange={e=>setIndustry(e.target.value)} style={{...inp,cursor:"pointer"}}>
              {Object.keys(BENCHMARKS).map(k=><option key={k} value={k}>{k}</option>)}
            </select>
          </div>
        </div>

        <div style={{display:"flex",gap:2,background:P.card2,border:`1px solid ${P.border}`,borderRadius:10,padding:3,width:"fit-content"}}>
          {["upload","manual"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{background:tab===t?P.midGreen:"transparent",border:"none",borderRadius:8,color:tab===t?"#ffffff":P.muted,padding:"6px 18px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s"}}>
              {t==="upload"?"📄 Upload Document":"✏️ Manual Entry"}
            </button>
          ))}
        </div>

        {tab==="upload"&&(
          <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={drop}
            onClick={()=>document.getElementById("fi2")?.click()}
            style={{border:`2px dashed ${drag||file?P.midGreen:P.borderStrong}`,borderRadius:12,padding:"32px 20px",textAlign:"center",cursor:"pointer",background:file?P.accentLight:"transparent",transition:"all 0.2s"}}>
            <input id="fi2" type="file" accept=".pdf,.csv" style={{display:"none"}} onChange={e=>hf(e.target.files?.[0])}/>
            {file?<><p style={{color:P.midGreen,fontWeight:700,fontSize:14,margin:0}}>📄 {file.name}</p><p style={{color:P.muted,fontSize:12,margin:"4px 0 0"}}>Click to replace</p></>
              :<><p style={{color:P.text,fontWeight:600,fontSize:15,margin:0}}>Drop 10-K PDF or CSV here</p>
                <p style={{color:P.muted,fontSize:12,margin:"6px 0 0"}}>Claude will extract all financial data automatically</p></>}
          </div>
        )}

        {tab==="manual"&&(
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
            {ALL_FIELDS.map(f=>(
              <div key={f.k}>
                <label style={{fontSize:10,color:P.muted,display:"block",marginBottom:3}}>{f.label}</label>
                <input type="number" value={(raw[f.k] as number | null | undefined)??""} placeholder="0"
                  style={{...inp,padding:"7px 10px"}}
                  onChange={e=>setRaw((p: FinancialRecord)=>({...p,[f.k]:e.target.value===""?null:parseFloat(e.target.value)}))}/>
              </div>
            ))}
          </div>
        )}

        {error&&<div style={{background:P.warnBg,border:`1px solid ${P.warnBorder}`,borderRadius:9,padding:"10px 14px",color:C_WARN,fontSize:13}}>❌ {error}</div>}

        <button onClick={run} disabled={busy||(tab==="upload"&&(!file||!company))||(tab==="manual"&&!company)}
          style={{width:"100%",padding:"13px",background:P.midGreen,border:"none",borderRadius:10,color:"#ffffff",fontSize:14,fontWeight:700,cursor:busy?"wait":"pointer",fontFamily:"inherit",opacity:(busy||(tab==="upload"&&(!file||!company)))?0.45:1}}>
          {busy?(step==="reading"?"Reading file…":"Claude is extracting data…"):(editing?"Save Changes":"Run Full Analysis")}
        </button>
      </div>
    </div>
  );
}

function List({records,onNew,onView,onDelete,onCompare}: {records: FinancialRecord[]; onNew: () => void; onView: (r: FinancialRecord) => void; onDelete: (id: string) => void; onCompare: (ids: string[]) => void}){
  const [sel,setSel]=useState<string[]>([]);
  const toggle=(id: string)=>setSel((s: string[])=>s.includes(id)?s.filter(x=>x!==id):[...s,id].slice(-2));
  const sorted=[...records].sort((a,b)=>new Date(b.created_at as string).getTime()-new Date(a.created_at as string).getTime());

  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
        <div>
          <h2 style={{fontSize:22,fontWeight:700,color:P.text,margin:0}}>Analysis Dashboard</h2>
          <p style={{color:P.muted,fontSize:13,marginTop:4}}>{records.length} compan{records.length!==1?"ies":"y"} analyzed</p>
        </div>
        <div style={{display:"flex",gap:8}}>
          {sel.length===2&&<button onClick={()=>onCompare(sel)} style={{background:P.card,border:`1px solid ${P.borderStrong}`,borderRadius:8,color:P.textSub,padding:"8px 14px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>⚡ Compare Selected</button>}
          <button onClick={onNew} style={{background:P.midGreen,border:"none",borderRadius:8,color:"#ffffff",padding:"8px 16px",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>＋ New Analysis</button>
        </div>
      </div>

      {records.length===0?(
        <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:16,padding:"56px 24px",textAlign:"center",boxShadow:"0 2px 8px rgba(0,0,0,0.05)"}}>
          <div style={{fontSize:48,marginBottom:12}}>📊</div>
          <p style={{fontSize:18,fontWeight:700,color:P.text,margin:"0 0 8px"}}>No analyses yet</p>
          <p style={{color:P.muted,fontSize:14,marginBottom:24}}>Upload a 10-K filing or enter data manually to get started</p>
          <button onClick={onNew} style={{background:P.midGreen,border:"none",borderRadius:10,color:"#ffffff",padding:"12px 24px",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>＋ Upload First 10-K</button>
        </div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {sel.length>0&&<p style={{color:P.muted,fontSize:12,margin:"0 0 4px"}}>Select 2 companies to compare ↗</p>}
          {sorted.map(r=>{
            const st=r._status||"Unknown";
            const sc=r._score||0;
            const gr=r._grade||"—";
            const color=st==="Healthy"?C_OK:st==="Moderate"?C_MID:C_WARN;
            const isSel=sel.includes(r.id as string);
            return(
              <div key={r.id as string} onClick={()=>onView(r)}
                style={{background:isSel?P.accentLight:P.card,border:`1px solid ${isSel?P.midGreen:P.border}`,borderRadius:12,padding:"16px 20px",cursor:"pointer",transition:"all 0.15s",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
                <div style={{display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
                  <input type="checkbox" checked={isSel} onChange={e=>{e.stopPropagation();toggle(r.id as string);}} onClick={e=>e.stopPropagation()} style={{width:16,height:16,accentColor:P.midGreen}}/>
                  <Ring val={sc} color={color} size={40} stroke={4}/>
                  <div style={{flex:1,minWidth:120}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <p style={{fontWeight:700,fontSize:15,color:P.text,margin:0}}>{r.company_name}</p>
                      {r.ticker&&<span style={{fontSize:10,color:P.midGreen,background:P.accentLight,padding:"2px 6px",borderRadius:4,border:`1px solid ${P.okBorder}`,fontWeight:600}}>{r.ticker}</span>}
                      {r.fiscal_year&&<span style={{fontSize:10,color:P.muted}}>FY{r.fiscal_year}</span>}
                    </div>
                    <div style={{display:"flex",gap:12,marginTop:4,flexWrap:"wrap"}}>
                      <span style={{fontSize:11,color:P.muted}}>{r.industry}</span>
                      <span style={{fontSize:11,color:P.muted}}>Score: {sc}/100</span>
                      <span style={{fontSize:11,color:P.muted}}>Grade: {gr}</span>
                      <span style={{fontSize:11,color:P.muted}}>{new Date(r.created_at as string).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}</span>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{background:color===C_OK?P.okBg:color===C_MID?P.midBg:P.warnBg,color,border:`1px solid ${color===C_OK?P.okBorder:color===C_MID?P.midBorder:P.warnBorder}`,borderRadius:999,padding:"4px 12px",fontSize:12,fontWeight:700}}>{st}</span>
                    <span style={{fontSize:24,fontWeight:800,color,minWidth:32,textAlign:"center"}}>{gr}</span>
                    <button onClick={e=>{e.stopPropagation();onDelete(r.id as string);}} style={{background:P.warnBg,border:`1px solid ${P.warnBorder}`,borderRadius:6,color:C_WARN,padding:"4px 8px",fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Compare({records,ids,onBack}: {records: FinancialRecord[]; ids: string[]; onBack: () => void}){
  const [a,b]=ids.map(id=>records.find(r=>r.id===id)).filter((r): r is FinancialRecord => r != null);
  if(!a||!b) return <div style={{color:P.muted}}>Select 2 records</div>;
  const metrics=Object.entries(METRICS);
  const colorA=C_OK, colorB="#2a6a8a";
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:24}}>
        <button onClick={onBack} style={{background:"transparent",border:"none",color:P.muted,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>← Back</button>
        <h2 style={{fontSize:18,fontWeight:700,color:P.text,margin:0}}>Head-to-Head Comparison</h2>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:20}}>
        {[{r:a,c:colorA},{r:b,c:colorB}].map(({r,c})=>(
          <div key={r.id as string} style={{background:P.card,border:`2px solid ${c}44`,borderRadius:14,padding:20,textAlign:"center",boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
            <Gauge pct={r._score||0} grade={r._grade||"—"}/>
            <p style={{fontSize:18,fontWeight:700,color:P.text,margin:"8px 0 2px"}}>{r.company_name}</p>
            <p style={{fontSize:12,color:P.muted,margin:0}}>{r.industry} · FY{r.fiscal_year}</p>
          </div>
        ))}
      </div>
      <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,overflow:"hidden",boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr style={{borderBottom:`1px solid ${P.border}`,background:P.card2}}>
              <th style={{padding:"12px 16px",textAlign:"left",fontSize:11,color:P.muted,fontWeight:600,textTransform:"uppercase"}}>Metric</th>
              <th style={{padding:"12px 16px",textAlign:"center",fontSize:13,color:colorA,fontWeight:700}}>{a.company_name}</th>
              <th style={{padding:"12px 16px",textAlign:"center",fontSize:13,color:colorB,fontWeight:700}}>{b.company_name}</th>
              <th style={{padding:"12px 16px",textAlign:"center",fontSize:11,color:P.muted,fontWeight:600}}>Winner</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map(([k,def],i)=>{
              const va=a[k] as number | null | undefined;
              const vb=b[k] as number | null | undefined;
              if(va==null&&vb==null) return null;
              const aWins=va!=null&&vb!=null&&(def.hib?va>vb:va<vb);
              const bWins=va!=null&&vb!=null&&(def.hib?vb>va:vb<va);
              return(
                <tr key={k} style={{background:i%2===0?P.card2:P.card,borderBottom:`1px solid ${P.border}`}}>
                  <td style={{padding:"10px 16px",fontSize:12,color:P.muted}}>{def.label}</td>
                  <td style={{padding:"10px 16px",textAlign:"center",fontSize:13,fontWeight:600,color:aWins?colorA:P.textSub}}>{fmtVal(va,def.unit)}</td>
                  <td style={{padding:"10px 16px",textAlign:"center",fontSize:13,fontWeight:600,color:bWins?colorB:P.textSub}}>{fmtVal(vb,def.unit)}</td>
                  <td style={{padding:"10px 16px",textAlign:"center",fontSize:11,color:aWins?colorA:bWins?colorB:P.dim}}>{aWins?"✓ "+(a.company_name as string).split(" ")[0]:bWins?"✓ "+(b.company_name as string).split(" ")[0]:"—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Detail({record, onEdit, onDelete, onBack}: {record: FinancialRecord; onEdit: () => void; onDelete: () => void; onBack: () => void}){
  const [activeTab,setActiveTab]=useState("overview");
  const st=record._status||"Unknown";
  const sc=record._score||0;
  const gr=record._grade||"—";
  const color=st==="Healthy"?C_OK:st==="Moderate"?C_MID:C_WARN;
  const bench=(BENCHMARKS[record.industry as keyof typeof BENCHMARKS]??{}) as Record<string, number>;
  const tabs=["overview","metrics","analysis","advanced","export"];

  return(
    <div>
      <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,marginBottom:16,boxShadow:"0 2px 8px rgba(0,0,0,0.06)"}}>
        <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",flexWrap:"wrap",gap:12,marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button onClick={onBack} style={{background:"transparent",border:"none",color:P.muted,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>← Back</button>
            <div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <h2 style={{fontSize:20,fontWeight:700,color:P.text,margin:0}}>{record.company_name}</h2>
                {record.ticker&&<span style={{fontSize:11,color:P.midGreen,background:P.accentLight,padding:"2px 8px",borderRadius:4,fontWeight:600,border:`1px solid ${P.okBorder}`}}>{record.ticker}</span>}
              </div>
              <p style={{color:P.muted,fontSize:13,margin:"2px 0 0"}}>{record.industry} · FY{record.fiscal_year}</p>
            </div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button onClick={onEdit} style={{background:P.card2,border:`1px solid ${P.border}`,borderRadius:8,color:P.textSub,padding:"7px 14px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>✏️ Edit</button>
            <button onClick={()=>exportCSV(record)} style={{background:P.card2,border:`1px solid ${P.border}`,borderRadius:8,color:P.textSub,padding:"7px 14px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>⬇️ Export CSV</button>
            <button onClick={onDelete} style={{background:P.warnBg,border:`1px solid ${P.warnBorder}`,borderRadius:8,color:C_WARN,padding:"7px 14px",fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>🗑 Delete</button>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}}>
          <Gauge pct={sc} grade={gr}/>
          <div style={{flex:1}}>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <span style={{background:color===C_OK?P.okBg:color===C_MID?P.midBg:P.warnBg,color,border:`1px solid ${color===C_OK?P.okBorder:color===C_MID?P.midBorder:P.warnBorder}`,borderRadius:999,padding:"5px 14px",fontSize:13,fontWeight:700}}>{st}</span>
              {(record._strengths||[]).slice(0,2).map((s: ScoreItem)=>(
                <span key={s.key} style={{background:P.okBg,color:C_OK,border:`1px solid ${P.okBorder}`,borderRadius:999,padding:"5px 12px",fontSize:11,fontWeight:600}}>✓ {s.label}</span>
              ))}
              {(record._warnings||[]).slice(0,2).map((w: ScoreItem)=>(
                <span key={w.key} style={{background:P.warnBg,color:C_WARN,border:`1px solid ${P.warnBorder}`,borderRadius:999,padding:"5px 12px",fontSize:11,fontWeight:600}}>⚠ {w.label}</span>
              ))}
            </div>
            <div style={{marginTop:10,background:P.border,borderRadius:999,height:8}}>
              <div style={{height:8,borderRadius:999,background:color,width:`${sc}%`,transition:"width 1s"}}/>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
              <span style={{fontSize:10,color:P.dim}}>0</span>
              <span style={{fontSize:10,color:P.dim}}>Financial Health Score: {sc}/100</span>
              <span style={{fontSize:10,color:P.dim}}>100</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{display:"flex",gap:2,background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:4,marginBottom:16,boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setActiveTab(t)}
            style={{flex:1,background:activeTab===t?P.midGreen:"transparent",border:"none",borderRadius:8,color:activeTab===t?"#ffffff":P.muted,padding:"7px 4px",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",textTransform:"capitalize"}}>
            {t}
          </button>
        ))}
      </div>

      {activeTab==="overview"&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:10}}>
            {Object.entries(METRICS).filter(([k])=>["current_ratio","debt_to_equity","return_on_equity","net_profit_margin","operating_margin","return_on_assets"].includes(k)).map(([k,def])=>(
              <MCard key={k} k={k} val={record[k] as number | null | undefined} def={def} bench={bench[k]} compact={false}/>
            ))}
          </div>
          <RadarChart m={record} industry={record.industry||"Technology"}/>
          <Waterfall m={record}/>
        </div>
      )}

      {activeTab==="metrics"&&(
        <div>
          {CATS.map(cat=>{
            const catMetrics=Object.entries(METRICS).filter(([,d])=>d.cat===cat);
            return(
              <div key={cat} style={{marginBottom:20}}>
                <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 10px"}}>{cat}</p>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10}}>
                  {catMetrics.map(([k,def])=>(
                    <MCard key={k} k={k} val={record[k] as number | null | undefined} def={def} bench={bench[k]} compact={true}/>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab==="analysis"&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <AIInsight record={record} industry={record.industry||"Technology"}/>
          <DuPont m={record}/>
          {(record._warnings?.length ?? 0)>0&&(
            <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
              <p style={{fontSize:11,color:C_WARN,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 14px"}}>Risk Flags</p>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {(record._warnings??[]).map((w: ScoreItem,i: number)=>(
                  <div key={i} style={{background:P.warnBg,border:`1px solid ${P.warnBorder}`,borderRadius:10,padding:"12px 16px"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                      <div>
                        <p style={{fontWeight:700,fontSize:13,color:C_WARN,margin:0}}>⚠️ {w.label}</p>
                        <p style={{fontSize:11,color:P.muted,margin:"4px 0 0"}}>Current: {fmtVal(w.val,w.def.unit)} · Healthy threshold: {fmtVal(w.def.green,w.def.unit)}</p>
                      </div>
                      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                        {[{l:"🟢 Healthy",v:"≥"+w.def.green,bg:P.okBg,bd:P.okBorder,c:C_OK},{l:"🟡 Moderate",v:"~"+w.def.yellow,bg:P.midBg,bd:P.midBorder,c:C_MID},{l:"🔴 Warning",v:"<"+w.def.yellow,bg:P.warnBg,bd:P.warnBorder,c:C_WARN}].map(t=>(
                          <span key={t.l} style={{fontSize:10,fontWeight:600,padding:"2px 8px",borderRadius:999,background:t.bg,color:t.c,border:`1px solid ${t.bd}`}}>{t.l}: {t.v}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab==="advanced"&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <ZScore m={record}/>
          <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:24,boxShadow:"0 1px 4px rgba(0,0,0,0.05)"}}>
            <p style={{fontSize:11,color:P.midGreen,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",margin:"0 0 14px"}}>Raw Financial Data</p>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <tbody>
                {ALL_FIELDS.map(({k,label},i)=>(
                  <tr key={k} style={{background:i%2===0?P.card2:P.card}}>
                    <td style={{padding:"9px 14px",fontSize:12,color:P.muted}}>{label}</td>
                    <td style={{padding:"9px 14px",fontSize:12,fontWeight:600,color:record[k]!=null?P.textSub:P.dim,textAlign:"right"}}>
                      {record[k]!=null?Number(record[k]).toLocaleString():"—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab==="export"&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <p style={{color:P.muted,fontSize:14,margin:0}}>Export your analysis in multiple formats.</p>
          {[
            {label:"Export All Metrics as CSV",desc:"All calculated ratios and raw financials",action:()=>exportCSV(record),color:C_OK,bg:P.okBg,bd:P.okBorder},
            {label:"Copy JSON to Clipboard",desc:"Full record as JSON for programmatic use",action:()=>navigator.clipboard.writeText(JSON.stringify(record,null,2)),color:P.muted,bg:P.card2,bd:P.border},
          ].map(item=>(
            <div key={item.label} style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:12,padding:"18px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 1px 3px rgba(0,0,0,0.04)"}}>
              <div>
                <p style={{fontWeight:600,fontSize:14,color:P.text,margin:0}}>{item.label}</p>
                <p style={{fontSize:12,color:P.muted,margin:"3px 0 0"}}>{item.desc}</p>
              </div>
              <button onClick={item.action} style={{background:item.bg,border:`1px solid ${item.bd}`,borderRadius:8,color:item.color,padding:"8px 16px",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Download ↗</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App(){
  const [records,setRecords]=useState<FinancialRecord[]>(()=>load());
  const [view,setView]=useState("list");
  const [active,setActive]=useState<FinancialRecord | null>(null);
  const [compareIds,setCompareIds]=useState<string[]>([]);
  const [confirmDel,setConfirmDel]=useState<string | null>(null);

  function persist(r: FinancialRecord[]){setRecords(r);save(r);}
  function handleSave(computed: FinancialRecord, scoreData: ScoreData){
    const full={...computed,_score:scoreData.score,_status:scoreData.status,_grade:scoreData.grade,_warnings:scoreData.warnings,_strengths:scoreData.strengths};
    const existing=records.find((r: FinancialRecord)=>r.id===full.id);
    const next=existing?records.map((r: FinancialRecord)=>r.id===full.id?full:r):[full,...records];
    persist(next); setActive(full); setView("detail");
  }
  function handleDelete(id: string){
    persist(records.filter((r: FinancialRecord)=>r.id!==id));
    setConfirmDel(null); setView("list"); setActive(null);
  }

  useEffect(()=>{
    const style=document.createElement("style");
    style.textContent=`@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.4;transform:scale(0.8)}}`;
    document.head.appendChild(style);
    return ()=>{document.head.removeChild(style);};
  },[]);

  return(
    <div style={{minHeight:"100vh",background:P.bg,color:P.text,fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"}}>
      {/* Dark green nav banner */}
      <div style={{background:P.navBg,borderBottom:`2px solid ${P.navBorder}`,padding:"0 24px",display:"flex",alignItems:"center",gap:12,height:56,position:"sticky",top:0,zIndex:10}}>
        <div onClick={()=>setView("list")} style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
          <svg width="32" height="32" viewBox="0 0 40 40" fill="none">
            <rect x="2" y="26" width="5" height="10" rx="1" fill="rgba(255,255,255,0.3)"/>
            <rect x="9" y="20" width="5" height="16" rx="1" fill="rgba(255,255,255,0.5)"/>
            <rect x="16" y="13" width="5" height="23" rx="1" fill="rgba(255,255,255,0.7)"/>
            <rect x="23" y="7" width="5" height="29" rx="1" fill="rgba(255,255,255,0.9)"/>
            <polyline points="4,27 11,21 18,14 25,8" stroke="#86efac" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            <circle cx="29" cy="29" r="7.5" stroke="white" strokeWidth="2.2" fill="none"/>
            <line x1="34.5" y1="34.5" x2="38.5" y2="38.5" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <polyline points="25,31 27.5,28.5 30,30 33,26" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
          <div>
            <span style={{fontWeight:800,fontSize:16,color:"#ffffff",letterSpacing:"0.02em"}}>equiparse</span>
            <span style={{fontSize:9,color:"rgba(255,255,255,0.5)",marginLeft:8,letterSpacing:"0.12em"}}>PRO</span>
          </div>
        </div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
          <span style={{background:"rgba(255,255,255,0.12)",color:"rgba(255,255,255,0.85)",border:"1px solid rgba(255,255,255,0.2)",borderRadius:999,padding:"2px 10px",fontSize:11,fontWeight:600}}>{records.length} records</span>
          {view!=="new"&&<button onClick={()=>{setActive(null);setView("new");}} style={{background:"rgba(255,255,255,0.15)",border:"1px solid rgba(255,255,255,0.25)",borderRadius:8,color:"#ffffff",padding:"6px 14px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>＋ New</button>}
        </div>
      </div>

      <div style={{maxWidth:860,margin:"0 auto",padding:"28px 20px"}}>
        {view==="list"    && <List records={records} onNew={()=>{setActive(null);setView("new");}} onView={(r: FinancialRecord)=>{setActive(r);setView("detail");}} onDelete={(id: string)=>setConfirmDel(id)} onCompare={(ids: string[])=>{setCompareIds(ids);setView("compare");}}/>}
        {view==="new"     && <Form onSave={handleSave} onCancel={()=>setView("list")}/>}
        {view==="detail"  && active && <Detail record={active} onEdit={()=>setView("edit")} onDelete={()=>setConfirmDel(active.id as string)} onBack={()=>setView("list")}/>}
        {view==="edit"    && active && <Form initial={active} onSave={handleSave} onCancel={()=>setView("detail")}/>}
        {view==="compare" && <Compare records={records} ids={compareIds} onBack={()=>setView("list")}/>}
      </div>

      {confirmDel&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.35)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:50}}>
          <div style={{background:P.card,border:`1px solid ${P.border}`,borderRadius:14,padding:28,maxWidth:340,width:"90%",boxShadow:"0 8px 32px rgba(0,0,0,0.12)"}}>
            <p style={{fontWeight:700,fontSize:16,color:P.text,marginBottom:8}}>Delete this analysis?</p>
            <p style={{color:P.muted,fontSize:13,marginBottom:22}}>This action cannot be undone.</p>
            <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
              <button onClick={()=>setConfirmDel(null)} style={{background:P.card2,border:`1px solid ${P.border}`,borderRadius:8,color:P.muted,padding:"8px 16px",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>Cancel</button>
              <button onClick={()=>handleDelete(confirmDel)} style={{background:P.warnBg,border:`1px solid ${P.warnBorder}`,borderRadius:8,color:C_WARN,padding:"8px 16px",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
