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
    pg.evaluate("(()=>{const S=__D.S;S.rank=20;S.cards.c32=3;S.cards.c08=1;S.cards.c29=4;S.eq='c32';S.tut={play:1,color:1,fev:1,gold:1,burst:1,bless:1,boss:1,chest:1};__D.calcMeta()})()")
    pg.evaluate("__D.runStart('normal')");pg.wait_for_timeout(500)
    if pg.evaluate("document.getElementById('bls').classList.contains('on')"):pg.locator('#blsl .pk').first.click(force=True)
    pg.wait_for_timeout(2400)
    # take fever perks to reach resonance
    pg.evaluate("(()=>{const D=__D;for(const id of ['fever','fmul','fevP','fgain','superF','fevInf'])D.gainPerk(D.PERK_BY[id])})()")
    pg.wait_for_timeout(1200)
    pg.evaluate("(()=>{const D=__D,G=D.G;for(let i=0;i<6;i++){G.fev.g=1e6;D.feverStart&&0}})()")
    # push the fever level up a few times
    pg.evaluate("(()=>{const D=__D,G=D.G;if(!G.fev.on)D.feverStart();for(let i=0;i<5;i++){G.fev.g=D.fevNeed();}})()")
    for i in range(30): pg.mouse.click(60+(i*67)%280,300+(i*41)%300);pg.wait_for_timeout(40)
    pg.wait_for_timeout(300);pg.screenshot(path='__SHOTS__/f1_hud.png')
    pg.evaluate("__D.G.pend.push('lv')");pg.wait_for_timeout(1400);pg.screenshot(path='__SHOTS__/f2_perk.png')
    print('choices',pg.evaluate("__D.G.pc&&__D.G.pc.ch.map(p=>p.t+':'+p.id)"),'resN',pg.evaluate("__D.G.resN"),'resL',pg.evaluate("__D.G.resL"),'fev',pg.evaluate("__D.G.fev.lv"))
    pg.locator('#pks .pk').first.click(force=True);pg.wait_for_timeout(1500)
    pg.evaluate("__D.runPause&&0");pg.click('#pz',force=True);pg.wait_for_timeout(500);pg.screenshot(path='__SHOTS__/f3_pause.png')
    pg.locator('#pzp .btn').first.click(force=True);pg.wait_for_timeout(2500)
    pg.evaluate("__D.G.time=0.1");pg.wait_for_timeout(9000);closeModals(pg)
    pg.wait_for_timeout(3000);pg.screenshot(path='__SHOTS__/f4_result.png')
    print(errs or 'no errors')
    b.close()
