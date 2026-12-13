import {
  companies,
  accounting,
  formatPercent,
  formatCurrencyTWD,
} from './model'
import rows from '../data/metrics.json'

export function draw(container, key, lang) {
  const bar = ['revenue', 'fcf'].includes(key)
  const pct = ['quick', 'debt', 'current'].includes(key)
  const width = Math.max(260, container.clientWidth)
  const small = width < 440
  const height = container.closest('dialog') ? 400 : small ? 225 : 255
  const left = bar ? 46 : 40,
    right = bar ? 4 : 26
  const [min, max, step] = {
    revenue: [0, 10000, 2000],
    fcf: [-200, 400, 100],
    current: [100, 175, 15],
    quick: [60, 135, 15],
    debt: [50, 90, 10],
  }[key] || [30, 100, 10]
  const y = (v) => 12 + ((height - 48) * (max - v)) / (max - min)
  const gap = (width - left - right) / (bar ? 3 : 2)
  const x = (i) => left + gap * (bar ? i + 0.5 : i)
  const bw = Math.min(gap * 0.235, 36)
  const text = (a, b, s, anchor = 'middle', cls = '') =>
    `<text x="${a}" y="${b}" text-anchor="${anchor}" class="${cls}">${s}</text>`
  let svg = ''
  for (let i = min; i <= max; i += step) {
    svg += `<path d="M${left} ${y(i)}H${width - right}" stroke="${i ? '#E2E8F0' : '#8997a4'}"/>`
    svg += text(left - 8, y(i) + 4, accounting(i, 0) + (pct ? '%' : ''), 'end')
  }
  const years = [2023, 2024, 2025]
  years.forEach((yr, i) => (svg += text(x(i), height - 9, yr)))
  const tips = []
  companies.forEach(([id, zh, en, color], j) => {
    let path = '',
      marks = ''
    years.forEach((yr, i) => {
      const row = rows.find((r) => r.company === id && r.year === yr)
      const value = row[key] / (bar ? 1e6 : 1)
      const cx = x(i) + (bar ? (j - 1) * (bw + 3) : 0),
        cy = y(value)
      let title = bar
        ? formatCurrencyTWD(row[key])
        : pct
          ? formatPercent(value)
          : value.toFixed(1) + (lang ? ' days' : ' 天')
      if (key === 'revenue') title += ' · YoY ' + formatPercent(row.yoy)
      tips.push(`${lang ? en : zh} ${yr} · ${title}`)
      marks += `<g tabindex="0" data-tip="${tips.length - 1}" aria-label="${tips.at(-1)}">`
      if (bar) {
        marks += `<rect fill="${color}" x="${cx - bw / 2}" y="${Math.min(cy, y(0))}" width="${bw}" height="${Math.abs(cy - y(0))}"/>`
        const label =
          key === 'revenue'
            ? (row.yoy > 0 ? '+' : '') + formatPercent(row.yoy)
            : accounting(value, 0)
        marks += text(
          cx,
          cy +
            (value < 0 ? 15 : -7) +
            (width < 390 && j === 2 ? (value < 0 ? 12 : -12) : 0),
          label,
          'middle',
          'data',
        )
      } else {
        path += (i ? 'L' : 'M') + cx + ' ' + cy
        marks += `<circle cx="${cx}" cy="${cy}" r="5" fill="${color}" stroke="white" stroke-width="1.5"/>`
      }
      marks += '</g>'
    })
    svg +=
      (bar
        ? ''
        : `<path d="${path}" stroke="${color}" stroke-width="2.7" fill="none"/>`) +
      marks
  })
  container.innerHTML = `<svg width="100%" height="${height}" class="${small ? 'small' : ''}">${svg}</svg><output hidden></output>`
  const tip = container.lastElementChild
  for (const node of container.querySelectorAll('g')) {
    node.onpointerenter = node.onfocus = () => {
      tip.textContent = tips[node.dataset.tip]
      tip.hidden = false
      const b = node.getBBox()
      tip.style.left =
        Math.max(
          0,
          Math.min(
            width - tip.offsetWidth,
            b.x + b.width / 2 - tip.offsetWidth / 2,
          ),
        ) + 'px'
      tip.style.top = b.y - 39 + 'px'
    }
    node.onpointerleave = node.onblur = () => (tip.hidden = true)
  }
}
