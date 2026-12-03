// Programa de PC: salvar o projeto com os arquivos dentro (pacote), abrir de novo e abrir um pacote salvo pela versão antiga.
// uso: node pacote-pc.js <porta> <pasta de trabalho (com Documents/Arcano Motion da bateria-pc)> [pacote antigo .ecproj]
const net = require('net'); const fs = require('fs');
const [PORTA, PASTA, ANTIGO] = process.argv.slice(2);
(async () => {
  const sock = net.connect(Number(PORTA), '127.0.0.1');
  await new Promise((ok, erro) => { sock.once('connect', ok); sock.once('error', erro); });
  let resto = ''; const esperando = new Map(); let seq = 0;
  sock.on('data', d => { resto += d.toString('utf8'); let i; while ((i = resto.indexOf('\n')) >= 0) { const l = resto.slice(0, i); resto = resto.slice(i + 1); try { const j = JSON.parse(l); const f = esperando.get(j.id); if (f) { esperando.delete(j.id); f(j); } } catch (e) {} } });
  const pedir = (method, params) => new Promise(ok => { const id = ++seq; esperando.set(id, ok); sock.write(JSON.stringify({ id, method, params }) + '\n'); });
  const cmd = async (command, params) => JSON.stringify(await pedir('engine.execute', { command, params })).slice(0, 300);
  const run = async (code) => { const j = await pedir('engine.execute', { command: 'script.run', params: { code, name: 'arcano-motion', console: true } }); const r = j.result || {}; return r.ok ? r.result : 'ERRO ' + JSON.stringify(r.error || j).slice(0, 300); };
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  const resumo = `var c = 0, n = 0, falta = 0; for (var i = 1; i <= app.project.numItems; i++) { var it = app.project.item(i); if (it instanceof CompItem) c++; if (it instanceof FootageItem) { n++; if (it.footageMissing) falta++; } } c + ' comps, ' + n + ' arquivos, ' + falta + ' ausentes'`;
  const doc = `${PASTA}/Documents/Arcano Motion`;
  console.log('antes     ', await run(resumo));
  console.log('salvar    ', await cmd('file.saveAs', { path: `${doc}/pacote.ecproj` }));
  await espera(3000);
  const st = fs.existsSync(`${doc}/pacote.ecproj`) ? fs.statSync(`${doc}/pacote.ecproj`).size : 0;
  console.log('tamanho   ', st, 'zip?', st ? fs.readFileSync(`${doc}/pacote.ecproj`).slice(0, 2).toString() : '-');
  // some com os originais: o projeto tem que abrir com o que está dentro do pacote
  for (const f of ['arte.psd', 'video.mp4']) { try { fs.renameSync(`${doc}/${f}`, `${doc}/${f}.fora`); } catch (e) {} }
  console.log('fechar    ', await cmd('file.new', {}));
  console.log('abrir     ', await cmd('file.open', { path: `${doc}/pacote.ecproj` }));
  await espera(5000);
  console.log('depois    ', await run(resumo));
  console.log('salvar 2  ', await cmd('file.save', {}));
  await espera(2000);
  console.log('tamanho 2 ', fs.statSync(`${doc}/pacote.ecproj`).size);
  if (ANTIGO) {
    console.log('abrir antigo', await cmd('file.open', { path: ANTIGO }));
    await espera(5000);
    console.log('antigo    ', await run(resumo));
  }
  sock.end();
})().catch(e => { console.error('FALHOU', e); process.exit(1); });
