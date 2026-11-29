from playwright.sync_api import sync_playwright
import sys,json
DAYS=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [0,3,7,13]
N=int(sys.argv[2]) if len(sys.argv)>2 else 30
PROF=sys.argv[3] if len(sys.argv)>3 else ''
NAMES={1:'pop',2:'comboEnd',3:'devil',4:'greed',5:'holdMax',6:'miss',7:'pair',8:'tri',9:'JP',10:'bossHit',11:'bossKill',12:'finPop',13:'finCombo'}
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
    if PROF: pg.evaluate(PROF)
    pg.evaluate("__D.S.opt.hxl=0;window.__LOG=[];__D.gachaPull(10)")
    d=0
    for target in DAYS:
        while d<target:
            pg.evaluate(f"META_SIM.day({d},40,window.__LOG,0)");d+=1
        r=pg.evaluate(f"""(()=>{{const D=__D,S=D.S,s=SIM.snap(),out=[];const di=S.dmax;
          for(let i=0;i<{N};i++){{SIM.restore(s);S.diff=di;const r=SIM.runOne('normal');out.push({{sc:r.sc,jp:r.jps,t:D.G.t,t0:D.G.__t0||0,sp:D.G.spins||0,kk:D.G.kakuT||0,src:D.G.SRC||{{}},mc:r.maxCombo,fev:D.G.fevers}})}}SIM.restore(s);return {{di,rank:S.rank,out}}}})()""")
        sc=sorted(x['sc'] for x in r['out']);n=len(sc)
        tot={}
        for x in r['out']:
            for k,v in x['src'].items(): tot[k]=tot.get(k,0)+v
        T=sum(tot.values()) or 1
        comp=' '.join(f"{NAMES.get(int(k),k)}:{v/T*100:.0f}%" for k,v in sorted(tot.items(),key=lambda kv:-kv[1]) if v/T>.01)
        avg=lambda k:sum(x[k] for x in r['out'])/n
        print(f"day{target:2d} rk{r['rank']} ★{r['di']+1} p20 {f(sc[n//5])} med {f(sc[n//2])} p80 {f(sc[n*4//5])} p80/p20 {sc[n*4//5]/max(1,sc[n//5]):.1f} | jp {avg('jp'):.1f} spins {avg('sp'):.0f} t0 {avg('t0'):.0f} t {avg('t'):.0f}s combo {avg('mc'):.0f} fev {avg('fev'):.1f} | {comp}",flush=True)
    print(errs[:3] or 'no errors')
    b.close()
