from playwright.sync_api import sync_playwright
def closeModals(pg,n=8):
    for i in range(n):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            pg.locator('#mdlp .btn').last.click(force=True);pg.wait_for_timeout(300)
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(1000);closeModals(pg)
    pg.evaluate("__D.UI.tab='gacha';__D.UI.render()");pg.wait_for_timeout(300)
    pg.click('.gbtns .btn.p',force=True);pg.wait_for_timeout(700);pg.click('#gskip',force=True);pg.wait_for_timeout(600)
    pg.screenshot(path='__SHOTS__/e1_after10.png')
    pg.click('#gok',force=True);pg.wait_for_timeout(500)
    print('eq',pg.evaluate("__D.S.eq"),'ess',pg.evaluate("__D.S.ess"),'owned',pg.evaluate("Object.keys(__D.S.cards).length"))
    pg.screenshot(path='__SHOTS__/e2_gacha.png')
    pg.evaluate("__D.UI.sub='equip';__D.UI.render()");pg.wait_for_timeout(400);pg.screenshot(path='__SHOTS__/e3_equip.png')
    pg.evaluate("document.querySelector('#view').scrollTop=600");pg.wait_for_timeout(200);pg.screenshot(path='__SHOTS__/e3b_equip.png')
    pg.locator('.eqnow .card').first.click(force=True);pg.wait_for_timeout(400);pg.screenshot(path='__SHOTS__/e4_item.png')
    closeModals(pg)
    pg.evaluate("__D.UI.tab='home';__D.UI.sub=null;__D.UI.render()");pg.wait_for_timeout(400);pg.screenshot(path='__SHOTS__/e5_home.png')
    # a run: force a level-up choice
    pg.evaluate("__D.runStart('normal')");pg.wait_for_timeout(600)
    closeModals(pg)
    if pg.evaluate("document.getElementById('bls').classList.contains('on')"):pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(2600)
    pg.evaluate("__D.G.pend.push('lv')");pg.wait_for_timeout(1500);pg.screenshot(path='__SHOTS__/e6_perk.png')
    print('choices',pg.evaluate("__D.G.pc&&__D.G.pc.ch.map(p=>p.t+':'+p.id)"),'att',pg.evaluate("__D.G.eq&&__D.G.eq.a"))
    print(errs or 'no errors')
    b.close()
