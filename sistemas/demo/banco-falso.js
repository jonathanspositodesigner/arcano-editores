/* Demonstração do sistema (dono, 17/12/2026): o painel de verdade (../app.js) rodando com um banco de mentira,
   na memória do navegador. Os dados vêm de window.DEMO_DADOS (dados.js). Nada vai pra internet; o que a pessoa
   muda vale até fechar a página. A IA responde com respostas de exemplo. */
(() => {
'use strict';
const D = window.DEMO_DADOS || {};
const NEG = (D.tabelas?.negocios || [])[0] || {};
window.__DEMO__ = true;
const agora = () => new Date().toISOString();
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const T = {}; Object.entries(D.tabelas || {}).forEach(([k, v]) => { T[k] = clone(v); });
const tab = n => (T[n] = T[n] || []);
let seq = 100000;

// ── tempo real de mentira: quem ouve muda junto com o que a demo grava ──
const ouvintes = [];
function avisar(tabela, ev, nova, velha) {
  ouvintes.slice().forEach(o => {
    if (o.tabela && o.tabela !== tabela) return;
    if (o.ev !== '*' && o.ev !== ev) return;
    if (o.filtro) { const m = /^(\w+)=eq\.(.*)$/.exec(o.filtro); const lin = nova || velha || {}; if (m && String(lin[m[1]]) !== m[2]) return; }
    setTimeout(() => o.cb({ eventType: ev, new: nova || {}, old: velha || {} }), 0);
  });
}

// ── consultas ──
function casa(lin, f) {
  const v = lin[f.c];
  switch (f.op) {
    case 'eq': return f.v === '[]' && Array.isArray(v) ? v.length === 0 : String(v) === String(f.v);
    case 'neq': return String(v) !== String(f.v);
    case 'in': return f.v.map(String).includes(String(v));
    case 'is': return f.v === null ? v == null : v === f.v;
    case 'notis': return f.v === null ? v != null : v !== f.v;
    case 'gte': return v != null && v >= f.v;
    case 'gt': return v != null && v > f.v;
    case 'lte': return v != null && v <= f.v;
    case 'lt': return v != null && v < f.v;
    case 'contains': return Array.isArray(v) && [].concat(f.v).every(x => v.includes(x));
    default: return true;
  }
}
function juntar(lin, sel) {
  const out = { ...lin };
  String(sel || '').replace(/(\w+)\(([^)]*)\)/g, (_, rel) => {
    if (rel === 'clientes') { const c = tab('clientes').find(x => x.id === lin.cliente_id); out.clientes = c ? { nome: c.nome, telefone: c.telefone } : null; }
    return '';
  });
  return out;
}
class Consulta {
  constructor(t) { this.t = t; this.f = []; this.ord = []; this.lim = null; this.modo = 'select'; this.um = null; this.sel = '*'; this.dados = null; this.opts = {}; }
  select(s, o) { if (this.modo === 'select') this.sel = s || '*'; this.volta = true; if (o) this.opts = o; return this; }
  eq(c, v) { this.f.push({ c, op: 'eq', v }); return this; }
  neq(c, v) { this.f.push({ c, op: 'neq', v }); return this; }
  in(c, v) { this.f.push({ c, op: 'in', v }); return this; }
  is(c, v) { this.f.push({ c, op: 'is', v }); return this; }
  not(c, op, v) { this.f.push({ c, op: op === 'is' ? 'notis' : 'neq', v }); return this; }
  gte(c, v) { this.f.push({ c, op: 'gte', v }); return this; }
  gt(c, v) { this.f.push({ c, op: 'gt', v }); return this; }
  lte(c, v) { this.f.push({ c, op: 'lte', v }); return this; }
  lt(c, v) { this.f.push({ c, op: 'lt', v }); return this; }
  contains(c, v) { this.f.push({ c, op: 'contains', v }); return this; }
  match(o) { Object.entries(o).forEach(([c, v]) => this.eq(c, v)); return this; }
  filter(c, op, v) { this.f.push({ c, op, v }); return this; }
  order(c, o = {}) { this.ord.push([c, o.ascending !== false]); return this; }
  limit(n) { this.lim = n; return this; }
  range(a, b) { this.lim = b - a + 1; return this; }
  single() { this.um = 'single'; return this; }
  maybeSingle() { this.um = 'maybe'; return this; }
  insert(d) { this.modo = 'insert'; this.dados = d; return this; }
  upsert(d) { this.modo = 'upsert'; this.dados = d; return this; }
  update(d) { this.modo = 'update'; this.dados = d; return this; }
  delete() { this.modo = 'delete'; return this; }
  achar() { let l = tab(this.t).filter(lin => this.f.every(f => casa(lin, f))); return l; }
  rodar() {
    const t = tab(this.t); let res = [];
    if (this.modo === 'select') {
      res = this.achar();
      this.ord.slice().reverse().forEach(([c, asc]) => { res = res.slice().sort((a, b) => { const x = a[c], y = b[c]; if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1; return (x > y ? 1 : x < y ? -1 : 0) * (asc ? 1 : -1); }); });
      if (this.lim != null) res = res.slice(0, this.lim);
      res = res.map(l => juntar(clone(l), this.sel));
      if (this.opts.head) return { data: null, error: null, count: res.length };
    } else if (this.modo === 'insert' || this.modo === 'upsert') {
      const linhas = [].concat(this.dados).map(d => ({ ...d }));
      linhas.forEach(d => {
        let ja = null;
        if (this.modo === 'upsert') ja = t.find(x => (d.id != null && x.id === d.id) || (d.id == null && d.negocio_id && x.negocio_id === d.negocio_id && (d.chave == null || x.chave === d.chave)));
        if (ja) { Object.assign(ja, d); res.push(clone(ja)); avisar(this.t, 'UPDATE', clone(ja)); return; }
        if (d.id == null && !['conversa_inicial', 'concorrentes_pesquisa', 'metricas_extras', 'computadores'].includes(this.t)) d.id = ++seq;
        d.criado_em = d.criado_em || agora(); if (this.t === 'posts' || this.t === 'chats_ia') d.atualizado_em = d.atualizado_em || agora();
        if (this.t === 'pedidos_ia') d.status = d.status || 'novo';
        t.push(d); res.push(clone(d)); avisar(this.t, 'INSERT', clone(d));
        if (this.t === 'pedidos_ia') setTimeout(() => demoPedido(d), 1600);
      });
    } else if (this.modo === 'update') {
      this.achar().forEach(l => { const v = clone(l); Object.assign(l, this.dados); res.push(clone(l)); avisar(this.t, 'UPDATE', clone(l), v); });
    } else if (this.modo === 'delete') {
      const ir = this.achar(); ir.forEach(l => { t.splice(t.indexOf(l), 1); avisar(this.t, 'DELETE', null, clone(l)); }); res = ir.map(clone);
    }
    if (this.um === 'single') return res.length === 1 ? { data: res[0], error: null } : { data: null, error: { message: 'Cannot coerce the result to a single JSON object', code: 'PGRST116' } };
    if (this.um === 'maybe') return { data: res[0] || null, error: null };
    return { data: (this.modo !== 'select' && !this.volta) ? null : res, error: null, count: res.length };
  }
  then(ok, erro) { return Promise.resolve().then(() => this.rodar()).then(ok, erro); }
}

// ── o que a IA "faz" na demonstração ──
const RESP = D.respostas || {};
function demoPedido(p) {
  const fim = (status, resultado, erro) => { const l = tab('pedidos_ia').find(x => x.id === p.id); if (!l) return; const v = clone(l); Object.assign(l, { status, resultado: resultado || null, erro: erro || null, feito_em: agora() }); avisar('pedidos_ia', 'UPDATE', clone(l), v); };
  if (p.tipo === 'chat') {
    const ch = tab('chats_ia').find(c => c.id === p.contexto?.chat); if (!ch) return fim('erro', null, 'conversa não achada');
    const ag = ch.agente, r = RESP[ag] || RESP.padrao || { texto: 'Pronto! Na demonstração eu respondo com um exemplo. No seu sistema, eu faço isso de verdade, com os dados do seu negócio.' };
    setTimeout(() => {
      const v = clone(ch); ch.mensagens = [...(ch.mensagens || []), { de: 'ia', em: agora(), ...clone(r) }]; ch.atualizado_em = agora();
      avisar('chats_ia', 'UPDATE', clone(ch), v); fim('pronto', { ok: true });
    }, 1800);
    const v = clone(p); const l = tab('pedidos_ia').find(x => x.id === p.id); if (l) { l.status = 'fazendo'; avisar('pedidos_ia', 'UPDATE', clone(l), v); }
    return;
  }
  if (RESP[p.tipo]) return setTimeout(() => fim('pronto', clone(RESP[p.tipo])), 1800);
  fim('erro', null, 'Na demonstração esta parte não roda. No seu sistema, a IA faz isso de verdade.');
}

// ── funções do banco ──
const hoje = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const RPC = {
  meus_negocios: () => [{ id: NEG.id, slug: NEG.slug, nome: NEG.nome, papel: 'dono' }],
  eh_admin: () => false,
  painel_resumo: () => {
    const h = hoje(); const cl = tab('clientes');
    return { ...(D.painel || {}),
      esperando: tab('perguntas').filter(p => p.status === 'aberta').length,
      agenda_hoje: tab('agenda').filter(a => String(a.inicio).slice(0, 10) === h && ['marcado', 'confirmado'].includes(a.status)).sort((a, b) => a.inicio > b.inicio ? 1 : -1)
        .map(a => ({ hora: new Date(a.inicio).toTimeString().slice(0, 5), titulo: a.titulo, cliente: cl.find(c => c.id === a.cliente_id)?.nome || null })),
      aniversarios: cl.filter(c => c.nascimento && c.nascimento.slice(5) === h.slice(5)).map(c => ({ id: c.id, nome: c.nome })),
      pc_ligado: agora() };
  },
  funil_painel: () => D.funil || { visitas: 0, cliques: 0, conversas: 0, clientes: 0, origens: [], campanhas: [] },
  equipe_listar: () => [{ user_id: 'demo', email: 'voce@seunegocio.com.br', nome: 'Você', papel: 'dono', desde: agora() }],
  horarios_livres: (a) => {
    const disp = tab('disponibilidade'); const de = a._de || hoje(); const out = [];
    for (let k = 0; k < (a._dias || 7); k++) {
      const d = new Date(de + 'T12:00'); d.setDate(d.getDate() + k); const dia = d.toISOString().slice(0, 10), ds = d.getDay();
      disp.filter(x => x.dia_semana === ds).forEach(x => { const dur = x.duracao_min || 60; let [h, m] = x.inicio.split(':').map(Number); const [hf, mf] = x.fim.split(':').map(Number);
        while (h * 60 + m + dur <= hf * 60 + mf) { const hh = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
          const ini = new Date(dia + 'T' + hh + ':00'); const ocup = tab('agenda').some(g => Math.abs(new Date(g.inicio) - ini) < dur * 6e4 && g.status !== 'cancelado');
          if (!ocup) out.push({ dia, hora: hh + ':00', inicio: ini.toISOString(), fim: new Date(+ini + dur * 6e4).toISOString() });
          m += dur; h += Math.floor(m / 60); m %= 60; } });
    }
    return out;
  },
  negocio_ajustes: (a) => { NEG.ia = { ...(NEG.ia || {}), ...(a._d || {}) }; return NEG; },
  negocio_horarios_salvar: () => null,
  cliente_mudar_etapa: (a) => { const c = tab('clientes').find(x => x.id === +a._cliente); if (c) { const v = clone(c); c.etapa = a._etapa; avisar('clientes', 'UPDATE', clone(c), v); } return null; },
  agenda_marcar: (a) => { const l = { id: ++seq, negocio_id: NEG.id, cliente_id: a._cliente, inicio: a._inicio, fim: new Date(+new Date(a._inicio) + (a._minutos || 60) * 6e4).toISOString(), titulo: a._titulo, tipo: a._tipo, status: 'marcado', obs: a._obs, criado_por: 'equipe', criado_em: agora() }; tab('agenda').push(l); return l.id; },
  pergunta_responder: (a) => { const p = tab('perguntas').find(x => x.id === +a._id || x.id === +a._pergunta); if (p) { p.status = 'respondida'; p.resposta = a._resposta; p.respondido_em = agora(); } return null; },
  mensagem_agendar: () => null,
  post_aprovar: (a) => { const p = tab('posts').find(x => x.id === +a._id); if (p) Object.assign(p, { status: 'agendado', dia: a._dia, hora: a._hora }); return null; },
  post_reprovar: (a) => { const p = tab('posts').find(x => x.id === +a._id); if (p) p.status = 'recusado'; return null; },
  post_pedir_ajuste: (a) => { const p = tab('posts').find(x => x.id === +a._id); if (p) Object.assign(p, { status: 'ajustando', ajuste: a._ajuste }); demoAviso('Na demonstração o post não é refeito. No seu sistema, o computador refaz e manda de novo pra você aprovar.'); return null; },
  post_pedir_ideia: () => { demoAviso('Na demonstração o post não é criado. No seu sistema, o computador do atendimento faz o post e manda pra você aprovar.'); return null; },
  concorrentes_comecar: () => tab('concorrentes_pesquisa')[0] || null,
  concorrentes_pesquisar: () => { demoAviso('Na demonstração a pesquisa já vem pronta. No seu sistema, a IA pesquisa os concorrentes da sua cidade.'); return tab('concorrentes_pesquisa')[0] || null; },
  conversa_inicial_concluir: () => null,
  pagina_publicar: (a) => { tab('paginas_venda').forEach(p => { p.publicada = p.id === +a._versao || p.id === +a._id; }); return null; },
};
function demoAviso(t) {
  let el = document.getElementById('demo-aviso');
  if (!el) { el = document.createElement('div'); el.id = 'demo-aviso'; el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;max-width:min(560px,92vw);background:#111;color:#fff;padding:12px 16px;border-radius:12px;font:500 14px/1.4 Geist,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)'; document.body.appendChild(el); }
  el.textContent = t; el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => { el.style.display = 'none'; }, 5200);
}
window.demoAviso = demoAviso;

// ── funções de fora (Instagram pelo Zernio) ──
function zernio(b) {
  const z = D.zernio || {};
  if (z[b.acao] !== undefined) return clone(z[b.acao]);
  if (['automacao_salvar', 'automacao_apagar', 'post_agendar', 'conectar', 'conectar_link', 'referencias_design', 'drive_pasta', 'instagram_ver'].includes(b.acao)) demoAviso('Na demonstração isso não vai pro Instagram. No seu sistema, sai de verdade.');
  return { ok: true };
}

const USER = { id: 'demo', email: 'voce@seunegocio.com.br' };
window.__SB_FALSO__ = {
  createClient() {
    return {
      from: t => new Consulta(t),
      rpc: async (n, a) => { try { const f = RPC[n]; return { data: f ? f(a || {}) : (D.rpc || {})[n] ?? null, error: null }; } catch (e) { return { data: null, error: { message: String(e.message || e) } }; } },
      auth: {
        getSession: async () => ({ data: { session: { user: USER, access_token: 'demo' } } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signInWithPassword: async () => ({ data: {}, error: null }),
        signOut: async () => { demoAviso('Isto é uma demonstração.'); return {}; },
      },
      functions: { invoke: async (n, o) => ({ data: n === 'zernio' ? zernio(o?.body || {}) : { ok: true }, error: null }) },
      storage: { from: () => ({ upload: async (p) => ({ data: { path: p }, error: null }), getPublicUrl: () => ({ data: { publicUrl: '' } }) }) },
      channel: () => {
        const ch = { lst: [], on(tipo, filtro, cb) {
          if (tipo === 'postgres_changes') { const o = { tabela: filtro.table, ev: filtro.event || '*', filtro: filtro.filter || null, cb }; ouvintes.push(o); ch.lst.push(o); }
          else if (tipo === 'broadcast') ch.lst.push({ bc: filtro.event, cb });
          return ch; },
          subscribe(cb) { if (cb) setTimeout(() => cb('SUBSCRIBED'), 0); return ch; },
          send(m) { if (m?.event === 'ping') ch.lst.filter(o => o.bc === 'pong').forEach(o => setTimeout(() => o.cb({ payload: { id: m.payload?.id, dono: true, versao: '1.0.33' } }), 50)); return Promise.resolve('ok'); },
          unsubscribe() {} };
        return ch;
      },
      removeChannel: (ch) => { (ch?.lst || []).forEach(o => { const i = ouvintes.indexOf(o); if (i >= 0) ouvintes.splice(i, 1); }); },
    };
  },
};
})();
