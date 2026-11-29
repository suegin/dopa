#!/bin/bash
# ゲームをビルドして、アプリ用の game/game.html に反映する
set -e
cd "$(dirname "$0")/.."
python3 source/build.py --debug
python3 source/build.py
cp source/dist/dopadopa-fever.html game/game.html
echo "game/game.html を更新しました（VERSION: $(cat source/VERSION)）"
