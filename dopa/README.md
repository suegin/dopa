# ドパドパFEVER∞ iPhoneアプリ版

Capacitor で作った iPhone アプリのプロジェクトです。**Mac がなくても**、GitHub 上でビルドして TestFlight（iPhone へのテスト配信）や App Store に出せます。

## 更新は2種類あります

| 何を変える | 方法 | 審査 | 反映 |
|---|---|---|---|
| **ゲームの中身**（バランス・演出・新機能など、ほぼすべて） | `game/game.html` を差し替えて GitHub に push | **不要** | アプリ起動時に自動ダウンロード →「今すぐ更新」で即反映 |
| **アプリ本体**（アイコン・名前・ネイティブ機能） | GitHub の Actions で「iPhoneアプリをビルドしてTestFlightへ」を実行 | 必要（App Store公開時） | TestFlight / App Store の更新 |

- オフラインでも、アプリに内蔵したゲームで遊べます。
- 更新したゲームの起動に失敗した場合、次の起動で自動的に内蔵版へ戻ります。
- セーブデータは更新しても消えません。
- アプリ版では iPhone 本体の振動（Taptic Engine）が鳴り、マナーモード中でも音が出ます。

## ゲームのソースと開発（Claude Code で続ける場合）

- ゲーム本体のソースは `source/`、テストとバランス確認用の自動プレイは `tools/` にあります。
- `bash tools/release.sh` でビルドして `game/game.html` を更新 → push でアプリに反映されます。
  Windows では `powershell -ExecutionPolicy Bypass -File tools\release.ps1`（Python が必要。Node.js があれば文法チェックもします）。
- 開発のルールや仕組みは `CLAUDE.md` にまとめてあります（Claude Code が自動で読みます）。

## 必要なもの

- **Apple Developer Program**（有料・年額）… iPhone にアプリを入れる／公開するのに必須
- **GitHub アカウント**（無料）

## 初回セットアップ

1. **Apple Developer Program に登録**する。
2. **バンドルIDを決める**（世界で一意の名前。例: `com.あなたの名前.dopadopa`）。
   PCがあれば `node tools/set-id.mjs com.あなたの名前.dopadopa` で書き換え。なければ Claude に頼めば書き換えます。
3. **App Store Connect でアプリを新規作成**する（「マイApp」→「＋」→ 上のバンドルIDを選ぶ）。
4. **API キーを作る**: App Store Connect →「ユーザとアクセス」→「統合」→「App Store Connect API」→ キーを生成（アクセス: **App Manager**）。
   - 表示される **キーID**・**Issuer ID** をメモ
   - `.p8` ファイルをダウンロード（1回しかダウンロードできません）
5. **チームID** を確認: developer.apple.com →「Account」→「Membership details」。
6. **GitHub で新しいリポジトリを作り**、このフォルダの中身をすべてアップロードする。
7. リポジトリの **Settings → Pages → Source を「GitHub Actions」** にする。
8. `update.config.json` の `updateUrl` に `https://<GitHubユーザー名>.github.io/<リポジトリ名>/` を書く（設定済み: `https://suegin.github.io/dopa/`）。
   - この URL はアプリ本体に埋め込まれます。**URL を空のままビルドしたアプリは自動更新しない**ので、設定したあと一度だけ手順10でアプリを作り直してください。
9. **Settings → Secrets and variables → Actions** に次の4つを登録する。

   | 名前 | 中身 |
   |---|---|
   | `ASC_KEY_ID` | キーID |
   | `ASC_ISSUER_ID` | Issuer ID |
   | `ASC_KEY_P8` | `.p8` ファイルの中身（`-----BEGIN PRIVATE KEY-----` から最後まで全部） |
   | `APPLE_TEAM_ID` | チームID |

10. **Actions タブ →「iPhoneアプリをビルドしてTestFlightへ」→ Run workflow**。15〜30分ほどで App Store Connect に届きます。
11. App Store Connect の **TestFlight** で自分をテスターに追加し、iPhone の **TestFlight アプリ**からインストールする。

## ゲームを更新するとき（いつもの流れ）

1. 新しい `game.html` を `game/game.html` に上書きする（ファイル内の `GAME_VER` の数字が前より大きいこと）。
2. 必要なら `update.config.json` の `note` に更新内容を書く（アプリの更新ダイアログに出ます）。
3. GitHub に push（GitHub のサイト上でファイルをアップロードするだけでも可）。
4. 数分で配信され、アプリを開くと「アップデート!!」と表示されます。

> Claude にゲームの変更を頼めば、`GAME_VER` を上げた `game.html` を毎回作ります。GitHub を Claude に接続すれば、push まで任せることもできます。

## アプリ本体を作り直す必要があるとき

アイコン・アプリ名・バンドルID・Capacitor プラグインを変えたときだけです。ゲームの中身だけなら不要です。

※ v2 で `@capacitor/preferences` を追加しました（セーブデータをアプリ本体側にも二重保存し、WebView のデータが消えても自動で復元するため）。v1 を TestFlight に入れている場合は、一度だけ新しいビルドを出してください。

## 注意

- App Store の審査ガイドライン（2.5.2）では、WebKit で動く HTML/JavaScript の更新配信は認められていますが、**アプリの主な目的を変えるような更新は禁止**です。ゲームの改良・追加の範囲にとどめてください。
- 文字のフォントはネット接続時のみ読み込まれます（オフライン時は端末の標準フォント）。
- App Store に公開するときは、年齢レーティング（ガチャ・スロット風の要素あり）、プライバシー情報（データ収集なし）、スクリーンショットの登録が必要です。

## フォルダ構成

```
game/game.html          ゲーム本体（これを差し替えて更新）
update.config.json      更新の配信先URLと更新メモ
tools/boot.template.html 起動時に最新のゲームを選ぶローダー
tools/prepare.mjs       www/（アプリ内蔵）と docs/（配信用）を作る
tools/set-id.mjs        バンドルIDの変更
ios/                    Xcode プロジェクト
.github/workflows/      自動配信・自動ビルド
```
