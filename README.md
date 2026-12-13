# Taiwan Top 3 ODM Working Capital Efficiency analysis & working capital simulator

**English** · [繁體中文](README.zh-TW.md)

**Website** — `https://YOUR_USERNAME.github.io/odm-working-capital/` (placeholder until deployment). Share the published URL or append `#simulator` for the calculator. Public GitHub Pages serves a static bundle with no login, server wake-up, external fonts or runtime data requests.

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

## Open locally in VS Code

Use Node.js 22.12+ on the 22.x line or Node 24 LTS. Open the folder containing package.json with **File → Open Folder**. In **Terminal → New Terminal** run

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Stop with Ctrl+C. To check the production bundle run

```sh
npm test
npm run build
npm run preview
```

Use the HTTP preview URL. Opening dist/index.html directly via file URLs can block ES modules.

## Publish once, then deploy on push

1. Create an empty public repository named `odm-working-capital` on GitHub. Leave the README, license and .gitignore options unchecked. Copy the description above into About.
2. Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**. If settings require an initial commit, push first, then choose the source and rerun the workflow.
3. In the project terminal replace YOUR_USERNAME and authenticate with GitHub when prompted.

```sh
git init -b main
git add .
git commit -m "Publish bilingual ODM working capital dashboard"
git remote add origin https://github.com/YOUR_USERNAME/odm-working-capital.git
git push -u origin main
```

4. Check **Actions → Deploy GitHub Pages**. Open the deployment URL in a private window, test both languages and the calculator, then put the verified URL in About and both READMEs. Subsequent pushes to main test, build and publish dist automatically.

[Vite](https://vite.dev/guide/static-deploy.html) uses `base: './'` here. Relative assets and hash navigation support a repository subpath, custom domain or renamed repository without changing the config. [GitHub Pages deployment guide](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically).

## Data lineage and reproduction

- [Raw data and 12 direct MOPS filing URLs](data/raw.json) contain annual consolidated balance sheets, income and cash flow statements. Each year uses that filing’s current-year column. Quanta’s 2024 operating cash flow is (35,330,305) in its own filing versus (39,515,916) in the following filing’s comparative column. Historical values are frozen to the original year.
- [PDF note extracts](data/notes.json) list PDF page numbers, filenames and figures from the [TWSE document archive](https://doc.twse.com.tw/server-java/t57sb01?step=1&co_id=3231&year=114&seamon=4&mtype=A). Search by company, ROC year 112 or 114, quarter 4, consolidated AI1. Wistron uses current prepaid royalties and other prepayments in notes 6(15) and 6(17). Hon Hai uses line 1410. Quanta does not separately disclose 1410. Zero is assumed and its quick ratio may be overstated. Missing statement lines remain null in raw.json.
- Trade balances combine 1170 + 1180 and 2170 + 2180 when separately reported. PP&E cash purchases use B02700. See [account mapping](scripts/financials.py). Inventory composition uses 2025 notes 6(8) for Hon Hai (before allowance) and 6(7) for Quanta and Wistron.
- Python 3.10+ requires only the standard library. Run `python3 scripts/financials.py` offline to regenerate [metrics](data/metrics.json), then `npm test`. To refresh statements with curl, run `python3 scripts/financials.py --fetch`. Review source changes and manually check the PDF figures and commentary in src/insights.js before updating the snapshot. Builds use committed JSON and never contact MOPS.
