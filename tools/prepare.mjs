// Prepares www/ (app bundle) and docs/ (online update channel) from game/game.html
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
// fileURLToPath: Windows（C:\...）や日本語・空白を含むフォルダでも正しいパスにする
const root = fileURLToPath(new URL('..', import.meta.url));
const html = fs.readFileSync(root + 'game/game.html', 'utf8');
const m = html.match(/const GAME_VER=(\d+);/);
if (!m) throw new Error('game/game.html に GAME_VER が見つかりません');
const ver = +m[1];
const cfg = JSON.parse(fs.readFileSync(root + 'update.config.json', 'utf8'));
const boot = fs.readFileSync(root + 'tools/boot.template.html', 'utf8')
  .replace('__BUNDLED__', String(ver)).replace('__URL__', JSON.stringify(cfg.updateUrl || ''));
fs.mkdirSync(root + 'www', { recursive: true });
fs.writeFileSync(root + 'www/index.html', boot);
fs.writeFileSync(root + 'www/game.html', html);
fs.mkdirSync(root + 'docs', { recursive: true });
fs.writeFileSync(root + 'docs/game.html', html);
fs.writeFileSync(root + 'docs/version.json', JSON.stringify({ version: ver, file: 'game.html', note: cfg.note || '' }, null, 2));
fs.writeFileSync(root + 'docs/index.html', '<meta charset="utf-8"><meta http-equiv="refresh" content="0;url=game.html">');
console.log('prepared game version', ver, 'update url:', cfg.updateUrl || '(未設定)');
