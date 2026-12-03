# Testes do editor de vídeo (navegador)

Feitos em 02/12/2026, na subida do EffectCraft 0.20 → 0.26. Rodam o editor num Chromium sem tela
(Playwright) e comparam a versão nova com a que está no ar. Foram eles que acharam, antes de publicar:
o render H.264 falhando no navegador, o quadro preto de comp de PSD, a gravação por script recusada
e o Animar/Escala/Slide do plugin quebrados.

Preparo (uma vez): `S=/tmp/arcano-teste`, o código original em `$S/ec/v<versão>` (git archive do
storytold/effectcraft), `wasm-bindgen-cli` na versão do `xtask/src/main.rs`.

- `checar.sh`: aplica `patches/apply.py` num código limpo (`$S/build`) e roda `cargo check` do navegador.
- `montar.sh`: compila o wasm (dev) e monta o site em `$S/site/video`. `servidor.py $S/site 8791` serve.
  A versão que está no ar: copiar a pasta `video/` do repositório para `$S/site/antigo`.
- `bateria.js <url> <saída> <psd>`: carrega o `arcano.jsx` e o `pago-ae.jsx` de verdade e chama ~125 funções
  do plugin (projeto, camadas, 21 animações, todas as ferramentas, parallax, quadro, render). Rodar nas
  duas versões e comparar com `comparar.py <pasta>` (tem que dar tudo igual).
- `fumaca.js <url>`: comp + texto + vídeo + PSD + render H.264 (confere o .mp4 com ffprobe).
- `psds.js <url> <pasta> <arquivos...>`: importa PSDs de verdade como composição (os do psd-tools servem).
- `pacote.js` / `abrir.js`: salvar o projeto com os arquivos dentro e abrir (inclusive o salvo pela versão antiga).

O Chromium sem tela daqui não tem WebGPU: tudo isso roda no processador. A parte da placa de vídeo só
dá pra conferir num computador de verdade.

## Programa de PC (03/12/2026, parte de PC portada para a 0.26)

- Aplicar com `--desktop` e conferir a compilação: `cargo check -p effectcraft` (Linux; precisa de `libasound2-dev`)
  e `cargo check --target x86_64-pc-windows-gnu -p effectcraft` (precisa de `gcc-mingw-w64-x86-64`): esse é o que
  pega erro no painel (WebView), no atualizador e no guarda de travamento, que só existem no Windows/Mac.
- Rodar de verdade: `cargo build -p effectcraft`, abrir com `xvfb-run -a target/debug/effectcraft --control 9911`
  (placa de mentira: `mesa-vulkan-drivers`) e `node bateria-pc.js 9911 <saída> <psd> <pasta>`: os mesmos passos
  da `bateria.js`, pelo canal local que o Arcano Conector usa. Comparar com o resultado do navegador (`comparar.py`).
- `node pacote-pc.js 9911 <pasta> [pacote antigo]`: salvar com os arquivos dentro, abrir sem os originais e abrir um pacote da versão antiga.
- O painel do Arcano Motion (WebView) não existe no Linux: só dá pra ver num Windows/Mac de verdade.

