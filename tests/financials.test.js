import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { simulate, formatCurrencyTWD, formatPercent } from '../src/model.js'
const data = (name) =>
  JSON.parse(
    readFileSync(new URL('../data/' + name + '.json', import.meta.url)),
  )
const rows = data('metrics'),
  raw = data('raw')
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
test('units and rounding', () => {
  assert.equal(formatCurrencyTWD(-1234567000), 'TWD (1,234.6) bn')
  assert.equal(formatCurrencyTWD(2500), 'TWD 2.5 mn')
  assert.equal(formatPercent(107.6), '108%')
})
test('compare every observation with the two original years', () => {
  assert.equal(raw.length, 12)
  assert.equal(rows.length, 9)
  for (const r of rows) {
    const [p, c] = [r.year - 1, r.year].map((y) =>
      raw.find((x) => x.year === y && x.company === r.company),
    )
    const ar = (x) => x.arNet + x.arRelated,
      ap = (x) => x.apTrade + x.apRelated
    const n = data('notes').wistronPrepayments[r.year]
    const prepaid =
      c.company === '3231' ? n.royalties + n.other : (c.prepayments ?? 0)
    close(r.yoy, (c.revenue / p.revenue - 1) * 100)
    close(r.fcf, c.ocf - Math.abs(c.capex))
    close(r.dio, (182.5 * (p.inventory + c.inventory)) / c.cogs)
    close(r.dso, (182.5 * (ar(p) + ar(c))) / c.revenue)
    close(r.dpo, (182.5 * (ap(p) + ap(c))) / c.cogs)
    close(r.ccc, r.dio + r.dso - r.dpo)
    close(r.current, (100 * c.currentAssets) / c.currentLiabilities)
    close(
      r.quick,
      (100 * (c.currentAssets - c.inventory - prepaid)) / c.currentLiabilities,
    )
    close(r.debt, (100 * c.totalLiabilities) / c.totalAssets)
    for (const v of [
      [0, 0, 0],
      [1, 2, 3],
      [-30, -30, 30],
      [30, 30, -30],
      [0, 0, 1],
    ]) {
      const s = simulate(r, v)
      close(s.base, (r.ccc * c.cogs) / 365)
      close(s.adjusted, ((r.ccc + v[0] + v[1] - v[2]) * c.cogs) / 365)
      close(s.adjusted - s.base, s.change)
    }
  }
})
