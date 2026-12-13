from gen import *
main = '''    <main style="flex: 999 1 560px; min-width: 0; background: #fff; border-radius: 16px; display: flex; flex-direction: column; overflow: hidden">
''' + toolbar('https://www.ptt.cc/bbs/Gossiping/index.html', '第 1 封，共 128 封') + '''      <article style="padding: 20px 32px 32px 72px; display: flex; flex-direction: column; gap: 18px; max-width: 980px">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
          <h1 style="margin: 0; font-size: 22px; font-weight: 500">[問卦] 尾牙抽到一台除濕機該開心嗎</h1>
          <span style="font-size: 12px; padding: 1px 8px; border-radius: 4px; background: #fde2d4; color: #8a3a12">Gossiping</span>
        </div>
''' + sender(AVBG='#e8875a', AVL='小', FROMNAME='小明不是我', FROMADDR='abc123@Gossiping', SENTAT='下午 3:12（12 分鐘前）') + '''        <div style="font-size: 15px; line-height: 1.8; white-space: pre-line; padding-left: 54px">如題
剛剛尾牙抽完
同事抽到現金，我抽到一台除濕機

說實話台北冬天確實很需要
但心裡還是有點空空的

有沒有尾牙抽到實用家電的八卦？</div>
        <div style="margin-left: 54px; display: flex; align-items: center; gap: 12px; font-size: 13px; color: #4a5260">
          <span style="flex: 1; height: 1px; background: #e3e7ee"></span>87 則回覆（推 61・噓 4・→ 22）<span style="flex: 1; height: 1px; background: #e3e7ee"></span>
        </div>
        <div style="margin-left: 54px; display: flex; flex-direction: column; border: 1px solid #e3e7ee; border-radius: 12px; overflow: hidden">
          <sc-for list="{{replies}}" as="r" hint-placeholder-count="7">
            <div style="display: flex; align-items: flex-start; gap: 12px; padding: 10px 16px; border-bottom: 1px solid #eef1f6; font-size: 14px">
              <span style="width: 28px; height: 28px; border-radius: 14px; background: #e1e6ef; color: #3c4350; display: grid; place-items: center; font-size: 12px; font-weight: 700; flex-shrink: 0">{{r.initial}}</span>
              <div style="flex: 1; min-width: 0">
                <div style="display: flex; align-items: center; gap: 8px"><b style="font-weight: 500">{{r.user}}</b><span style="font-size: 11px; padding: 0 6px; border-radius: 4px; background: {{r.bg}}; color: {{r.fg}}">{{r.kind}}</span></div>
                <div style="color: #1f2328">{{r.text}}</div>
              </div>
              <span style="font-size: 12px; color: #4a5260">{{r.time}}</span>
            </div>
          </sc-for>
          <button style="height: 44px; border: 0; background: #f5f7fb; font: inherit; font-size: 14px; color: #2f5bea">顯示其餘 80 則回覆</button>
        </div>
        <div style="margin-left: 54px; display: flex; gap: 10px">
          <a href="https://www.ptt.cc/bbs/Gossiping/index.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 5 5v6"/></svg>回覆</a>
          <a href="ReadYt.dc.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px">下一封<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        </div>
      </article>
    </main>'''
js = '''    const K = { '推': ['#dff3e4', '#1d5c32'], '噓': ['#fbe3e3', '#8a1c1c'], '→': ['#eef1f6', '#4a5260'] };
    const replies = [
      ['pinkpanda', '推', '除濕機很實用欸 冬天曬衣服救星', '15:14'],
      ['k1983', '推', '我抽到一箱衛生紙 你贏了', '15:15'],
      ['notbot', '→', '現金比較香吧', '15:15'],
      ['coldfront', '噓', '去年抽到電鍋的路過', '15:16'],
      ['moonwalker', '推', '公司有抽獎就不錯了', '15:18'],
      ['tea_lover', '→', '轉賣吧 二手市場很好賣', '15:19'],
      ['sunnyday', '推', '台北人必備 真心推', '15:21']
    ].map(([user, kind, text, time]) => ({ user, kind, text, time, initial: user[0].toUpperCase(), bg: K[kind][0], fg: K[kind][1] }));'''
build('ReadPtt.dc.html', '讀信・PTT', main, js, ', replies')
