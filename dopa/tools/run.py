#!/usr/bin/env python3
"""Runs a test / simulation script with this repo's paths filled in.
   python3 tools/run.py tools/tests/nx1.py      (build first: python3 source/build.py --debug && python3 source/build.py)
   Windows: python tools\\run.py tools\\tests\\nx1.py   (build first: tools\\release.ps1)
   Needs: pip install playwright && playwright install chromium   (or set CHROME=/path/to/chrome)"""
import os, sys
from pathlib import Path
# Windowsのコンソール（cp932）でも日本語の出力で落ちないようにする
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# スクリプトの文字列の中に埋め込むので、Windowsでも「/」区切りにする（「\U」などがエスケープ扱いされるのを防ぐ）
fwd = lambda p: p.replace('\\', '/')
DIST = fwd(os.path.join(ROOT, 'source', 'dist'))
SIM = fwd(os.path.join(ROOT, 'tools', 'sim'))
SHOTS = fwd(os.path.join(ROOT, 'tools', 'shots')); os.makedirs(SHOTS, exist_ok=True)
DIST_URL = Path(ROOT, 'source', 'dist').as_uri()   # file:///C:/... や日本語のフォルダ名にも対応したURL
CHROME = os.environ.get('CHROME', '')
script = sys.argv[1]
code = open(script, encoding='utf-8').read()
code = (code.replace('file://__DIST__', DIST_URL)
        .replace('__DIST__', DIST).replace('__SIM__', SIM).replace('__SHOTS__', SHOTS)
        .replace('**__CHROME__', "**({'executable_path': %r} if %r else {})" % (CHROME, CHROME)))
sys.argv = [script] + sys.argv[2:]
exec(compile(code, script, 'exec'), {'__name__': '__main__', '__file__': script})
