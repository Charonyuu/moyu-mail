import sys
top=open('_shell_top.html').read(); folders=open('_folders.js').read()
def build(fname, title, main, js_body='', js_ret=''):
    t=top.replace('<title>收件匣</title>', f'<title>{title}</title>')
    out = t + main + f'''
  </div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":900}}}}'>
class Component extends DCLogic {{
  renderVals() {{
{js_body}
{folders}    return {{ folders{js_ret} }};
  }}
}}
</script>
</body>
</html>
'''
    open('project/'+fname,'w').write(out)
TOOLBAR = '''      <div style="display: flex; align-items: center; gap: 4px; padding: 8px 16px; border-bottom: 1px solid #e3e7ee; flex-wrap: wrap">
        <a href="Main.dc.html" aria-label="返回收件匣" style="width: 40px; height: 40px; border-radius: 20px; display: grid; place-items: center"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3c4350" stroke-width="2" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></a>
        <button aria-label="封存" style="width: 40px; height: 40px; border: 0; background: transparent; border-radius: 20px; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3c4350" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/></svg></button>
        <button aria-label="稍後再看" style="width: 40px; height: 40px; border: 0; background: transparent; border-radius: 20px; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3c4350" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></button>
        <button aria-label="標為未讀" style="width: 40px; height: 40px; border: 0; background: transparent; border-radius: 20px; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3c4350" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></button>
        <a href="SRCURL" style="margin-left: 8px; font-size: 13px; color: #2f5bea; padding: 8px 10px">在原站開啟</a>
        <span style="margin-left: auto; font-size: 13px; color: #4a5260">PAGER</span>
      </div>
'''
SENDER = '''        <div style="display: flex; align-items: flex-start; gap: 14px">
          <span style="width: 40px; height: 40px; border-radius: 20px; background: AVBG; color: #fff; display: grid; place-items: center; font-weight: 700; flex-shrink: 0">AVL</span>
          <div style="flex: 1; min-width: 0; font-size: 14px">
            <div><b>FROMNAME</b> <span style="color: #4a5260; font-size: 13px">&lt;FROMADDR&gt;</span></div>
            <div style="color: #4a5260; font-size: 13px">寄給 我</div>
          </div>
          <span style="font-size: 13px; color: #4a5260; white-space: nowrap">SENTAT</span>
        </div>
'''
def sender(**k):
    s=SENDER
    for a,b in k.items(): s=s.replace(a,b)
    return s
def toolbar(src, pager): return TOOLBAR.replace('SRCURL',src).replace('PAGER',pager)
