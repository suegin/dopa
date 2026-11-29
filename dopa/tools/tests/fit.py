from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(**__CHROME__)
    for vp in [(390,844),(390,780),(375,667),(360,640),(360,560),(390,520)]:
        pg=b.new_page(viewport={'width':vp[0],'height':vp[1]});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('file://__DIST__/debug.html');pg.wait_for_timeout(800)
        for i in range(5):
            if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):pg.locator('#mdlp .btn').first.click(force=True);pg.wait_for_timeout(300)
        pg.evaluate("__D.S.coins=99999;__D.S.rank=12;__D.S.dmax=2;__D.UI.render()");pg.wait_for_timeout(500)
        for i in range(5):
            if pg.evaluate("document.getElementById('mdl').classList.contains('on')"):pg.locator('#mdlp .btn, #mdlp .tal').first.click(force=True);pg.wait_for_timeout(300)
        pg.wait_for_timeout(300)
        r=pg.evaluate("(()=>{const v=document.getElementById('view'),p=document.querySelector('.play').getBoundingClientRect(),n=document.getElementById('nav').getBoundingClientRect();return {cls:v.className,over:v.scrollHeight-v.clientHeight,playBottom:Math.round(p.bottom),navTop:Math.round(n.top)}})()")
        # click play center to verify it starts
        pb=pg.evaluate("(()=>{const p=document.querySelector('.play').getBoundingClientRect();return [p.left+p.width/2,p.top+p.height/2]})()")
        pg.screenshot(path=f'__SHOTS__/fit_{vp[0]}x{vp[1]}.png')
        print(vp,r,errs or '')
        pg.close()
    b.close()
