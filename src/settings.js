// 設定的唯一來源：popup 和信箱頁都從這裡讀。
const DEFAULTS = {
  ptt: ['Gossiping', 'Tech_Job', 'Stock'],
  dcard: ['talk', 'job'],
  ytKeywords: ['料理', '貓', '開箱'],
  ytSubs: true,
  ig: true,
  boss: 'sheet', // sheet | url
  bossUrl: '',
  blur: true,
};
async function getSettings() {
  const s = { ...DEFAULTS, ...(await chrome.storage.sync.get(Object.keys(DEFAULTS))) };
  const board = (b) => /^[A-Za-z0-9_-]+$/.test(b); // 看板名會放進網址路徑
  s.ptt = s.ptt.filter(board);
  s.dcard = s.dcard.filter(board);
  return s;
}
const splitList = (s) => s.split(/[,，\s]+/).map((x) => x.trim()).filter(Boolean);
