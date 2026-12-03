// Importa uma leva de PSDs de verdade (como composição) e confere: sem erro, com camadas, quadro montado.
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const BASE = process.argv[2]; const DIR = process.argv[3]; const LISTA = process.argv.slice(4);
(async () => {
  const browser = await chromium.launch({ args: [] });
  const page = await (await browser.newContext({ viewport: { width: 1400, height: 800 } })).newPage();
  const erros = [];
  page.on('console', m => { const t = m.text(); if (m.type() === 'error' || /pânico|panicked|unreachable/.test(t)) erros.push(t.slice(0, 240)); });
  page.on('pageerror', e => erros.push('pageerror: ' + String(e).slice(0, 240)));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.effectcraft && window.effectcraft.request, null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  const run = (code) => page.evaluate(async (code) => { try { return await window.effectcraft.request('engine.execute', { command: 'script.run', params: { code, name: 't', console: true } }); } catch (e) { return { erro: String(e && e.message || e) }; } }, code);
  const out = [];
  for (const f of LISTA) {
    const nome = path.basename(f); const b = fs.readFileSync(path.join(DIR, f)).toString('base64');
    await page.evaluate(({ nome, b }) => { const bin = atob(b); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); window.effectcraft.arcano.putFile('/C/psd/' + nome, u); }, { nome, b });
    const t0 = Date.now();
    const r = await run(`var io = new ImportOptions(new File("/C/psd/${nome}")); io.importAs = ImportAsType.COMP; var p = app.project.importFile(io);
      var tipos = []; for (var i = 1; i <= p.numLayers; i++) { var l = p.layer(i); var fx = l.property("Effects"); tipos.push((l instanceof TextLayer ? "T" : l.adjustmentLayer ? "A" : "L") + (fx && fx.numProperties ? "+" + fx.numProperties + "fx" : "")); }
      JSON.stringify({ w: p.width, h: p.height, camadas: p.numLayers, tipos: tipos.join(",") });`);
    let q = null;
    if (r && r.ok) {
      q = await page.evaluate(async (comp) => { try { const x = await window.effectcraft.renderFrame({ comp, time: 0 }); const d = x.png || x.data || x.base64 || ''; const bin = atob(d.slice(0, 400000)); let nz = 0; for (let i = 0; i < bin.length; i++) if (bin.charCodeAt(i)) nz++; return { ok: true, w: x.width, h: x.height, naoZero: nz, b64: d.length < 3e6 ? d : null, formato: x.format || x.mime || null }; } catch (e) { return { erro: String(e && e.message || e).slice(0, 200) }; } }, nome.replace(/\.ps[db]$/, ''));
      if (q && q.b64) { fs.writeFileSync(path.join(__dirname, 'psd-' + nome + '.bin'), Buffer.from(q.b64, 'base64')); delete q.b64; }
    }
    const linha = { f: nome, ms: Date.now() - t0, imp: r && r.ok ? r.result : (r && (r.error || r.erro)) || r, quadro: q };
    out.push(linha); console.error(JSON.stringify(linha).slice(0, 420));
  }
  console.log(JSON.stringify({ total: out.length, falhas: out.filter(o => typeof o.imp !== 'string' || !/camadas/.test(o.imp) || !o.quadro || !o.quadro.ok).map(o => o.f), erros: erros.slice(0, 30) }, null, 1));
  await browser.close();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
