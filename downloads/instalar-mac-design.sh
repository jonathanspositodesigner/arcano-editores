#!/bin/bash
# Arcano Design no Mac pelo jeito novo da Adobe (plugin UXP: roda nativo no chip Apple, sem Rosetta).
# Instala: 1) o Arcano Conector (abre sozinho quando o Mac liga) e 2) o plugin do Photoshop.
# Uso (no Terminal):  curl -fsSL https://layers.voxvisual.com.br/downloads/instalar-mac-design.sh | bash
# Tudo dentro de uma função: se o download do script vier cortado, nada roda pela metade.

instalar_arcano_design() {
  SITE="https://layers.voxvisual.com.br/downloads"
  PASTA="$HOME/Library/Application Support/ArcanoConector"
  PLIST="$HOME/Library/LaunchAgents/br.com.voxvisual.arcano.conector.plist"
  ROTULO="br.com.voxvisual.arcano.conector"

  roxo() { printf '\033[1;35m%s\033[0m\n' "$1"; }
  verde() { printf '\033[1;32m%s\033[0m\n' "$1"; }
  falhou() {
    printf '\n\033[1;31m%s\033[0m\n' "Não deu certo: $1"
    echo "Tente colar o comando de novo. Se continuar, chame o suporte e mande uma foto desta janela."
    return 1
  }

  clear 2>/dev/null
  echo
  roxo "  ARCANO DESIGN para Mac (Photoshop)"
  echo "  Instalando... (leva 1 ou 2 minutos)"
  echo

  [ "$(uname -s)" = "Darwin" ] || { falhou "este instalador é só para Mac."; return 1; }
  case "$(uname -m)" in
    arm64) ARQ=arm64 ;;
    x86_64) ARQ=x64 ;;
    *) falhou "tipo de Mac desconhecido ($(uname -m))."; return 1 ;;
  esac
  TMP="$(mktemp -d)" || { falhou "não consegui criar uma pasta temporária."; return 1; }

  echo "  1/3  Baixando o Arcano Conector..."
  curl -fL --progress-bar "$SITE/ArcanoConector-Mac-$ARQ.tar.gz?t=$(date +%s)" -o "$TMP/conector.tar.gz" || { rm -rf "$TMP"; falhou "não consegui baixar. Confira a internet."; return 1; }
  tar xzf "$TMP/conector.tar.gz" -C "$TMP" || { rm -rf "$TMP"; falhou "o arquivo baixado veio com defeito."; return 1; }

  echo "  2/3  Instalando o Arcano Conector..."
  launchctl bootout "gui/$(id -u)/$ROTULO" >/dev/null 2>&1
  pkill -f "ArcanoConector/ArcanoConector" >/dev/null 2>&1
  mkdir -p "$PASTA" "$HOME/Library/LaunchAgents"
  mv -f "$TMP/ArcanoConector-$ARQ" "$PASTA/ArcanoConector" || { rm -rf "$TMP"; falhou "não consegui gravar em $PASTA."; return 1; }
  chmod +x "$PASTA/ArcanoConector"
  xattr -cr "$PASTA/ArcanoConector" >/dev/null 2>&1
  cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$ROTULO</string>
  <key>ProgramArguments</key><array><string>$PASTA/ArcanoConector</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$PASTA/conector.log</string>
  <key>StandardErrorPath</key><string>$PASTA/conector.log</string>
</dict>
</plist>
PL
  launchctl bootstrap "gui/$(id -u)" "$PLIST" >/dev/null 2>&1 || launchctl load "$PLIST" >/dev/null 2>&1
  OK=0
  for i in $(seq 1 15); do
    if curl -fsS "http://127.0.0.1:47821/status" 2>/dev/null | grep -q arcano-conector; then OK=1; break; fi
    for P in 47822 47823 47824 47825; do curl -fsS "http://127.0.0.1:$P/status" 2>/dev/null | grep -q arcano-conector && { OK=1; break; }; done
    [ "$OK" = 1 ] && break
    sleep 1
  done
  [ "$OK" = 1 ] || { rm -rf "$TMP"; falhou "o Arcano Conector não abriu (veja $PASTA/conector.log)."; return 1; }

  echo "  3/3  Instalando o plugin no Photoshop..."
  curl -fL --progress-bar "$SITE/ArcanoDesign-UXP.ccx?t=$(date +%s)" -o "$TMP/ArcanoDesign.ccx" || { rm -rf "$TMP"; falhou "não consegui baixar o plugin."; return 1; }
  UPIA="$(find "/Library/Application Support/Adobe/Adobe Desktop Common/RemoteComponents/UPI" -type f -name UnifiedPluginInstallerAgent -perm -u+x 2>/dev/null | head -1)"
  INSTALOU=0
  if [ -n "$UPIA" ]; then
    "$UPIA" --install "$TMP/ArcanoDesign.ccx" >/dev/null 2>&1 && INSTALOU=1
  fi
  if [ "$INSTALOU" != 1 ]; then
    cp -f "$TMP/ArcanoDesign.ccx" "$HOME/Downloads/ArcanoDesign.ccx"
    open "$HOME/Downloads/ArcanoDesign.ccx" >/dev/null 2>&1
    echo
    echo "  A Creative Cloud vai abrir pedindo pra instalar o Arcano Design: clique em Instalar."
  fi
  rm -rf "$TMP"

  echo
  verde "  Pronto!"
  echo "  Abra (ou feche e abra) o Photoshop e vá em  Plug-ins > Arcano Design."
  echo
}
instalar_arcano_design
