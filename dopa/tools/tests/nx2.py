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
    pg.evaluate("__D.S.rank=4;__D.S.coins=5000;__D.calcMeta();__D.UI.render()");pg.wait_for_timeout(300)
    closeModals(pg)
    pg.click('.play',force=True);pg.wait_for_timeout(700)
    if pg.evaluate("document.getElementById('bls').classList.contains('on')"):
        pg.wait_for_timeout(500);pg.locator('#blsl .pk').nth(1).click(force=True)
    pg.wait_for_timeout(2300)
    t0=time.time()
    while time.time()-t0<14:
        if pg.evaluate("document.getElementById('perk').classList.contains('on')"):
            pg.wait_for_timeout(950);pg.locator('.pk').first.click(force=True);continue
        o=pg.evaluate("(()=>{const L=__D.orbs.filter(q=>q.ty!=='s');if(!L.length)return null;const o=L[Math.floor(Math.random()*L.length)];return [o.x,o.y]})()")
        if o: pg.mouse.click(o[0],o[1])
        pg.wait_for_timeout(100)
    pg.evaluate("__D.G.time=0.3")
    for i in range(80):
        if pg.evaluate("document.getElementById('res').classList.contains('on')"):break
        if pg.evaluate("document.getElementById('perk').classList.contains('on')"):
            pg.wait_for_timeout(950);pg.locator('.pk').first.click(force=True)
        pg.wait_for_timeout(150)
    pg.wait_for_timeout(3600);shot(pg,'w_res_chest')
    c0=pg.evaluate("__D.S.coins")
    pg.locator('.rch').nth(1).click(force=True);pg.wait_for_timeout(900)
    closeModals(pg)
    pg.evaluate("document.getElementById('resp').scrollTop=9999");pg.wait_for_timeout(200);shot(pg,'w_res_open')
    print('coins before/after chest',c0,pg.evaluate("__D.S.coins"))
    btn=pg.locator('#resp .rbox .btn.c')
    print('du button',btn.count())
    if btn.count():
        btn.first.click(force=True);pg.wait_for_timeout(500);shot(pg,'w_du0')
        for r in range(6):
            if pg.evaluate("document.querySelector('#mdlp .gbtns .btn')?.disabled??true"):break
            card=pg.evaluate("document.querySelector('#mdlp .hlc').textContent")
            v={'A':1,'J':11,'Q':12,'K':13}.get(card[:-1],None) or int(card[:-1])
            up= v<=7
            pg.locator('#mdlp .gbtns .btn').nth(0 if up else 1).click(force=True);pg.wait_for_timeout(1000)
            shot(pg,f'w_du{r+1}')
        print('du msg',pg.evaluate("document.querySelector('#mdlp .meta').textContent"),'coins',pg.evaluate("__D.S.coins"),'duMax',pg.evaluate("__D.S.stats.duMax"))
        pg.locator('#mdlp .btn.s').click(force=True);pg.wait_for_timeout(400)
        print('du button disabled after',pg.evaluate("document.querySelector('#resp .rbox .btn.c').disabled"))
    closeModals(pg)
    # home
    pg.locator('#resp .btn.s').last.click(force=True);pg.wait_for_timeout(700);closeModals(pg);shot(pg,'w_home')
    print('goal',pg.evaluate("document.querySelector('.goal')?.textContent"))
    print('bonus mode',pg.evaluate("__D.bonusMode()"),'nextPerk',pg.evaluate("__D.S.nextPerk"))
    # talents
    pg.evaluate("__D.S.rank=9;__D.S.tal={};__D.calcMeta();__D.UI.render()");pg.wait_for_timeout(200)
    pg.evaluate("__D.talentModal(__D.talPending())");pg.wait_for_timeout(500);shot(pg,'w_tal')
    pg.locator('#mdlp .tal').nth(1).click(force=True);pg.wait_for_timeout(900);shot(pg,'w_tal2')
    closeModals(pg)
    print('tal',pg.evaluate("JSON.stringify(__D.S.tal)"))
    pg.evaluate("__D.UI.tab='more';__D.UI.sub='talent';__D.UI.render()");pg.wait_for_timeout(500);shot(pg,'w_talview')
    pg.evaluate("__D.UI.sub=null;__D.UI.tab='home';__D.UI.render()");pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('view').scrollTop=9999");pg.wait_for_timeout(300);shot(pg,'w_modes')
    print('\n'.join(errs[:20]) or 'no errors')
    b.close()
