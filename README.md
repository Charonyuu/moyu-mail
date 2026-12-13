# 摸魚信箱

Chrome 擴充（Manifest V3）：把 PTT、Dcard、YouTube、Instagram 變成「信箱風格」的收件匣。
左邊資料夾是各看板／頻道，中間列表的每封信是一篇文章或影片，點開就是信件內文：

- PTT：文章＝信，推文變成回覆串（推／噓／→）
- Dcard：文章＝信，留言變成回覆串（B1、B2…）
- YouTube：影片變成附件，點一下直接在信裡播放，可縮成小視窗
- Instagram：貼文圖片變成圖片附件（讀你登入後的首頁動態）
- 老闆鍵：信箱內按 `Esc`、任何分頁按 `Alt+Shift+B`，一秒切成預算試算表（或設定的公司網址）
- 圖片預設模糊、滑過才顯示；分頁標題永遠是「收件匣 (N) - 信箱」

不使用任何信箱品牌的名稱、logo 或配色。設計稿：Claude Design 畫布「摸魚信箱 設計稿」，原始檔在 `design/`。

## 安裝

1. 下載這個 repo（綠色 Code 按鈕 → Download ZIP，解壓縮），或 `git clone`。
2. Chrome 開 `chrome://extensions`，打開右上角「開發人員模式」。
3. 按「載入未封裝項目」，選`src/`。

Chrome 線上應用程式商店版本審核中，上架後會放連結。

## 安裝（開發版）

1. Chrome 開 `chrome://extensions`，右上角打開「開發人員模式」
2. 「載入未封裝項目」選 `src/` 資料夾
3. 點工具列的信封圖示 →「開啟信箱」

## 各站怎麼抓

| 站 | 做法 | 需要 |
| --- | --- | --- |
| PTT | 擴充直接抓 `www.ptt.cc` 網頁版，自動帶 `over18` cookie | 無 |
| YouTube | 抓訂閱頁（已登入）或搜尋頁（沒登入用關鍵字）的 `ytInitialData`；內嵌播放靠 DNR 幫擴充自己的 iframe 補 Referer（不然會錯誤 153） | 無 |
| Dcard | API 被 Cloudflare 擋，所以開一個最小化的輔助視窗載入 dcard.tw，在頁面裡呼叫它自己的 API | 偶爾要使用者手動過一次 Cloudflare 驗證，信箱會寄一封系統信提示 |
| Instagram | 同樣用最小化輔助視窗讀登入後首頁的貼文卡片；讀信時抓貼文頁的 og 標籤補完整內文與封面圖 | 已登入 IG |

輔助視窗閒置 3 分鐘或關掉信箱就會關。

## 測試

```bash
node test/selfcheck.js          # 純函式檢查
node test/run.mjs test/shots    # 載入擴充，逐站截圖（PTT／YT／Dcard／IG／老闆鍵／popup）
node test/promo.mjs             # 重錄 promo/ 的示範 GIF、MP4 和截圖
```

品牌版 Google Chrome 已不吃 `--load-extension`，測試腳本用 Playwright 內建的 Chrome for Testing（`~/Library/Caches/ms-playwright/chromium-*`）和 `~/ig-get/node_modules/playwright-core`。測試瀏覽器是新的設定檔，沒登入 IG，所以 IG 只會測到「需要先登入」系統信。

## 結構

```
src/        擴充本體（直接載入這個資料夾）
  mail.*    信箱頁        sources.js  各站抓資料
  boss.js   老闆鍵畫面    popup.*     設定
design/     設計稿原始檔（Claude Design .dc.html）
promo/      宣傳用 GIF、MP4、截圖、cover.png
test/       測試腳本
```

## 授權

MIT。
