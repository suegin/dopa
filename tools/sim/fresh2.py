from playwright.sync_api import sync_playwright
import sys
B=int(sys.argv[1]) if len(sys.argv)>1 else 6; N=int(sys.argv[2]) if len(sys.argv)>2 else 8
PROFS=(sys.argv[3] if len(sys.argv)>3 else 'casual,average,skilled').split(',')
def f(x):
    for u,s in [(1e16,'京'),(1e12,'兆'),(1e8,'億'),(1e4,'万')]:
        if abs(x)>=u: return f"{x/u:.1f}{s}"
    return str(round(x,1))
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js')
    pg.evaluate("__D.S.opt.hxl=0;window.__S0=SIM.snap()")
    for pr in PROFS:
        r=pg.evaluate(f"""(()=>{{SIM.prof('{pr}');const D=__D,out=[];
          for(let b=0;b<{B};b++){{SIM.restore(__S0);D.gachaPull(10);const s=SIM.snap();
            for(let i=0;i<{N};i++){{SIM.restore(s);D.S.diff=0;const r=SIM.runOne('normal');out.push({{sc:r.sc,gr:r.gr}})}}}}return out}})()""")
        sc=sorted(x['sc'] for x in r);n=len(sc);gr={}
        for x in r: gr[x['gr']]=gr.get(x['gr'],0)+1
        print(f"{pr:8s} p20 {f(sc[n//5])} med {f(sc[n//2])} p80 {f(sc[n*4//5])} | {dict(sorted(gr.items()))}",flush=True)
    b.close()
