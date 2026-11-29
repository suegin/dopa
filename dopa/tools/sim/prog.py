# 14-day progression with a human-like bot; difficulty follows rank gates only (FIXD=-1) or the game rule (auto)
from playwright.sync_api import sync_playwright
import sys,json
DAYS=int(sys.argv[1]) if len(sys.argv)>1 else 14
PROF=sys.argv[2] if len(sys.argv)>2 else 'average'
MODE=sys.argv[3] if len(sys.argv)>3 else 'gate'   # gate | auto
PROBE=int(sys.argv[4]) if len(sys.argv)>4 else 8
OUT=sys.argv[5] if len(sys.argv)>5 else '__SIM__/prog.json'
def f(x):
    for u,s in [(1e16,'京'),(1e12,'兆'),(1e8,'億'),(1e4,'万')]:
        if abs(x)>=u: return f"{x/u:.1f}{s}"
    return str(round(x,1))
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js');pg.add_script_tag(path='__SIM__/meta.js')
    pg.evaluate(f"SIM.prof('{PROF}');__D.S.opt.hxl=0;window.__LOG=[];__D.gachaPull(10)")
    if MODE=='gate':
        # difficulty = highest whose rank gate is met (ignores the S requirement)
        pg.evaluate("window.__GATE=1")
    rows=[]
    for d in range(DAYS):
        # probes at the start of the day, every difficulty
        pr=pg.evaluate("(()=>({rank:__D.S.rank,dmax:__D.S.dmax,scoreP:__D.META.scoreP,res:[[0,0,0],[0,0,0],[0,0,0],[0,0,0],[0,0,0]]}))()") if PROBE==0 else pg.evaluate(f"""(()=>{{const D=__D,S=D.S,s=SIM.snap(),res=[];
          for(let k=0;k<5;k++){{const P=[];for(let i=0;i<{PROBE};i++){{SIM.restore(s);S.diff=k;S.dmax=Math.max(S.dmax,k);const r=SIM.runOne('normal');P.push(r.sc)}}P.sort((a,b)=>a-b);res.push([P[Math.floor(P.length*.2)],P[P.length>>1],P[Math.floor(P.length*.8)]])}}
          SIM.restore(s);return {{rank:S.rank,dmax:S.dmax,scoreP:D.META.scoreP,res}}}})()""")
        if MODE=='gate': pg.evaluate("(()=>{const S=__D.S;let k=0;const R=[1,3,8,18,26];while(k<4&&S.rank>=R[k+1])k++;S.dmax=k;window.__FIXD=null})()")
        row=pg.evaluate(f"META_SIM.day({d},40,window.__LOG,0)")
        if MODE=='gate': pg.evaluate("(()=>{const S=__D.S;let k=0;const R=[1,3,8,18,26];while(k<4&&S.rank>=R[k+1])k++;S.dmax=k})()")
        row['probe']=pr;rows.append(row)
        print(f"day{d:2d} start rk{pr['rank']} ★{pr['dmax']+1} sP {pr['scoreP']:.1f} | "+' '.join(f"★{k+1}:{f(x[1])}({f(x[2])})" for k,x in enumerate(pr['res']))+f" | end rk{row['rank']} ★{row['dmax']} jp{row['jpAvg']} pres{row['pres']} cards{row['cards']} gems{row['gems']} gr{row['gr']}",flush=True)
        json.dump(rows,open(OUT,'w'))
    print(errs[:3] or 'no errors')
    b.close()
