// 載入未封裝擴充，逐站截圖。用法：node test/run.mjs [輸出資料夾]
// 品牌版 Google Chrome 已不吃 --load-extension，所以用 Playwright 內建的 Chrome for Testing。
import { chromium } from '/Users/charonyuu/ig-get/node_modules/playwright-core/index.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
const ext = path.resolve(new URL('../src', import.meta.url).pathname);
const out = path.resolve(process.argv[2] || 'test/shots');
fs.mkdirSync(out, { recursive: true });
const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
const cft = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const exe = path.join(cache, cft, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'moyu-prof-'));
const ctx = await chromium.launchPersistentContext(prof, {
  executablePath: exe, headless: false, viewport: { width: 1440, height: 900 }, locale: 'zh-TW',
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent('serviceworker');
const id = sw.url().split('/')[2];
const errors = [];
// 加上 Gossiping（曾經要年齡確認的看板）
await sw.evaluate(() => chrome.storage.sync.set({ ptt: ['Gossiping', 'Tech_Job'] }));
const p = await ctx.newPage();
p.on('pageerror', (e) => errors.push('pageerror ' + e.message));
p.on('console', (m) => m.type() === 'error' || m.type() === 'warning' ? errors.push(m.type() + ' ' + m.text()) : 0);
const shot = (n) => p.screenshot({ path: path.join(out, n + '.png') });
await p.goto(`chrome-extension://${id}/mail.html`);
for (let i = 0; i < 60; i++) { if (!(await p.$('.status'))) break; await p.waitForTimeout(1000); }
await p.waitForTimeout(1500);
const counts = await p.evaluate(() => { const c = {}; for (const m of S.mails.values()) c[m.src] = (c[m.src] || 0) + 1; return c; });
console.log('counts', JSON.stringify(counts), 'folders', await p.evaluate(() => S.folders.map((f) => f[0] + ':' + [...S.mails.values()].filter((m) => m.folder === f[0]).length).join(' ')));
// 背景頁認得出信箱分頁（老闆鍵、開啟信箱靠這個）
console.log('contexts', await sw.evaluate(async () => (await chrome.runtime.getContexts({ contextTypes: ['TAB'] })).map((c) => c.tabId + ' ' + c.documentUrl).join(', ')));
await shot('1-inbox');
for (const src of ['ptt', 'yt', 'sys']) {
  const mid = await p.evaluate((s) => {
    const ms = [...S.mails.values()].filter((m) => m.src === s);
    const score = (m) => s === 'ptt' ? (S.details.get(m.id)?.replies?.length || 0) + (m.attach ? 30 : 0) : m.time;
    return ms.sort((a, b) => score(b) - score(a))[0]?.id;
  }, src);
  if (!mid) { console.log('no mail for', src); continue; }
  await p.evaluate((m) => (location.hash = 'm/' + encodeURIComponent(m)), mid);
  await p.waitForFunction(() => !document.querySelector('#detail .muted')?.textContent.includes('載入中'), null, { timeout: 30000 }).catch(() => console.log('detail timeout', src));
  await p.waitForTimeout(1500);
  if (src === 'yt') { await p.click('#play'); await p.waitForTimeout(6000); }
  await shot('2-read-' + src);
  if (src === 'ptt') { await p.$eval('.reader', (r) => (r.scrollTop = r.scrollHeight)); await p.waitForTimeout(800); await shot('2-read-' + src + '-bottom'); }
  console.log('read', src, (await p.$eval('#detail', (d) => d.innerText.slice(0, 120).replace(/\n/g, ' / '))));
}
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
console.log('boss title', await p.title(), 'iframes', await p.$$eval('iframe', (f) => f.length));
await shot('3-boss');
await p.keyboard.press('Escape');
await p.waitForTimeout(500);
console.log('back title', await p.title());
const pp = await ctx.newPage();
await pp.setViewportSize({ width: 380, height: 640 });
await pp.goto(`chrome-extension://${id}/popup.html`);
await pp.waitForTimeout(500);
await pp.screenshot({ path: path.join(out, '4-popup.png') });
// 開啟信箱：已有信箱分頁就切過去，不另開
const before = ctx.pages().length;
await pp.click('#open').catch(() => {});
await p.waitForTimeout(800);
console.log('open-mail reused tab', ctx.pages().length <= before);
console.log('errors', JSON.stringify(errors.slice(0, 20), null, 1));
await ctx.close();
fs.rmSync(prof, { recursive: true, force: true });
