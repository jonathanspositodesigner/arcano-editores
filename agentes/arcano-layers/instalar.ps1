# Instala/atualiza a ponte do Designer com o Arcano Layers (Imagem e Motion) neste PC.
# Uso: irm https://raw.githubusercontent.com/jonathanspositodesigner/arcano-editores/main/agentes/arcano-layers/instalar.ps1 | iex
$ErrorActionPreference = 'Stop'
$base = 'https://raw.githubusercontent.com/jonathanspositodesigner/arcano-editores/main/agentes/arcano-layers'
$dest = Join-Path $env:USERPROFILE '.escritorio-arcano\arcano-layers'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
$online = (Invoke-WebRequest -UseBasicParsing "$base/versao.txt?t=$(Get-Date -Format yyyyMMddHHmmss)").Content.Trim()
$local = ''
$vf = Join-Path $dest 'versao.txt'
if (Test-Path $vf) { $local = (Get-Content $vf -Raw).Trim() }
$arquivos = @('arcano-layers.mjs','trabalhador.mjs','ps-dom.js','ps-dom-camadas.js','arcano-ps.jsx','arcano.jsx','LEIA-ME.md')
$falta = $false
foreach ($a in $arquivos) { if (-not (Test-Path (Join-Path $dest $a))) { $falta = $true } }
if ($online -ne $local -or $falta) {
  foreach ($a in $arquivos) { Invoke-WebRequest -UseBasicParsing "$base/$a?v=$online" -OutFile (Join-Path $dest $a) }
  Set-Content -Path $vf -Value $online -NoNewline
  Write-Output "ponte instalada/atualizada (versao $online) em $dest"
} else { Write-Output "ponte ja esta na versao $online em $dest" }
$node = Join-Path $env:LOCALAPPDATA 'Programs\Escritorio Arcano 2\node.exe'
Write-Output "node: $node (existe: $(Test-Path $node))"
Write-Output "Imagem instalado: $(Test-Path (Join-Path $env:LOCALAPPDATA 'Programs\ArcanoLayersImagem\ArcanoLayersImagem.exe'))"
Write-Output "Motion instalado: $(Test-Path (Join-Path $env:LOCALAPPDATA 'Programs\ArcanoLayersVideo\ArcanoLayersVideo.exe'))"
