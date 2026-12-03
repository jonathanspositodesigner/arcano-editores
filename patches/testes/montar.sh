#!/bin/bash
# compila o wasm (dev) do código já com os patches em build/ e monta o site de teste em site/video
set -e
S=${S:-/tmp/arcano-teste}
cd $S/build && CARGO_TARGET_DIR=$S/target cargo build --target wasm32-unknown-unknown -p effectcraft-web > $S/web.log 2>&1
cd $S && python3 - <<'PY'
def leb(b, i):
    r = s = 0
    while True:
        x = b[i]; i += 1; r |= (x & 0x7f) << s; s += 7
        if x < 128: return r, i
b = open('target/wasm32-unknown-unknown/debug/effectcraft_web.wasm','rb').read()
out = bytearray(b[:8]); i = 8
while i < len(b):
    sid = b[i]; sz, j = leb(b, i + 1); nome=''
    if sid == 0:
        n, k = leb(b, j); nome = b[k:k+n].decode('utf8','replace')
    if not nome.startswith('.debug'): out += b[i:j+sz]
    i = j + sz
open('sem-debug.wasm','wb').write(out)
PY
rm -rf target/web/dist site/video; mkdir -p target/web/dist site
wasm-bindgen --target web --no-typescript --out-dir target/web/dist --out-name effectcraft_web sem-debug.wasm
cp -r target/web/dist site/video; cp build/apps/effectcraft-web/web/* site/video/; rm -f site/video/*.attribution site/video/sw.js
cp /home/claude/arcano-editores/patches/assets/video-256.png site/video/icon-256.png
echo '{"startup":"empty"}' > site/video/effectcraft-config.json
echo MONTADO
