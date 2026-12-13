# 摸魚信箱 隱私權政策

生效日期：2026 年 12 月 14 日

摸魚信箱是一個 Chrome 擴充功能，用信箱風格的介面顯示 PTT 看板文章和 YouTube 影片。這份政策說明它處理哪些資料。

## 重點

- 開發者**沒有伺服器**，擴充不會把任何資料傳給開發者或其他第三方。
- 沒有廣告、沒有分析或追蹤程式，也不會販售或分享任何資料。
- 所有內容都在你自己的瀏覽器裡讀取和顯示。

## 擴充讀取的網站內容

為了顯示信件，擴充會從你的瀏覽器直接連到下面的網站：

- **www.ptt.cc**：讀取你在設定裡填的看板的文章列表、文章內文和推文。
- **www.youtube.com**：讀取你設定的關鍵字的搜尋結果和影片說明。如果你在這個瀏覽器已登入 YouTube，而且在設定開啟「YouTube 訂閱內容」，會用你瀏覽器裡現有的 YouTube 登入狀態讀取你的訂閱影片清單。擴充不會讀取、保存或傳送你的帳號密碼或 cookie。

這些內容只放在信箱頁面的記憶體裡顯示，關掉頁面就消失，不會上傳到任何地方。

## 存在你電腦上的資料

- **設定**（看板、關鍵字、老闆鍵選項、圖片模糊）：存在 `chrome.storage.sync`。如果你開了 Chrome 同步，Chrome 會把它同步到你自己登入的其他 Chrome。
- **已讀、已加星號、稍後再看**：只存文章或影片的代號，放在 `chrome.storage.local`，只在這台電腦上。

移除擴充功能時，這些資料會一起被 Chrome 刪除。

## 第三方內容

- 文章裡的圖片和影片縮圖，會由你的瀏覽器直接向原本的圖片網站（例如 imgur、i.ytimg.com）載入。
- 在信裡播放影片時，使用 YouTube 的隱私強化模式嵌入播放器（www.youtube-nocookie.com），播放行為受 [YouTube／Google 隱私權政策](https://policies.google.com/privacy) 規範。

## 聯絡

有問題請到 GitHub 開 issue：https://github.com/Charonyuu/moyu-mail/issues

---

# Moyu Mail Privacy Policy

Effective date: December 14, 2026

Moyu Mail is a Chrome extension that shows PTT board posts and YouTube videos in an inbox-style layout.

- The developer runs **no server**. The extension does not send any data to the developer or to any other third party. There are no ads, analytics or trackers, and no data is sold or shared.
- **Website content it reads:** the extension fetches, directly from your browser, the article lists, posts and comments of the PTT boards you choose (www.ptt.cc), and YouTube search results and video descriptions for your keywords (www.youtube.com). If you are signed in to YouTube in this browser and turn on "YouTube subscriptions", it uses your existing YouTube session to load your subscription feed. It never reads, stores or transmits your passwords or cookies. Content is kept only in the memory of the inbox page and disappears when you close it.
- **Stored on your device:** your settings in `chrome.storage.sync` (synced by Chrome to your own signed-in browsers if Chrome sync is on), and the IDs of items you marked read, starred or "later" in `chrome.storage.local`. Removing the extension deletes them.
- **Third-party content:** images and thumbnails are loaded by your browser from their original hosts (e.g. imgur, i.ytimg.com). Videos play in YouTube's privacy-enhanced embedded player (www.youtube-nocookie.com), subject to Google's privacy policy.
- **Contact:** https://github.com/Charonyuu/moyu-mail/issues
