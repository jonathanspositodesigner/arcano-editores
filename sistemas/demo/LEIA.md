# Demonstração do sistema (17/12/2026)
A demo é o painel DE VERDADE (`../../app.js`) rodando com um banco de mentira (`banco-falso.js`), com os dados de um negócio (`<slug>/dados.js`). Mudou o sistema, a demo muda junto.

- Nova demo: escreva o `cfg.json` do negócio (modelo: `cfg_exemplo.json` + `pagina_exemplo.html`) e rode `./montar.sh cfg.json <slug>`. Sai `demo/<slug>/` e o link `https://layers.voxvisual.com.br/sistemas/demo/<slug>/?_force=1` (depois do push).
- O que a pessoa faz na demo fica só no navegador dela. A IA responde com as respostas de exemplo do cfg (`respostas`; o designer devolve o post de `designer_chat`).
- `dados.js` também traz o cfg entre `/*__CFG_INICIO__*/` e `/*__CFG_FIM__*/`: o "Criar cliente" do painel lê esse arquivo e cria o negócio de verdade com marca, etapas, o que a atendente sabe, mensagens e página.
- No app.js, `window.__DEMO__` só desliga: o aviso de "só no computador", a conversão do post em imagem e a trava de aprovar sem imagem.
