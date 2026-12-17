#!/bin/sh
# Monta a demonstração de um negócio: ./montar.sh <cfg.json> <slug>  ->  sistemas/demo/<slug>/ (index.html + dados.js)
# Usa o painel de verdade (../../app.js), então a demo fica sempre igual ao sistema.
set -e
D=$(dirname "$0"); mkdir -p "$D/$2"
python3 "$D/gerar.py" "$1" "$D/$2/dados.js"
sed "s#dados.js?v=1#dados.js?v=$(date +%s)#" "$D/modelo/index.html" > "$D/$2/index.html"
echo "https://layers.voxvisual.com.br/sistemas/demo/$2/?_force=1"
