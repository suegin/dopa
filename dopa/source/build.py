import sys, os, subprocess, shutil, tempfile
# Windowsのコンソール（cp932）でも日本語や記号の出力で落ちないようにする
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, 'src') + os.sep
ORDER = ['util.js', 'data.js', 'audio.js', 'meta.js', 'render.js', 'game.js', 'ui.js', 'main.js']
debug = '--debug' in sys.argv
js = ''.join('/* ---- %s ---- */\n' % f + open(SRC + f, encoding='utf-8').read() + '\n' for f in ORDER)
if debug:
    for fn in ['function banner(t,col,pri){','function banner2(t){','function toast(t,c){']:
        assert fn in js
        js = js.replace(fn, fn + 'if(window.__SIMQ)return;')
    import re as _re
    _n=[0]
    def _rep(m):
        _n[0]+=1;return '__sc(%d,(%s));'%(_n[0],m.group(1))
    js=_re.sub(r"G\.score\+=([^;]+);",_rep,js)
    js='function __sc(k,v){G.score+=v;(G.SRC||(G.SRC={}))[k]=(G.SRC[k]||0)+v}\n'+js
    js = js.replace('bootSave().then(init);\n', 'window.__D={get S(){return S},get G(){return G},get META(){return META},get RATE(){return RATE},orbs,parts,UI,AU,BG,runStart,runTap,addHold,jpStart,bossSpawn,feverStart,spawnOrb,spawnStar,openPerk,takePerk,doPrestige,gachaPull,calcMeta,earn,addXP,checkAch,RANKQ,FX,mystery,allClear,saveNow,offlineModal,returnFromAway,finishStart,ensureDaily,buyGen,buyUp,GENS,UPS,genCostN,genUnit,genN,upPlan,upMaxed,presGain,PTREE,buyPT,spawnChests,spawnAngel,spawnGreed,colorBurst,takeBless,talentModal,pushPress,gainPerk,PERKS,BLESS,talPending,bonusMode,nextGoal,runUpdate,takePerk,takeBless,fxUpdate,upCost,setTal,claimMission,claimAllBonus,ensureDaily,LOGIN_R,MODES,GRADES,txts,offlineCap,TALENTS,CARDS,xpNeed,gradeOf,get HO(){return HO},backupModal,a2hsModal,careModal,autoBuy,autoOn,genCost1,genOpen,upMax,lbCount,genBase,upStars,upStarMul,gv,gi,gRound,fmt,LINES,DIFFS,GRADE_T,gradeT,cardLv,RAR,GACHA_RATE,CARD_BY,EQ,EQ_MAX,ATTR,ATTR_ORDER,eqItem,equip,eqUp,eqBest,eqPower,eqK,eqCost,eqBase,eqCanUp,resMul,inflMul,fevNeed,fevLvMul,PERK_BY,msMul,itemModal,update4Modal,comboMul,critMul,feverMul,scoreMul,rollPerks,resK,pityMax,rollCard,doPull,gachaStage,showRankUps,RANKQ,DIFFQ,resetSave};\nbootSave().then(init);\n')
VER = int(open(os.path.join(ROOT, 'VERSION'), encoding='utf-8').read().strip())
wrapped = '(()=>{"use strict";\nconst GAME_VER=' + str(VER) + ';\n' + js + '\n})();'
page = open(SRC + 'page.html', encoding='utf-8').read()
import base64
page = page.replace('%%ICON%%', base64.b64encode(open(SRC + 'icon180.png', 'rb').read()).decode())
out = page.replace('/*__JS__*/', wrapped)
os.makedirs(os.path.join(ROOT, 'dist'), exist_ok=True)
dst = os.path.join(ROOT, 'dist', 'debug.html' if debug else 'dopadopa-fever.html')
# newline='\n': Windowsでも改行をLFのまま書く（Linuxでビルドしたものと同じ中身にする）
open(dst, 'w', encoding='utf-8', newline='\n').write(out)
# 文法チェック（Node.jsがあるときだけ）。一時ファイルはOSの一時フォルダに作る
node = shutil.which('node')
if node:
    fd, chk = tempfile.mkstemp(suffix='.js')
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        f.write(wrapped)
    try:
        r = subprocess.run([node, '--check', chk], capture_output=True, text=True, encoding='utf-8', errors='replace')
    finally:
        os.remove(chk)
    print(dst, len(out), 'bytes', 'SYNTAX OK' if r.returncode == 0 else r.stderr)
    if r.returncode != 0:
        sys.exit(1)
else:
    print(dst, len(out), 'bytes', '(Node.jsが無いので文法チェックは省略)')
