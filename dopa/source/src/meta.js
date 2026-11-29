/* ===================== meta progression ===================== */
let META={},RATE=0;
const PK=['score','coin','xp','idle','tap'];
function ms(k){return META[k]||0}
function unl(k){return S.rank>=(UNL[k]||1)}
function cardCnt(id){return S.cards[id]||0}
function cardLv(id){return Math.min(10,cardCnt(id))}
function attrCount(a){let n=0;for(const c of CARDS)if(c.a===a&&cardCnt(c.id)>0)n++;return n}
function attrDone(a){return attrCount(a)>=8}
function cardsOwned(){let n=0;for(const c of CARDS)if(cardCnt(c.id)>0)n++;return n}

function calcMeta(){
  const src=[],star={};
  const su={};for(const u of UPS){const l=S.up[u.id]||0;if(!l)continue;for(const k in u.k)su[k]=(su[k]||0)+u.k[k]*l;
    if(u.star){const m=msMul(upStars(l));for(const k in u.k)star[k]=(star[k]||1)*m}}src.push(su);
  {const e=eqItem();if(e){const b=eqBase(e,cardLv(e.id));src.push({score:b,coin:b,idle:b})}}
  const sp={};for(const p of PTREE){const l=S.pt[p.id]||0;if(l)for(const k in p.k)sp[k]=(sp[k]||0)+p.k[k]*l}src.push(sp);
  {const cb=cryPct(S.cryT)/100;src.push({score:cb,coin:cb,idle:cb})}
  const na=Object.keys(S.ach).length;src.push({score:.02*na,coin:.02*na});
  const st={};TALENTS.forEach((t,i)=>{const c=S.tal&&S.tal[i];if(c&&t[c])for(const k in t[c].k)st[k]=(st[k]||0)+t[c].k[k]});src.push(st);
  const M={},P={};for(const k of PK)P[k]=1;
  for(const o of src)for(const k in o){if(PK.indexOf(k)>=0)P[k]*=1+o[k];else M[k]=(M[k]||0)+o[k]}
  for(const k of PK)M[k+'P']=P[k]*(star[k]||1);
  META=M;recalcRate();
}
/* crystal bonus in % — steps along the round-number grid (10,20,30,40,50,60,80,100,200…) */
function cryPct(k){return k>0?gFloor(10*Math.sqrt(k)):0}
function cryNext(k){const p=cryPct(k),n=p?gv(gi(p)+1):10;return{p:n,need:Math.max(0,Math.ceil(Math.pow(n/10,2))-k)}}
/* ---------- upgrades ---------- */
function upLv(id){return S.up[id]||0}
function upCost(u,lv){return gv(gi(u.c)+lv*u.s)}
function upStars(lv){return Math.floor(lv/STAR_EVERY)}
function lbCount(){let n=0;for(const r of LB_RANKS)if(S.rank>=r)n++;return n}
function upMax(u){return u.max?u.max+(u.lb?u.lb*lbCount():0):0}
function upNextLB(u){if(!u.lb)return 0;for(const r of LB_RANKS)if(S.rank<r)return r;return 0}
function upMaxed(u){const m=upMax(u);return m&&upLv(u.id)>=m}
function upPlan(u,mode){
  const lv=upLv(u.id);let n=0,cost=0;
  const mx=upMax(u);
  if(mode==='max'){while(n<1000&&!(mx&&lv+n>=mx)){const c=upCost(u,lv+n);if(cost+c>S.coins)break;cost+=c;n++}
    if(n===0&&!(mx&&lv>=mx)){n=1;cost=upCost(u,lv)}return{n,cost}}
  while(n<mode&&!(mx&&lv+n>=mx)){cost+=upCost(u,lv+n);n++}
  return{n,cost};
}
function buyUp(id,mode){const u=UP_BY[id];if(upMaxed(u))return 0;const p=upPlan(u,mode);if(!p.n||p.cost>S.coins)return 0;S.coins-=p.cost;S.up[id]=upLv(id)+p.n;calcMeta();saveSoon();return p.n}
function upVal(u,lv){const k=Object.keys(u.k)[0];return u.f(+(u.k[k]*lv).toFixed(4))}
/* ★ upgrades: the multiplier from stars (×2, ×4, ×10, ×20 … every 10 levels) */
function upStarMul(lv){return msMul(upStars(lv))}
/* ---------- generators ---------- */
function genN(id){return S.gen[id]||0}
/* the n-th facility (0-based) costs a round price; prices step up every 2 purchases */
function genCost1(g,n){return gv(gi(g.c)+Math.floor(n/2))}
function genCostN(g,k){const n=genN(g.id);let s=0;for(let j=0;j<k;j++)s+=genCost1(g,n+j);return s}
function genPlan(g,mode){
  if(mode==='max'){const n=genN(g.id);let k=0,cost=0;while(k<4000){const c=genCost1(g,n+k);if(cost+c>S.coins)break;cost+=c;k++}if(!k){k=1;cost=genCost1(g,n)}return{n:k,cost}}
  return{n:mode,cost:genCostN(g,mode)};
}
function genMs(n){let m=0;for(const t of GEN_MS)if(n>=t)m++;return m}
function genNextMs(n){for(const t of GEN_MS)if(n<t)return t;return 0}
function genBase(g){return g.p*msMul(genMs(genN(g.id)))}
function genUnit(g){return genBase(g)*ms('idleP')}
function genRate(g){return genN(g.id)*genUnit(g)}
function recalcRate(){let s=0;for(const g of GENS)s+=genRate(g);RATE=s}
function genVisible(i){return i===0||genN(GENS[i-1].id)>0||genN(GENS[i].id)>0}
function genOpen(i){return S.rank>=(GENS[i].rk||1)}
function buyGen(id,mode){const g=GEN_BY[id];if(!genOpen(GENS.indexOf(g)))return 0;const p=genPlan(g,mode);if(p.cost>S.coins)return 0;S.coins-=p.cost;S.gen[id]=genN(id)+p.n;S.stats.gens+=p.n;recalcRate();misEvent('buy',p.n);saveSoon();return p.n}
function offlineCap(){return (4+ms('offline'))*3600}
/* ---------- auto-buy (prestige tree) ---------- */
function autoOn(){return ms('auto')>0}
function autoBuy(lim){
  if(!autoOn()||G.on)return 0;const A=S.auto||{};let n=0,gb=0;lim=lim||400;
  for(let it=0;it<lim;it++){
    let best=null,bc=Infinity,kind='';
    if(A.up!==0)for(const u of UPS){if((u.ru&&!unl(u.ru))||upMaxed(u))continue;const c=upCost(u,upLv(u.id));if(c<=S.coins&&c<bc){bc=c;best=u;kind='u'}}
    if(A.gen!==0&&unl('factory'))for(let i=0;i<GENS.length;i++){if(!genVisible(i)||!genOpen(i))continue;const g=GENS[i],c=genCost1(g,genN(g.id));if(c<=S.coins&&c<bc){bc=c;best=g;kind='g'}}
    if(!best)break;S.coins-=bc;n++;
    if(kind==='u'){S.up[best.id]=upLv(best.id)+1;calcMeta()}else{S.gen[best.id]=genN(best.id)+1;S.stats.gens++;gb++;recalcRate()}
  }
  if(gb)misEvent('buy',gb);if(n)saveSoon();return n;
}
/* ---------- coins ---------- */
function earn(n){if(!(n>0)||!isFinite(n))return;S.coins+=n;S.lifeCoins+=n;S.cycleCoins+=n}
function tickIdle(dt){if(RATE>0)earn(RATE*dt)}
function tapValue(){return Math.max(1,1+RATE*.05)*ms('tapP')}
/* ---------- rank / xp ---------- */
function xpNeed(r){return nice2(100*r*r)}
const RANKQ=[];
function unlocksAt(r){const a=[];for(const k in UNL)if(UNL[k]===r&&UNL_TEXT[k])a.push(UNL_TEXT[k]);for(const id of MODE_ORDER)if(MODES[id].rank===r)a.push('モード「'+MODES[id].n+'」');TALENTS.forEach((t,i)=>{if(i>0&&t.rank===r)a.push('タレント'+(i+1)+'段目の選択')});if(LB_RANKS.includes(r))a.push('強化の上限解放（会心倍率など）');GENS.forEach((g,i)=>{if(i>0&&g.rk===r)a.push('施設「'+g.n+'」')});return a}
const DIFFQ=[];
function checkDiff(){const m=diffMax(),c=S.dmax|0;if(m>c){for(let k=c+1;k<=m;k++)DIFFQ.push(k);S.dmax=m}}
function diffMax(){let k=0;while(k<DIFFS.length-1&&S.grD&&S.grD[k]!=null&&S.grD[k]<=2&&S.rank>=DIFFS[k+1].rank)k++;return k}
function rankGems(r){return r<5?100:r<10?200:r<20?300:r<30?400:600}
function addXP(n){S.xp+=Math.floor(n);while(S.xp>=xpNeed(S.rank)){S.xp-=xpNeed(S.rank);S.rank++;const gems=rankGems(S.rank),coins=gRound(Math.max(400*S.rank,RATE*120));S.gems+=gems;earn(coins);RANKQ.push({rank:S.rank,gems,coins,unl:unlocksAt(S.rank)})}checkDiff()}
/* ---------- talents / daily mode ---------- */
function talPending(){if(!unl('talent'))return -1;for(let i=0;i<TALENTS.length;i++)if(S.rank>=TALENTS[i].rank&&!(S.tal&&S.tal[i]))return i;return -1}
function setTal(i,c){if(!S.tal)S.tal={};S.tal[i]=c;calcMeta();saveSoon()}
function bonusMode(){const d=today();if(S.bm&&S.bm.d===d&&MODES[S.bm.m])return S.bm.m;const el=MODE_ORDER.filter(m=>S.rank>=MODES[m].rank);if(el.length<2)return null;const rng=mulberry32(hashStr('bm'+d));const m=el[Math.floor(rng()*el.length)];S.bm={d,m};return m}
/* ---------- missions ---------- */
function ensureDaily(){
  const d=today();if(S.daily&&S.daily.date===d)return false;
  const rng=mulberry32(hashStr('m'+d)),el=MIS.filter(m=>!(m.min>S.rank)),ch=[];
  while(ch.length<3&&el.length)ch.push(el.splice(Math.floor(rng()*el.length),1)[0]);
  S.daily={date:d,ms:ch.map(m=>({id:m.id,goal:m.goal(S.rank),prog:0,cl:false})),bonus:false};return true;
}
function misEvent(ev,val){
  ensureDaily();
  for(const m of S.daily.ms){const def=MIS_BY[m.id];if(!def||def.ev!==ev||m.prog>=m.goal)continue;
    m.prog=def.agg==='add'?Math.min(m.goal,m.prog+val):Math.max(m.prog,Math.min(m.goal,val));
    if(m.prog>=m.goal)toast('ミッション達成! '+def.t(m.goal),'#3bdc6a');}
}
function misReward(){return{gems:40,coins:gRound(Math.max(1000,RATE*180))}}
function claimMission(i){const m=S.daily.ms[i];if(!m||m.cl||m.prog<m.goal)return null;m.cl=true;const r=misReward();S.gems+=r.gems;earn(r.coins);saveSoon();return r}
function allClaimable(){return !!(S.daily&&!S.daily.bonus&&S.daily.ms.every(m=>m.cl))}
function claimAllBonus(){if(!allClaimable())return 0;S.daily.bonus=true;S.gems+=100;saveSoon();return 100}
function misBadge(){ensureDaily();return S.daily.ms.some(m=>!m.cl&&m.prog>=m.goal)||allClaimable()}
/* ---------- login ---------- */
function checkLogin(){const d=today();if(S.login.last===d)return null;S.login.last=d;S.login.days++;const i=(S.login.days-1)%7,g=LOGIN_R[i];S.gems+=g;saveSoon();return{i,g,days:S.login.days}}
/* ---------- achievements ---------- */
function checkAch(){let any=false;for(const a of ACH){if(S.ach[a.id])continue;let ok=false;try{ok=a.c()}catch(e){}if(ok){S.ach[a.id]=Date.now();S.gems+=a.r;any=true;toast('実績解除!「'+a.n+'」 +'+a.r+'ジェム','#ffb400')}}if(any){calcMeta();saveSoon()}return any}
/* ---------- prestige ---------- */
const PRES_MIN=1e10;
function presGain(){return S.cycleCoins<PRES_MIN?0:Math.floor(10*Math.cbrt(S.cycleCoins/PRES_MIN))}
function presVisible(){return S.prestiges>0||S.cycleCoins>=PRES_MIN*.05||S.rank>=12}
function doPrestige(){const g=presGain();if(g<=0)return 0;S.cry+=g;S.cryT+=g;S.prestiges++;const keep=Math.min(.3,ms('keep'));S.coins=Math.floor(S.coins*keep);S.up={};S.gen={};S.cycleCoins=0;if((S.pt.p_start||0)>0)S.gen.g1=20;calcMeta();saveNow();return g}
function ptLv(id){return S.pt[id]||0}
function buyPT(id){const p=PT_BY[id],l=ptLv(id);if(p.max&&l>=p.max)return false;const c=p.c(l);if(S.cry<c)return false;S.cry-=c;S.pt[id]=l+1;if(id==='p_start'&&genN('g1')<20)S.gen.g1=20;calcMeta();saveSoon();return true}
/* ---------- equipment ---------- */
function eqItem(){const c=S.eq&&CARD_BY[S.eq];return c&&cardCnt(c.id)>0?c:null}
function eqBase(c,lv){return +(EQ[c.r].base*lv).toFixed(4)}
/* perks of its attribute needed per 共鳴 level (Lv.MAX starts every run at 共鳴 Lv.1) */
function eqK(c){return EQ[c.r].k}
function eqCost(c,lv){return gv(gi(EQ[c.r].ec)+(lv-1))}
function eqCanUp(c){const lv=cardLv(c.id);return lv>0&&lv<EQ_MAX&&S.ess>=eqCost(c,lv)}
function eqUp(id){const c=CARD_BY[id],lv=cardLv(id);if(!c||!lv||lv>=EQ_MAX)return false;const k=eqCost(c,lv);if(S.ess<k)return false;S.ess-=k;S.cards[id]=lv+1;S.stats.eqUps=(S.stats.eqUps||0)+1;calcMeta();checkAch();saveSoon();return true}
function equip(id){if(!cardCnt(id))return false;S.eq=id;calcMeta();saveSoon();return true}
/* rough strength used to auto-pick: base bonus × 共鳴 (perks of its attribute a run usually gets) × skill */
function eqPower(c,lv){lv=lv||Math.max(1,cardLv(c.id));const E=EQ[c.r],m=9+(E.g?2:0)+(E.aff-3)*.5;return (1+eqBase(c,lv))*msMul(Math.floor(m/E.k)+(lv>=EQ_MAX?1:0))*({UR:3,SSR:1.6,SR:1.2}[c.r]||1)}
function eqBest(){let b=null,bp=0;for(const c of CARDS){if(!cardCnt(c.id))continue;const p=eqPower(c);if(p>bp){bp=p;b=c}}return b}
function resMul(L){return msMul(L)}
/* ---------- gacha ---------- */
function pityMax(){return Math.max(30,80-Math.floor(ms('pity')))}
function pickupId(){const rng=mulberry32(hashStr('p'+today()));const pool=CARDS.filter(c=>c.r==='UR'||c.r==='SSR');return pool[Math.floor(rng()*pool.length)].id}
function rollCard(minR){
  S.pity++;S.stats.pulls++;let r='N';
  if(S.pity>=pityMax())r='UR';else{const p=Math.random();let acc=0;for(const k of ['UR','SSR','SR','R','N']){acc+=GACHA_RATE[k];if(p<acc){r=k;break}}}
  if(minR&&RAR.indexOf(r)<RAR.indexOf(minR))r=minR;
  if(r==='UR')S.pity=0;
  const pu=CARD_BY[pickupId()];const c=(pu.r===r&&Math.random()<.5)?pu:pick(CARDS.filter(x=>x.r===r));
  const before=cardCnt(c.id);let conv=0;if(before>=EQ_MAX){conv=CONV[r];S.gems+=conv}else S.cards[c.id]=before+1;
  const ess=EQ[r].ess;S.ess=(S.ess||0)+ess;
  return{c,nw:before===0,lv:Math.min(EQ_MAX,before+1),lv0:Math.min(EQ_MAX,before),conv,ess,pu:c.id===pu.id};
}
function freePull(){return S.freeD!==today()}
function gachaPull(n,free){
  if(free){if(!freePull()||n!==1)return null;S.freeD=today()}else{const cost=GACHA_COST[n];if(S.gems<cost)return null;S.gems-=cost}const res=[];
  for(let i=0;i<n;i++){const need=n===10&&i===9&&!res.some(x=>RAR.indexOf(x.c.r)>=2);res.push(rollCard(need?'SR':null))}
  if(!eqItem()){const b=eqBest();if(b){S.eq=b.id;res.auto=b.id}}
  misEvent('gacha',n);calcMeta();checkAch();saveNow();return res;
}
function migrateOld(s,old){
  let gems=Math.floor((old.coins||0)/10);const col=old.col||{};
  for(const key in col){const name=key.split(':').slice(1).join(':');const c=CARDS.find(x=>x.n===name);const cnt=col[key]|0;
    if(c)s.cards[c.id]=Math.min(10,(s.cards[c.id]||0)+cnt);else gems+=cnt*10}
  if(old.best)s.best.normal=old.best;s.gems+=gems;return gems;
}
