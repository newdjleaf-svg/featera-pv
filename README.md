# 芙瑞納優惠案 PV 配置

提供三種 C 方案與 5000 PV 自由配的手機版試算工具。開啟或重新整理時，所有數量從零開始。「重置」會清空 C 方案兩顆球與 5000 PV 自由配的數量，並還原配套選項。切換價格或球會保留本頁的輸入。點「！」可看選項說明與套組明細。

## 本機啟動

在專案根目錄執行 `npm start`，開啟 [http://localhost:3000](http://localhost:3000)。使用 Node.js 24，無需安裝套件或設定資料庫。

## GitHub 與 Railway 部署

1. 解壓縮交付的 ZIP，將專案根目錄內的所有檔案（含 `Dockerfile`、`railway.toml` 與 `public/`）提交至 GitHub repository。
2. 在 Railway 新建專案，選擇 **Deploy from GitHub repo** 並選取該 repository。服務使用根目錄的 Dockerfile，會監聽 Railway 提供的 `PORT`。無需設定密鑰或資料庫。
3. 部署成功後，在服務的 **Settings → Networking → Public Networking** 按 **Generate Domain**。以該網址開啟試算工具。

詳見 [Railway GitHub 部署文件](https://docs.railway.com/quick-start)及 [Railway 網域設定](https://docs.railway.com/networking/domains/working-with-domains)。

## 價格、PV 與件數

- C 方案依第一版 Excel 的三種選項提供兩顆球。新會員兩球都有入會配套，第一次購買 C 方案的會員只有第二顆球提供入會配套，會員 C 方案兩球皆使用會員配套。
- 5000 PV 自由配可分別輸入第一顆球與第二顆球，以兩球合計累計 PV，顯示距離目標的差額。新會員自由配提供入會配套與會員配套，會員自由配沿用會員配套，兩者皆可選單品。各單品和套組只顯示單件或每套的 PV。S1 8+1 採 680 PV（130＋550），與 Excel 的 8×85 PV 一致。
- 零售比較價依 Excel 單品零售價乘以套組內含件數，含配套原本附帶的件數。價差＝零售比較價減優惠價。
- Excel 未列 N1～N4 旅組及 N5E+ 的單品零售價。訂單若含這些付費品項，完整零售比較價與價差標為資料不足，優惠價與 PV 仍正常試算。
- 手動贈品與加贈只增加產品件數。部分混合套組可分別選贈品與加贈的品項。選 NP 罐裝一組或 TNP 旅組一組時，每組分別計入 N1、N2、N3 各一件。
- 產品總數依套數與單品件數列出，套組內含品項不重複計入單品。按「輸出 PNG」可在支援圖片分享的手機瀏覽器開啟系統選單，再選擇儲存圖片。其他瀏覽器會下載 PNG。
