# ゲームをビルドして、アプリ用の game/game.html に反映する（Windows用。中身は release.sh と同じ）
# 使い方: powershell -ExecutionPolicy Bypass -File tools\release.ps1
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)

# Python を探す（python → py の順。Microsoft Store の案内用の python.exe は使えないので除く）
$py = $null
foreach ($c in 'python', 'py') {
    $cmd = Get-Command $c -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -notlike '*\WindowsApps\*') { $py = $cmd.Source; break }
}
if (-not $py) { throw 'Python が見つかりません。https://www.python.org/ からインストールしてください' }

& $py source/build.py --debug
if ($LASTEXITCODE -ne 0) { throw 'デバッグ版のビルドに失敗しました' }
& $py source/build.py
if ($LASTEXITCODE -ne 0) { throw '本番版のビルドに失敗しました' }

Copy-Item source/dist/dopadopa-fever.html game/game.html -Force
$ver = (Get-Content source/VERSION -Raw).Trim()
Write-Host "game/game.html を更新しました（VERSION: $ver）"
