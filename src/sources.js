// 各站抓資料，全部整理成「信件」物件。網站給的字一律當純文字，畫面上再跳脫。
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const parseHTML = (t) => new DOMParser().parseFromString(t, 'text/html');
async function fetchText(url) {
  const r = await fetch(url, { credentials: 'include' });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
}
const IMG_RE = /^https?:\/\/\S+\.(?:jpe?g|png|gif|webp)(?:\?\S*)?$/i;

// 從 HTML 裡切出 `marker = {...}` 的 JSON（字串裡的大括號不算）。
function extractJSON(html, marker) {
  let i = html.indexOf(marker);
  if (i < 0) return null;
  i = html.indexOf('{', i);
  let depth = 0, inStr = false, esc = false;
  for (let j = i; j < html.length; j++) {
    const c = html[j];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) { try { return JSON.parse(html.slice(i, j + 1)); } catch { return null; } }
  }
  return null;
}

// 「3 天前」→ 時間戳；看不懂就當現在。
function relTime(s = '') {
  const m = s.match(/(\d+)\s*(秒|分鐘|小時|天|週|個月|年)/);
  if (!m) return Date.now();
  const unit = { 秒: 1e3, 分鐘: 6e4, 小時: 36e5, 天: 864e5, 週: 6048e5, 個月: 2592e6, 年: 31536e6 }[m[2]];
  return Date.now() - Number(m[1]) * unit;
}

// ---------------- PTT ----------------
const PTT = 'https://www.ptt.cc';
function pttRows(doc, stopAtSep) {
  const out = [];
  const list = doc.querySelector('.r-list-container');
  if (!list) return out;
  for (const el of list.children) {
    if (stopAtSep && el.classList.contains('r-list-sep')) break; // 分隔線下面是置底公告
    if (el.classList.contains('r-ent')) out.push(el);
  }
  return out;
}
async function pttList(board) {
  const doc = parseHTML(await fetchText(`${PTT}/bbs/${board}/index.html`));
  // PTT 若要求年齡確認，讓使用者自己去網頁版按同意（之後請求會帶他自己的 cookie）
  if (doc.querySelector('form[action="/ask/over18"]')) throw Object.assign(new Error('需要年齡確認'), { over18: board });
  const rows = pttRows(doc, true);
  const prev = [...doc.querySelectorAll('.btn-group-paging a')].find((a) => a.textContent.includes('上頁'))?.getAttribute('href');
  if (prev) rows.unshift(...pttRows(parseHTML(await fetchText(PTT + prev)), false));
  return rows.flatMap((el) => {
    const a = el.querySelector('.title a');
    if (!a) return []; // 已刪除的文章
    const href = a.getAttribute('href');
    const ts = Number(href.match(/M\.(\d+)\./)?.[1] || 0) * 1000;
    const author = el.querySelector('.author')?.textContent.trim() || '-';
    const nrec = el.querySelector('.nrec')?.textContent.trim();
    return [{
      id: 'ptt:' + href, src: 'ptt', folder: 'ptt:' + board, tag: board,
      from: author, fromAddr: `${author}@${board}`, subject: a.textContent.trim(),
      snippet: nrec ? `推 ${nrec}` : '', time: ts || Date.now(), url: PTT + href,
    }];
  });
}
async function pttDetail(mail) {
  const doc = parseHTML(await fetchText(mail.url));
  const main = doc.querySelector('#main-content');
  if (!main) throw new Error('文章不存在');
  const replies = [...main.querySelectorAll('.push')].map((p) => ({
    kind: p.querySelector('.push-tag')?.textContent.trim() || '→',
    user: p.querySelector('.push-userid')?.textContent.trim() || '',
    text: (p.querySelector('.push-content')?.textContent || '').replace(/^:\s?/, ''),
    time: p.querySelector('.push-ipdatetime')?.textContent.trim().split(/\s+/).slice(-2).join(' ') || '',
  }));
  const images = [...new Set([...main.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => IMG_RE.test(h)))];
  main.querySelectorAll('.article-metaline, .article-metaline-right, .push, .richcontent').forEach((n) => n.remove());
  let body = main.textContent;
  const sig = body.lastIndexOf('\n--\n');
  if (sig > 0) body = body.slice(0, sig);
  body = body.split('\n').filter((l) => !IMG_RE.test(l.trim())).join('\n').trim();
  return { body, replies, images };
}

// ---------------- YouTube ----------------
const YT = 'https://www.youtube.com';
const ytText = (t) => t?.simpleText ?? t?.content ?? t?.runs?.map((r) => r.text).join('') ?? '';
function ytVideos(data) {
  const out = new Map();
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    const v = o.videoRenderer || o.gridVideoRenderer;
    if (v?.videoId && !out.has(v.videoId)) {
      out.set(v.videoId, {
        id: v.videoId, title: ytText(v.title), channel: ytText(v.ownerText || v.shortBylineText || v.longBylineText),
        published: ytText(v.publishedTimeText), length: ytText(v.lengthText), views: ytText(v.shortViewCountText || v.viewCountText),
        desc: ytText(v.detailedMetadataSnippets?.[0]?.snippetText || v.descriptionSnippet),
      });
    }
    const l = o.lockupViewModel;
    if (l?.contentId && l.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO' && !out.has(l.contentId)) {
      const md = l.metadata?.lockupMetadataViewModel;
      const rows = (md?.metadata?.contentMetadataViewModel?.metadataRows || []).map((r) => (r.metadataParts || []).map((p) => ytText(p.text)));
      // 片長在縮圖徽章裡，巢狀位置常改，直接找 m:ss / h:mm:ss
      const badge = JSON.stringify(l.contentImage || {}).match(/"text":"(\d{1,2}(?::\d{2}){1,2})"/)?.[1] || '';
      out.set(l.contentId, {
        id: l.contentId, title: ytText(md?.title), channel: rows[0]?.[0] || '',
        views: rows[1]?.[0] || '', published: rows[1]?.[1] || '', length: badge, desc: '',
      });
    }
    for (const k in o) walk(o[k]);
  };
  walk(data);
  return [...out.values()].filter((v) => v.title && v.length); // 沒有片長的是直播或預告
}
function ytMail(v, folder, tag, addr) {
  return {
    id: 'yt:' + v.id, src: 'yt', folder, tag, from: v.channel || '（未知頻道）', fromAddr: `${v.channel}@${addr}`,
    subject: v.title, snippet: v.desc || [v.views, v.published].filter(Boolean).join('・'),
    time: relTime(v.published), url: `${YT}/watch?v=${v.id}`, videoId: v.id,
    thumb: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    attach: { kind: 'video', name: v.title.slice(0, 24) + '.mp4', length: v.length },
  };
}
async function ytList(s) {
  if (s.ytSubs) {
    const vids = ytVideos(extractJSON(await fetchText(`${YT}/feed/subscriptions?hl=zh-TW&gl=TW`), 'ytInitialData'));
    if (vids.length) return { mails: vids.map((v) => ytMail(v, 'yt:subs', '訂閱影片', 'subscriptions')), folders: [['yt:subs', 'YouTube／訂閱']] };
  }
  const mails = [], folders = [];
  for (const kw of s.ytKeywords) {
    const vids = ytVideos(extractJSON(await fetchText(`${YT}/results?search_query=${encodeURIComponent(kw)}&hl=zh-TW&gl=TW`), 'ytInitialData'));
    folders.push(['yt:' + kw, 'YouTube／' + kw]);
    mails.push(...vids.slice(0, 12).map((v) => ytMail(v, 'yt:' + kw, kw, 'search')));
  }
  if (!mails.length) throw new Error('YouTube 這次沒有回傳影片，可能是暫時改版面');
  return { mails, folders };
}
async function ytDetail(mail) {
  const pr = extractJSON(await fetchText(mail.url + '&hl=zh-TW'), 'ytInitialPlayerResponse');
  return { body: pr?.videoDetails?.shortDescription || mail.snippet || '' };
}
