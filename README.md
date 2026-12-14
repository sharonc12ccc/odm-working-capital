# Taiwan Top 3 ODM Working Capital Efficiency analysis & working capital simulator

**English** · [繁體中文](README.zh-TW.md)

![FY 2025 comparison and three-year financial charts](docs/preview.svg)

[Preview the simulator](docs/simulator.svg)

## Description

A bilingual interactive working capital analyzer for Taiwan’s top 3 ODMs, featuring peak-season stress simulation.

Compare Hon Hai (2317.TW), Quanta (2382.TW) and Wistron (3231.TW) during 2023–2025. FY 2022 supplies opening balances and prior sales. Explore the chart tabs, expand charts, sort the nine observations and export the selected years. The simulator resets day changes when switching companies. Changing language preserves the scenario.

## Financial definitions

All source amounts are in TWD thousands. Average means (previous Dec 31 + current Dec 31) / 2. Costs are positive. Percentages below use percentage points except gross margin, which is a fraction.

| Metric | Calculation |
|---|---|
| Revenue YoY | (revenue − previous revenue) / previous revenue × 100 |
| Free cash flow | Operating cash flow − abs(PP&E purchases) |
| Current ratio | Current assets / current liabilities × 100 |
| Quick ratio | (Current assets − inventory − prepayments) / current liabilities × 100 |
| DIO | 365 / (cost of sales / average inventory) |
| DSO | 365 / (revenue / average receivables) |
| DPO | 365 / (cost of sales / average payables) |
| CCC | DIO + DSO − DPO |
| Debt ratio | Total liabilities / total assets × 100 |
| Gross margin | 1 − cost of sales / revenue |
| Working capital | Revenue × (1 − gross margin) × CCC / 365 |

One extra inventory or collection day adds one day of cost. One extra payment day releases the same amount. The scenario holds FY 2025 sales and margin constant. It estimates funding needs, excluding interest and financing terms. The model uses full precision. Display amounts switch at TWD 1 bn. CSV amounts retain TWD thousands.

## Architecture

```mermaid
flowchart LR
  M[MOPS annual filings] -->|optional refresh| R[raw.json]
  N[Annual PDF notes] --> S[notes.json]
  R --> P[Python financials.py]
  S --> P
  P --> J[metrics.json]
  J --> V[Vite static build]
  U[Bilingual UI and simulator] --> V
  V --> A[GitHub Actions]
  A --> G[Public GitHub Pages]
```
