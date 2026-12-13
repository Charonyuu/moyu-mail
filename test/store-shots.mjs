// 商店截圖（1280x800）＋小型宣傳圖（440x280）：node test/store-shots.mjs <擴充資料夾> <輸出資料夾>
import { chromium } from '/Users/charonyuu/ig-get/node_modules/playwright-core/index.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
const [ext, out] = process.argv.slice(2).map((p) => path.resolve(p));
fs.mkdirSync(out, { recursive: true });
const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
const cft = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const exe = path.join(cache, cft, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'moyu-prof-'));
const ctx = await chromium.launchPersistentContext(prof, {
  executablePath: exe, headless: false, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: 'zh-TW',
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent('serviceworker');
const id = sw.url().split('/')[2];
await sw.evaluate(() => chrome.storage.sync.set({ ptt: ['Tech_Job', 'Lifeismoney', 'Stock'], ytKeywords: ['貓', '料理'] }));
const p = await ctx.newPage();
const shot = (n) => p.screenshot({ path: path.join(out, n) });
await p.goto(`chrome-extension://${id}/mail.html`);
for (let i = 0; i < 60; i++) { if (!(await p.$('.status'))) break; await p.waitForTimeout(1000); }
await p.waitForTimeout(2000);
await p.evaluate(() => { S.read.clear(); render(); });
await shot('screenshot-1-inbox.png');
// PTT：挑推文多的一篇，捲到內文和推文串都看得到
const pttId = await p.evaluate(() => {
  const ok = (m) => { const d = S.details.get(m.id); return d && d.body.length < 260 && !d.images.length ? d.replies.length : -1; }; // 短內文，推文串才進得了畫面
  return [...S.mails.values()].filter((m) => m.src === 'ptt').sort((a, b) => ok(b) - ok(a))[0].id;
});
await p.evaluate((i) => (location.hash = 'm/' + encodeURIComponent(i)), pttId);
await p.waitForTimeout(2500);
await shot('screenshot-2-ptt-thread.png');
// YouTube：在信裡播放
const ytId = await p.evaluate(() => [...S.mails.values()].find((m) => m.src === 'yt' && m.tag === '貓')?.id || [...S.mails.values()].find((m) => m.src === 'yt').id);
await p.evaluate((i) => (location.hash = 'm/' + encodeURIComponent(i)), ytId);
await p.waitForTimeout(2500);
await p.click('#play');
await p.waitForTimeout(7000);
await p.$eval('.reader', (r) => { const a = r.querySelector('#att'); r.scrollTop = Math.max(0, a.offsetTop - 120); });
await p.waitForTimeout(500);
await shot('screenshot-3-video.png');
// 老闆鍵
await p.evaluate(() => (location.hash = 'f/inbox'));
await p.waitForTimeout(500);
await p.keyboard.press('Escape');
await p.waitForTimeout(600);
await shot('screenshot-4-boss-key.png');
await p.keyboard.press('Escape');
await p.waitForTimeout(400);
// 設定：popup 疊在信箱右上角
await shot('_bg.png');
const pp = await ctx.newPage();
await pp.setViewportSize({ width: 380, height: 640 });
await pp.goto(`chrome-extension://${id}/popup.html`);
await pp.waitForTimeout(500);
const h = await pp.evaluate(() => document.body.scrollHeight);
await pp.screenshot({ path: path.join(out, '_popup.png'), clip: { x: 0, y: 0, width: 380, height: h } });
const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(path.join(out, f)).toString('base64');
const c = await ctx.newPage();
await c.setViewportSize({ width: 1280, height: 800 });
await c.setContent(`<body style="margin:0;width:1280px;height:800px;position:relative;overflow:hidden">
  <img src="${b64('_bg.png')}" style="position:absolute;inset:0;filter:brightness(.82)">
  <img src="${b64('_popup.png')}" style="position:absolute;right:24px;top:8px;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.35)"></body>`);
await c.waitForTimeout(300);
await c.screenshot({ path: path.join(out, 'screenshot-5-settings.png') });
// 小型宣傳圖 440x280：圖示＋名稱，不放截圖
await c.setViewportSize({ width: 440, height: 280 });
await c.setContent(`<body style="margin:0;width:440px;height:280px;background:#2f5bea;display:flex;align-items:center;justify-content:center;gap:22px;font-family:'PingFang TC','Noto Sans TC',sans-serif">
  <svg width="104" height="104" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
  <div style="color:#fff;font-size:46px;font-weight:600;letter-spacing:2px">摸魚信箱</div></body>`);
await c.waitForTimeout(300);
await c.screenshot({ path: path.join(out, 'small-promo-440x280.png') });
for (const f of ['_bg.png', '_popup.png']) fs.rmSync(path.join(out, f));
await ctx.close();
fs.rmSync(prof, { recursive: true, force: true });
console.log('done', fs.readdirSync(out).join(' '));
