# one attribute, one item: N runs on a snapshot. prints median, geometric mean and engine stats (json line)
from playwright.sync_api import sync_playwright
import sys,json,statistics,math
SN,A,R,LV,N=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
PROF=sys.argv[6] if len(sys.argv)>6 else 'average'
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js')
    pg.evaluate(f"SIM.prof('{PROF}');__D.S.opt.hxl=0")
    s=open(SN).read()
    res=pg.evaluate("""([s,N,a,r,L])=>{const D=__D,S=D.S;const o=JSON.parse(s);for(const k in S)delete S[k];Object.assign(S,o);
       if(a==='none')S.eq=null;else{const c=D.CARDS.find(x=>x.a===a&&x.r===r);S.cards[c.id]=L;S.eq=c.id}D.calcMeta();const snap=SIM.snap();const di=S.dmax;const out=[];
       for(let i=0;i<N;i++){SIM.restore(snap);S.diff=di;let hs=0,ht=0;window.__TICK=dt=>{const G=D.G;if(G.on&&G.phase==='play'){hs+=G.holds.length*dt;ht+=dt}};
         const x=SIM.runOne('normal');const G=D.G;out.push({sc:x.sc,L:G.resL,m:G.resN,b:G.bursts,j:G.jps,c:G.crits,x:G.stX,cm:G.stC,f:G.fevTop,inf:D.inflMul(),pops:G.pops,h:hs/Math.max(1,ht),ck:G.critStk})}
       window.__TICK=null;return out}""",[s,N,A,R,LV])
    sc=[x['sc'] for x in res];avg=lambda k:sum(x[k] for x in res)/len(res)
    gm=math.exp(sum(math.log(max(1,v)) for v in sc)/len(sc))
    print(json.dumps({'a':A,'r':R,'lv':LV,'med':statistics.median(sc),'gm':gm,'p20':sorted(sc)[len(sc)//5],'p80':sorted(sc)[len(sc)*4//5],'L':avg('L'),'m':avg('m'),'bursts':avg('b'),'jps':avg('j'),'crits':avg('c'),'stX':avg('x'),'stC':avg('cm'),'fev':avg('f'),'inf':avg('inf'),'pops':avg('pops'),'holds':avg('h'),'ck':avg('ck'),'err':errs[:2]}),flush=True)
    b.close()
