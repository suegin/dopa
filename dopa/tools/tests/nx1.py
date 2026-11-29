from playwright.sync_api import sync_playwright
import time,random
def closeModals(pg,n=8):
    for i in range(n):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            pg.locator('#mdlp .btn, #mdlp .tal').first.click(force=True);pg.wait_for_timeout(350)
def shot(pg,n): pg.screenshot(path=f'__SHOTS__/{n}.png')
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__,args=['--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(900);closeModals(pg)
    shot(pg,'v_home_r1')
    pg.evaluate("__D.S.rank=8;__D.calcMeta();__D.UI.render()");pg.wait_for_timeout(300)
    closeModals(pg); shot(pg,'v_home_r8')
    pg.click('.play',force=True);pg.wait_for_timeout(600);shot(pg,'v_bless')
    pg.locator('#blsl .pk').first.click(force=True);pg.wait_for_timeout(2300)
    # chain highlight
    pg.evaluate("(()=>{const o=__D.orbs.find(q=>q.ty==='n');if(o){__D.G.cc=o.c;__D.G.cn=3}})()");pg.wait_for_timeout(300);shot(pg,'v_chain')
    # force a burst by tapping 5 same colour orbs
    for k in range(5):
        o=pg.evaluate("(()=>{const c=__D.G.cn>0?__D.G.cc:0;const L=__D.orbs.filter(q=>q.ty==='n'&&q.c===c);if(!L.length){const o=__D.spawnOrb('n');o.c=c;return [o.x,o.y]}return [L[0].x,L[0].y]})()")
        pg.mouse.click(o[0],o[1]);pg.wait_for_timeout(90)
    pg.wait_for_timeout(200);shot(pg,'v_burst');print('bursts',pg.evaluate("__D.G.bursts"))
    # chests
    pg.evaluate("__D.spawnChests()");pg.wait_for_timeout(500);shot(pg,'v_chests')
    o=pg.evaluate("(()=>{const o=__D.orbs.find(q=>q.ty==='k'&&q.tier==='gold');return [o.x,o.y]})()");pg.mouse.click(o[0],o[1]);pg.wait_for_timeout(500);shot(pg,'v_chest_open')
    # angel/devil
    pg.evaluate("__D.spawnAngel()");pg.wait_for_timeout(500);shot(pg,'v_angel')
    o=pg.evaluate("(()=>{const o=__D.orbs.find(q=>q.ty==='d');return [o.x,o.y]})()");pg.mouse.click(o[0],o[1]);pg.wait_for_timeout(400)
    # greed
    pg.evaluate("__D.spawnGreed()");pg.wait_for_timeout(2300);shot(pg,'v_greed')
    o=pg.evaluate("(()=>{const o=__D.orbs.find(q=>q.ty==='y');return o?[o.x,o.y]:null})()")
    if o: pg.mouse.click(o[0],o[1])
    pg.wait_for_timeout(400)
    # perk with tags
    pg.evaluate("__D.G.pend.push('lv')");pg.wait_for_timeout(700);shot(pg,'v_perk')
    pg.wait_for_timeout(500)
    if pg.evaluate("document.getElementById('perk').classList.contains('on')"): pg.locator('.pk').first.click(force=True)
    # force synergy
    pg.evaluate("(()=>{const P=__D.PERKS.filter(p=>p.t==='slot'&&p.r!=='X'&&p.r!=='L').slice(0,3);for(const p of P)__D.gainPerk(p)})()");pg.wait_for_timeout(900);shot(pg,'v_syn')
    print('syns',pg.evaluate("__D.G.syns"))
    # SP reach + push
    pg.evaluate("__D.addHold(300,200,{res:'jp',col:4})")
    t0=time.time();pushed=False
    while time.time()-t0<6:
        if not pg.evaluate("document.getElementById('push').hidden"):
            shot(pg,'v_push');pg.click('#push',force=True);pushed=True;break
        if pg.evaluate("document.getElementById('perk').classList.contains('on')"):
            pg.wait_for_timeout(950);pg.locator('.pk').first.click(force=True)
        pg.wait_for_timeout(80)
    print('push shown',pushed)
    pg.wait_for_timeout(400)
    print('\n'.join(errs[:20]) or 'no errors')
    b.close()
