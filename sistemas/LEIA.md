# Sistema de atendimento e marketing (sistema base v2)

Endereço: https://layers.voxvisual.com.br/sistemas/ (um só pra todos os clientes; só a página de vendas fica no domínio do cliente).
Banco: Supabase "Sistemas" (xmbgkxsvdqkzvygwcdmw). Código do banco e testes: repo arcanoapp, `sistema-base/v2/`.

- `index.html` + `app.css` + `app.js`: tudo no navegador, sem servidor próprio. Fala com o banco pelas funções e regras de acesso.
- Login: conta criada pelo próprio banco (`login_criar`), sem e-mail de confirmação. Só com convite (link gerado em
  Configurações > Equipe) ou enquanto o cadastro estiver livre (até o admin criar a conta dele).
- Telas: Painel (esperando você, para hoje, ensine a IA), Clientes (lista, ficha, mensagem depois), Agenda (se ligada),
  Base da IA, Posts (aprovar, ajuste), Funil (origens, campanhas, links rastreados) e Configurações (só admin).
- Mudou um arquivo daqui = subir com `?v=N` novo no index.html (cache).
- Conversa inicial (16/12/2026): mora na Base da atendente; o Painel só mostra o aviso "Configure a inteligência da sua atendente" (dono/admin, até terminar ou tocar em Agora não); perguntas por ramo em `CV_KITS` (app.js), grava em `instrucoes` pela `conversa_inicial_concluir`. Botão no cartão "Ensine a atendente" da Base.
