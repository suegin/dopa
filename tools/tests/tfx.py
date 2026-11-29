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
    pg.evaluate("__D.S.rank=12;__D.calcMeta()")
    pg.click('.play',force=True);pg.wait_for_timeout(700)
    if pg.locator('#blsl .pk').count(): pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(2400)
    for i in range(25): pg.mouse.click(60+(i*37)%280,330+(i*53)%330);pg.wait_for_timeout(40)
    pg.evaluate("__D.feverStart()");pg.wait_for_timeout(250);pg.screenshot(path='__SHOTS__/x1_fever.png')
    pg.wait_for_timeout(1500);pg.evaluate("__D.jpStart()");pg.wait_for_timeout(350);pg.screenshot(path='__SHOTS__/x2_jp.png')
    pg.wait_for_timeout(6000)
    pg.evaluate("__D.G.score=4.2e7;__D.G.time=0.05");pg.wait_for_timeout(9000);pg.screenshot(path='__SHOTS__/x3_res_count.png')
    pg.wait_for_timeout(1200);pg.screenshot(path='__SHOTS__/x4_res_roll.png')
    pg.wait_for_timeout(900);pg.screenshot(path='__SHOTS__/x5_res_stamp.png')
    pg.wait_for_timeout(2500);pg.screenshot(path='__SHOTS__/x6_res_done.png')
    print(errs or 'no errors')
    b.close()
