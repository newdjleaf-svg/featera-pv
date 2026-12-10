# 芙瑞納優惠案 PV 配置

三種 C 方案的手機版試算工具。每個方案保留 Excel 的兩顆球配置，包含兩列 N1・N2・N3 套組，以「配置 A／B」區分原表的第 6、7 列及第 21、22 列。「恢復預設」會重設目前顯示的球。各方案的調整在同一頁開啟期間保留，重新整理會回到 Excel 的預設配置。

## 本機啟動

在專案根目錄執行 `npm start`，開啟 [http://localhost:3000](http://localhost:3000)。使用 Node.js 24，無需安裝套件或設定資料庫。

## GitHub 與 Railway 部署

1. 解壓縮交付的 ZIP，將專案根目錄內的所有檔案（含 `Dockerfile`、`railway.toml` 與 `public/`）提交至 GitHub repository。
2. 在 Railway 新建專案，選擇 **Deploy from GitHub repo** 並選取該 repository。服務使用根目錄的 Dockerfile，會監聽 Railway 提供的 `PORT`。無需設定密鑰或資料庫。
3. 部署成功後，在服務的 **Settings → Networking → Public Networking** 按 **Generate Domain**。以該網址開啟試算工具。

詳見 [Railway GitHub 部署文件](https://docs.railway.com/quick-start)及 [Railway 網域設定](https://docs.railway.com/networking/domains/working-with-domains)。

## Excel 對照

- 三張有內容的工作表分別提供新會員、會員第一次購買及會員 C 方案。`public/plans.js` 收錄各列數值。
- 單列 PV、零售價及優惠價分別乘以購買數量。贈品及加贈只增加產品件數。
- N1・N2・N3 每組計 6 件，贈品及加贈沿用原表的件數。Excel 未記載贈品在 N1、N2、N3 間的分配，產品總數仍以套組合併顯示。
- 超氧和超抗依優惠價欄及其公式試算。原表註解中的會員價分別為 NT$2,680／NT$4,350。
- 原表預設的兩顆球總 PV 都是 3,360，零售價均為 NT$233,880。三方案優惠價依序為 NT$193,860、NT$185,100、NT$176,340。
