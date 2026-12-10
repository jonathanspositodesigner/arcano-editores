# Arcano Layers pelo Designer (ponte)

Instalar/atualizar a ponte neste PC (rode antes de usar; só baixa se tiver versão nova):
    powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/jonathanspositodesigner/arcano-editores/main/agentes/arcano-layers/instalar.ps1 | iex"


Programas no PC (vale pra qualquer computador do Jonathan) (NÃO são o Photoshop nem o After da Adobe):
- Arcano Layers Imagem: %LOCALAPPDATA%\Programs\ArcanoLayersImagem\ArcanoLayersImagem.exe
- Arcano Layers Motion (vídeo): %LOCALAPPDATA%\Programs\ArcanoLayersVideo\ArcanoLayersVideo.exe

Node (sempre este): "%LOCALAPPDATA%\Programs\Escritorio Arcano 2\node.exe"
Ponte: %USERPROFILE%\.escritorio-arcano\arcano-layers\arcano-layers.mjs

## 1. Conferir se estão abertos
    "<node>" "<ponte>" status
Fechado: abra o programa (Start-Process "<exe>"), espere uns 15 s e confira de novo. Nunca abra o
Photoshop nem o After Effects.

## 2. Imagem (estilo Photoshop)
Grave o script num .jsx (ExtendScript do Photoshop: app.activeDocument, documents.add, artLayers,
textItem, ActionDescriptor...) e rode:
    "<node>" "<ponte>" imagem --script C:\caminho\script.jsx --am
`--am` carrega antes a biblioteca do plugin (__am.arteNova, __am.forma, __am.texto, __am.imagem,
__am.carrossel, __am.exportarSlides...: as mesmas funções da Skill Arcano Design). Cada chamada é
um processo novo: o que você guardar em variável não passa pra próxima (o documento aberto, sim).
Comando direto do editor (quando precisar): `imagem --cmd layer.list "{}"`, `imagem --cmd document.inspect "{\"document\":0}"`.
Abrir/salvar arquivo: `imagem --pedido app.open "{\"path\":\"C:/...psd\"}"`, `imagem --pedido app.save "{\"path\":\"C:/.../saida.png\"}"`.
Ação que o editor não tem dá erro claro: aí resolva de outro jeito (outra camada, outra técnica).

## 3. Vídeo (estilo After Effects)
Script no modelo do After (app.project, items.addComp, layers.addText, property("Position").setValueAtTime...):
    "<node>" "<ponte>" video --script C:\caminho\script.jsx --am
`--am` junta a biblioteca am.* do plugin (a mesma do After). Render: renderQueue do próprio editor
(renderQueue.items.add(comp) + outputModule.file + renderQueue.render()). O script do editor só grava
em pastas do Arcano: Documentos\Arcano Motion..., Documentos\Arcano Design..., %APPDATA%\ArcanoMotion\,
%TEMP%\arcano... ou qualquer pasta com "arcano-motion" no caminho. Render e export vão pra lá
(sugestão: %USERPROFILE%\Documents\Arcano Motion Criativos\) e depois você copia pra onde quiser.

## Saída
Uma linha JSON: {"ok":true,"resultado":...} ou {"ok":false,"erro":"..."}.
