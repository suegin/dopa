from playwright.sync_api import sync_playwright
def closeModals(pg,n=8):
    for i in range(n):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            pg.locator('#mdlp .btn, #mdlp .tal').first.click(force=True);pg.wait_for_timeout(350)
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(900);closeModals(pg)
    pg.evaluate("__D.S.rank=3;__D.calcMeta();__D.UI.render()");pg.wait_for_timeout(300);closeModals(pg)
    pg.click('.play',force=True);pg.wait_for_timeout(700)
    if pg.evaluate("document.getElementById('bls').classList.contains('on')"):
        pg.wait_for_timeout(500);pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(2500)
    pg.evaluate("__D.G.score=2.5e8;__D.G.time=0.2")
    for i in range(60):
        if pg.evaluate("document.getElementById('res').classList.contains('on')"):break
        if pg.evaluate("document.getElementById('perk').classList.contains('on')"):
            pg.wait_for_timeout(950);pg.locator('.pk').first.click(force=True)
        pg.wait_for_timeout(150)
    pg.wait_for_timeout(3600)
    pg.locator('.rch').first.click(force=True);pg.wait_for_timeout(1200)
    titles=[]
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):
            t=pg.evaluate("document.querySelector('#mdlp .st')?.textContent");titles.append(t)
            if t and '難易度' in t: pg.screenshot(path='__SHOTS__/df_unlock.png');pg.locator('#mdlp .btn.p').click(force=True)
            else: pg.locator('#mdlp .btn, #mdlp .tal').first.click(force=True)
            pg.wait_for_timeout(400)
    print(titles,'diff',pg.evaluate("__D.S.diff"),'dmax',pg.evaluate("__D.S.dmax"),'grD',pg.evaluate("JSON.stringify(__D.S.grD)"))
    print(errs or 'no errors')
    b.close()
