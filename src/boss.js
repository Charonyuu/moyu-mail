// 老闆鍵畫面：一張看起來在認真編的預算試算表（照設計稿 5）。
function renderBoss(el) {
  const fmt = (v) => v.toLocaleString('en-US');
  const depts = [['行銷部', 2100, 2350, 2200, 2800], ['研發部', 4200, 4300, 4500, 4600], ['業務部', 1800, 1900, 2100, 2400], ['人事部', 650, 640, 700, 720], ['客服部', 520, 540, 560, 600], ['財務部', 410, 420, 430, 450], ['資訊部', 980, 1020, 1100, 1180], ['行政部', 300, 310, 320, 330]];
  const pct = [6.2, 3.1, 8.4, -1.5, 2.0, 0.8, 5.7, -0.4];
  const rows = [['部門（單位：千元）', 'Q1', 'Q2', 'Q3', 'Q4', '合計', '較去年', '備註', 'head']];
  depts.forEach(([a, ...q], i) => rows.push([a, ...q.map(fmt), fmt(q.reduce((s, x) => s + x, 0)), (pct[i] > 0 ? '+' : '') + pct[i] + '%', i === 1 ? '含新專案人力' : '', pct[i] < 0 ? 'neg' : 'pos']));
  const tot = depts.reduce((s, [, ...q]) => s.map((v, k) => v + q[k]), [0, 0, 0, 0]);
  rows.push(['總計', ...tot.map(fmt), fmt(tot.reduce((s, x) => s + x, 0)), '+4.3%', '', 'total']);
  while (rows.length < 32) rows.push(['', '', '', '', '', '', '', '', '']);
  const cols = 'ABCDEFGHIJ'.split('');
  el.innerHTML = `
<style>
#boss{position:fixed;inset:0;background:#fff;display:flex;flex-direction:column;font:13px "Noto Sans TC","PingFang TC",system-ui,sans-serif;color:#1f2328}
#boss .bh{display:flex;align-items:center;gap:14px;padding:10px 16px 6px}
#boss .menus{display:flex;gap:14px;color:#4a5260}
#boss .share{margin-left:auto;height:36px;padding:0 18px;border:0;border-radius:18px;background:#cfe8dc;color:#12452f;font:inherit;font-size:14px}
#boss .tb{display:flex;align-items:center;gap:10px;margin:0 12px;padding:6px 12px;background:#eef2f5;border-radius:20px;color:#3c4350}
#boss .tb i.s{width:1px;height:18px;background:#c7cedb}
#boss .fx{display:flex;gap:10px;padding:6px 16px;border-bottom:1px solid #e1e4ea}
#boss .grid{flex:1;overflow:auto}
#boss table{border-collapse:collapse;min-width:100%}
#boss td,#boss th{border-right:1px solid #e1e4ea;border-bottom:1px solid #e1e4ea;padding:0 8px;height:26px;white-space:nowrap;min-width:110px}
#boss th,#boss td.n{background:#f5f7fa;color:#4a5260;font-weight:400;text-align:center;min-width:40px}
#boss td.num{text-align:right}#boss tr.head td,#boss tr.total td{font-weight:700}#boss tr.head td:not(.n){background:#e7f3ed}
#boss td.neg{color:#b42318}#boss td.pos{color:#1d5c32}#boss td.sel{outline:2px solid #1e7b5a;outline-offset:-2px}
#boss .ft{display:flex;align-items:center;gap:4px;padding:4px 12px;border-top:1px solid #e1e4ea;background:#f5f7fa}
#boss .ft span{padding:6px 14px}#boss .ft .on{background:#fff;border-radius:4px;color:#1e7b5a;font-weight:700}
</style>
<div class="bh"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1e7b5a" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/></svg>
<div><div style="font-size:18px">2027 年度預算規劃</div><div class="menus"><span>檔案</span><span>編輯</span><span>檢視</span><span>插入</span><span>格式</span><span>資料</span><span>工具</span></div></div>
<span style="margin-left:auto;color:#4a5260">上次編輯是在 2 分鐘前</span><button class="share" style="margin-left:14px">共用</button></div>
<div class="tb"><span>100%</span><i class="s"></i><span>NT$</span><span>%</span><span>.0</span><i class="s"></i><span>預設字型</span><span>10</span><i class="s"></i><b>B</b><i>I</i><s>S</s></div>
<div class="fx"><span style="width:70px;color:#4a5260">F7</span><i style="color:#4a5260">fx</i><span style="font-family:ui-monospace,monospace">=SUM(B7:E7)</span></div>
<div class="grid"><table><thead><tr><th></th>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>
${rows.map((r, i) => `<tr class="${r[8] === 'head' || r[8] === 'total' ? r[8] : ''}"><td class="n">${i + 1}</td><td>${r[0]}</td>${[1, 2, 3, 4, 5].map((k) => `<td class="num${i === 6 && k === 5 ? ' sel' : ''}">${r[k]}</td>`).join('')}<td class="num ${r[8] === 'neg' || r[8] === 'pos' ? r[8] : ''}">${r[6]}</td><td>${r[7]}</td><td></td><td></td></tr>`).join('')}
</tbody></table></div>
<div class="ft"><span class="on">總表</span><span>行銷</span><span>研發</span><span>人事</span><span style="margin-left:auto;color:#4a5260">加總：NT$ ${fmt(tot.reduce((s, x) => s + x, 0) * 1000)}</span><span style="color:#4a5260">就緒</span></div>`;
}
