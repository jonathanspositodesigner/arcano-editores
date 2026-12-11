# Máquina de Vendas · modo Arcano Design no navegador

`design.js`: o Claude da pessoa carrega na aba do editor de imagem (https://layers.voxvisual.com.br/imagem/)
e monta os carrosséis com a biblioteca do plugin Arcano Design (arcano-ps.jsx de /plugin/jsx) em cima do editor.
`ps-dom-camadas.js`: cópia da fonte do plugin (com.arcano.motion/web/ps-dom-camadas.js) passada no terser,
com as correções de 11/12/2026 (grupo novo acima do grupo ativo; largura da caixa de parágrafo). Mexeu na fonte do
plugin: `npx terser .../ps-dom-camadas.js -c -m -o maquina/ps-dom-camadas.js`.
As instruções que o Claude segue ficam no banco do ArcanoApp (maquina_textos 'design').
Push aqui NÃO dispara build nenhum.

Projeto editável (11/12/2026): `MaquinaDesign.salvarProjeto(link)` grava o PSD no bucket privado `maquina-projetos` (link do `maquina_link_do_projeto`) e `MaquinaDesign.abrirProjeto(caminho)` abre de volta pra alteração. O botão "Abrir no Arcano Layers" do CRM abre `imagem/?projeto=<uid>/<codigo>/projeto.psd`: quem abre é o `painel/montar-imagem.js`, com a sessão da porta (só a própria conta lê o arquivo).
