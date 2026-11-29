from playwright.sync_api import sync_playwright
import sys,json
SN=sys.argv[1];CID=sys.argv[2];LV=int(sys.argv[3]);N=int(sys.argv[4])
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(250)
    pg.add_script_tag(path='__SIM__/sim.js');pg.add_script_tag(path='__SIM__/meta.js')
    pg.evaluate("SIM.prof('average');__D.S.opt.hxl=0")
    s=open(SN).read()
    r=pg.evaluate("""([s,N,cid,L])=>{const D=__D,S=D.S;const o=JSON.parse(s);for(const k in S)delete S[k];Object.assign(S,o);
       if(cid!=='none'){S.cards[cid]=L;S.eq=cid}else S.eq=null;D.calcMeta();const snap=SIM.snap();const di=S.dmax;const out=[];
       for(let i=0;i<N;i++){SIM.restore(snap);S.diff=di;
         let mx={sm:0,cm:0,fm:0,crm:0,inf:0};window.__TICK=()=>{const G=D.G;if(!G.on)return;mx.sm=Math.max(mx.sm,D.scoreMul());mx.cm=Math.max(mx.cm,D.comboMul());mx.fm=Math.max(mx.fm,D.feverMul());mx.crm=Math.max(mx.crm,D.critMul());mx.inf=Math.max(mx.inf,D.inflMul())};
         const x=SIM.runOne('normal');const G=D.G;
         out.push({sc:x.sc,resL:G.resL,resN:G.resN,jps:G.jps,crits:G.crits,pops:G.pops,stX:G.stX,stB:G.stB,stC:G.stC,stJ:G.stJ,critStk:G.critStk,fevTop:G.fevTop,perks:Object.entries(G.perks).map(([k,v])=>k+(v>1?'×'+v:'')).join(','),mx})}
       window.__TICK=null;SIM.restore(snap);return out}""",[s,N,CID,LV])
    for x in r:
        m=x['mx'];print('%.3g'%x['sc'],'L',x['resL'],'m',x['resN'],'jp',x['jps'],'crit',x['crits'],'pops',x['pops'],'stX',x['stX'],'stB',x['stB'],'stC',x['stC'],'critStk',x['critStk'],'fev',x['fevTop'],'| max scoreMul %.3g combo %.3g fever %.3g crit %.3g infl %.3g'%(m['sm'],m['cm'],m['fm'],m['crm'],m['inf']))
        print('    ',x['perks'])
    print(errs[:3] or 'no errors')
    b.close()
