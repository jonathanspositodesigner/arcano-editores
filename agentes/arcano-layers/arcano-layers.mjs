// Ponte do Designer (Escritório Arcano) com o Arcano Layers Imagem e o Arcano Layers Motion (vídeo)
// instalados no PC. Fala com o programa pelo canal de controle local dele (o mesmo que o painel do
// Arcano Motion usa): vídeo em 127.0.0.1:47890 (sem senha), imagem em 127.0.0.1:47891 (senha em
// %APPDATA%\ArcanoDesign\controle.token). As portas reais ficam em %APPDATA%\ArcanoMotion\controle-<app>.porta.
//
// Uso (sempre com o node do escritório):
//   node arcano-layers.mjs status
//   node arcano-layers.mjs video  --script <arquivo.jsx> [--am]   (script estilo After; --am junta a biblioteca am.* do plugin)
//   node arcano-layers.mjs imagem --script <arquivo.jsx> [--am]   (script estilo Photoshop; --am junta a biblioteca __am.* do plugin)
//   node arcano-layers.mjs imagem --cmd <comando> [<json>]        (comando direto do editor: layer.list, document.inspect...)
//   node arcano-layers.mjs <video|imagem> --pedido <metodo> [<json>] (pedido do canal: app.open, app.save...)
// Saída: uma linha JSON {ok, resultado|erro, avisos}.
import { readFileSync, existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import net from 'node:net';
import vm from 'node:vm';
import * as fsNode from 'node:fs';
import { Worker } from 'node:worker_threads';

const AQUI = dirname(fileURLToPath(import.meta.url));
const APPDATA = process.env.APPDATA || join(homedir(), 'AppData', 'Roaming');
const PORTA_PADRAO = { video: 47890, imagem: 47891 };

function porta(app) {
  try {
    const n = Number(readFileSync(join(APPDATA, 'ArcanoMotion', `controle-${app}.porta`), 'utf8').trim());
    if (n >= 1024 && n < 65536) return n;
  } catch { /* sem arquivo: padrão */ }
  return PORTA_PADRAO[app];
}
function token() {
  try { return readFileSync(join(APPDATA, 'ArcanoDesign', 'controle.token'), 'utf8').trim(); } catch { return null; }
}
const limpar = [];
function sair(obj, codigo = 0) {
  for (const f of limpar.splice(0)) { try { f(); } catch {} }
  process.stdout.write(JSON.stringify(obj) + '\n', () => process.exit(codigo));
  throw SAIU;
}
const SAIU = { saiu: true };
const NOME = { video: 'Arcano Layers Motion (vídeo)', imagem: 'Arcano Layers Imagem' };
const EXE = {
  video: join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Programs', 'ArcanoLayersVideo', 'ArcanoLayersVideo.exe'),
  imagem: join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Programs', 'ArcanoLayersImagem', 'ArcanoLayersImagem.exe'),
};

// ── conexão assíncrona (status e vídeo) ──
function conectar(app) {
  return new Promise((resolve, reject) => {
    const sock = net.connect({ host: '127.0.0.1', port: porta(app) });
    const con = { sock, seq: 0, esperando: new Map(), resto: '' };
    sock.setEncoding('utf8');
    sock.on('data', (d) => {
      con.resto += d; let i;
      while ((i = con.resto.indexOf('\n')) >= 0) {
        const l = con.resto.slice(0, i); con.resto = con.resto.slice(i + 1);
        if (!l.trim()) continue;
        let r; try { r = JSON.parse(l); } catch { continue; }
        const cb = con.esperando.get(r.id); if (cb) { con.esperando.delete(r.id); cb(r); }
      }
    });
    sock.on('error', (e) => reject(new Error(e.code === 'ECONNREFUSED' ? `o ${NOME[app]} não está aberto (abra o programa: ${EXE[app]})` : e.message)));
    sock.on('connect', () => {
      if (app !== 'imagem') { resolve(con); return; }
      const t = token();
      if (!t) { sock.destroy(); reject(new Error(`sem a senha do canal (${join(APPDATA, 'ArcanoDesign', 'controle.token')}): abra o ${NOME.imagem}`)); return; }
      con.esperando.set('auth', (r) => (r.ok ? resolve(con) : (sock.destroy(), reject(new Error('o programa recusou a senha do canal: ' + (r.error || ''))))));
      sock.write(JSON.stringify({ id: 'auth', method: 'auth', params: { token: t } }) + '\n');
    });
  });
}
function pedir(con, method, params, ms = 600000) {
  const id = ++con.seq;
  return new Promise((resolve) => {
    const t = setTimeout(() => { con.esperando.delete(id); resolve({ ok: false, error: 'o programa não respondeu em ' + Math.round(ms / 60000) + ' min' }); }, ms);
    con.esperando.set(id, (x) => { clearTimeout(t); resolve(x); });
    con.sock.write(JSON.stringify({ id, method, params: params || {} }) + '\n');
  });
}

function lerJSON(txt) { if (txt === undefined || txt === '') return {}; if (txt.startsWith('@')) txt = readFileSync(txt.slice(1), 'utf8'); return JSON.parse(txt); }
function lerScript(arq) { return readFileSync(arq, 'utf8').replace(/^﻿/, ''); }

const [, , alvo, modo, a1, a2] = process.argv;
const comAm = process.argv.includes('--am');

async function status() {
  const r = {};
  for (const app of ['video', 'imagem']) {
    try { const c = await conectar(app); c.sock.destroy(); r[app] = { aberto: true, porta: porta(app) }; }
    catch (e) { r[app] = { aberto: false, porta: porta(app), motivo: e.message, programa: EXE[app], instalado: existsSync(EXE[app]) }; }
  }
  sair({ ok: true, resultado: r });
}

async function video() {
  const con = await conectar('video');
  if (modo === '--pedido') { const r = await pedir(con, a1, lerJSON(a2)); con.sock.destroy(); sair(r.ok ? { ok: true, resultado: r.result } : { ok: false, erro: String(r.error) }, r.ok ? 0 : 1); }
  if (modo !== '--script' || !a1) sair({ ok: false, erro: 'use: video --script <arquivo.jsx> [--am]' }, 2);
  let codigo = lerScript(a1);
  if (comAm) codigo = lerScript(join(AQUI, 'arcano.jsx')) + '\n;\n' + codigo;
  const r = await pedir(con, 'engine.execute', { command: 'script.run', params: { code: codigo, name: 'designer', console: true } });
  con.sock.destroy();
  if (!r.ok) sair({ ok: false, erro: String(r.error || 'erro no editor') }, 1);
  const res = r.result || {};
  if (res.error) sair({ ok: false, erro: typeof res.error === 'string' ? res.error : JSON.stringify(res.error), console: res.console }, 1);
  sair({ ok: true, resultado: res.result === undefined ? null : res.result, console: res.console });
}

// ── imagem: o "Photoshop" do plugin (ps-dom) é síncrono; cada pedido vai por um trabalhador e a
// gente espera a resposta com Atomics.wait (o trabalhador grava a resposta num arquivo temporário).
function transporteSincrono() {
  const pasta = mkdtempSync(join(tmpdir(), 'arcano-layers-'));
  const sab = new SharedArrayBuffer(4), sinal = new Int32Array(sab);
  const w = new Worker(join(AQUI, 'trabalhador.mjs'), { workerData: { sab, pasta, porta: porta('imagem'), token: token() } });
  let n = 0;
  const ped = (method, params) => {
    const id = ++n;
    Atomics.store(sinal, 0, 0);
    w.postMessage({ id, method, params: params || {} });
    const r0 = Atomics.wait(sinal, 0, 0, 610000);
    if (r0 === 'timed-out') throw new Error('o programa não respondeu');
    const r = JSON.parse(readFileSync(join(pasta, id + '.json'), 'utf8'));
    if (!r.ok) throw new Error(String(r.error || 'erro no programa'));
    return r.result;
  };
  const cmd = (c, p) => ped('engine.execute', { command: c, params: p || {} });
  const ativo = () => (cmd('document.activate', { offset: 0 }) || {}).document;
  return {
    fechar: () => { try { w.terminate(); } catch {} try { rmSync(pasta, { recursive: true, force: true }); } catch {} },
    ed: {
      pedido: ped,
      abrir: (caminho) => ped('app.open', { path: caminho }),
      colocar: (caminho) => {
        const alvo = ativo();
        ped('app.open', { path: caminho });
        const novo = ativo(), ids = ((cmd('layer.list', {}) || {}).layers || []).map((l) => l.id);
        try { cmd('layer.copyToDocument', { document: alvo, layers: ids, source: novo, center: true }); }
        finally { try { cmd('file.close', { document: novo }); } catch {} cmd('document.activate', { document: alvo }); }
        return true;
      },
      exportar: (doc, caminho, qualidade) => {
        if (doc !== null && doc !== undefined) cmd('document.activate', { document: doc });
        const p = { path: caminho };
        if (qualidade && /\.jpe?g$/i.test(caminho)) p.quality = Math.max(0, Math.min(12, Math.round(qualidade * 12 / 100)));
        return ped('app.save', p);
      },
    },
  };
}

async function imagem() {
  // conferir antes (mensagem clara se estiver fechado)
  const c0 = await conectar('imagem'); c0.sock.destroy();
  const t = transporteSincrono();
  limpar.push(t.fechar);
  {
    if (modo === '--pedido') sair({ ok: true, resultado: t.ed.pedido(a1, lerJSON(a2)) });
    if (modo === '--cmd') sair({ ok: true, resultado: t.ed.pedido('engine.execute', { command: a1, params: lerJSON(a2) }) });
    if (modo !== '--script' || !a1) sair({ ok: false, erro: 'use: imagem --script <arquivo.jsx> [--am] | --cmd <comando> [json] | --pedido <metodo> [json]' }, 2);
    const avisos = [];
    const janela = {};
    const ctx = vm.createContext({ window: janela, console: { log: (...x) => avisos.push(x.join(' ')), warn: (...x) => avisos.push(x.map((y) => (y && y.stack) || String(y)).join(' ')), error: (...x) => avisos.push(x.join(' ')) } });
    vm.runInContext(readFileSync(join(AQUI, 'ps-dom.js'), 'utf8'), ctx);
    vm.runInContext(readFileSync(join(AQUI, 'ps-dom-camadas.js'), 'utf8'), ctx);
    const docs = join(homedir(), 'Documents');
    const ps = janela.ArcanoPS({
      ed: t.ed, fs: fsNode, criarDOM: janela.ArcanoPSDOM, windows: process.platform === 'win32', casa: homedir(),
      docs, temp: tmpdir(), dados: APPDATA,
      lerScript: (c) => (/arcano(-ps)?\.jsx$/i.test(c) ? lerScript(join(AQUI, 'arcano-ps.jsx')) : readFileSync(c, 'utf8')),
    });
    if (comAm) {
      const rb = ps.avaliar(lerScript(join(AQUI, 'arcano-ps.jsx')));
      if (rb === 'EvalScript error.') sair({ ok: false, erro: 'a biblioteca __am não carregou', avisos }, 1);
    }
    const r = ps.avaliar(lerScript(a1));
    if (r === 'EvalScript error.') sair({ ok: false, erro: avisos.slice(-3).join(' | ') || 'erro no script', avisos }, 1);
    sair({ ok: true, resultado: r, avisos });
  }
}

(async () => {
  try {
    if (alvo === 'status') return await status();
    if (alvo === 'video') return await video();
    if (alvo === 'imagem') return await imagem();
    sair({ ok: false, erro: 'use: status | video ... | imagem ... (veja o LEIA-ME.md)' }, 2);
  } catch (e) { if (e === SAIU) return; try { sair({ ok: false, erro: String((e && e.message) || e) }, 1); } catch {} }
})();
