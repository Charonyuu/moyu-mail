// 全域老闆鍵：在信箱分頁就切換；在其他分頁就開一個工作畫面蓋上去。
chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'boss-key') return;
  const mailUrl = chrome.runtime.getURL('mail.html');
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  // 不要 tabs 權限：用 getContexts 認出哪些分頁是信箱頁
  const mailTabs = (await chrome.runtime.getContexts({ contextTypes: ['TAB'] })).filter((c) => c.documentUrl.startsWith(mailUrl));
  if (tab && mailTabs.some((c) => c.tabId === tab.id)) return chrome.runtime.sendMessage({ boss: tab.id });
  const { boss = 'sheet', bossUrl = '' } = await chrome.storage.sync.get(['boss', 'bossUrl']);
  chrome.tabs.create({ url: boss === 'url' && bossUrl ? bossUrl : mailUrl + '#boss' });
});
