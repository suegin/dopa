/* ===================== util ===================== */
const $=id=>document.getElementById(id);
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>1-Math.pow(1-t,3);
const easeBack=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
function wpick(arr,wf,rng){rng=rng||Math.random;let tot=0;for(const a of arr)tot+=wf(a);let x=rng()*tot;for(const a of arr){x-=wf(a);if(x<=0)return a}return arr[arr.length-1]}
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function msToMidnight(){const d=new Date(),n=new Date(d);n.setHours(24,0,0,0);return n-d}

const JPU=['','万','億','兆','京','垓','秭','穣','溝','澗','正','載','極','恒河沙','阿僧祇','那由他','不可思議','無量大数'];
const ENU=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid','Sxd'];
function trimZ(s){return s.indexOf('.')>=0?s.replace(/\.?0+$/,''):s}
/* truncate (not round) to d decimals: a price never looks cheaper than it is */
function tr(v,d){const p=Math.pow(10,d);return (Math.floor(v*p+1e-7)/p).toFixed(d)}
/* round-number grid used for every designed amount: 1,2,3,4,5,6,8 ×10^k (no 15, 25, 75…) */
const GRID=[1,2,3,4,5,6,8];
function gv(i){i=Math.max(0,Math.floor(i+1e-9));return GRID[i%7]*Math.pow(10,Math.floor(i/7))}
function gi(x){if(!(x>=1))return 0;let d=Math.floor(Math.log10(x)+1e-9);const m=x/Math.pow(10,d);let k=0;for(let j=0;j<7;j++)if(GRID[j]<=m*(1+1e-9))k=j;return d*7+k}
function gRound(x){if(!(x>0)||!isFinite(x))return 0;if(x<1)return 1;const i=gi(x),a=gv(i),b=gv(i+1);return Math.log(x/a)<=Math.log(b/x)?a:b}
function gFloor(x){return x>=1?gv(gi(x)):0}
function fmt(n){
  if(n==null||isNaN(n))return '0';
  if(!isFinite(n))return '∞';
  const neg=n<0;n=Math.abs(n);let s;
  if(n<1e4)s=Math.floor(n).toLocaleString('en-US');
  else if(S&&S.opt&&S.opt.num==='en'){
    const i=Math.floor(Math.log10(n)/3);
    if(i>=ENU.length)s=n.toExponential(2).replace('+','');
    else{const v=n/Math.pow(1000,i);s=(v<10?trimZ(tr(v,2)):v<100?trimZ(tr(v,1)):Math.floor(v))+ENU[i]}
  }else{
    const i=Math.floor(Math.log10(n)/4);
    if(i>=JPU.length)s=n.toExponential(2).replace('+','');
    else{const v=n/Math.pow(1e4,i);s=(v<10?trimZ(tr(v,2)):v<100?trimZ(tr(v,1)):Math.floor(v))+JPU[i]}
  }
  return (neg?'-':'')+s;
}
function fmtR(n){return n<10?trimZ(n.toFixed(1)):fmt(n)}
function fmtS(sec){sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+'時間'+(m?m+'分':''):m?m+'分'+(s?s+'秒':''):s+'秒'}
function pct(v){return '+'+trimZ((v*100).toFixed(1))+'%'}
function nice(n){if(n<100)return Math.round(n);const p=Math.pow(10,Math.floor(Math.log10(n))-1);return Math.round(n/p)*p}

/* DOM builder: h('div',{class:'x',onclick:fn},child,...) */
function h(tag,p,...ch){
  const e=document.createElement(tag);
  if(p)for(const k in p){const v=p[k];if(v==null||v===false)continue;
    if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k==='style')e.style.cssText=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  for(const c of ch.flat(3)){if(c==null||c===false)continue;e.append(c instanceof Node?c:document.createTextNode(String(c)))}
  return e;
}
/* ---------- haptics: Android = Vibration API / iPhone = switch-control haptic (best effort) ---------- */
/* round designed amounts to 2 significant digits with an even 2nd digit (never ends with 5) */
function no5(n){return n>9&&n%10===5?n+1:n}
function nice2(x){if(!(x>0)||!isFinite(x))return 0;if(x<10){const r=Math.ceil(x);return r===5?6:r}const e=Math.pow(10,Math.floor(Math.log10(x))-1);return Math.round(x/e/2)*2*e}
let vibT=0;
const HX={cap:null,blocked:false,until:0,pri:-1,lab:null,tq:[],lt:0};
function hxCap(){
  if(HX.cap)return HX.cap;
  try{if(capNative()&&capPlug('Haptics')){HX.cap='cap';return HX.cap}
    const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(typeof navigator.vibrate==='function'&&!ios)HX.cap='vib';
    else if(ios&&typeof HTMLInputElement!=='undefined'&&'switch' in HTMLInputElement.prototype)HX.cap='ios';
    else if(typeof navigator.vibrate==='function')HX.cap='vib';else HX.cap='none'}catch(e){HX.cap='none'}
  return HX.cap;
}
function capNative(){try{const C=window.Capacitor;return !!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}}
function capPlug(n){try{const C=window.Capacitor;return C&&C.Plugins&&C.Plugins[n]}catch(e){return null}}
function capTick(ms){const n=performance.now();if(n-HX.lt<24)return;HX.lt=n;try{const H=capPlug('Haptics');if(H)H.impact({style:ms>=70?'HEAVY':ms>=26?'MEDIUM':'LIGHT'}).catch(()=>{})}catch(e){}}
function hxK(){const l=S.opt.hxl==null?2:S.opt.hxl;return [0,.6,1,1.45][l]||0}
function iosTick(){
  const n=performance.now();if(n-HX.lt<28)return;HX.lt=n;
  try{if(!HX.lab){const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.setAttribute('aria-hidden','true');l.style.display='none';l.appendChild(i);document.body.appendChild(l);HX.lab=l}HX.lab.click()}catch(e){}
}
function hxPlay(pat,pri){
  const k=hxK();if(!k)return;const cap=hxCap();if(cap==='none'||HX.blocked)return;
  if(!Array.isArray(pat))pat=[pat];pri=pri||0;
  const now=performance.now();if(now<HX.until&&pri<HX.pri)return;
  const p=[];let tot=0;for(let i=0;i<pat.length;i++){const d=i%2?pat[i]:Math.max(4,Math.round(pat[i]*k));p.push(d);tot+=d}
  HX.until=now+tot;HX.pri=pri;
  if(cap==='vib'){try{if(navigator.vibrate(p)===false&&navigator.userActivation&&navigator.userActivation.hasBeenActive)HX.blocked=true}catch(e){}return}
  for(const id of HX.tq)clearTimeout(id);HX.tq=[];
  if(cap==='cap'){const mx=k<.8?6:k>1.2?24:14;let t=0,n=0;
    for(let i=0;i<p.length&&n<mx;i+=2){const on=p[i];for(let s=0;s<on&&n<mx;s+=50){const at=t+s;n++;if(at<1)capTick(on);else HX.tq.push(setTimeout(()=>capTick(on),at))}t+=on+(p[i+1]||0)}
    return}
  const mx=k<.8?3:k>1.2?14:8;let t=0,n=0;
  for(let i=0;i<p.length&&n<mx;i+=2){for(let s=0;s<p[i]&&n<mx;s+=55){const at=t+s;n++;if(at<1)iosTick();else HX.tq.push(setTimeout(iosTick,at))}t+=p[i]+(p[i+1]||0)}
}
function hxStop(){HX.until=0;HX.pri=-1;for(const id of HX.tq)clearTimeout(id);HX.tq=[];try{HX.cap==='vib'&&navigator.vibrate(0)}catch(e){}}
function vib(p){let tot=0;for(const v of [].concat(p))tot+=v;hxPlay(p,tot<30?0:tot<120?1:tot<300?2:tot<600?3:4)}
function vibL(ms){const n=performance.now();if(n-vibT<70)return;vibT=n;hxPlay(ms,0)}
/* named patterns: [pattern(ms on/off...) or fn(arg)->pattern, priority 0-5] */
const HXP={
  tap:[[7],0],
  crit:[[30,28,48],2],
  crit2:[[38,24,38,24,95],3],
  chain:[n=>[6+n*6],1],
  burst:[[22,18,26,18,30,18,36,18,110],3],
  combo:[c=>c>=500?[60,30,60,30,60,30,320]:c>=100?[40,30,40,30,160]:c>=50?[30,30,30,30,90]:[20,30,45],2],
  hold:[c=>c>=5?[50,30,50,30,50,30,300]:c>=4?[32,24,32,24,32,24,150]:c>=3?[26,24,26,24,100]:[16,30,34],2],
  holdUp:[c=>c>=5?[60,30,60,30,60,30,60,30,360]:c>=4?[40,26,40,26,40,26,200]:[30,26,30,26,110],3],
  bomb:[[75,25,40],2],
  reel:[[12],1],
  reach:[[30,40,30],2],
  beat:[[34,95,62],3],
  allspin:[[40,40,40,40,40,40,40,40,240],4],
  push:[[90],4],
  pair:[[16,30,30],2],
  tri:[[50,40,50,40,200],3],
  jpHit:[[220,50,28,52,28,52,28,52,28,52,28,52,28,52,28,40,140],5],
  jpRoll:[[10,45,10,45,10,45,10,45,10,45,10,45,14,45,18,45,22,45,30],5],
  jpStep:[i=>[40+i*14,40,60+i*26],5],
  jpMax:[[160,50,160,50,160,50,160,50,800],5],
  jpEnd:[[80,40,80,40,80,40,320],5],
  kaku:[[40,30,40,30,40,30,40,30,300],4],
  fever:[l=>l>=3?[70,30,70,30,70,30,70,30,420]:l>=2?[55,30,55,30,55,30,260]:[40,35,50,35,60,35,190],4],
  level:[[25,30,55],2],
  perk:[r=>r>=3?[40,30,40,30,40,30,280]:r>=2?[30,30,30,30,90]:r>=1?[22,30,32]:[18],2],
  syn:[[60,40,60,40,240],4],
  chest:[t=>t==='gold'?[36,30,36,30,150]:t==='silver'?[26,30,44]:[26],3],
  mimic:[[160,60,120],3],
  greed:[i=>i>=6?[10+i*3,30,10+i*3]:[6+i*4],1],
  last:[[50,50,50,50,50,50,120],3],
  finish:[[200,60,420],4],
  grade:[g=>({SSS:[70,30,70,30,70,30,70,30,460],SS:[55,30,55,30,55,30,240],S:[45,30,45,30,150],A:[35,30,75],B:[45],C:[30]})[g]||[30],4],
  record:[[30,30,30,30,30,30,170],4],
  rank:[[60,40,150],4],
  test:[[30,28,48,120,40,30,40,30,40,30,200],5],
  gshake:[[22,20,40],2],
  gupg:[[40,30,40,30,130],3],
  gopen:[t=>t>=3?[90,40,90,40,320]:t>=2?[60,30,60,30,200]:[40,30,90],4],
  buy:[[12,24,26],1],
  star:[[40,30,40,30,60,30,220],4],
};
function hx(name,a){const e=HXP[name];if(!e)return;hxPlay(typeof e[0]==='function'?e[0](a):e[0],e[1])}

/* ===================== save ===================== */
const SKEY='dopadopa2';
function defSave(){return{v:2,coins:0,gems:0,ess:0,eq:null,cry:0,cryT:0,lifeCoins:0,cycleCoins:0,prestiges:0,up:{},gen:{},pt:{},cards:{},pity:0,xp:0,rank:1,best:{},
  stats:{games:0,pops:0,maxCombo:0,jp:0,maxMul:0,maxRen:0,bosses:0,fevers:0,superF:0,ultraF:0,playTime:0,totalScore:0,pulls:0,bestScore:0,maxBombChain:0,crits:0,golds:0,bombs:0,spins:0,tris:0,taps:0,stars:0,gens:0,bestRunCoins:0,bursts:0,chests:0,greedMax:0,devilWin:0,syn:0,synMax:0,contracts:0,resMax:0,fevMax:0,eqUps:0},
  ach:{},daily:null,login:{last:'',days:0},lastSeen:Date.now(),
  opt:{bgm:.6,se:.85,vib:1,flash:0,shake:1,num:'jp',q:'auto',cb:1},
  tut:{},mode:'normal',played:{},tal:{},nextPerk:0,auto:{up:1,gen:1},created:Date.now()}}
function deepMerge(base,o){for(const k in o){const v=o[k];if(v&&typeof v==='object'&&!Array.isArray(v)&&base[k]&&typeof base[k]==='object'&&!Array.isArray(base[k]))deepMerge(base[k],v);else base[k]=v}return base}
let S=defSave();
let FIRST=null; // {migrated:gems} on first launch of v2
let UPD4=null; // {ess} once, when a save from before the equipment update is loaded
function sanitize(){
  for(const k of ['coins','gems','ess','cry','cryT','lifeCoins','cycleCoins','xp','pity'])if(!isFinite(S[k])||S[k]<0)S[k]=0;
  for(const id in S.cards){if(!CARD_BY[id])delete S.cards[id];else S.cards[id]=Math.min(EQ_MAX,Math.max(0,S.cards[id]|0))}
  /* v4: the gacha cards became equipment — older saves get エキス for the pulls they made, and their best item equipped */
  if(!S.eqv){S.eqv=1;const e=Math.min(20000,(S.stats.pulls||0)*10);S.ess+=e;if(Object.keys(S.cards).length)UPD4={ess:e}}
  if(S.eq&&!(S.cards[S.eq]>0))S.eq=null;
  if(!S.eq){const b=eqBest();if(b)S.eq=b.id}
  if(!(S.rank>=1))S.rank=1;
  if(!MODES[S.mode])S.mode='normal';
  if(S.opt.hxl==null)S.opt.hxl=S.opt.vib===0?0:2;
  for(const u of UPS){const m=u.max?u.max+(u.lb?u.lb*LB_RANKS.filter(r=>S.rank>=r).length:0):0;if(m&&S.up[u.id]>m)S.up[u.id]=m}
  if(!(S.dmax>=0))S.dmax=0;S.dmax=Math.min(4,S.dmax|0);if(!(S.diff>=0)||S.diff>S.dmax)S.diff=S.dmax;if(!S.bestD)S.bestD={};if(!S.grD)S.grD={};
}
function loadSave(){
  let s=null;
  for(const k of [SKEY,SKEY_B]){try{const raw=localStorage.getItem(k);if(raw){s=deepMerge(defSave(),JSON.parse(raw));break}}catch(e){s=null}}
  if(!s){
    s=defSave();s.eqv=1;FIRST={gift:1000,migrated:0};
    try{const old=JSON.parse(localStorage.getItem('dopadopa')||'null');if(old)FIRST.migrated=migrateOld(s,old)}catch(e){}
    s.gems+=FIRST.gift;
  }
  S=s;sanitize();
}
let saveTimer=0;
let RST=0;
/* save = localStorage + a second copy (guards against a half-written/corrupt save) + native storage in the iPhone app */
const SKEY_B=SKEY+'_b';let bkT=0,nvT=0;
function capPref(){try{const C=window.Capacitor;return C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.Preferences||null}catch(e){return null}}
function saveNow(force){if(RST)return;S.lastSeen=Date.now();let j=null;try{j=JSON.stringify(S);localStorage.setItem(SKEY,j)}catch(e){}
  if(!j)return;const now=Date.now();
  if(force||now-bkT>20000){bkT=now;try{localStorage.setItem(SKEY_B,j)}catch(e){}}
  const P=capPref();if(P&&(force||now-nvT>5000)){nvT=now;try{P.set({key:'save',value:j}).catch(()=>{})}catch(e){}}}
/* app: if the web storage was wiped, restore from the native copy before the game boots */
function bootSave(){return new Promise(res=>{let has=false;try{has=!!(localStorage.getItem(SKEY)||localStorage.getItem(SKEY_B))}catch(e){}
  const P=capPref();if(has||!P)return res();const t=setTimeout(res,1500);
  try{P.get({key:'save'}).then(r=>{if(r&&r.value){try{JSON.parse(r.value);localStorage.setItem(SKEY,r.value)}catch(e){}}clearTimeout(t);res()}).catch(()=>{clearTimeout(t);res()})}catch(e){clearTimeout(t);res()}})}
function persistReq(){try{const st=navigator.storage;if(st&&st.persist&&st.persisted)st.persisted().then(p=>{if(!p)return st.persist()}).catch(()=>{})}catch(e){}}
function saveSoon(){clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,400)}
function exportSave(){const j=JSON.stringify(S);const b=btoa(unescape(encodeURIComponent(j)));return 'DPF2.'+hashStr(j).toString(36)+'.'+b}
function importSave(code){
  code=(code||'').trim();const m=code.match(/^DPF2\.([0-9a-z]+)\.(.+)$/s);if(!m)return false;
  try{const j=decodeURIComponent(escape(atob(m[2].replace(/\s+/g,''))));if(hashStr(j).toString(36)!==m[1])return false;
    const o=JSON.parse(j);if(!o||o.v!==2)return false;S=deepMerge(defSave(),o);sanitize();S.bk=Date.now();saveNow(true);return true}catch(e){return false}
}
function resetSave(){RST=1;try{localStorage.removeItem(SKEY);localStorage.removeItem(SKEY_B);localStorage.removeItem('dopadopa')}catch(e){}const P=capPref();return P?P.remove({key:'save'}).catch(()=>{}):Promise.resolve()}
