// 錄示範影片與截圖到 promo/：node test/promo.mjs
import { chromium } from '/Users/charonyuu/ig-get/node_modules/playwright-core/index.mjs';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
const root = path.resolve(new URL('..', import.meta.url).pathname);
const ext = path.join(root, 'src'), out = path.join(root, 'promo');
const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
const cft = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const exe = path.join(cache, cft, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'moyu-prof-'));
const vdir = fs.mkdtempSync(path.join(os.tmpdir(), 'moyu-vid-'));
const size = { width: 1440, height: 900 };
const ctx = await chromium.launchPersistentContext(prof, {
  executablePath: exe, headless: false, viewport: size, locale: 'zh-TW', recordVideo: { dir: vdir, size },
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let [sw] = ctx.serviceWorkers();
if (!sw) sw = await ctx.waitForEvent('serviceworker');
const id = sw.url().split('/')[2];
// 看板挑比較生活的。
await sw.evaluate(() => chrome.storage.sync.set({ ptt: ['Tech_Job', 'Lifeismoney', 'Stock'], ytKeywords: ['貓', '料理'] }));
const p = await ctx.newPage();
const t = Date.now();
await p.goto(`chrome-extension://${id}/mail.html`);
for (let i = 0; i < 60; i++) { if (!(await p.$('.status'))) break; await p.waitForTimeout(1000); }
await p.waitForTimeout(2000);
await p.evaluate(() => { location.hash = 'f/inbox'; S.read.clear(); render(); });
await p.waitForTimeout(300);
const t0 = (Date.now() - t) / 1000;
const shot = (n) => p.screenshot({ path: path.join(out, n + '.png') });
await shot('1-inbox');
await p.waitForTimeout(2200);
// 讀一封推文多的科技業板文章
const pttId = await p.evaluate(() => [...S.mails.values()].filter((m) => m.folder === 'ptt:Tech_Job').sort((a, b) => (S.details.get(b.id)?.replies?.length || 0) - (S.details.get(a.id)?.replies?.length || 0))[0].id);
await p.click(`[data-open="${pttId}"]`).catch(() => p.evaluate((i) => (location.hash = 'm/' + encodeURIComponent(i)), pttId));
await p.waitForTimeout(1500);
await shot('2-read-ptt');
for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 140); await p.waitForTimeout(120); }
await p.waitForTimeout(1200);
await shot('3-ptt-replies');
await p.click('a[aria-label="返回收件匣"]');
await p.waitForTimeout(700);
await p.click('[data-tab="yt"]');
await p.waitForTimeout(1200);
await p.click('.row[data-open^="yt:"]:has(.tag:text-is("貓"))').catch(() => p.click('.row[data-open^="yt:"]'));
await p.waitForTimeout(1500);
await p.$eval('.reader', (r) => r.scrollTo({ top: r.scrollHeight, behavior: 'smooth' }));
await p.waitForTimeout(900);
await p.mouse.move(120, 700, { steps: 10 }); // 先看到「待下載的檔案」
await p.waitForTimeout(1800);
await p.hover('#att');
await p.waitForTimeout(8000);
await shot('4-video');
await p.mouse.move(120, 700, { steps: 15 }); // 滑鼠移開：暫停、蓋回檔案
await p.waitForTimeout(1800);
await shot('4b-video-away');
await p.keyboard.press('Escape');
await p.waitForTimeout(2500);
await shot('5-boss');
await p.keyboard.press('Escape');
await p.waitForTimeout(1500);
const t1 = (Date.now() - t) / 1000;
const video = await p.video().path();
await ctx.close();
const mp4 = path.join(out, 'demo.mp4'), gif = path.join(out, 'demo.gif');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t0), '-to', String(t1), '-i', video, '-vf', 'scale=1440:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mp4, '-vf', 'fps=10,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer', gif]);
fs.rmSync(prof, { recursive: true, force: true });
fs.rmSync(vdir, { recursive: true, force: true });
console.log('done', t0.toFixed(1), t1.toFixed(1));
