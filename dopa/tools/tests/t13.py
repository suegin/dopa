from playwright.sync_api import sync_playwright
import time
def closeModals(pg,n=8):
    for i in range(n):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            pg.locator('#mdlp .btn, #mdlp .tal').last.click(force=True);pg.wait_for_timeout(350)
def shot(pg,n): pg.screenshot(path=f'__SHOTS__/{n}.png')
IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__,args=['--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':390,'height':780},user_agent=IOS,has_touch=True)
    pg=ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)));pg.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(1000);closeModals(pg)
    print('saved keys',pg.evaluate("Object.keys(localStorage)"))
    # run with symbols
    pg.click('.play',force=True);pg.wait_for_timeout(700)
    if pg.evaluate("document.getElementById('bless')&&document.getElementById('bless').classList.contains('on')"): pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(2600)
    pg.evaluate("(()=>{for(let c=0;c<5;c++){const o=__D.spawnOrb('n');o.c=c;o.x=60+c*65;o.y=420;o.vx=o.vy=0;o.life=99}})()");pg.wait_for_timeout(250)
    o=pg.evaluate("(()=>{const L=__D.orbs.filter(q=>q.ty==='n'&&q.c===4);return L.slice(0,3).map(q=>[q.x,q.y])})()")
    for xy in o: pg.mouse.click(xy[0],xy[1]);pg.wait_for_timeout(60)
    pg.wait_for_timeout(200)
    shot(pg,'cb_run')
    # end the run quickly
    pg.evaluate("__D.G.time=0.05");pg.wait_for_timeout(12000)
    shot(pg,'cb_res')
    html=pg.evaluate("document.getElementById('res').innerText")
    print('double-up gone:', 'ダブルアップ' not in html)
    # pick chest if present
    if pg.locator('.rch').count(): pg.locator('.rch').first.click(force=True);pg.wait_for_timeout(500)
    print('double-up gone after chest:', 'ダブルアップ' not in pg.evaluate("document.getElementById('res').innerText"))
    # go home -> care modal (a2hs first since iOS UA & games>=3)
    pg.evaluate("__D.S.stats.games=6;__D.S.created=Date.now()-5*864e5;__D.S.bkAsk=0;__D.S.tut.a2hs=0")
    closeModals(pg)
    pg.locator('#res .btn.s').last.click(force=True);pg.wait_for_timeout(1500)
    shot(pg,'cb_care1');print('modal1:',pg.evaluate("document.getElementById('mdl').classList.contains('on')&&document.getElementById('mdlp').innerText.slice(0,40)"))
    closeModals(pg)
    pg.evaluate("__D.careModal()");pg.wait_for_timeout(600);shot(pg,'cb_care2')
    print('modal2:',pg.evaluate("document.getElementById('mdl').classList.contains('on')&&document.getElementById('mdlp').innerText.slice(0,60)"))
    closeModals(pg)
    # settings toggle
    pg.evaluate("__D.UI.sub='settings';__D.UI.tab='more';__D.UI.render(true)");pg.wait_for_timeout(400);shot(pg,'cb_settings')
    pg.evaluate("__D.UI.sub='data';__D.UI.render(true)");pg.wait_for_timeout(400);shot(pg,'cb_data')
    pg.evaluate("__D.S.opt.cb=0");pg.click('.play',force=True) if pg.locator('.play').count() else None
    print('\n'.join(errs[:20]) or 'no errors')
    b.close()
