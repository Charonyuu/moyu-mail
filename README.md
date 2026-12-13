# 摸魚信箱

Chrome 擴充（Manifest V3）：把 PTT 看板和 YouTube 影片變成網頁信箱的收件匣。
左邊資料夾是各看板／關鍵字，中間列表的每封信是一篇文章或一部影片，點開就是信件內文：

- PTT：文章＝信，推文變成回覆串（推／噓／→），文章裡的圖片變成圖片附件
- YouTube：影片變成附件，點一下直接在信裡播放，可縮成小視窗；已登入時讀你的訂閱內容，沒登入就用關鍵字搜尋
- 老闆鍵：信箱內按 `Esc`、任何分頁按 `Alt+Shift+B`，一秒切成預算試算表（或設定的公司網址）
- 低調模式：圖片預設模糊、滑過才顯示；影片平常是黑色的「待下載檔案」，滑鼠移上去才播，移開就暫停；分頁標題永遠是「收件匣 (N) - 信箱」

外觀照常見網頁信箱的版面和配色（`src/theme.css`），但不放任何信箱品牌的名稱或標誌。設計稿：Claude Design 畫布「摸魚信箱 設計稿」，原始檔在 `design/`。

隱私：沒有伺服器，不傳任何資料出去，見 [PRIVACY.md](PRIVACY.md)。

> 0.1 版還有 Dcard 和 Instagram，1.0 為了上架 Chrome 線上應用程式商店拿掉了：兩站都要開隱藏視窗在頁面裡讀資料（Dcard 還有 Cloudflare 驗證、IG 讀的是登入後動態），容易被判成隱藏行為或違反網站條款。舊版程式在 git 歷史（commit `9c6a9d3`）。

## 安裝

1. 下載這個 repo（綠色 Code 按鈕 → Download ZIP，解壓縮），或 `git clone`。
2. Chrome 開 `chrome://extensions`，打開右上角「開發人員模式」。
3. 按「載入未封裝項目」，選`src/`。

Chrome 線上應用程式商店版本準備送審，上架後會放連結。

## 安裝（開發版）

1. Chrome 開 `chrome://extensions`，右上角打開「開發人員模式」
2. 「載入未封裝項目」選 `src/` 資料夾
3. 點工具列的信封圖示 →「開啟信箱」

## 各站怎麼抓

| 站 | 做法 |
| --- | --- |
| PTT | 擴充直接抓 `www.ptt.cc` 網頁版。萬一看板要求年齡確認，信箱會寄一封系統信，請使用者自己到 PTT 網頁版按同意 |
| YouTube | 抓訂閱頁（已登入）或搜尋頁（關鍵字）的 `ytInitialData`；內嵌播放靠 DNR 幫擴充自己的 iframe 補 Referer（不然會錯誤 153） |

權限只有 `storage`、`declarativeNetRequest`，網站只有 `www.ptt.cc`、`www.youtube.com`、`www.youtube-nocookie.com`。

## 測試

```bash
node test/selfcheck.js          # 純函式檢查
node test/run.mjs test/shots    # 載入擴充，逐站截圖（PTT／YT／老闆鍵／popup）
node test/promo.mjs             # 重錄 promo/ 的示範 GIF、MP4 和截圖
bash scripts/pack.sh <資料夾>    # 打包商店用 zip（只包 src/）
node test/store-shots.mjs <擴充資料夾> <輸出資料夾>   # 商店截圖 1280x800 ＋ 小型宣傳圖 440x280
```

品牌版 Google Chrome 已不吃 `--load-extension`，測試腳本用 Playwright 內建的 Chrome for Testing（`~/Library/Caches/ms-playwright/chromium-*`）和 `~/ig-get/node_modules/playwright-core`。測試瀏覽器是新的設定檔，沒登入 YouTube，所以只測到關鍵字搜尋。

## 結構

```
src/        擴充本體（直接載入這個資料夾）
  mail.*    信箱頁        sources.js  各站抓資料
  boss.js   老闆鍵畫面    popup.*     設定      theme.css  信箱配色
design/     設計稿原始檔（Claude Design .dc.html）
promo/      宣傳用 GIF、MP4、截圖、cover.png
test/       測試腳本
scripts/    打包
```

## 授權

MIT。
