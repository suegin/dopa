from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    for vp in [(390,780),(360,640),(390,844)]:
        pg=b.new_page(viewport={'width':vp[0],'height':vp[1]})
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
        for i in range(5):
            if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(300)
        pg.evaluate("__D.S.coins=99999;__D.UI.render()");pg.wait_for_timeout(3000)
        bad=pg.evaluate("""(()=>{const els=[...document.querySelectorAll('#view .goal,#view .hhint,#view .hq,#view .modes')].map(e=>e.getBoundingClientRect());let bad=0;for(const o of __D.HO)for(const e of els){if(o.x+o.r>e.left&&o.x-o.r<e.right&&o.y+o.r*.6>e.top&&o.y-o.r*.6<e.bottom){bad++;break}}return [__D.HO.length,bad]})()""")
        hits=0;tries=0
        for i in range(25):
            o=pg.evaluate("(()=>{const o=__D.HO[0];return o?[o.x,o.y]:null})()")
            if o:
                tries+=1;c0=pg.evaluate("__D.S.coins");pg.mouse.click(o[0],o[1]);pg.wait_for_timeout(60)
                if pg.evaluate("__D.S.coins")>c0:hits+=1
            pg.wait_for_timeout(120)
        print(vp,'orbs/overlapping',bad,'tap hits',hits,'/',tries,'still home',pg.evaluate("__D.UI.homeVisible()"),errs or '')
        pg.screenshot(path=f'__SHOTS__/ho_{vp[0]}x{vp[1]}.png');pg.close()
    b.close()
