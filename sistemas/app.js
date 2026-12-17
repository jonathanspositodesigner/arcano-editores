/* Sistema de atendimento e marketing (sistema base v2). Banco: Supabase "Sistemas".
   Tudo pelo banco (funções e regras de acesso); nada de servidor próprio. */
(() => {
'use strict';
const SUPABASE_URL = 'https://xmbgkxsvdqkzvygwcdmw.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtYmdreHN2ZHFrenZ5Z3djZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNTgxOTIsImV4cCI6MjExMjkzNDE5Mn0.B5clozbrXyl-b-_ynHdYTxR4QsGkzhXzx2Vfa3W4370';
const sb = (window.__SB_FALSO__ || window.supabase).createClient(SUPABASE_URL, SUPABASE_ANON);

/* ───────── utilidades ───────── */
const IC = {lupa:"M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3",dash:"M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z",users:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",cal:"M3 5h18v16H3zM3 10h18M8 3v4M16 3v4",book:"M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",sliders:"M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",ig:"M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4M17.5 6.5h.01",layout:"M3 3h18v18H3zM3 9h18M9 21V9",wa:"M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z",send:"M22 2L11 13M22 2l-7 20-4-9-9-4z",back:"M19 12H5M12 19l-7-7 7-7",menu:"M3 6h18M3 12h18M3 18h18",plus:"M12 5v14M5 12h14",x:"M18 6L6 18M6 6l12 12",check:"M20 6L9 17l-5-5",folder:"M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2",out:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",funil:"M3 4h18l-7 8v6l-4 2v-8z",pen:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",copy:"M9 9h11v11H9zM5 15H4V4h11v1",raio:"M13 2 3 14h9l-1 8 10-12h-9z",pc:"M3 4h18v12H3zM8 20h8M12 16v4",cel:"M7 2h10v20H7zM11 18h2",globo:"M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const ini = n => String(n || '?').replace('@','').split(/\s+/).filter(Boolean).map(p => p[0]).slice(0,2).join('').toUpperCase();
const soDig = t => String(t || '').replace(/\D/g, '');
const telefone = t => { const d = soDig(t); if (!d) return null; return (d.length === 10 || d.length === 11) ? '55' + d : d; };
const telBonito = t => { const d = soDig(t); if (d.length === 13) return `(${d.slice(2,4)}) ${d.slice(4,9)}-${d.slice(9)}`; if (d.length === 12) return `(${d.slice(2,4)}) ${d.slice(4,8)}-${d.slice(8)}`; return t || ''; };
const dataBR = d => d ? new Date(d).toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'}) : '';
const horaBR = d => d ? new Date(d).toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'}) : '';
const quando = d => { if (!d) return ''; const x = new Date(d), h = new Date(); const ontem = new Date(Date.now() - 864e5);
  if (x.toDateString() === h.toDateString()) return 'hoje ' + horaBR(d);
  if (x.toDateString() === ontem.toDateString()) return 'ontem ' + horaBR(d);
  return dataBR(d) + ' ' + horaBR(d); };
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const slugDe = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const DIAS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

const ERROS = {
  horario_fim_antes: 'Em algum dia o fim do horário está antes do começo.', duracao_invalida: 'O tempo de cada atendimento tem que ser de 10 a 480 minutos.',
  sem_acesso: 'Você não tem acesso a isso.', so_admin: 'Só o administrador pode fazer isso.',
  horario_ocupado: 'Já tem outro horário marcado nesse momento.', horario_no_passado: 'Esse horário já passou.',
  fora_da_disponibilidade: 'Fora dos horários de atendimento.', cliente_nunca_falou: 'Essa pessoa nunca falou com você no WhatsApp. O sistema só manda mensagem pra quem já conversou.',
  cliente_sem_whatsapp: 'Essa pessoa não tem WhatsApp cadastrado.', texto_vazio: 'Escreva a mensagem.', resposta_vazia: 'Escreva a resposta.',
  pergunta_nao_esta_aberta: 'Essa pergunta já foi respondida.', horario_ja_passou: 'Esse dia e hora já passaram.', escolha_uma_rede: 'Escolha pelo menos uma rede.',
  post_nao_pode_mudar: 'Esse post não pode mais ser mudado.', post_nao_esta_esperando: 'Esse post não está mais esperando aprovação.', diga_o_ajuste: 'Diga o que mudar.',
  cadastro_so_por_convite: 'O cadastro é só por convite. Peça o link pra quem cuida do sistema.', convite_invalido: 'Esse convite não vale mais.',
  convite_de_outro_email: 'Esse convite é de outro e-mail. Entre com o e-mail que recebeu o convite.', etapa_desconhecida: 'Etapa não existe.',
  'Invalid login credentials': 'E-mail ou senha errados.', ja_tem_conta: 'Esse e-mail já tem conta. Use "Entrar".', email_invalido: 'Confira o e-mail.', senha_curta: 'A senha precisa ter pelo menos 6 caracteres.', muitos_cadastros: 'Muitos cadastros agora. Tente de novo daqui a pouco.', 'User already registered': 'Esse e-mail já tem conta. Use "Entrar".',
  so_admin: 'Só o administrador pode fazer isso.', login_de_admin: 'Esse login é de administrador; troque pela conta dele.', nao_e_deste_negocio: 'Essa pessoa não é deste negócio.',
  'duplicate key': 'Já existe um igual.', 'Cannot coerce the result to a single JSON object': 'Só o administrador pode mudar isso.', 'Database error saving new user': 'O cadastro é só por convite. Peça o link pra quem cuida do sistema.'
};
const msgErro = e => { if (e?.amigavel) return e.message; const t = String(e?.message || e || ''); for (const k in ERROS) if (t.includes(k)) return ERROS[k];
  if (/password/i.test(t) && /6/.test(t)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (/fetch|network/i.test(t)) return 'Sem conexão. Confira a internet e tente de novo.';
  return 'Não deu certo: ' + t; };
function aviso(t, erro) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div');
  d.className = 'toast' + (erro ? ' r' : ''); d.innerHTML = ic(erro ? 'x' : 'check') + '<span></span>'; d.querySelector('span').textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), erro ? 6000 : 3200); }
let desfazerTimer;
function ofereceDesfazer(texto, acao) { document.querySelectorAll('.desfazer').forEach(x => x.remove()); clearTimeout(desfazerTimer);
  const d = document.createElement('div'); d.className = 'desfazer'; d.innerHTML = '<span></span><button>Desfazer</button>';
  d.querySelector('span').textContent = texto; d.querySelector('button').onclick = async () => { d.remove(); try { await acao(); aviso('Desfeito.'); render(); } catch (e) { aviso(msgErro(e), true); } };
  document.body.appendChild(d); desfazerTimer = setTimeout(() => d.remove(), 8000); }

async function rpc(nome, args) { const { data, error } = await sb.rpc(nome, args || {}); if (error) throw error; return data; }
async function q(promessa) { const { data, error } = await promessa; if (error) throw error; return data; }
async function zernio(acao, extra = {}) {
  const { data, error } = await sb.functions.invoke('zernio', { body: { negocio: N(), acao, ...extra } });
  if (error) { let t = ''; try { const j = await error.context.json(); t = j.texto || (j.erro === 'sem_acesso' ? 'Sem acesso a este negócio.' : j.erro); } catch { /* sem corpo */ } throw Object.assign(new Error(t || 'O Zernio não respondeu. Tente de novo.'), { amigavel: true }); }
  return data;
}
// Lê do Zernio no fundo, no máximo a cada 20 min por negócio (nada de relógio: só quando a tela abre)
function noFundo(chave, fn) { const k = chave + ':' + N(), ag = Date.now(); S.cache.fundo = S.cache.fundo || {};
  if (S.cache.fundo[k] && ag - S.cache.fundo[k] < 20 * 60e3) return; S.cache.fundo[k] = ag;
  const tela = location.hash; fn().then(() => { if (location.hash === tela) render(); }).catch(() => { /* aparece na próxima vez */ }); }
async function copiar(t) { try { await navigator.clipboard.writeText(t); aviso('Copiado.'); } catch { prompt('Copie:', t); } }

/* ───────── estado ───────── */
const S = { user: null, negs: [], admin: false, neg: null, papel: null, abertos: new Set(), cache: {} };
const params = new URLSearchParams(location.search);
const CONVITE = params.get('convite'), EMAIL_CONVITE = params.get('email');

function rota() { return (location.hash || '#/').slice(2).split('?')[0].split('/'); }
function vai(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', () => { $('.app')?.classList.remove('menu-aberto'); render(); });

/* ───────── início ───────── */
async function iniciar() {
  const { data: { session } } = await sb.auth.getSession();
  S.user = session?.user || null;
  sb.auth.onAuthStateChange((ev, s) => { const antes = S.user?.id; S.user = s?.user || null; if (antes !== S.user?.id) carregarConta().then(render); });
  await carregarConta();
  // Volta do login do Facebook/Instagram (Zernio): confere a ligação e abre a tela do Instagram do negócio
  const pz = new URLSearchParams(location.search), zv = pz.get('zvolta');
  if (zv && /^[0-9a-f-]{36}$/.test(zv) && S.user) {
    history.replaceState(null, '', location.pathname + `#/n/${zv}/config/instagram`);
    if (pz.get('error')) aviso('O login não terminou: ' + pz.get('error') + '. Tente de novo.', true);
    else { try { await abrirNegocio(zv); const z = await zernio('conectar'); S.neg = null; aviso(z.ok ? 'Ligado: @' + z.instagram_usuario + (z.instagram_pelo_facebook ? ' (pelo Facebook)' : '') : (z.zernio_erro || 'Não achei o Instagram ligado.'), !z.ok); } catch (x) { aviso(msgErro(x), true); } }
  }
  render();
}
async function carregarConta() {
  if (!S.user) { S.negs = []; S.admin = false; return; }
  if (CONVITE) { try { await rpc('convite_aceitar', { _codigo: CONVITE }); history.replaceState(null, '', location.pathname + location.hash); } catch (e) { if (!String(e.message).includes('convite_invalido')) aviso(msgErro(e), true); } }
  try { S.negs = await rpc('meus_negocios') || []; S.admin = !!(await rpc('eh_admin')); }
  catch (e) { S.negs = []; S.admin = false; aviso(msgErro(e), true); }
}
async function abrirNegocio(id) {
  if (S.neg?.id === id) return S.neg;
  const n = await q(sb.from('negocios').select('*').eq('id', id).single());
  S.neg = n; S.papel = S.negs.find(x => x.id === id)?.papel || (S.admin ? 'admin' : 'equipe');
  document.documentElement.style.setProperty('--marca', n.marca?.cor || '#0a0a0a');
  return n;
}

/* ───────── desenho ───────── */
let renderN = 0;
/* ───────── barra "a atendente está trabalhando" (vale em qualquer tela; o trabalho roda no PC da atendente, não na página) ───────── */
const BT = { neg: null, canal: null, peds: new Map(), nuvem: new Set(), conc: null, relogio: null, media: {}, etapaDesde: 0, etapaVista: null };
const BT_ETAPA = { fila: 8, internet: 35, instagram: 65, analise: 85 };
const BT_ESPERA = { designer: 240, pagina: 300, social: 70, concorrencia: 90, analise_posts: 120, automacao: 90, conc_perguntas: 60 };
function btNome(p) {
  if (p.tipo === 'chat') return { designer: 'Designer criando o post', concorrencia: 'Analista de concorrência trabalhando', pagina: 'Especialista montando a página de vendas' }[p.contexto?.agente] || 'Social media trabalhando';
  return { conc_pesquisa: 'Pesquisando os concorrentes', conc_perguntas: 'Preparando as perguntas dos concorrentes', analise_posts: 'Analisando os posts do perfil', automacao: 'Montando a automação' }[p.tipo] || 'A atendente está trabalhando';
}
function btTela(p) { return p.tipo === 'chat' ? ({ designer: 'posts', concorrencia: 'concorrentes', pagina: 'pagina' }[p.contexto?.agente] || 'instagram') : p.tipo.startsWith('conc_') ? 'concorrentes' : p.tipo === 'analise_posts' ? 'posts/perfil' : 'automacao'; }
// Porcentagem que anda sempre devagar (nunca parece travada), pelo tempo que cada coisa costuma levar nos últimos pedidos
const btChaveM = p => p.tipo === 'chat' ? 'chat:' + (p.contexto?.agente || '') : p.tipo;
const btCurva = (t, esp) => 1 - Math.exp(-2.2 * t / Math.max(esp, 5));
function btPct(p) {
  if (p.status === 'novo') return 2 + Math.min(4, (Date.now() - Date.parse(p.criado_em)) / 15000);
  const esp = BT.media[btChaveM(p)] || BT_ESPERA[p.tipo === 'chat' ? p.contexto?.agente : p.tipo] || 110;
  if (p.tipo === 'conc_pesquisa') {
    // cada etapa tem a sua faixa; dentro dela a barra vai subindo até perto do fim da faixa
    const FX = { fila: [3, 8, .05], internet: [8, 58, .5], instagram: [58, 80, .2], analise: [80, 97, .25] };
    const e = BT.conc?.pedido === p.id && FX[BT.conc.etapa] ? BT.conc.etapa : 'fila';
    if (BT.etapaVista !== e) { BT.etapaVista = e; BT.etapaDesde = Date.now(); }
    const [a, b, frac] = FX[e], t = (Date.now() - BT.etapaDesde) / 1000;
    return a + (b - a) * btCurva(t, esp * frac);
  }
  const t = (Date.now() - Date.parse(p.pegou || p.criado_em)) / 1000;
  return 6 + 91 * btCurva(t, esp);
}
const btChaveP = () => 'bt-pronto:' + BT.neg;
function btPronto() { try { return JSON.parse(localStorage.getItem(btChaveP()) || 'null'); } catch { return null; } }
function btGuardaPronto(v) { try { v ? localStorage.setItem(btChaveP(), JSON.stringify(v)) : localStorage.removeItem(btChaveP()); } catch { /* sem armazenamento */ } }
function btSoltar() {
  if (BT.canal) { try { sb.removeChannel(BT.canal); } catch { /* fechado */ } }
  clearInterval(BT.relogio); Object.assign(BT, { neg: null, canal: null, peds: new Map(), nuvem: new Set(), nuvemOk: false, nuvemHoje: null, conc: null, relogio: null });
  document.getElementById('bt')?.remove(); document.body.classList.remove('com-bt');
}
async function btLigar() {
  if (!S.neg) return btSoltar();
  if (BT.neg !== S.neg.id) {
    btSoltar(); BT.neg = S.neg.id; const neg = BT.neg;
    try {
      const desde = new Date(Date.now() - 864e5).toISOString();
      const l = await q(sb.from('pedidos_ia').select('id,tipo,status,contexto,criado_em').eq('negocio_id', neg).in('status', ['novo', 'fazendo']).gte('criado_em', desde).order('id'));
      if (BT.neg !== neg) return;
      l.filter(p => p.tipo === 'conc_pesquisa' || Date.now() - Date.parse(p.criado_em) < 15 * 60e3).forEach(p => BT.peds.set(p.id, p));
      const feitos = await q(sb.from('pedidos_ia').select('tipo,contexto,criado_em,feito_em').eq('negocio_id', neg).eq('status', 'pronto').not('feito_em', 'is', null).order('id', { ascending: false }).limit(40)).catch(() => []);
      const soma = {}; feitos.forEach(p => { const s = (Date.parse(p.feito_em) - Date.parse(p.criado_em)) / 1000; if (s > 3 && s < 1800) { const k = btChaveM(p); (soma[k] = soma[k] || []).push(s); } });
      Object.entries(soma).forEach(([k, v]) => { const u = v.slice(0, 5); BT.media[k] = u.reduce((a, b) => a + b, 0) / u.length; });
      if ([...BT.peds.values()].some(p => p.tipo === 'conc_pesquisa')) BT.conc = (await q(sb.from('concorrentes_pesquisa').select('pedido,etapa,situacao').eq('negocio_id', neg)))[0] || null;
    } catch { /* aparece no próximo aviso */ }
    BT.canal = sb.channel('bt-' + neg)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos_ia', filter: 'negocio_id=eq.' + neg }, x => btChegou(x.new))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'concorrentes_pesquisa', filter: 'negocio_id=eq.' + neg }, x => { BT.conc = x.new; btDesenhar(); })
      .subscribe();
    BT.nuvemOk = !!(await rpc('claude_nuvem_info', { _negocio: neg }).catch(() => null))?.ligado;
    BT.relogio = setInterval(btDesenhar, 700); // só conta o tempo aqui na tela, não chama a nuvem
  }
  // já está na tela do que ficou pronto: some sozinho
  const pr = btPronto(); if (pr && location.hash.startsWith(`#/n/${BT.neg}/${pr.tela}`)) btGuardaPronto(null);
  btDesenhar();
}
function btChegou(p) {
  if (!p?.id || p.negocio_id !== BT.neg) return;
  const antes = BT.peds.get(p.id);
  if (['novo', 'fazendo'].includes(p.status)) BT.peds.set(p.id, { ...p, pegou: p.status === 'fazendo' ? (antes?.pegou || new Date().toISOString()) : null });
  else if (antes || p.status === 'pronto' || p.status === 'erro') {
    BT.peds.delete(p.id);
    if (antes && !(p.erro === 'trocado por um pedido novo')) {
      const tela = btTela(p), aqui = location.hash.startsWith(`#/n/${BT.neg}/${tela}`);
      if (!aqui) btGuardaPronto({ nome: btNome(p), tela, erro: p.status === 'erro' ? (p.erro || 'deu erro') : null });
    }
  }
  btDesenhar();
}
// Reserva na nuvem: PC não pegou o pedido. A pessoa escolhe (limite de 5 por dia do Claude).
const NUVEM_LIMITE = 5;
const btHoje = () => new Date().toISOString().slice(0, 10);
const btChaveNuvem = () => 'bt-nuvem:' + BT.neg + ':' + btHoje();
async function btContarNuvem() {
  const ini = new Date(); ini.setHours(0, 0, 0, 0);
  const l = await q(sb.from('pedidos_ia').select('id').eq('negocio_id', BT.neg).eq('contexto->>nuvem', 'true').gte('criado_em', ini.toISOString())).catch(() => null);
  if (l) { BT.nuvemHoje = l.length; btDesenhar(); }
}
function btUsarNuvem() {
  try { localStorage.setItem(btChaveNuvem(), '1'); } catch { /* sem armazenamento */ }
  [...BT.peds.values()].filter(p => p.status === 'novo').forEach(p => { BT.nuvem.add(p.id); rpc('pedido_ia_nuvem', { _id: p.id }).then(() => btContarNuvem()).catch(() => null); });
}
function btDesenhar() {
  if (!BT.neg) return;
  let el = document.getElementById('bt');
  const ativos = [...BT.peds.values()], pr = btPronto();
  if (!ativos.length && !pr) { el?.remove(); document.body.classList.remove('com-bt'); return; }
  if (!el) { el = document.createElement('div'); el.id = 'bt'; el.className = 'bt'; document.body.appendChild(el);
    el.onclick = ev => { if (ev.target.closest('[data-btx]')) { btGuardaPronto(null); return btDesenhar(); }
      if (ev.target.closest('[data-btnuvem]')) { btUsarNuvem(); return btDesenhar(); }
      if (ev.target.closest('[data-btpc]')) { [...BT.peds.values()].forEach(p => BT.nuvem.add(p.id)); return btDesenhar(); }
      const p = btPronto(); if (p && !BT.peds.size) { btGuardaPronto(null); vai(`#/n/${BT.neg}/${p.tela}`); btDesenhar(); }
      else if (BT.peds.size) { const a = [...BT.peds.values()][0]; vai(`#/n/${BT.neg}/${btTela(a)}`); } }; }
  document.body.classList.add('com-bt');
  if (ativos.length) {
    const pct = Math.min(99, Math.round(ativos.reduce((a, p) => a + btPct(p), 0) / ativos.length));
    const parados = BT.nuvemOk ? ativos.filter(p => p.status === 'novo' && Date.now() - Date.parse(p.criado_em) > 30e3 && !BT.nuvem.has(p.id)) : [];
    let jaEscolheu = false; try { jaEscolheu = localStorage.getItem(btChaveNuvem()) === '1'; } catch { /* sem armazenamento */ }
    if (parados.length && jaEscolheu && (BT.nuvemHoje ?? 0) < NUVEM_LIMITE) { btUsarNuvem(); }
    else if (parados.length) {
      if (BT.nuvemHoje == null) { BT.nuvemHoje = -1; void btContarNuvem(); }
      const usados = Math.max(0, BT.nuvemHoje), acabou = usados >= NUVEM_LIMITE;
      el.innerHTML = `<div class="bt-p"><b>O computador da atendente está desligado.</b> ${acabou
        ? `Hoje já foram ${NUVEM_LIMITE} pedidos pela nuvem, que é o limite do Claude por dia. Ligue o computador pra continuar.</div><div class="bt-bs"><button class="btn sm" data-btpc>Vou ligar o computador</button></div>`
        : `Ligue o computador, ou faça pela nuvem com o computador desligado. Pela nuvem o Claude faz até ${NUVEM_LIMITE} pedidos por dia (hoje: ${usados} de ${NUVEM_LIMITE}).</div><div class="bt-bs"><button class="btn sm pri" data-btnuvem>Fazer pela nuvem</button><button class="btn sm" data-btpc>Vou ligar o computador</button></div>`}`;
      el.classList.toggle('ok', false); el.classList.toggle('er', false); return;
    }
    const esperando = ativos.every(p => p.status === 'novo' && Date.now() - Date.parse(p.criado_em) > 40e3);
    const nome = ativos.length > 1 ? `A atendente está fazendo ${ativos.length} tarefas` : btNome(ativos[0]);
    el.innerHTML = `<div class="bt-l"><span class="bt-t">${esc(nome)}${esperando ? ' · esperando o Claude começar' : ''}</span><b>${pct}%</b></div><div class="bt-b"><i style="width:${pct}%"></i></div>`;
    el.classList.toggle('ok', false); el.classList.toggle('er', false);
  } else {
    el.innerHTML = `<div class="bt-l"><span class="bt-t">${pr.erro ? `${esc(pr.nome)}: não deu certo. Toque pra ver.` : `Pronto: ${esc(pr.nome.replace(/^(\w)/, c => c.toLowerCase()))}. Toque aqui pra ver.`}</span><button class="bt-x" data-btx aria-label="Fechar">${ic('x')}</button></div><div class="bt-b"><i style="width:100%"></i></div>`;
    el.classList.toggle('ok', !pr.erro); el.classList.toggle('er', !!pr.erro);
  }
}
async function render() {
  const meu = ++renderN, app = $('#app');
  if (CV && (!S.user || CV.hash !== location.hash)) cvSoltar();
  if (!S.user) { app.innerHTML = telaLogin(); ligarLogin(); return; }
  const r = rota();
  if (r[0] === 'n' && r[1]) {
    try { await abrirNegocio(r[1]); } catch (e) { app.innerHTML = casca('', `<div class="aviso r">${esc(msgErro(e))}</div>`); return; }
    const tela = r[2] || 'painel';
    app.innerHTML = casca(tela, '<div class="vazio">Carregando...</div>');
    let html;
    try { html = await (TELAS[tela] || TELAS.painel)(r.slice(3)); }
    catch (e) { html = `<div class="aviso r">${esc(msgErro(e))}</div>`; }
    if (meu !== renderN) return;
    $('.pg').innerHTML = html; depois(tela); btLigar();
    if (tela === 'base') { cvNaBase(); cvApontar(); }
    return;
  }
  // fora de um negócio: lista
  S.neg = null; btSoltar();
  if (!S.admin && S.negs.length === 1) return vai(`#/n/${S.negs[0].id}/painel`);
  app.innerHTML = telaNegocios(); ligarNegocios();
}

function casca(tela, miolo) {
  const n = S.neg, ad = S.admin, m = n?.marca || {};
  const it = (t, icone, nome, extra = '') => `<a href="#/n/${n.id}/${t}" class="${tela === t ? 'on' : ''}">${ic(icone)}${nome}${extra}</a>`;
  const nome = { painel: 'Painel', clientes: 'Clientes', agenda: 'Agenda', base: 'Base da atendente', posts: 'Posts', funil: 'Funil de vendas', config: 'Integração e implantação (só administrador)', instagram: 'Instagram', concorrentes: 'Concorrentes', ajustes: 'Ajustes', automacao: 'Automação', pagina: 'Página de vendas' }[tela] || '';
  return `<div class="app"><aside class="side">
    <div class="marca"><div class="mk">${esc(m.sigla || ini(n?.nome))}</div><div><b>${esc(n?.nome || '')}</b><small>${esc(m.sub || '')}</small></div></div>
    <nav class="nav">
      ${it('painel', 'dash', 'Painel', S.cache.esperando ? `<span class="cont">${S.cache.esperando}</span>` : '')}
      ${it('clientes', 'users', 'Clientes')}
      ${n?.agenda_ligada ? it('agenda', 'cal', 'Agenda') : ''}
      ${it('base', 'book', 'Base da atendente')}
      <div class="lb">Marketing</div>
      ${it('instagram', 'ig', 'Instagram')}
      ${it('concorrentes', 'lupa', 'Concorrentes')}
      ${it('automacao', 'raio', 'Automação')}
      ${it('posts', 'layout', 'Posts')}
      ${it('pagina', 'globo', 'Página de vendas')}
      ${it('funil', 'funil', 'Funil de vendas')}
      ${ad ? '<div class="lb">Administrador</div>' + it('config', 'folder', 'Integração e implantação') : ''}
      <div class="sep"></div>
      ${(ad || S.negs.length > 1) ? `<a href="#/">${ic('folder')}${ad ? 'Seus clientes (criar, editar, excluir)' : 'Todos os negócios'}</a>` : ''}
      ${it('ajustes', 'sliders', 'Ajustes')}
      <button data-sair>${ic('out')}Sair</button>
    </nav></aside>
    <section class="main"><header class="top"><button class="btn sm mob" data-menu aria-label="Menu">${ic('menu')}</button><h1>${esc(nome)}</h1></header>
    <div class="pg">${miolo}</div></section></div>`;
}

document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-sair],[data-menu],[data-copiar]'); if (!t) return;
  if (t.dataset.sair !== undefined) { sb.auth.signOut(); S.neg = null; location.hash = '#/'; }
  if (t.dataset.menu !== undefined) $('.app').classList.toggle('menu-aberto');
  if (t.dataset.copiar !== undefined) copiar(t.dataset.copiar);
});

/* ───────── login ───────── */
let modoLogin = CONVITE ? 'criar' : 'entrar';
function telaLogin() {
  const criar = modoLogin === 'criar';
  return `<div class="login"><div class="card"><h1>${criar ? 'Criar sua conta' : 'Entrar'}</h1>
  <p>${criar ? (CONVITE ? 'Você recebeu um convite. Crie a senha que vai usar pra entrar.' : 'Crie sua conta.') : 'Sistema de atendimento e marketing.'}</p>
  <form class="form" id="flogin">
    ${criar ? '<label class="fld">Seu nome<input name="nome" autocomplete="name" required></label>' : ''}
    <label class="fld">E-mail<input type="email" name="email" autocomplete="email" required value="${esc(EMAIL_CONVITE || '')}"></label>
    <label class="fld">Senha<input type="password" name="senha" autocomplete="${criar ? 'new-password' : 'current-password'}" minlength="6" required></label>
    <button class="btn pri">${criar ? 'Criar conta e entrar' : 'Entrar'}</button>
  </form>
  <button class="btn" data-modo>${criar ? 'Já tenho conta: entrar' : 'Tenho um convite: criar conta'}</button>
  </div></div>`;
}
function ligarLogin() {
  $('[data-modo]').onclick = () => { modoLogin = modoLogin === 'criar' ? 'entrar' : 'criar'; render(); };
  $('#flogin').onsubmit = async ev => {
    ev.preventDefault(); const f = new FormData(ev.target), b = ev.target.querySelector('button'); b.disabled = true;
    const email = String(f.get('email')).trim(), senha = String(f.get('senha'));
    try {
      if (modoLogin === 'criar') {
        await rpc('login_criar', { _email: email, _senha: senha, _nome: String(f.get('nome') || '').trim(), _convite: CONVITE || null });
      }
      const { error } = await sb.auth.signInWithPassword({ email, password: senha });
      if (error) throw error;
    } catch (e) { aviso(msgErro(e), true); b.disabled = false; }
  };
}

/* ───────── lista de negócios (admin) ───────── */
function telaNegocios() {
  const lis = S.negs.map(n => `<div class="li" data-neg="${n.id}"><a class="row grow" style="gap:12px;text-decoration:none;align-items:center" href="#/n/${n.id}/painel"><div class="av">${esc(ini(n.nome))}</div><div class="grow"><b>${esc(n.nome)}</b><div class="mute small">${esc(n.slug)}</div></div><span class="pill">${esc(n.papel === 'admin' ? 'admin' : n.papel)}</span></a>
    ${S.admin ? `<a class="btn sm" href="#/n/${n.id}/config">Configurar</a><button class="btn sm" data-excluir="${n.id}">Excluir</button>` : ''}</div>`).join('');
  return `<div class="app" style="grid-template-columns:1fr"><section class="main"><header class="top"><h1>${S.admin ? 'Seus clientes' : 'Seus negócios'}</h1><span class="grow"></span><button class="btn sm" data-sair>${ic('out')}Sair</button></header>
  <div class="pg" style="max-width:820px;margin:0 auto">
    ${S.admin ? `<div id="criar-area"><div class="card cp mute">Carregando...</div></div>` : ''}
    <div class="card"><div class="ch"><h2>${S.admin ? 'Clientes' : 'Negócios'}</h2><span class="mute small">${S.negs.length}</span></div>
    <div class="lista">${lis || `<div class="vazio">${S.admin ? 'Nenhum cliente ainda. Crie o primeiro acima.' : 'Sua conta ainda não está em nenhum negócio. Peça o convite pra quem cuida do sistema.'}</div>`}</div></div>
  </div></section></div>`;
}
function cfgDaDemo(txt) {
  const m = String(txt || '').match(/\/\*__CFG_INICIO__\*\/([\s\S]*?)\/\*__CFG_FIM__\*\//);
  let c; try { c = JSON.parse(m ? m[1] : txt); } catch { throw Object.assign(new Error('Não achei os dados da demonstração nesse arquivo.'), { amigavel: true }); }
  if (!c?.marca?.nome) throw Object.assign(new Error('Esse arquivo não é de uma demonstração do sistema.'), { amigavel: true });
  return c;
}
// Tudo o que a demonstração já tinha vira configuração do cliente de verdade (nada é inventado aqui)
async function criarDaDemo(c, dig = {}) {
  const site = { ...(c.site || {}) }; const dominio = site.dominio; delete site.dominio;
  if (site.totalAval) { site.total_avaliacoes = String(site.totalAval); delete site.totalAval; }
  if (site.nota && !/google/i.test(site.nota)) site.nota = site.nota + ' no Google';
  const marca = { ...c.marca }; delete marca.oNeg; delete marca.doNeg;
  if (!marca.endereco && site.endereco) marca.endereco = site.endereco;
  if (dig.nome) { marca.nome = dig.nome; if (!dig.sigla) marca.sigla = ini(dig.nome); }
  const agenda = typeof dig.agenda === 'boolean' ? dig.agenda : !!c.agenda;
  let slug = dig.slug || slugDe(marca.nome), id = null;
  for (let i = 0; i < 4 && !id; i++) {
    try { id = await rpc('negocio_criar', { _slug: i ? slug + '-' + (i + 1) : slug, _nome: marca.nome, _dono: null, _config: { marca, etapas: c.etapas, etapaCliente: c.etapaCliente, agenda, site } }); }
    catch (e) { if (!/duplicate|unique/i.test(String(e.message))) throw e; }
  }
  if (!id) throw Object.assign(new Error('Já existe um cliente com esse nome.'), { amigavel: true });
  const ins = [];
  (site.servicos || []).forEach(x => { const [n, d] = Array.isArray(x) ? x : String(x).split('|'); ins.push(`Serviço: ${String(n).trim()}${d ? ' – ' + String(d).trim() : ''}`); });
  (site.faq || []).forEach(x => { const [p2, r] = Array.isArray(x) ? x : String(x).split('|'); if (r) ins.push(`Se perguntarem "${String(p2).trim()}": ${String(r).trim()}`); });
  if (marca.endereco) ins.push('Endereço: ' + marca.endereco);
  if (marca.horario) ins.push('Horário de atendimento: ' + marca.horario);
  if (ins.length) await q(sb.from('instrucoes').insert(ins.map(texto => ({ negocio_id: id, texto }))));
  if (typeof c.pagina_html === 'string' && /<html[\s>]/i.test(c.pagina_html)) await q(sb.from('paginas_venda').insert({ negocio_id: id, titulo: 'Página da demonstração', html: c.pagina_html, origem: 'demo', publicada: true })).catch(x => aviso('A página da demonstração não entrou: ' + msgErro(x), true));
  if (c.anivTexto) await q(sb.from('mensagens_regras').insert({ negocio_id: id, nome: 'Aniversário', gatilho: 'aniversario', dias: 0, hora: '09:00', texto: String(c.anivTexto).replace(/\{nome\}/g, '{primeiro_nome}') }));
  return { id, dominio };
}
// ── Criar cliente sem colar nada: demonstrações prontas do CRM e montagem pelo Instagram (Claude na nuvem) ──
const ST_MONT = { pedido: ['', 'Na fila do Claude'], fazendo: ['a', 'Pesquisando'], pronto: ['g', 'Pronto'], erro: ['r', 'Não deu'], sem_nuvem: ['r', 'Falta ligar a pesquisa'] };
let canalMont = null;
async function areaCriar() {
  const el = $('#criar-area'); if (!el) return;
  let demos, monts, nuvem;
  try {
    [demos, monts, nuvem] = await Promise.all([
      q(sb.from('demonstracoes').select('id,nome,nicho,cidade,instagram,origem,link,negocio_id,criado_em').eq('origem', 'crm').order('criado_em', { ascending: false })),
      q(sb.from('montagens').select('*').eq('acao', 'montar').is('negocio_id', null).order('criado_em', { ascending: false }).limit(10)),
      rpc('nuvem_pronta')]);
  } catch (e) { el.innerHTML = `<div class="aviso r">${esc(msgErro(e))}</div>`; return; }
  if (!$('#criar-area')) return;
  // a montagem desta tela: a mais nova que ainda não virou cliente
  const atual = monts[0] || null;
  const travado = atual && ['pedido', 'fazendo'].includes(atual.status);
  const pronto = atual && atual.status === 'pronto' && atual.demonstracao_id;
  const st = atual ? (ST_MONT[atual.status] || ['', atual.status]) : null;
  const v = (k, pad = '') => esc(atual ? (atual[k] ?? pad) : pad);
  el.innerHTML = `<div class="card cp"><h2>Novo cliente</h2>
    <form class="form" id="fnovo" style="margin-top:12px">
      <div class="g2"><label class="fld">Nome do negócio<input name="nome" required placeholder="Ex.: Clínica Bella Pele" value="${v('nome')}"></label>
      <label class="fld">Endereço curto<input name="slug" required pattern="[a-z0-9-]{3,40}" placeholder="clinica-bella-pele" value="${v('slug')}"><small>Só letras minúsculas, números e traço.</small></label></div>
      <label class="chk"><input type="checkbox" name="agenda" ${atual?.agenda ? 'checked' : ''}> Esse negócio marca horário (agenda)</label>
      <div class="g2"><label class="fld">Instagram do negócio<input name="ig" required placeholder="@clinicabellapele ou o link do perfil" value="${v('instagram')}"></label>
      <label class="fld">O que mais o Claude deve saber (opcional)<input name="obs" placeholder="Ex.: o WhatsApp é (31) 9..., fecham aos domingos" value="${v('obs')}"></label></div>
      <div class="row" style="gap:8px;flex-wrap:wrap">
        <button class="btn ${pronto ? '' : 'pri'}" ${travado ? 'disabled' : ''}>${ic('ig')}${pronto || (atual && atual.status === 'erro') ? 'Pesquisar de novo' : 'Pesquisar e montar'}</button>
        <button class="btn ${pronto ? 'pri' : ''}" type="button" id="bcriar" ${pronto ? '' : 'disabled'}>${ic('plus')}Criar e configurar</button>
      </div>
      ${atual && (travado || pronto || ['erro', 'sem_nuvem'].includes(atual.status)) ? `<div class="li" style="padding:8px 0"><span class="pill ${st[0]}">${st[1]}</span><div class="grow small">${esc(atual.status === 'sem_nuvem' ? 'Ligue a pesquisa na nuvem embaixo pra ela começar.' : atual.erro || atual.andamento || 'O Claude começa em alguns segundos. Leva alguns minutos e você pode sair da tela.')}</div></div>`
        : `<p class="mute small" style="margin:0">Primeiro o Claude pesquisa o Instagram e o Google do negócio e monta tudo com a marca dele. Quando terminar, libera o Criar e configurar.</p>`}
    </form>
    ${nuvem ? '' : `<details style="margin-top:14px"><summary class="small" style="cursor:pointer">A pesquisa na nuvem ainda não está ligada. Ligar agora</summary>
      <form class="form" id="fnuvem" style="margin-top:10px"><label class="fld">Endereço do gatilho da tarefa "Sistemas · montar cliente"<input name="url" required placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"></label>
      <label class="fld">Token do gatilho<input name="token" required type="password" placeholder="sk-ant-..."></label><div><button class="btn">Ligar</button></div></form></details>`}
  </div>
  <div class="card"><div class="ch"><h2>Demonstrações do CRM</h2><span class="grow"></span><button class="btn sm" id="bcrm">Buscar novas do CRM</button></div>
    <div class="lista">${demos.map(d => `<div class="li"><div class="av">${esc(ini(d.nome))}</div><div class="grow"><b>${esc(d.nome)}</b><div class="mute small">${esc([d.nicho, d.cidade, d.instagram].filter(Boolean).join(' · '))}</div></div>
      ${d.link ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(d.link)}">Ver demonstração</a>` : ''}
      ${d.negocio_id ? `<a class="btn sm" href="#/n/${d.negocio_id}/config">Já é cliente</a>` : `<button class="btn sm pri" data-usardemo="${d.id}">Criar e configurar</button>`}</div>`).join('') || '<div class="vazio">Nenhuma demonstração do CRM ainda.</div>'}</div></div>`;
  const f = $('#fnovo');
  f.nome.oninput = () => { if (!f.slug.dataset.mexeu) f.slug.value = slugDe(f.nome.value); };
  f.slug.oninput = () => { f.slug.dataset.mexeu = 1; };
  f.onsubmit = async ev => { ev.preventDefault(); const b = f.querySelector('button'); b.disabled = true;
    try { const r = await rpc('montagem_pedir', { _acao: 'montar', _instagram: f.ig.value.trim(), _obs: f.obs.value.trim(), _nome: f.nome.value.trim(), _slug: f.slug.value.trim(), _agenda: f.agenda.checked });
      aviso(r.erro === 'sem_nuvem' ? 'Pedido guardado. Ligue a pesquisa na nuvem pra ele andar.' : r.repetido ? 'Esse perfil já está sendo montado.' : 'O Claude começou a pesquisa.', r.erro === 'sem_nuvem'); }
    catch (e) { const m = String(e.message || '');
      aviso(/instagram_invalido/.test(m) ? 'Esse Instagram não parece certo. Cole o @ ou o link do perfil.' : /slug_em_uso/.test(m) ? 'Esse endereço curto já é de outro cliente. Troque.' : /slug_invalido/.test(m) ? 'Endereço curto só com letras minúsculas, números e traço.' : /falta_nome/.test(m) ? 'Falta o nome do negócio.' : msgErro(e), true); }
    void areaCriar(); };
  $('#bcriar').onclick = async ev => { if (!pronto) return; ev.target.disabled = true;
    try { const d = await q(sb.from('demonstracoes').select('id,cfg').eq('id', atual.demonstracao_id).single());
      const r = await criarDaDemo(d.cfg, { nome: f.nome.value.trim() || atual.nome, slug: f.slug.value.trim() || atual.slug, agenda: f.agenda.checked });
      await rpc('montagem_usada', { _id: atual.id, _negocio: r.id }); S.negs = await rpc('meus_negocios');
      aviso('Cliente criado com a marca e os dados dele. Confira as configurações.'); vai(`#/n/${r.id}/config`); }
    catch (e) { aviso(msgErro(e), true); ev.target.disabled = false; } };
  const fn = $('#fnuvem');
  if (fn) fn.onsubmit = async ev => { ev.preventDefault();
    try { await rpc('nuvem_configurar', { _fire_url: fn.url.value.trim(), _token: fn.token.value.trim() }); aviso('Pesquisa na nuvem ligada.'); void areaCriar(); }
    catch (e) { aviso(/url_invalida/.test(e.message) ? 'Esse endereço não é o do gatilho da tarefa.' : /token_invalido/.test(e.message) ? 'Esse token não parece certo.' : msgErro(e), true); } };
  $('#bcrm').onclick = async ev => { ev.target.disabled = true;
    try { const r = await rpc('montagem_pedir', { _acao: 'importar_crm' }); aviso(r.erro === 'sem_nuvem' ? 'Ligue a pesquisa na nuvem pra buscar do CRM.' : 'O Claude está trazendo as demonstrações novas do CRM.', r.erro === 'sem_nuvem'); }
    catch (e) { aviso(msgErro(e), true); }
    void areaCriar(); };
  el.querySelectorAll('[data-usardemo]').forEach(b => b.onclick = async () => { b.disabled = true;
    try { const d = await q(sb.from('demonstracoes').select('id,cfg').eq('id', +b.dataset.usardemo).single());
      const r = await criarDaDemo(d.cfg); await rpc('demonstracao_usada', { _id: d.id, _negocio: r.id }); S.negs = await rpc('meus_negocios');
      aviso('Cliente criado com a marca e os dados dele. Confira as configurações.'); vai(`#/n/${r.id}/config`); }
    catch (e) { aviso(msgErro(e), true); b.disabled = false; } });
  // terminou a pesquisa: atualiza sozinha (aviso do banco, sem ficar consultando)
  if (!canalMont) canalMont = sb.channel('montagens').on('postgres_changes', { event: '*', schema: 'public', table: 'montagens' }, () => { if ($('#criar-area')) void areaCriar(); }).subscribe();
}
function ligarNegocios() {
  if (!S.admin) return;
  void areaCriar();
  // excluir: pede o nome do cliente pra confirmar (não tem volta)
  document.querySelectorAll('[data-excluir]').forEach(b => b.onclick = () => {
    const n = S.negs.find(x => x.id === b.dataset.excluir); const li = b.closest('.li'); if (!n || li.nextElementSibling?.classList.contains('confexc')) return;
    li.insertAdjacentHTML('afterend', `<div class="li confexc" style="background:var(--rs)"><div class="grow small"><b>Excluir ${esc(n.nome)} de vez?</b> Apaga clientes, conversas, posts e configurações dele. Não tem como desfazer.
      <div class="envio" style="margin-top:8px"><input placeholder="Digite o nome do cliente pra confirmar"><button class="btn sm" data-sim>Excluir de vez</button><button class="btn sm" data-nao>Cancelar</button></div></div></div>`);
    const c = li.nextElementSibling, inp = c.querySelector('input'); inp.focus();
    c.querySelector('[data-nao]').onclick = () => c.remove();
    c.querySelector('[data-sim]').onclick = async ev => {
      if (inp.value.trim().toLowerCase() !== n.nome.trim().toLowerCase()) return aviso('Digite o nome igual: ' + n.nome, true);
      ev.target.disabled = true;
      try { await rpc('negocio_excluir', { _negocio: n.id, _confirma: inp.value }); S.negs = await rpc('meus_negocios'); aviso(n.nome + ' foi excluído.'); render(); }
      catch (e) { aviso(msgErro(e), true); ev.target.disabled = false; } };
  });
}

/* ───────── telas do negócio ───────── */
const TELAS = {};
const N = () => S.neg.id;
const etapas = () => (S.neg.etapas || []);
const nomeEtapa = k => (etapas().find(e => e[0] === k) || [k, k])[1];

/* Painel */
TELAS.painel = async () => {
  const [r, pergs, posts, cv] = await Promise.all([
    rpc('painel_resumo', { _negocio: N() }),
    q(sb.from('perguntas').select('id,pergunta,motivo,contato,canal,urgente,criado_em,cliente_id,clientes(nome)').eq('negocio_id', N()).eq('status', 'aberta').order('urgente', { ascending: false }).order('criado_em').limit(50)),
    q(sb.from('posts').select('id', { count: 'exact', head: false }).eq('negocio_id', N()).eq('status', 'aprovar')),
    cvLer()
  ]);
  S.cache.cv = cv; S.cache.esperando = pergs.length; S.cache.pergs = pergs;
  const pcOk = r.pc_ligado && (Date.now() - new Date(r.pc_ligado)) < 30 * 60e3;
  const esp = pergs.map(p => {
    const nome = p.clientes?.nome || p.contato || 'Cliente', ab = S.abertos.has(String(p.id));
    return `<div><button class="esp ${p.urgente ? 'urg' : ''}" data-esp="${p.id}" aria-expanded="${ab}"><span class="dot"></span><b>${esc(nome)}</b><span class="q">${ab ? '' : esc(p.pergunta)}</span><span class="pill">${esc(p.canal)}</span><span class="mute small">${esc(quando(p.criado_em))}</span></button>
    ${ab ? `<div class="aberto"><div class="bolha"><small>${esc(nome)} · ${esc(p.canal)} · ${esc(quando(p.criado_em))}</small>${esc(p.pergunta)}</div>
      <div class="envio"><input id="rr_${p.id}" placeholder="Sua resposta (vai pro cliente e a atendente aprende)" autocomplete="off"><button class="btn pri" data-resp="${p.id}" aria-label="Responder">${ic('send')}</button></div>
      <div class="row" style="margin-top:10px"><label class="chk small"><input type="checkbox" id="en_${p.id}" checked> A atendente aprende essa resposta</label><span class="grow"></span>
      ${p.cliente_id ? `<a class="btn sm" href="#/n/${N()}/clientes/${p.cliente_id}">Ficha</a>` : ''}<button class="btn sm" data-ign="${p.id}">Ignorar</button></div></div>` : ''}</div>`;
  }).join('');
  const hoje = (r.agenda_hoje || []).map(a => `<div class="li"><b style="width:52px">${esc(a.hora)}</b><div class="grow">${esc(a.titulo)}<div class="mute small">${esc(a.cliente || '')}</div></div></div>`).join('');
  const niver = (r.aniversarios || []).map(a => `<a class="li" href="#/n/${N()}/clientes/${a.id}"><div class="av">${esc(ini(a.nome))}</div><div class="grow">${esc(a.nome)}<div class="mute small">Faz aniversário hoje</div></div></a>`).join('');
  return `${cvAviso(cv)}
  <div class="g4">
    <div class="card kpi"><b>${r.conversas_hoje || 0}</b><span>atendimentos hoje</span></div>
    <div class="card kpi"><b>${r.ia_resolveu || 0}</b><span>a atendente resolveu sozinha</span></div>
    <div class="card kpi"><b>${pergs.length}</b><span>esperando você</span></div>
    <div class="card kpi"><b>${r.novos_hoje || 0}</b><span>contatos novos hoje</span></div>
  </div>
  <div class="card"><div class="ch"><h2>Esperando você</h2><span class="pill ${pergs.length ? 'a' : 'g'}">${pergs.length}</span><span class="mute small">Toque pra ver e responder</span></div>
    <div class="lista">${esp || '<div class="vazio">Nada esperando você. A atendente está dando conta.</div>'}</div></div>
  <div class="g2">
    <div class="card"><div class="ch"><h2>Para hoje</h2></div><div class="lista">${hoje || ''}${niver || ''}${(!hoje && !niver) ? '<div class="vazio">Nada marcado pra hoje.</div>' : ''}</div></div>
    <div class="card cp"><h2>Ensine a atendente</h2><p class="mute small" style="margin:4px 0 0">Escreva algo que ela deve saber ou fazer. Ex.: "Aos sábados abrimos até 12h."</p>
      <div class="envio"><input id="ens" placeholder="O que a atendente precisa saber?" autocomplete="off"><button class="btn pri" data-ens aria-label="Ensinar">${ic('send')}</button></div>
      <div class="row small mute" style="margin-top:12px"><span>Extensão no PC: ${pcOk ? '<span class="pill g">ligada</span>' : '<span class="pill r">desligada</span>'}</span>
      ${posts.length ? `<a class="pill a" href="#/n/${N()}/posts">${posts.length} post${posts.length > 1 ? 's' : ''} pra aprovar</a>` : ''}
      <span>Aprendeu ${r.aprendeu_semana || 0} coisa${r.aprendeu_semana === 1 ? '' : 's'} na semana</span></div></div>
  </div>`;
};

/* Clientes */
TELAS.clientes = async (sub) => {
  if (sub[0] === 'novo') return telaClienteNovo();
  if (sub[0]) return telaFicha(+sub[0]);
  const lista = await q(sb.from('clientes').select('id,nome,telefone,instagram,etapa,canal,origem,ultima_conversa,criado_em').eq('negocio_id', N()).order('ultima_conversa', { ascending: false, nullsFirst: false }).limit(1000));
  S.cache.clientes = lista;
  return `<div class="row"><input id="busca" type="text" placeholder="Buscar por nome, telefone ou @" style="max-width:360px" autocomplete="off">
    <select id="fetapa" style="max-width:220px"><option value="">Todas as etapas</option>${etapas().map(e => `<option value="${esc(e[0])}">${esc(e[1])}</option>`).join('')}</select>
    <span class="grow"></span><a class="btn pri" href="#/n/${N()}/clientes/novo">${ic('plus')}Novo cliente</a></div>
  <div class="card"><div class="lista" id="lcli">${linhasClientes(lista)}</div></div>`;
};
function linhasClientes(l) {
  if (!l.length) return '<div class="vazio">Nenhum cliente ainda. Quem falar no WhatsApp ou no Instagram entra aqui sozinho.</div>';
  return l.map(c => `<div class="cli"><a class="cli-a" href="#/n/${N()}/clientes/${c.id}"><div class="av">${esc(ini(c.nome))}</div><div class="cli-i"><b>${esc(c.nome)}</b><span class="mute small">${esc(c.telefone ? telBonito(c.telefone) : (c.instagram ? '@' + c.instagram : 'Sem contato'))}</span>
      <span class="cli-p"><span class="pill">${esc(nomeEtapa(c.etapa))}</span>${c.ultima_conversa ? `<span class="mute small">${esc(quando(c.ultima_conversa))}</span>` : ''}${c.origem?.o ? `<span class="mute small">veio por ${esc(c.origem.o)}</span>` : ''}</span></div></a>
    <div class="cli-ac"><a class="btn sm" href="#/n/${N()}/clientes/${c.id}" aria-label="Editar">${ic('pen')}<span>Editar</span></a><button class="btn sm" data-cliexc="${c.id}" data-clinome="${esc(c.nome)}" aria-label="Excluir">${ic('x')}<span>Excluir</span></button></div></div>`).join('');
}
function telaClienteNovo() {
  return `<div><a class="btn sm" href="#/n/${N()}/clientes">${ic('back')}Clientes</a></div>
  <div class="card cp" style="max-width:620px"><h2>Novo cliente</h2><form class="form" id="fcli" style="margin-top:12px">
    <label class="fld">Nome<input name="nome" required></label>
    <div class="g2"><label class="fld">WhatsApp<input type="tel" name="telefone" placeholder="(31) 99999-0000"></label><label class="fld">Instagram<input name="instagram" placeholder="@"></label></div>
    <div class="g2"><label class="fld">Aniversário<input type="date" name="nascimento"></label><label class="fld">Cidade<input name="cidade"></label></div>
    <label class="fld">Observação<textarea name="obs"></textarea></label>
    <label class="chk"><input type="checkbox" name="ja_falou"> Essa pessoa já conversou com a gente no WhatsApp (pode receber mensagem automática)</label>
    <div><button class="btn pri">Salvar</button></div></form></div>`;
}
async function telaFicha(id) {
  const [c, linha, agend, msgs] = await Promise.all([
    q(sb.from('clientes').select('*').eq('id', id).eq('negocio_id', N()).single()),
    q(sb.from('linha_do_tempo').select('quando,texto,origem').eq('cliente_id', id).order('quando', { ascending: false }).limit(40)),
    S.neg.agenda_ligada ? q(sb.from('agenda').select('id,inicio,titulo,status').eq('cliente_id', id).order('inicio', { ascending: false }).limit(10)) : [],
    q(sb.from('mensagens_agendadas').select('id,tipo,quando,texto,status').eq('cliente_id', id).in('status', ['agendada', 'aprovar', 'na_fila']).order('quando'))
  ]);
  S.cache.ficha = c;
  const o = c.origem || {};
  return `<div class="row"><a class="btn sm" href="#/n/${N()}/clientes">${ic('back')}Clientes</a><span class="grow"></span>
    ${c.telefone ? `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${esc(c.telefone)}">${ic('wa')}Chamar no WhatsApp</a>` : ''}
    ${c.instagram ? `<a class="btn" target="_blank" rel="noopener" href="https://instagram.com/${esc(c.instagram)}">${ic('ig')}Instagram</a>` : ''}</div>
  <div class="g2" style="align-items:start">
    <div class="card cp"><div class="row"><div class="av" style="width:44px;height:44px;font-size:15px">${esc(ini(c.nome))}</div><div class="grow"><h2>${esc(c.nome)}</h2><div class="mute small">desde ${esc(dataBR(c.criado_em))}${o.o ? ' · veio por ' + esc(o.o) + (o.campaign ? ' (' + esc(o.campaign) + ')' : '') : ''}</div></div></div>
      <form class="form" id="fficha" style="margin-top:14px">
        <label class="fld">Etapa<select name="etapa">${etapas().map(e => `<option value="${esc(e[0])}" ${e[0] === c.etapa ? 'selected' : ''}>${esc(e[1])}</option>`).join('')}</select></label>
        <label class="fld">Nome<input name="nome" value="${esc(c.nome)}" required></label>
        <div class="g2"><label class="fld">WhatsApp<input type="tel" name="telefone" value="${esc(c.telefone ? telBonito(c.telefone) : '')}"></label><label class="fld">Instagram<input name="instagram" value="${esc(c.instagram ? '@' + c.instagram : '')}"></label></div>
        <div class="g2"><label class="fld">Aniversário<input type="date" name="nascimento" value="${esc(c.nascimento || '')}"></label><label class="fld">Cidade<input name="cidade" value="${esc(c.cidade || '')}"></label></div>
        <label class="fld">Interesse<input name="interesse" value="${esc(c.interesse || '')}"></label>
        <label class="fld">Observação<textarea name="obs">${esc(c.obs || '')}</textarea></label>
        <div class="row" style="gap:8px"><button class="btn pri">Salvar</button><span class="grow"></span><button class="btn" type="button" data-cliexc="${c.id}" data-clinome="${esc(c.nome)}">Excluir cliente</button></div></form></div>
    <div style="display:flex;flex-direction:column;gap:16px">
      <div class="card cp"><h2>Mandar mensagem depois</h2><p class="mute small" style="margin:4px 0 10px">Sai pelo WhatsApp no dia e hora, com o PC ligado. Use {primeiro_nome} pro nome.</p>
        ${c.ja_falou ? `<form class="form" id="fmsg"><textarea name="texto" placeholder="Ex.: Oi {primeiro_nome}, passando pra lembrar..." required></textarea>
        <div class="row"><input type="datetime-local" name="quando" required style="max-width:240px"><button class="btn pri">Agendar</button></div></form>`
        : '<div class="aviso">Essa pessoa ainda não conversou com você no WhatsApp. O sistema só manda mensagem pra quem já falou com o negócio.</div>'}
        ${msgs.length ? `<div class="lista" style="margin-top:12px">${msgs.map(m => `<div class="li" style="padding:9px 0"><div class="grow">${esc(m.texto)}<div class="mute small">${esc(m.tipo)} · ${esc(quando(m.quando))}</div></div><span class="pill">${m.status === 'na_fila' ? 'saindo' : m.status === 'aprovar' ? 'aprovar' : 'agendada'}</span></div>`).join('')}</div>` : ''}</div>
      ${S.neg.agenda_ligada ? `<div class="card"><div class="ch"><h2>Horários</h2><a class="btn sm" href="#/n/${N()}/agenda?cliente=${c.id}">${ic('plus')}Marcar</a></div><div class="lista">${agend.map(a => `<div class="li"><div class="grow">${esc(a.titulo)}<div class="mute small">${esc(quando(a.inicio))}</div></div><span class="pill">${esc(a.status)}</span></div>`).join('') || '<div class="vazio">Nenhum horário.</div>'}</div></div>` : ''}
      <div class="card"><div class="ch"><h2>Linha do tempo</h2></div><div class="lista">${linha.map(l => `<div class="li"><div class="grow">${esc(l.texto)}</div><span class="mute small">${esc(quando(l.quando))}</span></div>`).join('') || '<div class="vazio">Nada ainda.</div>'}</div></div>
    </div></div>`;
}

/* Agenda */
/* Horário de funcionamento por dia (dono, 16/12/2026). Vale pra agenda (horários livres), pro texto
   que a atendente fala e pro modo folga da extensão (fora desses horários a atendente responde sozinha). */
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
const faixaHora = (i = '09:00', f = '18:00') => `<div class="row hfx" style="gap:6px;margin-bottom:6px;flex-wrap:nowrap"><input type="time" name="hi" value="${esc(i)}" required style="max-width:120px"><span class="mute small">até</span><input type="time" name="hf" value="${esc(f)}" required style="max-width:120px"><button type="button" class="btn sm perigo" data-hdel>Tirar</button></div>`;
function editorHorario(disp, comDuracao) {
  const dur = disp[0]?.duracao_min || 60;
  const dias = ORDEM_DIAS.map(d => { const fx = disp.filter(x => x.dia_semana === d);
    return `<div class="li hdia" data-dia="${d}" style="align-items:flex-start"><b style="width:76px;padding-top:6px">${DIAS[d]}</b><div class="grow"><div class="hfxs">${fx.map(x => faixaHora(String(x.inicio).slice(0, 5), String(x.fim).slice(0, 5))).join('') || '<div class="mute small hfecha" style="padding:6px 0">Fechado</div>'}</div>
      <button type="button" class="btn sm" data-hadd="${d}">${ic('plus')}Horário</button>${d === 1 ? ' <button type="button" class="btn sm" data-hcopia>Copiar pra terça a sexta</button>' : ''}</div></div>`; }).join('');
  return `<div class="card"><div class="ch"><h2>Horário de funcionamento</h2><span class="mute small">Dia sem horário = fechado</span></div>
    <form id="fhor"><div class="lista">${dias}</div>
    <div class="cp form" style="border-top:1px solid var(--line)">
      ${comDuracao ? `<label class="fld" style="max-width:260px">Cada atendimento na agenda (minutos)<input type="number" name="dur" value="${dur}" min="10" max="480"></label>` : `<input type="hidden" name="dur" value="${dur}">`}
      <div class="mute small">Esse horário vale pra agenda, pro que a atendente fala pro cliente e pro modo folga: fora dele a atendente responde sozinha (se a folga estiver ligada).</div>
      <div><button class="btn pri">Salvar horário</button></div></div></form></div>`;
}
function lerHorario(f) {
  const itens = []; let erro = '';
  f.querySelectorAll('.hdia').forEach(l => l.querySelectorAll('.hfx').forEach(x => { const i = x.querySelector('[name=hi]').value, fi = x.querySelector('[name=hf]').value;
    if (!i || !fi || fi <= i) erro = DIAS[+l.dataset.dia] + ': o fim tem que ser depois do começo.'; itens.push({ dia: +l.dataset.dia, inicio: i, fim: fi }); }));
  return { itens, erro };
}

// Resumo do horário por extenso, igual ao que a atendente fala (ex.: "segunda a sexta, 9h às 18h; sábado, 9h às 12h")
function resumoHorario(disp) {
  const hh = t => { const [h, m] = String(t).slice(0, 5).split(':'); return (+h) + 'h' + (m !== '00' ? m : ''); };
  const nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const fx = d => disp.filter(x => x.dia_semana === d).map(x => hh(x.inicio) + ' às ' + hh(x.fim)).join(' e ');
  const grupos = []; ORDEM_DIAS.forEach(d => { const f = fx(d); if (!f) return; const g = grupos[grupos.length - 1];
    if (g && g.f === f && ORDEM_DIAS.indexOf(d) === ORDEM_DIAS.indexOf(g.ate) + 1) g.ate = d; else grupos.push({ de: d, ate: d, f }); });
  return grupos.map(g => (g.de === g.ate ? nomes[g.de] : nomes[g.de] + (ORDEM_DIAS.indexOf(g.ate) - ORDEM_DIAS.indexOf(g.de) > 1 ? ' a ' : ' e ') + nomes[g.ate]) + ', ' + g.f).join('; ');
}
// Ajustes: horário configurado uma vez; o editor só abre no botão
function cartaoHorario(disp) {
  if (S.cache.horEd) return editorHorario(disp, S.neg.agenda_ligada) .replace('<div><button class="btn pri">Salvar horário</button></div>', '<div class="row" style="gap:8px"><button class="btn pri">Salvar horário</button><button type="button" class="btn" data-horfecha>Cancelar</button></div>');
  const dur = disp[0]?.duracao_min;
  return `<div class="card cp hor-res"><div class="grow"><h2>Horário de funcionamento</h2>
    ${disp.length ? `<div class="hor-txt">${esc((t => t[0].toUpperCase() + t.slice(1))(resumoHorario(disp)))}</div><div class="mute small">Fora desses dias e horários está fechado.${S.neg.agenda_ligada && dur ? ' Cada atendimento na agenda: ' + dur + ' min.' : ''}</div>` : '<div class="mute small">Ainda não configurado. A atendente usa esse horário pra falar com o cliente, pra agenda e pro modo folga.</div>'}</div>
    <button class="btn ${disp.length ? '' : 'pri'}" data-horabre>${disp.length ? 'Editar horário de funcionamento' : 'Configurar horário de funcionamento'}</button></div>`;
}

/* ───────── Agenda (dono, 16/12/2026): calendário do mês; toca no dia e vê, edita, marca como feito ou cancela ───────── */
const AG_ST = { marcado: ['', 'Marcado'], confirmado: ['g', 'Confirmado'], feito: ['g', 'Feito'], faltou: ['a', 'Faltou'], cancelado: ['r', 'Cancelado'] };
function agEstado() { const h = hojeISO(); return S.cache.ag = S.cache.ag || { mes: h.slice(0, 7), dia: h, marcar: false, edita: null }; }
const agISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
TELAS.agenda = async () => {
  if (!S.neg.agenda_ligada) return '<div class="aviso">A agenda está desligada pra esse negócio.</div>';
  const st = agEstado(), cliPre = new URLSearchParams(location.hash.split('?')[1] || '').get('cliente');
  if (cliPre && !st.marcarDe) { st.marcar = true; st.marcarDe = cliPre; }
  const [ano, mes] = st.mes.split('-').map(Number), ini = new Date(ano, mes - 1, 1), fim = new Date(ano, mes, 1);
  const [ags, disp, clis, livres] = await Promise.all([
    q(sb.from('agenda').select('id,inicio,fim,titulo,tipo,status,obs,cliente_id,clientes(nome,telefone)').eq('negocio_id', N()).gte('inicio', ini.toISOString()).lt('inicio', fim.toISOString()).neq('status', 'cancelado').order('inicio').limit(1000)),
    q(sb.from('disponibilidade').select('dia_semana').eq('negocio_id', N())),
    st.marcar ? q(sb.from('clientes').select('id,nome').eq('negocio_id', N()).order('nome').limit(2000)) : [],
    st.marcar && st.dia >= hojeISO() ? rpc('horarios_livres', { _negocio: N(), _de: st.dia, _dias: 1 }).catch(() => []) : []
  ]);
  S.cache.agLista = ags;
  const porDia = {}; ags.forEach(a => { const k = agISO(new Date(a.inicio)); (porDia[k] = porDia[k] || []).push(a); });
  // Grade do mês (começa no domingo)
  const prim = new Date(ano, mes - 1, 1 - ini.getDay()), cels = [];
  for (let i = 0; i < 42; i++) { const d = new Date(prim); d.setDate(prim.getDate() + i); if (i >= 35 && d.getMonth() !== mes - 1) break; cels.push(d); }
  const hoje = hojeISO(), nm0 = ini.toLocaleDateString('pt-BR', { month: 'long' }), nomeMes = nm0[0].toUpperCase() + nm0.slice(1) + ' ' + ano;
  const grade = cels.map(d => { const k = agISO(d), l = porDia[k] || [], fora = d.getMonth() !== mes - 1;
    return `<button class="ag-d ${fora ? 'fora' : ''} ${k === hoje ? 'hoje' : ''} ${k === st.dia ? 'sel' : ''}" data-agdia="${k}"><span class="ag-n">${d.getDate()}</span>
      ${l.length ? `<span class="ag-itens">${l.slice(0, 2).map(a => `<i>${esc(horaBR(a.inicio))} ${esc(a.titulo)}</i>`).join('')}${l.length > 2 ? `<i class="mais">+${l.length - 2}</i>` : ''}</span><span class="ag-qt">${l.length}</span>` : ''}</button>`; }).join('');
  const doDia = porDia[st.dia] || [], tipos = S.neg.tipos_agenda || { a: 'Atendimento' };
  const diaTxt = new Date(st.dia + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  const item = a => { const s = AG_ST[a.status] || ['', a.status];
    if (st.edita === a.id) { const ini2 = new Date(a.inicio);
      return `<form class="ag-it ag-ed form" data-agform="${a.id}"><div class="g2"><label class="fld">Dia<input type="date" name="dia" value="${agISO(ini2)}" required></label><label class="fld">Hora<input type="time" name="hora" value="${horaBR(a.inicio)}" required></label></div>
        <label class="fld">O que é<input name="titulo" value="${esc(a.titulo)}" required></label>
        <div class="row" style="gap:8px"><button class="btn pri">Salvar</button><button type="button" class="btn" data-agedfecha>Cancelar edição</button></div></form>`; }
    return `<div class="ag-it ${a.status === 'feito' ? 'ok' : ''}"><div class="ag-h">${esc(horaBR(a.inicio))}<small>${esc(horaBR(a.fim))}</small></div>
      <div class="grow"><b>${esc(a.titulo)}</b><div class="mute small">${esc(a.clientes?.nome || 'Sem cliente')}${tipos[a.tipo] ? ' · ' + esc(tipos[a.tipo]) : ''}</div><span class="pill ${s[0]}">${s[1]}</span></div>
      <div class="ag-ac">${a.status !== 'feito' ? `<button class="btn sm" data-agfeito="${a.id}">${ic('check')}Feito</button>` : ''}<button class="btn sm" data-agedita="${a.id}">${ic('pen')}Editar</button><button class="btn sm" data-agcanc="${a.id}">Cancelar</button>
        ${a.clientes?.telefone ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${esc(a.clientes.telefone)}" aria-label="WhatsApp">${ic('wa')}</a>` : ''}</div></div>`; };
  const marcar = st.marcar ? `<div class="card cp ag-marcar"><div class="row" style="justify-content:space-between"><h2>Marcar horário</h2><button class="btn sm" data-agmarcarfecha>Fechar</button></div><form class="form" id="fag" style="margin-top:10px">
      <label class="fld">Cliente<select name="cliente"><option value="">Sem cliente</option>${clis.map(c => `<option value="${c.id}" ${String(c.id) === String(st.marcarDe || '') ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label>
      <div class="g2"><label class="fld">Dia<input type="date" name="dia" required value="${esc(st.dia)}"></label><label class="fld">Hora<input type="time" name="hora" required></label></div>
      ${(livres || []).length ? `<div><div class="mute small" style="margin-bottom:6px">Horários livres nesse dia (toque pra usar)</div><div class="chips">${livres.map(h => `<button type="button" class="chip" data-livre="${esc(st.dia)}|${esc(String(h.hora).slice(0, 5))}">${esc(String(h.hora).slice(0, 5))}</button>`).join('')}</div></div>` : ''}
      <div class="g2"><label class="fld">O que é<input name="titulo" required placeholder="Ex.: Limpeza de pele"></label><label class="fld">Tipo<select name="tipo">${Object.entries(tipos).map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select></label></div>
      <label class="fld">Minutos (vazio = o padrão)<input type="number" name="min" min="10" max="480"></label>
      <div><button class="btn pri">Marcar</button></div></form></div>` : '';
  return `${disp.length ? '' : `<div class="aviso">O horário de funcionamento ainda não foi configurado. Sem ele a atendente não consegue marcar sozinha. <a href="#/n/${N()}/ajustes">Configurar em Ajustes</a></div>`}
  <div class="ag">
    <div class="card ag-cal"><div class="ag-topo"><button class="btn sm" data-agmes="-1" aria-label="Mês anterior">‹</button><h2>${esc(nomeMes)}</h2><button class="btn sm" data-agmes="1" aria-label="Próximo mês">›</button><span class="grow"></span><button class="btn sm" data-aghoje>Hoje</button></div>
      <div class="ag-sem">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(x => `<span>${x}</span>`).join('')}</div>
      <div class="ag-grade">${grade}</div></div>
    <div class="ag-lado">
      <div class="card"><div class="ch ag-dch"><h2 class="ag-dtit">${esc(diaTxt[0].toUpperCase() + diaTxt.slice(1))}</h2><button class="btn pri sm" data-agmarcar>${ic('plus')}Marcar horário</button></div>
        <div class="ag-lista">${doDia.map(item).join('') || '<div class="vazio">Nada marcado nesse dia.</div>'}</div></div>
      ${marcar}
    </div></div>`;
};
async function agClique(b, d) {
  const st = agEstado();
  if (d.agdia) { st.dia = d.agdia; st.edita = null; if (d.agdia.slice(0, 7) !== st.mes) st.mes = d.agdia.slice(0, 7); return render(); }
  if (d.agmes) { const [a, m] = st.mes.split('-').map(Number), n = new Date(a, m - 1 + (+d.agmes), 1); st.mes = agISO(n).slice(0, 7); return render(); }
  if (d.aghoje !== undefined) { st.dia = hojeISO(); st.mes = st.dia.slice(0, 7); return render(); }
  if (d.agmarcar !== undefined) { st.marcar = true; render(); setTimeout(() => $('.ag-marcar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200); return; }
  if (d.agmarcarfecha !== undefined) { st.marcar = false; st.marcarDe = null; return render(); }
  if (d.agfeito) { await q(sb.from('agenda').update({ status: 'feito' }).eq('id', +d.agfeito)); aviso('Marcado como feito.'); return render(); }
  if (d.agedita) { st.edita = +d.agedita; return render(); }
  if (d.agedfecha !== undefined) { st.edita = null; return render(); }
  if (d.agcanc) { if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Toque de novo pra cancelar'; setTimeout(() => { if (b.isConnected) { b.dataset.certeza = ''; b.textContent = 'Cancelar'; } }, 4000); return; }
    await q(sb.from('agenda').update({ status: 'cancelado' }).eq('id', +d.agcanc)); aviso('Horário cancelado.'); return render(); }
  return 'nada';
}
function agLigar() {
  document.querySelectorAll('[data-agform]').forEach(f => { f.onsubmit = async ev => { ev.preventDefault();
    const a = (S.cache.agLista || []).find(x => x.id === +f.dataset.agform); if (!a) return;
    const ini = new Date(f.dia.value + 'T' + f.hora.value), dur = new Date(a.fim) - new Date(a.inicio);
    try { await q(sb.from('agenda').update({ inicio: ini.toISOString(), fim: new Date(ini.getTime() + dur).toISOString(), titulo: f.titulo.value.trim() }).eq('id', a.id));
      const st = agEstado(); st.edita = null; st.dia = f.dia.value; st.mes = f.dia.value.slice(0, 7); aviso('Horário alterado.'); render(); } catch (e) { aviso(msgErro(e), true); } }; });
}

/* Base da atendente */
TELAS.ajustes = async () => {
  const ia = S.neg.ia || {}, m = S.neg.marca || {}, l = S.neg.limites || {}, rd = S.neg.redes || {};
  const [pcs, cl, disp] = await Promise.all([q(sb.from('computadores').select('visto_em').eq('negocio_id', N()).order('visto_em', { ascending: false }).limit(1)), rpc('conector_situacao', { _negocio: N() }).catch(() => null), q(sb.from('disponibilidade').select('*').eq('negocio_id', N()).order('dia_semana').order('inicio'))]);
  const ligadoPc = pcs[0]?.visto_em && Date.now() - Date.parse(pcs[0].visto_em) < 30 * 60e3;
  const sw = (k, t, sub, on) => `<div class="li"><div class="grow"><b>${t}</b><div class="mute small">${sub}</div></div><label class="sw"><input type="checkbox" name="${k}" ${on ? 'checked' : ''}><i></i></label></div>`;
  const con = (t, sub, ok) => `<div class="li"><span class="dot ${ok ? 'g' : 'r'}"></span><div class="grow"><b>${t}</b><div class="mute small">${esc(sub)}</div></div><span class="pill ${ok ? 'g' : ''}">${ok ? 'Conectado' : 'Desconectado'}</span></div>`;
  return `<form id="fajustes"><div class="g2" style="align-items:start">
    <div class="card"><div class="ch"><h2>Atendimento</h2></div><div class="lista">
      ${sw('ligada', 'Atendimento automático no WhatsApp', 'A atendente responde nas conversas com o robô ligado', ia.ligada !== false)}
      ${sw('instagram', 'Atendimento automático no Instagram', 'Direct e comentários', ia.instagram !== false)}
      ${sw('folga', 'Modo folga fora do horário', 'Fora do horário de funcionamento' + (m.horario ? ' (' + esc(m.horario) + ')' : '') + ', a atendente responde todas as conversas sem chamar você', !!ia.folga)}
      ${sw('transcrever', 'Transcrever áudios', 'O áudio é transcrito no próprio computador, sem sair dele', ia.transcrever !== false)}
      ${sw('grupos', 'Responder em grupos', 'Grupos ficam de fora', !!ia.grupos)}
      <div class="li"><div class="grow"><b>Iniciar conversa com quem nunca falou ${esc(m.doNeg ? 'com ' + (m.oNeg || 'o negócio') : 'com o negócio')}</b><div class="mute small">Sempre bloqueado. Sem prospecção.</div></div><span class="pill">Bloqueado</span></div>
    </div></div>
    <div class="card cp"><h2>Travas e conexões</h2><div class="form" style="margin-top:12px">
      <label class="fld">Espera antes de responder (segundos)<input type="number" name="espera_s" min="0" max="120" value="${esc(ia.espera_s ?? 12)}"></label>
      <label class="fld">Máximo de mensagens por hora<input type="number" value="${esc(l.por_hora ?? 60)}" disabled><small>Trava contra bloqueio do WhatsApp, definida na implantação.</small></label>
      <div class="lista">${con('Extensão no WhatsApp Web', ligadoPc ? 'Computador ligado' : 'Computador desligado ou sem a extensão aberta', ligadoPc)}${con('Instagram', rd.instagram_usuario ? '@' + rd.instagram_usuario : 'Não conectado', !!rd.instagram_account_id)}${con('Claude', cl?.visto_em ? 'Assinatura conectada' : 'Não conectado', !!cl?.visto_em)}</div>
      <div><button class="btn pri">Salvar</button></div></div></div>
  </div></form>
  <div style="margin-top:16px">${cartaoHorario(disp)}</div>`;
};
TELAS.base = async () => {
  const [ins, apr, cv] = await Promise.all([
    q(sb.from('instrucoes').select('*').eq('negocio_id', N()).eq('ativo', true).order('ordem').order('id')),
    q(sb.from('aprendizado').select('*').eq('negocio_id', N()).eq('ativo', true).order('quando', { ascending: false }).limit(200)),
    cvLer()
  ]);
  S.cache.cv = cv;
  const ed = S.cache.baseEd;
  return `<div id="cv"></div><div class="card cp"><h2>Ensine a atendente</h2><p class="mute small" style="margin:4px 0 0">Escreva do jeito que você explicaria pra uma pessoa nova da equipe.</p>
    <div class="envio"><input id="ens" placeholder="Ex.: A avaliação é grátis e dura 30 minutos." autocomplete="off"><button class="btn pri" data-ens aria-label="Ensinar">${ic('send')}</button></div>
    <div style="margin-top:12px">${cvBotao(cv)}</div></div>
  <div class="card"><div class="ch"><h2>O que a atendente sabe</h2><span class="mute small">${ins.length}</span></div><div class="lista">
    ${ins.map(i => ed === i.id ? `<div class="cp"><textarea id="ed_${i.id}">${esc(i.texto)}</textarea><div class="row" style="margin-top:8px"><button class="btn pri sm" data-insalva="${i.id}">Salvar</button><button class="btn sm" data-ined="">Cancelar</button></div></div>`
      : `<div class="li"><div class="grow">${esc(i.texto)}</div><button class="btn sm" data-ined="${i.id}" aria-label="Editar">${ic('pen')}</button><button class="btn sm perigo" data-indel="${i.id}" aria-label="Excluir">${ic('x')}</button></div>`).join('') || '<div class="vazio">Nada cadastrado ainda. Comece pelos serviços, preços, horário e endereço.</div>'}</div></div>
  <div class="card"><div class="ch"><h2>O que a atendente aprendeu com você</h2><span class="mute small">${apr.length}</span></div><div class="lista">
    ${apr.map(a => `<div class="li"><div class="grow">${a.pergunta ? `<div class="mute small">${esc(a.pergunta)}</div>` : ''}${esc(a.texto)}<div class="mute small">${esc(quando(a.quando))}</div></div><button class="btn sm" data-aprdel="${a.id}">Desfazer</button></div>`).join('') || '<div class="vazio">Quando você responder uma pergunta da atendente, ela aprende e aparece aqui.</div>'}</div></div>`;
};

/* Posts */
TELAS.posts = async (sub) => {
  const perfil = sub[0] === 'perfil';
  const nAprovar = (await q(sb.from('posts').select('id', { count: 'exact', head: false }).eq('negocio_id', N()).eq('status', 'aprovar'))).length;
  const tabs = `<div class="tabsx"><a href="#/n/${N()}/posts" class="${perfil ? '' : 'on'}">Posts para aprovar${nAprovar ? ` <span class="pp-cont">${nAprovar}</span>` : ''}</a><a href="#/n/${N()}/posts/perfil" class="${perfil ? 'on' : ''}">${ic('ig')}Posts do perfil</a></div>`;
  return tabs + (perfil ? await ppTela() : (await ciCaixa('designer')) + `<div id="posts-lista">${await postsIA()}</div>`);
};
async function postsIA() {
  const ps = await q(sb.from('posts').select('*').eq('negocio_id', N()).neq('status', 'recusado').order('dia', { ascending: false }).limit(60));
  if ((S.neg.redes || {}).instagram_account_id) noFundo('posts', () => zernio('posts_situacao'));
  const grupos = [['criando', 'Pedidos pro Claude (ele faz e manda pra aprovar)'], ['aprovar', 'Esperando você aprovar'], ['ajustando', 'Pedido de ajuste (o Claude refaz)'], ['agendado', 'Agendados'], ['publicado', 'Publicados'], ['erro', 'Com erro']];
  const amanha = new Date(Date.now() + 864e5); const am = new Date(amanha.getTime() - amanha.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const r = S.neg.redes || {}, usu = r.instagram_usuario || (S.neg.slug || 'seuperfil'), letra = (usu[0] || 'S').toUpperCase();
  const card = p => { const midias = (Array.isArray(p.midias) ? p.midias : []).map(m => typeof m === 'string' ? m : m?.url).filter(Boolean); const espera = p.status === 'aprovar' || p.status === 'agendado';
    const leg = String(p.legenda || ''), curta = leg.length > 110 ? leg.slice(0, 110).replace(/\s+\S*$/, '') + '...' : '';
    const midia = u => /\.(mp4|mov|webm)(\?|$)/i.test(u) ? `<video src="${esc(u)}" muted loop playsinline autoplay></video>` : `<img src="${esc(u)}" alt="" loading="lazy">`;
    const st = p.tipo === 'stories';
    return `<div class="card post igp ${st ? 'st' : ''}">
      <div class="igp-top">${awAv(r.instagram_foto || '', letra)}<div class="grow"><b>${esc(usu)}</b><small>${st ? 'Stories' : p.tipo === 'carrossel' ? 'Carrossel' : 'Post'} · ${esc(dataBR(p.dia + 'T12:00'))} ${esc(String(p.hora).slice(0, 5))}</small></div></div>
      <div class="igp-m">${st && midias.length ? `<div class="igp-bars">${midias.map(() => '<i></i>').join('')}</div>` : ''}<div class="igp-trilho" data-igp data-civgrupo>${midias.length ? midias.map(u => `<div class="igp-sl" data-civer role="button" tabindex="0">${midia(u)}</div>`).join('') : '<div class="igp-sl igp-vazio">Sem imagem</div>'}</div>
        ${midias.length > 1 ? `<span class="igp-cont">1/${midias.length}</span>` : ''}</div>
      ${!st ? `<div class="igp-acoes"><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-9.3-8.6C1 9 3 5 6.6 5c2 0 3.5 1.2 4.4 2.6C11.9 6.2 13.4 5 15.4 5 19 5 21 9 19.3 12.4 17 16.6 12 21 12 21z"/></svg><svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z"/></svg><svg viewBox="0 0 24 24"><path d="M22 3 2 10.5l7.5 3L13 21z"/></svg>${midias.length > 1 ? `<span class="igp-dots">${midias.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}</span>` : '<span class="grow"></span>'}<svg viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></svg></div>
      <div class="igp-leg small post-leg"><b>${esc(usu)}</b> ${curta ? `<span class="lc">${esc(curta)}</span><span class="lt" hidden>${esc(leg)}</span> <button type="button" class="lnk mute" data-lermais>mais</button>` : esc(leg)}</div>` : ''}
      <div class="cp">${p.titulo ? `<div class="mute small">Ideia: ${esc(p.titulo)}</div>` : ''}${p.ajuste ? `<div class="aviso">Ajuste pedido: ${esc(p.ajuste)}</div>` : ''}${p.erro ? `<div class="aviso r">${esc(p.erro)}</div>` : ''}
      ${espera ? `<div class="g2"><input type="date" id="pd_${p.id}" value="${esc(p.status === 'agendado' ? p.dia : (p.dia >= hojeISO() ? p.dia : am))}"><input type="time" id="ph_${p.id}" value="${esc(String(p.hora).slice(0, 5))}"></div>
      <div class="row"><label class="chk small"><input type="checkbox" id="pi_${p.id}" ${p.redes?.instagram !== false ? 'checked' : ''}> Instagram</label>${(S.neg.redes || {}).tiktok_account_id ? `<label class="chk small"><input type="checkbox" id="pt_${p.id}" ${p.redes?.tiktok ? 'checked' : ''}> TikTok</label>` : `<label class="chk small off" title="Conecte o TikTok no Zernio pra postar lá também"><input type="checkbox" id="pt_${p.id}" disabled> TikTok (não conectado)</label>`}</div>
      <button class="btn pri" data-paprova="${p.id}">${p.status === 'agendado' ? 'Mudar dia e hora' : 'Aprovar e agendar'}</button>
      <div class="envio" style="margin-top:0"><input id="pa_${p.id}" placeholder="O que mudar?"><button class="btn" data-pajuste="${p.id}">Pedir ajuste</button></div>` : ''}${['criando', 'aprovar', 'ajustando', 'erro'].includes(p.status) && !p.zernio_post_id ? `<button class="btn" data-preprova="${p.id}">Reprovar</button>` : ''}</div></div>`; };
  const corpo = grupos.map(([k, t]) => { const l = ps.filter(p => p.status === k); return l.length ? `<h2>${t} <span class="mute small">${l.length}</span></h2><div class="posts">${l.map(card).join('')}</div>` : ''; }).join('');
  return corpo || '<div class="card"><div class="vazio">Nenhum post ainda. Quando o Claude do cliente estiver conectado, os posts do dia aparecem aqui pra aprovar.</div></div>';
}
/* ───────── Posts do perfil: números de cada post, o melhor do período e a recomendação do Claude (dono, 16/12/2026) ───────── */
const PP_PER = [['7', '7 dias'], ['30', '30 dias'], ['90', '90 dias'], ['mes', 'Este mês'], ['mesant', 'Mês passado'], ['ano', '12 meses']];
const PP_ORD = [['pontos', 'Melhores primeiro'], ['views', 'Mais vistos'], ['curtidas', 'Mais curtidos'], ['comentarios', 'Mais comentados'], ['salvos', 'Mais salvos'], ['compart', 'Mais enviados'], ['seguiram', 'Mais trouxeram seguidor'], ['quando', 'Mais recentes']];
const PP_TIPO = { reels: 'Reels', carrossel: 'Carrossel', foto: 'Foto', video: 'Vídeo' };
const ppISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function ppPeriodo(k, de, ate) {
  const h = new Date();
  if (k === 'mes') return { de: ppISO(new Date(h.getFullYear(), h.getMonth(), 1)), ate: ppISO(h) };
  if (k === 'mesant') return { de: ppISO(new Date(h.getFullYear(), h.getMonth() - 1, 1)), ate: ppISO(new Date(h.getFullYear(), h.getMonth(), 0)) };
  if (k === 'ano') return { de: ppISO(new Date(h.getTime() - 364 * 864e5)), ate: ppISO(h) };
  if (k === 'outro') return { de, ate };
  return { de: ppISO(new Date(h.getTime() - (+k - 1) * 864e5)), ate: ppISO(h) };
}
// Nota do post: o que mais mostra interesse vale mais (salvar e mandar pra alguém pesam mais que curtir)
const ppPontos = n => !n ? -1 : (n.curtidas || 0) + 2 * (n.comentarios || 0) + 3 * (n.salvos || 0) + 3 * (n.compart || 0) + 5 * (n.seguiram || 0) + (n.views || 0) / 100;
const ppVal = (p, k) => k === 'pontos' ? ppPontos(p.n) : k === 'quando' ? Date.parse(p.quando) : (p.n?.[k] ?? -1);
function ppEstado() { return S.cache.pp = S.cache.pp || { per: '30', ord: 'pontos', de: '', ate: '', dados: null, neg: null }; }
async function ppCarregar(forcar) {
  const st = ppEstado(), { de, ate } = ppPeriodo(st.per, st.de, st.ate);
  if (!forcar && st.dados && st.neg === N() && st.dados.de === de && st.dados.ate === ate) return st.dados;
  // O que já foi lido nos últimos 20 min vem do banco, sem chamar o Zernio
  if (!forcar) {
    const g = (await q(sb.from('metricas_extras').select('dados,lido_em').eq('negocio_id', N()).eq('chave', 'posts_perfil')))[0];
    if (g && g.dados?.de === de && g.dados?.ate === ate && Date.now() - Date.parse(g.lido_em) < 20 * 60e3) { st.dados = { ...g.dados, lido_em: g.lido_em }; st.neg = N(); return st.dados; }
  }
  st.dados = await zernio('posts_perfil', { de, ate, forcar: !!forcar }); st.neg = N(); return st.dados;
}
const ppThumb = (p, cls = '') => p.thumb ? `<img class="${cls}" src="${esc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="${cls} pp-semfoto">${ic('ig')}</span>`;
const ppDataC = iso => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
function ppVezes(v, m) { if (v == null || !m) return ''; const x = v / m; return x >= 1.15 ? `<em class="pp-up">${x >= 10 ? Math.round(x) : x.toFixed(1).replace('.', ',')}x a média</em>` : x <= 0.85 ? `<em class="pp-down">abaixo da média</em>` : '<em>na média</em>'; }
async function ppTela() {
  const st = ppEstado();
  if (!(S.neg.redes || {}).instagram_account_id) return `<div class="card"><div class="vazio">Conecte o Instagram em Ajustes pra ver os posts do perfil e os números de cada um.</div></div>`;
  const { de, ate } = ppPeriodo(st.per, st.de, st.ate);
  const barra = `<div class="pp-barra"><div class="pp-pers">${PP_PER.map(([k, t]) => `<button class="pp-per ${st.per === k ? 'on' : ''}" data-pp-per="${k}">${t}</button>`).join('')}<button class="pp-per ${st.per === 'outro' ? 'on' : ''}" data-pp-per="outro">Escolher datas</button></div>
    ${st.per === 'outro' ? `<div class="pp-datas"><input type="date" id="pp-de" value="${esc(de || '')}"><span class="mute small">até</span><input type="date" id="pp-ate" value="${esc(ate || hojeISO())}"><button class="btn" data-pp-aplica>Ver</button></div>` : ''}</div>`;
  if (st.per === 'outro' && !(de && ate)) return barra + '<div class="card"><div class="vazio">Escolha as duas datas e clique em Ver.</div></div>';
  let D;
  try { D = await ppCarregar(false); } catch (e) { return barra + `<div class="aviso r">${esc(msgErro(e))}</div>`; }
  const itens = D.itens || [], com = itens.filter(p => p.n);
  const quando = `<div class="mute small pp-lido">Período: ${esc(dataBR(D.de + 'T12:00'))} a ${esc(dataBR(D.ate + 'T12:00'))}${D.lido_em ? ' · lido às ' + new Date(D.lido_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''} · <button type="button" class="lnk" data-pp-atual>Atualizar agora</button></div>`;
  if (!itens.length) return barra + quando + `<div class="card"><div class="vazio">Nenhum post publicado nesse período. Escolha um período maior.</div></div>`;
  const soma = k => com.reduce((a, p) => a + (p.n[k] || 0), 0), med = k => com.length ? soma(k) / com.length : 0;
  const media = { views: med('views'), curtidas: med('curtidas'), comentarios: med('comentarios'), salvos: med('salvos'), compart: med('compart'), seguiram: med('seguiram') };
  const sem = !com.length ? `<div class="aviso">${D.sem_numeros ? 'O plano do Zernio deste cliente não libera os números dos posts. As fotos aparecem, mas sem visualizações e curtidas.' : 'Os números dos posts ainda não chegaram. O Instagram demora até 1 dia pra mandar depois que a conta é conectada.'}</div>` : '';
  // Resumo do período
  const kpi = (v, t, sub = '') => `<div class="card kpi"><b>${fN(v)}</b><span>${t}</span>${sub ? `<small class="mute">${sub}</small>` : ''}</div>`;
  const resumo = `<div class="pp-kpis">${kpi(itens.length, 'posts no período')}${com.length ? kpi(soma('views'), 'visualizações', 'média de ' + fN(Math.round(media.views)) + ' por post') + kpi(soma('curtidas') + soma('comentarios'), 'curtidas e comentários') + kpi(soma('salvos'), 'salvaram', 'guardaram pra ver depois') + kpi(soma('compart'), 'mandaram pra alguém') + kpi(soma('seguiram'), 'seguiram pelo post') : ''}</div>`;
  if (!com.length) return barra + quando + resumo + sem + ppGrade(itens, st, media);
  const ord = [...com].sort((a, b) => ppPontos(b.n) - ppPontos(a.n)), melhor = ord[0];
  // Destaques: o post campeão em cada número
  const aberto = S.cache.ppDest;
  const dest = [['views', 'Mais visto', 'visualizações'], ['salvos', 'Mais salvo', 'salvaram'], ['compart', 'Mais enviado', 'mandaram pra alguém'], ['comentarios', 'Mais comentado', 'comentários'], ['seguiram', 'Mais trouxe seguidor', 'seguiram']]
    .map(([k, t, u]) => { const p = [...com].sort((a, b) => (b.n[k] || 0) - (a.n[k] || 0))[0]; if (!p || !p.n[k]) return '';
      const ab = aberto === k, n = p.n, met = (v, l) => v == null ? '' : `<div class="pp-m"><b>${fN(v)}</b><span>${l}</span></div>`;
      return `<div class="pp-rk ${ab ? 'on' : ''}"><button class="pp-rk-l" data-pp-dest="${k}" aria-expanded="${ab}">${ppThumb(p, 'pp-rk-img')}<span class="grow"><span class="mute small">${t}</span><b>${fN(n[k])} <small class="mute">${u}</small></b></span><span class="mute small">${ppDataC(p.quando)}</span><span class="pp-rk-seta">${ab ? '−' : '+'}</span></button>
        ${ab ? `<div class="pp-rk-c"><a class="pp-rk-ft ${p.tipo === 'reels' || p.tipo === 'video' ? 'vert' : ''}" href="${esc(p.url || '#')}" target="_blank" rel="noopener">${ppThumb(p)}</a><div class="grow">${p.legenda ? `<p class="pp-leg">${esc(p.legenda.slice(0, 160))}${p.legenda.length > 160 ? '...' : ''}</p>` : ''}
          <div class="pp-ms">${met(n.views, 'visualizações')}${met(n.alcance, 'contas alcançadas')}${met(n.curtidas, 'curtidas')}${met(n.comentarios, 'comentários')}${met(n.salvos, 'salvaram')}${met(n.compart, 'mandaram pra alguém')}${met(n.seguiram, 'seguiram')}${met(n.visitas, 'visitas ao perfil')}</div>
          ${p.url ? `<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">${ic('ig')}Ver no Instagram</a>` : ''}</div></div>` : ''}</div>`; }).join('');
  // Qual formato funciona melhor (média de visualizações por formato)
  const fm = {}; com.forEach(p => { const f = fm[p.tipo] = fm[p.tipo] || { n: 0, v: 0, i: 0 }; f.n++; f.v += p.n.views || 0; f.i += ppPontos(p.n); });
  const fl = Object.entries(fm).map(([k, f]) => ({ k, n: f.n, v: f.v / f.n, i: f.i / f.n })).sort((a, b) => b.v - a.v), fmx = Math.max(...fl.map(f => f.v), 1);
  const formatos = fl.length > 1 ? `<div class="card pp-fmt"><div class="ch"><b>Qual formato rende mais</b><span class="mute small">média de visualizações por post</span></div><div class="pp-fmt-l">${fl.map((f, i) => `<div class="pp-fmt-i"><span>${PP_TIPO[f.k] || f.k} <small class="mute">${f.n} post${f.n > 1 ? 's' : ''}</small></span><div class="pp-bar"><i style="width:${Math.max(4, f.v / fmx * 100)}%" class="${i ? '' : 'top'}"></i></div><b>${fN(Math.round(f.v))}</b></div>`).join('')}</div></div>` : '';
  // Melhor post + recomendação do Claude
  const m = melhor.n, lin = (v, t, k) => v == null ? '' : `<div class="pp-m"><b>${fN(v)}</b><span>${t}</span>${ppVezes(v, media[k])}</div>`;
  const rec = await ppRecomendacao(ord, media, D);
  const topo = `<div class="card pp-melhor"><a class="pp-melhor-img ${melhor.tipo === 'reels' || melhor.tipo === 'video' ? 'vert' : ''}" href="${esc(melhor.url || '#')}" target="_blank" rel="noopener">${ppThumb(melhor)}<span class="pp-badge">${PP_TIPO[melhor.tipo] || ''}</span></a>
    <div class="pp-melhor-txt"><span class="pp-tag">Melhor post do período</span><div class="mute small">${esc(dataBR(melhor.quando))}${melhor.url ? ` · <a href="${esc(melhor.url)}" target="_blank" rel="noopener">abrir no Instagram</a>` : ''}</div>
      ${melhor.legenda ? `<p class="pp-leg">${esc(melhor.legenda.slice(0, 180))}${melhor.legenda.length > 180 ? '...' : ''}</p>` : ''}
      <div class="pp-ms">${lin(m.views, 'visualizações', 'views')}${lin(m.curtidas, 'curtidas', 'curtidas')}${lin(m.comentarios, 'comentários', 'comentarios')}${lin(m.salvos, 'salvaram', 'salvos')}${lin(m.compart, 'mandaram pra alguém', 'compart')}${lin(m.seguiram, 'seguiram', 'seguiram')}</div>
      </div></div>`;
  return barra + quando + resumo + rec + topo + (dest ? `<div class="card pp-rank"><div class="ch"><h2>Campeões do período</h2><span class="mute small">toque pra ver os números</span></div>${dest}</div>` : '') + formatos + ppGrade(itens, st, media);
}
function ppGrade(itens, st, media) {
  const k = st.ord, ord = [...itens].sort((a, b) => ppVal(b, k) - ppVal(a, k));
  const mk = k === 'pontos' || k === 'quando' ? 'views' : k, mx = Math.max(...itens.map(p => p.n?.[mk] || 0), 1);
  const nome = { views: 'visualizações', curtidas: 'curtidas', comentarios: 'comentários', salvos: 'salvaram', compart: 'mandaram', seguiram: 'seguiram' }[mk];
  const top3 = new Set([...itens].filter(p => p.n).sort((a, b) => ppPontos(b.n) - ppPontos(a.n)).slice(0, 3).map(p => p.id));
  const mini = (v, t) => `<span title="${t}"><b>${fN(v)}</b> ${t}</span>`;
  return `<div class="row pp-lista-top"><h2>Todos os posts <span class="mute small">${itens.length}</span></h2><label class="pp-ord">Ordenar<select id="pp-ord">${PP_ORD.map(([v, t]) => `<option value="${v}" ${k === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
  <div class="pp-grade">${ord.map(p => `<a class="card pp-card ${p.tipo === 'reels' || p.tipo === 'video' ? 'vert' : ''}" href="${esc(p.url || '#')}" target="_blank" rel="noopener">
    <div class="pp-ft">${ppThumb(p)}<span class="pp-badge">${PP_TIPO[p.tipo] || ''}</span>${top3.has(p.id) ? '<span class="pp-top">Top 3</span>' : ''}</div>
    <div class="pp-cc"><div class="pp-big"><b>${p.n ? fN(p.n[mk]) : '–'}</b><span>${nome}</span>${p.n ? ppVezes(p.n[mk], media[mk]) : ''}</div>
      <div class="pp-bar"><i style="width:${p.n ? Math.max(3, (p.n[mk] || 0) / mx * 100) : 0}%"></i></div>
      ${p.n ? `<div class="pp-minis">${mk !== 'views' ? mini(p.n.views, 'vis.') : ''}${mk !== 'curtidas' ? mini(p.n.curtidas, 'curt.') : ''}${mk !== 'comentarios' ? mini(p.n.comentarios, 'coment.') : ''}${mk !== 'salvos' ? mini(p.n.salvos, 'salv.') : ''}${mk !== 'compart' ? mini(p.n.compart, 'env.') : ''}</div>` : '<div class="mute small">sem números ainda</div>'}
      <div class="mute small">${ppDataC(p.quando)}</div></div></a>`).join('')}</div>`;
}
// Recomendação geral dos posts do período: o Claude do computador do atendimento (extensão) analisa todos juntos.
let ppCanal = null, ppTempo = null;
const PP_CAB = `<div class="pp-rec-t">${ic('raio')}Recomendação do Claude<span class="mute small" style="font-weight:400">análise de todos os posts do período</span></div>`;
async function ppRecomendacao(ord, media, D) {
  const ultimos = await q(sb.from('pedidos_ia').select('id,status,resultado,erro,criado_em,contexto').eq('negocio_id', N()).eq('tipo', 'analise_posts').order('id', { ascending: false }).limit(15));
  const r = ultimos.find(x => x.contexto?.v === 2 && x.contexto?.de === D.de && x.contexto?.ate === D.ate);
  const pedir = t => `<button class="btn" data-pp-rec>${t}</button>`;
  const caixa = corpo => `<div class="card pp-rec">${PP_CAB}${corpo}</div>`;
  if (r?.status === 'pronto' && r.resultado?.v === 2) { const z = r.resultado, li = l => (l || []).map(x => `<li>${esc(x)}</li>`).join('');
    return caixa(`<p>${esc(z.resumo)}</p><div class="pp-rec-g">${z.funciona?.length ? `<div><b class="pp-ok">O que está dando certo</b><ul>${li(z.funciona)}</ul></div>` : ''}${z.melhorar?.length ? `<div><b class="pp-no">O que não está funcionando</b><ul>${li(z.melhorar)}</ul></div>` : ''}</div>
      ${z.fazer?.length ? `<b>O que fazer na próxima semana</b><ol>${li(z.fazer)}</ol>` : ''}
      ${z.ideias?.length ? `<b>Ideias de post</b><div class="pp-ideias">${z.ideias.map((x, k) => `<div class="pp-prox"><span class="mute small">${esc(x.tipo)}</span><span>${esc(x.ideia)}</span><button class="btn pri sm" data-pp-cria="${r.id}:${k}">Pedir esse post pro Claude</button></div>`).join('')}</div>` : ''}
      <div class="row" style="margin-top:10px">${pedir('Fazer outra análise')}<span class="mute small">feita ${esc(quando(r.criado_em))}</span></div>`); }
  if (r?.status === 'pronto') return caixa(`<p class="mute small">A extensão do computador do atendimento está numa versão antiga e não sabe fazer essa análise. Atualize pela caixinha da extensão (versão 1.0.23 ou mais nova) e clique abaixo.</p><div class="row">${pedir('Pedir a análise de novo')}</div>`);
  const andando = r && ['novo', 'fazendo'].includes(r.status) && Date.now() - Date.parse(r.criado_em) < 3 * 60e3;
  if (andando) { ppEscuta(r.id); return caixa('<p class="mute">O Claude do computador do atendimento está analisando os posts...</p>'); }
  if (!r && ord.length) { const id = await ppPedir(ord, media, D).catch(() => null); if (id) { ppEscuta(id); return caixa('<p class="mute">O Claude do computador do atendimento está analisando os posts...</p>'); } }
  const motivo = r?.status === 'erro' ? 'Deu erro: ' + esc(r.erro || 'sem motivo') : 'O Claude não respondeu. Ele roda no computador do atendimento: deixe o WhatsApp aberto com a extensão ligada.';
  return caixa(`<p class="mute small">${motivo}</p><div class="row">${pedir('Pedir a análise de novo')}</div>`);
}
async function ppPedir(ord, media, D) {
  const enx = p => ({ tipo: p.tipo, quando: p.quando, legenda: (p.legenda || '').slice(0, 220), ...p.n });
  const ped = await q(sb.from('pedidos_ia').insert({ negocio_id: N(), tipo: 'analise_posts', texto: 'Analise os posts do período e diga o que fazer.',
    contexto: { v: 2, de: D.de, ate: D.ate, total: (D.itens || []).length, media, posts: ord.slice(0, 40).map(enx) } }).select('id').single());
  return ped.id;
}
function ppEscuta(id) {
  if (ppCanal) { try { sb.removeChannel(ppCanal); } catch { /* já fechado */ } }
  clearTimeout(ppTempo);
  ppCanal = sb.channel('analise-' + id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pedidos_ia', filter: 'id=eq.' + id }, x => { if (['pronto', 'erro'].includes(x.new.status) && /\/posts\/perfil/.test(location.hash)) render(); }).subscribe();
  ppTempo = setTimeout(() => { if (/\/posts\/perfil/.test(location.hash)) render(); }, 185e3);
}
// Carrossel e stories passam com o dedo (igual Instagram): contador, bolinhas e barrinhas acompanham
function igpLigar() {
  document.querySelectorAll('[data-igp]').forEach(t => { const n = t.children.length; if (n < 2) return; const post = t.closest('.igp');
    const marca = () => { const k = Math.round(t.scrollLeft / Math.max(t.clientWidth, 1));
      const c = post.querySelector('.igp-cont'); if (c) c.textContent = (k + 1) + '/' + n;
      post.querySelectorAll('.igp-dots i').forEach((d, x) => d.classList.toggle('on', x === k));
      post.querySelectorAll('.igp-bars i').forEach((d, x) => d.classList.toggle('on', x <= k)); };
    t.onscroll = () => { clearTimeout(t._m); t._m = setTimeout(marca, 60); }; marca(); });
}
function ppLigar() {
  igpLigar();
  const st = ppEstado(), o = $('#pp-ord');
  if (o) o.onchange = () => { st.ord = o.value; render(); };
}
async function ppClique(b, d) {
  const st = ppEstado();
  if (d.ppPer !== undefined) { st.per = d.ppPer; if (d.ppPer === 'outro' && !st.de) { const p = ppPeriodo('30'); st.de = p.de; st.ate = p.ate; } return render(); }
  if (d.ppAplica !== undefined) { const de = $('#pp-de').value, ate = $('#pp-ate').value; if (!de || !ate || de > ate) return aviso('Escolha a data de início antes da data do fim.', true); st.de = de; st.ate = ate; return render(); }
  if (d.ppAtual !== undefined) { b.disabled = true; b.textContent = 'Lendo...'; await ppCarregar(true); aviso('Números atualizados.'); return render(); }
  if (d.ppRec !== undefined) { const D = st.dados, com = (D?.itens || []).filter(p => p.n); if (!com.length) return aviso('Ainda não tem números dos posts pra analisar.', true);
    const ord = [...com].sort((a, b) => ppPontos(b.n) - ppPontos(a.n)), med = k => com.reduce((a, p) => a + (p.n[k] || 0), 0) / com.length;
    b.disabled = true; const id = await ppPedir(ord, { views: med('views'), curtidas: med('curtidas'), comentarios: med('comentarios'), salvos: med('salvos'), compart: med('compart'), seguiram: med('seguiram') }, D);
    ppEscuta(id); aviso('Pedido feito. O Claude do computador do atendimento analisa em instantes.'); return render(); }
  if (d.ppCria) { const [pid, k] = d.ppCria.split(':').map(Number); const r = (await q(sb.from('pedidos_ia').select('resultado').eq('id', pid)))[0]; const pp = r?.resultado?.ideias?.[k]; if (!pp?.ideia) return;
    b.disabled = true; await rpc('post_pedir_ideia', { _negocio: N(), _ideia: pp.ideia, _tipo: ['arte', 'carrossel', 'stories'].includes(pp.tipo) ? pp.tipo : 'arte' });
    b.textContent = 'Pedido feito'; aviso('O Claude faz esse post e manda pra você aprovar na aba "Posts para aprovar".'); return; }
}


/* Instagram: números, atendimento, automações e concorrentes */
const fN = v => v == null ? '–' : Number(v).toLocaleString('pt-BR');
function horaLocal(dia, horaUTC, fuso) { const base = new Date(Date.UTC(2026, 0, 5 + dia, horaUTC)); return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: fuso || 'America/Sao_Paulo' }).format(base); }
function linhaSeg(vals) { const v = vals.filter(x => x != null); if (v.length < 2) return ''; const mn = Math.min(...v), mx = Math.max(...v), w = 300, h = 60, dx = w / (v.length - 1);
  const pts = v.map((x, i) => `${(i * dx).toFixed(1)},${(h - 4 - ((x - mn) / ((mx - mn) || 1)) * (h - 8)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:60px;display:block" aria-label="Seguidores nos últimos dias"><polyline points="${pts}" fill="none" stroke="var(--marca)" stroke-width="2"/></svg>`; }
/* ───────── Direct automático: criar por etapas, com prévia do jeito que fica no Instagram (dono, 16/12/2026) ───────── */
const AW_PASSOS = [['gatilho', 'Quando dispara'], ['palavras', 'Palavra que a pessoa escreve'], ['dm', 'Direct que ela recebe'], ['publica', 'Resposta no comentário'], ['seguidores', 'Só pra quem segue?'], ['revisao', 'Revisar e ligar']];
const AW_SUGESTOES = ['EU QUERO', 'QUERO', 'LINK', 'INFO', 'PREÇO', 'AGENDA'];
let AW = null; // { passo, d (linha), posts, carregandoPosts }
function awNovo(a) {
  const r = S.neg.redes || {}, m = S.neg.marca || {};
  return { passo: 0, modo: a ? 'mao' : null, pedido: '', posts: null, d: a ? { ...a, palavras: [...(a.palavras || [])], respostas_publicas: [...(a.respostas_publicas || [])] } : {
    nome: '', gatilho: 'comment', palavras: [], post_plataforma: null, post_thumb: null,
    mensagem_dm: `Oi {{first_name}}! Que bom que você se interessou. Toque no botão abaixo pra ver tudo e falar com a gente.`,
    botao_texto: 'Quero saber mais', botao_link: paginaURL(), respostas_publicas: ['Te mandei no Direct!', 'Corre no Direct que te mandei!', 'Olha seu Direct!'],
    so_seguidores: true, ligada: true }, perfil: { usuario: r.instagram_usuario || 'seuperfil', foto: r.instagram_foto || '', nome: S.neg.nome || m.nome || '' } };
}
const awNome = t => String(t || '').replace(/\{\{\s*(first_name|name)\s*\}\}/g, 'Maria').replace(/\{\{\s*username\s*\}\}/g, 'maria.silva');
const awAv = (foto, letra, cls = '') => foto ? `<img class="aw-av ${cls}" src="${esc(foto)}" alt="" referrerpolicy="no-referrer">` : `<span class="aw-av ${cls}">${esc(letra)}</span>`;
function awCelularDM(d, p, comPortao) {
  const msgs = [];
  if (comPortao) {
    msgs.push(`<div class="aw-b eles">Esse presente é pra quem segue a gente. Segue o perfil e toca no botão.<div class="aw-btns"><span>Ver perfil</span><span>Já sigo</span></div></div>`);
    msgs.push(`<div class="aw-b eu">Já sigo</div>`);
  }
  msgs.push(`<div class="aw-b eles">${esc(awNome(d.mensagem_dm) || 'Sua mensagem aparece aqui')}${d.botao_texto && d.botao_link ? `<div class="aw-btns"><span>${esc(d.botao_texto)}</span></div>` : ''}</div>`);
  return `<div class="aw-cel"><div class="aw-cel-top">${awAv(p.foto, (p.usuario[0] || 'S').toUpperCase())}<div><b>${esc(p.usuario)}</b><small>Direct</small></div></div>
    <div class="aw-cel-msgs">${d.gatilho === 'story_reply' ? `<div class="aw-b eu aw-story"><small>Respondeu ao seu story</small>${esc((d.palavras[0] || 'eu quero').toLowerCase())}</div>` : ''}${msgs.join('')}</div>
    <div class="aw-cel-campo">Mensagem...</div></div>`;
}
function awComentario(d, p) {
  const pal = (d.palavras[0] || 'eu quero').toLowerCase();
  const resp = d.respostas_publicas[0] || '';
  return `<div class="aw-post">${d.post_thumb ? `<img class="aw-post-img" src="${esc(d.post_thumb)}" alt="" referrerpolicy="no-referrer">` : `<div class="aw-post-img aw-post-vazio">${ic('ig')}<span>${d.post_plataforma ? 'O post escolhido' : 'Qualquer post seu'}</span></div>`}
    <div class="aw-coms"><div class="aw-com">${awAv('', 'M')}<div><b>maria.silva</b> ${esc(pal)}<small>agora · Responder</small></div></div>
    ${resp ? `<div class="aw-com aw-resp">${awAv(p.foto, (p.usuario[0] || 'S').toUpperCase())}<div><b>${esc(p.usuario)}</b> <span class="aw-arroba">@maria.silva</span> ${esc(awNome(resp))}<small>agora · Responder</small></div></div>` : ''}</div></div>`;
}
function awPrevia(d, p, passo) {
  const k = AW_PASSOS[passo][0];
  if (k === 'gatilho' || k === 'palavras' || k === 'publica') return d.gatilho === 'story_reply' ? awCelularDM(d, p, false) : awComentario(d, p);
  if (k === 'dm') return awCelularDM(d, p, false);
  if (k === 'seguidores') return awCelularDM(d, p, d.so_seguidores);
  return `<div class="aw-lado">${d.gatilho === 'story_reply' ? '' : awComentario(d, p)}${awCelularDM(d, p, d.so_seguidores)}</div>`;
}
function awFluxo(d, p) {
  const quem = d.gatilho === 'story_reply' ? 'Responde seu story' : 'Comenta no post';
  return `<div class="aw-fluxo">
    <div class="aw-etapa"><span class="aw-n">1</span><b>${quem}</b><small>com ${d.palavras.map(x => '"' + esc(x.toLowerCase()) + '"').join(' ou ') || 'a palavra'}</small></div>
    ${d.gatilho !== 'story_reply' && d.respostas_publicas.length ? `<div class="aw-seta"></div><div class="aw-etapa"><span class="aw-n">2</span><b>Você responde no post</b><small>${esc(awNome(d.respostas_publicas[0]))}</small></div>` : ''}
    ${d.so_seguidores ? `<div class="aw-seta"></div><div class="aw-etapa"><span class="aw-n">${d.gatilho !== 'story_reply' && d.respostas_publicas.length ? 3 : 2}</span><b>Confere se segue</b><small>Quem não segue recebe o pedido pra seguir</small></div>` : ''}
    <div class="aw-seta"></div><div class="aw-etapa aw-fim"><span class="aw-n">${ic('send')}</span><b>Recebe o Direct</b><small>${d.botao_texto && d.botao_link ? 'com o botão "' + esc(d.botao_texto) + '"' : 'sem botão'}</small></div></div>`;
}
function awCampos(d, passo) {
  const k = AW_PASSOS[passo][0];
  if (k === 'gatilho') return `<h3>O que a pessoa faz pra receber o Direct?</h3>
    <div class="aw-opcoes"><button type="button" class="aw-op ${d.gatilho !== 'story_reply' ? 'on' : ''}" data-aw-gat="comment"><b>Comenta num post</b><small>Ex.: comenta "eu quero" no Reels e recebe o link no Direct</small></button>
    <button type="button" class="aw-op ${d.gatilho === 'story_reply' ? 'on' : ''}" data-aw-gat="story_reply"><b>Responde um story</b><small>Ex.: responde "quero" no story e recebe o Direct</small></button></div>
    ${d.gatilho !== 'story_reply' ? `<h3 style="margin-top:18px">Em qual post?</h3>
    <div class="aw-opcoes"><button type="button" class="aw-op ${!d.post_plataforma ? 'on' : ''}" data-aw-post=""><b>Qualquer post</b><small>Vale pra todos os posts e Reels</small></button></div>
    <div class="aw-grade">${AW.posts == null ? '<div class="mute small">Carregando seus posts...</div>' : AW.posts.length ? AW.posts.map(x => `<button type="button" class="aw-thumb ${d.post_plataforma === x.id ? 'on' : ''}" data-aw-post="${esc(x.id)}" data-aw-thumb="${esc(x.thumb || '')}" title="${esc(x.legenda)}">${x.thumb ? `<img src="${esc(x.thumb)}" alt="" referrerpolicy="no-referrer">` : '<span></span>'}<small>${esc(x.quando)}</small></button>`).join('') : '<div class="mute small">Não achei posts recentes. Use "Qualquer post".</div>'}</div>` : ''}`;
  if (k === 'palavras') return `<h3>Qual palavra a pessoa escreve?</h3><p class="mute small">Pode ter mais de uma. Vale escrita de qualquer jeito (maiúscula, minúscula, com erro pequeno).</p>
    <div class="aw-chipsel">${d.palavras.map((p, i) => `<span class="aw-chipp">${esc(p)}<button type="button" data-aw-paldel="${i}" aria-label="Tirar">×</button></span>`).join('')}<input id="aw-pal" placeholder="${d.palavras.length ? 'Outra palavra + Enter' : 'Digite e aperte Enter'}" maxlength="40"></div>
    <div class="chips" style="margin-top:10px">${AW_SUGESTOES.filter(s => !d.palavras.includes(s)).map(s => `<button type="button" class="chip" data-aw-sug="${esc(s)}">+ ${esc(s)}</button>`).join('')}</div>`;
  if (k === 'dm') return `<h3>O que chega no Direct da pessoa?</h3>
    <label class="fld">Mensagem<textarea id="aw-dm" maxlength="640" rows="5">${esc(d.mensagem_dm || '')}</textarea><small><button type="button" class="aw-link" data-aw-nome>Colocar o nome da pessoa</button> · aparece como "Maria" na prévia</small></label>
    <div class="g2"><label class="fld">Texto do botão<input id="aw-btxt" maxlength="20" value="${esc(d.botao_texto || '')}" placeholder="Quero saber mais"><small>Até 20 letras</small></label>
    <label class="fld">Pra onde o botão leva<input id="aw-blink" value="${esc(d.botao_link || '')}" placeholder="https://"><small>Página, WhatsApp, agenda...</small></label></div>`;
  if (k === 'publica') return d.gatilho === 'story_reply' ? `<h3>Story não tem resposta pública</h3><p class="mute">Quem responde story só recebe o Direct. Pode seguir pro próximo passo.</p>`
    : `<h3>O que aparece respondendo o comentário?</h3><p class="mute small">Todo mundo vê essa resposta no post. O sistema sorteia uma das frases pra não ficar repetido.</p>
    ${[0, 1, 2].map(i => `<label class="fld">Frase ${i + 1}${i ? ' (opcional)' : ''}<input data-aw-pub="${i}" maxlength="200" value="${esc(d.respostas_publicas[i] || '')}"></label>`).join('')}`;
  if (k === 'seguidores') return `<h3>Só pra quem segue o perfil?</h3>
    <div class="aw-opcoes"><button type="button" class="aw-op ${d.so_seguidores ? 'on' : ''}" data-aw-seg="1"><b>Sim, só seguidores</b><small>Quem não segue recebe o pedido pra seguir antes. Ajuda a ganhar seguidor.</small></button>
    <button type="button" class="aw-op ${!d.so_seguidores ? 'on' : ''}" data-aw-seg="0"><b>Não, qualquer pessoa</b><small>Todo mundo que escrever a palavra recebe na hora.</small></button></div>`;
  return `<h3>Confira como vai funcionar</h3>
    <label class="fld">Nome da automação (só pra você)<input id="aw-nome" maxlength="60" value="${esc(d.nome || '')}" placeholder="Ex.: Link da agenda"></label>
    <label class="chk"><input type="checkbox" id="aw-liga" ${d.ligada !== false ? 'checked' : ''}> Ligar no Instagram agora</label>
    ${AW.explicacao ? `<div class="aviso g small">O Claude montou: ${esc(AW.explicacao)} Confira a prévia e mude o que quiser clicando nos passos lá em cima.</div>` : ''}
    <div class="mute small" style="margin-top:4px">O caminho da pessoa:</div>${awFluxo(d, AW.perfil)}`;
}
function awErro(d, passo) {
  const k = AW_PASSOS[passo][0];
  if (k === 'palavras' && !d.palavras.length) return 'Coloque pelo menos uma palavra.';
  if (k === 'dm' && !String(d.mensagem_dm || '').trim()) return 'Escreva a mensagem do Direct.';
  if (k === 'dm' && d.botao_link && !/^https?:\/\//.test(d.botao_link)) return 'O link do botão tem que começar com https://';
  if (k === 'dm' && !!d.botao_texto !== !!d.botao_link) return 'Pro botão aparecer, preencha o texto e o link (ou deixe os dois vazios).';
  if (k === 'revisao' && !String(d.nome || '').trim()) return 'Dê um nome pra automação.';
  return '';
}
function awTelaInicio() {
  const pedindo = AW.modo === 'claude';
  const temVoz = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const corpo = !pedindo ? `<div class="aw-inicio"><h3>Como você quer criar?</h3>
      <div class="aw-opcoes aw-grandes"><button type="button" class="aw-op" data-aw-modo="claude"><span class="aw-ico">${ic('send')}</span><b>Pedir pro Claude</b><small>Você escreve ou fala o que quer e o Claude monta a automação. Você só confere e liga.</small></button>
      <button type="button" class="aw-op" data-aw-modo="mao"><span class="aw-ico">${ic('pen')}</span><b>Fazer eu mesmo</b><small>Passo a passo, vendo na hora como fica no Instagram.</small></button></div></div>`
    : AW.esperando ? `<div class="aw-inicio aw-espera"><div class="aw-gira"></div><h3>O Claude está montando sua automação</h3><p class="mute">Ele roda no computador do atendimento. Leva uns segundos.</p><div class="aw-pedido">"${esc(AW.pedido)}"</div></div>`
    : `<div class="aw-inicio"><h3>O que você quer que aconteça?</h3><p class="mute small">Exemplo: "Quem comentar EU QUERO no último Reels recebe no Direct o link da agenda. Só pra quem segue."</p>
      <div class="aw-fala"><textarea id="aw-ped" rows="4" maxlength="2000" placeholder="Escreva aqui ou toque no microfone e fale">${esc(AW.pedido)}</textarea>
      ${temVoz ? `<button type="button" class="aw-mic ${AW.ouvindo ? 'on' : ''}" data-aw-mic aria-label="${AW.ouvindo ? 'Parar de ouvir' : 'Falar'}" title="${AW.ouvindo ? 'Parar de ouvir' : 'Falar'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>` : ''}</div>
      ${AW.ouvindo ? '<div class="aw-ouvindo">Ouvindo... fale normalmente. Toque no microfone pra parar.</div>' : ''}
      ${AW.pcFora ? '<div class="aviso">O computador do atendimento parece desligado. O Claude roda nele: ligue o computador com o WhatsApp aberto, ou faça você mesmo.</div>' : ''}
      <div class="aw-msg" id="aw-msg"></div></div>`;
  return `<div class="aw-modal aw-modal-in" role="dialog" aria-modal="true" aria-label="Nova automação de Direct">
    <div class="aw-top"><div><b>Nova automação de Direct</b><small>${pedindo ? 'Pedir pro Claude' : 'Comentou ou respondeu o story, recebe o Direct'}</small></div><button type="button" class="btn sm" data-aw-fechar aria-label="Fechar">${ic('x')}</button></div>
    <div class="aw-corpo1">${corpo}</div>
    ${pedindo && !AW.esperando ? `<div class="aw-rodape"><button type="button" class="btn" data-aw-modo="">Voltar</button><span class="row"><button type="button" class="btn" data-aw-modo="mao">Fazer eu mesmo</button><button type="button" class="btn pri" data-aw-pedir>Pedir pro Claude</button></span></div>` : ''}</div>`;
}
function awDesenhar(foco) {
  const d = AW.d, p = AW.perfil, passo = AW.passo;
  let el = document.getElementById('aw'); if (!el) { el = document.createElement('div'); el.id = 'aw'; el.className = 'aw-fundo'; document.body.appendChild(el); ligarAW(el); }
  if (AW.modo !== 'mao') { el.innerHTML = awTelaInicio(); if (foco) el.querySelector(foco)?.focus(); return; }
  el.innerHTML = `<div class="aw-modal" role="dialog" aria-modal="true" aria-label="Nova automação de Direct">
    <div class="aw-top"><div><b>${d.id ? 'Editar' : 'Nova'} automação de Direct</b><small>Passo ${passo + 1} de ${AW_PASSOS.length} · ${AW_PASSOS[passo][1]}</small></div><button type="button" class="btn sm" data-aw-fechar aria-label="Fechar">${ic('x')}</button></div>
    <div class="aw-barra">${AW_PASSOS.map((x, i) => `<button type="button" class="${i === passo ? 'on' : i < passo ? 'ok' : ''}" data-aw-ir="${i}" ${i > passo ? 'disabled' : ''}><span>${i < passo ? ic('check') : i + 1}</span>${esc(x[1])}</button>`).join('')}</div>
    <div class="aw-corpo ${AW_PASSOS[passo][0] === 'revisao' ? 'aw-rev' : ''}"><div class="aw-campos">${awCampos(d, passo)}<div class="aw-msg" id="aw-msg"></div></div>
      <div class="aw-previa"><div class="aw-previa-t">Como fica no Instagram</div><div id="aw-pv">${awPrevia(d, p, passo)}</div></div></div>
    <div class="aw-rodape"><button type="button" class="btn" data-aw-volta ${passo || !d.id ? '' : 'disabled'}>Voltar</button>
      ${passo < AW_PASSOS.length - 1 ? `<button type="button" class="btn pri" data-aw-segue>Continuar</button>` : `<button type="button" class="btn pri" data-aw-salva>${d.ligada === false ? 'Salvar' : 'Salvar e ligar no Instagram'}</button>`}</div></div>`;
  el.querySelector('.aw-barra .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (foco) el.querySelector(foco)?.focus();
}
const awPv = () => { const pv = document.getElementById('aw-pv'); if (pv) pv.innerHTML = awPrevia(AW.d, AW.perfil, AW.passo); };
function awLer() { const d = AW.d, v = id => document.getElementById(id);
  if (v('aw-dm')) d.mensagem_dm = v('aw-dm').value; if (v('aw-btxt')) d.botao_texto = v('aw-btxt').value.trim(); if (v('aw-blink')) d.botao_link = v('aw-blink').value.trim();
  if (v('aw-nome')) d.nome = v('aw-nome').value; if (v('aw-liga')) d.ligada = v('aw-liga').checked;
  const pubs = document.querySelectorAll('[data-aw-pub]'); if (pubs.length) d.respostas_publicas = [...pubs].map(i => i.value.trim()).filter(Boolean); }
function awAddPal(t) { t = String(t || '').trim().replace(/,+$/, ''); if (!t) return; if (!AW.d.palavras.some(x => x.toLowerCase() === t.toLowerCase())) AW.d.palavras.push(t.slice(0, 40)); awDesenhar('#aw-pal'); }
async function awSalvar(b) {
  const d = AW.d;
  const linha = { negocio_id: N(), nome: d.nome.trim(), gatilho: d.gatilho, palavras: d.palavras, post_plataforma: d.gatilho === 'story_reply' ? null : d.post_plataforma || null,
    mensagem_dm: d.mensagem_dm.trim(), botao_texto: d.botao_texto || null, botao_link: d.botao_link || null, respostas_publicas: d.gatilho === 'story_reply' ? [] : d.respostas_publicas,
    so_seguidores: !!d.so_seguidores, ligada: d.ligada !== false, atualizado_em: new Date().toISOString() };
  b.disabled = true; b.textContent = 'Salvando...';
  try {
    const salvo = d.id ? await q(sb.from('automacoes').update(linha).eq('id', d.id).select().single()) : await q(sb.from('automacoes').insert(linha).select().single());
    AW.d.id = salvo.id;
    await zernio('automacao_salvar', { id: salvo.id });
    document.getElementById('aw')?.remove(); AW = null; aviso(linha.ligada ? 'Automação salva e ligada no Instagram.' : 'Automação salva (parada).'); render();
  } catch (e) { b.disabled = false; b.textContent = 'Tentar de novo'; const m = document.getElementById('aw-msg'); if (m) { m.className = 'aw-msg aviso r'; m.textContent = msgErro(e); } }
}
function ligarAW(el) {
  el.onclick = async ev => {
    if (ev.target === el) return awFecharPerguntar();
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.awFechar !== undefined) return awFecharPerguntar();
    if (d.awModo !== undefined) { awPararMic(); AW.pedido = document.getElementById('aw-ped')?.value ?? AW.pedido; AW.modo = d.awModo || null; AW.passo = 0; if (d.awModo === 'claude') void awConferirPc(); return awDesenhar(d.awModo === 'claude' ? '#aw-ped' : null); }
    if (d.awMic !== undefined) return awMic();
    if (d.awPedir !== undefined) return awPedir(b);
    if (d.awGat) { AW.d.gatilho = d.awGat; return awDesenhar(); }
    if (d.awPost !== undefined) { AW.d.post_plataforma = d.awPost || null; AW.d.post_thumb = d.awThumb || null; return awDesenhar(); }
    if (d.awSug) return awAddPal(d.awSug);
    if (d.awPaldel !== undefined) { AW.d.palavras.splice(+d.awPaldel, 1); return awDesenhar('#aw-pal'); }
    if (d.awSeg !== undefined) { AW.d.so_seguidores = d.awSeg === '1'; return awDesenhar(); }
    if (d.awNome !== undefined) { const t = document.getElementById('aw-dm'); const i = t.selectionStart ?? t.value.length; t.value = t.value.slice(0, i) + '{{first_name}}' + t.value.slice(i); awLer(); awPv(); t.focus(); return; }
    if (d.awIr !== undefined) { awLer(); AW.passo = +d.awIr; return awDesenhar(); }
    if (d.awVolta !== undefined) { awLer(); if (!AW.passo) { AW.modo = null; return awDesenhar(); } AW.passo--; return awDesenhar(); }
    if (d.awSegue !== undefined) { awLer(); if (AW_PASSOS[AW.passo][0] === 'palavras') { const i = document.getElementById('aw-pal'); if (i?.value.trim()) { AW.d.palavras.push(i.value.trim()); } }
      const er = awErro(AW.d, AW.passo); if (er) { const m = document.getElementById('aw-msg'); m.className = 'aw-msg aviso r'; m.textContent = er; return; }
      if (AW_PASSOS[AW.passo + 1][0] === 'revisao' && !AW.d.nome) AW.d.nome = (AW.d.palavras[0] ? AW.d.palavras[0].charAt(0) + AW.d.palavras[0].slice(1).toLowerCase() : 'Direct') + (AW.d.gatilho === 'story_reply' ? ' (story)' : '');
      AW.passo++; return awDesenhar(); }
    if (d.awSalva !== undefined) { awLer(); const er = awErro(AW.d, AW.passo); if (er) { const m = document.getElementById('aw-msg'); m.className = 'aw-msg aviso r'; m.textContent = er; return; } return awSalvar(b); }
  };
  el.oninput = ev => { if (ev.target.id === 'aw-ped') { AW.pedido = ev.target.value; return; } if (ev.target.id === 'aw-pal') return; awLer(); awPv(); };
  el.onkeydown = ev => { if (ev.key === 'Escape') return awFecharPerguntar();
    if (ev.target.id === 'aw-pal' && (ev.key === 'Enter' || ev.key === ',')) { ev.preventDefault(); awAddPal(ev.target.value); }
    if (ev.target.id === 'aw-pal' && ev.key === 'Backspace' && !ev.target.value && AW.d.palavras.length) { AW.d.palavras.pop(); awDesenhar('#aw-pal'); } };
}
function awFecharPerguntar() { if (AW && (AW.passo > 0 || AW.esperando) && !confirm('Fechar sem salvar a automação?')) return; awPararMic(); awSoltarCanal(); document.getElementById('aw')?.remove(); AW = null; }
/* Microfone: o próprio navegador transcreve (Chrome), sem custo */
let awRec = null;
function awPararMic() { if (awRec) { try { awRec.stop(); } catch { /* já parou */ } awRec = null; } if (AW) AW.ouvindo = false; }
function awMic() {
  if (AW.ouvindo) { awPararMic(); return awDesenhar('#aw-ped'); }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return;
  const base = (document.getElementById('aw-ped')?.value || AW.pedido || '').trim();
  awRec = new R(); awRec.lang = 'pt-BR'; awRec.continuous = true; awRec.interimResults = true;
  awRec.onresult = ev => { let t = ''; for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; AW.pedido = (base ? base + ' ' : '') + t.trim(); const ta = document.getElementById('aw-ped'); if (ta) ta.value = AW.pedido; };
  awRec.onerror = ev => { const m = document.getElementById('aw-msg'); if (m && ev.error !== 'aborted' && ev.error !== 'no-speech') { m.className = 'aw-msg aviso r'; m.textContent = ev.error === 'not-allowed' ? 'O navegador não deixou usar o microfone. Libere o microfone pra este site.' : 'O microfone parou. Tente de novo.'; } };
  awRec.onend = () => { if (AW && AW.ouvindo) { AW.ouvindo = false; awRec = null; awDesenhar(); } };
  try { awRec.start(); AW.ouvindo = true; } catch { AW.ouvindo = false; }
  awDesenhar();
}
async function awConferirPc() {
  try { const pcs = await q(sb.from('computadores').select('visto_em').eq('negocio_id', N()).order('visto_em', { ascending: false }).limit(1));
    AW.pcFora = !(pcs[0]?.visto_em && Date.now() - Date.parse(pcs[0].visto_em) < 30 * 60e3); if (AW.modo === 'claude' && !AW.esperando) awDesenhar(); } catch { /* sem como saber */ }
}
let awCanal = null, awTempo = null;
function awSoltarCanal() { clearTimeout(awTempo); awTempo = null; if (awCanal) { try { sb.removeChannel(awCanal); } catch { /* já saiu */ } awCanal = null; } }
async function awPedir(b) {
  awPararMic();
  const t = (document.getElementById('aw-ped')?.value || AW.pedido || '').trim(); AW.pedido = t;
  if (t.length < 8) { const m = document.getElementById('aw-msg'); m.className = 'aw-msg aviso r'; m.textContent = 'Conte um pouco mais do que você quer.'; return; }
  b.disabled = true;
  try {
    const m = S.neg.marca || {};
    const ped = await q(sb.from('pedidos_ia').insert({ negocio_id: N(), tipo: 'automacao', texto: t, contexto: { pagina: paginaURL(), whatsapp: m.whatsapp || null, posts: (AW.posts || []).map(x => ({ id: x.id, quando: x.quando, legenda: x.legenda })) } }).select('id').single());
    AW.esperando = ped.id; awDesenhar();
    const chegou = r => { if (!AW || AW.esperando !== ped.id || !r || !['pronto', 'erro'].includes(r.status)) return; awSoltarCanal(); awResultado(r); };
    awCanal = sb.channel('pedido-' + ped.id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'pedidos_ia', filter: 'id=eq.' + ped.id }, x => chegou(x.new)).subscribe();
    awTempo = setTimeout(async () => { const r = (await q(sb.from('pedidos_ia').select('*').eq('id', ped.id)))[0]; if (r && ['pronto', 'erro'].includes(r.status)) return chegou(r);
      awSoltarCanal(); if (!AW) return; AW.esperando = null; awDesenhar();
      const mm = document.getElementById('aw-msg'); if (mm) { mm.className = 'aw-msg aviso r'; mm.textContent = r?.status === 'fazendo' ? 'O Claude ainda está montando e demorou demais. Tente de novo ou faça você mesmo.' : 'O Claude do computador não respondeu. Confira se o computador do atendimento está ligado com o WhatsApp aberto, ou faça você mesmo.'; } }, 120_000);
  } catch (e) { b.disabled = false; const mm = document.getElementById('aw-msg'); mm.className = 'aw-msg aviso r'; mm.textContent = msgErro(e); }
}
function awResultado(r) {
  AW.esperando = null;
  if (r.status === 'erro' || !r.resultado) { awDesenhar(); const mm = document.getElementById('aw-msg'); if (mm) { mm.className = 'aw-msg aviso r'; mm.textContent = 'O Claude não conseguiu: ' + (r.erro || 'tente escrever de outro jeito.'); } return; }
  const x = r.resultado, post = (AW.posts || []).find(p => p.id === x.post);
  Object.assign(AW.d, { nome: x.nome || '', gatilho: x.gatilho, palavras: x.palavras || [], post_plataforma: post ? post.id : null, post_thumb: post ? post.thumb : null,
    mensagem_dm: x.mensagem_dm || '', botao_texto: x.botao_texto || '', botao_link: x.botao_link || '', respostas_publicas: x.respostas_publicas || [], so_seguidores: x.so_seguidores !== false, ligada: true });
  AW.explicacao = x.explicacao || ''; AW.modo = 'mao'; AW.passo = AW_PASSOS.length - 1; awDesenhar();
}
async function abrirAW(a) {
  AW = awNovo(a); awDesenhar();
  try { AW.posts = (await zernio('posts_recentes')).posts || []; } catch { AW.posts = []; }
  if (AW && AW.d.post_plataforma && !AW.d.post_thumb) AW.d.post_thumb = (AW.posts.find(x => x.id === AW.d.post_plataforma) || {}).thumb || null;
  if (AW && AW.passo === 0 && !AW.esperando && AW.modo !== 'claude') awDesenhar();
}
/* Cartão da automação na lista: o caminho desenhado + os números */
function cartaoAuto(a) {
  const disp = Number(a.disparos) || 0, dms = Number(a.conversas) || 0, taxa = disp ? Math.round(dms / disp * 100) : 0, max = Math.max(disp, dms, 1);
  const st = a.erro ? ['r', 'Com erro'] : a.ligada ? ['g', 'Ligada'] : ['', 'Parada'];
  return `<div class="aw-card"><div class="aw-card-top"><span class="pill ${st[0]}">${st[1]}</span><b class="grow">${esc(a.nome)}</b>
      <button class="btn sm" data-autotg="${a.id}" data-ligar="${a.ligada ? 0 : 1}">${a.ligada ? 'Pausar' : 'Ligar'}</button><button class="btn sm" data-autoed="${a.id}">Editar</button><button class="btn sm perigo" data-autodel="${a.id}">Apagar</button></div>
    <div class="aw-mini"><span class="aw-mini-e"><b>${a.gatilho === 'story_reply' ? 'Responde o story' : (a.post_plataforma ? 'Comenta num post' : 'Comenta em qualquer post')}</b><small>${(a.palavras || []).map(x => '"' + esc(x.toLowerCase()) + '"').join(' ou ')}</small></span><i></i>
      ${a.so_seguidores ? `<span class="aw-mini-e"><b>Confere se segue</b><small>pede pra seguir antes</small></span><i></i>` : ''}
      <span class="aw-mini-e aw-fim"><b>Recebe o Direct</b><small>${esc(awNome(a.mensagem_dm).slice(0, 60))}${String(a.mensagem_dm || '').length > 60 ? '...' : ''}</small></span></div>
    <div class="aw-nums"><div><span>Pessoas que escreveram a palavra</span><div class="aw-bar"><i style="width:${disp / max * 100}%"></i></div><b>${fN(disp)}</b></div>
      <div><span>Directs enviados</span><div class="aw-bar g"><i style="width:${dms / max * 100}%"></i></div><b>${fN(dms)}</b></div>
      <div><span>Clicaram no botão</span><div class="aw-bar a"><i style="width:${(Number(a.cliques) || 0) / max * 100}%"></i></div><b>${fN(a.cliques || 0)}</b></div>
      <div class="aw-taxa"><b>${disp ? taxa + '%' : '–'}</b><span>receberam o Direct</span></div></div>
    ${a.erro ? `<div class="aviso r small" style="margin-top:8px">${esc(a.erro)}</div>` : ''}</div>`;
}

/* ═════════ AUTOMAÇÃO (dono, 16/12/2026): fluxos do WhatsApp em quadro de blocos + Direct automático do Instagram ═════════
   O fluxo é montado aqui como árvore (passos, perguntas com caminhos) e salvo em `fluxos.desenho` já no formato do
   motor da extensão (gatilho + blocos + ligações). A extensão de todo computador do negócio lê e roda. */
const FX_TIPOS = [['texto', 'Mensagem'], ['imagem', 'Foto'], ['audio', 'Áudio'], ['video', 'Vídeo'], ['pergunta', 'Pergunta com opções'], ['esperar', 'Esperar'], ['mover', 'Mover de etapa'], ['humano', 'Passar pra você'], ['fim', 'Terminar']];
const FX_NOME = Object.fromEntries(FX_TIPOS);
const FX_GATS = [['palavraChave', 'Escrever uma palavra'], ['mensagem', 'Mandar qualquer mensagem'], ['primeiraDoDia', 'Primeira mensagem do dia'], ['primeiraDoContato', 'Primeira vez que fala com você']];
const FX_IC = { texto: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', imagem: 'M3 5h18v14H3zM8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4M21 16l-5-5-9 8', audio: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3', esperar: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', pergunta: 'M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14M12 18h.01', mover: 'M5 12h14M13 6l6 6-6 6', humano: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M19 8v6M22 11h-6', fim: 'M6 6h12v12H6z', raio: 'M13 2 3 14h9l-1 8 10-12h-9z' };
const fxIco = t => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FX_IC[t]}"/></svg>`;
const fxTip = t => `<span class="fx-tip fx-t-${t}">${fxIco(t)}</span>`;
const fxId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const fxTempo = m => m >= 1440 ? (m / 1440) + ' dia' + (m >= 2880 ? 's' : '') : m >= 60 ? (m / 60) + ' h' : m + ' min';
const fxEtapas = () => etapas().map(e => Array.isArray(e) ? e : [e.id || e, e.nome || e]);
const fxNomeEtapa = id => (fxEtapas().find(e => e[0] === id) || [id, id])[1];
const fxTxtGat = g => g.tipo === 'palavraChave' ? 'Escreveu ' + ((g.palavras || []).map(x => '"' + x + '"').join(' ou ') || 'uma palavra') : (FX_GATS.find(x => x[0] === g.tipo) || [])[1] || '';
function fxCada(lista, fn) { for (const p of lista) { fn(p, lista); if (p.tipo === 'pergunta') { p.opcoes.forEach(o => fxCada(o.passos, fn)); fxCada(p.senao, fn); } } }
function fxAcha(id) { let r = null; fxCada(S.cache.fx.ed.arvore.passos, (p, l) => { if (p.id === id) r = { p, l }; }); return r; }
function fxLista(k) { const a = S.cache.fx.ed.arvore; if (k === 'raiz') return a.passos; const [id, q] = k.split(':'); const x = fxAcha(id); if (!x) return null; return q === 's' ? x.p.senao : x.p.opcoes[+q.slice(1)]?.passos; }
function fxNovo(t) {
  const b = { id: fxId(), tipo: t };
  if (t === 'texto') b.texto = 'Nova mensagem';
  if (t === 'pergunta') Object.assign(b, { texto: 'Escreva a pergunta', numerar: true, opcoes: [{ rotulo: 'Opção 1', palavras: [], passos: [] }, { rotulo: 'Opção 2', palavras: [], passos: [] }], senao: [] });
  if (t === 'imagem' || t === 'audio' || t === 'video') Object.assign(b, { url: '', legenda: '', nomeArquivo: '' });
  if (t === 'esperar') b.min = 10;
  if (t === 'mover') b.etapa = (fxEtapas()[1] || fxEtapas()[0] || [''])[0];
  return b;
}
function fxResumo(p) { return { texto: p.texto, imagem: p.url ? (p.legenda || p.nomeArquivo || 'Foto') : 'Falta escolher a foto', audio: p.url ? (p.nomeArquivo || 'Áudio') : 'Falta escolher o áudio', video: p.url ? (p.legenda || p.nomeArquivo || 'Vídeo') : 'Falta escolher o vídeo', esperar: 'Espera ' + fxTempo(p.min), pergunta: p.texto, mover: 'Vai pra etapa ' + fxNomeEtapa(p.etapa), humano: 'A conversa passa pra você', fim: 'O fluxo termina aqui' }[p.tipo] || ''; }

/* Árvore → formato do motor da extensão (o mesmo da Arcano WhatsApp CRM). Lida de trás pra frente: cada lista sabe
   pra onde ir quando acaba (o passo depois da pergunta), e cada caminho da pergunta emenda nele. */
function fxCompilar(arv) {
  const blocos = [{ id: 'g', tipo: 'gatilho' }], ligacoes = [];
  const liga = (de, para, saida = 'padrao') => { if (de && para) ligacoes.push({ de, para, saida }); };
  const lista = (l, depois) => { let prox = depois; for (let i = l.length - 1; i >= 0; i--) prox = item(l[i], prox); return prox; };
  const item = (p, depois) => {
    const id = p.id;
    if (p.tipo === 'texto') { blocos.push({ id, tipo: 'texto', dados: { texto: p.texto } }); liga(id, depois); return id; }
    if (['imagem', 'audio', 'video'].includes(p.tipo)) { blocos.push({ id, tipo: p.tipo, dados: { arquivoUrl: p.url, legenda: p.legenda || '', nomeArquivo: p.nomeArquivo || '' } }); liga(id, depois); return id; }
    if (p.tipo === 'esperar') { blocos.push({ id, tipo: 'esperar', minutos: Number(p.min) || 1 }); liga(id, depois); return id; }
    if (p.tipo === 'mover') { blocos.push({ id, tipo: 'moverColuna', dados: { etapa: p.etapa } }); liga(id, depois); return id; }
    if (p.tipo === 'humano') { blocos.push({ id, tipo: 'passarHumano', dados: {} }); return id; }
    if (p.tipo === 'fim') { blocos.push({ id, tipo: 'encerrar' }); return id; }
    if (p.tipo === 'pergunta') {
      const qr = id + '_r';
      const txt = p.texto + (p.numerar !== false && p.opcoes.length ? '\n\n' + p.opcoes.map((o, i) => `${i + 1}. ${o.rotulo}`).join('\n') : '');
      blocos.push({ id, tipo: 'texto', dados: { texto: txt } });
      blocos.push({ id: qr, tipo: 'quandoResponder', opcoes: p.opcoes.map((o, i) => ({ numero: i + 1, palavras: [o.rotulo, ...(o.palavras || [])].filter(Boolean), saida: 'o' + i })) });
      liga(id, qr);
      p.opcoes.forEach((o, i) => liga(qr, lista(o.passos, depois), 'o' + i));
      liga(qr, lista(p.senao, depois), 'outro');
      return id;
    }
    return depois;
  };
  liga('g', lista(arv.passos, null));
  return { gatilho: { tipo: arv.gatilho.tipo, palavras: arv.gatilho.palavras || [] }, blocos, ligacoes };
}
function fxProblemas(arv) {
  const pr = [];
  if (arv.gatilho.tipo === 'palavraChave' && !(arv.gatilho.palavras || []).length) pr.push('Falta a palavra que começa o fluxo.');
  if (!arv.passos.length) pr.push('O fluxo não tem nenhum passo.');
  fxCada(arv.passos, p => {
    if ((p.tipo === 'texto' || p.tipo === 'pergunta') && !String(p.texto || '').trim()) pr.push('Tem mensagem vazia.');
    if (['imagem', 'audio', 'video'].includes(p.tipo) && !p.url) pr.push('Tem ' + FX_NOME[p.tipo].toLowerCase() + ' sem arquivo.');
    if (p.tipo === 'pergunta' && !p.opcoes.length) pr.push('Tem pergunta sem opção.');
  });
  return [...new Set(pr)];
}

/* ── tela ── */
TELAS.automacao = async (sub) => {
  const aba = sub[0] === 'instagram' ? 'ig' : 'wa';
  const tabs = `<div class="tabsx"><a href="#/n/${N()}/automacao" class="${aba === 'wa' ? 'on' : ''}"><span class="fx-dot wa"></span>WhatsApp</a><a href="#/n/${N()}/automacao/instagram" class="${aba === 'ig' ? 'on' : ''}"><span class="fx-dot ig"></span>Instagram</a></div>`;
  if (aba === 'ig') return tabs + await fxInstagram();
  const fluxos = await q(sb.from('fluxos').select('*').eq('negocio_id', N()).order('criado_em'));
  S.cache.fx = { ...(S.cache.fx || {}), fluxos };
  if (sub[0] === 'fluxo' && sub[1]) {
    const f = fluxos.find(x => x.id === sub[1]);
    if (!f && sub[1] !== 'novo') return tabs + '<div class="aviso r">Esse fluxo não existe mais.</div>';
    const fx = S.cache.fx;
    if (!fx.ed || fx.ed.id !== (f?.id || fx.ed.id) || sub[1] === 'novo' && !fx.ed.novo) {
      fx.ed = f ? { id: f.id, nome: f.nome, ativo: f.ativo, arvore: JSON.parse(JSON.stringify(f.desenho?.arvore || { gatilho: { tipo: 'palavraChave', palavras: [] }, passos: [] })) }
        : { id: 'fx' + Date.now().toString(36), novo: true, nome: 'Novo fluxo', ativo: false, arvore: { gatilho: { tipo: 'palavraChave', palavras: [] }, passos: [{ ...fxNovo('texto'), texto: 'Oi! Como posso te ajudar?' }] } };
      fx.sel = null; fx.teste = false; fxSimZera();
    }
    return tabs + '<div id="fxed"></div>';
  }
  S.cache.fx.ed = null;
  const ia = S.neg.ia || {}, lig = fluxos.filter(f => f.ativo).length, disp = fluxos.reduce((a, f) => a + f.disparos, 0), fim = fluxos.reduce((a, f) => a + f.terminaram, 0), pas = fluxos.reduce((a, f) => a + f.passaram, 0);
  return tabs + `<div class="card fx-ia"><div class="grow"><b>Atendente no WhatsApp</b><div class="mute small">A atendente responde as conversas com o robô ligado. Um fluxo roda antes dela quando o gatilho dele bate; quando o fluxo acaba, a atendente volta a atender.</div></div><label class="sw"><input type="checkbox" data-fxia="ligada" ${ia.ligada !== false ? 'checked' : ''} aria-label="Atendente no WhatsApp"><i></i></label></div>
  <div class="g4"><div class="card kpi"><b>${lig} de ${fluxos.length}</b><span>fluxos ligados</span></div><div class="card kpi"><b>${fN(disp)}</b><span>vezes que dispararam</span></div><div class="card kpi"><b>${disp ? Math.round(fim / disp * 100) + '%' : '–'}</b><span>foram até o fim</span></div><div class="card kpi"><b>${fN(pas)}</b><span>passaram pra você</span></div></div>
  <div class="row" style="justify-content:space-between"><h2>Fluxos do WhatsApp</h2><a class="btn pri" href="#/n/${N()}/automacao/fluxo/novo">${ic('plus')}Novo fluxo</a></div>
  <div class="fx-lista">${fluxos.map(fxCartao).join('')}<a class="fx-novo" href="#/n/${N()}/automacao/fluxo/novo"><b>+ Novo fluxo</b><span class="mute small">Ex.: quem escrever "preço" recebe a lista e escolhe o procedimento</span></a></div>`;
};
function fxCartao(f) {
  const arv = f.desenho?.arvore || { gatilho: f.desenho?.gatilho || {}, passos: [] }, mx = Math.max(f.disparos, 1); let n = 0; fxCada(arv.passos || [], () => n++);
  return `<div class="card fx-card"><div class="row" style="gap:8px;flex-wrap:nowrap"><span class="pill ${f.ativo ? 'g' : ''}">${f.ativo ? 'Ligado' : 'Parado'}</span><b class="grow">${esc(f.nome)}</b><label class="sw"><input type="checkbox" data-fxliga="${esc(f.id)}" ${f.ativo ? 'checked' : ''} aria-label="Ligar ${esc(f.nome)}"><i></i></label></div>
    <div class="fx-trilha"><span class="gt">${esc(fxTxtGat(arv.gatilho || {}))}</span>${(arv.passos || []).slice(0, 3).map(p => `<i></i><span>${esc(FX_NOME[p.tipo] || p.tipo)}</span>`).join('')}${n > 3 ? `<i></i><span>+${n - 3} passos</span>` : ''}</div>
    <div class="fx-barras"><div><span>Dispararam</span><div class="aw-bar"><i style="width:${f.disparos ? 100 : 0}%"></i></div><b>${fN(f.disparos)}</b></div><div><span>Foram até o fim</span><div class="aw-bar g"><i style="width:${f.terminaram / mx * 100}%"></i></div><b>${fN(f.terminaram)}</b></div><div><span>Passaram pra você</span><div class="aw-bar a"><i style="width:${f.passaram / mx * 100}%"></i></div><b>${fN(f.passaram)}</b></div></div>
    <div class="row" style="justify-content:flex-end"><button class="btn sm perigo" data-fxdel="${esc(f.id)}">Apagar</button><a class="btn sm" href="#/n/${N()}/automacao/fluxo/${esc(f.id)}">Editar e testar</a></div></div>`;
}
async function fxInstagram() {
  const r = S.neg.redes || {}, ia = S.neg.ia || {};
  if (!r.instagram_account_id) return `<div class="card cp"><h2>Instagram não conectado</h2><p class="mute">Conecte o Instagram do negócio pelo Zernio pra criar o Direct automático.</p>${S.admin ? `<a class="btn pri" href="#/n/${N()}/config/instagram">Conectar agora</a>` : ''}</div>`;
  noFundo('autonum', () => zernio('automacoes_numeros'));
  const autos = await q(sb.from('automacoes').select('*').eq('negocio_id', N()).order('id'));
  S.cache.autos = autos;
  const sum = k => autos.reduce((a, x) => a + (Number(x[k]) || 0), 0);
  return `<div class="card fx-ia"><div class="grow"><b>Atendente no Instagram</b><div class="mute small">A atendente responde Direct e comentários com o computador ligado. Ela pergunta pra você quando não sabe.</div></div><label class="sw"><input type="checkbox" data-fxia="instagram" ${ia.instagram !== false ? 'checked' : ''} aria-label="Atendente no Instagram"><i></i></label></div>
  <div class="g4"><div class="card kpi"><b>${autos.filter(a => a.ligada).length}</b><span>automações ligadas</span></div><div class="card kpi"><b>${fN(sum('disparos'))}</b><span>escreveram a palavra</span></div><div class="card kpi"><b>${fN(sum('conversas'))}</b><span>receberam o Direct</span></div><div class="card kpi"><b>${fN(sum('cliques'))}</b><span>clicaram no botão</span></div></div>
  <div class="card"><div class="ch"><h2>Direct automático</h2><span class="mute small">Comentou a palavra ou respondeu o story, recebe o Direct</span></div>
    <div class="cp" style="display:grid;gap:12px">${autos.map(cartaoAuto).join('') || `<div class="aw-vazio"><b>Nenhuma automação ainda</b><span>Exemplo: a pessoa comenta "eu quero" no seu Reels e recebe na hora, no Direct, o link da sua agenda.</span></div>`}
      <div><button class="btn pri" data-autoed="0">${ic('plus')}Nova automação</button></div></div></div>`;
}

/* ── editor (quadro de blocos) ── */
const FX_NW = 230, FX_NH = 74, FX_GY = 46, FX_GX = 26;
function fxLay(lista, k) { const it = lista.map(p => p.tipo === 'pergunta' ? fxLayQ(p) : { w: FX_NW, h: FX_NH, p }); it.push({ w: FX_NW, h: 28, add: k }); return { w: Math.max(...it.map(x => x.w)), h: it.reduce((a, x) => a + x.h, 0) + FX_GY * (it.length - 1), it }; }
function fxLayQ(p) { const br = [...p.opcoes.map((o, i) => ({ r: o.rotulo, b: fxLay(o.passos, p.id + ':o' + i) })), { r: 'Outra resposta', o: 1, b: fxLay(p.senao, p.id + ':s') }]; const w = Math.max(FX_NW, br.reduce((a, x) => a + x.b.w, 0) + FX_GX * (br.length - 1)); return { w, h: FX_NH + FX_GY + 16 + Math.max(...br.map(x => x.b.h)), p, br }; }
function fxDesenha(L, x, y, out, prev) {
  let cy = y;
  for (const t of L.it) {
    const cx = x + L.w / 2;
    if (t.add) { if (prev) out.l.push(`M${prev[0]} ${prev[1]} L${cx} ${cy}`); out.h.push(`<button class="fx-mais" style="left:${cx}px;top:${cy}px" data-fxadd="${t.add}" aria-label="Adicionar passo">+</button>`); break; }
    if (prev) out.l.push(`M${prev[0]} ${prev[1]} C${prev[0]} ${(prev[1] + cy) / 2} ${cx} ${(prev[1] + cy) / 2} ${cx} ${cy}`);
    out.h.push(fxNo(t.p, cx - FX_NW / 2, cy));
    if (t.br) {
      let bx = x + (L.w - t.w) / 2 + (t.w - (t.br.reduce((a, b) => a + b.b.w, 0) + FX_GX * (t.br.length - 1))) / 2; const by = cy + FX_NH + FX_GY + 16;
      for (const b of t.br) { const bc = bx + b.b.w / 2; out.l.push(`M${cx} ${cy + FX_NH} C${cx} ${cy + FX_NH + 30} ${bc} ${by - 40} ${bc} ${by - 16}`); out.h.push(`<span class="fx-ramo ${b.o ? 'outro' : ''}" style="left:${bc}px;top:${by - 16}px">${b.o ? '' : 'respondeu '}${esc(b.r)}</span>`); fxDesenha(b.b, bx, by, out, [bc, by - 6]); bx += b.b.w + FX_GX; }
      cy += t.h + FX_GY; prev = [cx, cy - FX_GY + 6];
    } else { prev = t.p.tipo === 'humano' || t.p.tipo === 'fim' ? null : [cx, cy + FX_NH]; cy += FX_NH + FX_GY; }
  }
}
const fxNo = (p, x, y) => `<button class="fx-no ${S.cache.fx.sel === p.id ? 'sel' : ''} ${['imagem', 'audio', 'video'].includes(p.tipo) && !p.url ? 'falta' : ''}" style="left:${x}px;top:${y}px" data-fxed="${p.id}">${fxTip(p.tipo)}<span><b>${FX_NOME[p.tipo]}</b><small>${esc(fxResumo(p))}</small></span></button>`;
function fxEditor() {
  const fx = S.cache.fx, f = fx.ed, g = f.arvore.gatilho, pr = fxProblemas(f.arvore);
  const L = fxLay(f.arvore.passos, 'raiz'), W = Math.max(L.w, FX_NW) + 40, H = FX_NH + FX_GY + L.h + 40, out = { l: [], h: [] };
  fxDesenha(L, 20, FX_NH + FX_GY, out, [W / 2, FX_NH]);
  return `<div class="card"><div class="fx-topo"><a class="btn sm" href="#/n/${N()}/automacao">← Fluxos</a><input class="fx-nome" id="fxnome" value="${esc(f.nome)}" maxlength="80" aria-label="Nome do fluxo">
      <label class="chk"><input type="checkbox" id="fxativo" ${f.ativo ? 'checked' : ''}> Ligado</label><button class="btn" data-fxteste>${fx.teste ? 'Fechar teste' : 'Testar no celular'}</button><button class="btn pri" data-fxsalvar>Salvar</button></div>
    <div class="fx-gat"><span class="mute small">Começa quando o cliente</span><select id="fxgat">${FX_GATS.map(x => `<option value="${x[0]}" ${g.tipo === x[0] ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>
      ${g.tipo === 'palavraChave' ? `<div class="aw-chipsel" style="flex:1 1 240px">${(g.palavras || []).map((p, i) => `<span class="aw-chipp">${esc(p)}<button type="button" data-fxgdel="${i}" aria-label="Tirar">×</button></span>`).join('')}<input id="fxpal" placeholder="palavra + Enter" maxlength="40"></div>` : `<span class="mute small">${g.tipo === 'mensagem' ? 'Cuidado: responde toda mensagem, a atendente só atende depois que o fluxo acaba.' : ''}</span>`}</div>
    ${pr.length ? `<div class="aviso small" style="margin:0 14px 12px">${pr.map(esc).join(' ')} ${f.ativo ? 'Ele só liga depois de arrumar.' : ''}</div>` : ''}</div>
  <div class="fx-corpo ${fx.teste ? '' : 'so'}"><div class="fx-quadro" id="fxq"><div class="fx-dica">Clique num bloco pra editar · + pra adicionar</div><div class="fx-pano" style="width:${W}px;height:${H}px">
    <svg class="fx-lig" width="${W}" height="${H}"><path d="${out.l.join(' ')}"/></svg>
    <button class="fx-no fx-gatilho" style="left:${W / 2 - FX_NW / 2}px;top:0" data-fxgatfoco><span class="fx-tip" style="background:#ffffff22;color:#fff">${fxIco('raio')}</span><span><b>Quando o cliente</b><small>${esc(fxTxtGat(g))}</small></span></button>${out.h.join('')}</div></div>
    ${fx.teste ? `<div class="card cp fx-teste">${fxCelular()}</div>` : ''}</div>`;
}
function fxRedesenha() {
  const el = $('#fxed'); if (!el || !S.cache.fx?.ed) return;
  const q0 = $('#fxq'), pos = q0 ? [q0.scrollLeft, q0.scrollTop] : null;
  el.innerHTML = fxEditor();
  const q1 = $('#fxq'); if (q1) { if (pos) { q1.scrollLeft = pos[0]; q1.scrollTop = pos[1]; } else q1.scrollLeft = (q1.scrollWidth - q1.clientWidth) / 2; }
  const c = $('#fxcelm'); if (c) c.scrollTop = c.scrollHeight;
}

/* ── celular de teste: roda a mesma árvore ── */
let FXS = { msgs: [], esperando: null, opcoes: [], digitando: false, disparou: false, vez: 0 };
function fxSimZera() { const e = FXS.esperando; FXS = { msgs: [], esperando: null, opcoes: [], digitando: false, disparou: false, vez: FXS.vez + 1 }; if (e) e('__parar__'); }
function fxCelular() {
  const g = S.cache.fx.ed.arvore.gatilho;
  const m = FXS.msgs.map(x => x.n ? `<div class="fx-nota ${x.c || ''}">${esc(x.n)}</div>`
    : x.tipo === 'imagem' ? `<div class="fx-bb bot fx-foto">${x.url ? `<img src="${esc(x.url)}" alt="">` : '<span>Foto</span>'}${x.t ? `<div>${esc(x.t)}</div>` : ''}</div>`
    : x.tipo === 'audio' || x.tipo === 'video' ? `<div class="fx-bb bot">${x.tipo === 'audio' ? 'Áudio' : 'Vídeo'}: ${esc(x.t || '')}</div>`
    : `<div class="fx-bb ${x.de}">${esc(x.t)}</div>`).join('');
  return `<div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Teste no celular</b><button class="btn sm" data-fxsimzera>Recomeçar</button></div>
  <div class="fx-cel"><div class="fx-cel-top"><span>MS</span><div><b>Cliente de teste</b><small>nada é enviado de verdade</small></div></div>
  <div class="fx-cel-m" id="fxcelm">${m || `<div class="fx-nota">Escreva como se fosse o cliente${g.tipo === 'palavraChave' && g.palavras?.[0] ? ', ex.: ' + esc(g.palavras[0]) : ''}.</div>`}${FXS.digitando ? '<div class="fx-dig">digitando...</div>' : ''}</div>
  ${FXS.opcoes.length ? `<div class="fx-opc">${FXS.opcoes.map((o, i) => `<button data-fxsimop="${esc(o)}">${i + 1}. ${esc(o)}</button>`).join('')}</div>` : ''}
  <form class="fx-cel-in" id="fxcelf"><input id="fxceltxt" placeholder="Mensagem" autocomplete="off" aria-label="Mensagem do cliente de teste"><button class="btn pri" aria-label="Enviar">${ic('send')}</button></form></div>`;
}
const fxNorm = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fxCasa = (msg, pal) => { const m = ' ' + fxNorm(msg).replace(/[^a-z0-9]+/g, ' ') + ' ', p = fxNorm(pal).replace(/[^a-z0-9]+/g, ' ').trim(); return !!p && m.includes(' ' + p + ' '); };
const fxDorme = ms => new Promise(r => setTimeout(r, ms));
function fxSimTela() { const host = $('.fx-teste'); if (!host) return; host.innerHTML = fxCelular(); const c = $('#fxcelm'); if (c) c.scrollTop = c.scrollHeight; }
async function fxSimRodar(lista, vez) {
  for (const p of lista) {
    if (vez !== FXS.vez) return 'fim';
    if (p.tipo === 'esperar') { FXS.msgs.push({ n: 'O robô espera ' + fxTempo(p.min) + ' (no teste passa na hora)' }); fxSimTela(); await fxDorme(400); continue; }
    if (p.tipo === 'mover') { FXS.msgs.push({ n: 'Cliente vai pra etapa ' + fxNomeEtapa(p.etapa), c: 'v' }); fxSimTela(); continue; }
    if (p.tipo === 'humano') { FXS.msgs.push({ n: 'A conversa passa pra você. O robô para.', c: 'r' }); fxSimTela(); return 'fim'; }
    if (p.tipo === 'fim') { FXS.msgs.push({ n: 'Fim do fluxo. Daqui a atendente responde.' }); fxSimTela(); return 'fim'; }
    FXS.digitando = true; fxSimTela(); await fxDorme(550); if (vez !== FXS.vez) return 'fim'; FXS.digitando = false;
    if (['imagem', 'audio', 'video'].includes(p.tipo)) FXS.msgs.push({ de: 'bot', tipo: p.tipo, url: p.url, t: p.legenda || p.nomeArquivo });
    else FXS.msgs.push({ de: 'bot', t: p.tipo === 'pergunta' && p.numerar !== false ? p.texto + '\n\n' + p.opcoes.map((o, i) => `${i + 1}. ${o.rotulo}`).join('\n') : p.texto });
    if (p.tipo === 'pergunta') {
      FXS.opcoes = p.opcoes.map(o => o.rotulo); fxSimTela();
      const resp = await new Promise(r => { FXS.esperando = r; }); if (vez !== FXS.vez) return 'fim';
      FXS.opcoes = [];
      const o = p.opcoes.find((o, i) => String(i + 1) === fxNorm(resp).trim() || fxCasa(resp, o.rotulo) || (o.palavras || []).some(w => fxCasa(resp, w)));
      FXS.msgs.push({ n: o ? 'Caminho: respondeu "' + o.rotulo + '"' : 'Caminho: outra resposta' });
      if (await fxSimRodar(o ? o.passos : p.senao, vez) === 'fim') return 'fim';
      continue;
    }
    fxSimTela();
  }
}
async function fxSimCliente(t) {
  t = String(t || '').trim(); if (!t || !S.cache.fx?.ed) return;
  FXS.msgs.push({ de: 'cli', t });
  if (FXS.esperando) { const r = FXS.esperando; FXS.esperando = null; fxSimTela(); r(t); return; }
  if (FXS.digitando) return fxSimTela();
  const g = S.cache.fx.ed.arvore.gatilho;
  if (FXS.disparou) { FXS.msgs.push({ n: 'O fluxo já acabou. Aqui a atendente continuaria o atendimento.' }); return fxSimTela(); }
  if (g.tipo === 'palavraChave' && !(g.palavras || []).some(p => fxCasa(t, p))) { FXS.msgs.push({ n: 'Não disparou: a mensagem não tem ' + ((g.palavras || []).map(x => '"' + x + '"').join(' ou ') || 'a palavra do gatilho'), c: 'r' }); return fxSimTela(); }
  FXS.disparou = true; FXS.msgs.push({ n: 'Fluxo "' + S.cache.fx.ed.nome + '" disparou', c: 'v' }); fxSimTela();
  const r = await fxSimRodar(S.cache.fx.ed.arvore.passos, FXS.vez);
  if (r !== 'fim' && FXS.disparou) { FXS.msgs.push({ n: 'Fim do fluxo. Daqui a atendente responde.' }); fxSimTela(); }
}

/* ── gaveta de editar passo ── */
function fxGaveta(id) {
  const a = fxAcha(id); if (!a) return; const p = a.p, fx = S.cache.fx; fx.sel = id; fxRedesenha();
  const g = document.createElement('div'); g.className = 'fx-gaveta';
  const midia = t => `<label class="fld">Arquivo${p.url ? ` <span class="mute small">(${esc(p.nomeArquivo || 'escolhido')})</span>` : ''}<input type="file" id="fg-arq" accept="${t === 'imagem' ? 'image/*' : t === 'audio' ? 'audio/*' : 'video/*'}"></label>${p.url && t === 'imagem' ? `<img src="${esc(p.url)}" alt="" style="max-width:100%;border-radius:10px">` : ''}<div class="mute small" id="fg-up"></div>${t !== 'audio' ? `<label class="fld">Legenda (opcional)<input id="fg-leg" value="${esc(p.legenda || '')}" maxlength="900"></label>` : ''}`;
  const campos = {
    texto: () => `<label class="fld">Mensagem<textarea id="fg-txt" rows="6" maxlength="4000">${esc(p.texto)}</textarea></label>`,
    imagem: () => midia('imagem'), audio: () => midia('audio'), video: () => midia('video'),
    esperar: () => `<label class="fld">Esperar quanto tempo<select id="fg-min">${[1, 5, 10, 30, 60, 120, 360, 720, 1440, 2880].map(m => `<option value="${m}" ${+p.min === m ? 'selected' : ''}>${fxTempo(m)}</option>`).join('')}</select></label><div class="mute small">Se o cliente escrever enquanto espera, a atendente responde; o fluxo continua quando o tempo acabar.</div>`,
    pergunta: () => `<label class="fld">Pergunta<textarea id="fg-txt" rows="3" maxlength="2000">${esc(p.texto)}</textarea></label><label class="chk"><input type="checkbox" id="fg-num" ${p.numerar !== false ? 'checked' : ''}> Mostrar as opções numeradas embaixo da pergunta (1, 2, 3...)</label><b class="small">Opções de resposta</b>
      ${p.opcoes.map((o, i) => `<div class="fx-op"><div class="row" style="flex-wrap:nowrap"><input data-forot="${i}" value="${esc(o.rotulo)}" maxlength="60" aria-label="Opção ${i + 1}"><button type="button" class="btn sm perigo" data-fodel="${i}">Tirar</button></div><input data-fopal="${i}" value="${esc((o.palavras || []).join(', '))}" placeholder="Também vale se escrever: sim, quero..." aria-label="Outras palavras da opção ${i + 1}"></div>`).join('')}
      <button type="button" class="btn sm" data-foadd>${ic('plus')}Opção</button><div class="mute small">A pessoa pode responder o número, o nome da opção ou uma das palavras. O que não bater vai pelo caminho "Outra resposta".</div>`,
    mover: () => `<label class="fld">Mover pra etapa<select id="fg-et">${fxEtapas().map(e => `<option value="${esc(e[0])}" ${p.etapa === e[0] ? 'selected' : ''}>${esc(e[1])}</option>`).join('')}</select></label><div class="mute small">Só muda se o cliente já tiver ficha.</div>`,
    humano: () => `<p class="mute">O robô para, a atendente desliga nessa conversa e ela aparece em "Esperando você".</p>`,
    fim: () => `<p class="mute">O fluxo termina aqui. Se o cliente escrever de novo, a atendente responde.</p>`,
  }[p.tipo]();
  g.innerHTML = `<div class="fx-gav" role="dialog" aria-label="Editar passo"><div class="fx-gav-t">${fxTip(p.tipo)}<b class="grow">${FX_NOME[p.tipo]}</b><button type="button" class="btn sm" data-fgok>Fechar</button></div><div class="fx-gav-c">${campos}</div>
    <div class="fx-gav-p"><button type="button" class="btn perigo" data-fgdel>Apagar passo</button><button type="button" class="btn pri" data-fgok>Pronto</button></div></div>`;
  document.body.appendChild(g);
  const v = s => g.querySelector(s);
  const ler = () => { if (v('#fg-txt')) p.texto = v('#fg-txt').value; if (v('#fg-leg')) p.legenda = v('#fg-leg').value; if (v('#fg-min')) p.min = +v('#fg-min').value; if (v('#fg-et')) p.etapa = v('#fg-et').value; if (v('#fg-num')) p.numerar = v('#fg-num').checked;
    g.querySelectorAll('[data-forot]').forEach(x => { p.opcoes[+x.dataset.forot].rotulo = x.value; }); g.querySelectorAll('[data-fopal]').forEach(x => { p.opcoes[+x.dataset.fopal].palavras = x.value.split(',').map(s => s.trim()).filter(Boolean); }); };
  const fecha = () => { ler(); g.remove(); fx.sel = null; fxRedesenha(); };
  g.addEventListener('input', () => { ler(); fxRedesenha(); });
  g.addEventListener('change', async e => { if (e.target.id !== 'fg-arq' || !e.target.files[0]) return; const arq = e.target.files[0], st = v('#fg-up');
    if (arq.size > 15 * 1024 * 1024) { st.textContent = 'Arquivo grande demais (máximo 15 MB).'; return; }
    st.textContent = 'Enviando...';
    try { const nome = arq.name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-60);
      const cam = `negocio/${N()}/${Date.now()}-${nome}`;
      const { error } = await sb.storage.from('fluxos').upload(cam, arq, { contentType: arq.type || 'application/octet-stream', upsert: false }); if (error) throw error;
      p.url = sb.storage.from('fluxos').getPublicUrl(cam).data.publicUrl; p.nomeArquivo = arq.name.slice(0, 80); ler(); g.remove(); fxGaveta(id); aviso('Arquivo enviado.');
    } catch (er) { st.textContent = 'Não enviou: ' + msgErro(er); } });
  g.addEventListener('click', e => { if (e.target === g) return fecha(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.fgok !== undefined) return fecha();
    if (d.fgdel !== undefined) { a.l.splice(a.l.indexOf(p), 1); g.remove(); fx.sel = null; fxRedesenha(); return; }
    if (d.foadd !== undefined) { ler(); p.opcoes.push({ rotulo: 'Opção ' + (p.opcoes.length + 1), palavras: [], passos: [] }); g.remove(); return fxGaveta(id); }
    if (d.fodel !== undefined) { ler(); if (p.opcoes.length < 2) return aviso('Deixe pelo menos uma opção.', true); if (p.opcoes[+d.fodel].passos.length && !confirm('Essa opção tem passos dentro. Tirar mesmo assim?')) return; p.opcoes.splice(+d.fodel, 1); g.remove(); return fxGaveta(id); } });
  g.addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
  g.querySelector('textarea,input:not([type=file]),select')?.focus();
}
function fxMenuAdd(btn, k) {
  document.querySelector('.fx-addmenu')?.remove();
  const m = document.createElement('div'); m.className = 'fx-addmenu'; m.innerHTML = FX_TIPOS.map(t => `<button type="button" data-fxaddt="${t[0]}">${fxTip(t[0])}${t[1]}</button>`).join('');
  document.body.appendChild(m); const r = btn.getBoundingClientRect(); m.style.left = Math.max(8, Math.min(r.left - 130, innerWidth - 300)) + 'px'; m.style.top = Math.min(r.bottom + 6, innerHeight - m.offsetHeight - 8) + 'px';
  m.onclick = e => { const b = e.target.closest('[data-fxaddt]'); if (!b) return; m.remove(); const l = fxLista(k); if (!l) return; const p = fxNovo(b.dataset.fxaddt); l.push(p); fxRedesenha(); if (!['humano', 'fim'].includes(p.tipo)) fxGaveta(p.id); };
  setTimeout(() => document.addEventListener('click', function fora(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', fora); } }), 0);
}
async function fxSalvar(b) {
  const fx = S.cache.fx, f = fx.ed; f.nome = ($('#fxnome')?.value || f.nome).trim() || 'Sem nome'; f.ativo = !!$('#fxativo')?.checked;
  const pr = fxProblemas(f.arvore); const ligar = f.ativo && !pr.length;
  const linha = { id: f.id, negocio_id: N(), nome: f.nome.slice(0, 80), ativo: ligar, desenho: { ...fxCompilar(f.arvore), arvore: f.arvore }, atualizado_em: new Date().toISOString() };
  b.disabled = true;
  try { await q(sb.from('fluxos').upsert(linha)); f.novo = false; f.ativo = ligar;
    aviso(pr.length && f.ativo !== true && $('#fxativo')?.checked ? 'Salvo, mas parado: ' + pr[0] : ligar ? 'Salvo e ligado. Os computadores do atendimento já recebem.' : 'Salvo (parado).', !!(pr.length && $('#fxativo')?.checked));
    if (location.hash.endsWith('/fluxo/novo')) { history.replaceState(null, '', `#/n/${N()}/automacao/fluxo/${f.id}`); } fxRedesenha();
  } catch (e) { aviso(msgErro(e), true); } finally { b.disabled = false; }
}
function fxLigar() {
  const fx = S.cache.fx; if (fx?.ed) fxRedesenha();
  const pg = $('.pg');
  pg.addEventListener('click', async ev => {
    const b = ev.target.closest('button,[data-fxed]'); if (!b || !S.cache.fx) return; const d = b.dataset;
    if (d.fxed) return fxGaveta(d.fxed);
    if (d.fxadd) return fxMenuAdd(b, d.fxadd);
    if (d.fxgatfoco !== undefined) return ($('#fxpal') || $('#fxgat'))?.focus();
    if (d.fxgdel !== undefined) { S.cache.fx.ed.arvore.gatilho.palavras.splice(+d.fxgdel, 1); return fxRedesenha(); }
    if (d.fxteste !== undefined) { S.cache.fx.ed.nome = $('#fxnome')?.value || S.cache.fx.ed.nome; S.cache.fx.teste = !S.cache.fx.teste; fxSimZera(); fxRedesenha(); return $('#fxceltxt')?.focus(); }
    if (d.fxsimzera !== undefined) { fxSimZera(); return fxSimTela(); }
    if (d.fxsimop) return fxSimCliente(d.fxsimop);
    if (d.fxsalvar !== undefined) return fxSalvar(b);
    if (d.fxdel) { const f = S.cache.fx.fluxos.find(x => x.id === d.fxdel); if (!confirm('Apagar o fluxo "' + (f?.nome || '') + '"? Ele para na hora em todos os computadores.')) return; b.disabled = true; try { await q(sb.from('fluxos').delete().eq('id', d.fxdel).eq('negocio_id', N())); aviso('Fluxo apagado.'); render(); } catch (e) { b.disabled = false; aviso(msgErro(e), true); } }
  });
  pg.addEventListener('change', async ev => { const t = ev.target, d = t.dataset;
    if (t.id === 'fxgat') { S.cache.fx.ed.arvore.gatilho.tipo = t.value; fxSimZera(); return fxRedesenha(); }
    if (t.id === 'fxativo') { S.cache.fx.ed.ativo = t.checked; return; }
    if (d.fxliga) { const f = S.cache.fx.fluxos.find(x => x.id === d.fxliga); if (t.checked && f) { const pr = fxProblemas(f.desenho?.arvore || { gatilho: {}, passos: [] }); if (pr.length) { t.checked = false; return aviso('Não dá pra ligar: ' + pr[0], true); } }
      try { await q(sb.from('fluxos').update({ ativo: t.checked, atualizado_em: new Date().toISOString() }).eq('id', d.fxliga)); aviso(t.checked ? 'Fluxo ligado.' : 'Fluxo parado.'); render(); } catch (e) { t.checked = !t.checked; aviso(msgErro(e), true); } }
    if (d.fxia) { try { const r = await rpc('negocio_ajustes', { _negocio: N(), _d: { [d.fxia]: t.checked } }); S.neg = { ...S.neg, ...r }; aviso(t.checked ? 'Ligado.' : 'Desligado.'); } catch (e) { t.checked = !t.checked; aviso(msgErro(e), true); } }
  });
  pg.addEventListener('input', ev => { if (ev.target.id === 'fxnome' && S.cache.fx?.ed) S.cache.fx.ed.nome = ev.target.value; });
  pg.addEventListener('keydown', ev => { if (ev.target.id === 'fxpal' && (ev.key === 'Enter' || ev.key === ',')) { ev.preventDefault(); const v = ev.target.value.trim(); if (!v) return; const pl = S.cache.fx.ed.arvore.gatilho.palavras = S.cache.fx.ed.arvore.gatilho.palavras || []; if (!pl.some(x => fxNorm(x) === fxNorm(v))) pl.push(v.slice(0, 40)); fxRedesenha(); $('#fxpal')?.focus(); } });
  pg.addEventListener('submit', ev => { if (ev.target.id !== 'fxcelf') return; ev.preventDefault(); const i = $('#fxceltxt'), t = i.value; i.value = ''; fxSimCliente(t); setTimeout(() => $('#fxceltxt')?.focus(), 0); });
}

TELAS.instagram = async (sub) => {
  if (sub[0] === 'concorrentes') { history.replaceState(null, '', `#/n/${N()}/concorrentes`); setTimeout(render); return ''; } // endereço antigo
  const r = S.neg.redes || {};
  return (r.instagram_account_id ? await ciCaixa('social') : '') + await igNumeros(r);
};
async function igNumeros(r) {
  if (!r.instagram_account_id) return `<div class="card cp"><h2>Instagram não conectado</h2><p class="mute">Conecte o Instagram do negócio pelo Zernio pra ver números, automações e agendar posts.</p>${S.admin ? `<a class="btn pri" href="#/n/${N()}/config/instagram">Conectar agora</a>` : ''}</div>`;
  noFundo('metricas', () => Promise.all([zernio('metricas'), zernio('automacoes_numeros')]));
  const semana = (() => { const d = new Date(); const dia = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dia); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); })();
  const [dias, extras, autos] = await Promise.all([
    q(sb.from('metricas_dia').select('*').eq('negocio_id', N()).order('dia', { ascending: false }).limit(30)),
    q(sb.from('metricas_extras').select('*').eq('negocio_id', N())),
    q(sb.from('automacoes').select('*').eq('negocio_id', N()).order('id'))]);
  const entradas = await q(sb.from('instagram_entrada').select('*').eq('negocio_id', N()).neq('status', 'ignorada').order('criado_em', { ascending: false }).limit(30));
  const ex = k => (extras.find(x => x.chave === k) || {}).dados || {};
  const tot = ex('totais_30d'), seg = dias.map(d => d.seguidores).reverse(), atual = dias.find(d => d.seguidores != null)?.seguidores;
  const ganhos = dias.reduce((a, d) => a + (Number(d.bruto?.ganhos) || 0), 0);
  const slots = (ex('melhor_horario').slots || []).filter(x => x.post_count > 0).sort((a, b) => b.avg_engagement - a.avg_engagement).slice(0, 3);
  const fmt = (ex('por_formato').itens || []).slice().sort((a, b) => b.value - a.value);
  const anuncio = (fmt.find(f => f.dimension === 'AD') || {}).value || 0;
  const ult = dias[0]?.lido_em;
  S.cache.autos = autos;
  return `<div class="row" style="justify-content:space-between"><span class="mute small">@${esc(r.instagram_usuario)}${ult ? ' · números de ' + esc(quando(ult)) : ''}</span><button class="btn sm" data-igatual>Atualizar</button></div>
  <div class="g4"><div class="card kpi"><b>${fN(atual)}</b><span>seguidores</span></div><div class="card kpi"><b>${fN(tot.reach)}</b><span>alcançadas em 30 dias</span></div>
    <div class="card kpi"><b>${fN(tot.views)}</b><span>visualizações em 30 dias</span></div><div class="card kpi"><b>${fN((tot.profile_links_taps || 0) + (tot.website_clicks || 0))}</b><span>cliques no link</span></div></div>
  <div class="card"><div class="ch"><h2>Atendimento no Instagram</h2><span class="mute small">Direct e comentários respondidos pela atendente com o PC ligado</span></div>
    <div class="lista">${igPessoas(entradas)}</div></div>
  <div class="g2"><div class="card"><div class="ch"><h2>Crescimento</h2></div><div class="cp">${seg.filter(x => x != null).length > 1 ? linhaSeg(seg) : `<div class="vazio">${atual != null ? 'Hoje: ' + fN(atual) + ' seguidores. ' : ''}O Instagram não entrega o histórico de seguidores pra trás; o gráfico vai enchendo dia a dia a partir da conexão.${tot.seguiram != null ? ' Nos últimos 30 dias: +' + fN(tot.seguiram) + ' novos, ' + fN(tot.deixaram || 0) + ' deixaram de seguir.' : ''}</div>`}</div></div>
    <div class="card"><div class="ch"><h2>O que mais funciona</h2></div><div class="lista">${fmt.map(f => `<div class="li"><div class="grow">${esc({ REELS: 'Reels', FEED: 'Posts e carrosséis', POST: 'Posts e carrosséis', STORY: 'Stories', CAROUSEL_CONTAINER: 'Carrossel', AD: 'Anúncios' }[f.dimension] || f.dimension)}</div><b>${fN(f.value)}</b><span class="mute small">visualizações</span></div>`).join('') || '<div class="vazio">Sem dados por formato ainda.</div>'}
      ${slots.length ? `<div class="li"><div class="grow"><b>Melhores horários</b><div class="mute small">${slots.map(x => esc(horaLocal(x.day_of_week, x.hour, S.neg.fuso))).join(' · ')}</div></div></div>` : ''}</div></div></div>
  `;
}

/* ═════════ Concorrentes (dono, 16/12/2026), tela própria em Marketing ═════════
   Vale pra todo negócio, de qualquer ramo. Na 1ª vez a IA faz perguntas DO RAMO da pessoa, uma por vez (dá pra não
   responder); depois o Claude do PC pesquisa na internet, o sistema lê os perfis reais no Instagram e sai a análise.
   Tudo fica em concorrentes_pesquisa; as regras da IA ficam no banco (textos concorrentes_*). */
let CC = null; // { neg, linha, canal, relogio, desde }
const ccNaTela = () => S.neg && rota()[2] === 'concorrentes' && rota()[1] === N();
// Se o computador do atendimento não responder, as perguntas saem daqui mesmo, já com o ramo e os serviços do negócio
function ccReserva() {
  const m = S.neg.marca || {}, ramo = (m.sub || m.nicho || 'seu ramo').toLowerCase(), serv = ((S.neg.site || {}).servicos || []).map(x => Array.isArray(x) ? x[0] : x?.nome || x).filter(x => typeof x === 'string' && x).slice(0, 3);
  return { abertura: 'Vou te fazer 5 perguntas rápidas pra achar os concorrentes certos.', perguntas: [
    { pergunta: `Quem são seus concorrentes em ${ramo}? Pode mandar o nome, o @ ou o link do Instagram.`, exemplo: 'Ex.: @perfil ou o link' },
    { pergunta: 'Com quem seus clientes mais comparam você, e no quê?', exemplo: 'Ex.: comparam o preço' },
    { pergunta: serv.length ? `O que você mais quer vender: ${serv.join(', ')}? Quem já vende bem isso?` : 'O que você mais quer vender hoje? Quem já vende bem isso?', exemplo: serv[0] ? 'Ex.: ' + serv[0] : '' },
    { pergunta: `Até onde você atende${m.cidade ? ', só ' + m.cidade + ' ou também as cidades vizinhas' : ''}?`, exemplo: 'Ex.: a cidade e as vizinhas' },
    { pergunta: `Tem algum perfil de ${ramo} que você admira, mesmo de longe? Por quê?`, exemplo: 'Ex.: gosto dos vídeos dele' }] };
}
async function ccLer() { return (await q(sb.from('concorrentes_pesquisa').select('*').eq('negocio_id', N()).limit(1)))[0] || null; }
function ccOuvir() {
  if (CC.canal) return; const neg = N(), meu = CC;
  CC.canal = sb.channel('conc-' + neg).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'concorrentes_pesquisa', filter: 'negocio_id=eq.' + neg }, x => { if (CC === meu) ccChegou(x.new); }).subscribe();
}
function ccSoltar() { if (!CC) return; clearTimeout(CC.relogio); if (CC.canal) { try { sb.removeChannel(CC.canal); } catch { /* fechado */ } } CC = null; }
function ccChegou(l) {
  if (!l || !CC || !ccNaTela()) return; const a = CC.linha || {};
  // respondendo: a linha daqui é a mais nova; só interessa quando as perguntas chegam
  if (a.situacao === 'perguntas' && l.situacao === 'perguntas' && ((a.respostas || []).length || (a.perguntas || []).length)) return;
  const mudou = a.situacao !== l.situacao, igual = !mudou && a.etapa === l.etapa && (a.achados || []).length === (l.achados || []).length && (a.perguntas || []).length === (l.perguntas || []).length;
  CC.linha = { ...a, ...l }; if (mudou && (l.situacao === 'pronto' || l.situacao === 'erro')) return render(); if (!igual) ccDesenhar();
}
// Enquanto espera (tela aberta), confere também por fora do tempo real: computador desligado ou extensão antiga
function ccVigiar() {
  clearTimeout(CC.relogio); const meu = CC, l = CC.linha || {};
  const esperando = l.situacao === 'pesquisando' || (l.situacao === 'perguntas' && !(l.perguntas || []).length); if (!esperando) return;
  CC.relogio = setTimeout(async () => {
    if (CC !== meu || !ccNaTela()) return;
    try { const n = await ccLer(); if (CC !== meu || !ccNaTela()) return; if (n) ccChegou(n);
      const c = CC?.linha; if (CC !== meu || !c) return; const passou = Date.now() - CC.desde;
      if (c.situacao === 'perguntas' && !(c.perguntas || []).length && passou > 40e3) { const rv = ccReserva(); CC.linha = { ...c, ...rv }; await q(sb.from('concorrentes_pesquisa').update(rv).eq('negocio_id', N())); return ccDesenhar(); }
      if (c.situacao === 'pesquisando' && c.pedido) { const p = (await q(sb.from('pedidos_ia').select('status,erro').eq('id', c.pedido)))[0]; if (CC !== meu) return;
        const antes = CC.nota; CC.nota = p && ['pronto', 'erro'].includes(p.status) ? 'versao' : p?.status === 'novo' && Date.now() - Date.parse(c.atualizado_em) > 25e3 ? 'desligado' : Date.now() - Date.parse(c.atualizado_em) > 12 * 60e3 ? 'parou' : '';
        if (antes !== CC.nota) ccDesenhar(); }
    } catch { /* tenta de novo já já */ }
    if (CC === meu) ccVigiar(); }, 8000);
}
// Posts do concorrente em ranking de engajamento (curtidas + comentários pesam mais + visualizações do Reels); o 1º grande
const ccNota = p => (p.curtidas || 0) + 3 * (p.comentarios || 0) + Math.round((p.views || 0) / 20);
function ccRanking(posts) {
  const r = posts.filter(p => p.thumb).sort((a, b) => ccNota(b) - ccNota(a)); if (!r.length) return '';
  const nums = p => [p.curtidas != null ? fN(p.curtidas) + ' curtidas' : 'curtidas ocultas', fN(p.comentarios || 0) + ' comentários', p.views ? fN(p.views) + ' visualizações' : ''].filter(Boolean).join(' · ');
  const TP = { reels: 'Reels', carrossel: 'Carrossel', video: 'Vídeo', foto: 'Foto' }, [t, ...resto] = r;
  return `<a class="cc-1" href="${esc(t.url || '#')}" target="_blank" rel="noopener"><div class="cc-1-img"><img src="${esc(t.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.cc-1').remove()"><span class="cc-1-tag">Mais engajado</span></div>
    <div class="cc-1-txt"><b>${nums(t)}</b><span class="mute small">${TP[t.tipo] || 'Post'}${t.quando ? ' · ' + esc(quando(t.quando)) : ''}</span><span class="small">${esc((t.legenda || '').slice(0, 140))}${(t.legenda || '').length > 140 ? '...' : ''}</span><span class="small cc-ver">Ver no Instagram</span></div></a>
    ${resto.length ? `<div class="cc-rank">${resto.map((p, i) => `<a href="${esc(p.url || '#')}" target="_blank" rel="noopener" title="${esc(nums(p))}"><img src="${esc(p.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><i>${i + 2}º</i><span>${p.curtidas != null ? fN(p.curtidas) : '–'} · ${fN(p.comentarios || 0)}</span></a>`).join('')}</div>` : ''}`;
}
TELAS.concorrentes = async () => {
  if (CC && CC.neg !== N()) ccSoltar();
  CC = CC || { neg: N(), desde: Date.now() };
  let l = await ccLer();
  if (!l || (l.situacao === 'perguntas' && !(l.perguntas || []).length)) { CC.desde = Date.now(); l = await rpc('concorrentes_comecar', { _negocio: N() }); }
  CC.linha = l; CC.nota = ''; ccOuvir();
  // o analista de concorrência fica em cima (menos durante as perguntas da 1ª vez)
  const chat = l.situacao === 'perguntas' ? '' : await ciCaixa('concorrencia');
  if (l.situacao === 'pronto') return chat + await ccPronto(l);
  return chat + '<div id="cc-tela"></div>';
};
function ccDesenhar() {
  const box = document.getElementById('cc-tela'); if (!box || !CC) return; const l = CC.linha;
  box.innerHTML = l.situacao === 'pesquisando' ? ccPesquisando(l) : l.situacao === 'erro' ? ccErro(l) : ccChat(l);
  const m = box.querySelector('.ci-msgs'); if (m) m.scrollTop = m.scrollHeight;
  const t = box.querySelector('textarea'); if (t) { if (window.innerWidth > 860) t.focus();
    t.oninput = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; };
    t.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); box.querySelector('[data-ccenvia]').click(); } }; }
  ccVigiar();
}
function ccChat(l) {
  const ps = l.perguntas || [], rs = l.respostas || [], k = rs.length, p = ps[k];
  const ia = t => `<div class="ci-m ia"><div class="ci-b">${esc(t)}</div></div>`;
  const msgs = (ps.length ? ia(l.abertura || 'Vou te fazer algumas perguntas rápidas pra achar os concorrentes certos.') : '')
    + rs.map(r => ia(r.pergunta) + `<div class="ci-m eu"><div class="ci-b ${r.resposta ? '' : 'cc-pulou'}">${esc(r.resposta || 'Prefiro não responder')}</div></div>`).join('')
    + (p ? ia(p.pergunta) : !ps.length ? '<div class="ci-m ia"><div class="ci-b ci-pensando"><span></span><span></span><span></span> Preparando as perguntas do seu negócio...</div></div>' : '');
  return `<div class="card ci cc-chat"><div class="ci-top"><span class="ci-av">${ic('lupa')}</span><div class="grow"><b>Vamos conhecer seus concorrentes</b><small class="mute">${ps.length ? `Pergunta ${Math.min(k + 1, ps.length)} de ${ps.length}` : 'Responda o que quiser; depois a IA pesquisa'}</small></div></div>
    ${ps.length ? `<div class="cc-barra"><i style="width:${Math.round(k / ps.length * 100)}%"></i></div>` : ''}
    <div class="ci-msgs">${msgs}</div>
    ${p ? `<div class="ci-envio"><textarea id="cc-txt" rows="1" maxlength="1000" placeholder="${esc(p.exemplo || 'Escreva sua resposta ou mande um link')}" aria-label="Sua resposta"></textarea><button class="btn pri" data-ccenvia aria-label="Enviar">${ic('send')}</button></div>` : ''}
    <div class="cc-pe">${p ? '<button class="btn" data-ccpula>Prefiro não responder</button>' : '<span></span>'}<button class="btn cc-link" data-ccja>Pular tudo e pesquisar agora</button></div></div>`;
}
async function ccResponder(resposta, b) {
  const l = CC.linha, p = (l.perguntas || [])[(l.respostas || []).length]; if (!p || CC.gravando) return;
  CC.gravando = true; if (b) b.disabled = true;
  try {
    const respostas = [...(l.respostas || []), { pergunta: p.pergunta, resposta: resposta || null }];
    await q(sb.from('concorrentes_pesquisa').update({ respostas, atualizado_em: new Date().toISOString() }).eq('negocio_id', N()));
    CC.linha = { ...l, respostas };
    if (respostas.length >= l.perguntas.length) await ccPesquisar(); else ccDesenhar();
  } finally { if (CC) CC.gravando = false; if (b?.isConnected) b.disabled = false; }
}
async function ccPesquisar() {
  const l = await rpc('concorrentes_pesquisar', { _negocio: N() }); CC.linha = l; CC.nota = ''; CC.desde = Date.now();
  if (document.getElementById('cc-tela')) ccDesenhar(); else await render();
}
function ccPesquisando(l) {
  const ig = !!(S.neg.redes || {}).instagram_account_id;
  const passos = [['internet', 'Procurando no Google e na internet'], ...(ig ? [['instagram', 'Olhando os perfis no Instagram']] : []), ['analise', 'Escrevendo a análise']];
  const onde = passos.findIndex(x => x[0] === l.etapa), at = l.etapa === 'instagram' && !ig ? 1 : onde;
  const nota = { desligado: 'O computador do atendimento não respondeu ainda. Abra o WhatsApp Web nele com a extensão ligada: a pesquisa começa sozinha, pode sair desta tela.', versao: 'A extensão do computador do atendimento está numa versão antiga. Atualize pelo botão que aparece no WhatsApp Web e tente de novo.', parou: 'A pesquisa parou no meio do caminho. Tente de novo.' }[CC.nota];
  return `<div class="card cc-busca"><div class="cc-cena" aria-hidden="true">${Array.from({ length: 6 }, (_, i) => `<div class="cc-fig" style="--i:${i}"><i></i><span></span><span></span></div>`).join('')}<div class="cc-lupa">${ic('lupa')}</div></div>
    <h2>Pesquisando seus concorrentes</h2><p class="mute small">Leva uns 2 minutos. Pode sair desta tela que a pesquisa continua.</p>
    <div class="cc-passos" role="status">${passos.map((x, i) => `<div class="${i < at ? 'ok' : i === Math.max(at, 0) && !nota ? 'on' : ''}"><em>${i < at ? ic('check') : ''}</em>${x[1]}</div>`).join('')}</div>
    ${(l.achados || []).length ? `<div class="cc-achados">${l.achados.map((p, i) => `<span class="pill" style="--i:${i}">@${esc(p)}</span>`).join('')}</div>` : ''}
    ${nota ? `<div class="aviso ${CC.nota === 'desligado' ? '' : 'r'}">${nota}</div>${CC.nota === 'desligado' ? '' : '<button class="btn pri" data-ccja>Tentar de novo</button>'}` : ''}</div>`;
}
const ccErro = l => `<div class="card cp cc-errado"><h2>A pesquisa não terminou</h2><p class="mute" style="margin:6px 0 14px">${esc(String(l.erro || 'Algo deu errado').replace(/^./, c => c.toUpperCase()))}.</p><div class="row"><button class="btn pri" data-ccja>Tentar de novo</button><button class="btn" data-ccrefaz>Responder as perguntas de novo</button></div></div>`;
async function ccPronto(l) {
  const [refs, conc, dia] = await Promise.all([
    q(sb.from('concorrentes_ref').select('*').eq('negocio_id', N()).order('id')),
    q(sb.from('concorrentes').select('*').eq('negocio_id', N()).gte('semana', new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10)).order('semana', { ascending: false }).order('id')),
    q(sb.from('metricas_dia').select('seguidores').eq('negocio_id', N()).not('seguidores', 'is', null).order('dia', { ascending: false }).limit(1))]);
  const eu = dia[0]?.seguidores, an = l.analise || {}, ig = !!(S.neg.redes || {}).instagram_account_id;
  const deles = new Map((an.concorrentes || []).map(x => [x.perfil, x])), ideia = new Map(); conc.forEach(c => { if (c.ideia && !ideia.has(c.perfil)) ideia.set(c.perfil, c); });
  const TIPO = { local: 'Da sua cidade', regiao: 'Da região', referencia: 'Referência' };
  const cart = c => { const d = c.dados || {}, m = d.melhor, a = deles.get(c.perfil), pq = c.pesquisa || {}, g = pq.google, lido = c.lido_em && !c.erro, idc = ideia.get(c.perfil);
    return `<div class="card cc"><div class="cc-top">${d.foto ? `<img class="cc-av" src="${esc(d.foto)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : `<span class="cc-av">${esc(c.perfil[0].toUpperCase())}</span>`}
      <div class="grow cc-quem"><a href="https://instagram.com/${esc(c.perfil)}" target="_blank" rel="noopener"><b>@${esc(c.perfil)}</b></a><small class="mute">${esc(d.nome || pq.nome || '')}${pq.cidade ? (d.nome || pq.nome ? ' · ' : '') + esc(pq.cidade) : ''}</small></div>
      ${ig ? `<button class="btn sm" data-ccler="${c.id}">Atualizar</button>` : ''}<button class="btn sm" data-ccdel="${c.id}" aria-label="Tirar">${ic('x')}</button></div>
      ${lido && d.seguidores != null && d.seguidores < 1000 ? '<div class="aviso small">Menos de 1.000 seguidores: fica fora da análise.</div>' : ''}
      ${lido ? ccRanking(d.posts || []) : ''}
      ${c.origem === 'dono' || pq.tipo || g ? `<div class="cc-tags">${c.origem === 'dono' ? '<span class="pill g">Você que indicou</span>' : ''}${TIPO[pq.tipo] ? `<span class="pill">${TIPO[pq.tipo]}</span>` : ''}${g ? `<${g.link ? `a href="${esc(g.link)}" target="_blank" rel="noopener"` : 'span'} class="pill">Google ${esc(String(g.nota).replace('.', ','))}${g.avaliacoes ? ' · ' + fN(g.avaliacoes) + ' avaliações' : ''}</${g.link ? 'a' : 'span'}>` : ''}</div>` : ''}
      ${a?.fazendo ? `<div class="cc-txt"><small>O que está fazendo</small>${esc(a.fazendo)}</div>` : ''}
      ${a?.funciona ? `<div class="cc-txt"><small>O que dá certo pra ele</small>${esc(a.funciona)}</div>` : ''}
      ${lido ? `<div class="cc-nums"><div><b>${fN(d.seguidores)}</b><span>seguidores</span></div><div><b>${fN(d.media_curtidas)}</b><span>curtidas por post</span></div><div><b>${fN(d.media_comentarios)}</b><span>comentários por post</span></div><div><b>${d.posts_por_semana != null ? String(d.posts_por_semana).replace('.', ',') : '–'}</b><span>posts por semana</span></div></div>
      ${eu && d.seguidores ? `<div class="mute small">${d.seguidores > eu ? 'Tem ' + fN(d.seguidores - eu) + ' seguidores a mais que você' : 'Você tem ' + fN(eu - d.seguidores) + ' seguidores a mais'}</div>` : ''}` : c.erro ? `<div class="mute small">Números não lidos: ${esc(c.erro)}</div>` : ''}
      ${!a && c.nota ? `<div class="cc-txt"><small>Por que acompanhar</small>${esc(c.nota)}</div>` : ''}
      ${idc || a?.ideia ? `<div class="cc-nota"><small>Ideia pra você</small>${esc(idc?.ideia || a.ideia)}${idc ? `<div><button class="btn sm" data-ideia="${idc.id}">Pedir post com essa ideia</button></div>` : ''}</div>` : ''}
      ${lido ? `<div class="mute small">números de ${esc(quando(c.lido_em))}</div>` : ''}</div>`; };
  const lista = (t, v, cls = '') => v?.length ? `<div class="card cp cc-col ${cls}"><h2>${t}</h2><ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const soltas = [...ideia.values()].filter(c => !refs.some(x => x.perfil === c.perfil));
  return `<div class="row cc-cab"><span class="mute small grow">Pesquisa de ${esc(quando(l.feito_em))}</span><button class="btn sm" data-ccrefaz>Refazer as perguntas</button><button class="btn sm pri" data-ccja>${ic('lupa')}Pesquisar de novo</button></div>
  ${an.resumo ? `<div class="card cp cc-resumo"><h2>Como está a concorrência</h2><p>${esc(an.resumo)}</p></div>` : ''}
  <div class="cc-cols">${lista('O que eles estão fazendo', an.comuns)}${lista('O que ninguém faz', an.falta)}${lista('Faça esta semana', an.fazer, 'on')}</div>
  ${!ig ? `<div class="aviso">O Instagram do negócio não está conectado, então a análise usou só o que está na internet, sem os números dos posts.${S.admin ? ` <a href="#/n/${N()}/config/instagram">Conectar agora</a>` : ''}</div>` : ''}
  ${refs.some(c => /login do Instagram|botão do Facebook/.test(c.erro || '')) ? `<div class="aviso r">O Zernio diz que o Instagram deste negócio foi ligado pelo login do Instagram, e assim a Meta não deixa ler outros perfis. Ligar a página do Facebook separada não resolve: o próprio Instagram tem que ser religado escolhendo Facebook.${S.admin ? ` <a class="btn sm pri" href="#/n/${N()}/config/instagram">Religar o Instagram pelo Facebook</a>` : ' Peça pro administrador religar.'} Depois toque em "Atualizar números".</div>` : ''}
  ${refs.length ? `<div class="row" style="justify-content:space-between"><h2>Seus concorrentes <span class="mute small">${refs.length}</span></h2>${ig ? '<button class="btn sm" data-ccler="">Atualizar números</button>' : ''}</div><div class="cc-grade">${refs.map(cart).join('')}</div>` : ''}
  ${soltas.length ? `<div class="card"><div class="ch"><h2>Mais ideias da semana</h2></div><div class="lista">${soltas.map(c => `<div class="li"><div class="grow"><b>@${esc(c.perfil)}</b><div class="small">${esc(c.ideia)}</div></div><button class="btn sm" data-ideia="${c.id}">Pedir post</button></div>`).join('')}</div></div>` : ''}
  <div class="card cp"><h2>Acompanhar outro perfil</h2><p class="mute small" style="margin:4px 0 12px">Coloque o @ de alguém que você admira, da sua cidade ou de fora. Ele entra na próxima pesquisa.</p>
    <form class="form" id="fconc"><div class="g2"><label class="fld">@ do perfil<input name="perfil" placeholder="@perfil" required autocomplete="off"></label><label class="fld">O que você gosta nele (opcional)<input name="nota" maxlength="400" placeholder="Ex.: os vídeos mostrando o serviço"></label></div><div><button class="btn">${ic('plus')}Adicionar</button></div></form></div>`;
}

function igPessoas(entradas) {
  if (!entradas.length) return '<div class="vazio">Nenhum Direct ou comentário ainda. Eles chegam aqui depois que o Instagram estiver conectado.</div>';
  const g = new Map(); entradas.forEach(e => { const k = e.tipo + ':' + e.autor; if (!g.has(k)) g.set(k, []); g.get(k).push(e); });
  const ST = { respondida: ['g', 'Respondido'], pergunta: ['a', 'Esperando você'], passou: ['a', 'Passou pra você'], erro: ['r', 'Não respondeu'], nova: ['', 'Chegou agora'] };
  return [...g.entries()].map(([k, l]) => { const e = l[0], st = ST[e.status] || ['', e.status], ab = S.abertos.has('ig:' + k);
    const link = e.tipo === 'dm' ? `https://ig.me/m/${encodeURIComponent(e.autor)}` : `https://instagram.com/${encodeURIComponent(e.autor)}`;
    return `<div class="ige ${ab ? 'on' : ''}"><button class="ige-l" data-igabre="${esc(k)}" aria-expanded="${ab}"><div class="av">${esc(String(e.autor || '?')[0].toUpperCase())}</div>
      <span class="ige-quem"><b>${esc(e.nome || '@' + e.autor)}</b><small class="mute">${e.tipo === 'dm' ? 'Direct' : 'Comentário'} · ${esc(quando(e.criado_em))}${l.length > 1 ? ' · ' + l.length + ' mensagens' : ''}</small></span><span class="pill ${st[0]}">${st[1]}</span></button>
      ${ab ? `<div class="ige-c"><div class="ige-msg"><small>${esc(e.nome || '@' + e.autor)}</small>${esc(e.texto)}</div>${e.resposta ? `<div class="ige-resp"><small>Resposta da atendente</small>${esc(e.resposta)}</div>` : ''}${e.erro ? `<div class="aviso r small">${esc(e.erro)}</div>` : ''}
        ${['passou', 'erro', 'pergunta'].includes(e.status) ? `<div class="envio"><input id="igens_${e.id}" placeholder="Ensine a atendente o que responder nesse caso"><button class="btn" data-igens="${e.id}">Ensinar</button></div>` : ''}
        <a class="btn sm" href="${link}" target="_blank" rel="noopener">${ic('ig')}${e.tipo === 'dm' ? 'Ver a conversa toda no Instagram' : 'Abrir no Instagram'}</a></div>` : ''}</div>`; }).join('');
}

/* ═════════ IAs que conversam (dono, 16/12/2026): Designer de posts e Social media ═════════
   O dono escreve (e manda foto ou link de pasta); a conversa fica em chats_ia; o Claude do computador do
   atendimento (extensão) responde. O designer entrega o post em HTML; o painel mostra igual ao Instagram e,
   ao mandar pra aprovação, vira PNG aqui mesmo e entra em "Posts para aprovar". A social media propõe ações
   (agendar, mudar legenda, automação...) que só acontecem quando o dono confirma. */
const CI = {
  designer: { nome: 'Designer de posts', sub: 'Peça um post. Pode mandar foto ou o link de uma pasta do Google Drive.', ph: 'Ex.: carrossel com 5 dicas de cuidado com a pele no verão, usando essas fotos', espera: 'O designer está trabalhando. O plano sai rápido; criar os cards pode levar até 4 minutos.' },
  concorrencia: { nome: 'Analista de concorrência', sub: 'Mande um @ pra ele analisar, peça concorrentes novos ou ideias de post com base neles.', ph: 'Ex.: analisa o @perfil, ou: me dá 3 ideias de carrossel com base nos concorrentes', espera: 'O analista está olhando os concorrentes...' },
  pagina: { nome: 'Especialista em página de vendas', sub: 'Peça mudanças e veja na hora ao lado. Pode mandar fotos e vídeos: o sistema deixa leve sozinho.', ph: 'Ex.: troca a foto do topo por essa, deixa o botão maior, coloca a seção de avaliações', espera: 'Montando a página. Pode levar alguns minutos; ela aparece ao lado quando ficar pronta.' },
  social: { nome: 'Social media', sub: 'Ela cuida do Instagram: agenda posts, cria automação, analisa os números.', ph: 'Ex.: agenda os posts aprovados nos melhores horários da semana', espera: 'A social media está pensando...' } };
const CI_EST = {}; // agente -> { chat, enviando, canal, relogio, anexos: [] }
async function ciCarregar(ag) {
  const e = CI_EST[ag] = CI_EST[ag] || { anexos: [] };
  if (!e.chat || e.neg !== N()) { e.neg = N(); e.chat = (await q(sb.from('chats_ia').select('*').eq('negocio_id', N()).eq('agente', ag).order('atualizado_em', { ascending: false }).limit(1)))[0] || null; }
  if (e.chat && !e.enviando && (e.chat.mensagens || []).slice(-1)[0]?.de === 'eu') {
    const ab = await q(sb.from('pedidos_ia').select('id').eq('negocio_id', N()).eq('tipo', 'chat').in('status', ['novo', 'fazendo']).eq('contexto->>chat', String(e.chat.id)).gte('criado_em', new Date(Date.now() - 15 * 60e3).toISOString()).limit(1)).catch(() => []);
    if (ab.length) e.enviando = true;
  }
  ciOuvir(ag); return e;
}
function ciOuvir(ag) {
  const e = CI_EST[ag]; if (!e.chat || e.canalId === e.chat.id) return;
  if (e.canal) { try { sb.removeChannel(e.canal); } catch { /* fechado */ } }
  e.canalId = e.chat.id;
  e.canal = sb.channel('chat-' + e.chat.id).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chats_ia', filter: 'id=eq.' + e.chat.id }, x => {
    e.chat = x.new; const ult = (e.chat.mensagens || []).slice(-1)[0]; if (ult?.de === 'ia') { e.enviando = false; clearTimeout(e.relogio); } ciDesenhar(ag); }).subscribe();
}
async function ciCaixa(ag) {
  const e = await ciCarregar(ag), c = CI[ag];
  if (ag === 'social') { [e.posts, e.autos] = await Promise.all([q(sb.from('posts').select('id,titulo').eq('negocio_id', N()).order('id', { ascending: false }).limit(60)), q(sb.from('automacoes').select('id,nome').eq('negocio_id', N()))]); }
  return `<div class="card ci" id="ci-${ag}" data-ag="${ag}"><div class="ci-top"><span class="ci-av">${ic(ag === 'designer' ? 'layout' : ag === 'concorrencia' ? 'lupa' : ag === 'pagina' ? 'globo' : 'ig')}</span><div class="grow"><b>${c.nome}</b><small class="mute">${c.sub}</small></div>${e.chat?.mensagens?.length ? '<button class="btn sm" data-cinova>Nova conversa</button>' : ''}</div>
    <div class="ci-msgs" id="ci-msgs-${ag}"></div>
    <div class="ci-anexos" id="ci-anx-${ag}"></div>
    <div class="ci-envio"><label class="btn ci-clip" title="${ag === 'pagina' ? 'Mandar foto ou vídeo' : 'Mandar foto'}">${ic('plus')}<input type="file" accept="${ag === 'pagina' ? 'image/*,video/*' : 'image/*'}" multiple hidden data-cifoto></label><textarea id="ci-txt-${ag}" rows="1" placeholder="${esc(c.ph)}"></textarea><button class="btn pri" data-cienvia aria-label="Enviar">${ic('send')}</button></div></div>`;
}
function ciDesenhar(ag) {
  const e = CI_EST[ag], box = document.getElementById('ci-msgs-' + ag); if (!box || !e) return;
  const msgs = e.chat?.mensagens || [];
  const html = msgs.map((m, k) => {
    if (m.de === 'eu') return `<div class="ci-m eu"><div class="ci-b">${esc(m.mostrar || m.texto || '')}${(m.anexos || []).length ? `<div class="ci-fts" data-civgrupo>${m.anexos.map(u => ehVideo(u) ? `<video src="${esc(u)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(u)}" alt="" data-civer role="button">`).join('')}</div>` : ''}${(m.instagram || []).length ? `<small class="ci-ig">Visto no Instagram: ${m.instagram.map(esc).join(', ')}</small>` : ''}</div></div>`;
    if (m.erro) return `<div class="ci-m ia"><div class="ci-b erro">Não deu certo: ${esc(m.erro)}<div><button class="btn sm" data-cirefaz>Tentar de novo</button></div></div></div>`;
    return `<div class="ci-m ia"><div class="ci-b">${esc(m.texto || '').replace(/\n/g, '<br>')}</div>${(m.perguntas || []).length ? ciPerguntas(m.perguntas, k, msgs) : ''}${m.plano ? ciPlano(m.plano, k, msgs) : ''}${m.post ? ciPost(m.post, k, msgs) : ''}${m.pagina ? `<button class="btn sm ci-pv" data-pvver="${+m.pagina.versao}">${ic('globo')}Ver versão ${+m.pagina.versao}${m.pagina.titulo ? ': ' + esc(m.pagina.titulo) : ''}</button>` : ''}${(m.acoes || []).length ? `<div class="ci-acoes">${m.acoes.map((a, i) => ciAcao(a, k, i)).join('')}</div>` : ''}</div>`;
  }).join('');
  if (ag === 'pagina') pvChegou(msgs);
  box.innerHTML = (html || `<div class="ci-vazio mute small">${ag === 'pagina' ? 'Peça o que quer mudar na página. Ex.: "deixa o topo mais elegante", "usa essa foto no topo", "coloca as avaliações do Google". Cada mudança vira uma versão nova, e você escolhe qual fica no ar.' : ag === 'designer' ? 'Diga o post que você quer. Ex.: "uma arte da promoção de dezembro com essa foto" ou "carrossel explicando como funciona o procedimento".' : 'Pergunte ou peça. Ex.: "como foram meus posts esse mês?", "cria uma automação pra quem comentar AGENDA", "agenda os posts aprovados".'}</div>`)
    + (e.enviando ? `<div class="ci-m ia"><div class="ci-b ci-pensando"><span></span><span></span><span></span> ${esc(CI[ag].espera)}</div></div>` : '');
  box.scrollTop = box.scrollHeight;
  box.querySelectorAll('[data-cifr]').forEach(f => ciEncaixar(f));
  if (ag === 'designer' && !e.salvando) { const k = msgs.map((m, i) => m.post && !ciEhCapa(msgs, i) && !m.post.salvo && !m.post.erroSalvar && !(m.post.salvando && Date.now() - m.post.salvando < 5 * 60e3) ? i : -1).filter(i => i >= 0).pop(); if (k != null && k >= 0) setTimeout(() => ciSalvarPost(ag, k), 50); }
  const anx = document.getElementById('ci-anx-' + ag);
  if (anx) anx.innerHTML = (e.anexos || []).map((u, i) => `<span class="ci-anx">${ehVideo(u) ? `<video src="${esc(u)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(u)}" alt="">`}<button data-cianxdel="${i}" aria-label="Tirar">${ic('x')}</button></span>`).join('');
}
// Prévia do post do designer, igual ao Instagram, com cada card em HTML de verdade
const ciDoc = (css, card, st) => `<!doctype html><html><head><meta charset="utf-8">${css || ''}<style>html,body{margin:0;padding:0;overflow:hidden;width:1080px;height:${st ? 1920 : 1350}px;background:#fff}</style></head><body>${card}</body></html>`;
// Briefing do designer (igual à skill de carrossel): perguntas com opções pra tocar
function ciPerguntas(qs, k, msgs) {
  const respondida = msgs.slice(k + 1).some(m => m.de === 'eu');
  return `<div class="ci-perg" data-cipk="${k}">${qs.map((q, i) => `<div class="ci-q" data-ciq="${i}" data-varias="${q.varias ? 1 : 0}"><b>${esc(q.pergunta)}</b>${q.opcoes.length ? `<div class="ci-ops">${q.opcoes.map(o => `<button type="button" class="chip ci-op" data-ciop="${esc(o)}" ${respondida ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>` : ''}
    ${respondida ? '' : `<input class="ci-qtxt" placeholder="${q.opcoes.length ? 'Ou escreva outra coisa' : 'Sua resposta'}" maxlength="300">`}</div>`).join('')}
    ${respondida ? '' : `<div class="ci-post-ac"><button class="btn pri" data-ciresp="${k}">Responder</button><span class="mute small">pode deixar alguma em branco</span></div>`}</div>`;
}
// Capa pra aprovar: post de 1 card quando o roteiro aprovado tem mais cards (não vai pra aprovação, espera "Aprovar capa")
function ciEhCapa(msgs, k) { const p = msgs[k]?.post; if (!p || (p.cards || []).length !== 1) return false;
  for (let i = k - 1; i >= 0; i--) if (msgs[i].plano) return (msgs[i].plano.cards || []).length > 1; return false; }
// Plano do designer: todos os cards descritos, um por um, com o botão "Aprovar roteiro" (depois o sistema pesquisa as referências e o designer faz a capa)
function ciPlano(p, k, msgs) {
  const depois = msgs.slice(k + 1).some(m => m.de === 'eu' || m.post || m.plano);
  const n = p.cards.length, nome = p.tipo === 'carrossel' ? `Carrossel de ${n} cards` : p.tipo === 'stories' ? `Stories (${n})` : 'Arte';
  return `<div class="ci-plano"><div class="ci-plano-top"><b>${esc(p.titulo || 'Post')}</b><span class="pill">${nome}</span></div>
    <div class="ci-plano-g" data-civgrupo>${p.cards.map((c, i) => `<div class="ci-pc" data-civer role="button" tabindex="0"><span class="ci-pc-n">${i + 1}</span><b>${esc(c.titulo || 'Card ' + (i + 1))}</b><div>${esc(c.texto || '')}</div>${c.visual ? `<small class="mute">${esc(c.visual)}</small>` : ''}</div>`).join('')}</div>
    ${p.legenda ? `<div class="ci-pc-leg"><small class="mute">Legenda</small>${esc(p.legenda)}</div>` : ''}
    ${depois ? '' : `<div class="ci-post-ac"><button class="btn pri" data-cicriar="${k}">Aprovar roteiro</button><span class="mute small">ou peça uma mudança no roteiro aqui embaixo. Depois de aprovar, pesquiso 20 referências do mercado pra definir o design do carrossel inteiro e te mostro a capa primeiro.</span></div>`}</div>`;
}
// Post criado: todos os cards de uma vez; ele já vai sozinho pra "Posts para aprovar"
function ciPost(p, k, msgs = []) {
  const capa = ciEhCapa(msgs, k), capaOk = capa && msgs.slice(k + 1).some(m => m.de === 'eu');
  const st = p.tipo === 'stories', h = st ? 1920 : 1350;
  const cards = (p.urls || []).length ? p.urls.map((u, i) => `<div class="ci-card" data-civer role="button" tabindex="0"><span class="ci-pc-n">${i + 1}</span><img src="${esc(u)}" alt="Card ${i + 1}" loading="lazy"></div>`).join('')
    : p.cards.map((c, i) => `<div class="ci-card" data-civer role="button" tabindex="0"><span class="ci-pc-n">${i + 1}</span><div class="ci-fr" data-cifr="${h}"><iframe sandbox="allow-same-origin" loading="lazy" srcdoc="${esc(ciDoc(p.css, c, st))}" title="Card ${i + 1}"></iframe></div></div>`).join('');
  const est = capa ? (capaOk ? '<span class="pill">Capa</span>' : `<button class="btn pri" data-cicapa="${k}">Aprovar capa e criar o resto</button><span class="mute small">ou escreva aqui embaixo o que mudar na capa</span>`) : p.salvo ? `<span class="pill g">Está em Posts para aprovar</span><button class="btn sm" data-ciir>Ver lá embaixo</button>` : p.erroSalvar ? `<span class="aviso r small">${esc(p.erroSalvar)}</span><button class="btn sm" data-cisalva="${k}">Tentar de novo</button>` : '<span class="mute small ci-gerando">Montando as imagens e mandando pra aprovação...</span>';
  return `<div class="ci-pronto ${st ? 'st' : ''}"><div class="ci-plano-top"><b>${esc(p.titulo || 'Post')}</b><span class="pill">${capa ? 'Capa pra aprovar' : p.tipo === 'carrossel' ? p.cards.length + ' cards' : st ? 'Stories' : 'Arte'}</span></div>
    <div class="ci-cards" data-civgrupo>${cards}</div>${p.legenda ? `<div class="ci-pc-leg"><small class="mute">Legenda</small>${esc(p.legenda)}</div>` : ''}<div class="ci-post-ac">${est}</div></div>`;
}
// Tela cheia: toca num card (do plano, do post no chat ou da lista de aprovar) e abre grande, com setas pros outros
if (!window.__civDoc) { window.__civDoc = true; document.addEventListener('click', ev => { const v = ev.target.closest('.igp [data-civer]'); if (v && !ev.target.closest('button')) ciVerGrande(v); }); }
function ciVerGrande(el) {
  const grupo = el.closest('[data-civgrupo]'), itens = grupo ? [...grupo.querySelectorAll('[data-civer]')] : [el];
  let i = Math.max(0, itens.indexOf(el));
  const cx = document.createElement('div'); cx.className = 'tc'; document.body.appendChild(cx);
  const conteudo = it => { const img = it.tagName === 'IMG' ? it : it.querySelector('img'), fr = it.querySelector('iframe');
    const vid = it.querySelector('video'); if (vid) return `<video src="${esc(vid.currentSrc || vid.src)}" controls autoplay playsinline style="max-width:calc(100vw - 40px);max-height:calc(100vh - 110px)"></video>`;
    if (img) return `<img src="${esc(img.src)}" alt="">`;
    if (fr) { const h = +(it.querySelector('[data-cifr]')?.dataset.cifr || 1350); return `<div class="tc-fr" data-h="${h}"><iframe sandbox="allow-same-origin" srcdoc="${esc(fr.getAttribute('srcdoc'))}"></iframe></div>`; }
    return `<div class="tc-txt">${it.innerHTML}</div>`; };
  const encaixa = () => { const f = cx.querySelector('.tc-fr'); if (!f) return; const h = +f.dataset.h, W = innerWidth - 40, H = innerHeight - 110, s = Math.min(W / 1080, H / h);
    f.style.width = 1080 * s + 'px'; f.style.height = h * s + 'px'; f.querySelector('iframe').style.transform = `scale(${s})`; f.querySelector('iframe').style.height = h + 'px'; };
  const desenha = () => { cx.innerHTML = `<div class="tc-top"><span>${i + 1} de ${itens.length}</span><button class="tc-x" data-tcx aria-label="Fechar">${ic('x')}</button></div>
    <div class="tc-meio">${itens.length > 1 ? '<button class="tc-s tc-a" data-tcs="-1" aria-label="Anterior">‹</button>' : ''}<div class="tc-c">${conteudo(itens[i])}</div>${itens.length > 1 ? '<button class="tc-s tc-p" data-tcs="1" aria-label="Próximo">›</button>' : ''}</div>`; encaixa(); };
  const fecha = () => { cx.remove(); removeEventListener('keydown', tecla); removeEventListener('resize', encaixa); };
  const vai = n => { i = (i + n + itens.length) % itens.length; desenha(); };
  const tecla = ev => { if (ev.key === 'Escape') fecha(); if (ev.key === 'ArrowRight') vai(1); if (ev.key === 'ArrowLeft') vai(-1); };
  cx.onclick = ev => { const b = ev.target.closest('button'); if (b?.dataset.tcx !== undefined) return fecha(); if (b?.dataset.tcs) return vai(+b.dataset.tcs); if (ev.target === cx || ev.target.classList.contains('tc-meio')) fecha(); };
  let x0 = null; cx.ontouchstart = ev => { x0 = ev.touches[0].clientX; }; cx.ontouchend = ev => { if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) vai(dx < 0 ? 1 : -1); x0 = null; };
  addEventListener('keydown', tecla); addEventListener('resize', encaixa); desenha();
}
function ciEncaixar(f) { const w = f.clientWidth || f.parentElement.clientWidth, h = +f.dataset.cifr; const fr = f.querySelector('iframe'); if (!w || !fr) return; fr.style.transform = `scale(${w / 1080})`; f.style.height = (h * w / 1080) + 'px'; }
// Social media: ações propostas, cada uma só acontece no "Confirmar"
function ciAcaoTxt(a) {
  const ps = (CI_EST.social?.posts || []), pt = id => { const p = ps.find(x => x.id === +id); return p ? '"' + p.titulo + '"' : 'o post ' + id; };
  const at = id => { const x = (CI_EST.social?.autos || []).find(y => y.id === +id); return x ? '"' + x.nome + '"' : 'a automação ' + id; };
  const dt = (d, h) => d ? new Date(d + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }) + (h ? ' às ' + h : '') : '';
  switch (a.tipo) {
    case 'agendar_post': return `Agendar ${pt(a.id)} pra ${dt(a.dia, a.hora)}`;
    case 'mudar_legenda': return `Trocar a legenda de ${pt(a.id)}`;
    case 'reprovar_post': return `Tirar ${pt(a.id)} (não vai pro Instagram)`;
    case 'pedir_post': return `Pedir pro designer: ${a.formato || a.tipo_post || 'post'} sobre "${a.ideia || ''}"`;
    case 'criar_automacao': return `Criar a automação "${a.nome || 'Direct automático'}": quem ${a.gatilho === 'story_reply' ? 'responder o story' : 'comentar'} ${(a.palavras || []).map(x => '"' + x + '"').join(' ou ')} recebe o Direct`;
    case 'ligar_automacao': return `Ligar ${at(a.id)}`;
    case 'pausar_automacao': return `Pausar ${at(a.id)}`;
    case 'apagar_automacao': return `Apagar ${at(a.id)}`;
    case 'adicionar_concorrente': return `Acompanhar @${String(a.perfil || '').replace(/^@/, '')} e ler os números no Instagram`;
    case 'tirar_concorrente': return `Parar de acompanhar @${String(a.perfil || '').replace(/^@/, '')}`;
    case 'pesquisar_concorrentes': return 'Fazer uma pesquisa nova de concorrentes';
  } return a.tipo;
}
function ciAcao(a, k, i) {
  const extra = a.tipo === 'mudar_legenda' ? `<div class="ci-ac-x">${esc(a.legenda || '')}</div>` : a.tipo === 'criar_automacao' ? `<div class="ci-ac-x">Direct: ${esc(a.mensagem_dm || '')}${a.botao_texto ? `<br>Botão: ${esc(a.botao_texto)} → ${esc(a.botao_link || '')}` : ''}${a.so_seguidores !== false ? '<br>Só pra quem segue' : ''}</div>` : '';
  return `<div class="ci-ac ${a.feito ? 'ok' : ''}"><div class="grow"><b>${esc(ciAcaoTxt(a))}</b>${a.explicacao ? `<small class="mute">${esc(a.explicacao)}</small>` : ''}${extra}${a.erro ? `<div class="aviso r small">${esc(a.erro)}</div>` : ''}</div>
    ${a.feito ? '<span class="pill g">Feito</span>' : `<button class="btn sm ${a.tipo.startsWith('apagar') || a.tipo === 'reprovar_post' ? '' : 'pri'}" data-ciac="${k}:${i}">Confirmar</button>`}</div>`;
}
async function ciGravarMsgs(ag) { const e = CI_EST[ag]; await q(sb.from('chats_ia').update({ mensagens: e.chat.mensagens, atualizado_em: new Date().toISOString() }).eq('id', e.chat.id)); }
async function ciEnviar(ag, texto, { anexos = [], novo = false, mostrar = '' } = {}) {
  const e = CI_EST[ag] = CI_EST[ag] || { anexos: [] };
  if (!texto && !anexos.length) return;
  // Link de pasta do Google Drive: as fotos vêm pra cá (o Claude e o post usam)
  const drive = String(texto || '').match(/https?:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([\w-]{10,})/);
  if (drive) { try { aviso('Pegando as fotos da pasta...'); const r = await zernio('drive_pasta', { pasta: drive[1] }); anexos = [...anexos, ...(r.imagens || [])].slice(0, 12); if (!(r.imagens || []).length) aviso('Não achei fotos nessa pasta. Ela precisa estar aberta pra "qualquer pessoa com o link".', true); } catch (x) { aviso(msgErro(x), true); } }
  const msg = { de: 'eu', texto: String(texto || '').slice(0, 2000), anexos, em: new Date().toISOString(), ...(mostrar ? { mostrar } : {}) };
  if (!e.chat || novo) { e.chat = await q(sb.from('chats_ia').insert({ negocio_id: N(), agente: ag, titulo: msg.texto.slice(0, 60), mensagens: [msg] }).select().single()); e.neg = N(); ciOuvir(ag); }
  else { e.chat.mensagens = [...(e.chat.mensagens || []), msg]; await ciGravarMsgs(ag); }
  if (ag === 'pagina' && PV.atual && e.chat.pagina_versao !== PV.atual) { e.chat.pagina_versao = PV.atual; await q(sb.from('chats_ia').update({ pagina_versao: PV.atual }).eq('id', e.chat.id)); }
  e.enviando = true; ciDesenhar(ag);
  // Instagram (link de post, @perfil ou "meu instagram"): o sistema abre pelo Zernio e entrega as fotos e o que viu pro Claude
  if (/instagram\.com\/|(^|[^\w.@])@[a-z0-9._]{2,30}|\b(insta|instagram|perfil|feed)\b/i.test(msg.texto)) {
    try { aviso('Abrindo o Instagram...'); const r = await zernio('instagram_ver', { chat: e.chat.id, texto: msg.texto });
      const novas = (r.imagens || []).filter(u => !(msg.anexos || []).includes(u)).slice(0, 8);
      if (novas.length) { const m = e.chat.mensagens[e.chat.mensagens.length - 1]; if (m === msg || m?.em === msg.em) { m.anexos = [...(m.anexos || []), ...novas]; m.instagram = (r.itens || []).map(i => i.perfil || (i.tipo === 'seu_perfil' ? 'seu perfil' : i.tipo === 'post_do_seu_perfil' ? 'um post seu' : 'um post')); await ciGravarMsgs(ag); ciDesenhar(ag); } }
      (r.avisos || []).forEach(t => aviso(t, true)); if (novas.length) aviso(`Peguei ${novas.length} imagem(ns) do Instagram pro ${CI[ag]?.nome.toLowerCase() || 'assistente'}.`);
    } catch (x) { aviso('Instagram: ' + msgErro(x), true); } }
  await q(sb.from('pedidos_ia').insert({ negocio_id: N(), tipo: 'chat', texto: (msg.texto || 'imagens').padEnd(3, '.'), contexto: { chat: e.chat.id, agente: ag } }));
  clearTimeout(e.relogio);
  e.relogio = setTimeout(async () => { const r = (await q(sb.from('chats_ia').select('*').eq('id', e.chat.id)))[0]; if (r) e.chat = r;
    if ((e.chat.mensagens || []).slice(-1)[0]?.de !== 'ia') { e.enviando = false; e.chat.mensagens = [...e.chat.mensagens, { de: 'ia', erro: 'O Claude do computador do atendimento não respondeu. Deixe o WhatsApp aberto com a extensão ligada (versão 1.0.26 ou mais nova).', em: new Date().toISOString() }]; await ciGravarMsgs(ag).catch(() => null); }
    ciDesenhar(ag); }, ag === 'pagina' ? 960e3 : ag === 'designer' ? 470e3 : 200e3);
}
// Card em HTML vira PNG aqui no navegador (o Instagram precisa de imagem)
let ciShot = null;
async function ciPng(css, card, st) {
  ciShot = ciShot || import('https://cdn.jsdelivr.net/npm/modern-screenshot@4.6.0/+esm');
  const { domToBlob } = await ciShot, h = st ? 1920 : 1350;
  const fr = document.createElement('iframe'); fr.style.cssText = `position:fixed;left:-20000px;top:0;width:1080px;height:${h}px;border:0`; document.body.appendChild(fr);
  try {
    fr.srcdoc = ciDoc(css, card, st); await new Promise(r => { fr.onload = r; setTimeout(r, 8000); });
    const doc = fr.contentDocument; await doc.fonts?.ready; await Promise.all([...doc.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 8000); })));
    await new Promise(r => setTimeout(r, 300));
    const el = doc.body.firstElementChild || doc.body;
    const blob = await domToBlob(el, { width: 1080, height: h, scale: 1, type: 'image/png', fetch: { requestInit: { mode: 'cors', cache: 'force-cache' } } });
    if (!blob || blob.size < 2000) throw new Error('a imagem do card saiu vazia');
    return blob;
  } finally { fr.remove(); }
}
// Assim que o post chega, vira imagem e entra em "Posts para aprovar" (mudança pedida depois troca o mesmo post)
async function ciSalvarPost(ag, k, b) {
  const e = CI_EST[ag]; if (!e?.chat || e.salvando) return;
  const fresco = (await q(sb.from('chats_ia').select('mensagens').eq('id', e.chat.id)))[0]; if (fresco) e.chat.mensagens = fresco.mensagens;
  const m = e.chat.mensagens[k], p = m?.post; if (!p || p.salvo || (p.salvando && Date.now() - p.salvando < 5 * 60e3)) return;
  e.salvando = true; p.salvando = Date.now(); delete p.erroSalvar; await ciGravarMsgs(ag).catch(() => null); ciDesenhar(ag);
  try {
    const urls = [];
    for (let i = 0; i < p.cards.length; i++) {
      const el = document.querySelector(`#ci-msgs-${ag} .ci-gerando`); if (el) el.textContent = `Montando o card ${i + 1} de ${p.cards.length}...`;
      const blob = await ciPng(p.css, p.cards[i], p.tipo === 'stories'), cam = `${N()}/posts/ia-${Date.now().toString(36)}-${i + 1}.png`;
      const { error } = await sb.storage.from('posts').upload(cam, blob, { contentType: 'image/png', upsert: false }); if (error) throw error;
      urls.push(sb.storage.from('posts').getPublicUrl(cam).data.publicUrl); }
    const dados = { tipo: p.tipo, titulo: String(p.titulo || 'Post').slice(0, 120), legenda: p.legenda || '', midias: urls };
    // Já tinha um post desta conversa esperando aprovação? A versão nova toma o lugar dele.
    const antigo = [...e.chat.mensagens.slice(0, k)].reverse().find(x => x.post?.salvo)?.post?.salvo;
    let id = null;
    if (antigo) id = (await q(sb.from('posts').update({ ...dados, atualizado_em: new Date().toISOString() }).eq('id', antigo).in('status', ['aprovar', 'ajustando', 'erro']).select('id')))[0]?.id || null;
    if (!id) { const ja = new Set((await q(sb.from('posts').select('dia').eq('negocio_id', N()).neq('status', 'recusado').gte('dia', hojeISO()))).map(x => x.dia));
      const d = new Date(); d.setDate(d.getDate() + 1); while (ja.has(agISO(d))) d.setDate(d.getDate() + 1);
      id = (await q(sb.from('posts').insert({ negocio_id: N(), dia: agISO(d), ...dados, status: 'aprovar' }).select('id').single())).id; }
    // a conversa pode ter sido trocada pelo aviso em tempo real no meio do caminho: grava no objeto atual
    const pa = e.chat.mensagens[k]?.post || p; pa.salvo = id; pa.urls = urls; delete pa.salvando;
    await ciGravarMsgs(ag); aviso('O post está em "Posts para aprovar".');
    const lista = document.getElementById('posts-lista'); if (lista) { lista.innerHTML = await postsIA(); igpLigar(); }
  } catch (x) { const pa = e.chat.mensagens[k]?.post || p; delete pa.salvando; pa.erroSalvar = 'Não consegui montar as imagens: ' + msgErro(x); await ciGravarMsgs(ag).catch(() => null); }
  finally { e.salvando = false; ciDesenhar(ag); }
}
async function ciFazerAcao(ag, k, i, b) {
  const e = CI_EST[ag], a = e.chat.mensagens[k]?.acoes?.[i]; if (!a || a.feito) return;
  if (/^(apagar_automacao|reprovar_post)$/.test(a.tipo) && b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Toque de novo'; setTimeout(() => { if (b.isConnected) { b.dataset.certeza = ''; b.textContent = 'Confirmar'; } }, 4000); return; }
  b.disabled = true; b.textContent = 'Fazendo...'; const ig = !!(S.neg.redes || {}).instagram_account_id;
  try {
    if (a.tipo === 'agendar_post') { await rpc('post_aprovar', { _id: +a.id, _dia: a.dia, _hora: a.hora, _instagram: true, _tiktok: !!(S.neg.redes || {}).tiktok_account_id && a.tiktok !== false }); if (ig) await zernio('post_agendar', { id: +a.id }); }
    else if (a.tipo === 'mudar_legenda') { const p = (await q(sb.from('posts').update({ legenda: String(a.legenda || ''), atualizado_em: new Date().toISOString() }).eq('id', +a.id).in('status', ['aprovar', 'agendado', 'ajustando', 'erro']).select('status')))[0]; if (!p) throw new Error('esse post já saiu ou não existe'); if (p.status === 'agendado' && ig) await zernio('post_agendar', { id: +a.id }); }
    else if (a.tipo === 'reprovar_post') await rpc('post_reprovar', { _id: +a.id });
    else if (a.tipo === 'pedir_post') { await ciEnviar('designer', `${a.formato || a.tipo_post || 'Post'}: ${a.ideia || ''}`, { novo: true }); }
    else if (a.tipo === 'criar_automacao') {
      const linha = { negocio_id: N(), nome: String(a.nome || 'Direct automático').slice(0, 60), gatilho: a.gatilho === 'story_reply' ? 'story_reply' : 'comment', palavras: (a.palavras || []).map(x => String(x).toUpperCase().slice(0, 40)).filter(Boolean).slice(0, 6),
        post_plataforma: a.gatilho === 'story_reply' ? null : (a.post ? String(a.post) : null), mensagem_dm: String(a.mensagem_dm || '').slice(0, 640), botao_texto: a.botao_texto ? String(a.botao_texto).slice(0, 20) : null, botao_link: /^https?:\/\//.test(a.botao_link || '') ? a.botao_link : null,
        respostas_publicas: a.gatilho === 'story_reply' ? [] : (a.respostas_publicas || []).map(String).slice(0, 6), so_seguidores: a.so_seguidores !== false, ligada: true, atualizado_em: new Date().toISOString() };
      if (!linha.palavras.length || !linha.mensagem_dm) throw new Error('faltou a palavra ou o texto do Direct');
      const s2 = await q(sb.from('automacoes').insert(linha).select('id').single()); await zernio('automacao_salvar', { id: s2.id }); }
    else if (a.tipo === 'ligar_automacao' || a.tipo === 'pausar_automacao') { await q(sb.from('automacoes').update({ ligada: a.tipo === 'ligar_automacao', atualizado_em: new Date().toISOString() }).eq('id', +a.id)); await zernio('automacao_salvar', { id: +a.id }); }
    else if (a.tipo === 'apagar_automacao') await zernio('automacao_apagar', { id: +a.id });
    else if (a.tipo === 'adicionar_concorrente') {
      const perfil = String(a.perfil || '').trim().replace(/^@/, '').toLowerCase(); if (!/^[a-z0-9._]{1,30}$/.test(perfil)) throw new Error('@ inválido');
      const ja = (await q(sb.from('concorrentes_ref').select('id').eq('negocio_id', N()).eq('perfil', perfil)))[0];
      const id = ja ? ja.id : (await q(sb.from('concorrentes_ref').insert({ negocio_id: N(), perfil, nota: a.por_que ? String(a.por_que).slice(0, 400) : null, origem: 'dono' }).select('id').single())).id;
      if (ig) await zernio('concorrentes_ler', { id }).catch(() => null); }
    else if (a.tipo === 'tirar_concorrente') { const perfil = String(a.perfil || '').replace(/^@/, '').toLowerCase(); await q(sb.from('concorrentes_ref').delete().eq('negocio_id', N()).eq('perfil', perfil)); }
    else if (a.tipo === 'pesquisar_concorrentes') await rpc('concorrentes_pesquisar', { _negocio: N() });
    else if (!['agendar_post', 'mudar_legenda', 'reprovar_post', 'pedir_post', 'criar_automacao', 'ligar_automacao', 'pausar_automacao'].includes(a.tipo)) throw new Error('essa ação o sistema ainda não sabe fazer');
    a.feito = true; delete a.erro; aviso(a.tipo === 'pedir_post' ? 'Mandei pro designer. Acompanhe em Posts.' : 'Feito.');
    if (/concorrente/.test(a.tipo) && document.getElementById('cc-tela')) setTimeout(() => render(), 600);
  } catch (x) { a.erro = msgErro(x); }
  await ciGravarMsgs(ag).catch(() => null); ciDesenhar(ag);
}
function ciLigar() {
  document.querySelectorAll('.ci').forEach(box => {
    const ag = box.dataset.ag, e = CI_EST[ag], txt = document.getElementById('ci-txt-' + ag);
    ciDesenhar(ag); igpLigar();
    const ajusta = () => { txt.style.height = 'auto'; txt.style.height = Math.min(txt.scrollHeight, 160) + 'px'; };
    txt.oninput = ajusta;
    txt.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey && window.innerWidth > 860) { ev.preventDefault(); box.querySelector('[data-cienvia]').click(); } };
    box.querySelector('[data-cifoto]').onchange = async ev => { const fs = [...ev.target.files].slice(0, 8); ev.target.value = '';
      for (const f0 of fs) {
        const video = /^video\//.test(f0.type);
        if (!/^image\//.test(f0.type) && !(video && ag === 'pagina')) continue;
        let f = f0;
        // Tudo que sobe aqui fica leve sozinho: foto até 1920 px em WebP, vídeo até 1280 px sem som (a página toca mudo)
        try { f = video ? await leveVideo(f0, p => aviso(`Deixando o vídeo leve: ${p}%`)) : await leveFoto(f0); }
        catch (x) { aviso('Não consegui deixar o arquivo leve: ' + msgErro(x), true); continue; }
        if (f.size > 48e6) { aviso('Esse arquivo continua grande demais mesmo depois de comprimir. Mande um vídeo mais curto.', true); continue; }
        const ext = (f.type.split('/')[1] || 'bin').split(';')[0].replace('jpeg', 'jpg');
        const cam = `${N()}/chat/${Date.now().toString(36)}-${f0.name.replace(/\.[^.]*$/, '').replace(/[^\w-]+/g, '_').slice(-50)}.${ext}`;
        const { error } = await sb.storage.from('posts').upload(cam, f, { contentType: f.type, upsert: false, cacheControl: '31536000' }); if (error) { aviso(msgErro(error), true); continue; }
        e.anexos = [...(e.anexos || []), sb.storage.from('posts').getPublicUrl(cam).data.publicUrl].slice(0, 12);
        if (video) aviso(`Vídeo pronto: ${(f0.size / 1e6).toFixed(1)} MB virou ${(f.size / 1e6).toFixed(1)} MB.`); }
      ciDesenhar(ag); };
    box.onclick = async ev => { const v = ev.target.closest('[data-civer]'); if (v && !ev.target.closest('button')) return ciVerGrande(v);
      const b = ev.target.closest('button'); if (!b) return; const d = b.dataset; ev.stopPropagation();
      try {
        if (d.cienvia !== undefined) { if (e.enviando) return aviso('Espere a resposta antes de mandar outra mensagem.', true); const t = txt.value.trim(), anx = e.anexos || [];
          if (!t && !anx.length) return txt.focus(); b.disabled = true; txt.value = ''; ajusta(); e.anexos = []; try { await ciEnviar(ag, t, { anexos: anx }); } finally { b.disabled = false; } return; }
        if (d.cinova !== undefined) { e.chat = null; e.enviando = false; clearTimeout(e.relogio); ciDesenhar(ag); box.querySelector('[data-cinova]')?.remove(); txt.focus(); return; }
        if (d.cianxdel !== undefined) { e.anexos.splice(+d.cianxdel, 1); return ciDesenhar(ag); }
        if (d.cirefaz !== undefined) { const ult = [...e.chat.mensagens].reverse().find(m => m.de === 'eu'); if (!ult) return; e.chat.mensagens = e.chat.mensagens.filter(m => !(m.de === 'ia' && m.erro)); await ciGravarMsgs(ag);
          e.enviando = true; ciDesenhar(ag); await q(sb.from('pedidos_ia').insert({ negocio_id: N(), tipo: 'chat', texto: (ult.texto || 'imagens').padEnd(3, '.'), contexto: { chat: e.chat.id, agente: ag } })); return; }
        if (d.cisalva !== undefined) return ciSalvarPost(ag, +d.cisalva, b);
        if (d.ciop !== undefined) { const q = b.closest('.ci-q'); if (q.dataset.varias !== '1') q.querySelectorAll('.ci-op.on').forEach(x => { if (x !== b) x.classList.remove('on'); }); b.classList.toggle('on'); return; }
        if (d.ciresp !== undefined) { if (e.enviando) return; const k = +d.ciresp, qs = e.chat.mensagens[k]?.perguntas || [], box2 = b.closest('.ci-perg');
          const linhas = qs.map((q, i) => { const el = box2.querySelector(`[data-ciq="${i}"]`); const esc2 = [...el.querySelectorAll('.ci-op.on')].map(x => x.dataset.ciop); const t = el.querySelector('.ci-qtxt')?.value.trim(); const r = [...esc2, t].filter(Boolean).join(', '); return r ? `${q.pergunta} ${r}` : ''; }).filter(Boolean);
          if (!linhas.length) return aviso('Escolha pelo menos uma resposta.', true);
          b.disabled = true; return ciEnviar(ag, linhas.join('\n')); }
        if (d.cicriar !== undefined) { if (e.enviando) return; b.disabled = true; const pl = e.chat.mensagens[+d.cicriar]?.plano || {};
          let folhas = [], tot = 0; aviso('Pesquisando 20 referências do mercado...');
          try { const termos = [n().marca?.nicho, pl.titulo, n().marca?.sub].map(t => String(t || '').trim()).filter(Boolean).slice(0, 3); const r = await zernio('referencias_design', { chat: e.chat.id, termos }); folhas = r.folhas || []; tot = r.total || 0; }
          catch (x) { aviso('Não consegui pesquisar as referências agora: ' + msgErro(x), true); }
          return ciEnviar(ag, tot ? `ROTEIRO APROVADO. O sistema pesquisou ${tot} referências do mercado (folhas numeradas anexadas). Olhe todas e crie SÓ A CAPA.` : 'ROTEIRO APROVADO. As referências não vieram (falha na pesquisa). Crie SÓ A CAPA pelo nicho.',
            { anexos: folhas, mostrar: tot ? `Roteiro aprovado. Pesquisei ${tot} referências do mercado pra criar a capa.` : 'Roteiro aprovado.' }); }
        if (d.cicapa !== undefined) { if (e.enviando) return; b.disabled = true; return ciEnviar(ag, 'CAPA APROVADA. Crie todos os cards com a mesma direção de arte das referências do mercado (olhe as folhas de novo pro miolo e pro CTA), com o card 1 igual à capa aprovada.', { mostrar: 'Capa aprovada. Pode criar o resto.' }); }
        if (d.pvver !== undefined) return pvMostrar(+d.pvver);
        if (d.ciir !== undefined) { document.getElementById('posts-lista')?.scrollIntoView({ behavior: 'smooth' }); return; }
        if (d.ciac) { const [k, i] = d.ciac.split(':').map(Number); return ciFazerAcao(ag, k, i, b); }
        if (d.lermais !== undefined) { const w = b.closest('.post-leg'), ab = w.querySelector('.lt').hidden; w.querySelector('.lt').hidden = !ab; w.querySelector('.lc').hidden = ab; b.textContent = ab ? 'menos' : 'mais'; }
      } catch (x) { aviso(msgErro(x), true); } };
  });
  if (!window.__ciResize) { window.__ciResize = true; addEventListener('resize', () => document.querySelectorAll('[data-cifr]').forEach(ciEncaixar)); }
}

/* Página de vendas (dono, 16/12/2026): chat com o especialista de um lado e a página ao vivo do outro (computador e celular).
   Cada página é uma versão (paginas_venda); a que está "no ar" aparece no endereço do negócio. */
const ehVideo = u => /\.(mp4|webm|mov)(\?|#|$)/i.test(String(u || ''));
const PV = { neg: null, versoes: [], atual: null, modo: 'pc', html: {}, canal: null };
// Na prévia os botões do WhatsApp não saem da página (e o HTML roda isolado, sem acesso ao sistema)
const PV_TRAVA = '<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(a&&!/^#[\\w-]+$/.test(a.getAttribute("href")||"")||e.target.closest&&e.target.closest("[data-zap]")){e.preventDefault()}},true)<\/script>';
async function pvCarregar() {
  if (PV.neg !== N()) { PV.neg = N(); PV.atual = null; PV.html = {}; PV.visto = undefined; }
  PV.versoes = await q(sb.from('paginas_venda').select('id,titulo,origem,publicada,criado_em').eq('negocio_id', N()).order('id', { ascending: false }));
  if (!PV.atual || !PV.versoes.some(v => v.id === PV.atual)) PV.atual = (PV.versoes.find(v => v.publicada) || PV.versoes[0])?.id || null;
}
TELAS.pagina = async () => {
  await pvCarregar();
  return `<div class="pv">
    <div class="card pv-ver"><div class="pv-bar">
      <div class="seg" role="tablist"><button data-pvmodo="pc" class="${PV.modo === 'pc' ? 'on' : ''}">${ic('pc')}Computador</button><button data-pvmodo="cel" class="${PV.modo === 'cel' ? 'on' : ''}">${ic('cel')}Celular</button></div>
      <select id="pv-sel" aria-label="Versão"></select>
      <span class="grow"></span>
      <span id="pv-estado"></span>
      <button class="btn sm" data-pvnova>${ic('plus')}Criar nova página</button>
    </div>
    <div class="pv-tela" id="pv-tela"></div></div>
    ${await ciCaixa('pagina')}</div>`;
};
function pvDesenharBarra() {
  const sel = document.getElementById('pv-sel'), est = document.getElementById('pv-estado'); if (!sel) return;
  const dt = v => new Date(v.criado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const total = PV.versoes.length;
  sel.innerHTML = PV.versoes.length ? PV.versoes.map((v, i) => `<option value="${v.id}" ${v.id === PV.atual ? 'selected' : ''}>Versão ${total - i}${v.titulo ? ' · ' + esc(v.titulo) : ''}${v.publicada ? ' (no ar)' : ''} · ${dt(v)}</option>`).join('') : '<option>Página de hoje (modelo simples)</option>';
  sel.disabled = !PV.versoes.length;
  const bn = document.querySelector('.pv-bar [data-pvnova]'); if (bn) bn.innerHTML = `${ic('plus')}Criar nova página`;
  const v = PV.versoes.find(x => x.id === PV.atual);
  est.innerHTML = !v ? `<a class="btn sm" href="${esc(paginaURL())}" target="_blank" rel="noopener">Abrir a página no ar</a>`
    : v.publicada ? `<span class="pill g">No ar</span> <a class="btn sm" href="${esc(paginaURL())}" target="_blank" rel="noopener">Abrir</a>`
    : `<button class="btn sm pri" data-pvpub="${v.id}">Colocar esta no ar</button>`;
}
async function pvMostrar(id) {
  if (id) { PV.atual = id; if (!PV.versoes.some(v => v.id === id)) await pvCarregar(); PV.atual = id; }
  pvDesenharBarra();
  const tela = document.getElementById('pv-tela'); if (!tela) return;
  tela.dataset.modo = PV.modo;
  const larg = PV.modo === 'pc' ? 1280 : 390;
  let fr;
  if (!PV.atual) {
    fr = `<iframe title="Página" src="${esc(paginaURL())}${paginaURL().includes('?') ? '&' : '?'}previa=1" style="width:${larg}px"></iframe>`;
    tela.innerHTML = `<div class="pv-moldura">${fr}</div>`;
  } else {
    let html = PV.html[PV.atual];
    if (!html) { tela.innerHTML = '<div class="vazio">Carregando a página...</div>'; const r = (await q(sb.from('paginas_venda').select('html').eq('id', PV.atual)))[0]; html = PV.html[PV.atual] = r?.html || ''; }
    tela.innerHTML = `<div class="pv-moldura"><iframe title="Página" sandbox="allow-scripts" style="width:${larg}px"></iframe></div>`;
    tela.querySelector('iframe').srcdoc = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, PV_TRAVA + '</body>') : html + PV_TRAVA;
  }
  pvEncaixar();
}
function pvEncaixar() {
  const tela = document.getElementById('pv-tela'), m = tela?.querySelector('.pv-moldura'), fr = m?.querySelector('iframe'); if (!fr) return;
  const larg = PV.modo === 'pc' ? 1280 : 390, w = tela.clientWidth - 24, hDisp = Math.max(420, tela.clientHeight - 24);
  if (PV.modo === 'pc') { const k = Math.min(1, w / larg); fr.style.transform = `scale(${k})`; fr.style.height = (hDisp / k) + 'px'; m.style.width = larg * k + 'px'; m.style.height = hDisp + 'px'; }
  else { const alt = 800, k = Math.min(1, w / larg, hDisp / alt); fr.style.transform = `scale(${k})`; fr.style.height = alt + 'px'; m.style.width = larg * k + 'px'; m.style.height = alt * k + 'px'; }
}
// Resposta nova do especialista com versão: aparece sozinha do lado
function pvChegou(msgs) {
  const ult = [...msgs].reverse().find(m => m.de === 'ia' && m.pagina?.versao);
  const v = ult ? +ult.pagina.versao : 0;
  if (v && v !== PV.visto) { const novo = PV.visto !== undefined; PV.visto = v; if (novo || !PV.atual) setTimeout(() => pvMostrar(v), 30); }
  else if (PV.visto === undefined) PV.visto = v;
}
function pvLigar() {
  pvMostrar();
  const raiz = document.querySelector('.pv'); if (!raiz) return;
  raiz.addEventListener('click', async ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    try {
      if (d.pvmodo) { PV.modo = d.pvmodo; raiz.querySelectorAll('[data-pvmodo]').forEach(x => x.classList.toggle('on', x === b)); return pvMostrar(); }
      if (d.pvpub) { b.disabled = true; await rpc('pagina_publicar', { _id: +d.pvpub }); await pvCarregar(); pvMostrar(); return aviso('Pronto: esta versão está no ar.'); }
      if (d.pvnova !== undefined) { const e = CI_EST.pagina; if (e?.enviando) return aviso('Espere o especialista terminar a página que está fazendo.', true);
        b.disabled = true; const primeira = !PV.versoes.length;
        await ciEnviar('pagina', primeira
          ? 'PRIMEIRA PÁGINA: crie a página de vendas deste negócio do zero, seguindo a skill. Abra o meu Instagram e use as fotos e a identidade visual dele (cor, clima, jeito de falar).'
          : 'NOVA VERSÃO: crie uma página de vendas NOVA, do zero, com uma direção diferente das versões que já existem. Abra o meu Instagram e use as fotos e a identidade visual dele.',
          { mostrar: primeira ? 'Criar minha página de vendas.' : 'Criar uma página nova (versão diferente).' });
        b.disabled = false; return; }
    } catch (x) { b.disabled = false; aviso(msgErro(x), true); } });
  document.getElementById('pv-sel').onchange = ev => pvMostrar(+ev.target.value);
  if (PV.canal) { try { sb.removeChannel(PV.canal); } catch { /* fechado */ } }
  PV.canal = sb.channel('paginas-' + N()).on('postgres_changes', { event: '*', schema: 'public', table: 'paginas_venda', filter: 'negocio_id=eq.' + N() }, async () => { if (!document.getElementById('pv-tela')) return; await pvCarregar(); pvDesenharBarra(); }).subscribe();
  if (!window.__pvResize) { window.__pvResize = true; addEventListener('resize', pvEncaixar); }
}
// Compressão automática de tudo que sobe pra página
async function leveFoto(f) {
  if (/gif|svg/.test(f.type)) return f;
  const bmp = await createImageBitmap(f); const k = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
  const b = await new Promise(r => c.toBlob(r, 'image/webp', 0.82));
  return b && b.size < f.size ? new File([b], f.name, { type: 'image/webp' }) : f;
}
async function leveVideo(f, prog) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
  const url = URL.createObjectURL(f); v.src = url;
  try {
    await new Promise((ok, erro) => { v.onloadedmetadata = ok; v.onerror = () => erro(new Error('o navegador não abriu esse vídeo')); });
    const k = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k / 2) * 2; c.height = Math.round(v.videoHeight * k / 2) * 2;
    const g = c.getContext('2d');
    const tipo = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
    if (!tipo) return f;
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: tipo, videoBitsPerSecond: c.width * c.height > 600000 ? 2500000 : 1600000 });
    const partes = []; rec.ondataavailable = e => e.data.size && partes.push(e.data);
    const fim = new Promise(r => { rec.onstop = r; });
    let ultimo = -1;
    const pinta = () => { g.drawImage(v, 0, 0, c.width, c.height); const p = Math.floor(v.currentTime / (v.duration || 1) * 100 / 10) * 10; if (p !== ultimo) { ultimo = p; prog?.(p); } if (!v.ended) v.requestVideoFrameCallback ? v.requestVideoFrameCallback(pinta) : requestAnimationFrame(pinta); };
    rec.start(1000); await v.play(); pinta();
    await new Promise(r => { v.onended = r; });
    rec.stop(); await fim;
    const b = new Blob(partes, { type: tipo.split(';')[0] });
    return b.size && b.size < f.size ? new File([b], f.name, { type: b.type }) : f;
  } finally { URL.revokeObjectURL(url); }
}

/* Funil */
TELAS.funil = async () => {
  const [f, links] = await Promise.all([rpc('funil_painel', { _negocio: N(), _dias: 30 }), q(sb.from('links').select('*').eq('negocio_id', N()).order('id'))]);
  const dom = S.neg.dominio;
  const base = paginaURL();
  const url = l => `${base}${base.includes('?') ? '&' : '?'}utm_source=${encodeURIComponent(l.source)}&utm_medium=${encodeURIComponent(l.medium)}${l.campaign ? '&utm_campaign=' + encodeURIComponent(l.campaign) : ''}`;
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '';
  return `<div class="g4">
    <div class="card kpi"><b>${f.visitas}</b><span>visitas na página</span></div><div class="card kpi"><b>${f.cliques}</b><span>chamaram no WhatsApp ${pct(f.cliques, f.visitas)}</span></div>
    <div class="card kpi"><b>${f.conversas}</b><span>conversas ligadas à origem</span></div><div class="card kpi"><b>${f.clientes}</b><span>viraram cliente ${pct(f.clientes, f.cliques)}</span></div></div>
  <div class="card"><div class="ch"><h2>De onde vieram (30 dias)</h2></div>${f.origens.length ? `<table class="t"><thead><tr><th>Origem</th><th class="num">Visitas</th><th class="num">Cliques</th><th class="num">Conversas</th><th class="num">Clientes</th></tr></thead><tbody>
    ${f.origens.map(o => `<tr><td>${esc(o.source)}${o.medium ? ' · ' + esc(o.medium) : ''}</td><td class="num">${o.visitas}</td><td class="num">${o.cliques}</td><td class="num">${o.conversas}</td><td class="num"><b>${o.clientes}</b></td></tr>`).join('')}</tbody></table>` : '<div class="vazio">Ainda sem visitas. Quando a página estiver no ar, cada visita aparece aqui com a origem.</div>'}</div>
  ${f.campanhas.length ? `<div class="card"><div class="ch"><h2>Campanhas e anúncios</h2></div><table class="t"><thead><tr><th>Campanha</th><th>Anúncio</th><th class="num">Cliques</th><th class="num">Clientes</th></tr></thead><tbody>${f.campanhas.map(c => `<tr><td>${esc(c.campaign)}</td><td>${esc(c.content || '')}</td><td class="num">${c.cliques}</td><td class="num"><b>${c.clientes}</b></td></tr>`).join('')}</tbody></table></div>` : ''}
  <div class="card"><div class="ch"><h2>Links rastreados</h2><div class="r"><a class="btn sm" href="${esc(base)}" target="_blank" rel="noopener">Ver a página</a></div></div>${dom ? '' : '<div class="cp"><div class="mute small">Os links usam o endereço do sistema. Quando o domínio do cliente estiver apontado, eles passam a usar o domínio.</div></div>'}
    <div class="lista">${links.map(l => `<div class="li"><div class="grow"><b>${esc(l.nome)}</b><div class="mute small" style="word-break:break-all">${esc(url(l))}</div></div><button class="btn sm" data-copiar="${esc(url(l))}">${ic('copy')}Copiar</button></div>`).join('')}</div>
    <form class="form cp" id="flink" style="border-top:1px solid var(--line)"><div class="g3"><label class="fld">Nome<input name="nome" required placeholder="Ex.: Post do dia 10"></label><label class="fld">De onde<input name="source" required value="instagram"></label><label class="fld">Onde dentro<input name="medium" required placeholder="post, bio, stories..."></label></div>
    <div class="row"><label class="fld grow">Campanha (opcional)<input name="campaign" placeholder="Ex.: promo-dezembro"></label><button class="btn" style="align-self:flex-end">${ic('plus')}Criar link</button></div></form></div>
  <div class="card"><div class="ch"><h2>Anúncios na Meta</h2></div><div class="cp"><p class="mute small" style="margin:0 0 8px">Cole isto em "Parâmetros de URL" do anúncio, com o link da página como destino. A Meta preenche sozinha o nome da campanha e do anúncio, e o funil mostra cada um.</p>
    <div class="li" style="padding:0"><code class="grow" style="word-break:break-all;font-size:12px">${esc(PARAMS_META)}</code><button class="btn sm" data-copiar="${esc(PARAMS_META)}">${ic('copy')}Copiar</button></div></div></div>`;
};
const PARAMS_META = 'utm_source=meta&utm_medium=pago&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&ad_id={{ad.id}}';
function paginaURL() { const d = (S.neg.dominio || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); return d ? `https://${d}/` : `https://layers.voxvisual.com.br/sistemas/p/?n=${encodeURIComponent(S.neg.slug)}`; }

/* Configurações (só admin) */
const SECOES = [['implantacao', 'Implantação'], ['dados', 'Dados do negócio'], ['etapas', 'Etapas'], ['agenda', 'Agenda'], ['ia', 'Atendente'], ['mensagens', 'Mensagens automáticas'], ['freio', 'Freio contra bloqueio'], ['instagram', 'Instagram'], ['claude', 'Claude do cliente'], ['nuvem', 'Claude na nuvem'], ['whatsapp', 'WhatsApp'], ['pagina', 'Página de vendas'], ['equipe', 'Equipe']];
TELAS.config = async (sub) => {
  if (!S.admin) return '<div class="aviso">Só o administrador mexe nas configurações.</div>';
  const sec = sub[0] || 'implantacao';
  const tabs = `<div class="tabsx">${SECOES.map(([k, t]) => `<a href="#/n/${N()}/config/${k}" class="${k === sec ? 'on' : ''}">${t}</a>`).join('')}</div>`;
  return tabs + await (CONFIG[sec] || CONFIG.implantacao)();
};
const CONFIG = {};
const n = () => S.neg;
async function salvarNegocio(campos, msg) { const r = await q(sb.from('negocios').update({ ...campos, atualizado_em: new Date().toISOString() }).eq('id', N()).select('*').single()); S.neg = r; document.documentElement.style.setProperty('--marca', r.marca?.cor || '#0a0a0a'); aviso(msg || 'Salvo.'); render(); }

CONFIG.implantacao = async () => {
  const cl = await rpc('conector_situacao', { _negocio: N() }).catch(() => null);
  const nv = await rpc('claude_nuvem_info', { _negocio: N() }).catch(() => null);
  const [eq, ins, regras, pcs] = await Promise.all([rpc('equipe_listar', { _negocio: N() }), q(sb.from('instrucoes').select('id').eq('negocio_id', N()).eq('ativo', true)), q(sb.from('mensagens_regras').select('id').eq('negocio_id', N()).eq('ligada', true)), q(sb.from('computadores').select('visto_em').eq('negocio_id', N()).order('visto_em', { ascending: false }).limit(1))]);
  const m = n().marca || {}, s = n().site || {};
  const itens = [
    ['dados', 'Dados do negócio', !!(m.whatsapp && m.cidade && m.horario), 'WhatsApp, cidade e horário preenchidos'],
    ['etapas', 'Etapas do quadro', (n().etapas || []).length >= 2, 'Pelo menos 2 etapas'],
    ['equipe', 'Dono com login', eq.some(e => e.papel === 'dono'), 'Login do dono criado'],
    ['ia', 'Base da atendente', ins.length >= 3, `${ins.length} instruções (pelo menos 3: serviços, preços, endereço)`],
    ['mensagens', 'Mensagens automáticas', regras.length >= 1, `${regras.length} ligada${regras.length === 1 ? '' : 's'}`],
    ['instagram', 'Instagram conectado', !!(n().redes || {}).instagram_usuario, (n().redes || {}).instagram_usuario ? '@' + n().redes.instagram_usuario : ((n().redes || {}).chave_salva ? 'Chave salva, falta conectar o Instagram no Zernio' : 'Falta a chave do Zernio')],
    ['claude', 'Claude do cliente ligado', !!cl?.visto_em, cl?.visto_em ? 'Leu o sistema ' + quando(cl.visto_em) : (cl?.tem_link ? 'Link gerado, falta o Claude ler' : 'Falta gerar o link')],
    ['nuvem', 'Claude na nuvem (PC desligado)', !!nv?.ligado, nv?.ligado ? 'Token salvo' + (nv.ultimo_disparo ? '. Último pedido ' + quando(nv.ultimo_disparo) : '') : 'Falta o endereço e o token da tarefa'],
    ['whatsapp', 'Extensão ligada no PC', !!(pcs[0] && Date.now() - new Date(pcs[0].visto_em) < 30 * 60e3), pcs[0] ? 'Visto ' + quando(pcs[0].visto_em) : 'Nunca ligada'],
    ['pagina', 'Página de vendas', !!(s.titulo && (s.servicos || []).length && (n().marca || {}).whatsapp), s.titulo ? (n().dominio || 'No ar no endereço do sistema') : 'Falta título, serviços e WhatsApp']
  ];
  const ok = itens.filter(i => i[2]).length;
  return `<div class="card"><div class="ch"><h2>Lista de implantação</h2><span class="pill ${ok === itens.length ? 'g' : 'a'}">${ok} de ${itens.length}</span><button class="btn sm" data-testar>Testar agora</button></div>
    <div class="lista">${itens.map(i => `<a class="ck ${i[2] ? 'ok' : ''}" href="#/n/${N()}/config/${i[0]}" style="text-decoration:none;color:inherit"><span class="b"></span><div class="grow"><b>${i[1]}</b><div class="mute small">${esc(i[3])}</div></div></a>`).join('')}</div></div>
    ${ok === itens.length ? '<div class="aviso g">Tudo verde: pronto pra entregar.</div>' : ''}`;
};
CONFIG.dados = async () => {
  const m = n().marca || {};
  const c = (k, t, ph = '') => `<label class="fld">${t}<input name="${k}" value="${esc(m[k] || '')}" placeholder="${esc(ph)}"></label>`;
  return `<div class="card cp"><form class="form" id="fdados">
    <div class="g2"><label class="fld">Nome do negócio<input name="_nome" value="${esc(n().nome)}" required></label>${c('sub', 'O que faz (uma linha)', 'Ex.: Estética facial e corporal')}</div>
    <div class="g3">${c('sigla', 'Sigla (2 letras)', 'BP')}<label class="fld">Cor da marca<input type="color" name="cor" value="${esc(m.cor || '#0a0a0a')}" style="min-height:38px;padding:2px"></label>${c('nicho', 'Nicho', 'estética, barbearia...')}</div>
    <div class="g3">${c('cidade', 'Cidade')}${c('whatsapp', 'WhatsApp do negócio', '(31) 99999-0000')}${c('instagram', 'Instagram', '@')}</div>
    <div class="g2">${c('endereco', 'Endereço')}<label class="fld">Horário de atendimento<input value="${esc(m.horario || 'Ainda não preenchido')}" disabled><small>Muda em Ajustes > Horário de funcionamento.</small></label></div>
    ${c('link_avaliacao', 'Link de avaliação no Google', 'https://g.page/...')}
    <div><button class="btn pri">Salvar</button></div></form></div>`;
};
CONFIG.etapas = async () => {
  const et = n().etapas || [];
  return `<div class="card cp"><p class="mute small" style="margin:0 0 10px">As etapas do quadro de clientes, na ordem. A primeira é onde todo contato novo entra.</p>
    <form class="form" id="fetapas"><div id="letapas">${et.map((e, i) => `<div class="row" style="margin-bottom:8px"><input name="et" value="${esc(e[1])}" data-k="${esc(e[0])}" required><button type="button" class="btn sm" data-etsobe="${i}" ${i ? '' : 'disabled'}>Subir</button><button type="button" class="btn sm perigo" data-etdel="${i}">Tirar</button></div>`).join('')}</div>
    <div><button type="button" class="btn sm" data-etadd>${ic('plus')}Etapa</button></div>
    <label class="fld">A partir de qual etapa conta como cliente (no funil)<select name="etapa_cliente">${et.map(e => `<option value="${esc(e[0])}" ${e[0] === n().etapa_cliente ? 'selected' : ''}>${esc(e[1])}</option>`).join('')}</select></label>
    <div><button class="btn pri">Salvar</button></div></form></div>`;
};
CONFIG.agenda = async () => {
  const t = n().tipos_agenda || {};
  return `<div class="card cp"><form class="form" id="fagcfg"><label class="chk"><input type="checkbox" name="ligada" ${n().agenda_ligada ? 'checked' : ''}> Esse negócio marca horário (mostra a Agenda e a atendente marca nos horários livres)</label>
    <label class="fld">Tipos de horário (um por linha)<textarea name="tipos">${esc(Object.values(t).join('\n'))}</textarea></label>
    <p class="mute small" style="margin:0">Os horários de atendimento ficam na tela Agenda.</p><div><button class="btn pri">Salvar</button></div></form></div>`;
};
CONFIG.ia = async () => {
  const ia = n().ia || {};
  const [proprio, padrao] = await Promise.all([q(sb.from('textos').select('texto').eq('negocio_id', N()).eq('chave', 'regras_atendente').maybeSingle()), q(sb.from('textos').select('texto').is('negocio_id', null).eq('chave', 'regras_atendente').maybeSingle())]);
  return `<div class="card cp"><form class="form" id="fia">
    <label class="chk"><input type="checkbox" name="ligada" ${ia.ligada !== false ? 'checked' : ''}> Atendente respondendo os clientes</label>
    <label class="chk"><input type="checkbox" name="folga" ${ia.folga ? 'checked' : ''}> Modo folga (a atendente responde tudo, sem chamar o dono)</label>
    <label class="chk"><input type="checkbox" name="transcrever" ${ia.transcrever !== false ? 'checked' : ''}> Ouvir áudio do cliente (transcreve antes de responder)</label>
    <label class="chk"><input type="checkbox" name="grupos" ${ia.grupos ? 'checked' : ''}> Responder em grupos</label>
    <label class="fld" style="max-width:260px">Esperar antes de responder (segundos)<input type="number" name="espera_s" value="${esc(ia.espera_s ?? 12)}" min="0" max="120"><small>Junta as mensagens que o cliente manda em sequência.</small></label>
    <label class="fld">Regras do atendente ${proprio ? '<span class="pill a">próprias deste negócio</span>' : '<span class="pill">padrão de todos</span>'}<textarea name="regras" style="min-height:320px">${esc(proprio?.texto || padrao?.texto || '')}</textarea><small>Mudou aqui, vale só pra este negócio.</small></label>
    <div class="row"><button class="btn pri">Salvar</button>${proprio ? '<button type="button" class="btn" data-regraspadrao>Voltar pro padrão</button>' : ''}</div></form></div>`;
};
const GATILHOS = [['aniversario', 'Aniversário', 0, 'Feliz aniversário, {primeiro_nome}! A equipe da {negocio} deseja um dia incrível.'], ['vespera', 'Lembrete na véspera', 1, 'Oi {primeiro_nome}, lembrando do seu horário amanhã, {data} às {hora} ({titulo}). Pode confirmar?'], ['apos_atendimento', 'Depois do atendimento', 1, 'Oi {primeiro_nome}, como você ficou depois de ontem? Qualquer coisa, é só chamar.'], ['avaliacao_google', 'Pedir avaliação no Google', 2, 'Oi {primeiro_nome}, se puder, deixa sua avaliação pra gente no Google: {link_google}'], ['retorno', 'Hora de voltar', 30, 'Oi {primeiro_nome}, já faz um tempinho desde seu último {titulo}. Quer marcar o próximo?'], ['sumido', 'Quem sumiu', 60, 'Oi {primeiro_nome}, faz tempo que a gente não se fala. Posso te ajudar em algo?'], ['boas_vindas', 'Boas-vindas a cliente novo', 0, 'Oi {primeiro_nome}, seja bem-vindo(a) à {negocio}!']];
CONFIG.mensagens = async () => {
  const rs = await q(sb.from('mensagens_regras').select('*').eq('negocio_id', N()).order('id'));
  const nomeG = g => (GATILHOS.find(x => x[0] === g) || [g, g])[1];
  return `<div class="aviso">Saem pelo WhatsApp do negócio, aos poucos ao longo do dia (30 por hora no máximo), só pra quem já conversou com o negócio e só com o PC ligado. Use {primeiro_nome}, {nome}, {negocio}, {data}, {hora}, {titulo} e {link_google}.</div>
  <div class="card"><div class="lista">${rs.map(r => `<div class="cp"><div class="row"><b class="grow">${esc(r.nome)}</b><span class="pill">${esc(nomeG(r.gatilho))}${r.dias ? ' · ' + r.dias + ' dia' + (r.dias > 1 ? 's' : '') : ''}</span><label class="chk small"><input type="checkbox" data-rliga="${r.id}" ${r.ligada ? 'checked' : ''}> Ligada</label><button class="btn sm perigo" data-rdel="${r.id}">Apagar</button></div>
    <textarea id="rt_${r.id}" style="margin-top:8px;min-height:70px">${esc(r.texto)}</textarea><div class="row" style="margin-top:8px"><label class="fld">Dias<input type="number" id="rd_${r.id}" value="${r.dias}" min="0" max="365" style="width:90px"></label><label class="chk small" style="align-self:flex-end"><input type="checkbox" id="ra_${r.id}" ${r.precisa_aprovar ? 'checked' : ''}> Você aprova antes de sair</label><span class="grow"></span><button class="btn sm pri" data-rsalva="${r.id}" style="align-self:flex-end">Salvar</button></div></div>`).join('') || '<div class="vazio">Nenhuma mensagem automática.</div>'}</div></div>
  <div class="card cp"><h2>Adicionar</h2><div class="chips" style="margin-top:10px">${GATILHOS.map(g => `<button class="chip" data-radd="${g[0]}">${ic('plus')} ${g[1]}</button>`).join('')}</div></div>`;
};
CONFIG.freio = async () => {
  const l = n().limites || {};
  const c = (k, t, d, sm = '') => `<label class="fld">${t}<input type="number" name="${k}" value="${esc(l[k] ?? d)}" min="0">${sm ? `<small>${sm}</small>` : ''}</label>`;
  return `<div class="card cp"><form class="form" id="ffreio"><div class="aviso">Os mesmos números da sua extensão Arcano WhatsApp. Mexer aqui muda só este negócio.</div>
    <h3>Atendimento (responder cliente)</h3><div class="g3">${c('por_hora', 'Máximo por hora', 60)}${c('por_contato_seguidas', 'Seguidas pro mesmo cliente sem ele responder', 12, 'Zera quando o cliente responde.')}${c('atraso_inicial_ms', 'Espera antes da 1ª resposta (ms)', 1000)}</div>
    <div class="g3">${c('espera_min_ms', 'Espera entre mensagens, mínimo (ms)', 500)}${c('espera_max_ms', 'Espera entre mensagens, máximo (ms)', 1500)}</div>
    <h3>Mensagens automáticas (o sistema puxa conversa)</h3><div class="g3">${c('auto_por_hora', 'Máximo por hora', 30)}${c('auto_por_dia', 'Máximo por dia', 25)}${c('auto_espaco_min_s', 'Espaço entre uma e outra, mínimo (s)', 40)}</div>
    <div class="g3">${c('auto_espaco_max_s', 'Espaço entre uma e outra, máximo (s)', 120)}</div><div><button class="btn pri">Salvar</button></div></form></div>`;
};
CONFIG.instagram = async () => {
  const r = n().redes || {};
  return `<div class="card cp"><h2>Instagram pela conta do Zernio do cliente</h2>
    <ol class="small" style="margin:10px 0 14px;padding-left:18px;line-height:1.8"><li>O cliente cria a conta dele em <b>zernio.com</b> (as 2 primeiras contas são grátis, sem cartão).</li><li>No Zernio dele: <b>Settings &gt; API Keys</b> &gt; criar uma chave e copiar.</li><li>Cola a chave aqui embaixo e salva.</li><li>Aqui embaixo: <b>Ligar</b> o Instagram pelo Facebook e <b>Ligar</b> a página do Facebook (com o cliente do lado, ele entra com a senha dele). Assim o sistema faz tudo: posta, responde e abre perfis e posts de outras pessoas.</li></ol>
    ${r.instagram_usuario ? `<div class="aviso g">Conectado: @${esc(r.instagram_usuario)}${r.tiktok_usuario ? ' · TikTok @' + esc(r.tiktok_usuario) : ''}</div>` : (r.zernio_erro ? `<div class="aviso r">${esc(r.zernio_erro)}</div>` : '')}
    ${r.chave_salva ? `<div class="zl">
      <div class="zl-i"><div class="grow"><b>Instagram pelo Facebook</b><small>${r.instagram_usuario ? `@${esc(r.instagram_usuario)} · ` : ''}${r.instagram_pelo_facebook === true ? 'ligado pelo Facebook: abre posts e perfis de outras pessoas (concorrentes, referências)' : r.instagram_usuario ? (r.instagram_pelo_facebook === false ? 'ligado só pelo Instagram: não abre perfis de outras pessoas. Ligue de novo por aqui.' : 'ainda não conferido') : 'ainda não ligado'}</small></div>
        <button class="btn ${r.instagram_pelo_facebook === true ? '' : 'pri'} sm" type="button" data-zligar="instagram">${r.instagram_pelo_facebook === true ? 'Ligar de novo' : 'Ligar'}</button></div>
      <div class="zl-i"><div class="grow"><b>Página do Facebook</b><small>${r.facebook_account_id ? 'ligada' + (r.facebook_nome ? ': ' + esc(r.facebook_nome) : '') : 'ainda não ligada'}</small></div>
        <button class="btn ${r.facebook_account_id ? '' : 'pri'} sm" type="button" data-zligar="facebook">${r.facebook_account_id ? 'Ligar de novo' : 'Ligar'}</button></div>
      <small class="mute">Abre o login do Facebook do cliente (ele mesmo entra com a senha dele). Use a conta do Facebook que administra a página ligada ao Instagram comercial. Quando terminar, volta pra cá e o sistema confere sozinho.</small>
      <div class="row"><button class="btn sm" type="button" data-zconectar>Conferir de novo</button></div></div>` : ''}
    <form class="form" id="fzernio" style="margin-top:12px"><label class="fld">Chave do Zernio do cliente<input type="password" name="chave" autocomplete="off" placeholder="${r.chave_salva ? 'Já tem uma chave salva. Cole outra pra trocar.' : 'Cole a chave aqui'}" required minlength="20"><small>Fica guardada fechada. Nem você nem o cliente conseguem ler de volta; só o servidor usa.</small></label><div><button class="btn pri">Salvar chave</button></div></form></div>`;
};
const TAREFA_POSTS = 'Todo dia: use o conector do sistema. Chame contexto_do_negocio e siga as instruções que vêm nele: refaça primeiro os posts com ajuste pedido, depois faça os posts pedidos, e siga a meta da semana: 3 posts por semana, sempre 1 deles carrossel.';
// Pedidos do painel na hora, pelo Claude do cliente na nuvem (dono, 17/12/2026: nada depende de PC ou extensão ligada)
const TAREFA_PEDIDOS = `Você é o Claude deste negócio no Sistema de atendimento. Este disparo vem do próprio sistema quando o dono pede algo no painel. Ninguém está olhando: não pergunte nada aqui.
Use só o conector do sistema deste negócio:
1. A mensagem traz {"pedido": N}: chame tarefa_ler com esse pedido. Sem pedido, chame tarefas_pendentes e faça cada um.
2. Se vier ja_terminado, pare.
3. Siga as "instrucoes" à risca e responda à "mensagem". Se vierem "imagens", baixe com curl e olhe cada uma antes. Pesquise na web quando as instruções pedirem.
4. Chame tarefa_responder com o pedido e, em "resposta", o texto INTEIRO no formato pedido (página de vendas: a linha do JSON e o HTML entre ===HTML=== e ===FIM===).
5. Se voltar ok:false, corrija e mande de novo. Se voltar proxima_etapa, faça e responda com a etapa indicada.
6. Não conseguiu: tarefa_responder com "erro" explicando em português simples.
Não poste nada nem mande mensagem pra ninguém.`;
const TAREFA_CONCORRENTES = 'Toda segunda-feira: use o conector do sistema. Chame contexto_do_negocio, comece pelos concorrentes_informados (são os perfis que o dono quer acompanhar, siga o motivo dele), complete até 5 perfis reais da mesma cidade e nicho, veja o post que mais engajou de cada um na semana e grave com salvar_concorrentes, com uma ideia de post pra cada.';
CONFIG.claude = async () => {
  const st = await rpc('conector_situacao', { _negocio: N() });
  const link = S.cache.linkConector;
  return `<div class="card cp"><h2>Claude do cliente</h2><p class="mute small" style="margin-top:0">O Claude do próprio cliente faz os posts do dia, refaz os ajustes e pesquisa os concorrentes. Ele usa a assinatura do cliente.</p>
    <div class="aviso ${st?.visto_em ? 'g' : ''}">${st?.visto_em ? 'Ligado: o Claude do cliente leu o sistema ' + esc(quando(st.visto_em)) + (st.ultima ? ' (última ação: ' + esc(st.ultima) + ')' : '') : st?.tem_link ? 'Link gerado. O Claude do cliente ainda não leu o sistema.' : 'Ainda não ligado.'}</div>
    ${link ? `<div class="li" style="padding:10px 0"><code class="grow" style="word-break:break-all;font-size:12px">${esc(link)}</code><button class="btn sm" type="button" data-copiar="${esc(link)}">${ic('copy')}Copiar</button></div><p class="mute small" style="margin:0">Guarde agora: por segurança o link só aparece uma vez.</p>`
      : `<div class="row" style="margin-top:10px"><button class="btn pri" type="button" data-cgerar="${st?.tem_link ? 'troca' : ''}">${st?.tem_link ? 'Gerar link novo' : 'Gerar o link do conector'}</button></div>`}
    <ol class="passos" style="margin-top:14px"><li>No Claude do cliente: <b>Configurações &gt; Conectores &gt; Adicionar conector personalizado</b>. Nome: <b>Sistema</b>. Cole o link acima.</li>
      <li>Ainda no Claude, crie duas <b>tarefas agendadas</b>: uma todo dia às 7h e outra toda segunda às 8h, com os textos abaixo.</li>
      <li>Rode a tarefa do dia uma vez na mão agora. Na primeira vez o Claude já pesquisa os concorrentes (começando pelos que o cliente colocou em Marketing &gt; Concorrentes) e deixa as ideias prontas. Quando ele ler o sistema, o aviso aqui em cima fica verde.</li></ol>
    <label class="fld">Tarefa de todo dia<div class="li" style="padding:0"><textarea readonly class="grow" style="min-height:70px">${esc(TAREFA_POSTS)}</textarea><button class="btn sm" type="button" data-copiar="${esc(TAREFA_POSTS)}">${ic('copy')}Copiar</button></div></label>
    <label class="fld">Tarefa de toda segunda<div class="li" style="padding:0"><textarea readonly class="grow" style="min-height:70px">${esc(TAREFA_CONCORRENTES)}</textarea><button class="btn sm" type="button" data-copiar="${esc(TAREFA_CONCORRENTES)}">${ic('copy')}Copiar</button></div></label></div>
`;
};
CONFIG.nuvem = () => cfgNuvem();
async function cfgNuvem() {
  const st = await rpc('claude_nuvem_info', { _negocio: N() }).catch(() => null);
  return `<div class="card cp"><h2>Claude na nuvem</h2><p class="mute small" style="margin-top:0">Os pedidos pro Claude no painel vão primeiro pro computador com a extensão. Com o computador desligado, o cliente pode mandar pela nuvem (até 5 por dia, limite do Claude), pela tarefa configurada aqui.</p>
    <div class="aviso ${st?.ligado ? 'g' : ''}">${st?.ligado ? 'Ativo' + (st.ultimo_disparo ? '. Último pedido mandado ' + esc(quando(st.ultimo_disparo)) : '') + '.' : 'Não configurado. Com o computador desligado, os pedidos ficam esperando.'}</div>
    <div class="row" style="margin-top:12px"><button class="btn ${st?.ligado ? '' : 'pri'}" type="button" data-nuvemabre>${st?.ligado ? 'Trocar o token' : 'Configurar'}</button>${st?.ligado ? '<button class="btn" type="button" data-nuvemoff>Desligar</button>' : ''}</div>
    <div id="nuvem-cfg" hidden><ol class="passos" style="margin-top:14px"><li>No Claude do cliente, com o conector do sistema já adicionado (aba Claude do cliente), crie uma <b>tarefa agendada</b> sem horário, com o texto abaixo.</li>
      <li>Nessa tarefa, ligue o <b>gatilho por API</b> e copie o <b>endereço</b> e o <b>token</b> que aparecem.</li>
      <li>Cole os dois aqui e salve.</li></ol>
    <label class="fld">Texto da tarefa dos pedidos<div class="li" style="padding:0"><textarea readonly class="grow" style="min-height:90px">${esc(TAREFA_PEDIDOS)}</textarea><button class="btn sm" type="button" data-copiar="${esc(TAREFA_PEDIDOS)}">${ic('copy')}Copiar</button></div></label>
    <form class="form" id="fpednuvem" style="margin-top:10px"><label class="fld">Endereço do gatilho<input name="url" autocomplete="off" placeholder="https://api.anthropic.com/v1/claude_code/routines/trig_.../fire"></label>
      <label class="fld">Token<input type="password" name="token" autocomplete="off" placeholder="${st?.ligado ? 'Já tem um salvo. Cole outro pra trocar.' : 'sk-ant-...'}"><small>Fica guardado fechado; só o servidor usa.</small></label>
      <div class="row"><button class="btn pri">Salvar</button></div></form></div></div>`;
}
CONFIG.whatsapp = async () => {
  const pcs = await q(sb.from('computadores').select('*').eq('negocio_id', N()).order('visto_em', { ascending: false }));
  return `<div class="card"><div class="ch"><h2>Extensão no PC</h2></div><div class="lista">${pcs.map(p => { const ok = Date.now() - new Date(p.visto_em) < 30 * 60e3; return `<div class="li"><span class="pill ${ok ? 'g' : 'r'}">${ok ? 'ligada' : 'desligada'}</span><div class="grow">${esc(p.pc)}${p.versao ? ' · versão ' + esc(p.versao) : ''}</div><span class="mute small">${esc(quando(p.visto_em))}</span></div>`; }).join('') || '<div class="vazio">A extensão ainda não foi ligada em nenhum PC deste negócio.</div>'}</div>
    <div class="cp" style="border-top:1px solid var(--line)"><a class="btn pri" id="bext-exe" href="https://layers.voxvisual.com.br/sistemas/extensao/InstalarSistemaAtendimento.exe?_force=1" download>Baixar o instalador (Windows)</a> <a class="btn" id="bext-zip" href="https://layers.voxvisual.com.br/sistemas/extensao/SistemaAtendimento.zip?_force=1" download>Só o zip</a> <span class="mute small" id="bext-v"></span></div></div>
  <div class="card"><div class="ch"><h2>Como instalar no computador que atende</h2></div><div class="pad"><ol class="passos">
    <li>Crie o login do dono em <a href="#/n/${N()}/config/equipe">Equipe</a> (você escolhe o e-mail e a senha). É com ele que a extensão sabe de qual negócio é.</li>
    <li>No computador que vai atender, baixe o <b>instalador</b> no botão acima e abra (se o Windows avisar, clique em Mais informações e Executar assim mesmo). Ele põe a extensão numa pasta certa, liga a atendente ao Claude do computador e já abre as extensões do Chrome.</li>
    <li>No Chrome, ligue o <b>Modo do desenvolvedor</b> (canto de cima, à direita) e clique em <b>Carregar sem compactação</b>. Na janela, clique na barra de endereço lá em cima, aperte <b>Ctrl+V</b> (o instalador já copiou o endereço da pasta), Enter e <b>Selecionar pasta</b>.</li>
    <li>O instalador cuida do resto sozinho: se faltar o Node.js ele baixa, se faltar o <b>Claude Code</b> ele instala (instalador oficial da Anthropic), e se o Claude não estiver logado abre uma janela do Claude. Nessa janela, entre com a conta da assinatura do Claude do cliente (Pro ou maior; o plano grátis não funciona) e feche.</li>
    <li>Abra <b>web.whatsapp.com</b> e aperte F5. A faixa preta aparece em cima e o painel <b>Ajustes</b> abre sozinho: entre com o e-mail e a senha do passo 1. O WhatsApp recarrega já com o negócio.</li>
    <li>Ainda em Ajustes, clique em <b>Testar</b> no "Claude deste computador". Tem que aparecer "Funcionando". Se aparecer erro, o motivo vem escrito ali.</li>
    <li>Confira as etapas do CRM (botão <b>Configurar</b> em cima da lista de conversas) e ligue o robozinho nas conversas que a atendente vai atender. Pronto: aqui em cima o computador aparece como ligado.</li>
  </ol><p class="mute small">Pode instalar em mais de um computador: só um atende por vez, e dá pra trocar qual atende pela própria extensão. Atualização: quando sai versão nova aparece o botão <b>Nova versão: atualizar</b> na faixa de cima da extensão (ou em Ajustes, Procurar atualização). Um clique e o WhatsApp recarrega já atualizado, sem baixar nada.</p></div></div>`;
};
CONFIG.pagina = async () => {
  const s = n().site || {};
  const c = (k, t, ph = '') => `<label class="fld">${t}<input name="${k}" value="${esc(s[k] || '')}" placeholder="${esc(ph)}"></label>`;
  const lista = (k, t, ph) => `<label class="fld">${t}<textarea name="${k}" placeholder="${esc(ph)}">${esc((s[k] || []).map(x => Array.isArray(x) ? x.join(' | ') : typeof x === 'string' ? x : (x.nome || x.t || '')).join('\n'))}</textarea></label>`;
  return `<div class="card cp"><form class="form" id="fpag">
    <div class="row" style="justify-content:space-between;align-items:center"><span class="mute small">A página fica em <a href="${esc(paginaURL())}" target="_blank" rel="noopener">${esc(paginaURL())}</a></span><a class="btn sm" href="${esc(paginaURL())}" target="_blank" rel="noopener">Ver a página</a></div>
    <div class="g2"><label class="fld">Domínio do cliente (opcional)<input name="_dominio" value="${esc(n().dominio || '')}" placeholder="clinicabellapele.com.br"></label><label class="fld">Pixel da Meta (número)<input name="_pixel" value="${esc(n().pixel_meta || '')}" inputmode="numeric"></label></div>
    ${c('titulo', 'Título', 'Ex.: Sua pele renovada em 1 sessão')}${c('sub', 'Subtítulo')}
    <div class="g2">${c('cta', 'Texto do botão', 'Chamar no WhatsApp')}${c('msg', 'Mensagem que já vem escrita no WhatsApp', 'Oi! Vim pelo site e quero saber mais.')}</div>
    <div class="g2">${c('endereco', 'Endereço na página')}${c('fim', 'Chamada do final', 'Ex.: Vem fazer sua avaliação')}</div>
    ${lista('servicos', 'Serviços (um por linha: nome | o que é)', 'Limpeza de pele | Remove cravos em 1 sessão')}
    <div class="g2">${lista('selos', 'Selos embaixo do botão (um por linha)', 'Avaliação gratuita')}${lista('passos', 'Como funciona (um passo por linha)', 'Você chama no WhatsApp')}</div>
    ${lista('fotos', 'Fotos (link do post do Instagram ou da imagem, uma por linha; a 1ª vai no topo)', 'https://www.instagram.com/p/...')}
    <div class="g2">${c('nota', 'Nota no Google', 'Ex.: 4,9 no Google')}${c('total_avaliacoes', 'Quantas avaliações', '120')}</div>
    ${lista('avaliacoes', 'Avaliações (uma por linha: nome | estrelas | texto)', 'Ana | 5 | Atendimento impecável')}
    ${lista('faq', 'Perguntas (uma por linha: pergunta | resposta)', 'Quanto custa? | O preço sai na avaliação')}
    <div><button class="btn pri">Salvar e publicar</button></div><p class="mute small" style="margin:0">Salvou, a página já muda. O WhatsApp, o @, o horário e a cor vêm de Dados do negócio.</p></form></div>`;
};
CONFIG.equipe = async () => {
  // Dono do sistema (16/12/2026): sem convite. O administrador cria o e-mail e a senha e troca quando quiser.
  const eq = await rpc('equipe_listar', { _negocio: N() });
  return `<div class="card"><div class="ch"><h2>Quem entra neste negócio</h2></div><div class="lista">${eq.map(e => `<div class="li" style="flex-wrap:wrap"><div class="av">${esc(ini(e.nome || e.email))}</div><div class="grow">${esc(e.nome || e.email)}<div class="mute small">${esc(e.email)}</div></div><span class="pill">${esc(e.papel)}</span><button class="btn sm" data-lgabrir="${e.user_id}">Trocar senha ou e-mail</button><button class="btn sm perigo" data-tirar="${e.user_id}">Tirar</button>
    <form class="form" data-lgform="${e.user_id}" hidden style="width:100%;margin-top:10px"><div class="g2"><label class="fld">E-mail novo (deixe vazio pra manter)<input type="email" name="email" placeholder="${esc(e.email)}" autocomplete="off"></label><label class="fld">Senha nova (deixe vazio pra manter)<input type="text" name="senha" minlength="6" autocomplete="off"></label></div><div><button class="btn pri">Salvar</button></div></form></div>`).join('') || '<div class="vazio">Ninguém ainda. Crie o login do dono abaixo.</div>'}</div></div>
  <div class="card cp"><h2>Criar login</h2><form class="form" id="flogin" style="margin-top:12px"><div class="g2"><label class="fld">Nome<input name="nome" autocomplete="off"></label><label class="fld">Papel<select name="papel"><option value="dono">Dono</option><option value="equipe">Equipe</option></select></label></div>
    <div class="g2"><label class="fld">E-mail<input type="email" name="email" required autocomplete="off"></label><label class="fld">Senha<input type="text" name="senha" required minlength="6" autocomplete="off"></label></div>
    <div><button class="btn pri">Criar login</button></div><p class="mute small" style="margin:0">Você define o e-mail e a senha. Com eles a pessoa entra no painel e na extensão do WhatsApp. Se o e-mail já tiver conta, a senha é trocada pela nova.</p></form></div>`;
};

/* ═════════ Conversa inicial (dono, 16/12/2026): a atendente conhece o negócio ═════════
   Mora na tela "Base da atendente" (dono, 16/12/2026: nada de popup no Painel); o Painel só mostra um aviso com o botão
   "Configurar", que leva pra lá com a conversa aberta. Uma pergunta por vez, de acordo com o tipo de negócio
   (CV_KITS; ramo fora da lista cai nas perguntas gerais, já falando o nome do ramo). O que o sistema já sabe, ela só
   confirma. No fim mostra as regras, grava em `instrucoes` e aponta o "Ensine a atendente". Não depende do PC nem da
   extensão. Fica em `conversa_inicial`: sem linha = negócio novo (aviso no Painel); dispensada = tocou em "Agora não"; pronta = já fez. */
// [nome no botão, como reconhecer (sem acento), serviços, preço, 3 perguntas do ramo [assunto, pergunta, exemplo]]
const CV_KITS = [
  ['Oficina ou carro', /automotiv|oficina|mecanic|lava.?(jato|rapido)|funilaria|pneu|auto.?center/, ['Que serviços vocês fazem aí na oficina, e em que tipo de carro ou moto?', 'Ex.: revisão, freio, suspensão; carro nacional'], ['Orçamento: eu posso passar algum preço ou precisa ver o carro antes?', 'Ex.: só depois de avaliar; a avaliação é grátis'], [
    ['O que pedir antes do orçamento', 'O que eu já peço pro cliente pra adiantar o orçamento?', 'Ex.: modelo, ano e o que está acontecendo'],
    ['Prazo e entrega do carro', 'Quanto tempo o carro costuma ficar aí? Vocês buscam e levam?', 'Ex.: revisão sai no mesmo dia; não buscamos'],
    ['Peças e garantia', 'E peça e garantia, como funciona? O cliente pode levar a peça dele?', 'Ex.: garantia de 90 dias; não usamos peça do cliente']]],
  ['Pet shop ou veterinária', /\bpets?\b|veterin|banho e tosa|\btosa/, ['O que vocês fazem pelos bichinhos aí?', 'Ex.: banho, tosa, consulta, vacina, ração'], ['Como é o preço? Muda pelo porte ou pela raça?', 'Ex.: banho P R$ 50, M R$ 65, G R$ 90'], [
    ['O que perguntar sobre o pet', 'O que eu pergunto do pet antes de marcar?', 'Ex.: raça, porte, idade e se é bravinho'],
    ['Buscar e levar o pet', 'Vocês buscam e levam o pet em casa? Como funciona?', 'Ex.: sim, no centro, R$ 10'],
    ['Emergência e vacina', 'Se alguém chegar com emergência ou perguntar de vacina, o que eu faço?', 'Ex.: emergência me chama na hora; pro banho tem que estar vacinado']]],
  ['Salão ou barbearia', /barbe(aria|iro)|cabel|salao(?! de (fest|event))|manicure|\bunhas?\b|maqui(agem|ador)/, ['O que o pessoal faz aí com vocês?', 'Ex.: corte, barba, coloração, manicure'], ['Me passa os preços? Os que mudam conforme o cabelo, me fala como eu explico.', 'Ex.: corte R$ 40; coloração só avaliando'], [
    ['Profissionais', 'Quem atende aí? O cliente pode escolher com quem quer fazer?', 'Ex.: Ana faz cor, Bia faz unha; pode escolher'],
    ['Encaixe e atraso', 'E se a pessoa atrasar ou quiser um encaixe, como fica?', 'Ex.: 10 min de tolerância; encaixe só comigo'],
    ['Pacotes e noivas', 'Tem pacote, plano mensal ou atendimento de noiva e festa?', 'Ex.: plano de 4 cortes por R$ 140']]],
  ['Estética', /estetic|sobrancelh|cilios|micropig|depila|\bspa\b|massag|limpeza de pele|beleza/, ['Quais procedimentos você faz?', 'Ex.: limpeza de pele, peeling, drenagem'], ['Sobre preço: eu já posso passar o valor ou só depois da avaliação?', 'Ex.: limpeza de pele R$ 120; o resto só na avaliação'], [
    ['Avaliação', 'Como funciona a sua avaliação? É paga? Quanto tempo dura?', 'Ex.: é grátis e dura 30 minutos'],
    ['Preparo e cuidados', 'Tem algum preparo antes ou cuidado depois que eu preciso avisar?', 'Ex.: vir sem maquiagem; não tomar sol por 3 dias'],
    ['Quem não pode fazer', 'Tem alguém que não pode fazer algum procedimento, ou que precisa falar com você antes?', 'Ex.: grávida e quem usa ácido falam comigo antes']]],
  ['Dentista', /dentist|odont|ortodon/, ['Quais tratamentos vocês fazem na clínica?', 'Ex.: limpeza, canal, aparelho, implante'], ['Se perguntarem o preço, eu falo o quê?', 'Ex.: só depois da avaliação'], [
    ['Primeira consulta', 'Como é a primeira consulta? É paga? O que a pessoa precisa levar?', 'Ex.: avaliação grátis, levar exame se tiver'],
    ['Convênios', 'Vocês aceitam convênio? Quais?', 'Ex.: só particular, com recibo pra reembolso'],
    ['Dor e urgência', 'Se alguém chegar com dor, o que eu faço?', 'Ex.: oferece encaixe no mesmo dia e me chama']]],
  ['Clínica ou saúde', /clinica|medic|psicolog|nutri|fisio|terapeut|fonoaud|consultorio/, ['Quais atendimentos você faz?', 'Ex.: consulta, retorno, sessão de fisioterapia'], ['Qual o valor da consulta? Eu posso falar ou prefere que eu te chame?', 'Ex.: R$ 250, retorno em 30 dias sem custo'], [
    ['Convênios e reembolso', 'Atende convênio? Quais? Dá recibo pra reembolso?', 'Ex.: só particular, com recibo'],
    ['Presencial ou online', 'O atendimento é presencial, online ou os dois? Quanto tempo dura?', 'Ex.: os dois, 50 minutos'],
    ['Remarcar e urgência', 'Como fica se a pessoa precisar remarcar? E se for urgência?', 'Ex.: remarcar com 24h; urgência procura o pronto-socorro']]],
  ['Comida ou restaurante', /restaurante|lanch|pizz|hamburg|marmit|\bacai|confeit|\bdoces?\b|\bbolos?\b|padaria|delivery|cafeteria|\bbar\b|churrasc|comida|salgad|sorvet/, ['O que tem de bom aí? Me conta o que vocês vendem, e o link do cardápio se tiver.', 'Ex.: pizza, porção e bebida; cardápio em...'], ['Me passa os preços principais, ou eu mando sempre o cardápio?', 'Ex.: manda o cardápio; combo do dia R$ 35'], [
    ['Entrega', 'Vocês entregam? Em quais bairros, quanto custa e em quanto tempo chega?', 'Ex.: cidade toda, R$ 5, uns 40 minutos'],
    ['Como pedir', 'Como o cliente faz o pedido? Eu já posso anotar por aqui?', 'Ex.: anota o pedido, o endereço e a forma de pagar'],
    ['Reserva e encomenda', 'Tem reserva de mesa ou encomenda? Com quanto tempo antes?', 'Ex.: bolo com 3 dias; reserva até as 18h']]],
  ['Advocacia', /advoca|advogad|juridic/, ['Em quais áreas você atua?', 'Ex.: família, trabalhista, criminal'], ['Se perguntarem de honorários, o que eu respondo?', 'Ex.: só depois da consulta'], [
    ['Primeira consulta', 'Como é a primeira conversa com você? É paga? Presencial ou online?', 'Ex.: consulta de R$ 200, online ou no escritório'],
    ['O que pedir do caso', 'O que eu posso perguntar do caso antes de passar pra você?', 'Ex.: nome, cidade e um resumo, sem documentos'],
    ['Urgência', 'O que é urgência pra você e tem que chegar na hora?', 'Ex.: prisão, prazo vencendo, audiência amanhã']]],
  ['Academia ou personal', /academia|personal|crossfit|pilates|\byoga|treino|\blutas?\b|jiu/, ['Quais aulas ou modalidades vocês têm?', 'Ex.: musculação, funcional, spinning'], ['Quais são os planos e os valores?', 'Ex.: mensal R$ 99, trimestral R$ 270'], [
    ['Aula experimental', 'Tem aula experimental? Como a pessoa marca?', 'Ex.: 1 aula grátis, com horário marcado'],
    ['Matrícula e cancelamento', 'Tem matrícula? E pra cancelar ou trancar, como é?', 'Ex.: sem matrícula; avisar 30 dias antes'],
    ['O que precisa pra começar', 'O que a pessoa precisa levar ou ter pra começar?', 'Ex.: toalha, tênis e atestado']]],
  ['Escola ou curso', /escola|\bcursos?\b|\baulas?\b|profess|idioma|ingles|\bensin/, ['Quais cursos ou aulas vocês oferecem?', 'Ex.: inglês pra adulto e criança'], ['Quanto custa? Tem matrícula ou material à parte?', 'Ex.: R$ 180 por mês, material R$ 90'], [
    ['Turmas e formato', 'Como são as turmas? Presencial, online, que horários?', 'Ex.: até 8 alunos, à noite e no sábado'],
    ['Aula de teste', 'Dá pra fazer uma aula de teste antes?', 'Ex.: sim, a primeira é grátis'],
    ['Matrícula e certificado', 'Como a pessoa se matricula? Tem certificado no fim?', 'Ex.: manda nome e CPF; tem certificado']]],
  ['Imobiliária', /imobili|imove(l|is)/, ['Você trabalha com venda, aluguel ou os dois? Que tipo de imóvel e em que região?', 'Ex.: casa e lote, venda e aluguel, no centro'], ['Sobre valores: eu posso falar o preço do imóvel ou passo pra você?', 'Ex.: pode falar o preço do anúncio; desconto é comigo'], [
    ['O que perguntar ao interessado', 'O que eu pergunto pra saber o que a pessoa procura?', 'Ex.: bairro, quartos e até quanto quer pagar'],
    ['Visita', 'Como funciona pra marcar uma visita?', 'Ex.: de segunda a sábado, sempre com o corretor'],
    ['Documentos e financiamento', 'O que a pessoa precisa pra alugar ou financiar?', 'Ex.: renda de 3x o aluguel; fiador ou caução']]],
  ['Festa, evento ou foto', /fotograf|filmag|\bvideos?\b|evento|buffet|\bfestas?\b|decorac|\bbanda\b|\bdj\b|cerimonial/, ['O que você faz e pra que tipo de evento?', 'Ex.: foto e vídeo de casamento e aniversário'], ['Tem pacote com valor, ou cada orçamento é de um jeito?', 'Ex.: a partir de R$ 800; o certo só com a data'], [
    ['O que pedir pro orçamento', 'O que eu preciso perguntar pra você montar o orçamento?', 'Ex.: data, cidade, horário e nº de convidados'],
    ['Reserva da data', 'Como a pessoa garante a data?', 'Ex.: contrato e 30% de sinal'],
    ['Viagem e prazo', 'Você atende em outra cidade? E o prazo de entrega?', 'Ex.: sim, com taxa; fotos em 30 dias']]],
  ['Pousada ou hotel', /pousada|hotel|\bchales?\b|hostel|hospedagem/, ['Que quartos vocês têm e o que tem na hospedagem?', 'Ex.: casal e família, café da manhã, piscina'], ['Como são as diárias? Mudam no feriado?', 'Ex.: casal R$ 220; feriado é pacote'], [
    ['Entrada e saída', 'Qual o horário de entrada e de saída?', 'Ex.: entra às 14h, sai até as 12h'],
    ['Reserva e cancelamento', 'Como garante a reserva, e se cancelar?', 'Ex.: 50% de sinal; devolve até 7 dias antes'],
    ['Crianças e pets', 'Criança paga? Pode levar pet?', 'Ex.: até 5 anos não paga; pet pequeno pode']]],
  ['Serviço em casa ou obra', /eletric|encanad|pintor|pedreiro|reforma|ar.?condicionado|marcen|construc|limpeza|dedetiz|vidrac|serralh|jardin/, ['Quais serviços você faz?', 'Ex.: instalação, manutenção e limpeza de ar'], ['Como funciona o orçamento? Eu posso passar algum valor?', 'Ex.: visita grátis; instalação a partir de R$ 400'], [
    ['Onde atende', 'Em quais bairros ou cidades você atende? Cobra deslocamento?', 'Ex.: a cidade toda, sem taxa'],
    ['O que pedir antes da visita', 'O que eu já peço pro cliente antes da visita?', 'Ex.: endereço, foto do lugar e o problema'],
    ['Prazo e garantia', 'Em quanto tempo você costuma ir, e tem garantia?', 'Ex.: em até 2 dias; garantia de 3 meses']]],
  ['Loja', /\blojas?\b|roupa|calcad|boutique|\botica|joia|\bmove(l|is)\b|presente|cosmetic|perfum|acessorio|celular|eletron/, ['O que você vende aí na loja?', 'Ex.: roupa feminina do P ao GG'], ['Sobre preço: eu posso falar, ou mando o catálogo?', 'Ex.: pode falar; catálogo em...'], [
    ['Entrega e envio', 'Você entrega ou envia? Pra onde, quanto custa?', 'Ex.: na cidade grátis; Correios pro Brasil'],
    ['Troca e devolução', 'Como funciona a troca?', 'Ex.: em até 7 dias, com etiqueta'],
    ['Estoque e reserva', 'Se perguntarem se tem um tamanho ou modelo, o que eu faço? Dá pra reservar?', 'Ex.: me chama pra conferir; reservo por 24h']]]
];
const cvLimpa = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cvKit = tipo => { const t = cvLimpa(tipo); return CV_KITS.find(k => cvLimpa(k[0]) === t) || CV_KITS.find(k => k[1].test(t)) || null; };
const cvGeral = tipo => { const t = tipo ? `"${tipo}"` : 'seu negócio'; return [null, null, [tipo ? `Legal! E em ${t}, o que você oferece, exatamente?` : 'O que você vende ou faz, exatamente?', 'Ex.: os produtos ou serviços principais'], ['Sobre preço: o que eu posso falar pros clientes?', 'Ex.: pode passar a tabela; desconto é comigo'], [
  ['Como o cliente compra ou contrata', 'Como funciona pra fechar com você, do começo ao fim?', 'Ex.: conversa, orçamento, sinal e marca o dia'],
  ['O que perguntar ao cliente', 'O que eu preciso perguntar pro cliente antes de passar pra você?', 'Ex.: nome, cidade e o que ele precisa'],
  ['Dúvida mais comum', 'Qual é a dúvida que mais chega, e o que você costuma responder?', 'Ex.: "Tem garantia?" Sim, de 3 meses']]]; };
const CV_NEG = /^(n(a|ã)o( (tem|sei|tenho))?( (nada|nenhum|nenhuma))?|nada|nenhum|nenhuma|por enquanto n(a|ã)o|-)[.!]?$/i;

let CV = null; // { neg, hash, linha, ins, fase, rascunho, regras, gravando, pensa, tempo }
const cvVazia = () => ({ situacao: 'andando', respostas: [], anteriores: {}, regras_ids: [] });
const cvLer = async () => (await q(sb.from('conversa_inicial').select('*').eq('negocio_id', N()).limit(1)))[0] || null;
const cvTipo = l => { const r = (l.respostas || [])[0]; return r ? (r.conf ? r.conf : r.r) || '' : ''; };
// Ao refazer: o que ele tinha respondido antes. Mudou de ramo = as 3 perguntas do ramo são outras, não aproveita.
function cvAnt(l, k) { const a = l.anteriores || {}, t = cvTipo(l); if (/^ramo/.test(k) && a.tipo && t && cvKit(t) !== cvKit(a.tipo)) return ''; return a[k] || ''; }
// A lista tem sempre o mesmo tamanho em qualquer ramo: a posição = quantas respostas já foram
function cvPassos(l) {
  const m = S.neg.marca || {}, sub = m.sub || m.nicho || '', tipo = cvTipo(l), k = cvKit(tipo) || cvGeral(tipo);
  const serv = CV.ins.filter(i => /^Serviço: /.test(i.texto)).map(i => i.texto.slice(9).split(' – ')[0].trim());
  const conf = (sabe, t) => sabe ? { conf: sabe, pergunta: t } : {};
  const L = [
    { k: 'tipo', assunto: 'Tipo de negócio', pergunta: 'Pra começar: que tipo de negócio você tem?', ex: 'Escreva do seu jeito', ops: CV_KITS.map(x => x[0]), ...conf(sub, `Pra começar: vi aqui que você trabalha com "${sub}". É isso mesmo?`), ...(sub ? { ops: null } : {}) },
    { k: 'servicos', assunto: 'Serviços e produtos', neg: 1, pergunta: k[2][0], ex: k[2][1], ...conf(serv.join(', '), `Já tenho anotado que você faz: ${serv.join(', ')}. Tá completo ou falta alguma coisa?`), ...(serv.length ? { assunto: 'Mais sobre os serviços', sim: 'Tá completo', ex: 'Escreva o que falta ou o que mudou' } : {}) },
    { k: 'preco', assunto: 'Preços', pergunta: k[3][0], ex: k[3][1] },
    ...k[4].map((x, i) => ({ k: 'ramo' + (i + 1), assunto: x[0], pergunta: x[1], ex: x[2] })),
    { k: 'horario', assunto: 'Horário de atendimento', pergunta: 'Quais dias e horários vocês atendem?', ex: 'Ex.: segunda a sexta, 8h às 18h; sábado até 12h', ...conf(m.horario, `O horário de atendimento que eu tenho é: ${m.horario}. Tá certo?`), troca: /^Horário de atendimento: / },
    { k: 'endereco', assunto: 'Endereço', pergunta: 'Onde fica? Se não tiver lugar fixo, me fala como você atende.', ex: 'Ex.: Rua das Flores, 10, Centro; ou só online', ...conf(m.endereco, `E o endereço é este aqui: ${m.endereco}. Continua o mesmo?`), troca: /^Endereço: / },
    { k: 'pagamento', assunto: 'Formas de pagamento', pergunta: 'Como o pessoal pode pagar?', ex: 'Toque nas opções e complete se quiser', ops: ['Pix', 'Dinheiro', 'Cartão de débito', 'Cartão de crédito', 'Parcelado no cartão', 'Boleto'], multi: 1 },
    { k: 'nunca', assunto: 'Nunca fale nem prometa isto aos clientes', neg: 1, pergunta: 'Tem alguma coisa que eu nunca posso falar ou prometer pro cliente?', ex: 'Ex.: nunca dar desconto nem garantir resultado', ops: ['Nada por enquanto'] },
    { k: 'chamar', assunto: 'Pare e chame o dono quando', neg: 1, pergunta: 'E quando é que eu paro tudo e te chamo?', ex: 'Ex.: reclamação, desconto, cliente bravo', ops: ['Reclamação', 'Pedido de desconto', 'Cancelamento', 'Quando pedirem pra falar com uma pessoa'], multi: 1 },
    { k: 'tom', assunto: 'Jeito de falar com os clientes', pergunta: 'Última! Como você quer que eu fale com os seus clientes?', ex: 'Ou me explique do seu jeito', ops: ['Bem informal, como amiga', 'Simpática e direta', 'Mais formal'] }
  ];
  return L.map(p => { if (p.troca && p.conf) p.assunto += ' (atualizado pelo dono, vale este)';
    if (p.conf && cvAnt(l, p.k)) { // ao refazer, vale o que ele já tinha respondido, não o cadastro
       p.conf = null; if (p.k !== 'servicos') p.pergunta = { tipo: 'Pra começar: que tipo de negócio você tem?', horario: 'Quais dias e horários vocês atendem?', endereco: 'Onde fica? Se não tiver lugar fixo, me fala como você atende.' }[p.k]; }
    return p; });
}
const CV_OK = ['Boa, anotei.', 'Entendi!', 'Show, já guardei.', 'Perfeito.', 'Anotado aqui.', 'Ah, bom saber.', 'Beleza!'];
const CV_PULA = ['Sem problema, vamos pra próxima.', 'Tranquilo, depois você me conta.'];
const cvRosto = (cl = '') => `<span class="cv-rosto ${cl}" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23"/><g class="o"><ellipse cx="17" cy="21" rx="2.6" ry="3.6"/><ellipse cx="31" cy="21" rx="2.6" ry="3.6"/></g><path d="M15.5 29.5c2.4 3.6 5.3 5 8.500 5s6.100-1.400 8.500-5"/></svg></span>`;

// Botão do cartão "Ensine a atendente", na Base
function cvBotao(l) {
  const n = (l?.respostas || []).length;
  return `<button class="btn sm" data-cvabre="${l?.situacao === 'pronta' ? 'refaz' : ''}">${l?.situacao === 'pronta' ? 'Refazer a configuração' : n ? `Continuar a configuração (${n} de 12)` : 'Configurar a atendente'}</button>`;
}
// Aviso do Painel: some quando termina ou no "Agora não" (o botão continua na Base)
function cvAviso(l) {
  if (S.papel === 'equipe' || ['pronta', 'dispensada'].includes(l?.situacao)) return '';
  const n = (l?.respostas || []).length;
  return `<div class="card cv-aviso">${cvRosto()}<div class="grow"><h2>${n ? 'Falta terminar de configurar a sua atendente' : 'Configure a inteligência da sua atendente'}</h2><p>${n ? `Você já respondeu ${n} de 12 perguntas. Ela continua de onde parou.` : 'Responda umas perguntinhas sobre o seu negócio e ela atende os clientes do seu jeito.'}</p></div>
    <div class="row"><button class="btn" data-cvdepois>Agora não</button><button class="btn pri" data-cvir>${n ? 'Continuar' : 'Configurar'}</button></div></div>`;
}
// Depois de desenhar a Base: a tela pode ter sido redesenhada com a conversa aberta, então põe de volta
function cvNaBase() {
  if (CV?.linha) return cvMontar(); if (CV) return;
  const l = S.cache.cv, pediu = S.cache.cvIr; S.cache.cvIr = false;
  if (pediu || (S.papel !== 'equipe' && (!l || l.situacao === 'andando'))) void cvAbrir(false);
}
function cvMontar(foco) {
  const d = document.getElementById('cv'); if (!d || !CV) return;
  d.innerHTML = '<div class="card cv" role="region" aria-label="Configuração da atendente"></div>';
  d.onclick = ev => { ev.stopPropagation(); void cvClique(ev); }; d.onkeydown = cvTecla; cvDesenhar(foco);
}
async function cvAbrir(refaz) {
  if (CV) return; const meu = CV = { neg: N(), hash: location.hash, fase: 'chat', ins: [], rascunho: null };
  try {
    const [l, ins] = await Promise.all([cvLer(), q(sb.from('instrucoes').select('id,texto').eq('negocio_id', N()).eq('ativo', true).order('ordem').order('id'))]);
    if (CV !== meu) return;
    // regras que vieram da conversa anterior não contam como "já sei": elas é que vão ser trocadas
    const minhas = new Set((l?.regras_ids || []).map(Number)); CV.ins = ins.filter(i => !minhas.has(+i.id)); CV.linha = l || cvVazia();
    if (refaz && l?.situacao === 'pronta') { const ant = {}; (l.respostas || []).forEach(r => { if (r.r && !r.conf) ant[r.k] = r.r; }); await cvGravar({ situacao: 'andando', respostas: [], anteriores: ant }); }
    else if (l && l.situacao !== 'andando') await cvGravar({ situacao: 'andando' });
    if (CV !== meu) return;
    if (CV.linha.respostas.length >= cvPassos(CV.linha).length) cvIrResumo();
  } catch (e) { if (CV === meu) CV = null; return aviso(msgErro(e), true); }
  cvMontar(true); document.getElementById('cv')?.scrollIntoView({ block: 'nearest' });
}
async function cvGravar(m) {
  const n = { ...CV.linha, ...m, negocio_id: CV.neg }, neg = CV.neg;
  await q(sb.from('conversa_inicial').upsert({ negocio_id: neg, situacao: n.situacao, respostas: n.respostas, anteriores: n.anteriores || {}, atualizado_em: new Date().toISOString() }, { onConflict: 'negocio_id' }));
  if (CV?.neg === neg) CV.linha = n; S.cache.cv = n;
}
function cvSoltar() { if (!CV) return; clearTimeout(CV.tempo); CV = null; const d = document.getElementById('cv'); if (d) d.innerHTML = ''; }
async function cvFechar() {
  if (!CV || CV.gravando) return; const acabou = CV.fase === 'fim';
  if (!acabou) { try { await cvGravar({ situacao: 'pausada' }); } catch { /* sem internet: fecha assim mesmo, as respostas já estão salvas */ } }
  cvSoltar(); if (!acabou) aviso('Paramos por aqui. Pra continuar, é só tocar em "Continuar a configuração".'); render();
}
function cvIrResumo() {
  const l = CV.linha;
  // pulou ou nem chegou na pergunta ao refazer: o que ele já tinha ensinado continua valendo
  CV.regras = cvPassos(l).map(p => { const r = l.respostas.find(x => x.k === p.k); return { k: p.k, p, r: r?.conf ? '' : r?.r || cvAnt(l, p.k) }; })
    .filter(({ r, p }) => r && !(p.neg && (CV_NEG.test(r.trim()) || r === 'Nada por enquanto')))
    .map(({ k, p, r }) => ({ k, texto: `${p.assunto}: ${r.replace(/\s*\n+\s*/g, '; ')}` }));
  CV.fase = 'resumo';
}
function cvDesenhar(foco = true) {
  const box = document.querySelector('#cv .cv'); if (!box || !CV) return;
  box.innerHTML = CV.fase === 'chat' ? cvChat() : CV.fase === 'resumo' ? cvResumo() : cvFim();
  const t = box.querySelector('#cv-txt'); if (t) { const cresce = () => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 130) + 'px'; }; cresce(); t.oninput = () => { CV.rascunho = t.value; cresce(); }; if (foco && window.innerWidth > 860) t.focus({ preventScroll: true }); }
  else if (foco) box.querySelector('.cv-foco')?.focus({ preventScroll: true });
  const m = box.querySelector('.cv-msgs'); if (m) m.scrollTop = CV.fase === 'chat' ? m.scrollHeight : 0;
}
const cvTopo = (sub, pct) => `<div class="cv-top">${cvRosto(CV.pensa ? 'pensa' : '')}<div class="grow"><b>Sua atendente</b><small>${sub}</small></div>${CV.fase === 'fim' ? '' : `<button class="btn sm" data-cvx>Continuar depois</button>`}</div><div class="cv-barra"><i style="width:${pct}%"></i></div>`;
function cvChat() {
  const l = CV.linha, ps = cvPassos(l), n = l.respostas.length, p = ps[n];
  const ia = t => `<div class="ci-m ia"><div class="ci-b">${esc(t)}</div></div>`;
  let h = ia(l.regras_ids?.length ? 'Oi de novo! Vamos atualizar o que eu sei do seu negócio. O que você já tinha me falado aparece escrito, é só mudar o que precisar.' : 'Oi! Eu sou a sua atendente, prazer. Antes de sair conversando com os seus clientes, quero conhecer o seu negócio. São 12 perguntinhas, uma de cada vez, e dá pra pular.');
  l.respostas.forEach((r, i) => { h += ia(r.p) + `<div class="ci-m eu"><div class="ci-b ${r.r ? '' : 'cv-pulou'}">${esc(r.r || 'Pular essa')}</div></div>`;
    if (i < n - 1 || !CV.pensa) h += ia(r.r ? CV_OK[i % CV_OK.length] : CV_PULA[i % 2]); });
  if (CV.pensa) return cvTopo('digitando...', Math.round(n / ps.length * 100)) + `<div class="ci-msgs cv-msgs">${h}<div class="ci-m ia"><div class="ci-b ci-pensando"><span></span><span></span><span></span></div></div></div>`;
  h += `<div class="ci-m ia cv-nova"><div class="ci-b">${esc(p.pergunta)}</div></div>`;
  const texto = CV.rascunho ?? (p.conf ? '' : cvAnt(l, p.k));
  const ops = p.conf ? `<button class="btn pri cv-op" data-cvsim>${p.sim || 'É isso mesmo'}</button>` : (p.ops || []).map(o => `<button class="btn cv-op" data-cvop="${esc(o)}">${esc(o)}</button>`).join('');
  return cvTopo(`Pergunta ${n + 1} de ${ps.length}`, Math.round(n / ps.length * 100)) + `<div class="ci-msgs cv-msgs" aria-live="polite">${h}</div>
    ${ops ? `<div class="cv-ops">${ops}</div>` : ''}
    <div class="ci-envio"><textarea id="cv-txt" rows="1" maxlength="1500" placeholder="${esc(p.conf ? (p.k === 'servicos' ? p.ex : 'Se mudou, escreva como é') : p.ex)}" aria-label="Sua resposta">${esc(texto)}</textarea><button class="btn pri" data-cvenvia aria-label="Enviar">${ic('send')}</button></div>
    <div class="cv-pe"><button class="btn sm" data-cvpula>Pular essa</button>${n ? '<button class="btn sm" data-cvvolta>Corrigir a anterior</button><span class="grow"></span><button class="btn sm" data-cvja>Terminar por aqui</button>' : ''}</div>`;
}
function cvResumo() {
  const r = CV.regras, refez = CV.linha.regras_ids?.length;
  return cvTopo('Confere pra mim?', 100) + `<div class="ci-msgs cv-msgs"><div class="ci-m ia"><div class="ci-b">${r.length ? 'Prontinho! Olha o que eu entendi. Se algo ficou torto, é só corrigir aqui mesmo.' : 'Você não me passou nada novo dessa vez, e tudo bem. Vou usar só o que eu já sabia.'}</div></div>
    ${r.map((x, i) => `<div class="cv-regra"><textarea data-cvr="${i}" maxlength="1700" rows="${Math.min(6, Math.ceil(x.texto.length / 52))}" aria-label="Regra ${i + 1}">${esc(x.texto)}</textarea><button class="btn sm" data-cvtira="${i}" aria-label="Tirar">${ic('x')}</button></div>`).join('')}
    ${refez ? '<div class="mute small">Estas regras entram no lugar das que você passou na conversa anterior. O que você ensinou por fora continua.</div>' : ''}</div>
    <div class="cv-pe fim"><button class="btn" data-cvvolta>Voltar</button><span class="grow"></span><button class="btn pri cv-foco" data-cvsalva>${r.length ? 'Tá certo, pode anotar' : 'Terminar'}</button></div>`;
}
function cvFim() {
  const n = CV.salvas;
  return `<div class="cv-confete" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i};--x:${(i * 37) % 100}%"></i>`).join('')}</div><div class="cv-final">${cvRosto('feliz')}
    <h2>${n ? 'Anotei tudo!' : 'Tudo certo!'}</h2><p>${n ? `Guardei ${n} regra${n > 1 ? 's' : ''} do seu negócio e já vou usar nas próximas respostas.` : 'Vou atender com o que eu já sabia do seu negócio.'}</p>
    <p>Se quiser me ensinar mais alguma coisa, é só escrever em <b>Ensine a atendente</b>, logo aqui embaixo. Esse campo também fica no Painel.</p>
    <div class="row"><button class="btn pri cv-foco" data-cvmostra>Me mostra onde fica</button><button class="btn" data-cvfim>Fechar</button></div></div>`;
}
async function cvResponder(r, conf) {
  if (!CV || CV.gravando || CV.pensa) return; const meu = CV, l = CV.linha, p = cvPassos(l)[l.respostas.length]; if (!p) return;
  CV.gravando = true;
  try { await cvGravar({ respostas: [...l.respostas, { k: p.k, p: p.pergunta, r: r || null, ...(conf ? { conf: p.conf } : {}) }] }); }
  catch (e) { return aviso(msgErro(e), true); } finally { meu.gravando = false; }
  if (CV !== meu) return; CV.rascunho = null; CV.pensa = true; cvDesenhar();
  CV.tempo = setTimeout(() => { if (CV !== meu) return; CV.pensa = false; if (CV.linha.respostas.length >= cvPassos(CV.linha).length) cvIrResumo(); cvDesenhar(); }, 750);
}
async function cvClique(ev) {
  const b = ev.target.closest('button'); if (!b || !CV) return; const d = b.dataset, t = document.getElementById('cv-txt');
  if (CV.gravando) return;
  document.querySelectorAll('#cv [data-cvr]').forEach(x => { if (CV.regras?.[+x.dataset.cvr]) CV.regras[+x.dataset.cvr].texto = x.value; });
  if (d.cvx !== undefined || d.cvfim !== undefined) return cvFechar();
  if (d.cvsim !== undefined) return cvResponder(b.textContent, true);
  if (d.cvenvia !== undefined) { const v = t.value.trim(); if (!v) { aviso('Escreva a resposta ou toque em "Pular essa".', true); return t.focus(); } return cvResponder(v); }
  if (d.cvpula !== undefined) return cvResponder(null);
  if (d.cvop !== undefined) { const p = cvPassos(CV.linha)[CV.linha.respostas.length]; if (!p.multi) return cvResponder(d.cvop);
    const ja = t.value.split(',').map(x => x.trim()).filter(Boolean), i = ja.findIndex(x => x.toLowerCase() === d.cvop.toLowerCase()); i < 0 ? ja.push(d.cvop) : ja.splice(i, 1);
    t.value = ja.join(', '); t.oninput(); b.classList.toggle('on', i < 0); return; }
  if (d.cvvolta !== undefined) { const u = CV.linha.respostas.at(-1); if (!u) { CV.fase = 'chat'; return cvDesenhar(); }
    CV.gravando = true; const meu = CV; try { await cvGravar({ respostas: CV.linha.respostas.slice(0, -1) }); } catch (e) { return aviso(msgErro(e), true); } finally { meu.gravando = false; }
    if (CV !== meu) return; CV.rascunho = u.conf ? null : u.r; CV.fase = 'chat'; return cvDesenhar(); }
  if (d.cvja !== undefined) { cvIrResumo(); return cvDesenhar(); }
  if (d.cvtira !== undefined) { CV.regras.splice(+d.cvtira, 1); return cvDesenhar(); }
  if (d.cvsalva !== undefined) {
    const meu = CV, regras = CV.regras.map(x => ({ ...x, texto: x.texto.trim() })).filter(x => x.texto), ps = cvPassos(CV.linha);
    // horário ou endereço que o dono corrigiu: a regra antiga sai, pra atendente não ler as duas
    const tirar = CV.ins.filter(i => ps.some(p => p.troca?.test(i.texto) && regras.some(r => r.k === p.k))).map(i => i.id);
    CV.gravando = true; b.disabled = true;
    try {
      // guarda do jeito que ficou no resumo, pra aparecer igual quando refizer
      await cvGravar({ respostas: ps.map(p => { const r = regras.find(x => x.k === p.k), a = CV.linha.respostas.find(x => x.k === p.k), pre = p.assunto + ': ';
        return { k: p.k, p: p.pergunta, r: r ? (r.texto.startsWith(pre) ? r.texto.slice(pre.length) : r.texto) : a?.conf ? a.r : null, ...(a?.conf && !r ? { conf: a.conf } : {}) }; }) });
      S.cache.cv = await rpc('conversa_inicial_concluir', { _negocio: CV.neg, _regras: regras.map(x => x.texto), _tirar: tirar }); if (CV !== meu) return; CV.salvas = regras.length; CV.fase = 'fim'; }
    catch (e) { aviso(msgErro(e), true); } finally { meu.gravando = false; b.disabled = false; }
    if (CV === meu && CV.fase === 'fim') await render(); return; } // redesenha: as regras novas já aparecem na lista
  if (d.cvmostra !== undefined) { cvSoltar(); S.cache.cvMostra = true; return render(); }
}
function cvTecla(ev) {
  if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.target.id === 'cv-txt') { ev.preventDefault(); document.querySelector('#cv [data-cvenvia]')?.click(); }
}
// "Me mostra onde fica": rola até o cartão e dá uma piscada nele
function cvApontar() { if (!S.cache.cvMostra) return; S.cache.cvMostra = false; const i = document.getElementById('ens'), c = i?.closest('.card'); if (!c) return;
  c.scrollIntoView({ block: 'center', behavior: 'smooth' }); c.classList.add('cv-alvo'); i.focus({ preventScroll: true }); setTimeout(() => c.classList.remove('cv-alvo'), 4500); }

/* ───────── ações (depois de desenhar) ───────── */
function depois(tela) {
  if (tela === 'concorrentes') ccDesenhar(); else ccSoltar();
  const pg = $('.pg');
  pg.onclick = async ev => {
    const b = ev.target.closest('button,[data-livre]'); if (!b) return;
    const d = b.dataset;
    try {
      if (d.esp) { S.abertos.has(d.esp) ? S.abertos.delete(d.esp) : S.abertos.add(d.esp); return render(); }
      if (d.resp) { const t = $('#rr_' + d.resp).value.trim(); if (!t) return aviso('Escreva a resposta.', true);
        b.disabled = true; await rpc('pergunta_responder', { _id: +d.resp, _resposta: t, _ensinar: $('#en_' + d.resp).checked }); S.abertos.delete(d.resp); aviso('Respondido. Sai pro cliente pelo WhatsApp com o PC ligado.'); return render(); }
      if (d.ign) { await q(sb.from('perguntas').update({ status: 'descartada' }).eq('id', +d.ign)); ofereceDesfazer('Pergunta ignorada.', () => q(sb.from('perguntas').update({ status: 'aberta' }).eq('id', +d.ign))); return render(); }
      if (d.ens !== undefined) { const i = $('#ens'), t = i.value.trim(); if (!t) return; b.disabled = true; await q(sb.from('instrucoes').insert({ negocio_id: N(), texto: t })); i.value = ''; aviso('Entrou na base da atendente.'); return render(); }
      if (d.cvir !== undefined) { S.cache.cvIr = true; return vai(`#/n/${N()}/base`); }
      if (d.cvdepois !== undefined) { b.disabled = true; const l = S.cache.cv || cvVazia(), m = { negocio_id: N(), situacao: 'dispensada', respostas: l.respostas || [], anteriores: l.anteriores || {} };
        await q(sb.from('conversa_inicial').upsert(m, { onConflict: 'negocio_id' })); aviso('Sem problema. Quando quiser, é em "Base da atendente", no menu.'); return render(); }
      if (d.cvabre !== undefined) return await cvAbrir(d.cvabre === 'refaz');
      if (d.ined !== undefined) { S.cache.baseEd = d.ined ? +d.ined : null; return render(); }
      if (d.insalva) { const t = $('#ed_' + d.insalva).value.trim(); if (!t) return; await q(sb.from('instrucoes').update({ texto: t }).eq('id', +d.insalva)); S.cache.baseEd = null; aviso('Salvo.'); return render(); }
      if (d.indel) { const id = +d.indel; await q(sb.from('instrucoes').update({ ativo: false }).eq('id', id)); ofereceDesfazer('Instrução excluída.', () => q(sb.from('instrucoes').update({ ativo: true }).eq('id', id))); return render(); }
      if (d.aprdel) { const id = +d.aprdel; await q(sb.from('aprendizado').update({ ativo: false }).eq('id', id)); ofereceDesfazer('A atendente esqueceu isso.', () => q(sb.from('aprendizado').update({ ativo: true }).eq('id', id))); return render(); }
      if (d.livre) { const [dia, hora] = d.livre.split('|'); const f = $('#fag'); f.dia.value = dia; f.hora.value = hora; f.titulo.focus(); return; }
      if (d.hadd) { const l = b.closest('.hdia').querySelector('.hfxs'); l.querySelector('.hfecha')?.remove(); const ult = [...l.querySelectorAll('[name=hf]')].pop()?.value; l.insertAdjacentHTML('beforeend', ult ? faixaHora(ult < '14:00' ? '14:00' : ult, '18:00') : faixaHora()); return; }
      if (d.hdel !== undefined) { const l = b.closest('.hfxs'); b.closest('.hfx').remove(); if (!l.querySelector('.hfx')) l.innerHTML = '<div class="mute small hfecha" style="padding:6px 0">Fechado</div>'; return; }
      if (d.hcopia !== undefined) { const seg = b.closest('.hdia').querySelector('.hfxs'); const fx = [...seg.querySelectorAll('.hfx')].map(x => faixaHora(x.querySelector('[name=hi]').value, x.querySelector('[name=hf]').value)).join('');
        if (!fx) return aviso('Coloque o horário da segunda primeiro.', true); [2, 3, 4, 5].forEach(dd => { $(`.hdia[data-dia="${dd}"] .hfxs`).innerHTML = fx; }); return aviso('Copiado. Clique em Salvar horário.'); }
      if (d.paprova) { const id = d.paprova; b.disabled = true; await rpc('post_aprovar', { _id: +id, _dia: $('#pd_' + id).value, _hora: $('#ph_' + id).value, _instagram: $('#pi_' + id).checked, _tiktok: $('#pt_' + id).checked });
        if ((S.neg.redes || {}).instagram_account_id) { try { await zernio('post_agendar', { id: +id }); aviso('Aprovado e agendado no Instagram.'); } catch (e) { aviso(msgErro(e), true); } }
        else aviso('Aprovado. Sai quando o Instagram estiver conectado em Configurações.'); return render(); }
      if (tela === 'agenda' && Object.keys(d).some(k => k.startsWith('ag')) && (await agClique(b, d)) !== 'nada') return;
      if (d.horabre !== undefined) { S.cache.horEd = true; return render(); }
      if (d.horfecha !== undefined) { S.cache.horEd = false; return render(); }
      if (d.ccenvia !== undefined) { const t = $('#cc-txt').value.trim(); if (!t) return aviso('Escreva a resposta ou toque em "Prefiro não responder".', true); return await ccResponder(t, b); }
      if (d.ccpula !== undefined) return await ccResponder(null, b);
      if (d.ccja !== undefined) { b.disabled = true; try { await ccPesquisar(); } finally { if (b.isConnected) b.disabled = false; } return; }
      if (d.ccrefaz !== undefined) { b.disabled = true; CC.desde = Date.now(); await rpc('concorrentes_comecar', { _negocio: N(), _refazer: true }); return render(); }
      if (d.ccler !== undefined) { b.disabled = true; b.textContent = 'Lendo...'; try { const r = await zernio('concorrentes_ler', d.ccler ? { id: +d.ccler } : {}); aviso(r.lidos ? 'Números atualizados.' : 'Não consegui ler; veja o aviso no cartão.', !r.lidos); } finally { render(); } return; }
      if (d.ccdel) { if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.innerHTML = 'Tirar?'; setTimeout(() => { if (b.isConnected) { b.dataset.certeza = ''; b.innerHTML = ic('x'); } }, 4000); return; } await q(sb.from('concorrentes_ref').delete().eq('id', +d.ccdel)); aviso('Tirado.'); return render(); }
      if (d.igabre) { const k = 'ig:' + d.igabre; S.abertos.has(k) ? S.abertos.delete(k) : S.abertos.add(k); return render(); }
      if (d.ppDest) { S.cache.ppDest = S.cache.ppDest === d.ppDest ? null : d.ppDest; return render(); }
      if (d.ppPer !== undefined || d.ppAplica !== undefined || d.ppAtual !== undefined || d.ppRec !== undefined || d.ppCria) return await ppClique(b, d);
      if (d.lermais !== undefined) { const w = b.closest('.post-leg'), ab = w.querySelector('.lt').hidden; w.querySelector('.lt').hidden = !ab; w.querySelector('.lc').hidden = ab; b.textContent = ab ? 'ler menos' : 'ler mais'; return; }
      if (d.preprova) { if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Clique de novo pra reprovar'; setTimeout(() => { if (b.isConnected) { b.dataset.certeza = ''; b.textContent = 'Reprovar'; } }, 4000); return; }
        await rpc('post_reprovar', { _id: +d.preprova }); aviso('Post reprovado.'); return render(); }
      if (d.pajuste) { const t = $('#pa_' + d.pajuste).value.trim(); if (!t) return aviso('Diga o que mudar.', true); await rpc('post_pedir_ajuste', { _id: +d.pajuste, _ajuste: t }); aviso('Pedido de ajuste enviado.'); return render(); }
      if (d.testar !== undefined) { S.neg = null; return render(); }
      if (d.igatual !== undefined) { b.disabled = true; await Promise.all([zernio('metricas', { forcar: true }), zernio('automacoes_numeros')]); aviso('Números atualizados.'); return render(); }
      if (d.autoed !== undefined) { if (d.autoed === '') return; return abrirAW(+d.autoed ? (S.cache.autos || []).find(a => a.id === +d.autoed) : null); }
      if (d.autotg) { b.disabled = true; await q(sb.from('automacoes').update({ ligada: d.ligar === '1', atualizado_em: new Date().toISOString() }).eq('id', +d.autotg)); await zernio('automacao_salvar', { id: +d.autotg }); aviso(d.ligar === '1' ? 'Ligada.' : 'Pausada.'); return render(); }
      if (d.autodel) { if (!confirm('Apagar essa automação? Ela para de mandar Direct na hora.')) return; b.disabled = true; await zernio('automacao_apagar', { id: +d.autodel }); aviso('Apagada.'); return render(); }
      if (d.igens) { const t = $('#igens_' + d.igens).value.trim(); if (!t) return aviso('Escreva o que a atendente deve saber.', true); await q(sb.from('instrucoes').insert({ negocio_id: N(), texto: t })); await q(sb.from('instagram_entrada').update({ status: 'ignorada' }).eq('id', +d.igens)); aviso('Entrou na base da atendente. Na próxima ela responde sozinha.'); return render(); }
      if (d.ideia) { const c = await q(sb.from('concorrentes').select('ideia').eq('id', +d.ideia).single()); b.disabled = true; await rpc('post_pedir_ideia', { _negocio: N(), _ideia: c.ideia, _tipo: 'carrossel' }); aviso('Pedido feito. O Claude do cliente faz e manda pra você aprovar em Posts.'); return; }
      if (d.zligar) { b.disabled = true; try { const r = await zernio('conectar_link', { rede: d.zligar, volta: location.origin + location.pathname + '?zvolta=' + N() }); location.href = r.url; } catch (x) { b.disabled = false; aviso(msgErro(x), true); } return; }
      if (d.zconectar !== undefined) { b.disabled = true; const z = await zernio('conectar'); if (z.ok) await zernio('metricas', { forcar: true }).catch(() => null); S.neg = null; aviso(z.ok ? 'Conectado: @' + z.instagram_usuario : (z.zernio_erro || 'Não achei Instagram nessa conta do Zernio.'), !z.ok); return render(); }
      if (d.cgerar !== undefined) { if (d.cgerar === 'troca' && !confirm('Gerar um link novo? O link antigo para de funcionar no Claude do cliente.')) return; S.cache.linkConector = await rpc('conector_gerar', { _negocio: N() }); return render(); }
      if (d.etadd !== undefined) { const l = $('#letapas'); const r = document.createElement('div'); r.className = 'row'; r.style.marginBottom = '8px'; r.innerHTML = '<input name="et" required placeholder="Nome da etapa"><button type="button" class="btn sm perigo" data-etdel="x">Tirar</button>'; l.appendChild(r); r.querySelector('input').focus(); return; }
      if (d.etdel !== undefined) { b.closest('.row').remove(); return; }
      if (d.etsobe !== undefined) { const r = b.closest('.row'); if (r.previousElementSibling) r.parentNode.insertBefore(r, r.previousElementSibling); return; }
      if (d.regraspadrao !== undefined) { await q(sb.from('textos').delete().eq('negocio_id', N()).eq('chave', 'regras_atendente')); aviso('Voltou pro padrão.'); return render(); }
      if (d.radd) { const g = GATILHOS.find(x => x[0] === d.radd); await q(sb.from('mensagens_regras').insert({ negocio_id: N(), nome: g[1], gatilho: g[0], dias: g[2], texto: g[3], hora: '09:00' })); aviso('Adicionada. Confira o texto.'); return render(); }
      if (d.rsalva) { const id = +d.rsalva; await q(sb.from('mensagens_regras').update({ texto: $('#rt_' + id).value.trim(), dias: +$('#rd_' + id).value || 0, precisa_aprovar: $('#ra_' + id).checked }).eq('id', id)); return aviso('Salvo.'); }
      if (d.cliexc) { if (!confirm('Excluir ' + d.clinome + '? Some da lista com o histórico dele. Não tem como desfazer.')) return;
        b.disabled = true; await q(sb.from('clientes').delete().eq('id', +d.cliexc).eq('negocio_id', N())); aviso(d.clinome + ' foi excluído.');
        if (rota()[3]) return vai(`#/n/${N()}/clientes`); return render(); }
      if (d.rdel) { if (!confirm('Apagar essa mensagem automática?')) return; await q(sb.from('mensagens_regras').delete().eq('id', +d.rdel)); aviso('Apagada.'); return render(); }
      if (d.tirar) { if (!confirm('Tirar essa pessoa do negócio?')) return; await q(sb.from('membros').delete().eq('negocio_id', N()).eq('user_id', d.tirar)); aviso('Tirada.'); return render(); }
      if (d.cvdel) { await q(sb.from('convites').delete().eq('id', +d.cvdel)); aviso('Convite cancelado.'); return render(); }
      if (d.lgabrir) { const f = $(`[data-lgform="${d.lgabrir}"]`); if (f) { f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); } return; }
    } catch (e) { b.disabled = false; aviso(msgErro(e), true); }
  };
  pg.onchange = async ev => { const el = ev.target, d = el.dataset;
    try {
      if (d.ast) { await q(sb.from('agenda').update({ status: el.value }).eq('id', +d.ast)); aviso('Atualizado.'); if (el.value === 'cancelado') render(); }
      if (d.rliga) { await q(sb.from('mensagens_regras').update({ ligada: el.checked }).eq('id', +d.rliga)); aviso(el.checked ? 'Ligada.' : 'Desligada.'); }
    } catch (e) { aviso(msgErro(e), true); } };
  pg.onkeydown = ev => { if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return; const id = ev.target.id;
    if (id.startsWith('rr_')) { ev.preventDefault(); $(`[data-resp="${id.slice(3)}"]`)?.click(); }
    if (id === 'ens') { ev.preventDefault(); $('[data-ens]')?.click(); } };
  const busca = $('#busca'), fet = $('#fetapa');
  if (busca) { const filtra = () => { const t = busca.value.toLowerCase().trim(), dg = soDig(t), e = fet.value;
    $('#lcli').innerHTML = linhasClientes((S.cache.clientes || []).filter(c => (!e || c.etapa === e) && (!t || c.nome.toLowerCase().includes(t) || (dg && (c.telefone || '').includes(dg)) || (c.instagram || '').includes(t.replace('@', ''))))); };
    busca.oninput = filtra; fet.onchange = filtra; }
  form('#fcli', async f => { const tel = telefone(f.telefone.value); const r = await q(sb.from('clientes').insert({ negocio_id: N(), nome: f.nome.value.trim(), telefone: tel, instagram: f.instagram.value.replace('@', '').trim().toLowerCase() || null, nascimento: f.nascimento.value || null, cidade: f.cidade.value.trim() || null, obs: f.obs.value.trim() || null, canal: tel ? 'WhatsApp' : (f.instagram.value ? 'Instagram' : 'Presencial'), etapa: (etapas()[0] || ['novo'])[0], ja_falou: f.ja_falou.checked }).select('id').single()); aviso('Cliente salvo.'); vai(`#/n/${N()}/clientes/${r.id}`); });
  form('#fficha', async f => { const c = S.cache.ficha;
    await q(sb.from('clientes').update({ nome: f.nome.value.trim(), telefone: telefone(f.telefone.value), instagram: f.instagram.value.replace('@', '').trim().toLowerCase() || null, nascimento: f.nascimento.value || null, cidade: f.cidade.value.trim() || null, interesse: f.interesse.value.trim() || null, obs: f.obs.value.trim() || null, atualizado_em: new Date().toISOString() }).eq('id', c.id));
    if (f.etapa.value !== c.etapa) await rpc('cliente_mudar_etapa', { _id: c.id, _etapa: f.etapa.value });
    aviso('Salvo.'); render(); });
  form('#fmsg', async f => { await rpc('mensagem_agendar', { _cliente: S.cache.ficha.id, _quando: new Date(f.quando.value).toISOString(), _texto: f.texto.value, _tipo: 'Mensagem' }); aviso('Agendada.'); render(); });
  form('#fag', async f => { await rpc('agenda_marcar', { _negocio: N(), _cliente: f.cliente.value ? +f.cliente.value : null, _inicio: new Date(f.dia.value + 'T' + f.hora.value).toISOString(), _titulo: f.titulo.value.trim(), _tipo: f.tipo.value, _minutos: f.min.value ? +f.min.value : null, _criado_por: 'equipe', _obs: null }); const st = agEstado(); st.marcar = false; st.marcarDe = null; st.dia = f.dia.value; st.mes = f.dia.value.slice(0, 7); aviso('Marcado.'); render(); });
  form('#fhor', async f => { const { itens, erro } = lerHorario(f); if (erro) return aviso(erro, true);
    const t = await rpc('negocio_horarios_salvar', { _negocio: N(), _itens: itens, _duracao: +f.dur.value || 60 }); S.neg = { ...S.neg, marca: { ...(S.neg.marca || {}), horario: t || '' } };
    S.cache.horEd = false; aviso(t ? 'Horário salvo: ' + t : 'Horário salvo: fechado todos os dias.'); render(); });
  form('#fconc', async f => { const p = f.perfil.value.trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[/?].*$/, '').toLowerCase();
    if (!/^[a-z0-9._]{1,30}$/.test(p)) return aviso('Escreva o @ do perfil, ex.: @clinica.bella', true);
    const r = await q(sb.from('concorrentes_ref').insert({ negocio_id: N(), perfil: p, nota: f.nota.value.trim() || null }).select('id').single());
    if (!(S.neg.redes || {}).instagram_account_id) { aviso('Adicionado. Ele entra na próxima pesquisa.'); return render(); }
    aviso('Adicionado. Lendo os números do Instagram...'); await render();
    try { const z = await zernio('concorrentes_ler', { id: r.id }); if (!z.lidos) aviso('Não consegui ler os números; veja o aviso no cartão.', true); } catch (e) { aviso(msgErro(e), true); } render(); });
  form('#flink', async f => { await q(sb.from('links').insert({ negocio_id: N(), nome: f.nome.value.trim(), source: slugDe(f.source.value), medium: slugDe(f.medium.value), campaign: slugDe(f.campaign.value) })); aviso('Link criado.'); render(); });
  form('#fdados', async f => { const m = { ...(n().marca || {}) }; ['sub', 'sigla', 'cor', 'nicho', 'cidade', 'whatsapp', 'instagram', 'endereco', 'link_avaliacao'].forEach(k => { m[k] = f[k].value.trim(); });
    await salvarNegocio({ nome: f._nome.value.trim(), marca: m }); });
  form('#fetapas', async f => { const usados = new Set(); const et = [...f.querySelectorAll('[name=et]')].map(i => { let k = i.dataset.k || slugDe(i.value).replace(/-/g, '_') || 'etapa'; while (usados.has(k)) k += '_2'; usados.add(k); return [k, i.value.trim()]; });
    if (et.length < 2) return aviso('Deixe pelo menos 2 etapas.', true);
    const ec = et.some(e => e[0] === f.etapa_cliente.value) ? f.etapa_cliente.value : et[et.length - 1][0];
    await salvarNegocio({ etapas: et, etapa_cliente: ec }); });
  form('#fagcfg', async f => { const tipos = {}; f.tipos.value.split('\n').map(x => x.trim()).filter(Boolean).forEach((t, i) => { tipos[i === 0 ? 'a' : 't' + i] = t; });
    await salvarNegocio({ agenda_ligada: f.ligada.checked, tipos_agenda: Object.keys(tipos).length ? tipos : { a: 'Atendimento' } }); });
  ligarAjustes(); void linksExtensao();
  if (tela === 'automacao') fxLigar();
  if (tela === 'posts') ppLigar();
  if (tela === 'posts' || tela === 'instagram' || tela === 'concorrentes' || tela === 'pagina') ciLigar();
  if (tela === 'pagina') pvLigar();
  if (tela === 'agenda') agLigar();
  form('#fia', async f => { const ia = { ...(n().ia || {}), ligada: f.ligada.checked, folga: f.folga.checked, transcrever: f.transcrever.checked, grupos: f.grupos.checked, espera_s: +f.espera_s.value || 0 };
    const padrao = await q(sb.from('textos').select('texto').is('negocio_id', null).eq('chave', 'regras_atendente').maybeSingle());
    const t = f.regras.value.trim();
    if (t && t !== (padrao?.texto || '').trim()) await q(sb.from('textos').upsert({ negocio_id: N(), chave: 'regras_atendente', texto: t, atualizado_em: new Date().toISOString() }, { onConflict: 'negocio_id,chave' }));
    await salvarNegocio({ ia }); });
  form('#ffreio', async f => { const l = { ...(n().limites || {}) }; ['por_hora', 'por_contato_seguidas', 'atraso_inicial_ms', 'espera_min_ms', 'espera_max_ms', 'auto_por_hora', 'auto_por_dia', 'auto_espaco_min_s', 'auto_espaco_max_s'].forEach(k => { l[k] = +f[k].value || 0; });
    await salvarNegocio({ limites: l }); });
  form('#fpednuvem', async f => { try { await rpc('claude_nuvem_salvar', { _negocio: N(), _fire_url: f.url.value.trim(), _token: f.token.value.trim() }); aviso('Salvo: os pedidos do painel agora vão pro Claude na nuvem.'); render(); }
    catch (x) { const m = msgErro(x); aviso(/url_invalida/.test(m) ? 'Esse endereço não é o do gatilho (tem que começar com https://api.anthropic.com/v1/claude_code/routines/trig_ e terminar em /fire).' : /token_invalido/.test(m) ? 'Esse token não parece certo (começa com sk-ant-).' : m, true); } });
  const nAbre = document.querySelector('[data-nuvemabre]'); if (nAbre) nAbre.onclick = () => { const c = document.getElementById('nuvem-cfg'); c.hidden = !c.hidden; };
  const nOff = document.querySelector('[data-nuvemoff]'); if (nOff) nOff.onclick = async () => { if (!confirm('Desligar o Claude na nuvem? Com o computador desligado, os pedidos vão ficar esperando.')) return; await rpc('claude_nuvem_salvar', { _negocio: N(), _fire_url: '', _token: '' }); render(); };
  form('#fzernio', async f => { await rpc('zernio_salvar_chave', { _negocio: N(), _chave: f.chave.value.trim() }); await salvarNegocio({ redes: { ...(n().redes || {}), chave_salva: true } }, 'Chave salva.');
    try { const z = await zernio('conectar'); if (z.ok) await zernio('metricas', { forcar: true }).catch(() => null); S.neg = null; aviso(z.ok ? 'Conectado: @' + z.instagram_usuario : (z.zernio_erro || 'Chave salva, mas não achei Instagram nessa conta do Zernio.'), !z.ok); } catch (e) { aviso(msgErro(e), true); } render(); });
  form('#fpag', async f => { const s = { ...(n().site || {}) }; ['titulo', 'sub', 'cta', 'msg', 'endereco', 'fim', 'nota', 'total_avaliacoes'].forEach(k => { s[k] = f[k].value.trim(); });
    ['servicos', 'selos', 'passos', 'fotos', 'avaliacoes', 'faq'].forEach(k => { s[k] = f[k].value.split('\n').map(x => x.trim()).filter(Boolean); });
    await salvarNegocio({ site: s, dominio: f._dominio.value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '') || null, pixel_meta: soDig(f._pixel.value) || null }); });
  form('#flogin', async f => { await rpc('admin_login_criar', { _negocio: N(), _email: f.email.value.trim(), _senha: f.senha.value, _nome: f.nome.value.trim() || null, _papel: f.papel.value }); aviso('Login criado: ' + f.email.value.trim().toLowerCase() + '. Use esse e-mail e senha no painel e na extensão.'); render(); });
  document.querySelectorAll('[data-lgform]').forEach(fr => { fr.onsubmit = async ev => { ev.preventDefault(); const b = fr.querySelector('button'); const em = fr.email.value.trim(), se = fr.senha.value;
    if (!em && !se) return aviso('Preencha o e-mail novo ou a senha nova.', true);
    b.disabled = true; try { await rpc('admin_login_mudar', { _negocio: N(), _user: fr.dataset.lgform, _email: em || null, _senha: se || null }); aviso(se ? 'Senha trocada.' + (em ? ' E-mail trocado.' : '') : 'E-mail trocado.'); render(); } catch (e) { aviso(msgErro(e), true); b.disabled = false; } }; });
}
async function linksExtensao() {
  const e = $('#bext-exe'); if (!e) return;
  try { const j = await (await fetch('https://layers.voxvisual.com.br/sistemas/extensao/latest.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (j.instalador) e.href = j.instalador; if (j.url) $('#bext-zip').href = j.url; $('#bext-v').textContent = 'versão ' + j.versao; } catch { /* fica o link fixo */ }
}
function ligarAjustes() {
  form('#fajustes', async f => { const r = await rpc('negocio_ajustes', { _negocio: N(), _d: { ligada: f.ligada.checked, instagram: f.instagram.checked, folga: f.folga.checked, transcrever: f.transcrever.checked, grupos: f.grupos.checked, espera_s: +f.espera_s.value || 0 } });
    S.neg = { ...S.neg, ...r }; aviso('Salvo.'); });
}
function form(sel, fn) { const f = $(sel); if (!f) return; f.onsubmit = async ev => { ev.preventDefault(); const b = f.querySelector('button:not([type=button])'); if (b) b.disabled = true; try { await fn(f); } catch (e) { aviso(msgErro(e), true); } finally { if (b && document.contains(b)) b.disabled = false; } }; }

iniciar();
})();
