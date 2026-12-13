// 信箱頁：收信、列表、讀信、老闆鍵。網站內容都用 esc() 當純文字放進畫面。
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel) => document.querySelector(sel);
const ICON = {
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
  reply: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 5 5v6"/>',
  prev: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  dots: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  chevR: '<path d="M9 6l6 6-6 6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
const PTT_TAGS = [['#fde2d4', '#8a3a12', '#e8875a'], ['#dbe7ff', '#1f3f8a', '#5b7fe0'], ['#dff3e4', '#1d5c32', '#4caf6e'], ['#fdf1cc', '#7a5a00', '#d4a017']];
const SRC_TAG = { yt: ['#fbe3e3', '#8a1c1c', '#d9534f'], sys: ['#eef1f6', '#3c4350', '#8b93a1'] };
const ORDER = ['ptt', 'yt'];
const TABS = [['all', '全部'], ['ptt', 'PTT'], ['yt', '影片']];

const S = {
  settings: null, mails: new Map(), folders: [], details: new Map(),
  read: new Set(), star: new Set(), later: new Set(),
  folder: 'inbox', tab: 'all', q: '', open: null, pending: new Set(), showAll: false, boss: false,
};

function tagColor(m) {
  if (m.src === 'ptt') return PTT_TAGS[Math.max(0, S.settings.ptt.indexOf(m.tag)) % PTT_TAGS.length];
  return SRC_TAG[m.src];
}
function fmtTime(t) {
  const d = new Date(t), now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString('zh-TW', { hour: 'numeric', minute: '2-digit' });
  if (d.getFullYear() === now.getFullYear()) return `${d.getMonth() + 1}月${d.getDate()}日`;
  return d.toLocaleDateString('zh-TW');
}
function ago(t) {
  const m = Math.round((Date.now() - t) / 6e4);
  return m < 60 ? `${Math.max(m, 1)} 分鐘前` : m < 1440 ? `${Math.round(m / 60)} 小時前` : `${Math.round(m / 1440)} 天前`;
}
function saveSets() { chrome.storage.local.set({ read: [...S.read].slice(-3000), star: [...S.star], later: [...S.later] }); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2600); }

// ---------------- 收信 ----------------
function addMails(list) { for (const m of list) if (!S.mails.has(m.id)) S.mails.set(m.id, m); }
function sysMail(key, subject, body, action) {
  addMails([{ id: 'sys:' + key, src: 'sys', folder: 'inbox', tag: '系統', from: '系統管理員', fromAddr: 'admin@信箱', subject, snippet: body.split('\n')[0], body, time: Date.now(), action }]);
}
async function job(name, fn) {
  S.pending.add(name); render();
  try { await fn(); } catch (e) { console.warn(name, e); handleError(name, e); }
  S.pending.delete(name); render();
}
function handleError(name, e) {
  if (e.over18) return sysMail('over18', `PTT ${e.over18} 板要先確認年齡`, `這個看板要確認已滿 18 歲才能看。\n如果你已滿 18 歲，按下面的按鈕到 PTT 網頁版按「我同意」，再回來按重新整理。`, { label: '開 PTT 確認年齡', url: `https://www.ptt.cc/bbs/${e.over18}/index.html` });
  sysMail('err:' + name, `${name} 收信失敗`, `錯誤：${e.message}\n可以稍後按重新整理再試一次。`);
}
async function loadAll() {
  const s = S.settings;
  S.mails = new Map([...S.mails].filter(([id]) => !id.startsWith('sys:')));
  S.folders = [
    ...s.ptt.map((b, i) => ['ptt:' + b, 'PTT／' + b, PTT_TAGS[i % PTT_TAGS.length][2]]),
  ];
  const jobs = [
    ...s.ptt.map((b) => job('PTT ' + b, async () => { addMails(await pttList(b)); prefetchPtt(); })),
    job('YouTube', async () => {
      const r = await ytList(s);
      S.folders.push(...r.folders.map(([k, l]) => [k, l, SRC_TAG.yt[2]]));
      addMails(r.mails);
    }),
  ];
  await Promise.all(jobs);
}
let prefetching = false;
async function prefetchPtt() {
  if (prefetching) return;
  prefetching = true;
  const todo = () => [...S.mails.values()].filter((m) => m.src === 'ptt' && !S.details.has(m.id)).sort((a, b) => b.time - a.time).slice(0, 60);
  const worker = async () => {
    for (let m; (m = todo().find((x) => !x.fetching));) {
      m.fetching = true;
      try {
        const d = await pttDetail(m);
        S.details.set(m.id, d);
        const nrec = m.snippet;
        m.snippet = d.body.replace(/\s+/g, ' ').slice(0, 120);
        if (nrec && !m.meta) m.meta = nrec;
        if (d.images.length) m.attach = { kind: 'image', name: `圖片 ${d.images.length} 張`, count: d.images.length };
        renderSoon();
      } catch { S.details.set(m.id, null); }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  prefetching = false;
}

// ---------------- 畫面 ----------------
let soon;
function renderSoon() { if (!soon) soon = requestAnimationFrame(() => { soon = null; if (!S.open) render(); }); }
function visible() {
  const q = S.q.toLowerCase();
  return [...S.mails.values()].filter((m) => {
    if (S.folder === 'star' && !S.star.has(m.id)) return false;
    if (S.folder === 'later' && !S.later.has(m.id)) return false;
    if (!['inbox', 'star', 'later'].includes(S.folder) && m.folder !== S.folder) return false;
    if (S.tab !== 'all' && m.src !== S.tab) return false;
    return !q || `${m.from} ${m.subject} ${m.snippet} ${m.tag}`.toLowerCase().includes(q);
  }).sort((a, b) => (b.src === 'sys') - (a.src === 'sys') || b.time - a.time); // 系統通知置頂
}
function unread(filter = () => true) { let n = 0; for (const m of S.mails.values()) if (!S.read.has(m.id) && filter(m)) n++; return n; }
function renderSide() {
  const f = (key, icon, label, cnt) => `<a class="folder${S.folder === key ? ' on' : ''}" href="#f/${encodeURIComponent(key)}">${icon}<span class="lbl">${esc(label)}</span><span class="cnt">${cnt || ''}</span></a>`;
  $('#side').innerHTML = `<button class="compose" id="compose">${svg('pen')}<span class="lbl">撰寫</span></button>
    ${f('inbox', svg('inbox'), '收件匣', unread())}${f('star', svg('star'), '已加星號', '')}${f('later', svg('clock'), '稍後再看', S.later.size)}
    <div class="sec">標籤</div>
    ${[...S.folders].sort((a, b) => ORDER.indexOf(a[0].split(':')[0]) - ORDER.indexOf(b[0].split(':')[0])).map(([k, l, c]) => f(k, `<span class="dot" style="background:${c}"></span>`, l, unread((m) => m.folder === k))).join('')}`;
  document.title = `收件匣 (${unread()}) - 信箱`;
}
function renderList() {
  const list = visible();
  const status = S.pending.size ? `<div class="status">正在收信：${[...S.pending].map(esc).join('、')}…</div>` : '';
  $('#main').innerHTML = `<div class="bar">
      <input type="checkbox" aria-label="全選" style="width:18px;height:18px;margin:0 10px">
      <button class="icon-btn" aria-label="重新整理" id="refresh">${svg('refresh')}</button>
      <button class="icon-btn" aria-label="更多" data-noop>${svg('dots')}</button>
      <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button class="tab${S.tab === k ? ' on' : ''}" role="tab" aria-selected="${S.tab === k}" data-tab="${k}">${l}</button>`).join('')}</div>
      <span class="muted right">${list.length ? `1–${list.length} 列，共 ${list.length} 列` : ''}</span>
      <button class="icon-btn" aria-label="較新" disabled>${svg('chevL')}</button><button class="icon-btn" aria-label="較舊" disabled>${svg('chevR')}</button>
    </div>${status}
    <div class="list">${list.length ? list.map(rowHTML).join('') : `<div class="empty">${S.pending.size ? '收信中…' : '這裡沒有信件'}</div>`}</div>`;
}
function rowHTML(m) {
  const [bg, fg] = tagColor(m);
  const a = m.attach;
  const chip = a ? `<span class="chip">${a.kind === 'video' ? svg('video').replace('<svg', '<svg style="color:#c0392b"') : svg('image').replace('<svg', '<svg style="color:#7b3fa0"')}${esc(a.kind === 'video' ? `${a.name}${a.length ? ' ' + a.length : ''}` : a.name)}</span>` : '';
  return `<div class="row${S.read.has(m.id) ? '' : ' unread'}" data-open="${esc(m.id)}">
    <input type="checkbox" aria-label="選取" data-noopen>
    <button class="star${S.star.has(m.id) ? ' on' : ''}" aria-label="加星號" data-star="${esc(m.id)}">${svg('star')}</button>
    <span class="from">${esc(m.from)}</span>
    <span class="line"><span class="tag" style="background:${bg};color:${fg}">${esc(m.tag)}</span><span class="subj">${esc(m.subject)}</span><span class="snip">${m.snippet ? '－ ' + esc(m.snippet) : ''}</span></span>
    ${chip}<span class="time">${esc(fmtTime(m.time))}</span></div>`;
}
async function renderReader(id) {
  const m = S.mails.get(id);
  if (!m) { location.hash = ''; return; }
  if (!S.read.has(id)) { S.read.add(id); saveSets(); renderSide(); }
  const list = visible(), i = list.findIndex((x) => x.id === id);
  const [bg, fg] = tagColor(m);
  $('#main').innerHTML = `<div class="bar">
      <a class="icon-btn" href="#f/${encodeURIComponent(S.folder)}" aria-label="返回收件匣">${svg('back')}</a>
      <button class="icon-btn" aria-label="封存" data-act="archive">${svg('archive')}</button>
      <button class="icon-btn" aria-label="稍後再看" data-act="later">${svg('clock')}</button>
      <button class="icon-btn" aria-label="標為未讀" data-act="unread">${svg('mail')}</button>
      ${m.url ? `<a href="${esc(m.url)}" target="_blank" rel="noopener" style="margin-left:8px;font-size:13px;color:#2f5bea;padding:8px 10px">在原站開啟</a>` : ''}
      <span class="muted right">${i >= 0 ? `第 ${i + 1} 封，共 ${list.length} 封` : ''}</span>
    </div>
    <div class="reader"><article>
      <div class="subject"><h1>${esc(m.subject)}</h1><span class="tag" style="background:${bg};color:${fg}">${esc(m.tag)}</span></div>
      <div class="sender"><span class="av" style="background:${tagColor(m)[2]}">${esc([...m.from][0] || '?')}</span>
        <div class="who"><div><b>${esc(m.from)}</b> <span class="addr">&lt;${esc(m.fromAddr)}&gt;</span></div><div class="addr">寄給 我</div></div>
        <span class="addr" style="white-space:nowrap">${esc(fmtTime(m.time))}（${ago(m.time)}）</span></div>
      <div id="detail" class="indent"><div class="content muted">載入中…</div></div>
      <div class="btns indent">
        ${m.url ? `<a class="pill" href="${esc(m.url)}" target="_blank" rel="noopener">${svg('reply')}回覆</a>` : ''}
        ${m.action ? `<a class="pill primary" href="${esc(m.action.url)}" target="_blank" rel="noopener">${esc(m.action.label)}</a>` : ''}
        ${i > 0 ? `<a class="pill" href="#m/${encodeURIComponent(list[i - 1].id)}">${svg('prev')}上一封</a>` : ''}
        ${i >= 0 && i < list.length - 1 ? `<a class="pill" href="#m/${encodeURIComponent(list[i + 1].id)}">下一封${svg('next')}</a>` : ''}
      </div>
    </article></div>`;
  let d = S.details.get(id);
  try {
    if (!d) {
      d = m.src === 'ptt' ? await pttDetail(m) : m.src === 'yt' ? await ytDetail(m) : { body: m.body || '' };
      S.details.set(id, d);
    }
  } catch (e) { d = { body: `讀取失敗：${e.message}` }; }
  if (S.open !== id) return;
  $('#detail').innerHTML = detailHTML(m, d);
  if (m.src === 'yt') {
    // 低調模式：滑鼠在影片上才播，移開就暫停並蓋成待下載的檔案（.away 顯示 .cover）。
    // 不用 CSS :hover：滑鼠直接進 YouTube iframe 時外層收不到，所以移開時讓檔案卡接住滑鼠。
    const att = $('#att');
    att.classList.add('away');
    att.addEventListener('mouseenter', () => { att.classList.remove('away'); if (S.settings.blur) $('#att iframe') ? ytCmd('playVideo') : startVideo(); });
    att.addEventListener('mouseleave', () => { att.classList.add('away'); if (S.settings.blur) ytCmd('pauseVideo'); });
  }
}
function detailHTML(m, d) {
  let h = `<div class="content">${esc(d.body || '（沒有內文）')}</div>`;
  if (d.meta || m.meta) h += `<div class="muted" style="margin-top:8px">${esc(d.meta || m.meta)}</div>`;
  if (m.src === 'yt') {
    h += `<div style="display:flex;flex-direction:column;gap:10px;margin-top:18px"><div class="muted">1 個附件・${S.settings.blur ? '滑鼠移上去就播放' : '點一下在信裡播放'}</div>
      <div class="attach" id="att"><button class="player" id="play" aria-label="播放 ${esc(m.attach.name)}"><img src="${esc(m.thumb)}" alt=""><span class="play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>${m.attach.length ? `<span class="len">${esc(m.attach.length)}</span>` : ''}</button>
      <div class="cover" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M10 12l4 2.5-4 2.5z"/></svg><div class="fn">${esc(m.attach.name)}</div><div class="fs">無法預覽這個檔案，請下載後開啟</div><span class="dl">下載</span></div>
      <div class="meta">${svg('video')}<span class="name">${esc(m.attach.name)}</span><span class="muted">MP4</span><button class="small" id="mini">縮成小視窗</button></div></div></div>`;
  }
  const imgs = d.images || [];
  if (imgs.length) {
    h += `<div style="display:flex;flex-direction:column;gap:10px;margin-top:18px"><div class="muted" style="display:flex;gap:10px;align-items:center">${imgs.length} 個附件${S.settings.blur ? '<span class="note">圖片預設模糊，滑過才顯示</span>' : ''}${m.isVideo ? '<span class="note">這篇是影片，按「在原站開啟」看</span>' : ''}</div>
      <div class="tiles">${imgs.map((src, k) => `<figure class="tile"><a class="ph" href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer"></a><figcaption>${svg('image')}IMG_${String(k + 1).padStart(4, '0')}.jpg</figcaption></figure>`).join('')}</div></div>`;
  }
  const rs = d.replies || [];
  if (rs.length) {
    const K = { 推: ['#dff3e4', '#1d5c32'], 噓: ['#fbe3e3', '#8a1c1c'] };
    const count = m.src === 'ptt' ? `${rs.length} 則回覆（推 ${rs.filter((r) => r.kind === '推').length}・噓 ${rs.filter((r) => r.kind === '噓').length}・→ ${rs.filter((r) => r.kind === '→').length}）` : `${rs.length} 則回覆`;
    const shown = S.showAll ? rs : rs.slice(0, 20);
    h += `<div class="sep" style="margin-top:18px">${count}</div><div class="thread" style="margin-top:18px">${shown.map((r) => {
      const [bg, fg] = K[r.kind] || ['#eef1f6', '#4a5260'];
      return `<div class="reply"><span class="rav">${esc(([...r.user][0] || '?').toUpperCase())}</span><div class="rb"><div class="rh"><b style="font-weight:500">${esc(r.user)}</b><span class="k" style="background:${bg};color:${fg}">${esc(r.kind)}</span></div><div>${esc(r.text)}</div></div><span class="muted">${esc(r.time)}</span></div>`;
    }).join('')}${rs.length > shown.length ? `<button class="more" id="showAll">顯示其餘 ${rs.length - shown.length} 則回覆</button>` : ''}</div>`;
  }
  return h;
}
function render() {
  renderSide();
  if (S.open) return;
  renderList();
}

// ---------------- 老闆鍵 ----------------
function startVideo() {
  const btn = $('#play');
  if (!btn || btn.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(S.mails.get(S.open).videoId)}?autoplay=1&rel=0&enablejsapi=1`;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  btn.replaceChildren(f);
}
// YouTube 內嵌播放器的 postMessage 指令（enablejsapi=1）
function ytCmd(func) { $('#att iframe')?.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*'); }
function setBoss(on) {
  if (on && S.settings.boss === 'url' && S.settings.bossUrl) { location.href = S.settings.bossUrl; return; }
  S.boss = on;
  document.body.classList.toggle('boss', on);
  $('#boss').hidden = !on;
  if (on) {
    renderBoss($('#boss'));
    document.querySelectorAll('#main iframe').forEach((f) => f.remove()); // 影片馬上停
    const att = $('#att'); if (att) att.classList.remove('mini');
    document.title = '2027 年度預算規劃';
  } else {
    $('#boss').innerHTML = '';
    if (S.open) renderReader(S.open); else render();
    renderSide();
  }
  $('#favicon').href = on ? 'icons/sheet.svg' : 'icons/mail.svg';
}

// ---------------- 事件 ----------------
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'boss') { history.replaceState(null, '', '#'); setBoss(true); return; }
  S.showAll = false;
  if (h.startsWith('m/')) { S.open = h.slice(2); renderSide(); renderReader(S.open); return; }
  S.open = null;
  if (h.startsWith('f/')) S.folder = h.slice(2);
  render();
}
document.addEventListener('click', (e) => {
  const t = e.target;
  const star = t.closest('[data-star]');
  if (star) { const id = star.dataset.star; S.star.has(id) ? S.star.delete(id) : S.star.add(id); saveSets(); star.classList.toggle('on'); e.stopPropagation(); return; }
  if (t.closest('[data-noopen]')) return;
  const row = t.closest('[data-open]');
  if (row) { location.hash = 'm/' + encodeURIComponent(row.dataset.open); return; }
  const tab = t.closest('[data-tab]');
  if (tab) { S.tab = tab.dataset.tab; render(); return; }
  if (t.closest('#refresh')) { loadAll(); return; }
  if (t.closest('#compose')) { toast('這個信箱只收不寄 :)'); return; }
  if (t.closest('#menuBtn')) { document.body.classList.toggle('nav-collapsed'); return; }
  if (t.closest('#bossBtn')) { setBoss(true); return; }
  if (t.closest('#settingsBtn')) { chrome.tabs.create({ url: chrome.runtime.getURL('popup.html') }); return; }
  if (t.closest('#showAll')) { S.showAll = true; $('#detail').innerHTML = detailHTML(S.mails.get(S.open), S.details.get(S.open)); return; }
  if (t.closest('#play')) { startVideo(); return; }
  if (t.closest('#mini')) { $('#att').classList.toggle('mini'); t.closest('#mini').textContent = $('#att').classList.contains('mini') ? '放回信裡' : '縮成小視窗'; return; }
  const act = t.closest('[data-act]')?.dataset.act;
  if (act === 'archive') { location.hash = 'f/' + encodeURIComponent(S.folder); return; }
  if (act === 'later') { S.later.add(S.open); saveSets(); renderSide(); toast('已加入「稍後再看」'); return; }
  if (act === 'unread') { S.read.delete(S.open); saveSets(); location.hash = 'f/' + encodeURIComponent(S.folder); }
});
$('#q').addEventListener('input', (e) => { S.q = e.target.value; if (S.open) location.hash = 'f/' + encodeURIComponent(S.folder); else render(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { e.preventDefault(); setBoss(!S.boss); }
});
window.addEventListener('hashchange', route);
chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.boss && msg.boss === (await chrome.tabs.getCurrent())?.id) setBoss(!S.boss);
});
chrome.storage.onChanged.addListener(async (ch, area) => {
  if (area !== 'sync') return;
  S.settings = await getSettings();
  document.body.classList.toggle('blur', S.settings.blur);
  if (['ptt', 'ytKeywords', 'ytSubs'].some((k) => k in ch)) { S.mails.clear(); S.details.clear(); loadAll(); }
});

// 只改本擴充自己發出的請求（initiatorDomains），不碰使用者其他分頁。
async function applyRules() {
  const addRules = [
    // YouTube 內嵌要有 Referer 才肯播（擴充頁不會送）
    { id: 1, priority: 1, action: { type: 'modifyHeaders', requestHeaders: [{ header: 'referer', operation: 'set', value: 'https://moyu-mail.local/' }] },
      condition: { requestDomains: ['youtube-nocookie.com', 'youtube.com'], resourceTypes: ['sub_frame'], initiatorDomains: [chrome.runtime.id] } },
  ];
  await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [1, 2], addRules });
}

(async function init() {
  S.settings = await getSettings();
  await applyRules();
  document.body.classList.toggle('blur', S.settings.blur);
  const st = await chrome.storage.local.get(['read', 'star', 'later']);
  S.read = new Set(st.read || []); S.star = new Set(st.star || []); S.later = new Set(st.later || []);
  route();
  loadAll();
})();
