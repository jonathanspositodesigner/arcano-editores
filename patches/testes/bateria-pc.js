// Bateria do plugin (arcano.jsx de verdade) contra o PROGRAMA DE PC, pelo canal local (o mesmo que o Arcano Conector usa).
// Os mesmos passos da bateria.js: o resultado compara com o do navegador (comparar.py).
// uso: node bateria-pc.js <porta> <saída> <psd> <pasta de trabalho>
const net = require('net');
const fs = require('fs'); const path = require('path');
const [PORTA, SAIDA, PSD, PASTA] = process.argv.slice(2);
const JSX = fs.readFileSync('/home/claude/arcanoapp/plugin-arcano-motion/com.arcano.motion/jsx/arcano.jsx', 'utf8');
const PAGO = fs.readFileSync('/home/claude/arcanoapp/plugin-arcano-motion/conteudo-servidor/jsx/pago-ae.jsx', 'utf8');
const PRESETS = (() => { const a = JSX.indexOf('var PRESETS = {'); const b = JSX.indexOf('\n  };', a); return [...JSX.slice(a, b).matchAll(/^    '([a-z0-9-]+)':/gm)].map(m => m[1]); })();
const AQUI = __dirname;
const espera = (ms) => new Promise(r => setTimeout(r, ms));
const page = { waitForTimeout: espera };
(async () => {
  const sock = net.connect(Number(PORTA), '127.0.0.1');
  await new Promise((ok, erro) => { sock.once('connect', ok); sock.once('error', erro); });
  let resto = ''; const esperando = new Map(); let seq = 0;
  sock.on('data', d => { resto += d.toString('utf8'); let i; while ((i = resto.indexOf('\n')) >= 0) { const l = resto.slice(0, i); resto = resto.slice(i + 1); try { const j = JSON.parse(l); const f = esperando.get(j.id); if (f) { esperando.delete(j.id); f(j); } } catch (e) {} } });
  const pedir = (method, params) => new Promise(ok => { const id = ++seq; esperando.set(id, ok); sock.write(JSON.stringify({ id, method, params }) + '\n'); });
  const cons = [];
  const R = {};
  const run = async (code) => { const j = await pedir('engine.execute', { command: 'script.run', params: { code, name: 'arcano-motion', console: true } }); if (process.env.CRU) console.error('CRU', JSON.stringify(j).slice(0, 400)); if (j.ok === false || j.error) return { ok: false, erro: String(j.error || JSON.stringify(j)).slice(0, 300) }; const r = j.result || {}; return r.ok ? { ok: true, r: r.result } : { ok: false, erro: (r.error && r.error.message) || JSON.stringify(r.error) }; };
  const passo = async (nome, code) => { const t0 = Date.now(); let r = await run(code); if (r.ok && typeof r.r === 'string' && r.r[0] === '{') { try { r.r = JSON.parse(r.r); } catch (e) {} } R[nome] = r; console.error(nome.padEnd(28), r.ok ? 'ok' : 'ERRO', ((Date.now() - t0) + ' ms').padStart(9), JSON.stringify(r.ok ? r.r : r.erro).slice(0, 130)); return r; };
  const am = (nome, fn, args) => passo(nome, `__am.call(${JSON.stringify(fn)}, ${JSON.stringify(args || [])})`);
  const por = async (f, dest) => { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(f, dest); };
  const ler = async (p) => { try { return fs.readFileSync(p).toString('base64'); } catch (e) { return null; } };
  const media = (arq) => { try { return Number(require('child_process').execSync(`convert ${arq} -format "%[fx:mean]" info:`).toString()).toFixed(4); } catch (e) { return 'erro'; } };
  fs.mkdirSync(`${PASTA}/tmp/arcano-t`, { recursive: true });
  await por(PSD, `${PASTA}/Documents/Arcano Motion/arte.psd`);
  await por(path.join(AQUI, 'video.mp4'), `${PASTA}/Documents/Arcano Motion/video.mp4`);
  await passo('carregar-biblioteca', `var __arcanoJsx = ${JSON.stringify(JSX)}; (0, eval)(__arcanoJsx); typeof __am + ' ' + __am.v`);
  await passo('carregar-pago', `(function(){try{eval(${JSON.stringify(PAGO)});}catch(e){return "ERRO_PAGO:"+e;} return 'pago ok';})()`);
  await passo('importar-psd-comp', `var io = new ImportOptions(new File("${PASTA}/Documents/Arcano Motion/arte.psd")); io.importAs = ImportAsType.COMP; var p = app.project.importFile(io); p.openInViewer(); JSON.stringify({ nome: p.name, camadas: p.numLayers, w: p.width, h: p.height })`);
  await am('importarArquivos', 'importarArquivos', [[{ caminho: `${PASTA}/Documents/Arcano Motion/video.mp4` }]]);
  await am('projectInfo', 'projectInfo');
  await am('listarComps', 'listarComps');
  await am('compInfo', 'compInfo', ['arte']);
  await am('compTree', 'compTree', ['arte']);
  await am('arvoreCamadas', 'arvoreCamadas');
  await am('mapaCamadas', 'mapaCamadas');
  await am('psdsDaComp', 'psdsDaComp');
  await am('projetoAtual', 'projetoAtual');
  await am('fontes', 'fontes');
  const lf = await am('listaFerramentas', 'listaFerramentas');
  await am('testeEscrita', 'testeEscrita', [`${PASTA}/tmp/arcano-t/escrita.txt`]);
  await am('run-criar', 'run', [`var c = __am.findComp('arte'); var t = c.layers.addText('TESTE 123'); t.name = 'Titulo'; var s = c.layers.addSolid([1,0.5,0], 'Laranja', 300, 300, 1); s.name = 'Laranja'; c.numLayers`, 'criar']);
  // animações e ferramentas (camada selecionada)
  const sel = (n) => `var c = __am.findComp('arte'); for (var i = 1; i <= c.numLayers; i++) { c.layer(i).selected = (c.layer(i).name == ${JSON.stringify(n)}); } `;
  for (const id of PRESETS) await passo('animar:' + id, sel('Titulo') + `__am.call('animar', [${JSON.stringify(id)}, { modo: 'entrada' }])`);
  for (const id of PRESETS.slice(0, 6)) await passo('animar-saida:' + id, sel('Laranja') + `__am.call('animar', [${JSON.stringify(id)}, { modo: 'saida' }])`);
  const ferr = (lf.ok && lf.r && lf.r.resultado) || [];
  for (const id of ferr) { if (['limpar-cache', 'apagar'].includes(id)) continue; await passo('ferr:' + id, sel('Laranja') + `__am.call('ferramenta', [${JSON.stringify(id)}, {}])`); await passo('ferr-texto:' + id, sel('Titulo') + `__am.call('ferramenta', [${JSON.stringify(id)}, {}])`); }
  await passo('parallax-aplicar', `__am.call('parallax', ['aplicar', { intensidade: 100, movimento: 'aproximar' }])`);
  await am('temParallax', 'temParallax');
  await passo('parallax-remover', `__am.call('parallax', ['remover', {}])`);
  await am('listarAudios', 'listarAudios');
  await am('organizarAudio', 'organizarAudio');
  await am('contarSelecao', 'contarSelecao');
  await am('efeitosArcano', 'efeitosArcano');
  await am('compInfo-depois', 'compInfo', ['arte']);
  // quadro
  const q = await am('renderFrame', 'renderFrame', ['arte', 0.5, `${PASTA}/tmp/arcano-t/quadro.png`]);
  await page.waitForTimeout(1500);
  const png = await ler(`${PASTA}/tmp/arcano-t/quadro.png`);
  if (png) { fs.writeFileSync(SAIDA + '-quadro.png', Buffer.from(png, 'base64')); R['quadro-media'] = media(SAIDA + '-quadro.png'); } else R['quadro-media'] = 'sem arquivo';
  console.error('quadro-media', R['quadro-media']);
  const qc = await am('renderFrameCamadas', 'renderFrameCamadas', ['arte', 0.5, `${PASTA}/tmp/arcano-t/quadro2.png`, ['Titulo']]);
  await page.waitForTimeout(1500);
  const png2 = await ler(`${PASTA}/tmp/arcano-t/quadro2.png`);
  if (png2) { fs.writeFileSync(SAIDA + '-quadro2.png', Buffer.from(png2, 'base64')); R['quadro2-media'] = media(SAIDA + '-quadro2.png'); } else R['quadro2-media'] = 'sem arquivo';
  console.error('quadro2-media', R['quadro2-media']);
  // render do vídeo (segundo plano) + andamento
  await am('renderizarVideo', 'renderizarVideo', ['arte', `${PASTA}/Documents/Arcano Motion/saida.mp4`, 0, 1, true]);
  let fim = null; const t1 = Date.now();
  while (Date.now() - t1 < 240000) { const a = await run(`__am.call('renderizarVideoAndamento', [])`); fim = a; const s = JSON.stringify(a); if (!/"rendendo\\?":true|renderizando\\?":true|andamento/.test(s) || /"pronto\\?":true|"fim\\?":true|erro/.test(s)) { if (Date.now() - t1 > 4000) break; } await page.waitForTimeout(2500); }
  R['render-andamento'] = fim; R['render-s'] = ((Date.now() - t1) / 1000).toFixed(0);
  console.error('render-andamento', JSON.stringify(fim).slice(0, 300));
  await page.waitForTimeout(2000);
  const mp4 = await ler(`${PASTA}/Documents/Arcano Motion/saida.mp4`);
  if (mp4) { fs.writeFileSync(SAIDA + '-saida.mp4', Buffer.from(mp4, 'base64')); try { R['mp4'] = require('child_process').execSync(`ffprobe -v error -select_streams v -show_entries stream=codec_name,width,height,nb_frames -of csv=p=0 ${SAIDA}-saida.mp4`).toString().trim(); } catch (e) { R['mp4'] = 'ffprobe erro'; } } else R['mp4'] = 'sem arquivo';
  console.error('mp4', R['mp4']);
  R['console'] = cons.slice(0, 20);
  fs.writeFileSync(SAIDA + '.json', JSON.stringify(R, null, 1));
  sock.end();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
