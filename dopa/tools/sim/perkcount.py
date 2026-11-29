from playwright.sync_api import sync_playwright
import sys,json,statistics
SN=sys.argv[1].split(',');N=int(sys.argv[2]) if len(sys.argv)>2 else 10
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js');pg.add_script_tag(path='__SIM__/meta.js')
    pg.evaluate("__D.S.opt.hxl=0")
    for sn in SN:
        s=open(sn).read()
        r=pg.evaluate("""([s,N])=>{const D=__D,S=D.S;const o=JSON.parse(s);for(const k in S)delete S[k];Object.assign(S,o);D.calcMeta();
          const snap=SIM.snap();const di=S.dmax;const out=[];
          for(let i=0;i<N;i++){SIM.restore(snap);S.diff=di;const r=SIM.runOne('normal');const tags=Object.assign({},D.G.tags);let n=0;for(const k in D.G.perks)n+=D.G.perks[k];out.push({lv:D.G.lv,n,tags,pops:D.G.pops,boss:D.G.bossK,sc:r.sc})}
          SIM.restore(snap);return {di,rank:S.rank,out}}""",[s,N])
        o=r['out'];avg=lambda k:sum(x[k] for x in o)/len(o)
        tg={}
        for x in o:
            for k,v in x['tags'].items(): tg[k]=tg.get(k,0)+v/len(o)
        print(sn.split('/')[-1],'rank',r['rank'],'lv %.1f perks %.1f pops %.0f boss %.1f'%(avg('lv'),avg('n'),avg('pops'),avg('boss')),{k:round(v,1) for k,v in sorted(tg.items(),key=lambda kv:-kv[1])})
    b.close()
