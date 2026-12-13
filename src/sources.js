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
  await chrome.cookies.set({ url: PTT + '/', name: 'over18', value: '1' });
  const doc = parseHTML(await fetchText(`${PTT}/bbs/${board}/index.html`));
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
      const badge = JSON.stringify(l.contentImage || {}).match(/"thumbnailBadgeViewModel":\{"text":"([^"]+)"/)?.[1] || '';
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
  return { mails, folders };
}
async function ytDetail(mail) {
  const pr = extractJSON(await fetchText(mail.url + '&hl=zh-TW'), 'ytInitialPlayerResponse');
  return { body: pr?.videoDetails?.shortDescription || mail.snippet || '' };
}

// ---------------- 輔助視窗（Dcard、IG 要在真的頁面裡讀） ----------------
const helpers = {};
async function waitComplete(tabId, ms = 20000) {
  for (let t = 0; t < ms; t += 400) {
    const tab = await chrome.tabs.get(tabId);
    if (tab.status === 'complete') return;
    await sleep(400);
  }
}
async function helperRun(key, url, func, args = [], world = 'ISOLATED') {
  let h = helpers[key];
  if (h) { try { await chrome.tabs.get(h.tabId); } catch { h = null; } }
  if (!h) {
    const w = await chrome.windows.create({ url, state: 'minimized', focused: false });
    h = helpers[key] = { winId: w.id, tabId: w.tabs[0].id };
    const { helperWins = [] } = await chrome.storage.session.get('helperWins');
    chrome.storage.session.set({ helperWins: [...helperWins, w.id] });
    await waitComplete(h.tabId);
  } else if ((await chrome.tabs.get(h.tabId)).url !== url) {
    await chrome.tabs.update(h.tabId, { url });
    await waitComplete(h.tabId);
  }
  clearTimeout(h.timer);
  h.timer = setTimeout(() => closeHelpers(key), 3 * 60e3); // 閒置三分鐘就關
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: h.tabId }, func, args, world });
  return result;
}
async function closeHelpers(only) {
  for (const k of Object.keys(helpers)) {
    if (only && k !== only) continue;
    chrome.windows.remove(helpers[k].winId).catch(() => {});
    delete helpers[k];
  }
  if (!only) {
    const { helperWins = [] } = await chrome.storage.session.get('helperWins');
    helperWins.forEach((id) => chrome.windows.remove(id).catch(() => {}));
    chrome.storage.session.set({ helperWins: [] });
  }
}

// ---------------- Dcard ----------------
const DCARD = 'https://www.dcard.tw';
// 這兩個函式在 dcard.tw 頁面裡執行（MAIN world），跟 Dcard 自己的請求一樣。
async function dcardListInPage(forum) {
  const challenged = () => /稍候|Just a moment/.test(document.title) || document.querySelector('[name="cf-turnstile-response"], #challenge-form');
  for (let i = 0; i < 10 && challenged(); i++) await new Promise((r) => setTimeout(r, 1000));
  if (challenged()) return { challenge: true };
  try {
    const r = await fetch(`/service/api/v2/forums/${forum}/posts?popular=true&limit=30`);
    if (r.ok) return { posts: await r.json() };
  } catch {}
  const seen = new Map();
  for (let i = 0; i < 10 && seen.size < 5; i++) {
    document.querySelectorAll(`a[href*="/f/${forum}/p/"]`).forEach((a) => {
      const id = a.getAttribute('href').match(/\/p\/(\d+)/)?.[1];
      const title = a.textContent.trim();
      if (id && title && !seen.has(id)) seen.set(id, { id: Number(id), title, excerpt: '', forumAlias: forum });
    });
    if (seen.size < 5) await new Promise((r) => setTimeout(r, 800));
  }
  return seen.size ? { posts: [...seen.values()] } : { challenge: true };
}
async function dcardDetailInPage(id) {
  try {
    const [p, c] = await Promise.all([fetch(`/service/api/v2/posts/${id}`), fetch(`/service/api/v2/posts/${id}/comments?limit=50`)]);
    if (p.ok) return { post: await p.json(), comments: c.ok ? await c.json() : [] };
  } catch {}
  return { text: document.querySelector('article')?.innerText || '' };
}
function dcardWho(p) { return p.anonymousSchool || !p.school ? '匿名' : [p.school, p.anonymousDepartment ? '' : p.department].filter(Boolean).join(' '); }
async function dcardList(forum) {
  const res = await helperRun('dcard', `${DCARD}/f/${forum}`, dcardListInPage, [forum], 'MAIN');
  if (res?.challenge) throw Object.assign(new Error('challenge'), { challenge: true });
  return res.posts.map((p) => ({
    id: 'dcard:' + p.id, src: 'dcard', folder: 'dcard:' + forum, tag: 'Dcard ' + (p.forumName || forum),
    from: dcardWho(p), fromAddr: `${p.gender === 'F' ? '女' : p.gender === 'M' ? '男' : '卡友'}@${p.forumName || forum}`,
    subject: p.title, snippet: p.excerpt || '', time: p.createdAt ? Date.parse(p.createdAt) : Date.now(),
    url: `${DCARD}/f/${p.forumAlias || forum}/p/${p.id}`, dcardId: p.id,
    meta: p.likeCount != null ? `${p.likeCount} 個心情・${p.commentCount} 則留言` : '',
  }));
}
async function dcardDetail(mail) {
  let res = await helperRun('dcard', mail.url.replace(/\/p\/.*/, ''), dcardDetailInPage, [mail.dcardId], 'MAIN');
  if (!res.post) res = await helperRun('dcard', mail.url, dcardDetailInPage, [mail.dcardId], 'MAIN');
  if (!res.post) return { body: res.text || '讀不到內文，請按「在原站開啟」。', replies: [], images: [] };
  const lines = (res.post.content || '').split('\n');
  const images = lines.map((l) => l.trim()).filter((l) => IMG_RE.test(l) || /megapx|imgur/.test(l) && /^https?:\/\//.test(l));
  return {
    body: lines.filter((l) => !images.includes(l.trim())).join('\n').trim(),
    images,
    replies: (Array.isArray(res.comments) ? res.comments : []).filter((c) => !c.hidden && c.content).map((c) => ({
      kind: `B${c.floor}`, user: dcardWho(c), text: c.content, time: c.createdAt ? new Date(c.createdAt).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
    })),
  };
}

// ---------------- Instagram ----------------
// 在 instagram.com 首頁裡執行：捲幾次，把貼文卡片讀出來。
async function igListInPage(rounds) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 20 && !document.querySelector('article'); i++) {
    if (location.pathname.startsWith('/accounts/login') || document.querySelector('input[name="username"]')) return { login: true };
    await wait(500);
  }
  if (!document.querySelector('article')) return { login: !document.cookie.includes('ds_user_id') };
  const posts = new Map();
  const read = (art) => {
    const hrefs = [...art.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    const code = hrefs.map((h) => h.match(/\/(?:p|reel)\/([\w-]+)/)?.[1]).find(Boolean);
    if (!code || posts.has(code)) return;
    const user = hrefs.map((h) => h.match(/^\/([\w.]+)\/$/)?.[1]).find(Boolean) || '';
    const lines = art.innerText.split('\n').map((l) => l.trim()).filter(Boolean);
    const at = lines.indexOf(user, lines.indexOf(user) + 1);
    const caption = (at > 0 ? lines.slice(at + 1) : []).filter((l) => !/^(更多|more|…|查看全部.*|View all.*|新增留言.*|Add a comment.*|查看翻譯|See translation)$/i.test(l)).join('\n').replace(/\.\.\.\s*$/, '');
    const imgs = [...art.querySelectorAll('img')].filter((im) => !/大頭貼照|profile picture/i.test(im.alt) && im.getBoundingClientRect().width > 150).map((im) => im.currentSrc || im.src);
    const video = art.querySelector('video');
    posts.set(code, {
      code, user, caption, imgs: [...new Set(imgs)], video: !!video, poster: video?.poster || '',
      time: art.querySelector('time')?.getAttribute('datetime') || '', sponsored: /贊助|Sponsored/.test(art.innerText.slice(0, 200)),
    });
  };
  for (let i = 0; i < rounds; i++) {
    document.querySelectorAll('article').forEach(read);
    window.scrollBy(0, innerHeight * 1.5);
    await wait(900);
  }
  document.querySelectorAll('article').forEach(read);
  return { posts: [...posts.values()].filter((p) => !p.sponsored) };
}
async function igList() {
  const res = await helperRun('ig', 'https://www.instagram.com/', igListInPage, [6]);
  if (res?.login) throw Object.assign(new Error('login'), { login: true });
  return res.posts.map((p) => {
    const [first = '', ...rest] = p.caption.split('\n');
    const media = p.imgs.length ? p.imgs : p.poster ? [p.poster] : [];
    return {
      id: 'ig:' + p.code, src: 'ig', folder: 'ig:feed', tag: 'IG 動態', from: p.user, fromAddr: `${p.user}@instagram`,
      subject: first || '（沒有文字）', snippet: rest.join(' '), body: p.caption, time: p.time ? Date.parse(p.time) : Date.now(),
      url: `https://www.instagram.com/p/${p.code}/`, images: media, isVideo: p.video,
      attach: media.length ? { kind: 'image', name: `IMG_${p.code.slice(0, 4).toUpperCase()}.jpg`, count: media.length } : null,
    };
  });
}
// 讀信時抓貼文頁：og 標籤有完整內文、讚數和封面圖（影片也有）。
async function igDetail(mail) {
  const base = { body: mail.body || '', images: mail.images || [] };
  try {
    const doc = parseHTML(await fetchText(mail.url));
    const og = (p) => doc.querySelector(`meta[property="og:${p}"]`)?.content || '';
    const m = og('description').match(/^(.*?) - [\s\S]*?:\s*"([\s\S]*)"\.?$/);
    return {
      body: m?.[2] || base.body,
      meta: m?.[1] || '',
      images: base.images.length ? base.images : og('image') ? [og('image')] : [],
    };
  } catch { return base; }
}
