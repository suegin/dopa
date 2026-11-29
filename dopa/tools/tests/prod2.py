from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    pg=b.new_page(viewport={'width':390,'height':780})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C '+m.text) if m.type=='error' else None)
    pg.goto('file://__DIST__/dopadopa-fever.html');pg.wait_for_timeout(1200)
    print('modal:',pg.evaluate("document.getElementById('mdl').classList.contains('on')&&document.getElementById('mdlp').innerText.slice(0,30)"))
    for i in range(6):
        if pg.evaluate("document.getElementById('mdl').classList.contains('on')"): pg.locator('#mdlp .btn').last.click(force=True);pg.wait_for_timeout(300)
    print('keys',pg.evaluate("Object.keys(localStorage)"),'gems',pg.evaluate("JSON.parse(localStorage.getItem('dopadopa2')).gems"))
    pg.click('.play',force=True);pg.wait_for_timeout(900)
    if pg.locator('#blsl .pk').count(): pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(3000)
    for i in range(40): pg.mouse.click(60+(i*37)%280,300+(i*53)%300);pg.wait_for_timeout(60)
    print('hud score',pg.evaluate("document.getElementById('sc').textContent"))
    print(errs or 'no errors')
    b.close()
