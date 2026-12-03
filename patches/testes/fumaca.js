// Teste de fumaça do editor de vídeo no navegador (build local).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8791/video/';
const AQUI = __dirname;
(async () => {
  const browser = await chromium.launch({ args: [] });
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const erros = [], avisos = [];
  page.on('console', m => { const t = m.text(); if (m.type() === 'error') erros.push(t.slice(0, 300)); else if (/pânico|panic|unreachable|Arcano|GPU|gpu/.test(t)) avisos.push(t.slice(0, 220)); });
  page.on('pageerror', e => erros.push('pageerror: ' + String(e).slice(0, 300)));
  const baixados = [];
  page.on('download', async d => { const p = path.join(AQUI, 'saida-' + d.suggestedFilename()); await d.saveAs(p); baixados.push(p); });
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.effectcraft && window.effectcraft.request && window.effectcraftLoad && window.effectcraftLoad.ready !== false && document.getElementById('loading') === null || (document.getElementById('loading') && document.getElementById('loading').style.display === 'none'), null, { timeout: 180000 }).catch(() => {});
  await page.waitForFunction(() => window.effectcraft && window.effectcraft.request, null, { timeout: 180000 });
  await page.waitForTimeout(4000);
  const r = {};
  const P = (k) => console.error('>>', k, JSON.stringify(r[k]).slice(0, 600));
  r.abriu_s = ((Date.now() - t0) / 1000).toFixed(1);
  r.info = await page.evaluate(() => { try { return window.effectcraft.info(); } catch (e) { return String(e); } });
  const run = (code) => page.evaluate(async (code) => {
    try { return await window.effectcraft.request('engine.execute', { command: 'script.run', params: { code, name: 'teste', console: true } }); }
    catch (e) { return { erro: String(e && e.message || e) }; }
  }, code);
  // arquivos do "PC" no editor (ponte do plugin)
  for (const f of ['arte.psd', 'video.mp4']) {
    const b = fs.readFileSync(path.join(AQUI, f)).toString('base64');
    await page.evaluate(({ f, b }) => { const bin = atob(b); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); window.effectcraft.arcano.putFile('/C/teste/' + f, u); }, { f, b });
  }
  r.script_basico = await run(`
    var c = app.project.items.addComp("Teste", 1080, 1920, 1, 3, 30);
    var s = c.layers.addSolid([0.2,0.1,0.4], "Fundo", 1080, 1920, 1);
    var t = c.layers.addText("ARCANO 0.26");
    t.property("Position").setValueAtTime(0, [540, 400]);
    t.property("Position").setValueAtTime(2, [540, 1500]);
    t.property("Scale").expression = "[100 + Math.sin(time*6)*20, 100 + Math.sin(time*6)*20]";
    var g = s.property("Effects").addProperty("ADBE Glo2");
    JSON.stringify({ itens: app.project.numItems, camadas: c.numLayers, efeito: g ? g.matchName : null });
  `);
  P('script_basico');
  r.importar_video = await run(`
    var v = app.project.importFile(new ImportOptions(new File("/C/teste/video.mp4")));
    var c = null; for (var i = 1; i <= app.project.numItems; i++) { if (app.project.item(i).name == "Teste") c = app.project.item(i); }
    var l = c.layers.add(v); l.moveToEnd();
    JSON.stringify({ nome: v.name, w: v.width, h: v.height, dur: v.duration, camadas: c.numLayers });
  `);
  P('importar_video');
  r.importar_psd = await run(`
    var io = new ImportOptions(new File("/C/teste/arte.psd"));
    io.importAs = ImportAsType.COMP;
    var p = app.project.importFile(io);
    JSON.stringify({ nome: p.name, tipo: String(p.typeName), camadas: p.numLayers, itens: app.project.numItems });
  `);
  await page.waitForTimeout(3000);
  P('importar_psd');
  // quadro da comp de teste e da comp do PSD
  r.quadros = await page.evaluate(async () => {
    const out = {};
    for (const nome of ['Teste', 'arte']) {
      try {
        const q = await window.effectcraft.renderFrame({ comp: nome, time: 1.0, scale: 0.25 });
        out[nome] = q && (q.png || q.data || q.base64) ? { ok: true, tam: (q.png || q.data || q.base64).length, w: q.width, h: q.height } : { chaves: q ? Object.keys(q) : null };
        if (q && (q.png || q.data || q.base64)) out[nome].b64 = (q.png || q.data || q.base64);
      } catch (e) { out[nome] = { erro: String(e && e.message || e) }; }
    }
    return out;
  });
  for (const k of Object.keys(r.quadros)) { const q = r.quadros[k]; if (q.b64) { fs.writeFileSync(path.join(AQUI, 'quadro-' + k + '.png'), Buffer.from(q.b64, 'base64')); delete q.b64; } }
  P('quadros');
  // render H.264 da comp de teste (worker)
  r.render = await run(`
    var c = null; for (var i = 1; i <= app.project.numItems; i++) { if (app.project.item(i).name == "Teste") c = app.project.item(i); }
    var it = app.project.renderQueue.items.add(c);
    it.outputModule(1).file = new File("/C/teste/saida.mp4");
    app.project.renderQueue.render();
    JSON.stringify({ itens: app.project.renderQueue.numItems, status: String(it.status) });
  `);
  P('render');
  // espera terminar
  const t1 = Date.now();
  let est = null;
  while (Date.now() - t1 < 420000) {
    est = await run(`var it = app.project.renderQueue.item(app.project.renderQueue.numItems); JSON.stringify({ status: String(it.status), renderizando: app.project.renderQueue.rendering });`);
    const s = JSON.stringify(est);
    if (/DONE|ERR|FAIL|3015|3016|3017|3018/.test(s) && !/rendering\\":true|renderizando\\":true/.test(s)) break;
    console.error('   ...', JSON.stringify(est).slice(0,200));
    await page.waitForTimeout(5000);
  }
  r.render_fim = est; r.render_s = ((Date.now() - t1) / 1000).toFixed(1);
  await page.waitForTimeout(3000);
  r.baixados = baixados.map(p => ({ p: path.basename(p), bytes: fs.statSync(p).size }));
  r.arquivo_no_editor = await page.evaluate(() => { try { const b = window.effectcraft.readFile('/C/teste/saida.mp4'); return b ? b.length : null; } catch (e) { return 'erro: ' + e; } });
  await page.screenshot({ path: path.join(AQUI, 'tela.png') });
  r.erros = erros.slice(0, 25); r.avisos = avisos.slice(0, 25);
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
