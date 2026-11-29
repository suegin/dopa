/* ===================== main ===================== */
let lastF=performance.now(),uiT=0,saveT=0,hiddenAt=0,abT=0;
function loop(now){
  let dt=(now-lastF)/1000;lastF=now;if(!(dt>=0))dt=0;if(dt>1)dt=1;
  perfTrack(dt);const d=Math.min(dt,.05);
  tickIdle(dt);
  if(G.on)runUpdate(d);else homeUpdate(d);
  if(!(G.on&&G.paused))fxUpdate(d);
  draw();
  if(G.on)UI.hud();
  uiT+=dt;if(uiT>.2&&!G.on){uiT=0;UI.tick()}
  abT+=dt;if(abT>1&&!G.on){abT=0;if(autoBuy())UI.tick()}
  saveT+=dt;if(saveT>5){saveT=0;saveNow()}
  requestAnimationFrame(loop);
}
function returnFromAway(){
  const away=(Date.now()-(S.lastSeen||Date.now()))/1000;S.lastSeen=Date.now();
  if(away<=0||RATE<=0)return;
  const sec=Math.min(away,offlineCap());
  if(away>60&&!G.on)offlineModal(RATE*sec,sec);else earn(RATE*sec);
}
/* app version: boot loader (index.html) sets window.__DPBOOT={v,url}; the game checks for a newer game.html */
function liveUpdate(){
  const B=window.__DPBOOT;if(!B)return;try{localStorage.removeItem('dpTry')}catch(e){}
  if(!B.url)return;const base=B.url.replace(/\/?$/,'/');
  setTimeout(async()=>{try{
    const r=await fetch(base+'version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();
    if(!(j.version>GAME_VER))return;
    let cur=null;try{cur=JSON.parse(localStorage.getItem('dpUpd')||'null')}catch(e){}
    if(!(cur&&cur.v>=j.version)){
      const h=await fetch(base+(j.file||'game.html')+'?v='+j.version,{cache:'no-store'});if(!h.ok)return;
      const html=await h.text();if(html.indexOf('</html>')<0||html.indexOf('GAME_VER')<0)return;
      localStorage.setItem('dpUpd',JSON.stringify({v:j.version,html}));
    }
    const show=()=>modal((p,close)=>{SFX.syn();p.append(h('div',{class:'st'},'アップデート!!'),h('p',{class:'meta'},'新しいバージョン（v'+j.version+'）をダウンロードしました'),j.note?h('p',{class:'note',style:'text-align:center'},j.note):'',
      h('button',{class:'btn p',onclick:()=>{saveNow();location.reload()}},'今すぐ更新する'),h('button',{class:'btn s',onclick:close},'次の起動で更新'))});
    if(G.on)toast('新しいバージョンをダウンロードしました。次の起動で更新されます','#9cf');else show();
  }catch(e){}},2500);
}
function init(){
  loadSave();calcMeta();ensureDaily();
  qSet(S.opt.q==='low'?0:2);resize();
  UI.init();UI.showMenu('home');
  if(FIRST)welcomeModal(FIRST);else returnFromAway();
  if(UPD4)update4Modal(UPD4);
  const lg=checkLogin();if(lg)loginModal(lg);
  checkAch();checkTalents();saveNow(true);persistReq();liveUpdate();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{SPR.clear();measure();fitHome();homeArea()});
  requestAnimationFrame(t=>{lastF=t;requestAnimationFrame(loop)});
}
auSession();
cv.addEventListener('pointerdown',e=>{auInit();if(G.on)runTap(e.clientX,e.clientY);else homeTap(e.clientX,e.clientY)});
for(const ev of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(ev,e=>{auInit();if(e.type!=='pointerdown')auCheck()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(G.on)runPause();saveNow(true);auSuspend();try{AU.tag&&AU.tag.pause()}catch(e){}}
  else{if(!(G.on&&G.paused))auResume();returnFromAway();const lg=checkLogin();if(lg&&!G.on)loginModal(lg)}
});
addEventListener('blur',()=>{if(G.on)runPause()});
addEventListener('pagehide',()=>saveNow(true));
document.getElementById('view').addEventListener('scroll',()=>homeArea(),{passive:true});
let rzT=0;addEventListener('resize',()=>{resize();clearTimeout(rzT);rzT=setTimeout(()=>{if(!G.on&&!mOpen)UI.render(true);fitHome();homeArea();measure()},200)});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(!G.on)return;if(G.paused&&!G.resuming)runResume();else runPause()}});
bootSave().then(init);
