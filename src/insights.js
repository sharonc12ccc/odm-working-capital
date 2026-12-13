export function insights(en) {
  const sections = en
    ? [
        [
          'Growth and cash generation',
          'In 2025, Wistron grew revenue by 108% but recorded TWD (145.4) bn in free cash flow. Hon Hai grew 18% and generated TWD 53.1 bn. Quanta narrowed its cash deficit to TWD (25.1) bn.',
        ],
        [
          'Inventory composition',
          'Raw materials accounted for 73% of Quanta’s inventory and 57% of Wistron’s. At Hon Hai, materials and finished goods represented 34% and 33% of gross inventory. Quanta’s inventory cycle lengthened from 54.1 to 71.6 days.',
        ],
        [
          'Liquidity assessment',
          'Hon Hai had the shortest cycle at 39.5 days and the lowest debt ratio at 61%, giving it the strongest overall liquidity profile. Wistron faced the largest cash shortfall. Quanta carried the most leverage at 81% and had the longest cycle at 70.4 days.',
        ],
      ]
    : [
        [
          '成長與現金流分化',
          '2025 年緯創營收年增 108%，自由現金流卻降至 TWD (145.4) bn。鴻海營收成長 18%，仍產生 TWD 53.1 bn 自由現金流。廣達的現金缺口則收斂至 TWD (25.1) bn。',
        ],
        [
          '存貨組成與結構',
          '廣達原料占存貨 73%，緯創為 57%。鴻海原材料與製成品分別占提列備抵前存貨的 34% 與 33%。廣達存貨天期由 54.1 天拉長至 71.6 天，備料占用資金的時間增加。',
        ],
        [
          '綜合評比',
          '鴻海現金週轉天數最短（39.5 天），負債比率最低（61%），整體流動性最穩健。緯創面臨最大的現金缺口，廣達則同時承擔最高負債比率（81%）與最長現金週期（70.4 天）。',
        ],
      ]
  return sections
    .map(
      ([title, body]) => '<div><h3>' + title + '</h3><p>' + body + '</p></div>',
    )
    .join('')
}
