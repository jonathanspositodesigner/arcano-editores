from playwright.sync_api import sync_playwright
import sys, pathlib
url = pathlib.Path(sys.argv[1]).resolve().as_uri(); erros = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((1440, 900), (390, 800)):
        pg = b.new_page(viewport={'width': w, 'height': h}); pg.on('pageerror', lambda e: erros.append(str(e))); pg.goto(url)
        for v in ['geral','perguntas','clientes','cliente/1','agenda','modulo','documentos','mensagens','instagram','posts','automacoes','painel','concorrentes','base','ajustes']:
            pg.evaluate("v=>{location.hash='#g/'+v}", v); pg.wait_for_timeout(250)
            r = pg.evaluate("()=>[document.querySelector('#stage').innerText.length,document.body.innerHTML.includes('undefined'),document.documentElement.scrollWidth>innerWidth+2]")
            if r[0] < 80 or r[1] or r[2]: erros.append('%s %s %s' % (w, v, r))
            if v in ('geral', 'modulo', 'posts', 'automacoes', 'painel', 'concorrentes'): pg.screenshot(path='ver_%s_%s.png' % (w, v))
        pg.evaluate("()=>{location.hash='#w'}"); pg.wait_for_timeout(300)
        if w < 900: pg.click('[data-wconv]'); pg.wait_for_timeout(200)
        pg.screenshot(path='ver_%s_wa.png' % w)
        if pg.evaluate("()=>document.body.innerHTML.includes('undefined')"): erros.append('%s whatsapp undefined' % w)
    b.close()
print('\n'.join(erros) if erros else 'SEM ERROS')
