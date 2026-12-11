/*
 * Gancho do Arcano no editor de imagem (carregado pelo index.html do editor, patch do build).
 * Fica FORA do build: trava de login, voltar ao início e o painel do Arcano Design (o MESMO
 * plugin do Photoshop, em modo Photoshop) ao lado da imagem.
 * O painel fala com o editor de forma síncrona por window.photocraftArcano (arcano.rs no build):
 * é o mesmo módulo que o carregador do editor já abriu (mesma URL = mesma instância).
 */
(function () {
  'use strict';
  window.ARCANO_GANCHO_IMAGEM = true;
  // Porta (login do ArcanoApp) e o botão de baixar pro PC quando o navegador não aguenta.
  ['porta.js', 'falha.js', 'voltar.js'].forEach(function (n) { var s = document.createElement('script'); s.src = '../painel/' + n; document.head.appendChild(s); });

  // Ponte síncrona com o editor: o módulo do editor (o carregador já importou; aqui só pega a mesma instância).
  function ligarPonte(n) {
    import(new URL('app/photocraft-web.js', location.href).href).then(function (m) {
      if (m && typeof m.arcanoPedido === 'function') {
        var teste = JSON.parse(m.arcanoPedido('ui.inspect', '{}'));
        if (!teste.ok && /abrindo/.test(String(teste.error))) { throw new Error('abrindo'); }
        window.photocraftArcano = m;
        return;
      }
      throw new Error('sem ponte');
    }).catch(function () { if ((n || 0) < 300) { setTimeout(function () { ligarPonte((n || 0) + 1); }, 400); } });
  }
  ligarPonte(0);

  var LARGURA = 400, CHAVE = 'arcano-painel-imagem-aberto';
  var aberto = true;
  try { aberto = localStorage.getItem(CHAVE) !== '0'; } catch (e) { /* sem storage */ }

  var css = document.createElement('style');
  css.textContent =
    ':root{--arcano-painel:' + LARGURA + 'px}' +
    'body.arcano-com-painel canvas#photocraft_canvas{width:calc(100% - var(--arcano-painel))!important;right:auto!important}' +
    'body.arcano-com-painel #photocraft_loading{right:var(--arcano-painel)}' +
    '#arcano-painel{position:absolute;top:0;right:0;height:100%;width:var(--arcano-painel);border:0;border-left:1px solid #2a2a2e;background:#141416;z-index:5}' +
    'body:not(.arcano-com-painel) #arcano-painel{display:none}' +
    '#arcano-alca{position:absolute;top:50%;z-index:6;width:18px;height:64px;margin-top:-32px;border:1px solid #3a2a55;border-right:0;border-radius:8px 0 0 8px;background:#1d1626;color:#c084fc;cursor:pointer;font:12px system-ui;padding:0}' +
    'body.arcano-com-painel #arcano-alca{right:var(--arcano-painel)}' +
    'body:not(.arcano-com-painel) #arcano-alca{right:0}' +
    '#arcano-alca:hover{background:#2a1d3a}';
  document.head.appendChild(css);

  var painel = document.createElement('iframe');
  painel.id = 'arcano-painel';
  painel.title = 'Arcano Design';
  painel.src = '../plugin/index-web.html?host=ps';
  painel.setAttribute('allow', 'clipboard-read; clipboard-write; local-network-access');

  var alca = document.createElement('button');
  alca.id = 'arcano-alca';
  alca.type = 'button';
  function aplicar() {
    document.body.classList.toggle('arcano-com-painel', aberto);
    alca.textContent = aberto ? '›' : '‹';
    alca.title = aberto ? 'Fechar o painel Arcano Design' : 'Abrir o painel Arcano Design';
    window.dispatchEvent(new Event('resize'));
  }
  alca.onclick = function () {
    aberto = !aberto;
    try { localStorage.setItem(CHAVE, aberto ? '1' : '0'); } catch (e) { /* sem storage */ }
    aplicar();
  };

  // Barra rápida da camada e conta do ArcanoApp (arcano.rs do editor, desenhadas pelo editor): os
  // pedidos do editor (alterar, upscale, remover fundo, sair) vão para o painel do Arcano Design, que
  // faz a IA; os recados do painel (conta, preços, andamento, erro) voltam para o editor.
  var recados = [];
  setInterval(function () {
    var m = window.photocraftArcano;
    if (!m || typeof m.arcanoBarraPedidos !== 'function') { return; }
    while (recados.length) { try { m.arcanoBarraReceber(JSON.stringify(recados.shift())); } catch (e) { /* segue */ } }
    var lista = [];
    try { lista = JSON.parse(m.arcanoBarraPedidos()) || []; } catch (e) { return; }
    lista.forEach(function (p) { try { painel.contentWindow.postMessage({ arcanoBarraPedido: p }, location.origin); } catch (e) { /* sem painel */ } });
  }, 150);
  window.addEventListener('message', function (e) {
    if (e.source !== painel.contentWindow || e.origin !== location.origin || !e.data || !e.data.arcanoBarra) { return; }
    recados.push(e.data.arcanoBarra);
  });

  // Máquina de Vendas (?maquina=1): quem monta os carrosséis é o Claude da pessoa pela extensão do Chrome
  // (maquina/design.js); a pessoa pode nem ter o plugin, então o painel do Arcano Design não abre aqui.
  var MAQUINA = /[?&]maquina=1\b/.test(location.search);
  function montar() {
    if (MAQUINA) { document.body.classList.remove('arcano-com-painel'); window.dispatchEvent(new Event('resize')); return; }
    document.body.appendChild(painel);
    document.body.appendChild(alca);
    aplicar();
  }
  if (document.body) { montar(); } else { document.addEventListener('DOMContentLoaded', montar); }

  // Máquina de Vendas · "Abrir no Arcano Layers" (?projeto=<uid>/<codigo>/projeto.psd, dono 11/12/2026):
  // abre o PSD editável do carrossel que o Claude salvou no bucket privado maquina-projetos.
  // Só a própria conta lê (login da porta.js = o mesmo do ArcanoApp).
  var PROJETO = (location.search.match(/[?&]projeto=([^&]+)/) || [])[1];
  if (PROJETO) {
    PROJETO = decodeURIComponent(PROJETO);
    var SUPA = 'https://jooojbaljrshgpaxdlou.supabase.co', ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impvb29qYmFsanJzaGdwYXhkbG91Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2MDY2NzgsImV4cCI6MjA4MDE4MjY3OH0.BtfO6nYtDomQEqkX3mQyL4S0U8IPz1xzNAz0nbfy9Q0';
    var aviso = function (txt, erro) {
      var a = document.getElementById('arcano-projeto-aviso');
      if (!a) { a = document.createElement('div'); a.id = 'arcano-projeto-aviso'; document.body.appendChild(a); }
      a.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483645;padding:10px 16px;border-radius:10px;font:14px system-ui,sans-serif;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.4);background:' + (erro ? '#7a1f2b' : '#2a1f45');
      a.textContent = txt;
      if (!erro) { clearTimeout(a._t); a._t = setTimeout(function () { a.remove(); }, txt === 'Projeto aberto. Pode editar.' ? 4000 : 600000); }
    };
    var lerSessao = function () { try { return JSON.parse(localStorage.getItem('arcano-layers-sessao') || 'null'); } catch (e) { return null; } };
    var tentativas = 0;
    var abrirProjeto = function () {
      var s = lerSessao(), ed = window.photocraftArcano;
      // espera o editor abrir e a pessoa entrar (a porta.js grava a sessão)
      if (!ed || !s || !s.access_token || !s.expires_at || s.expires_at * 1000 < Date.now() + 30000) {
        if (++tentativas < 1500) { setTimeout(abrirProjeto, 400); } return;
      }
      if (!/^[0-9a-f-]{36}\/L\d+-\d{2,3}\/projeto\.psd$/.test(PROJETO)) { aviso('Link de projeto inválido.', true); return; }
      aviso('Abrindo o projeto do carrossel…');
      fetch(SUPA + '/storage/v1/object/authenticated/maquina-projetos/' + PROJETO, { headers: { apikey: ANON, Authorization: 'Bearer ' + s.access_token }, cache: 'no-store' })
        .then(function (r) {
          if (r.status === 400 || r.status === 404) { throw new Error('Esse projeto não está nesta conta. Entre com a mesma conta do ArcanoApp onde está a Máquina de Vendas.'); }
          if (!r.ok) { throw new Error('O projeto não baixou (' + r.status + '). Recarregue a página.'); }
          return r.arrayBuffer();
        })
        .then(function (b) {
          var res = JSON.parse(ed.arcanoAbrir(PROJETO.split('/')[1] + '.psd', new Uint8Array(b)));
          if (!res.ok) { throw new Error(res.error || 'o editor não abriu o PSD'); }
          aviso('Projeto aberto. Pode editar.');
        })
        .catch(function (e) { aviso(String(e.message || e), true); });
    };
    abrirProjeto();
  }
})();
