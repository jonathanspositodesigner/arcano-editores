/*
 * MÁQUINA DE VENDAS · modo Arcano Design no navegador da pessoa (dono, 11/12/2026).
 *
 * O Claude da pessoa abre https://layers.voxvisual.com.br/imagem/ numa aba do Chrome (extensão Claude in
 * Chrome) e, pelo javascript_tool, carrega este arquivo:
 *     await import('https://layers.voxvisual.com.br/maquina/design.js?t=' + Date.now()); await MaquinaDesign.pronto()
 * Daí em diante monta o carrossel com a MESMA biblioteca do plugin Arcano Design (arcano-ps.jsx: __am.carrossel,
 * __am.texto, __am.imagem...) rodando em cima do editor de imagem (ps-dom, igual ao painel do plugin no navegador).
 * Os arquivos ficam na memória da aba (nada vai pro PC da pessoa). Mesma origem do editor: sem CORS.
 *
 *   MaquinaDesign.jsx(codigo)            roda código do Photoshop (corpo de função, use return). Devolve {ok, resultado|erro}
 *                                        dentro dele: A = __am, peso(camada, 100..900) e italico(camada) pra fonte variável
 *   MaquinaDesign.fontes()               famílias que o editor tem (Google Fonts servidas pelo site)
 *   MaquinaDesign.carregarFontes([...])  baixa e instala as famílias; devolve os nomes PostScript de cada estilo
 *   MaquinaDesign.foto(url, nome)        baixa uma foto (precisa de CORS: cdninstagram, googleusercontent...) → caminho pro __am.imagem
 *   MaquinaDesign.ver(i)                 mostra o card i (0 = primeiro) em tela cheia pra conferir (tire o print). ver(-1) = a tira toda
 *   MaquinaDesign.fecharVer()
 *   MaquinaDesign.enviar(i, link)        exporta o card i em JPG 1080 e manda pro link_de_envio do maquina_link_do_card
 *   MaquinaDesign.salvarProjeto(link)    grava o PSD editável do carrossel aberto no link_de_envio do maquina_link_do_projeto
 *   MaquinaDesign.abrirProjeto(caminho)  abre o PSD editável salvo (<uid>/<codigo>/projeto.psd) pra fazer alteração
 */
(function () {
  'use strict';
  if (window.MaquinaDesign && window.MaquinaDesign.versao) { return; }
  var VERSAO = '1.1.0';
  var BASE = location.origin + '/plugin';
  var pronta = null, ps = null, avisos = [];

  function script(src) {
    return new Promise(function (ok, falha) {
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = function () { falha(new Error('não carregou ' + src)); };
      document.head.appendChild(s);
    });
  }
  function esperar(teste, ms, msg) {
    var t0 = Date.now();
    return new Promise(function (ok, falha) {
      (function v() {
        var r = null; try { r = teste(); } catch (e) { r = null; }
        if (r) { ok(r); return; }
        if (Date.now() - t0 > ms) { falha(new Error(msg)); return; }
        setTimeout(v, 250);
      })();
    });
  }
  var editor = function () { var e = window.photocraftArcano; if (!e) { throw new Error('O editor ainda está abrindo.'); } return e; };
  function resposta(txt) { var r = JSON.parse(txt); if (!r.ok) { throw new Error(r.error || 'erro no editor'); } return r.result; }
  function pedido(cmd, params) { return resposta(editor().arcanoPedido('engine.execute', JSON.stringify({ command: cmd, params: params || {} }))); }

  // ── arquivos na memória da aba (o ps-dom pede um "fs" do Node) ──
  var arquivos = {}, pastas = { '/': true };
  function norm(p) { p = String(p).replace(/\\/g, '/').replace(/\/+/g, '/'); if (p.length > 1) { p = p.replace(/\/$/, ''); } return p; }
  function paiDe(p) { var i = p.lastIndexOf('/'); return i <= 0 ? '/' : p.slice(0, i); }
  function criarPastas(p) { var partes = norm(p).split('/'), c = ''; for (var i = 1; i < partes.length; i++) { c += '/' + partes[i]; pastas[c] = true; } }
  function semArquivo(p) { var e = new Error("ENOENT: no such file or directory, '" + p + "'"); e.code = 'ENOENT'; return e; }
  function stat(p, dados, pasta) {
    var agora = Date.now();
    return { size: dados ? dados.length : 0, mtimeMs: agora, ctimeMs: agora, atimeMs: agora, birthtimeMs: agora, mtime: new Date(agora),
      isFile: function () { return !pasta; }, isDirectory: function () { return !!pasta; }, isSymbolicLink: function () { return false; } };
  }
  var fs = {
    existsSync: function (p) { p = norm(p); return !!(arquivos[p] || pastas[p]); },
    mkdirSync: function (p) { criarPastas(p); },
    readFileSync: function (p, enc) {
      p = norm(p); var d = arquivos[p]; if (!d) { throw semArquivo(p); }
      var b = window.Buffer.from(d); enc = typeof enc === 'string' ? enc : enc && enc.encoding;
      return enc ? b.toString(enc) : b;
    },
    writeFileSync: function (p, dados, enc) {
      p = norm(p); criarPastas(paiDe(p));
      arquivos[p] = typeof dados === 'string' ? new Uint8Array(window.Buffer.from(dados, (enc && enc.encoding) || enc || 'utf8')) : new Uint8Array(dados);
    },
    appendFileSync: function (p, dados) {
      p = norm(p); var a = arquivos[p] || new Uint8Array(0), b = typeof dados === 'string' ? new Uint8Array(window.Buffer.from(dados)) : new Uint8Array(dados);
      var c = new Uint8Array(a.length + b.length); c.set(a); c.set(b, a.length); arquivos[p] = c;
    },
    statSync: function (p) { p = norm(p); if (arquivos[p]) { return stat(p, arquivos[p], false); } if (pastas[p]) { return stat(p, null, true); } throw semArquivo(p); },
    readdirSync: function (p) {
      p = norm(p); var pre = p === '/' ? '/' : p + '/', nomes = {};
      Object.keys(arquivos).concat(Object.keys(pastas)).forEach(function (k) { if (k.indexOf(pre) === 0 && k !== p) { nomes[k.slice(pre.length).split('/')[0]] = true; } });
      return Object.keys(nomes);
    },
    unlinkSync: function (p) { delete arquivos[norm(p)]; },
    rmdirSync: function (p) { delete pastas[norm(p)]; },
    renameSync: function (a, b) { a = norm(a); b = norm(b); if (arquivos[a]) { criarPastas(paiDe(b)); arquivos[b] = arquivos[a]; delete arquivos[a]; } },
    copyFileSync: function (a, b) { fs.writeFileSync(b, fs.readFileSync(a)); }
  };
  fs.lstatSync = fs.statSync;

  // ── o editor visto como o Photoshop (o mesmo "ed" do shim do plugin no navegador) ──
  var bytes = function (p) { var b = fs.readFileSync(p); return new Uint8Array(b.buffer, b.byteOffset, b.length); };
  var ed = {
    pedido: function (metodo, params) { return resposta(editor().arcanoPedido(metodo, JSON.stringify(params || {}))); },
    colocar: function (p) { return resposta(editor().arcanoColocar(p.split('/').pop(), bytes(p))); },
    abrir: function (p) { return resposta(editor().arcanoAbrir(p.split('/').pop(), bytes(p))); },
    exportar: function (doc, p, q) {
      var e = editor(), b = e.arcanoExportar(doc === null || doc === undefined ? undefined : doc, p.split('/').pop(), q || undefined);
      if (!b) { throw new Error(e.arcanoErro() || 'não consegui exportar'); }
      fs.writeFileSync(p, b); return true;
    }
  };

  function pronto() {
    if (pronta) { return pronta; }
    pronta = esperar(function () { return window.photocraftArcano && window.photocraftArcano.arcanoPedido; }, 90000, 'O Arcano Layers Imagem não abriu nesta aba. Recarregue a página e tente de novo.')
      .then(function () { return window.Buffer ? null : script(BASE + '/web/buffer.js'); })
      .then(function () { return window.ArcanoPS ? null : script(BASE + '/web/ps-dom.js'); })
      .then(function () { return window.ArcanoPSDOM ? null : script(location.origin + '/maquina/ps-dom-camadas.js?v=' + VERSAO + '&t=' + Date.now()); })
      .then(function () { return fetch(BASE + '/jsx/arcano-ps.jsx', { cache: 'no-cache' }); })
      .then(function (r) { if (!r.ok) { throw new Error('não baixou a biblioteca do Arcano Design'); } return r.text(); })
      .then(function (jsx) {
        criarPastas('/maquina/Documents'); criarPastas('/maquina/tmp'); criarPastas('/maquina/fotos');
        ps = window.ArcanoPS({ ed: ed, fs: fs, criarDOM: window.ArcanoPSDOM, windows: false, casa: '/maquina', docs: '/maquina/Documents',
          temp: '/maquina/tmp', dados: '/maquina', lerScript: function (p) { return /arcano(-ps)?\.jsx$/i.test(p) ? jsx : fs.readFileSync(p, 'utf8'); } });
        ps.global.__editor = pedido;
        ps.avaliar(String(jsx).replace(/^\uFEFF/, ''));
        var t = ps.avaliar('typeof __am === "object" && typeof __am.carrossel === "function" ? "sim" : "nao"');
        if (t !== 'sim') { throw new Error('A biblioteca do Arcano Design não carregou (' + t + ').'); }
        return { ok: true, versao: VERSAO, fontes: fontes().length };
      });
    pronta.catch(function () { pronta = null; });
    return pronta;
  }

  function jsx(codigo) {
    if (!ps) { return { ok: false, erro: 'Chame antes: await MaquinaDesign.pronto()' }; }
    var envolto = 'try { var A = __am; var peso = function (l, w) { __editor("type.setStyle", { layer: l._id, weight: Number(w) }); return l; };' +
      ' var italico = function (l, v) { __editor("type.setStyle", { layer: l._id, italic: v !== false }); return l; }; var __r = (function () {\n' + String(codigo) + '\n})(); JSON.stringify({ ok: true, resultado: __r === undefined ? null : __r }); }' +
      ' catch (__e) { JSON.stringify({ ok: false, erro: String(__e && __e.message ? __e.message : __e), linha: __e && __e.line ? __e.line : null }); }';
    var s = ps.avaliar(envolto);
    try { return JSON.parse(s); } catch (e) { return { ok: false, erro: s || 'erro no script' }; }
  }

  function fontes() { try { return pedido('type.fonts', {}).families || []; } catch (e) { return []; } }
  var servidas = null;
  function catalogo() {
    if (servidas) { return Promise.resolve(servidas); }
    return fetch('fonts/manifest.txt', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var f = {}; String(t).split('\n').forEach(function (l) { l = l.trim(); if (!l || l[0] === '#') { return; } var c = l.split(' | '); if (c.length >= 3) { (f[c[0]] = f[c[0]] || []).push(c[1]); } });
      servidas = f; return f;
    }, function () { servidas = {}; return servidas; });
  }
  // Fonte servida só baixa quando um texto pede: cria um texto escondido com cada família e espera ela entrar.
  function carregarFontes(lista) {
    return pronto().then(catalogo).then(function (cat) {
      lista = (lista instanceof Array ? lista : [lista]).filter(Boolean);
      var desconhecidas = lista.filter(function (f) { return !cat[f] && fontes().indexOf(f) < 0; });
      var faltam = lista.filter(function (f) { return cat[f] && fontes().indexOf(f) < 0; });
      if (!faltam.length) { return resultadoFontes(lista, desconhecidas); }
      var doc = null, temp = [];
      try { doc = pedido('document.activate', {}).document; } catch (e) { doc = null; }
      if (doc === null || doc === undefined) { pedido('file.new', { width: 200, height: 200, name: '__fontes' }); temp.push('doc'); }
      var camadas = faltam.map(function (f) { try { return pedido('type.create', { x: -5000, y: -5000, text: 'Aa', font: f, size: 12, name: '__fonte' }).layer; } catch (e) { return null; } });
      return esperar(function () { var tem = fontes(); return faltam.every(function (f) { return tem.indexOf(f) >= 0; }); }, 30000, 'fontes')
        .catch(function () { return null; })
        .then(function () {
          camadas.forEach(function (id) { if (id !== null && id !== undefined) { try { pedido('layer.delete', { layers: [id] }); } catch (e) { try { pedido('layer.delete', { layer: id }); } catch (e2) {} } } });
          if (temp.length) { try { pedido('file.close', { save: false }); } catch (e) { try { pedido('file.close', {}); } catch (e2) {} } }
          return resultadoFontes(lista, desconhecidas);
        });
    });
  }
  function resultadoFontes(lista, desconhecidas) {
    var tem = fontes(), r = { prontas: {}, faltaram: [], nao_existem_no_site: desconhecidas };
    lista.forEach(function (f) {
      if (tem.indexOf(f) < 0) { if (desconhecidas.indexOf(f) < 0) { r.faltaram.push(f); } return; }
      var faces = []; try { faces = pedido('type.fonts', { family: f }).faces || []; } catch (e) {}
      r.prontas[f] = faces.map(function (x) { return { postscript: x.postscriptName, estilo: x.style, peso: x.weight, italico: x.italic, eixos: x.axes && x.axes.length ? x.axes : undefined }; });
    });
    return r;
  }

  function foto(url, nome) {
    return pronto().then(function () { return fetch(url, { mode: 'cors', credentials: 'omit' }); }).then(function (r) {
      if (!r.ok) { throw new Error('a foto respondeu ' + r.status); }
      var tipo = r.headers.get('content-type') || '';
      if (!/^image\//.test(tipo)) { throw new Error('o link não é uma imagem (' + tipo + ')'); }
      return r.arrayBuffer().then(function (b) {
        var ext = /png/.test(tipo) ? 'png' : /webp/.test(tipo) ? 'webp' : 'jpg';
        var n = String(nome || ('foto-' + Date.now())).replace(/[^\w.-]+/g, '-').replace(/\.(jpe?g|png|webp)$/i, '') + '.' + ext;
        var caminho = '/maquina/fotos/' + n;
        fs.writeFileSync(caminho, new Uint8Array(b));
        return { ok: true, caminho: caminho, bytes: b.byteLength };
      });
    }).catch(function (e) {
      return { ok: false, erro: String(e.message || e) + '. O link precisa ser o da imagem em si (ex.: https://scontent...cdninstagram.com/...jpg, pegue o src da foto na aba do Instagram), não o do post.' };
    });
  }

  // ── conferir e enviar: exporta a tira inteira e recorta o card no navegador ──
  function infoCarrossel() {
    var r = jsx('var c = $.global.__amCarrossel; if (!c) { var d = app.activeDocument, n = 0, k; for (k = 0; k < d.layerSets.length; k++) { if (/^Slide \\d+$/.test(d.layerSets[k].name)) { n++; } } if (!n) { return null; } return { n: n, w: Math.round(Number(d.width.as("px")) / n), h: Number(d.height.as("px")) }; } return { n: c.n, w: c.w, h: c.h };');
    if (!r.ok || !r.resultado) { throw new Error('Nenhum carrossel aberto: crie com __am.carrossel(nome, n, 1080, 1350, fundo).'); }
    return r.resultado;
  }
  function imagemDoCard(i, tipo, qualidade) {
    var c = infoCarrossel(), e = editor(), png = e.arcanoExportar(undefined, 'carrossel.png');
    if (!png) { return Promise.reject(new Error(e.arcanoErro() || 'não consegui exportar')); }
    return createImageBitmap(new Blob([png], { type: 'image/png' })).then(function (bmp) {
      var x = i < 0 ? 0 : i * c.w, w = i < 0 ? c.w * c.n : c.w;
      if (i >= c.n) { throw new Error('O carrossel tem ' + c.n + ' cards (0 a ' + (c.n - 1) + ').'); }
      var cv = document.createElement('canvas'); cv.width = w; cv.height = c.h;
      var g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, c.h); g.drawImage(bmp, x, 0, w, c.h, 0, 0, w, c.h);
      return new Promise(function (ok) { cv.toBlob(ok, tipo || 'image/jpeg', qualidade || 0.92); });
    });
  }
  var camada = null;
  function ver(i) {
    return pronto().then(function () { return imagemDoCard(i === undefined ? 0 : i, 'image/png'); }).then(function (blob) {
      fecharVer();
      camada = document.createElement('div');
      camada.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#111;display:flex;align-items:center;justify-content:center;cursor:pointer';
      var img = document.createElement('img'); img.src = URL.createObjectURL(blob);
      img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain';
      camada.appendChild(img); camada.onclick = fecharVer; document.body.appendChild(camada);
      return { ok: true, aviso: 'Card na tela. Tire o print da aba pra conferir e depois chame MaquinaDesign.fecharVer().' };
    }).catch(function (e) { return { ok: false, erro: String(e.message || e) }; });
  }
  function fecharVer() { if (camada) { try { URL.revokeObjectURL(camada.firstChild.src); } catch (e) {} camada.remove(); camada = null; } return true; }
  function enviar(i, link) {
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/upload\/sign\/maquina-cards\//.test(String(link))) {
      return Promise.resolve({ ok: false, erro: 'Use o link_de_envio que o maquina_link_do_card devolveu.' });
    }
    return pronto().then(function () { return imagemDoCard(i, 'image/jpeg', 0.92); }).then(function (blob) {
      if (blob.size > 5 * 1024 * 1024) { throw new Error('o card passou de 5 MB'); }
      return fetch(link, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg', 'x-upsert': 'true' }, body: blob });
    }).then(function (r) {
      return r.text().then(function (t) { return r.ok ? { ok: true, status: r.status, aviso: 'Agora chame maquina_card_enviado.' } : { ok: false, status: r.status, erro: t.slice(0, 300) }; });
    }).catch(function (e) { return { ok: false, erro: String(e.message || e) }; });
  }

  // ── projeto editável (PSD) do carrossel: vai pro bucket privado maquina-projetos ──
  var SUPA = 'https://iodrghcqlibtrvhftpjf.supabase.co'; // banco NOVO: a Máquina saiu do Lovable (17/12/2026)
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvZHJnaGNxbGlidHJ2aGZ0cGpmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODUyODksImV4cCI6MjExMjg2MTI4OX0.AnlA3Iycd9An1k9l4b_BqOdm_TF-7-76EmLheEmXjVg';
  function salvarProjeto(link) {
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/upload\/sign\/maquina-projetos\//.test(String(link))) {
      return Promise.resolve({ ok: false, erro: 'Use o link_de_envio que o maquina_link_do_projeto devolveu.' });
    }
    return pronto().then(function () {
      infoCarrossel();
      var e = editor(), psd = e.arcanoExportar(undefined, 'projeto.psd');
      if (!psd) { throw new Error(e.arcanoErro() || 'não consegui gravar o PSD'); }
      return fetch(link, { method: 'PUT', headers: { 'Content-Type': 'image/vnd.adobe.photoshop', 'x-upsert': 'true' }, body: new Blob([psd]) })
        .then(function (r) { return r.text().then(function (t) { return r.ok ? { ok: true, bytes: psd.length, aviso: 'Agora chame maquina_projeto_enviado.' } : { ok: false, status: r.status, erro: t.slice(0, 300) }; }); });
    }).catch(function (e) { return { ok: false, erro: String(e.message || e) }; });
  }
  // sessão do Arcano Layers (porta.js): mesmo login do ArcanoApp; renova se estiver perto de vencer
  // sessão da Máquina (mesmo endereço layers.voxvisual.com.br): login do banco novo
  var CHAVE_SESSAO = 'sb-iodrghcqlibtrvhftpjf-auth-token';
  function sessao() {
    var s = null; try { s = JSON.parse(localStorage.getItem(CHAVE_SESSAO) || 'null'); } catch (e) {}
    if (!s || !s.refresh_token) { return Promise.reject(new Error('Entre na Máquina de Vendas (layers.voxvisual.com.br/maquina-de-vendas/) com a sua conta e recarregue esta página.')); }
    if (s.access_token && s.expires_at && s.expires_at * 1000 > Date.now() + 60000) { return Promise.resolve(s.access_token); }
    return fetch(SUPA + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) { throw new Error('a sessão venceu: entre de novo na Máquina de Vendas'); } return j; }); })
      .then(function (j) {
        try { localStorage.setItem(CHAVE_SESSAO, JSON.stringify(j)); } catch (e) {}
        return j.access_token;
      });
  }
  function baixarProjeto(caminho) {
    if (!/^[0-9a-f-]{36}\/L\d+-\d{2,3}\/projeto\.psd$/.test(String(caminho))) { return Promise.reject(new Error('caminho do projeto inválido (esperado <uid>/<codigo>/projeto.psd)')); }
    return sessao().then(function (token) {
      return fetch(SUPA + '/storage/v1/object/authenticated/maquina-projetos/' + caminho, { headers: { apikey: ANON, Authorization: 'Bearer ' + token }, cache: 'no-store' });
    }).then(function (r) {
      if (r.status === 400 || r.status === 404) { throw new Error('esse projeto não existe ou é de outra conta (entre no Arcano Layers com a mesma conta do ArcanoApp)'); }
      if (!r.ok) { throw new Error('o projeto respondeu ' + r.status); }
      return r.arrayBuffer();
    });
  }
  function abrirProjeto(caminho) {
    return pronto().then(function () { return baixarProjeto(caminho); }).then(function (b) {
      resposta(editor().arcanoAbrir(String(caminho).split('/')[1] + '.psd', new Uint8Array(b)));
      jsx('$.global.__amCarrossel = null; return true;');
      return { ok: true, bytes: b.byteLength, carrossel: infoCarrossel() };
    }).catch(function (e) { return { ok: false, erro: String(e.message || e) }; });
  }
  window.MaquinaDesignBaixarProjeto = baixarProjeto;

  window.MaquinaDesign = { versao: VERSAO, pronto: pronto, jsx: jsx, fontes: fontes, carregarFontes: carregarFontes, foto: foto, ver: ver, fecharVer: fecharVer, enviar: enviar, salvarProjeto: salvarProjeto, abrirProjeto: abrirProjeto, avisos: avisos };
})();
