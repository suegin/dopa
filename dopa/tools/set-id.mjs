// 使い方: node tools/set-id.mjs com.yourname.dopadopa
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const id = process.argv[2];
if (!id || !/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(id)) { console.error('例: node tools/set-id.mjs com.yourname.dopadopa'); process.exit(1); }
const root = fileURLToPath(new URL('..', import.meta.url));
const cfgP = root + 'capacitor.config.json', cfg = JSON.parse(fs.readFileSync(cfgP, 'utf8'));
cfg.appId = id; fs.writeFileSync(cfgP, JSON.stringify(cfg, null, 2));
const pbx = root + 'ios/App/App.xcodeproj/project.pbxproj';
fs.writeFileSync(pbx, fs.readFileSync(pbx, 'utf8').replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = ${id};`));
console.log('バンドルIDを', id, 'に変更しました');
