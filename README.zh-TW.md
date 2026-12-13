# 台灣三大 ODM 廠營運資金效率分析與週轉金試算系統

[English](README.md) · **繁體中文**

**網站網址占位**　`https://YOUR_USERNAME.github.io/odm-working-capital/`。發布後可在網址加上 `#simulator` 直達試算器。公開版由 GitHub Pages 提供靜態檔案，訪客無須登入，沒有後端冷啟動。財報資料隨網站載入。

![三大 ODM 年度營運與財務圖表](docs/preview.svg)

[查看週轉金試算畫面](docs/simulator.svg)

## 專案簡介

鴻海、廣達、緯創高成長期營運比較；以歷史財報數據做旺季營運週轉金壓力試算系統。

分析鴻海（2317.TW）、廣達（2382.TW）、緯創（3231.TW）。以 2022 年為基期，比較 2023–2025 年，支援圖表放大、切換指標、年份篩選、欄位排序與 CSV 匯出。試算器切換公司會重設天數，切換語言會保留情境。

## 公式與口徑

原始金額為新台幣仟元，平均餘額為前一年底與當年底餘額的算術平均。介面依金額絕對值自動換算 TWD mn 或 bn，負金額以括號表示。CSV 保留仟元與未取整比率。

| 指標 | 公式 |
|---|---|
| 營收年增率 |（本年營收 − 上年營收）÷ 上年營收 × 100% |
| 自由現金流 | 營業現金流 − 取得不動產、廠房及設備支出的絕對值 |
| 流動比率 | 流動資產 ÷ 流動負債 × 100% |
| 速動比率 |（流動資產 − 存貨 − 預付款項）÷ 流動負債 × 100% |
| DIO | 365 ÷（營業成本 ÷ 平均存貨）|
| DSO | 365 ÷（營收 ÷ 平均應收帳款）|
| DPO | 365 ÷（營業成本 ÷ 平均應付帳款）|
| CCC | DIO + DSO − DPO |
| 負債比率 | 負債總額 ÷ 資產總額 × 100% |
| 毛利率 | 1 − 營業成本 ÷ 營收 |
| 營運週轉金 | 營收 ×（1 − 毛利率）× CCC ÷ 365 |

固定 2025 年營收與毛利率，以未取整數值運算。存貨或收款多一天，需求增加一天的營業成本，付款延後一天則相反。此模型估算資金占用，未計入融資利息。

## 系統架構

```mermaid
flowchart LR
  A[MOPS 年度合併三表] --> B[raw.json]
  C[財報附註] --> D[notes.json]
  B --> E[Python 計算]
  D --> E
  E --> F[metrics.json]
  F --> G[Vite 靜態網站]
  H[雙語圖表與試算器] --> G
  G --> I[GitHub Actions]
  I --> J[GitHub Pages]
```

## 桌面與 VS Code

安裝 Git、VS Code 及 Node.js 22.12 以上的 22.x 或 24 LTS。選「檔案 → 開啟資料夾」，開啟桌面上含 package.json 的 odm-working-capital 資料夾。選「終端機 → 新增終端機」，依序執行

```sh
npm install
npm run dev
```

開啟終端機列出的本機網址。按 Ctrl+C 結束，再執行

```sh
npm test
npm run build
npm run preview
```

以終端機列出的 HTTP 網址檢查正式版。直接雙擊 dist/index.html 可能觸發瀏覽器的模組載入限制。

## 首次發布到 GitHub Pages

1. 在 GitHub 建立名為 `odm-working-capital` 的空白 Public 儲存庫，Description 可貼上本頁的專案簡介。不要勾選自動建立 README、.gitignore 或 License。
2. 開啟 **Settings → Pages → Build and deployment → Source**，選擇 **GitHub Actions**。若空白儲存庫尚無此選項，先完成推送，再選擇來源並重新執行工作流。
3. 回 VS Code 終端機，將 YOUR_USERNAME 換成 GitHub 帳號，依提示登入授權。若 Git 首次使用要求設定作者姓名與信箱，先依提示設定，再重跑 commit 與後續指令。

```sh
git init -b main
git add .
git commit -m "Publish bilingual ODM working capital dashboard"
git remote add origin https://github.com/YOUR_USERNAME/odm-working-capital.git
git push -u origin main
```

4. 至 **Actions → Deploy GitHub Pages**，成功後點開部署網址。用無痕視窗測試圖表、雙語及試算器，把實際網址填入 About 的 Website 與兩份 README。給面試官的是 Pages 網址。
5. 後續推送至 main 會由 [部署工作流](.github/workflows/deploy.yml) 自動安裝、測試、建置並上傳 dist。失敗可在 Actions 查看失敗的步驟。若遇 404，先確認 Pages 來源與儲存庫網址大小寫。

[Vite 設定](vite.config.js) 使用 `base: './'`，建置後採相對資源路徑，搭配雜湊導覽，可部署至儲存庫子路徑或自訂網域。改名時同步更新網址及 Git 遠端。參考 [Vite 部署文件](https://vite.dev/guide/static-deploy.html) 與 [GitHub Pages 官方指南](https://docs.github.com/en/get-started/start-your-journey/deploying-your-website-automatically)。

## 資料核對與重算

- [原始欄位](data/raw.json) 逐筆附有 MOPS 合併資產負債表、綜合損益表及現金流量表連結。各年度統一取原申報當期欄。廣達 2024 年營業現金流採當期 (35,330,305) 仟元，2025 年財報比較欄則列 (39,515,916) 仟元。
- 應收採 1170 加 1180，應付採 2170 加 2180，僅加計另列的關係人科目。資本支出取 B02700。鴻海預付採 1410，緯創依 2023 與 2025 年附註六（十五）、六（十七）加總流動預付權利金及其他預付款。廣達未單列預付款，按零估算可能高估速動比率。原始缺項保留 null。
- [附註摘錄](data/notes.json) 含 PDF 頁次與檔名。至[公開資訊觀測站電子書](https://doc.twse.com.tw/server-java/t57sb01?step=1&co_id=3231&year=114&seamon=4&mtype=A) 依公司、民國 112 或 114 年第 4 季查詢 AI1 合併財報。2025 年存貨組成取鴻海附註六（八）備抵前總額，廣達與緯創取六（七）。
- 使用 Python 3.10 以上執行 `python3 scripts/financials.py`，可離線重算 [JSON](data/metrics.json)。執行 `npm test` 驗算。若需以 curl 重抓 12 份申報，執行 `python3 scripts/financials.py --fetch`。更新時另行核對 PDF 摘錄與 src/insights.js 的文字。一般建置不需 Python，也不連線 MOPS。
