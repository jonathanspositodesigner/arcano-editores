#!/bin/bash
# reaplica os patches num código limpo e confere a compilação do navegador
set -e
S=${S:-/tmp/arcano-teste}
rm -rf $S/build && cp -a $S/ec/v0.26.0 $S/build
ARCANO_CRAFT_LIBS=${ARCANO_CRAFT_LIBS_DIR:-/home/claude/storytold/craft-libs} python3 /home/claude/arcano-editores/patches/apply.py effectcraft $S/build > $S/apply.log 2>&1 || { tail -5 $S/apply.log; exit 1; }
cd $S/build && CARGO_TARGET_DIR=$S/target cargo check --target wasm32-unknown-unknown -p effectcraft-web --message-format short > $S/check.log 2>&1 || true
grep -c "^error" $S/check.log || true
grep -E "^(error|warning: unused)" $S/check.log | head -60
tail -2 $S/check.log
