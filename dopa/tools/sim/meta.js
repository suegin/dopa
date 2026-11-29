window.META_SIM=(()=>{
const D=__D;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const PT_ORDER=['p_boost','p_score','p_idle','p_xp','p_gem','p_choice','p_fever','p_legend','p_hold','p_kakuhen','p_auto','p_off','p_pity','p_keep','p_boss','p_reroll','p_start'];
const UP_SKIP={u_tap:1};
let sincePres=0;
function resChest(r){
  const gi=Math.max(0,['C','B','A','S','SS','SSS'].indexOf(r.gr));
  const it=pick([['coin',3],['gem',2],['xp',2],['ticket',1.2]].flatMap(([k,w])=>Array(Math.round(w*5)).fill(k)));
  const S=D.S;
  if(it==='coin')D.earn(Math.max(50,Math.floor(r.total*rnd(.25,.9))));
  else if(it==='gem')S.gems+=[5,8,12,20,30,50][gi]*(Math.random()<.15?3:1);
  else if(it==='xp')D.addXP(Math.max(20,Math.floor(r.xp*rnd(.4,1))));
  else S.nextPerk=(S.nextPerk||0)+1;
}
function spend(){
  const S=D.S;let t;
  while((t=D.talPending())>=0)D.setTal(t,Math.random()<.5?'a':'b');
  while(S.gems>=1000)D.gachaPull(10);
  {const b=D.eqBest();if(b&&S.eq!==b.id)D.equip(b.id);let e;while((e=D.eqItem())&&D.eqCanUp(e))D.eqUp(e.id);
   /* equipped item maxed: grow the best UR instead (a player saving up to switch) */
   const urs=D.CARDS.filter(c=>c.r==='UR'&&(S.cards[c.id]||0)>0&&S.cards[c.id]<10).sort((a,b)=>S.cards[b.id]-S.cards[a.id]);
   if(urs.length)while(D.eqCanUp(urs[0]))D.eqUp(urs[0].id);
   const b2=D.eqBest();if(b2&&S.eq!==b2.id)D.equip(b2.id)}
  for(let k=0;k<200;k++){const S2=D.S;let best=null,bc=1e300;for(const id of PT_ORDER){const p=D.PTREE.find(q=>q.id===id);if(!p)continue;const l=S2.pt[id]||0;if(p.max&&l>=p.max)continue;const c=p.c(l);if(c<bc){bc=c;best=id}}if(!best||!D.buyPT(best))break}
  for(let k=0;k<400;k++){
    let bg=null,bv=1e300;for(let i=0;i<D.GENS.length;i++){const g=D.GENS[i];if(i>0&&!(S.gen[D.GENS[i-1].id]>0)&&!(S.gen[g.id]>0))continue;if(!D.genOpen(i))continue;const c=D.genCostN(g,1);const v=c/(D.genUnit(g)+1e-12);if(v<bv){bv=v;bg=g}}
    let bu=null,bc=1e300;for(const u of D.UPS){if(UP_SKIP[u.id]||D.upMaxed(u))continue;if(u.ru&&S.rank<({bomb:2,boss:3,factory:2}[u.ru]||1))continue;const c=D.upCost(u,S.up[u.id]||0);if(c<bc){bc=c;bu=u}}
    const gc=bg?D.genCostN(bg,1):1e300;
    if(bg&&S.rank>=2&&gc<=S.coins&&gc<bc*1.5){D.buyGen(bg.id,1);continue}
    if(bu&&bc<=S.coins){D.buyUp(bu.id,1);continue}
    break;
  }
  sincePres++;
  const g=D.presGain();if(g>0&&g>=Math.max(3,S.cryT*.6)&&sincePres>=20){D.doPrestige();sincePres=0;spend()}
}
function claimMis(){const S=D.S;if(!S.daily)return;for(let i=0;i<S.daily.ms.length;i++)D.claimMission(i);D.claimAllBonus()}
function day(d,runs,log,probe){
  const S=D.S;S.gems+=D.LOGIN_R[d%7];S.daily=null;D.ensureDaily();
  const cap=D.offlineCap();D.earn(D.RATE*Math.min(cap,10*3600));
  const sc=[],jp=[],inc=[];const gr={};let half=Math.floor(runs/2);
  for(let i=0;i<runs;i++){
    if(i===half)D.earn(D.RATE*Math.min(cap,8*3600));
    S.diff=(window.__FIXD!=null?window.__FIXD:S.dmax);SIM.P.acc=.88-.02*S.diff;
    const r=SIM.runOne('normal');D.earn(D.RATE*(D.G.t+25));
    sc.push(r.sc);jp.push(r.jps);inc.push(r.total);gr[r.di+':'+r.gr]=(gr[r.di+':'+r.gr]||0)+1;
    resChest(r);claimMis();spend();
  }
  sc.sort((a,b)=>a-b);
  inc.sort((a,b)=>a-b);const row={jpAvg:+(jp.reduce((a,b)=>a+b,0)/jp.length).toFixed(1),inc:inc[inc.length>>1],coinP:+D.META.coinP.toFixed(1),xpNeed:D.xpNeed(S.rank),day:d+1,rank:S.rank,dmax:S.dmax+1,scoreP:+D.META.scoreP.toFixed(1),med:sc[sc.length>>1],p80:sc[Math.floor(sc.length*.8)],gr,coins:S.coins,rate:Math.round(D.RATE),gems:S.gems,cards:Object.keys(S.cards).length,eq:S.eq?(D.CARD_BY[S.eq].r+':'+D.CARD_BY[S.eq].a+':Lv'+S.cards[S.eq]):'-',ess:S.ess|0,pulls:S.stats.pulls,pres:S.prestiges,cryT:S.cryT,ups:Object.values(S.up).reduce((a,b)=>a+b,0)};
  if(probe){const s=SIM.snap();row.pr=[];for(const dd of [0,4]){const P=[];for(let k=0;k<probe;k++){SIM.restore(s);S.diff=dd;S.dmax=4;SIM.P.acc=.88-.02*dd;const r=SIM.runOne('normal');P.push(r.sc)}P.sort((a,b)=>a-b);row.pr.push([P[P.length>>1],P[Math.floor(P.length*.8)]])}SIM.restore(s)}
  log.push(row);return row;
}
function runs(n){const S=D.S;const out=[];for(let i=0;i<n;i++){S.diff=(window.__FIXD!=null?window.__FIXD:S.dmax);const r=SIM.runOne('normal');D.earn(D.RATE*(D.G.t+25));out.push(r.sc);resChest(r);claimMis();spend()}return out}
return {day,spend,runs};
})();
