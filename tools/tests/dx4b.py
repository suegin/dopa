from playwright.sync_api import sync_playwright
import time,random,sys
RANK=int(sys.argv[1]) if len(sys.argv)>1 else 1
def closeModals(pg):
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            pg.locator('#mdlp .btn, #mdlp .tal').first.click(force=True);pg.wait_for_timeout(350)
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__,args=['--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':390,'height':780},device_scale_factor=1)
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(900);closeModals(pg)
    if RANK>1: pg.evaluate(f"__D.S.rank={RANK};__D.calcMeta()")
    pg.click('.play',force=True);pg.wait_for_timeout(2200)
    t0=time.time();i=0;last=0
    while time.time()-t0<200:
        i+=1
        st=pg.evaluate("[__D.G.on,__D.G.phase,document.getElementById('perk').classList.contains('on'),document.getElementById('res').classList.contains('on')]")
        if st[3]: break
        if st[1]=='bless':
            pg.wait_for_timeout(600);pg.locator('#blsl .pk').nth(random.randint(0,2)).click(force=True);pg.wait_for_timeout(150);continue
        if st[2]:
            pg.wait_for_timeout(1000);pg.locator('.pk').nth(random.randint(0,2)).click(force=True);pg.wait_for_timeout(150);continue
        o=pg.evaluate("(()=>{const G=__D.G;if(G.boss&&G.boss.st==='fight')return [G.boss.x,G.boss.y];const L=__D.orbs.filter(q=>q.ty!=='s');if(!L.length)return null;const o=L[Math.floor(Math.random()*L.length)];return [o.x,o.y]})()")
        if o:
            if random.random()<.92: pg.mouse.click(o[0],o[1])
            else: pg.mouse.click(random.randint(20,370),random.randint(300,600))
        if time.time()-last>10:
            last=time.time();print(round(time.time()-t0),pg.evaluate("JSON.stringify({ph:__D.G.phase,t:+__D.G.time.toFixed(1),ext:__D.G.ext,fev:__D.G.fev.lv,lv:__D.G.lv,cmb:__D.G.combo,sc:__D.G.score|0,coins:__D.G.coins|0,jps:__D.G.jps,boss:__D.G.bossK,bu:__D.G.bursts,ch:__D.G.chests,syn:__D.G.syns.length,bless:__D.G.bless&&__D.G.bless.id})"))
        pg.wait_for_timeout(110)
    print('total time',round(time.time()-t0))
    pg.wait_for_timeout(4000)
    pg.screenshot(path=f'__SHOTS__/g_result_r{RANK}.png')
    print(pg.evaluate("JSON.stringify({coins:__D.S.coins|0,rank:__D.S.rank,xp:__D.S.xp,games:__D.S.stats.games,maxCombo:__D.S.stats.maxCombo,jp:__D.S.stats.jp,best:__D.S.best,gems:__D.S.gems})"))
    print('\n'.join(errs[:20]) or 'no errors')
    b.close()
