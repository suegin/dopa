/* ===================== run (in-game) ===================== */
const M1=()=>({score:1,coin:1,gold:1,bomb:1,jp:1,spawn:1,life:1});
let G={on:false,R:{},M:M1(),md:MODES.normal,fev:{on:false,lv:0,g:0},boost:{m:1,t:0},holds:[],tl:[],tw:[],frozen:0,freezeT:0,bonusT:0,cc:-1,cn:0,tags:{},syns:[]};
const SY=['7','★','♥','◆','◎','♪'];
const TOT=[2,5,10,20,50,100];
const EXTMAX=10;
const HOLD_NAME=['白','青','緑','赤','金','虹'];
const HOLD_C=['#ffffff','#7cc8ff','#5cf08a','#ff5a5a','#ffd000','#ffffff'];
const RESV={miss:0,pair:1,tri:2,jp:3};
const BOSS_KINDS=['king','metal','ghost','split'];
const BOSS_NAME={king:'ドパ玉キング',metal:'メタルドパ',ghost:'ゴーストドパ',split:'ブンレツドパ'};
let RUNID=0;

function rs(k){return (META[k]||0)+(G.R[k]||0)}
/* in-run stacks ("インフレ"): 50-combo marks, JACKPOTs, orbs popped by COLOR BURSTs, every 10 bombs/lightning — each worth what the perks/equipment give */
function inflMul(){return (1+rs('cInf')*(G.stC||0))*(1+rs('jpInf')*(G.stJ||0))*(1+rs('burstInf')*(G.stB||0))*(1+rs('blastInf')*Math.floor((G.stX||0)/10))}
function scoreMul(){return ms('scoreP')*(1+(G.R.score||0))*Math.pow(2,G.R.god||0)*G.md.score*G.M.score*(G.R.dash&&G.t<G.R.dash?2:1)*resMul(G.resL||0)*inflMul()}
/* what an average pop is worth right now (criticals included) — JACKPOT and other payouts scale with it so they still matter late in the game */
function popVal(){return calcPts(10,false)*(1+clamp(.06+rs('crit'),0,1)*(critMul()-1))}
function coinMul(){return ms('coinP')*(1+(G.R.coin||0))*G.md.coin*G.M.coin}
function feverMul(){return G.fev.on?(5+rs('fmul'))*(1+rs('fevP'))*fevLvMul(G.fev.lv)*(G.R.fevX2?2:1)*(G.R.fevM||1):1}
function critMul(){return 10+rs('critx')+(G.critStk||0)}
function comboStep(){return Math.max(2,5-Math.floor(rs('cstep')))}
const COMBO_CAP=50;
function comboCap(){return COMBO_CAP+rs('ccap')}
function comboMul(){return (Math.min(comboCap(),1+Math.floor(G.combo/comboStep()))+(G.R.cAdd||0))*(G.R.cX2?2:1)}
function comboWin(){return Math.max(1,2.2*Math.max(.4,1+rs('comboP'))+rs('combo'))}
function pace(){return Math.min(1,G.el/100)}
function holdMax(){return Math.max(2,4+Math.floor(rs('hold')))}
function chainNeed(){return Math.max(3,5-Math.floor(rs('chainLess')))}
function after(t,fn){G.tl.push({t,fn})}
function tween(dur,upd,done){G.tw.push({t:0,dur,upd,done})}
function calcPts(base,crit){return Math.round(base*comboMul()*feverMul()*G.boost.m*(crit?critMul():1)*(G.bonusT>0?3:1)*scoreMul())}
function flatPts(base){return Math.round(base*scoreMul())}
function removeOrb(o){const i=orbs.indexOf(o);if(i>=0)orbs.splice(i,1)}
function intensity(){return G.combo>=50?2:G.combo>=10?1:0}
function midY(){return (TOP+(H-BOT))/2}
function tlUpdate(dt){
  if(G.tl.length){const due=[];for(const e of G.tl){e.t-=dt;if(e.t<=0)due.push(e)}
    if(due.length){G.tl=G.tl.filter(e=>e.t>0);for(const e of due){try{e.fn()}catch(err){console.error(err)}}}}
  for(let i=G.tw.length-1;i>=0;i--){const w=G.tw[i];if(!w)continue;w.t+=dt;const k=Math.min(1,w.t/w.dur);w.upd(k);if(k>=1){G.tw.splice(i,1);w.done&&w.done()}}
}
/* ---------- start ---------- */
function runStart(mid){
  if(!MODES[mid]||S.rank<MODES[mid].rank)mid='normal';
  auInit();S.mode=mid;RUNID++;const di=mid==='normal'?Math.min(S.diff|0,S.dmax|0):Math.max(MODE_GD[mid],S.dmax|0);let md=MODES[mid];
  if(mid==='normal'){const D=DIFFS[di];md=Object.assign({},md,{life:md.life*D.life,spawn:md.spawn*D.spawn,bossHp:md.bossHp*D.bossHp,coin:md.coin*D.coin,xp:md.xp*D.xp,spd:D.spd})}
  G={on:true,id:RUNID,mid,md,di,phase:'count',paused:false,t:0,el:0,time:0,tmax:0,score:0,coins:0,gems:0,
    combo:0,maxCombo:0,comboT:0,pops:0,crits:0,golds:0,bombs:0,spins:0,tris:0,jps:0,maxMul:0,bossK:0,fevers:0,superF:0,ultraF:0,ren:0,maxRen:0,bombChain:0,bombChainT:0,maxBombChain:0,stars:0,
    lv:1,nx:10,lvp:0,stop:false,pend:[],pkWait:0,perks:{},R:{},M:M1(),tags:{},syns:[],rerolls:0,shields:0,pc:null,
    eq:null,resN:0,resL:0,critStk:0,stC:0,stJ:0,stB:0,stX:0,cRain:{c:-1,t:0},fevTop:0,eqStart:0,eqFever:0,
    cc:-1,cn:0,bursts:0,chests:0,greedMax:0,devilWin:0,contracts:0,risks:0,gid:0,bless:null,startHolds:0,bonusDay:mid===bonusMode(),
    fev:{on:false,lv:0,t:0,dur:8,g:0},boost:{m:1,t:0},freezeT:0,frozen:0,ext:0,lastChance:false,
    holds:[],spin:null,kakuhen:0,kOn:false,jp:null,boss:null,bossT:1e9,bossN:0,
    evT:rand(13,17)/(md.events||1),bonusT:0,coinRainT:0,bombRainT:0,slowT:0,spawnT:0,tl:[],tw:[],hs:0,lastTick:0};
  if(G.bonusDay)G.M.coin*=2;
  G.shields=Math.floor(ms('guard'));
  {const e=eqItem();G.eq=e;if(e){if(e.sk)applyEqSkill(e.sk);if(cardLv(e.id)>=EQ_MAX){G.resN=EQ[e.r].k;G.resL=1}}}
  if(md.boss&&(unl('boss')||mid==='boss'))G.bossT=mid==='boss'?7:24;
  G.rerolls=Math.floor(rs('reroll'));
  G.time=G.tmax=md.time+rs('time');
  if(S.nextPerk>0){S.nextPerk--;G.pend.push('ticket')}
  orbs.length=0;parts.length=0;txts.length=0;HO.length=0;
  UI.enterRun();bgm('game');bgmInt(0);
  if(unl('bless')){G.phase='bless';G.blessCh=rollBless();UI.blessShow(G.blessCh)}else countdown();
}
/* the equipped item's skill (SR and up) */
function applyEqSkill(sk){
  for(const k in sk){const v=sk[k];switch(k){
    case 'start':G.eqStart+=v;break;
    case 'startFever':G.eqFever=1;break;
    case 'startHold':G.startHolds+=v;break;
    case 'fevM':G.R.fevM=(G.R.fevM||1)*v;break;
    case 'noMiss':G.R.noMiss=1;break;
    default:G.R[k]=(G.R[k]||0)+v;
  }}
}
/* perk weights: first the tag (the equipped attribute is aff times as likely), then the perk inside it by rarity */
function perkW(src){return src==='boss'?{C:3,R:4,E:2.5,L:.9,X:.9}:{C:6,R:3,E:1.4,L:.35,X:.7}}
function pickPerk(list,wt){
  const e=G.eq,att=e?e.a:null,aff=e?EQ[e.r].aff:1,tags=[];for(const p of list)if(!tags.includes(p.t))tags.push(p.t);
  const t=wpick(tags,x=>(x===att?aff:1)*(G.tags[x]&&!G.syns.includes(x)?1.7:1));
  return wpick(list.filter(p=>p.t===t),p=>wt[p.r]);
}
function countdown(){
  G.phase='count';
  ['3','2','1'].forEach((t,i)=>after(.15+i*.55,()=>{banner(t,null,3);SFX.tick()}));
  if(G.eq)after(.2,()=>banner2('装備: '+G.eq.n+'（'+ATTR[G.eq.a].n+'属性）'));
  after(1.8,()=>{banner('GO!!!','#ff2e88',3);tone(1046,.4,'square',.08);G.phase='play';FX.confetti(40);startBonus()});
}
function rollBless(){
  const n=3+Math.floor(ms('choices')),pool=BLESS.filter(b=>!b.ct&&!(b.ru&&!unl(b.ru))),out=[];
  const wantC=unl('contract')&&Math.random()<.75;
  while(out.length<n-(wantC?1:0)&&pool.length)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  if(wantC)out.push(pick(BLESS.filter(b=>b.ct)));
  return out;
}
function takeBless(b){
  if(G.phase!=='bless')return;G.bless=b;applyBless(b.id);if(b.ct){G.contracts++;G.risks++}
  UI.blessHide();SFX.pick(b.ct?3:1);FX.flash(.35,b.ct?'#ff3b3b':'#ffe600');vib(30);countdown();
}
function applyBless(id){
  const M=G.M,R=G.R;
  switch(id){
    case 'b_gold':M.gold*=2;break;
    case 'b_bomb':M.bomb*=2;R.bombR=(R.bombR||0)+.3;break;
    case 'b_color':R.chainLess=(R.chainLess||0)+1;break;
    case 'b_fever':R.fgain=(R.fgain||0)+.5;break;
    case 'b_hold':G.startHolds=3;break;
    case 'b_dash':R.dash=30;break;
    case 'b_coin':M.coin*=2;break;
    case 'b_time':G.time+=8;G.tmax+=8;break;
    case 'b_boss':G.bossT=Math.min(G.bossT,9);R.bossRew=(R.bossRew||0)+1;break;
    case 'b_kaku':R.kakuhen=(R.kakuhen||0)+.2;break;
    case 'b_perk':G.pend.push('bless');break;
    case 'b_crit':R.crit=(R.crit||0)+.08;break;
    case 'b_chest':R.chestLuck=1;break;
    case 'c_greed':M.coin*=3;G.time=Math.max(20,G.time-20);G.tmax=G.time;break;
    case 'c_short':M.score*=3;G.time=Math.max(20,G.time-30);G.tmax=G.time;break;
    case 'c_jp':M.jp*=3;M.gold*=.5;break;
    case 'c_rope':M.score*=3;R.missPen=1;break;
    case 'c_rush':M.spawn*=1.6;M.score*=2;M.life*=.65;break;
  }
}
function startBonus(){
  const n=Math.floor(rs('startPerk')),got=[];
  for(let i=0;i<n;i++){const pool=perkPool().filter(p=>p.r==='C'||p.r==='R');if(!pool.length)break;const p=pickPerk(pool,perkW());gainPerk(p,true);got.push(p.n)}
  if(G.eq&&G.eqStart){for(let i=0;i<G.eqStart;i++){const pool=perkPool().filter(p=>p.t===G.eq.a&&(p.r==='C'||p.r==='R'));if(!pool.length)break;const p=wpick(pool,x=>PR[x.r].w);gainPerk(p,true);got.push(p.n)}}
  if(got.length)banner2('スタートダッシュ: '+got.join('・'));
  const sh=Math.floor(ms('startHold'))+G.startHolds;for(let i=0;i<sh;i++)addHold(W-70,TOP,{silent:i>0});
  if(ms('startFever')||G.eqFever)feverStart();
  if(!S.tut.play){after(.5,()=>banner2('光る玉をどんどんタップ!'));S.tut.play=1}
  else if(!S.tut.color){after(.5,()=>banner2('同じ色を'+chainNeed()+'回続けて割ると COLOR BURST!'));S.tut.color=1}
}
/* ---------- loop ---------- */
function runUpdate(dt){
  if(!G.on||G.paused||G.phase==='perk'||G.phase==='bless')return;
  tlUpdate(G.lastChance?dt*2.6:dt);
  if(G.phase!=='play')return;
  let g=dt;if(G.hs>0){G.hs-=dt;g*=.25}
  G.t+=g;
  const bud=EXTMAX+(G.R.thief?20:0);G.stop=(G.frozen>0||G.freezeT>0)&&G.ext<bud;const flow=!G.stop;
  if(G.freezeT>0)G.freezeT-=g;
  if(flow){G.time-=g;G.el+=g}else G.ext=Math.min(bud,G.ext+g);
  const ct=Math.ceil(G.time);
  if(flow&&G.time<=5&&ct!==G.lastTick&&ct>0){G.lastTick=ct;SFX.tick();vib(20);if(ct<=3)UI.bigCount(ct)}
  if(G.time<=0){
    if(G.spin||G.holds.length||G.jp){G.time=0;if(!G.lastChance){G.lastChance=true;banner('LAST CHANCE!!','#ff2e88',3);hx('last')}}
    else{finishStart();return}
  }
  if(G.combo>0){G.comboT-=g;if(G.comboT<=0)comboFinish()}
  if(G.fev.on&&!G.stop){if(!(G.R.infinite&&G.combo>=50))G.fev.t-=g;if(G.fev.t<=0)feverEnd()}
  if(G.boost.t>0){G.boost.t-=g;if(G.boost.t<=0)G.boost.m=1}
  eventsUpdate(g);bossUpdate(g);
  if(!G.spin&&!G.jp&&G.holds.length)startSpin();
  G.pkWait-=g;
  if(G.pend.length&&!G.jp&&G.pkWait<=0){openPerk();return}
  spawnUpdate(g);orbsUpdate(g);
}
/* ---------- orbs ---------- */
function spawnRate(){return G.md.spawn*(1+rs('spawn'))*G.M.spawn}
function spawnUpdate(g){
  if(G.lastChance)return;
  if(G.coinRainT>0&&Math.random()<g*4)spawnOrb('c');
  if(G.bombRainT>0&&Math.random()<g*3.5)spawnOrb('b');
  G.spawnT-=g;if(G.spawnT>0)return;
  const rate=spawnRate();let iv=(.28-.07*pace())/rate;if(G.fev.on)iv/=1.8;if(G.boss&&G.boss.st==='fight')iv*=1.6;if(G.cRain.t>0)iv/=1.4;
  G.spawnT=iv;
  const cap=Math.round((G.fev.on?34:22)*clamp(rate,.8,1.7));
  if(orbs.length<cap)spawnOrb();
}
function chooseType(){
  const sp=Math.min(4,G.md.special*(1+rs('special'))),rsp=Math.sqrt(sp);
  const w=[['g',.028*G.md.gold*Math.min(1.6,1+rs('gold'))*G.M.gold],['r',.014*(1+rs('rainbow'))*rsp],['t',(G.ext<EXTMAX-2&&G.time<G.tmax*.6)?.02:0],['c',.02*(1+rs('coinOrb'))],['m',.0018],
    ['b',unl('bomb')?.03*sp*(1+rs('bomb'))*G.M.bomb:0],['x',unl('boost')?.012*sp:0],['f',unl('freeze')?.009*rsp:0],['l',unl('bolt')?.014*sp*(1+rs('bolt')):0],['q',unl('mystery')?.01*sp:0]];
  let tot=0;for(const a of w)tot+=a[1];const rest=Math.max(.4,1-tot);let x=Math.random()*(tot+rest);
  for(const a of w){x-=a[1];if(x<0)return a[0]}
  return G.R.midas&&Math.random()<.1?'g':'n';
}
function spawnOrb(ty){
  ty=ty||chooseType();const k=pace();const r=rand(28,44)*(W>700?1.2:1)*(1+rs('size'))*(ty==='m'?.85:1);
  const y1=TOP+r,y2=Math.max(y1+1,H-BOT-r),c=ty==='n'&&G.cRain&&G.cRain.t>0&&Math.random()<.6?G.cRain.c:randi(0,4),chs=orbs.filter(q=>q.ch);let px=rand(r+6,W-r-6),py=rand(y1,y2);
  for(let k=0;k<6&&chs.some(q=>Math.hypot(q.x-px,q.y-py)<q.r+r+18);k++){px=rand(r+6,W-r-6);py=rand(y1,y2)}
  const o={x:px,y:py,r,ty,c,h:ty==='n'?COLORS[c].h:45,age:0,life:(rand(2.3,2.9)-.8*k)*G.md.life*G.M.life*(1+(G.R.lifeUp||0))*(ty==='m'?.8:1),vx:rand(-35,35)*(G.md.spd||1),vy:rand(-35,35)*(G.md.spd||1),ph:rand(0,6)};
  orbs.push(o);return o;
}
function spawnStar(){const left=Math.random()<.5;orbs.push({x:left?-40:W+40,y:rand(TOP+60,Math.max(TOP+61,H-BOT-60)),r:34,ty:'s',c:0,h:50,age:0,life:99,vx:(left?1:-1)*rand(W*.42,W*.58),vy:rand(-25,25),ph:0})}
function orbsUpdate(g){
  const sm=G.freezeT>0?.3:G.slowT>0?.45:1,y1=TOP,y2=H-BOT,chs=orbs.filter(q=>q.ch),pk=Math.min(1,g*5);
  for(let i=orbs.length-1;i>=0;i--){const o=orbs[i];
    if(o.ch){o.age+=g;if(o.ty==='y'){o.gt-=g;if(o.gt<=0){o.gt=.62;if(o.gi>=GREED.length-1||Math.random()<.06+o.gi*.035){orbs.splice(i,1);greedBoom(o);continue}o.gi++;SFX.greed(o.gi);hx('greed',o.gi);if(o.gi>=6)FX.flash(.12,'#ff3b3b')}continue}
      if(o.age>o.life){orbs.splice(i,1);FX.burst(o.x,o.y,10,40,false,.5)}continue}
    o.age+=g*sm;o.x+=o.vx*g*sm;o.y+=o.vy*g*sm;
    if(o.ty==='s'){if(o.x<-90||o.x>W+90){orbs.splice(i,1)}continue}
    for(const q of chs){const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy)||1,m=q.r+o.r+8;if(d<m){const nx=dx/d,ny=dy/d,k=pk*(m-d);o.x+=nx*k;o.y+=ny*k;const vd=o.vx*nx+o.vy*ny;if(vd<0){o.vx-=2*vd*nx;o.vy-=2*vd*ny}}}
    if(o.x<o.r){o.x=o.r;o.vx=Math.abs(o.vx)}else if(o.x>W-o.r){o.x=W-o.r;o.vx=-Math.abs(o.vx)}
    if(o.y<y1+o.r){o.y=y1+o.r;o.vy=Math.abs(o.vy)}else if(o.y>y2-o.r){o.y=y2-o.r;o.vy=-Math.abs(o.vy)}
    if(o.ty==='g'&&Math.random()<.12)pAdd({k:'st',x:o.x+rand(-o.r,o.r),y:o.y+rand(-o.r,o.r),vx:0,vy:-30,age:0,life:.5,s:4,c:'#fff6a0'});
    if(o.age>o.life)orbs.splice(i,1);
  }
}
/* ---------- tap ---------- */
function runTap(x,y){
  if(!G.on||G.paused||G.phase!=='play')return;
  const b=G.boss;if(b&&b.st==='fight'&&Math.hypot(b.x-x,b.y-y)<b.r*1.1){bossHit(x,y);return}
  let best=null,bd=1e9;for(const o of orbs)if(o.ch){const d=Math.hypot(o.x-x,o.y-y);if(d<o.r*1.3&&d<bd){bd=d;best=o}}
  if(!best)for(const o of orbs){const d=Math.hypot(o.x-x,o.y-y),rr=o.ty==='s'?o.r*2.3:o.r*1.35;if(d<rr&&d<bd){bd=d;best=o}}
  if(best){removeOrb(best);if(best.ch)choicePick(best);else hit(best,'tap');return}
  FX.burst(x,y,4,200,true,.3);
  if(G.R.missPen&&!G.fev.on&&G.t-(G.mpT||-9)>.5){G.mpT=G.t;G.time=Math.max(.5,G.time-G.R.missPen);say('-'+G.R.missPen+'秒',x,y-30,'#ff5a5a',24)}
  if(!G.fev.on&&G.combo>=2&&!G.R.noMiss){
    if(G.shields>0){G.shields--;say('GUARD!',x,y,'#9cf',24);SFX.guard()}
    else{say('MISS',x,y,'#9a8bb0',26);SFX.miss();vib(50);G.combo=0;G.comboT=0;bgmInt(0)}
  }
}
function levelCheck(){
  if(G.lvp<G.nx)return;
  G.lv++;G.nx+=10+G.lv*6;G.pend.push('lv');G.pkWait=Math.max(G.pkWait,.45);
  banner('LEVEL UP!! Lv.'+G.lv,'#22e5ff',2);FX.confetti(40);SFX.level();hx('level');
}
function sayPts(p,x,y,crit){const l=Math.log10(Math.max(1,p));say('+'+fmt(p),x,y,crit?'#ffe600':l>6?'#ff9ad0':l>4?'#9ff':'#fff',crit?34:Math.min(40,18+l*2.2))}
function hit(o,src){
  const x=o.x,y=o.y,ty=o.ty;
  G.combo++;G.comboT=comboWin();G.pops++;G.lvp+=src==='tap'?1:.35;if(G.combo>G.maxCombo)G.maxCombo=G.combo;
  levelCheck();
  const crit=Math.random()<.06+rs('crit');if(crit){G.crits++;G.critStk+=rs('critInf')}
  let base=ty==='g'?50:ty==='s'?400:10;if(src==='bomb'||src==='bolt'||src==='spark'){if(G.R.chainBomb&&src!=='spark')base*=3;base*=1+(G.R.blastP||0)}if(src==='burst')base*=2*(1+(G.R.burstX||0));
  let cm=1,burst=false;
  if(ty==='n'&&src==='tap'){if(o.c===G.cc)G.cn++;else{G.cc=o.c;G.cn=1}cm=1+.25*(G.cn-1)*(1+rs('chainBonus'));if(G.cn>=chainNeed())burst=true;else if(G.cn>1){SFX.chain(G.cn-1);if(src==='tap')hx('chain',G.cn-1)}}
  const pts=Math.round(calcPts(base,crit)*cm);G.score+=pts;
  G.coins+=(1+Math.min(4,Math.floor(G.combo/50)))*(crit?(G.R.critCoin?4:3):1)*(ty==='g'?10:1)*coinMul();
  FX.burst(x,y,crit?40:ty!=='n'?22:12,o.h,G.fev.on||crit||ty==='r');
  if(src==='tap'||Math.random()<.3)FX.coinFly(x,y,crit?5:ty==='g'?4:1);
  SFX.pop(G.combo);if(src==='tap'){if(crit)hx(G.fev.on||G.combo>=100?'crit2':'crit');else if(hxK()>=1)vibL(7)}
  if(src==='tap'||crit||pts>1e3)sayPts(pts,x,y,crit);
  if(crit){say('CRITICAL!!',x,y-40,'#ff2e88',30);FX.shake(10);FX.flash(.22,'#fff');G.hs=.06;SFX.crit();if(G.fev.on||G.combo>=100)FX.lines(.35,'#ffe600',x,y)}
  fevGain((crit?16:4.2)*(src==='tap'?1:.4));
  comboTier();UI.comboBump();
  if(burst)colorBurst(o.c,x,y);
  if(src==='tap'){
    if(crit&&rs('wave')>0){const n=popNear(x,y,Math.floor(rs('wave')),'wave',o.r*4.2);if(n)FX.ring(x,y,1,'#ffe600',false,o.r*3)}
    if(rs('spark')>0&&Math.random()<rs('spark')){const n=popNear(x,y,2,'spark',o.r*3.2);FX.ring(x,y,1,'#9dffb0',false,o.r*2.6);FX.burst(x,y,14,110,false,.7);if(n)SFX.pop(4)}
  }
  switch(ty){
    case 'g':G.golds++;addHold(x,y);if(!S.tut.gold){S.tut.gold=1;after(.4,()=>banner2('金★で右上のスロットが回る! 777でJACKPOT'))}break;
    case 't':{if(addTime(2,x,y-30))SFX.time();break}
    case 'c':{const v=25*coinMul()*(1+Math.min(4,G.combo/50))*(1+rs('coinOrb'));G.coins+=v;FX.coinFount(x,y,14);FX.coinFly(x,y,8);say('+'+fmt(v)+'コイン',x,y-36,'#ffd54a',24);SFX.coinBag();break}
    case 'm':G.gems++;say('+1 ジェム!!',x,y-36,'#ff7ac0',28);FX.sparkle(x,y,24,'#ff9ad0');SFX.gem();vib([20,30,60]);break;
    case 'b':G.bombs++;bombExplode(x,y,o);break;
    case 'x':boostGet(x,y);break;
    case 'f':freezeGet(x,y);break;
    case 'l':boltChain(x,y);break;
    case 'q':mystery(x,y);break;
    case 'r':allClear(x,y);break;
    case 's':starCatch(x,y);break;
  }
}
/* pop up to n orbs near (x,y) — the shock waves of 衝撃波 and 誘爆 */
function popNear(x,y,n,src,rad){
  const L=orbs.filter(q=>!q.ch&&q.ty!=='s'&&Math.hypot(q.x-x,q.y-y)<rad).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,n);
  L.forEach((q,i)=>after(.05+i*.05,()=>{if(!orbs.includes(q)||G.phase!=='play')return;removeOrb(q);FX.bolt(x,y,q.x,q.y);hit(q,src)}));
  return L.length;
}
function colorBurst(c,x,y){
  const col=COLORS[c];G.bursts++;G.cn=0;G.cc=-1;if(rs('colorRain')>0)G.cRain={c,t:4};
  banner('COLOR BURST!!',col.c,2);FX.ring(x,y,3,col.c,true);FX.lines(.7,col.c,x,y);UI.scorePop();FX.flash(.3,col.c);FX.shake(14);SFX.burst();hx('burst');
  fevGain(12*(1+(G.R.burstFev||0)));
  let list=orbs.filter(q=>q.ty==='n'&&q.c===c);
  if(G.R.rainbowBurst)list=list.concat(orbs.filter(q=>q.ty==='n'&&q.c!==c&&Math.random()<.4));
  list.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));G.stB+=list.length+1;
  list.forEach((q,k)=>after(.03+k*.03,()=>{if(!orbs.includes(q)||G.phase!=='play')return;removeOrb(q);FX.bolt(x,y,q.x,q.y);hit(q,'burst')}));
  if(G.R.allColor)after(.25+list.length*.03,()=>{if(G.phase==='play')allClear(x,y)});
  if(rs('burstInf')>0)say('インフレ +'+Math.round(rs('burstInf')*(list.length+1)*100)+'%',x,y-70,'#9ff',22);
  if(!S.tut.burst){S.tut.burst=1;after(.6,()=>banner2('同じ色の玉がまとめて割れた!'))}
}
function comboTier(){
  if(G.combo>0&&G.combo%50===0){G.stC++;if(rs('cInf')>0){banner2(G.combo+'コンボ!! スコア +'+Math.round(rs('cInf')*100)+'%（合計 +'+Math.round(rs('cInf')*G.stC*100)+'%）');FX.lines(.4,'#ff9ad0')}}
  for(const t of COMBO_TIERS)if(G.combo===t[0]){banner(t[1],t[2]==='rbw'?'#fff':t[2],2);SFX.level();hx('combo',t[0]);if(t[0]>=50)FX.lines(t[0]>=100?.8:.45,t[2]==='rbw'?'#fff':t[2]);if(t[0]>=100){FX.confetti(t[0]>=500?220:80);FX.flash(.35,'#fff')}bgmInt(intensity());break}
  if(G.combo>1000&&G.combo%100===0){banner(G.combo+' COMBO!!','#fff',2);FX.confetti(100);hx('combo',500)}
}
function comboFinish(){
  if(G.combo>=10){const b=flatPts(G.combo*G.combo*3);G.score+=b;banner2(G.combo+'コンボ完走!! +'+fmt(b));SFX.level()}
  G.combo=0;G.comboT=0;bgmInt(0);
}
function addTime(sec,x,y,free){if(!free){sec=Math.min(sec,EXTMAX+(G.R.thief?20:0)-G.ext);if(sec<=0)return 0;G.ext+=sec}G.time+=sec;if(G.time>G.tmax)G.tmax=G.time;say('+'+trimZ(sec.toFixed(1))+'秒',x==null?W/2:x,y==null?H*.55:y,'#22e5ff',30);return sec}
function loseTime(sec,x,y){G.time=Math.max(1,G.time-sec);say('-'+sec+'秒',x==null?W/2:x,y==null?H*.55:y,'#ff5a5a',30)}
/* ---------- special orbs ---------- */
function bombExplode(x,y,o){
  const R=o.r*3.2*(1+rs('bombR'));
  FX.ring(x,y,2,'#ffb199',false,R);FX.burst(x,y,40,20,false,1.4);FX.shake(16);FX.flash(.28,'#ffb199');SFX.bomb();hx('bomb');
  G.stX++;if(rs('blastInf')>0&&G.stX%10===0)say('破壊 +'+Math.round(rs('blastInf')*100)+'%（×'+trimZ((1+rs('blastInf')*G.stX/10).toFixed(1))+'）',x,y-80,'#9dffb0',22);
  if(G.bombChainT>0)G.bombChain++;else G.bombChain=1;G.bombChainT=.9;if(G.bombChain>G.maxBombChain)G.maxBombChain=G.bombChain;
  if(G.bombChain>=2)say('CHAIN ×'+G.bombChain,x,y-50,'#ffb199',30);
  for(const q of orbs){if(q.ty==='s'||q.ch)continue;const d=Math.hypot(q.x-x,q.y-y);if(d<R+q.r*.5)after(.04+d/1800,()=>{if(!orbs.includes(q)||G.phase!=='play')return;removeOrb(q);hit(q,'bomb')})}
  const b=G.boss;if(b&&b.st==='fight'&&Math.hypot(b.x-x,b.y-y)<R+b.r)bossDamage(5*(1+rs('bossDmg')),b.x,b.y,false);
}
function boostGet(x,y){G.boost.m=G.boost.t>0?Math.min(8,G.boost.m*2):2;G.boost.t=6+rs('boostT');banner2('BOOST ×'+G.boost.m+'!!');FX.ring(x,y,2,'#e07aff');SFX.boost();vib(30)}
function freezeGet(x,y){G.freezeT=Math.min(6,Math.max(G.freezeT,0)+4);banner('TIME STOP!!','#9fe8ff',2);FX.ice(x,y,40);FX.flash(.4,'#bff');SFX.freeze();vib([30,30,30])}
function boltChain(x,y){
  const n=5+Math.floor(rs('boltN'));let px=x,py=y;const used=new Set(),seq=[];
  for(let i=0;i<n;i++){let best=null,bd=1e9;for(const q of orbs){if(used.has(q)||q.ty==='s'||q.ch)continue;const d=Math.hypot(q.x-px,q.y-py);if(d<bd){bd=d;best=q}}if(!best)break;used.add(best);seq.push([px,py,best]);px=best.x;py=best.y}
  SFX.zap();FX.flash(.2,'#fff6a0');G.stX++;if(rs('blastInf')>0&&G.stX%10===0)say('破壊 +'+Math.round(rs('blastInf')*100)+'%',x,y-80,'#9dffb0',22);
  seq.forEach(([ax,ay,q],i)=>after(.06*(i+1),()=>{if(!orbs.includes(q)||G.phase!=='play')return;FX.bolt(ax,ay,q.x,q.y);SFX.zap();removeOrb(q);hit(q,'bolt')}));
  const b=G.boss;if(b&&b.st==='fight'){after(.06*(seq.length+1),()=>{if(G.boss===b&&b.st==='fight'){FX.bolt(px,py,b.x,b.y);bossDamage(4*(1+rs('bossDmg')),b.x,b.y,false)}})}
}
function allClear(x,y){
  banner('ALL CLEAR!!!',null,2);FX.flash(.5,'#fff');FX.shake(18);SFX.event();vib([30,30,30,30,30,30,120]);
  const list=orbs.filter(q=>q.ty!=='r'&&q.ty!=='s'&&!q.ch).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  list.forEach((q,k)=>after(.04+k*.035,()=>{if(!orbs.includes(q)||G.phase!=='play')return;removeOrb(q);hit(q,'all')}));
}
function starCatch(x,y){G.stars++;banner('流れ星キャッチ!!','#ffe600',2);FX.sparkle(x,y,50,'#fff6a0');FX.flash(.5,'#fff6a0');SFX.gem();addHold(x,y,{boost:3});vib([40,30,80])}
const MYST=[
  ['保留 +3',(x,y)=>{for(let i=0;i<3;i++)addHold(x,y,{silent:i>0})}],
  ['FEVER突入',()=>{if(!G.fev.on)feverStart();else fevAdd(100)}],
  ['ボム祭り',()=>{for(let i=0;i<6;i++)spawnOrb(unl('bomb')?'b':'g')}],
  ['コイン大放出',(x,y)=>{const v=300*coinMul();G.coins+=v;FX.coinFount(x,y,40);FX.coinFly(x,y,12);say('+'+fmt(v)+'コイン',x,y-40,'#ffd54a',28)}],
  ['時間 +5秒',(x,y)=>addTime(5,x,y-40)],
  ['ALL CLEAR',(x,y)=>allClear(x,y)],
  ['BOOST ×4',()=>{G.boost.m=Math.max(4,G.boost.m);G.boost.t=8+rs('boostT')}],
  ['激アツ保留',(x,y)=>addHold(x,y,{boost:3.6})],
];
function mystery(x,y){
  const out=pick(MYST);let n=0;const N=11;
  const step=()=>{n++;banner2(n<N?pick(MYST)[0]:'▶ '+out[0]+' ◀');SFX.roul();if(n<N)after(.05+n*.012,step);else{SFX.big();FX.flash(.3,'#c9a6ff');out[1](x,y)}};step();
}
/* ---------- choice events (in-world, no pause) ---------- */
function chOrb(ty,x,y,extra){const r=W>700?54:46;const o=Object.assign({x,y,r,ty,c:0,h:45,age:0,life:7,vx:0,vy:0,ph:rand(0,6),ch:true,gid:G.gid},extra);orbs.push(o);return o}
function rollChest(t){const C=CHESTS[t];if(C.dud&&Math.random()<C.dud*(G.R.chestLuck?.4:1))return{k:'dud',a:.5};const it=wpick(C.pool,a=>a[2]);return{k:it[0],a:it[1]*(G.R.chestLuck?1.5:1)}}
function chestCoin(a){return 40*coinMul()*a*(1+G.lv*.15)}
function chestLabel(rw){const a=rw.a;switch(rw.k){case 'coin':return '+'+fmt(chestCoin(a))+'コイン';case 'hold':return '保留 +'+Math.round(a);case 'fev':return 'FEVER +'+Math.round(a)+'%';case 'time':return '時間 +'+Math.round(a)+'秒';case 'boost':return 'BOOST ×'+Math.round(a);case 'hot':return '激アツ保留!!';case 'perk':return '強化 +1!!';case 'gem':return 'ジェム +'+Math.round(a);case 'all':return 'ALL CLEAR!!';case 'dud':return 'ハズレ… +'+fmt(chestCoin(a))+'コイン'}return ''}
function applyChest(rw,x,y){const a=rw.a;switch(rw.k){
  case 'coin':{const v=chestCoin(a);G.coins+=v;FX.coinFount(x,y,24);FX.coinFly(x,y,8);break}
  case 'hold':for(let i=0;i<Math.round(a);i++)addHold(x,y,{silent:i>0});break;
  case 'fev':fevAdd(a);break;
  case 'time':addTime(Math.round(a),x,y-60);break;
  case 'boost':G.boost.m=Math.max(G.boost.m,Math.round(a));G.boost.t=7+rs('boostT');break;
  case 'hot':addHold(x,y,{boost:3.6});break;
  case 'perk':G.pend.push('chest');G.pkWait=Math.max(G.pkWait,.7);break;
  case 'gem':G.gems+=Math.round(a);FX.sparkle(x,y,24,'#ff9ad0');break;
  case 'all':allClear(x,y);break;
}}
function spawnChests(){
  G.gid++;const xs=[.2,.5,.8],order=['wood','silver','gold'].sort(()=>Math.random()-.5);
  order.forEach((t,i)=>chOrb('k',W*xs[i],midY()+(i===1?-26:22),{tier:t,rw:rollChest(t),lab:CHESTS[t].lab}));
  if(!S.tut.chest){S.tut.chest=1;after(1,()=>banner2('木は確実・金は大当たりかハズレ!?'))}
}
function spawnAngel(){G.gid++;chOrb('a',W*.28,midY(),{lab:'安全'});chOrb('d',W*.72,midY(),{lab:'ハイリスク'})}
function spawnGreed(){G.gid++;chOrb('y',W*.5,midY(),{gi:0,gt:.62,life:99,lab:'タップで回収!'})}
function greedBoom(o){FX.burst(o.x,o.y,50,300,true,1.4);FX.ring(o.x,o.y,2,'#ff3b3b');FX.shake(18);SFX.bomb();vib(120);banner2('BOOM!! 欲張りすぎた…')}
function fevAdd(v){const need=fevNeed();G.fev.g=Math.min(need,G.fev.g+v);if(G.fev.g>=need){if(!G.fev.on)feverStart();else feverUp()}}
function choicePick(o){
  G.combo++;G.comboT=comboWin();if(G.combo>G.maxCombo)G.maxCombo=G.combo;
  const sib=orbs.filter(q=>q.ch&&q.gid===o.gid);
  if(o.ty==='k'){
    G.chests++;
    for(const q of sib){removeOrb(q);say(chestLabel(q.rw),q.x,q.y-q.r-12,'#b8a8d8',17,{life:1.8,vy:-18});FX.burst(q.x,q.y,10,40,false,.5)}
    FX.burst(o.x,o.y,40,45,true,1.2);FX.ring(o.x,o.y,2,CHESTS[o.tier].c);
    if(o.tier==='gold')G.risks++;
    if(o.rw.k==='dud'){const v=chestCoin(o.rw.a);G.coins+=v;banner2('ハズレ… +'+fmt(v)+'コイン');SFX.coin();say('ハズレ…',o.x,o.y-56,'#b8a8d8',26,{life:1.2})}
    else{const l=chestLabel(o.rw);applyChest(o.rw,o.x,o.y);banner2(CHESTS[o.tier].n+' → '+l);SFX.chest();if(o.tier==='gold'){SFX.big();FX.flash(.4,'#ffe066')}hx('chest',o.tier);say(l,o.x,o.y-56,'#ffe600',28,{life:1.5})}
    return;
  }
  if(o.ty==='a'||o.ty==='d'){
    for(const q of sib){removeOrb(q);FX.burst(q.x,q.y,12,q.ty==='a'?50:350,false,.5)}
    if(o.ty==='a'){addHold(o.x,o.y);fevAdd(30);const v=60*coinMul();G.coins+=v;banner2('天使の加護: 保留+1・FEVER+30%');FX.sparkle(o.x,o.y,40,'#fff6c0');SFX.angel()}
    else{G.risks++;
      if(Math.random()<.4+(G.R.chestLuck?.1:0)){G.devilWin++;addHold(o.x,o.y,{res:'jp',col:5});const p=flatPts(5000);G.score+=p;banner('悪魔の取引 成立!!','#ff2e88',3);banner2('JACKPOT確定の虹保留!!');FX.flash(.6,'#ff2e88');SFX.devil(true);vib([80,40,160])}
      else{loseTime(6,o.x,o.y-50);G.combo=0;banner('魂を取られた…','#b8a8d8',2);FX.shake(20);SFX.devil(false);vib(200)}}
    return;
  }
  if(o.ty==='y'){
    const m=GREED[o.gi||0];if(m>G.greedMax)G.greedMax=m;if(m>=10)G.risks++;
    const v=30*coinMul()*m,p=flatPts(200*m);G.coins+=v;G.score+=p;
    FX.coinFount(o.x,o.y,Math.min(80,10+m));FX.coinFly(o.x,o.y,Math.min(12,2+m/4));say('×'+m+' GET!! +'+fmt(v)+'コイン',o.x,o.y-56,'#ffe600',Math.min(40,24+m/4),{life:1.5});
    if(m>=10)addHold(o.x,o.y);if(m>=24)addHold(o.x,o.y,{boost:3});if(m>=80)addHold(o.x,o.y,{res:'jp',col:5});
    banner(m>=24?'欲張り大成功!!':'回収!!','#ffe600',m>=24?3:2);SFX.big();vib([30,30,m>=24?160:60]);FX.flash(Math.min(.8,.15+m/100),'#ffe600');
  }
}
/* ---------- fever ---------- */
/* gauge needed for the next step: 100, and with ∞FEVER past ULTRA ×6 every level */
function fevNeed(){const F=G.fev;return F.on&&F.lv>=3&&F.ul&&rs('fevInf')>0?100*Math.pow(6,F.lv-3):100}
function fevGain(v){
  let m=1+rs('fgain');if(G.fev.on)m*=.25*(1+(G.R.superF||0));
  const need=fevNeed();G.fev.g=Math.min(need,G.fev.g+v*m);
  if(G.fev.g>=need){if(!G.fev.on)feverStart();else feverUp()}
}
function fevDur(){return (8+rs('fever'))*(1+rs('feverP'))}
function feverStart(quiet){
  const F=G.fev;F.on=true;F.lv=1;F.ul=false;F.dur=fevDur();F.t=F.dur;F.g=0;G.fevers++;if(G.fevTop<1)G.fevTop=1;
  addTime(Math.max(1,5-Math.floor(G.fevers/2))+rs('fevT'),W/2,H*.6);
  FX.lines(1,'#fff');UI.scorePop();
  if(!quiet)banner('FEVER!!!!',null,3);if(!S.tut.fev){S.tut.fev=1;after(.8,()=>banner2('FEVER中は空振りしてもコンボが切れない!'))}FX.flash(.7,'#fff');FX.shake(20);FX.confetti(90);SFX.fever(1);hx('fever',1);
  if(!G.jp)bgm('fever');UI.fever();
}
function feverUp(quiet){
  const F=G.fev,inf=rs('fevInf')>0;
  if(F.lv<3){F.lv++;if(F.lv===2)G.superF++;else G.ultraF++;if(!quiet)banner(F.lv===2?'SUPER FEVER!!!!':'ULTRA FEVER!!!!!',F.lv===2?'#22e5ff':'#ff2e88',3);FX.lines(1,F.lv===2?'#9ff':'#ff9ad0');addTime(2,W/2,H*.6);SFX.fever(F.lv);FX.flash(.8,'#fff');FX.shake(26);FX.confetti(140);hx('fever',F.lv)}
  else if(F.ul&&inf){F.lv++;F.dur=fevDur();F.t=F.dur;
    if(!quiet){banner(fevName(F.lv)+'!!!!',F.lv>=9?'#fff':'#ffe600',3);banner2('FEVER倍率 ×'+fmt(fevLvMul(F.lv)));FX.lines(1,'#fff');FX.flash(.9,'#fff');FX.shake(30);FX.confetti(160);SFX.fever(3);hx('fever',3)}}
  if(F.lv>G.fevTop)G.fevTop=F.lv;
  if(F.lv<3||!F.ul){F.dur=fevDur();F.t=F.dur;F.ul=F.lv>=3}else if(!inf)F.t=Math.min(F.dur,F.t+1);F.g=0;UI.fever();
}
function feverEnd(){const F=G.fev;F.on=false;F.lv=0;F.g=0;F.t=0;if(!G.jp)bgm(G.boss&&G.boss.st!=='dead'?'boss':'game');UI.fever()}
/* ---------- holds / slot ---------- */
function rollRes(boost){
  boost=boost||1;let pJ;
  if(G.kOn)pJ=clamp(.1+rs('jp')*.2,0,.16);else pJ=clamp((Math.min(JP_CAP,.04+ms('jp'))+G.md.jp+(G.R.jp||0))*G.M.jp*boost,0,.6);
  const pT=clamp((.22+rs('triple'))*(boost>1?1.3:1),0,.5),pP=.3,r=Math.random();
  return r<pJ?'jp':r<pJ+pT?'tri':r<pJ+pT+pP?'pair':'miss';
}
function rollResLuck(boost){let r=rollRes(boost);const L=Math.floor(rs('luck'));for(let i=0;i<L;i++)if(Math.random()<.5){let r2=rollRes(boost);if(r2==='jp'&&!G.kOn)r2='tri';if(RESV[r2]>RESV[r])r=r2}return r}
function holdCol(res){
  const t={jp:[[5,.12],[4,.33],[3,.35],[2,.15],[0,.05]],tri:[[4,.1],[3,.3],[2,.35],[1,.2],[0,.05]],pair:[[3,.03],[2,.15],[1,.4],[0,.42]],miss:[[2,.03],[1,.15],[0,.82]]}[res];
  let x=Math.random();for(const [c,p] of t){x-=p;if(x<0)return c}return 0;
}
function addHold(x,y,o){
  o=o||{};
  if(G.holds.length>=holdMax()||G.lastChance){const b=flatPts(150);G.score+=b;say('保留MAX +'+fmt(b),x,y-40,'#ffe600',22);return false}
  const res=o.res||rollResLuck(o.boost);const col=o.col!=null?o.col:holdCol(res);let shown=col;
  if(o.col==null&&col>=2&&Math.random()<.4)shown=Math.max(0,col-1-(Math.random()<.3?1:0));
  G.holds.push({res,col,shown});
  if(!o.silent){SFX.hold(shown);hx('hold',shown);if(shown>=3)say(HOLD_NAME[shown]+'保留!!',x,y-40,HOLD_C[shown],28);else if(G.spin||G.jp)say('保留+1',x,y-40,'#ffe600',22)}
  UI.holds();return true;
}
function reelsFor(res){
  if(res==='jp')return['7','7','7'];
  if(res==='tri'){const s=pick(SY.slice(1));return[s,s,s]}
  if(res==='pair'){const s=pick(SY);let o;do{o=pick(SY)}while(o===s);return[s,s,o]}
  const a=pick(SY);let b;do{b=pick(SY)}while(b===a);return[a,b,pick(SY)];
}
function startSpin(){
  const hd=G.holds[0];
  if(G.kOn&&!hd.kr){hd.kr=true;const nr=rollResLuck();if(RESV[nr]>RESV[hd.res]){hd.res=nr;const nc=holdCol(nr);if(nc>hd.col)hd.col=nc}}
  if(hd.shown<hd.col){hd.shown=hd.col;UI.holds(true);SFX.holdUp(hd.col);hx('holdUp',hd.col);say(HOLD_NAME[hd.col]+'保留に変化!!',W-90,TOP+20,HOLD_C[hd.col],24);if(hd.col>=4)FX.flash(.3,'#fff');G.spin={pre:true};after(.55,()=>{if(G.spin&&G.spin.pre)G.spin=null});return}
  G.holds.shift();UI.holds();G.spins++;if(G.kOn)G.kakuhen=Math.max(0,G.kakuhen-1);
  const res=reelsFor(hd.res),reach=res[0]===res[1];
  let type='norm';
  if(hd.res==='jp')type=hd.col>=4&&Math.random()<.35?'all':Math.random()<.6?'sp':'norm';
  else if(hd.res==='tri')type=Math.random()<.4?'sp':'norm';
  else if(hd.res==='pair')type=Math.random()<.15?'sp':'norm';
  const sp={hd,res,reach,type,stop:[false,false,false],shown:['7','7','7'],done:false};G.spin=sp;UI.slotStart(sp);
  const fin=()=>{if(sp.done||G.spin!==sp)return;sp.done=true;UI.push(false);
    if(type==='all'){for(let i=0;i<3;i++){sp.stop[i]=true;sp.shown[i]='7'}SFX.reelStop(2)}else reelStop(sp,2);slotPay(sp)};
  sp.fin=fin;
  const sf=G.lastChance?.6:1;
  if(type==='all'){after(.25,()=>{UI.slotMsg('全回転!!!','all');SFX.reach(true);FX.flash(.5,'#fff');hx('allspin')});after(.6,()=>{if(!sp.done)UI.push(true)});after(2*sf,fin);return}
  after(.32*sf,()=>reelStop(sp,0));
  after(.6*sf,()=>{reelStop(sp,1);if(reach){UI.slotMsg(type==='sp'?'SPリーチ!!':res[0]==='7'?'激アツ!!!':'リーチ!',type==='sp'?'sp':'reach');SFX.reach(type==='sp');if(type==='sp'){const hb=()=>{if(sp.done||G.spin!==sp)return;hx('beat');after(.6,hb)};hb()}else hx('reach');if(type==='sp')after(.3,()=>{if(!sp.done)UI.push(true)})}});
  after((reach?(type==='sp'?2.5:1.35):.85)*sf,fin);
}
function pushPress(){
  const sp=G.spin;if(!G.on||G.paused||G.phase!=='play'||!sp||!sp.fin||sp.done)return;
  const [sx,sy]=slotPos();FX.flash(.7,'#fff');FX.shake(18);SFX.push();hx('push');say('ドンッ!!',sx,sy+36,'#fff',34);sp.fin();
}
function reelStop(sp,i){sp.stop[i]=true;sp.shown[i]=sp.res[i];SFX.reelStop(i);hx('reel')}
function slotPos(){const r=$('ms').getBoundingClientRect();return[r.left+r.width/2,r.bottom+10]}
function slotPay(sp){
  const hd=sp.hd,[sx,sy]=slotPos();let msg='',cls='';
  if(hd.res==='miss'){const p=flatPts(300);G.score+=p;msg='+'+fmt(p);SFX.click()}
  else if(hd.res==='pair'){const p=Math.max(flatPts(1500),popVal())*(1+rs('dbl'));G.score+=p;G.coins+=15*coinMul();fevGain(8);msg='あたり +'+fmt(p);SFX.small();hx('pair');FX.coinFly(sx,sy,4);say('+'+fmt(p),sx,sy+14,'#ffe600',24)}
  else if(hd.res==='tri'){G.tris++;const p=Math.max(flatPts(6000),popVal()*4)*(1+rs('dbl'));if(rs('jpBoost')>0&&G.boost.m<=2){G.boost.m=2;G.boost.t=Math.max(G.boost.t,4+rs('boostT'))}G.score+=p;G.coins+=80*coinMul();fevGain(25);msg='大当たり!!';cls='win';
    banner('大当たり!! +'+fmt(p),'#ffe600',2);FX.flash(.35,'#ffd000');FX.lines(.5,'#ffd000');UI.scorePop();FX.shake(12);FX.ring(sx,sy,2,'#ffe600');FX.coinFount(W/2,H*.8,40);FX.coinFly(sx,sy,8);FX.confetti(60);SFX.big();hx('tri')}
  else{msg='JACKPOT!!!';cls='win';jpStart()}
  UI.slotEnd(msg,cls);
  if(G.kOn&&G.kakuhen<=0&&hd.res!=='jp')kakuhenEnd();
  after(hd.res==='jp'?.5:hd.res==='tri'?.9:.3,()=>{if(G.spin===sp)G.spin=null});
}
const JP_CAP=.06;
function kakuN(){return Math.min(5,3+Math.floor(rs('kakuhenN')))}
function kakuhenEnd(){G.kOn=false;banner2('確変終了… '+G.ren+'連チャン!!');if(G.ren>G.maxRen)G.maxRen=G.ren;G.ren=0;UI.kk()}
/* ---------- JACKPOT ---------- */
function jpStart(){
  G.stJ++;const wasOn=G.fev.on;if(!wasOn)feverStart(true);
  const base=Math.max(flatPts(30000),popVal()*10)*(1+rs('jpPay')+rs('dbl'));G.jps++;G.frozen++;G.ren=G.kOn?G.ren+1:1;if(G.ren>G.maxRen)G.maxRen=G.ren;
  const J={base,cur:0,st:1};G.jp=J;const pc=.55+rs('mul');while(J.st<TOT.length&&Math.random()<pc-(J.st-1)*.1)J.st++;
  FX.flash(1.1,'#fff');FX.shake(34);FX.ring(W/2,H*.4,4,'#fff6a0',true);FX.lines(1,'#ffe600');hx('jpHit');SFX.jpHit();bgm('jp');
  if(wasOn&&G.fev.lv<3)feverUp(true);
  UI.jpShow(G.ren);
  for(let i=0;i<7;i++)after(i*.08,()=>{SFX.jpLetter(i);FX.shake(8)});
  after(.6,()=>SFX.jpFan());
  after(1,()=>{hx('jpRoll');tween(.8,k=>UI.jpNum(J.base*ease(k)),()=>{J.cur=J.base;FX.shake(12);tone(55,.3,'sine',.45,0,.5);jpStage(1)})});
}
function jpStage(i){
  const J=G.jp;if(i>=J.st){jpFinale();return}
  after(.3,()=>{
    const mu=TOT[i],mx=mu===100;UI.jpStamp(mx?'MAX ×100!!!!':i===1?'まだまだ!! ×'+mu:'×'+mu+'!!',mx);
    FX.flash(mx?1.2:.7,i>2?'#ff2e88':'#fff');FX.shake(mx?50:22+i*4);FX.lines(mx?1:.6+i*.1,mx?'#ff9ad0':'#fff');FX.ring(W/2,H*.45,mx?6:3,i>2?'#ff2e88':'#22e5ff',true);FX.coinFount(W/2,H*.85,mx?140:40+i*15);FX.confetti(mx?300:70+i*20);if(mx)hx('jpMax');else hx('jpStep',i);SFX.jpStep(i,mx);
    const from=J.cur,to=J.base*mu;after(.25,()=>tween(mx?1.4:.65,k=>UI.jpNum(from+(to-from)*ease(k)),()=>{J.cur=to;FX.shake(12);jpStage(i+1)}));
  });
}
function jpFinale(){
  const J=G.jp,mul=TOT[J.st-1];if(mul>G.maxMul)G.maxMul=mul;G.score+=J.cur;
  const c=30*mul*coinMul()*(1+rs('jpPay'));G.coins+=c;const gm=(mul>=100?4:mul>=20?1:0);G.gems+=gm;
  FX.flash(1,'#fff');FX.shake(40);FX.ring(W/2,H*.45,5,'#ffe600',true);FX.coinFount(W/2,H*.85,90);FX.coinFly(W/2,H*.4,12);FX.confetti(200);hx('jpEnd');SFX.rankUp();UI.scorePop();
  if(G.R.thief)addTime(4,W/2,H*.62);
  let msg;
  if(G.kOn&&Math.random()<Math.min(.5,.36+rs('kakuhen')*.5)){G.kakuhen=kakuN();msg='確変継続!! '+G.ren+'連チャン'}
  else if(G.kOn){msg=G.ren+'連チャンで確変終了!!';J.end=true}
  else if(Math.random()<Math.min(.4,.22+rs('kakuhen'))){G.kOn=true;G.kakuhen=kakuN();J.ent=true;msg='確変突入!!!';after(.75,()=>hx('kaku'))}
  else msg=G.fev.on?'FEVER続行!!':'おめでとう!!';
  UI.jpEnd(msg,'+'+fmt(c)+'コイン  +'+gm+'ジェム');
  if(G.kOn&&!J.end){for(let i=0;i<12;i++)tone(500+i*80,.1,'square',.05,.4+i*.07)}
  after(2,()=>{UI.jpHide();G.frozen=Math.max(0,G.frozen-1);G.jp=null;bgm(G.fev.on?'fever':G.boss?'boss':'game');
    if(rs('jpBoost')>0){G.boost.m=Math.max(G.boost.m,4);G.boost.t=Math.max(G.boost.t,8+rs('boostT'));banner2('JPブースト!! BOOST ×'+G.boost.m);SFX.boost()}
    if(J.end&&G.kOn)kakuhenEnd();
    if(G.kOn){UI.kk();const nh=J.ent?2:1;for(let i=0;i<nh;i++)addHold(W-70,TOP,{silent:i>0})}});
}
/* ---------- boss ---------- */
function bossUpdate(g){
  const b=G.boss;
  if(!b){if(G.bossT<1e8&&!G.jp){G.bossT-=g;if(G.bossT<=0)bossSpawn()}return}
  b.age+=g;if(b.hf>0)b.hf=Math.max(0,b.hf-g*4);
  if(b.st==='warn'){if(b.age>=1.4){b.st='in';b.age=0;UI.warnHide()}return}
  if(b.st==='in'){b.y=lerp(-b.r,b.ty,ease(Math.min(1,b.age/.6)));if(b.age>=.6){b.st='fight';b.age=0}return}
  if(b.st==='fight'){
    const sm=G.freezeT>0?.3:1;b.tLeft-=g*sm;
    if(b.kind==='ghost'){b.tp-=g*sm;if(b.tp<=0){b.tp=2;FX.sparkle(b.x,b.y,14,'#c9a6ff');b.x=rand(b.r,W-b.r);b.y=rand(TOP+b.r*1.6+44,Math.max(TOP+b.r*1.6+45,H-BOT-b.r));FX.sparkle(b.x,b.y,14,'#c9a6ff')}}
    else{b.x+=b.vx*g*sm;b.y=clamp(b.y+Math.sin(T*1.5)*14*g,TOP+b.r*1.6+44,H-BOT-b.r);if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)}}
    if(b.tLeft<=0){b.st='flee';b.age=0;banner2(b.name+'に逃げられた…');SFX.miss()}
    return;
  }
  if(b.st==='flee'){b.y-=700*g;if(b.y<-b.r*2){G.boss=null;G.bossT=G.md.boss||1e9;if(!G.jp)bgm(G.fev.on?'fever':'game')}return}
  if(b.st==='dead'&&b.age>.8){G.boss=null;G.bossT=G.md.boss||1e9}
}
function bossSpawn(){
  const kind=BOSS_KINDS[G.bossN%4];G.bossN++;const lvl=G.bossN;
  const hp=Math.round(30*(1+G.t/45)*G.md.bossHp*(1+.25*(lvl-1))*(kind==='metal'?1.5:1));
  const r=clamp(Math.min(W,H)*.19,62,120);
  G.boss={kind,name:BOSS_NAME[kind],lvl,hp,mhp:hp,x:W/2,y:-r,ty:TOP+r*1.6+44,r,vx:(Math.random()<.5?-1:1)*rand(50,90),st:'warn',age:0,tLeft:12,hf:0,tp:2,lx:W/2,ly:H/2};
  UI.warn(BOSS_NAME[kind]+' Lv.'+lvl);SFX.warn();if(!S.tut.boss){S.tut.boss=1;after(1.6,()=>banner2('ボスを連打して倒せ! 制限時間12秒'))}vib([100,80,100,80,100]);
  if(!G.jp&&!G.fev.on)bgm('boss');
}
function bossHit(x,y){
  const b=G.boss;G.combo++;G.comboT=comboWin();G.pops++;G.lvp+=1;if(G.combo>G.maxCombo)G.maxCombo=G.combo;levelCheck();
  const crit=Math.random()<.06+rs('crit');if(crit){G.crits++;G.critStk+=rs('critInf')}
  const pts=calcPts(20,crit);G.score+=pts;G.coins+=2*coinMul();fevGain(crit?8:2.5);comboTier();UI.comboBump();
  FX.burst(x,y,crit?20:8,b.kind==='metal'?200:320,crit);FX.shake(crit?8:3);SFX.bossHit();if(crit)hx('crit');else vibL(10);sayPts(pts,x,y+24,crit);
  bossDamage((1+rs('bossDmg'))*(G.fev.on?1.5:1)*(crit?4:1),x,y,crit);
}
function bossDamage(d,x,y,crit){
  const b=G.boss;if(!b||b.st!=='fight')return;b.hp-=d;b.hf=1;b.lx=x;b.ly=y;
  say((crit?'CRIT ':'')+'-'+trimZ(d.toFixed(1)),x+rand(-20,20),y-30,crit?'#ffe600':'#ffb3b3',crit?26:18);
  if(b.hp<=0)bossDie();
}
function bossDie(){
  const b=G.boss;b.st='dead';b.age=0;G.bossK++;const rw=1+rs('bossRew');
  const p=Math.max(flatPts(8000),popVal()*10)*b.lvl*rw;G.score+=p;const c=150*b.lvl*coinMul()*(1+rs('bossCoin'))*rw;G.coins+=c;
  let gm=0;if(Math.random()<.2){gm=3;G.gems+=gm}
  banner('BOSS DEFEAT!!','#ffe600',3);after(.6,()=>banner2('撃破ボーナス +'+fmt(p)+(gm?'  +'+gm+'ジェム':'')));
  FX.flash(1,'#fff');FX.shake(40);FX.ring(b.x,b.y,5,'#ffe600',true);FX.lines(1,'#ffe600',b.x,b.y);UI.scorePop();FX.burst(b.x,b.y,90,40,true,2);FX.coinFount(b.x,b.y,60);FX.coinFly(b.x,b.y,12);FX.confetti(120);SFX.bossDie();vib([100,50,100,50,300]);
  for(let i=0;i<2;i++)addHold(b.x,b.y,{silent:i>0});fevGain(50);G.pend.push('boss');G.pkWait=Math.max(G.pkWait,1.2);
  if(b.kind==='split')for(let i=0;i<6;i++){const o=spawnOrb('g');o.x=clamp(b.x+Math.cos(i)*b.r,o.r,W-o.r);o.y=clamp(b.y+Math.sin(i)*b.r,TOP+o.r,H-BOT-o.r)}
  if(G.R.thief)addTime(4,b.x,b.y);
  if(!G.jp)bgm(G.fev.on?'fever':'game');
}
/* ---------- events ---------- */
function eventsUpdate(g){
  if(G.bonusT>0)G.bonusT-=g;if(G.coinRainT>0)G.coinRainT-=g;if(G.cRain.t>0)G.cRain.t-=g;if(G.bombRainT>0)G.bombRainT-=g;if(G.slowT>0)G.slowT-=g;if(G.bombChainT>0)G.bombChainT-=g;
  if(!G.md.events||G.lastChance)return;
  G.evT-=g;if(G.evT>0||G.jp||(G.boss&&G.boss.st!=='dead')||orbs.some(o=>o.ch))return;
  G.evT=rand(17,24)/G.md.events;
  const pool=EVENTS.filter(e=>!(e.ru&&!unl(e.ru))&&!(e.ru2&&!unl(e.ru2)));if(!pool.length)return;
  const e=wpick(pool,x=>x.w*(x.id==='chest'&&G.R.chestLuck?3:1));
  banner(e.n,'#22e5ff',2);after(.4,()=>banner2(e.d));SFX.event();
  switch(e.id){
    case 'chest':spawnChests();break;case 'angel':spawnAngel();break;case 'greed':spawnGreed();break;
    case 'bonus':G.bonusT=6;break;case 'coin':G.coinRainT=5;break;case 'seven':for(let i=0;i<3;i++)addHold(W-70,TOP,{silent:i>0});break;
    case 'star':spawnStar();break;case 'bomb':G.bombRainT=5;break;case 'slow':G.slowT=5;break;
  }
}
/* ---------- perks (tags / synergies / contracts) ---------- */
function perkPool(){return PERKS.filter(p=>!(p.max&&(G.perks[p.id]||0)>=p.max)&&!(p.r==='L'&&!ms('legend'))&&!(p.r==='X'&&!unl('contract'))&&!(p.ru&&!unl(p.ru)))}
function rollPerks(src,n){
  const pool=perkPool(),wt=perkW(src),out=[],e=G.eq;
  while(out.length<n&&pool.length){const p=pickPerk(pool,wt);out.push(p);pool.splice(pool.indexOf(p),1);if(p.r==='X')for(let i=pool.length-1;i>=0;i--)if(pool[i].r==='X')pool.splice(i,1)}
  /* SSR / UR: at least one perk of its attribute in every choice */
  if(e&&EQ[e.r].g&&out.length&&!out.some(p=>p.t===e.a)){const m=pool.filter(p=>p.t===e.a&&p.r!=='X');if(m.length)out[Math.floor(Math.random()*out.length)]=wpick(m,p=>wt[p.r])}
  return out;
}
function openPerk(){const src=G.pend.shift();G.phase='perk';const n=3+Math.floor(ms('choices'));G.pc={src,n,ch:rollPerks(src,n)};UI.perkShow(G.pc,false);SFX.perk();if(G.pc.ch.some(p=>p.r==='E'||p.r==='L'))SFX.epic();hx('perk',Math.max(...G.pc.ch.map(p=>({C:0,R:1,E:2,X:2,L:3})[p.r]||0)))}
function rerollPerk(){if(G.rerolls<=0||G.phase!=='perk')return;G.rerolls--;G.pc.ch=rollPerks(G.pc.src,G.pc.n);UI.perkShow(G.pc,true);SFX.ui()}
function applyPerk(p){
  switch(p.k){
    case 'now':addTime(p.v,W/2,H*.5,true);break;
    case 'miss':G.shields+=p.v;break;
    case 'jpGuar':addHold(W-70,TOP,{res:'jp',col:5});break;
    case 'x_blade':G.M.score*=2;G.R.comboP=(G.R.comboP||0)-.3;break;
    case 'x_back':G.M.score*=3;G.time=Math.max(3,G.time-10);say('-10秒',W/2,H*.5,'#ff5a5a',30);break;
    case 'x_devil':G.R.jp=(G.R.jp||0)+.1;G.R.hold=(G.R.hold||0)-2;UI.holds();break;
    case 'x_glut':G.M.spawn*=1.4;G.M.coin*=2;G.M.life*=.7;break;
    case 'x_gamble':G.R.dbl=(G.R.dbl||0)+3;G.M.gold*=.6;break;
    default:G.R[p.k]=(G.R[p.k]||0)+p.v;if(p.k2)G.R[p.k2]=(G.R[p.k2]||0)+p.v2;
  }
}
/* 共鳴: perks of the equipped item's attribute; every k of them the score multiplier steps up ×2, ×4, ×10, ×20 … */
function resK(){return G.eq?eqK(G.eq):0}
function gainPerk(p,quiet){
  G.perks[p.id]=(G.perks[p.id]||0)+1;applyPerk(p);if(p.r==='X'){G.contracts++;G.risks++}
  G.tags[p.t]=(G.tags[p.t]||0)+1;
  if(G.tags[p.t]>=3&&!G.syns.includes(p.t)){G.syns.push(p.t);applySyn(p.t,quiet)}
  if(G.eq&&p.t===G.eq.a){G.resN++;const L=Math.floor(G.resN/resK());if(L>G.resL){G.resL=L;if(!quiet)resUpFx(L)}}
}
function resUpFx(L){
  const c=ATTR[G.eq.a].c;
  after(.35,()=>{banner('共鳴 Lv.'+L+'!!',c,3);banner2(ATTR[G.eq.a].n+'の共鳴 スコア ×'+fmt(resMul(L)));FX.flash(.7,c);FX.lines(1,c);FX.ring(W/2,H*.45,4,c,true);FX.confetti(L>=3?200:120);SFX.syn();hx('syn')});
}
function applySyn(t,quiet){
  const R=G.R,M=G.M;
  switch(t){
    case 'combo':R.noMiss=1;break;
    case 'crit':R.crit=(R.crit||0)+.1;R.critx=(R.critx||0)+10;break;
    case 'fever':R.fevX2=1;break;
    case 'slot':R.luck=(R.luck||0)+1;R.jp=(R.jp||0)+.03;break;
    case 'blast':M.bomb*=2;R.bombR=(R.bombR||0)+.5;R.bolt=(R.bolt||0)+1;R.boltN=(R.boltN||0)+6;R.bossDmg=(R.bossDmg||0)+1;break;
    case 'coin':M.coin*=2;break;
    case 'color':R.rainbowBurst=1;break;
    case 'field':M.spawn*=1.3;R.lifeUp=(R.lifeUp||0)+.3;break;
  }
  if(quiet)return;
  const s=SYN[t];after(.4,()=>{banner('シナジー発動!!',TAGS[t][1],3);banner2(s.n+'：'+s.d);FX.flash(.6,TAGS[t][1]);FX.confetti(140);SFX.syn();hx('syn')});
}
function takePerk(p){
  if(G.phase!=='perk')return;gainPerk(p);UI.perkHide();G.phase='play';G.pkWait=.25;
  FX.flash(.4,PR[p.r].c);FX.confetti(p.r==='L'?160:p.r==='E'?100:40);SFX.pick(['C','R','E','L','X'].indexOf(p.r));hx('perk',({C:0,R:1,E:2,X:2,L:3})[p.r]||0);say(p.n+'!!',W/2,H*.45,'#ffe600',34);
}
/* ---------- finish ---------- */
function finishStart(){
  G.phase='fin';const cmb=G.combo;G.combo=0;UI.finShow();UI.push(false);FX.flash(1.2,'#fff');FX.shake(34);SFX.gong();hx('finish');bgm('');
  if(G.boss){FX.burst(G.boss.x,G.boss.y,40,300,true);G.boss=null}
  for(const o of orbs.filter(o=>o.ch)){removeOrb(o);FX.burst(o.x,o.y,10,40,false,.5)}
  const list=orbs.filter(o=>o.ty!=='s').sort((a,b)=>a.x-b.x);let bonus=0;
  const popAll=i=>{if(i>=list.length){afterPop();return}const o=list[i];removeOrb(o);const p=flatPts(50*(i+1));bonus+=p;G.score+=p;G.coins+=coinMul();
    FX.burst(o.x,o.y,18,o.h,true);FX.coinFly(o.x,o.y,1);say('+'+fmt(p),o.x,o.y,'#ffe600',20+Math.min(i,14));SFX.pop(i);vibL(8);UI.finSub('ラストボーナス +'+fmt(bonus));after(Math.max(.045,.11-i*.006),()=>popAll(i+1))};
  const afterPop=()=>{let d=0;
    if(cmb>=10){d=.7;after(.3,()=>{const b=flatPts(cmb*cmb*3);G.score+=b;UI.finSub(cmb+'コンボ完走 +'+fmt(b));FX.flash(.5,'#ff2e88');SFX.level()})}
    after(d+.4,()=>{finFW=1;FX.confetti(180);FX.flash(.8,'#fff');SFX.rankUp();after(1.9,()=>{finFW=0;runEnd()})})};
  after(1,()=>popAll(0));
}
function gradeT(mid,di){const T=GRADE_T[di]||GRADE_T[0],m=mid==='normal'?1:(MODES[mid].gm||MODES[mid].score);return T.map(x=>x*m)}
function gradeOf(sc){const T=gradeT(G.mid,G.di);for(let i=0;i<T.length;i++)if(sc>=T[i])return GRADES[i];return GRADES[GRADES.length-1]}
function runResults(){
  const sc=Math.floor(G.score),gr=gradeOf(sc),gi=GRADES.indexOf(gr),prod=Math.floor(RATE*gr[1]),sb=Math.floor(600*Math.sqrt(Math.max(.05,sc/gradeT(G.mid,G.di)[2]))*coinMul()),play=Math.floor(G.coins),total=play+sb+prod;
  earn(total);
  const gems=G.gems+gr[2]+(gi<=2&&G.mid==='normal'?DIFFS[G.di].gem:0)+Math.floor(ms('runGem'));S.gems+=gems;
  if(G.mid==='normal'){const k=G.di;if(sc>(S.bestD[k]||0))S.bestD[k]=sc;if(S.grD[k]==null||gi<S.grD[k])S.grD[k]=gi;}
  const xp=Math.floor((60+G.pops*.15+G.bossK*20+G.jps*8+G.fevers*6+G.maxCombo*.1+G.bursts*3)*ms('xpP')*G.md.xp*(G.bonusDay?2:1));
  const r0=S.rank,xp0=S.xp,st=S.stats;
  st.games++;st.pops+=G.pops;st.maxCombo=Math.max(st.maxCombo,G.maxCombo);st.jp+=G.jps;st.maxMul=Math.max(st.maxMul,G.maxMul);st.maxRen=Math.max(st.maxRen,G.maxRen);st.bosses+=G.bossK;st.fevers+=G.fevers;st.superF+=G.superF;st.ultraF+=G.ultraF;
  st.playTime+=G.t;st.totalScore+=sc;st.bestScore=Math.max(st.bestScore,sc);st.maxBombChain=Math.max(st.maxBombChain,G.maxBombChain);st.crits+=G.crits;st.golds+=G.golds;st.bombs+=G.bombs;st.spins+=G.spins;st.tris+=G.tris;st.stars+=G.stars;st.bestRunCoins=Math.max(st.bestRunCoins,total);
  st.resMax=Math.max(st.resMax||0,G.resL);st.fevMax=Math.max(st.fevMax||0,G.fevTop);
  st.bursts+=G.bursts;st.chests+=G.chests;st.greedMax=Math.max(st.greedMax,G.greedMax);st.devilWin+=G.devilWin;st.syn+=G.syns.length;st.synMax=Math.max(st.synMax,G.syns.length);st.contracts+=G.contracts;
  const best0=S.best[G.mid]||0,nb=sc>best0;if(nb)S.best[G.mid]=sc;S.played[G.mid]=1;
  misEvent('games',1);misEvent('pops',G.pops);misEvent('combo',G.maxCombo);misEvent('score',sc);misEvent('fever',G.fevers);misEvent('spin',G.spins);misEvent('gold',G.golds);misEvent('crit',G.crits);
  if(G.jps)misEvent('jp',G.jps);if(G.bossK)misEvent('boss',G.bossK);if(G.bombs)misEvent('bomb',G.bombs);if(G.tris)misEvent('tri',G.tris);if(G.bursts)misEvent('burst',G.bursts);if(G.chests)misEvent('chest',G.chests);if(G.risks)misEvent('risk',G.risks);
  addXP(xp);checkAch();saveNow();
  return{sc,gr:gr[0],gi,di:G.di,nb,best0,play,sb,prod,prodSec:gr[1],total,gems,xp,r0,xp0,mid:G.mid,maxCombo:G.maxCombo,pops:G.pops,jps:G.jps,bossK:G.bossK,fevers:G.fevers,maxMul:G.maxMul,lv:G.lv,bursts:G.bursts,
    perks:Object.assign({},G.perks),syns:G.syns.slice(),bless:G.bless,bonusDay:G.bonusDay,eq:G.eq?G.eq.id:null,resL:G.resL,resN:G.resN,infl:inflMul(),fevTop:G.fevTop};
}
function runEnd(){UI.finHide();const r=runResults();G.on=false;orbs.length=0;UI.exitRun();UI.results(r)}
/* ---------- pause ---------- */
let resumeTk=0;
function runPause(){if(!G.on||G.phase==='fin'||(G.paused&&!G.resuming))return;G.paused=true;G.resuming=false;clearTimeout(resumeTk);auSuspend();UI.pauseShow()}
function runResume(){
  if(!G.on||!G.paused||G.resuming)return;UI.pauseHide();auResume();G.resuming=true;let n=3;const id=G.id;
  const step=()=>{if(!G.on||G.id!==id||!G.resuming)return;if(n>0){banner(String(n),null,3);SFX.tick();n--;resumeTk=setTimeout(step,450)}else{G.resuming=false;G.paused=false;banner('GO!','#ff2e88',3)}};step();
}
function runQuit(){G.on=false;G.paused=false;G.resuming=false;clearTimeout(resumeTk);finFW=0;orbs.length=0;auResume();UI.exitRun();UI.pauseHide();UI.blessHide();UI.push(false);UI.showMenu('home')}
