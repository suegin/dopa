from playwright.sync_api import sync_playwright
import sys,json
SN=sys.argv[1].split(',')
N=int(sys.argv[2]) if len(sys.argv)>2 else 12
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js');pg.add_script_tag(path='__SIM__/meta.js')
    pg.evaluate("__D.S.opt.hxl=0")
    for sn in SN:
        s=open(sn).read()
        r=pg.evaluate("""([s,N])=>{const D=__D,S=D.S;const o=JSON.parse(s);for(const k in S)delete S[k];Object.assign(S,o);D.calcMeta();
          const snap=SIM.snap(),out=[];const di=S.dmax;
          for(let i=0;i<N;i++){SIM.restore(snap);S.diff=di;let ft=[0,0,0,0],tt=0;window.__TICK=dt=>{const G=D.G;if(!G.on||G.phase!=='play')return;tt+=dt;ft[G.fev.on?G.fev.lv:0]+=dt};
            const r=SIM.runOne('normal');out.push({sc:r.sc,fev:D.G.fevers,sup:D.G.superF,ult:D.G.ultraF,ft,tt,jp:r.jps})}
          window.__TICK=null;SIM.restore(snap);return {di,rank:S.rank,out}}""",[s,N])
        o=r['out'];n=len(o)
        tt=sum(x['tt'] for x in o)
        fr=[sum(x['ft'][i] for x in o)/tt for i in range(4)]
        print(sn.split('/')[-1],'rk',r['rank'],'★',r['di']+1,'fevers %.1f super %.1f ultra %.1f'%(sum(x['fev'] for x in o)/n,sum(x['sup'] for x in o)/n,sum(x['ult'] for x in o)/n),'time: off %.0f%% F %.0f%% S %.0f%% U %.0f%%'%tuple(v*100 for v in fr),'avg play %.0fs'%(tt/n),'jp %.1f'%(sum(x['jp'] for x in o)/n),flush=True)
    print(errs[:3] or 'no errors')
    b.close()
