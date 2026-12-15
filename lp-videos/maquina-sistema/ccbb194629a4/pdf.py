from playwright.sync_api import sync_playwright
import sys, pathlib
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto(pathlib.Path(sys.argv[1]).resolve().as_uri())
    folga = pg.evaluate("()=>[...document.querySelectorAll('.page')].map(s=>{const f=s.querySelector('.foot');const lim=f?f.getBoundingClientRect().top:s.getBoundingClientRect().bottom;let m=0;s.querySelectorAll(':scope > *:not(.foot)').forEach(x=>m=Math.max(m,x.getBoundingClientRect().bottom));return Math.round(lim-m)})")
    print('folga por pagina (px):', folga); assert min(folga[1:]) >= 0, 'texto passou do fim da pagina: encurte'
    pg.pdf(path=sys.argv[2], format='A4', print_background=True); b.close()
