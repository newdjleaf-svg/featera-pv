# 芙瑞納優惠案 PV 配置

三種 C 方案的手機版試算工具。開啟或重新整理時，所有數量從零開始。「重置」會清空所有方案及兩顆球的數量，並還原配套選項。切換類別、方案或球會保留本頁的輸入。點「！」可看選項說明與套組明細。

## 本機啟動

在專案根目錄執行 `npm start`，開啟 [http://localhost:3000](http://localhost:3000)。使用 Node.js 24，無需安裝套件或設定資料庫。

## GitHub 與 Railway 部署

1. 解壓縮交付的 ZIP，將專案根目錄內的所有檔案（含 `Dockerfile`、`railway.toml` 與 `public/`）提交至 GitHub repository。
2. 在 Railway 新建專案，選擇 **Deploy from GitHub repo** 並選取該 repository。服務使用根目錄的 Dockerfile，會監聽 Railway 提供的 `PORT`。無需設定密鑰或資料庫。
3. 部署成功後，在服務的 **Settings → Networking → Public Networking** 按 **Generate Domain**。以該網址開啟試算工具。

詳見 [Railway GitHub 部署文件](https://docs.railway.com/quick-start)及 [Railway 網域設定](https://docs.railway.com/networking/domains/working-with-domains)。

## 價格與 PV 對照

- 原有單品的 C 方案價格及 PV 依 Excel。TN1～TN4 及其多件組依台灣一般訂購單。入會與會員自由配套、N5E+ 單盒及 8+1 預購依「自由配.JPG」。
- 整套 C 方案金額依 C 方案訂購單。會員整套的 PV 選項依一般訂購單列出的當月／遞延配置。PV 合計包含遞延 PV，並另列遞延部分。
- 自由配和 C 方案整套均可試算，同一套請擇一輸入。搭配條件列在選項說明中，試算時可先輸入任一品項。
- 套組的贈品已計入件數。單品可手動登記贈品與加贈，兩者只增加產品總數。C 方案贈品登記為獨立品項。
- NP／TNP 套組的零售比較價依台灣《入會訂購單》（202412 版）的入會價，套用到內容相同的入會及會員套組。
- 來源未提供的零售價不估算。選到缺少零售價的付費品項時，零售總額顯示「資料不全」。
