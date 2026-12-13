from gen import *
main = '''    <main style="flex: 999 1 560px; min-width: 0; background: #fff; border-radius: 16px; display: flex; flex-direction: column; overflow: hidden">
''' + toolbar('https://www.youtube.com/feed/subscriptions', '第 2 封，共 128 封') + '''      <article style="padding: 20px 32px 32px 72px; display: flex; flex-direction: column; gap: 18px; max-width: 980px">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
          <h1 style="margin: 0; font-size: 22px; font-weight: 500">五分鐘做出公司便當，同事都在問</h1>
          <span style="font-size: 12px; padding: 1px 8px; border-radius: 4px; background: #fbe3e3; color: #8a1c1c">訂閱影片</span>
        </div>
''' + sender(AVBG='#d9534f', AVL='日', FROMNAME='日常料理頻道', FROMADDR='channel@subscriptions', SENTAT='下午 2:47（37 分鐘前）') + '''        <div style="font-size: 15px; line-height: 1.8; white-space: pre-line; padding-left: 54px">今天示範三道不用開火的便當菜，前一晚 5 分鐘備好，隔天直接帶走。
最後一道是很多人問的醬燒豆腐。

觀看次數 18 萬・3 天前</div>
        <div style="margin-left: 54px; display: flex; flex-direction: column; gap: 10px">
          <div style="font-size: 13px; color: #4a5260">1 個附件・點一下在信裡播放</div>
          <div style="width: 100%; max-width: 640px; border: 1px solid #c7cedb; border-radius: 12px; overflow: hidden; background: #fff">
            <button aria-label="播放 影片.mp4" style="display: block; position: relative; width: 100%; aspect-ratio: 16 / 9; border: 0; padding: 0; background: #22262e; cursor: pointer">
              <span style="position: absolute; left: 0; right: 0; bottom: 0; height: 46%; background: #3a3f4a"></span>
              <span style="position: absolute; left: 14%; bottom: 22%; width: 34%; height: 30%; border-radius: 10px; background: #c9a46a"></span>
              <span style="position: absolute; left: 52%; bottom: 24%; width: 22%; height: 24%; border-radius: 50%; background: #e7e2d6"></span>
              <span style="position: absolute; left: 50%; top: 50%; width: 68px; height: 68px; margin: -34px 0 0 -34px; border-radius: 34px; background: rgba(255,255,255,.92); display: grid; place-items: center"><svg width="26" height="26" viewBox="0 0 24 24" fill="#1f2328" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>
              <span style="position: absolute; right: 10px; bottom: 10px; font-size: 12px; color: #fff; background: rgba(0,0,0,.7); padding: 2px 6px; border-radius: 4px">12:48</span>
            </button>
            <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; font-size: 14px">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c0392b" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 9l5 3-5 3z"/></svg>
              <span style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">五分鐘做出公司便當.mp4</span>
              <span style="color: #4a5260; font-size: 13px">MP4・48 MB</span>
              <button style="height: 32px; padding: 0 12px; border: 1px solid #c7cedb; border-radius: 16px; background: #fff; font: inherit; font-size: 13px">縮成小視窗</button>
            </div>
          </div>
        </div>
        <div style="margin-left: 54px; display: flex; gap: 10px">
          <a href="ReadPtt.dc.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>上一封</a>
          <a href="ReadIg.dc.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px">下一封<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
        </div>
      </article>
    </main>'''
build('ReadYt.dc.html', '讀信・影片附件', main)
