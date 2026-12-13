export function insights(en) {
  const sections = en
    ? [
        [
          'Revenue Growth & Cash Flow',
          'AI rack-scale server shipments lifted revenue to record highs across all three ODMs in 2025, while higher prepayments for high-cost components moderated net operating cash inflows; Wistron saw sharp free cash flow outflows as AI component stocking drove up inventory and accounts receivable (year-end inventory reaching TWD 425.3 bn) alongside expanded CapEx to build out AI server capacity in Hsinchu (Taiwan), Dallas (Texas), and Juárez (Mexico).',
        ],
        [
          'Inventory Structure & Working Capital',
          'Quanta’s higher inventory levels—driven by early stocking of high-cost GPUs, thermal modules, and mechanical parts for GB200/GB300 rack ramps in 2025—pushed its quick ratio below 100%; differences in CCC reflect varying levels of group vertical integration (Hon Hai’s scale and component integration advantages) and customer delivery models (CSP rack acceptance vs. brand ODM)',
        ],
        [
          'Overall Financial Profile',
          'Hon Hai delivers the most resilient overall financial profile on the back of multi-segment cash generation and vertical integration; Quanta shows strong AI growth momentum but faces quick-ratio pressure from elevated inventory; Wistron faces the highest working capital absorption and free cash flow outflow pressure amid concurrent revenue doubling and capacity expansion.',
        ],
      ]
    : [
        [
          '營收成長與現金流',
          '2025 年緯創營收年增 108%，自由現金流卻降至 TWD (145.4) bn。鴻海營收成長 18%，仍產生 TWD 53.1 bn 自由現金流。廣達的現金缺口則收斂至 TWD (25.1) bn。',
        ],
        [
          '存貨結構與營運週轉',
          '廣達 2025 年因 GB200/GB300 機櫃放量，提前備妥高單價 GPU、散熱與機構件庫存，帳上庫存水位較高使速動比率降至 100% 以下；CCC 天期因集團垂直整合度（鴻海具規模與零組件整合優勢）與客戶交付模式（CSP 整櫃驗收 vs. 品牌代工）有所差異。',
        ],
        [
          '財務體質評比',
          '鴻海現金週轉天數最短（39.5 天），負債比率最低（61%），憑藉多產品線現金流與垂直整合，整體流動性最穩健。緯創處於營收翻倍與擴產並行期，營運資金占用與自由現金流流出壓力最大，廣達營收增長，惟因高庫存致速動比率下降流動性稍低。',
        ],
      ]
  return sections
    .map(
      ([title, body]) => '<div><h3>' + title + '</h3><p>' + body + '</p></div>',
    )
    .join('')
}
