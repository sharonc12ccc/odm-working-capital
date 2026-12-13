import './style.css'
import rows from '../data/metrics.json'
import mark from '../mark.svg'
import {
  companies,
  simulate,
  formatPercent as pct,
  formatCurrencyTWD as money,
  accounting,
} from './model'
import { draw } from './charts'
import { insights } from './insights'

const $ = (s) => document.querySelector(s)
const dialog = $('dialog')
let en = false,
  year = 0,
  sort = 'year',
  order = -1,
  company = '2317',
  delta = [0, 0, 0]
const t = (zh, eng) => (en ? eng : zh)
const name = (id) => companies.find((c) => c[0] === id)[en ? 2 : 1]
const paths = {
  export: 'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close: 'M5 5l14 14M5 19 19 5',
  globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  chart: 'M3 20V4m0 16h18M8 15v-4m5 4V5m5 10V8',
  calc: 'M5 2h14v20H5zM8 6h8M9 11h.5m5 0h.5M9 15h.5m5 0h.5M9 18h.5m5 0h.5',
  calendar: 'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  db: 'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
}
const icon = (k) =>
  `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const badge = (id) =>
  `<i style="background:${companies.find((c) => c[0] === id)[3]}"></i>${name(id)}`
const baseline = (id) => rows.find((r) => r.year === 2025 && r.company === id)
const keys = ['revenue', 'fcf', 'ccc', 'current']
const options = [
  [],
  [],
  ['ccc', 'dio', 'dso', 'dpo'],
  ['current', 'quick', 'debt'],
]
const labels = () => ({
  company: t('公司', 'Company'),
  year: t('年度', 'Year'),
  revenue: t('合併營收', 'Revenue'),
  yoy: 'YoY',
  fcf: t('自由現金流', 'FCF'),
  current: t('流動比率', 'Current ratio'),
  quick: t('速動比率', 'Quick ratio'),
  dio: 'DIO',
  dso: 'DSO',
  dpo: 'DPO',
  ccc: 'CCC',
  debt: t('負債比率', 'Debt ratio'),
})
const days = () => t('天', 'days')
const metric = (k) =>
  ({
    dio: t('存貨天期', 'Inventory days'),
    dso: t('應收天期', 'Receivable days'),
    dpo: t('應付天期', 'Payable days'),
    ccc: t('現金週轉天數', 'Cash conversion cycle'),
  })[k]
const unit = (k) =>
  ['revenue', 'fcf'].includes(k) ? 'TWD bn' : metric(k) ? days() : '%'
function card([id, , , color]) {
  const r = baseline(id)
  return `<article style="border-top:3px solid ${color}">
 <div class="row"><h2>${name(id)} <small>${id}.TW</small></h2><span class="fy">FY 2025</span></div>
 <div class="label">${labels().revenue}</div>
 <div class="balance">${money(r.revenue)} <span class="gain">↑ ${pct(r.yoy)} YoY</span></div>
 <div class="pair"><div>${labels().fcf} (FCF)<strong>${money(r.fcf)}</strong></div><div>${t('現金週轉天數', 'Cash cycle')} (CCC)<strong>${accounting(r.ccc)} ${days()}</strong></div></div></article>`.replace(
    'FCF (FCF)',
    'Free cash flow',
  )
}
function panel(i, modal = false) {
  const k = keys[i]
  const title = [
    t('合併營收與年增率', 'Revenue & YoY growth'),
    t('自由現金流（FCF）', 'Free cash flow (FCF)'),
    t('營運資金效率拆解', 'Working capital efficiency'),
    t('短期償債與財務槓桿', 'Liquidity & leverage'),
  ][i]
  const action = modal ? t('關閉', 'Close') : t('放大圖表', 'Expand chart')
  return `<section><div class="row"><h2>${title}</h2><button class="expand" aria-label="${action}" title="${action}" data-panel="${i}">${icon(modal ? 'close' : 'expand')}</button></div>
 ${
   i < 2
     ? `<div class="caption">${i ? t('單位：TWD bn，負值以括號表示', 'TWD bn · Negative values in parentheses') : t('營收（TWD bn）／ 年增率（YoY）', 'Revenue (TWD bn) / YoY growth (%)')}</div>`
     : `<div class="tabs">${options[i].map((o) => `<button data-chart="${i}" data-key="${o}" aria-pressed="${k === o}">${labels()[o]}</button>`).join('')}</div>`
 }
 <div class="legend">${companies.map(([id]) => `<span>${badge(id)}</span>`).join('')}${i >= 2 ? `<small>${metric(k) || labels()[k]} (${unit(k)})</small>` : ''}</div>
 <div class="plot" data-key="${k}"></div></section>`
}
function charts() {
  const observer = new ResizeObserver((entries) =>
    entries.forEach(({ target }) => draw(target, target.dataset.key, en)),
  )
  return () => {
    observer.disconnect()
    document.querySelectorAll('.plot').forEach((el) => observer.observe(el))
  }
}
const redraw = charts()
function expand(i) {
  dialog.innerHTML = panel(i, true)
  dialog.showModal()
  redraw()
}
const filtered = () =>
  rows
    .filter((r) => !year || year === r.year)
    .sort((a, b) => order * (a[sort] - b[sort]))
const format = (r, k) =>
  k === 'company'
    ? badge(r.company)
    : k === 'year'
      ? r.year
      : metric(k)
        ? accounting(r[k])
        : ['revenue', 'fcf'].includes(k)
          ? money(r[k])
          : pct(r[k])
function table() {
  const cols = Object.keys(labels())
  $('#table').innerHTML =
    `<div class="row"><h2>${t('核心財務指標比較', 'Financial metrics')}</h2>
 <select aria-label="${labels().year}">${[0, 2025, 2024, 2023].map((y) => `<option value="${y}" ${year === y ? 'selected' : ''}>${y || t('全部年度', 'All years')}</option>`).join('')}</select></div>
 <div class="scroll"><table><thead><tr>${cols.map((k) => `<th aria-sort="${sort !== k ? 'none' : order === 1 ? 'ascending' : 'descending'}"><button data-sort="${k}">${labels()[k]}${sort === k ? (order === 1 ? ' ↑' : ' ↓') : ' ↕'}</button></th>`).join('')}</tr></thead>
 <tbody>${filtered()
   .map(
     (r) => `<tr>${cols.map((k) => `<td>${format(r, k)}</td>`).join('')}</tr>`,
   )
   .join('')}</tbody></table></div>
 <p>${t('DIO、DSO、DPO、CCC 單位為天。緯創預付款取自附註。廣達未單列預付款，速動比率按預付款為零估算，可能偏高。', 'Cycle metrics in days. Wistron uses note disclosures. Quanta does not itemize prepayments. Assuming zero may overstate its quick ratio.')}</p>`
  $('select').onchange = (e) => {
    year = +e.target.value
    table()
  }
}
function download() {
  const head = Object.entries(labels()).map(
    ([k, v]) =>
      v +
      (['company', 'year'].includes(k)
        ? ''
        : ` (${unit(k) === 'TWD bn' ? t('TWD 仟元', 'TWD thousands') : unit(k)})`),
  )
  const lines = filtered().map((r) =>
    Object.keys(labels()).map((k) =>
      k === 'company' ? name(r.company) + ' ' + r.company + '.TW' : r[k],
    ),
  )
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(
      ['\uFEFF' + [head, ...lines].map((row) => row.join(',')).join('\r\n')],
      { type: 'text/csv' },
    ),
  )
  a.download = 'ODM-' + (year || '2023-2025') + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function analysis() {
  return `<div class="intro"><div><h1>${t('台灣三大 ODM 廠營運資金效率分析', 'Taiwan’s Top 3 ODMs · Working Capital Efficiency')}</h1>
 <div class="meta">${icon('calendar')} 2023 – 2025 <b></b>${icon('db')} ${t('公開資訊觀測站（MOPS）合併財報', 'MOPS consolidated statements')}<b></b> TWD</div></div>
 <button class="outline" id="export">${icon('export')}${t('匯出 CSV', 'Export CSV')}</button></div>
 <div class="cards">${companies.map(card).join('')}</div>
 <div class="grid">${keys.map((_, i) => panel(i)).join('')}</div>
 <section id="table"></section>
 <section><h2>${t('投資洞察', 'Executive Insights')}</h2><div class="insights">${insights(en)}</div></section>`
}
function simulator() {
  const r = baseline(company)
  return `<div class="intro"><div><h1>${t('旺季營運週轉金需求試算', 'Peak-season working capital simulator')}</h1>
 <div class="meta">FY 2025 <b></b> ${t('固定營收與毛利率，調整週轉天數', 'Adjust days at constant sales and gross margin')}</div></div>
 <button class="outline" id="reset">${icon('reset')}${t('重設天數', 'Reset days')}</button></div>
 <div class="tabs firms">${companies.map(([id]) => `<button data-id="${id}" aria-pressed="${company === id}">${badge(id)} · ${id}.TW</button>`).join('')}</div>
 <div class="grid"><section class="controls"><h2>${t('調整週轉天數', 'Cycle assumptions')}</h2>
 <p>${labels().revenue} ${money(r.revenue)}　 ${t('毛利率', 'Gross margin')} ${pct(r.grossMargin * 100)}</p>
 ${['dio', 'dso', 'dpo']
   .map(
     (
       k,
       i,
     ) => `<label><span class="row">${metric(k)} (${k.toUpperCase()}) <strong></strong></span>
 <input type="range" min="-30" max="30" step="1" value="${delta[i]}"><span class="row"><small>−30</small><output></output><small>+30</small></span></label>`,
   )
   .join('')}</section>
 <section aria-live="polite" id="result"></section></div>
 <section><h2>${t('試算公式', 'Method')}</h2><p>CCC = DIO + DSO − DPO</p><p>${t('營運週轉金 = 營收 ×（1 − 毛利率）× 現金週轉天數 ÷ 365', 'Working capital = Revenue × (1 − gross margin) × CCC ÷ 365')}</p>
 <p>${t('延長付款天期可降低資金需求。負值表示模型下供應商信用可覆蓋營運週期。', 'Longer payment terms reduce funding needs. A negative balance indicates supplier credit covers the modeled cycle.')}</p></section>`
}
function update() {
  const r = baseline(company)
  const { days: d, base, adjusted, change } = simulate(r, delta)
  document.querySelectorAll('input').forEach((el, i) => {
    const v = r[['dio', 'dso', 'dpo'][i]]
    el.oninput = () => {
      delta[i] = +el.value
      update()
    }
    el.parentNode.querySelector('strong').textContent =
      (delta[i] > 0 ? '+' : '') + delta[i] + ' ' + days()
    el.nextElementSibling.querySelector('output').textContent =
      accounting(v) + ' → ' + accounting(v + delta[i]) + ' ' + days()
  })
  $('#result').innerHTML =
    `<h2>${t('週轉金需求變化', 'Change in funding needs')}</h2>
 <div class="amount">${change > 0 ? '+ ' : ''}${money(change)}</div>
 <p>${change === 0 ? t('與基準相同', 'Unchanged') : change > 0 ? t('需增加資金', 'Additional funding required') : t('可釋放資金', 'Funding released')}</p>
 <table><thead><tr><th>FY 2025</th><th>CCC (${days()})</th><th>${t('營運週轉金', 'Working capital')}</th></tr></thead>
 <tbody><tr><td>${t('基準', 'Baseline')}</td><td>${accounting(r.ccc)}</td><td>${money(base)}</td></tr>
 <tr><td>${t('調整後', 'Adjusted')}</td><td>${accounting(d)}</td><td>${money(adjusted)}</td></tr></tbody></table>
 <p>${t('CCC 每增加一天，需增加', 'Each extra CCC day requires')} ${money((r.revenue * (1 - r.grossMargin)) / 365)}</p>`
}
function render() {
  const sim = location.hash === '#simulator'
  document.documentElement.lang = en ? 'en' : 'zh-Hant-TW'
  document.title = t(
    '台灣三大 ODM 廠營運資金效率分析與週轉金試算系統',
    'Taiwan Top 3 ODM Working Capital Efficiency analysis & working capital simulator',
  )
  $('header').innerHTML =
    `<div class="wrap"><div class="brand"><img src="${mark}" alt="">ODM Research</div>
 <nav><a href="#analysis" class="${sim ? '' : 'active'}">${icon('chart')}${t('營運分析', 'Analysis')}</a><a href="#simulator" class="${sim ? 'active' : ''}">${icon('calc')}${t('週轉金試算', 'Simulator')}</a></nav>
 <div class="lang">${icon('globe')}<button aria-pressed="${!en}" data-lang="zh">繁體中文</button> / <button aria-pressed="${en}" data-lang="en">EN</button></div></div>`
  $('main').innerHTML = sim ? simulator() : analysis()
  $('footer').innerHTML =
    `<div class="wrap">${t('資料來源：公開資訊觀測站 2022–2025 年合併財報。2022 年為期初基準，週轉天數採期初與期末平均餘額及 365 天計算。', 'Source: MOPS consolidated filings, 2022–2025. FY 2022 provides opening balances. Cycle metrics use two-point averages and 365 days.')}<br>${t('應收、應付帳款含單列關係人。FCF 為營業現金流減購置不動產、廠房及設備支出。試算採未四捨五入數值。', 'Trade balances include separately disclosed related parties. FCF deducts PP&E purchases from operating cash flow. Calculations use unrounded inputs.')}</div>`
  if (sim) update()
  else {
    table()
    redraw()
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const { lang, panel: index, chart, key, id, sort: k } = b.dataset
  if (lang) {
    en = lang === 'en'
    render()
  }
  if (index !== undefined) dialog.open ? dialog.close() : expand(+index)
  if (chart !== undefined) {
    keys[chart] = key
    document.querySelectorAll('.grid section')[chart].outerHTML = panel(+chart)
    if (dialog.open) dialog.innerHTML = panel(+chart, true)
    redraw()
  }
  if (k) {
    order = sort === k ? -order : 1
    sort = k
    table()
  }
  if (b.id === 'export') download()
  if (id || b.id === 'reset') {
    company = id || company
    delta = [0, 0, 0]
    render()
  }
})

window.onhashchange = () => {
  dialog.close()
  render()
  window.scrollTo(0, 0)
}
render()
