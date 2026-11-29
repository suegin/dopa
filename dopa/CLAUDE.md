# ドパドパFEVER∞ — 開発メモ（Claude向け）

スマホ向けの「脳汁」タップゲーム。1つのHTMLファイルとして動き、iPhoneアプリ（Capacitor）にも同梱している。

## 作業のルール（オーナーの希望）
- **返答は必ず日本語**。英語で話さない。
- 確認の質問はせず、自分で判断して実装まで進める。終わったら日本語で短く報告する。
- オーナーはiPhone・スマホのClaudeアプリから使うことが多い。報告は短く、要点から。
- **強化要素の数字はキリのいい値だけ**にする。値段・効果は 1・2・3・4・5・6・8 ×10ⁿ の並び（`GRID` / `gv()` / `gi()` / `gRound()`）を使う。
  15・25・75・1.5・2.5 のような「5の端数」は使わない（5・50・500 はOK）。
  倍々で増えるものは `msMul()`（×2 → ×4 → ×10 → ×20 → ×40 → ×100 …）を使う。
- バランスの目標（変更するときは必ずシミュレーションで確認する）:
  - はじめての10連のあと、★1でS評価が取れるのは平均的なプレイヤーで約半分
  - ★3は1日目、★4は3日目ごろ、★5は7日目ごろに解放（1日40ゲーム想定の無課金）
  - ★5のSSSは2週間ほどで出始める（14日目で1割前後）
- iOSアプリの `.p8` キーは絶対にコミットしない（`.gitignore` 済み。GitHub Secretsに入れる）。

## フォルダ
- `source/src/` … ゲーム本体（素のJavaScript。ビルド時に1ファイルへ連結）
  - `util.js` セーブ・数値表示・GRID　`data.js` 強化・施設・装備・強化(perk)・評価基準などのデータ
  - `meta.js` 永久強化・工場・ガチャ・装備・覚醒　`game.js` ゲーム中の処理　`render.js` 描画・演出
  - `ui.js` 画面　`audio.js` 音　`main.js` 起動　`page.html` HTML/CSS
- `source/build.py` … `python3 source/build.py` → `source/dist/dopadopa-fever.html`（本番）
  `--debug` を付けると `debug.html`（`window.__D` でテストから中身を触れる）
- `source/VERSION` … ゲームのバージョン（いま4）。アプリの自動更新はこの数字で判断するので、公開のたびに1つ上げる
- `game/game.html` … アプリに入るゲーム。`tools/release.sh` でビルドしてここへコピーする
- `ios/`, `capacitor.config.json`, `tools/prepare.mjs`, `.github/workflows/` … iPhoneアプリ（詳しくは README.md）
- `update.config.json` … 配信先は `https://suegin.github.io/dopa/`（GitHub: suegin/dopa）。**リポジトリには中身を展開して置く**（ZIPのままだと Actions が動かない）
- `tools/tests/` … 画面・動作の自動テスト（Playwright）
- `tools/sim/` … バランス確認用の自動プレイ（ボット）

## よく使うコマンド
```
bash tools/release.sh                                  # ビルドして game/game.html を更新
python3 tools/run.py tools/tests/nx1.py                # テスト1本（他: nx2 dx4b ho3 fit df3 t13 prod2 tfx teq1 teq2）
python3 tools/run.py tools/sim/fresh2.py 8 8 casual,average,skilled   # 新規プレイヤーの★1スコア
python3 tools/run.py tools/sim/prog.py 15 average auto 0 out.json     # 15日分の進行（10分前後）
python3 tools/sim/summ.py out.json                     # 進行の要約（日ごとのランク・★・評価の内訳）
bash tools/sim/attrall.sh tools/sim/v3snap7.json UR 1 10 a.txt && python3 tools/sim/attrshow.py a.txt   # 属性ごとの強さ比較
```
- **Windows（PowerShell）** では `python3` を `python` に、bashのスクリプトを `.ps1` に置き換える:
  ```
  powershell -ExecutionPolicy Bypass -File tools\release.ps1            # release.sh と同じ
  python tools\run.py tools\tests\nx1.py
  powershell -ExecutionPolicy Bypass -File tools\sim\attrall.ps1 tools\sim\v3snap7.json UR 1 10 a.txt
  ```
  `.ps1` は Windows PowerShell 5.1 で日本語を読めるよう **UTF-8（BOM付き）・CRLF** で保存する。
- 事前に `pip install playwright && playwright install chromium`。Chromeを使うなら `CHROME=/path/to/chrome`。
- `tools/run.py` がスクリプト内の `__DIST__` `__SIM__` `__SHOTS__` をこのリポジトリのパスに置き換えて実行する。
- `tools/sim/*.json` は進行途中のセーブ（0・1・3・7・12日目相当）。

## 主な仕組み（v4時点）
- **装備（ガチャ）**: 48種＝6属性（FEVER・コンボ・会心・スロット・カラー・破壊）×N/N/R/R/SR/SR/SSR/UR。装備は1つだけ。
  - レア度ごとの数値は `data.js` の `EQ`（スコア・コイン・生産 +X%/Lv、属性の強化の出やすさ aff、共鳴に必要な数 k、エキス）
  - SR以上はスキル（`CARDS` の `sk`）。URは属性の「インフレの起点」
  - 同じ装備が出るとLv.UP（最大10）。ガチャごとにエキスがたまり、エキスでも強化できる（`eqUp`）
  - 旧カードのIDをそのまま使っているので、旧セーブのレベルは引き継がれる（`sanitize` の v4移行処理）
- **共鳴**: 装備と同じ属性の強化を k 個取るごとに、スコアが `msMul(L)` 倍（×2, ×4, ×10…）。Lv.MAXの装備は毎回 共鳴Lv.1 から始まる
- **強化の抽選**: `pickPerk` … まず種類（タグ）を選び（装備の属性は aff 倍）、その中からレア度で選ぶ。SSR/URは選択肢に必ず1つ属性の強化が入る
- **インフレ系**: `inflMul()`（50コンボごと・JACKPOTごと・COLOR BURSTの玉数・ボム雷10回ごと）、会心の連鎖（`critStk`）、∞FEVER（`fevNeed` / `FEV_M`）
- **JACKPOTなどの配当**は `popVal()`（その時点の平均的な1個の価値）に比例する
- **評価基準**: `GRADE_T`（★1〜★5 × SSS/SS/S/A/B）。バランスを変えたらシミュレーションで目標を確認して調整する
- **強化**: `UPS`（★は u_score のみ、10Lvごと）、上限解放はランク24/30/36（`LB_RANKS`）
- **工場**: `GENS`（ランクで解放）、そろえるたびに `msMul` のボーナス

## 公開の手順
1. `source/VERSION` を1つ上げる
2. `bash tools/release.sh`
3. テストを数本流して `no errors` を確認（少なくとも nx1・dx4b・prod2・tfx）
4. コミットして push → GitHub Pagesに上がり、アプリは起動時に自動更新（README参照）
