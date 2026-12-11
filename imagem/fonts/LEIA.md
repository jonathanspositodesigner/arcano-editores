# Fontes do editor de imagem do navegador

O editor (PhotoCraft) lê `fonts/manifest.txt` ao abrir e baixa cada família só quando um texto pede.
Todas do Google Fonts (SIL Open Font License 1.1; Permanent Marker: Apache 2.0).
Fonte nova: pôr o .ttf numa pasta aqui e uma linha no manifest.txt (`família | estilo | fonts/pasta/arquivo.ttf |  | licença |  | sha256 | origem`).
O build do editor (build.yml) guarda esta pasta e devolve depois de copiar o editor novo.
Usado pela Máquina de Vendas (modo Arcano Design, maquina/design.js) e por quem usa o editor.
