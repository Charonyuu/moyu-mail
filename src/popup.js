const $ = (id) => document.getElementById(id);
(async () => {
  const s = await getSettings();
  for (const k of ['ptt', 'dcard', 'ytKeywords']) $(k).value = s[k].join(', ');
  for (const k of ['ytSubs', 'ig', 'blur']) $(k).checked = s[k];
  document.querySelector(`input[name=boss][value=${s.boss}]`).checked = true;
  $('bossUrl').value = s.bossUrl;
  $('bossUrl').hidden = s.boss !== 'url';
  const [cmd] = await chrome.commands.getAll();
  if (cmd?.shortcut) $('cmdKey').textContent = cmd.shortcut;
})();
async function save() {
  const boss = document.querySelector('input[name=boss]:checked')?.value || 'sheet';
  $('bossUrl').hidden = boss !== 'url';
  let bossUrl = $('bossUrl').value.trim();
  if (bossUrl && !/^https?:\/\//.test(bossUrl)) bossUrl = ''; // 只接受網址，避免 javascript: 之類
  await chrome.storage.sync.set({
    ptt: splitList($('ptt').value), dcard: splitList($('dcard').value), ytKeywords: splitList($('ytKeywords').value),
    ytSubs: $('ytSubs').checked, ig: $('ig').checked, blur: $('blur').checked, boss, bossUrl,
  });
  $('saved').textContent = '已儲存';
  setTimeout(() => ($('saved').textContent = ''), 1500);
}
document.addEventListener('change', save);
$('open').addEventListener('click', async () => {
  const url = chrome.runtime.getURL('mail.html');
  const [tab] = await chrome.tabs.query({ url: url + '*' });
  if (tab) { chrome.tabs.update(tab.id, { active: true }); chrome.windows.update(tab.windowId, { focused: true }); }
  else chrome.tabs.create({ url });
  window.close();
});
