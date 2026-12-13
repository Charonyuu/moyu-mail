from gen import *
tile = lambda bg, inner, name, blur='': f'''            <figure style="margin: 0; width: 200px; border: 1px solid #c7cedb; border-radius: 12px; overflow: hidden">
              <div style="position: relative; height: 200px; background: {bg}; overflow: hidden{blur}">{inner}</div>
              <figcaption style="display: flex; align-items: center; gap: 8px; padding: 8px 10px; font-size: 13px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#7b3fa0" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>{name}</figcaption>
            </figure>
'''
cup = '<span style="position: absolute; left: 50px; top: 60px; width: 100px; height: 100px; border-radius: 50%; background: #f4ede1"></span><span style="position: absolute; left: 70px; top: 80px; width: 60px; height: 60px; border-radius: 50%; background: #b07a4a"></span><span style="position: absolute; left: 88px; top: 92px; width: 24px; height: 36px; border-radius: 50% 50% 40% 40%; background: #f4ede1"></span>'
cake = '<span style="position: absolute; left: 40px; top: 90px; width: 120px; height: 70px; border-radius: 8px; background: #f1d9b5"></span><span style="position: absolute; left: 40px; top: 80px; width: 120px; height: 18px; border-radius: 8px; background: #8a4b2a"></span><span style="position: absolute; left: 92px; top: 58px; width: 16px; height: 22px; border-radius: 50%; background: #d04a4a"></span>'
shop = '<span style="position: absolute; left: 0; right: 0; bottom: 0; height: 70px; background: #6d8a63"></span><span style="position: absolute; left: 40px; top: 50px; width: 120px; height: 90px; background: #efe6d6"></span><span style="position: absolute; left: 82px; top: 90px; width: 36px; height: 50px; background: #5a4636"></span>'
main = '''    <main style="flex: 999 1 560px; min-width: 0; background: #fff; border-radius: 16px; display: flex; flex-direction: column; overflow: hidden">
''' + toolbar('https://www.instagram.com/', '第 3 封，共 128 封') + '''      <article style="padding: 20px 32px 32px 72px; display: flex; flex-direction: column; gap: 18px; max-width: 980px">
        <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">
          <h1 style="margin: 0; font-size: 22px; font-weight: 500">週末去了一間藏在巷子裡的咖啡廳</h1>
          <span style="font-size: 12px; padding: 1px 8px; border-radius: 4px; background: #f3e3fb; color: #6a1f86">IG 動態</span>
        </div>
''' + sender(AVBG='#a55cc7', AVL='C', FROMNAME='coffee.daily', FROMADDR='coffee.daily@instagram', SENTAT='下午 2:30（44 分鐘前）') + '''        <div style="font-size: 15px; line-height: 1.8; white-space: pre-line; padding-left: 54px">週末去了一間藏在巷子裡的咖啡廳
拉花還是一樣不穩定，但甜點真的很可以
下次想試他們的手沖

1,203 人說讚・48 則留言</div>
        <div style="margin-left: 54px; display: flex; flex-direction: column; gap: 10px">
          <div style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: #4a5260">3 個附件<span style="padding: 1px 8px; border-radius: 10px; background: #eef1f6">圖片預設模糊，滑過才顯示</span></div>
          <div style="display: flex; gap: 12px; flex-wrap: wrap">
''' + tile('#d9c7ae', cup, 'IMG_2041.jpg') + tile('#e9d8c8', cake, 'IMG_2042.jpg', '; filter: blur(14px)') + tile('#bcd2e6', shop, 'IMG_2043.jpg', '; filter: blur(14px)') + '''          </div>
        </div>
        <div style="margin-left: 54px; display: flex; gap: 10px">
          <a href="ReadYt.dc.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>上一封</a>
          <a href="Main.dc.html" style="display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 20px; border: 1px solid #c7cedb; border-radius: 20px; font-size: 14px">回收件匣</a>
        </div>
      </article>
    </main>'''
build('ReadIg.dc.html', '讀信・圖片附件', main)
