export const companies = [
  ['2317', '鴻海', 'Hon Hai', '#0A3254'],
  ['2382', '廣達', 'Quanta', '#6BA4D0'],
  ['3231', '緯創', 'Wistron', '#76A73C'],
]
export const number = (value, digits = 1) =>
  Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
export const accounting = (value, digits = 1) =>
  value < 0 ? '(' + number(value, digits) + ')' : number(value, digits)
export function formatCurrencyTWD(thousands) {
  const bn = Math.abs(thousands) >= 1e6
  return (
    'TWD ' + accounting(thousands / (bn ? 1e6 : 1e3)) + (bn ? ' bn' : ' mn')
  )
}
export const formatPercent = (value) =>
  (value < 0 ? '-' : '') + number(value, 0) + '%'
export function simulate(row, [dio, dso, dpo]) {
  const daily = (row.revenue * (1 - row.grossMargin)) / 365
  const delta = dio + dso - dpo
  return {
    days: row.ccc + delta,
    base: daily * row.ccc,
    adjusted: daily * (row.ccc + delta),
    change: daily * delta,
  }
}
