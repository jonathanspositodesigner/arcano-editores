// Trabalhador da ponte do Arcano Layers Imagem: mantém a conexão com o programa e responde cada pedido
// num arquivo, avisando a linha principal (que está parada no Atomics.wait).
import { parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import net from 'node:net';

const { sab, pasta, porta, token } = workerData;
const sinal = new Int32Array(sab);
const esperando = new Map();
let resto = '', pronto = null, fila = [];

function responder(id, r) {
  writeFileSync(join(pasta, id + '.json'), JSON.stringify(r));
  Atomics.store(sinal, 0, 1);
  Atomics.notify(sinal, 0);
}

const sock = net.connect({ host: '127.0.0.1', port: porta });
sock.setEncoding('utf8');
sock.on('data', (d) => {
  resto += d; let i;
  while ((i = resto.indexOf('\n')) >= 0) {
    const l = resto.slice(0, i); resto = resto.slice(i + 1);
    if (!l.trim()) continue;
    let r; try { r = JSON.parse(l); } catch { continue; }
    const cb = esperando.get(r.id); if (cb) { esperando.delete(r.id); cb(r); }
  }
});
const falhou = (msg) => { for (const [id] of esperando) responder(id, { ok: false, error: msg }); esperando.clear(); for (const m of fila) responder(m.id, { ok: false, error: msg }); fila = []; pronto = false; };
sock.on('error', (e) => falhou(e.code === 'ECONNREFUSED' ? 'o Arcano Layers Imagem não está aberto' : e.message));
sock.on('close', () => falhou('o Arcano Layers Imagem fechou'));
sock.on('connect', () => {
  esperando.set('auth', (r) => {
    if (!r.ok) { falhou('o programa recusou a senha do canal: ' + (r.error || '')); return; }
    pronto = true; const f = fila; fila = []; f.forEach(enviar);
  });
  sock.write(JSON.stringify({ id: 'auth', method: 'auth', params: { token } }) + '\n');
});

function enviar(m) {
  esperando.set(m.id, (r) => responder(m.id, r));
  sock.write(JSON.stringify({ id: m.id, method: m.method, params: m.params }) + '\n');
}
parentPort.on('message', (m) => {
  if (pronto === false) { responder(m.id, { ok: false, error: 'sem conexão com o Arcano Layers Imagem' }); return; }
  if (!pronto) { fila.push(m); return; }
  enviar(m);
});
