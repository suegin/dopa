window.SIM=(()=>{
const D=__D;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
/* human-like player profiles
   rate: taps/s, react: perception lag (s), sigma: finger scatter (px), lead: how much of the motion during the lag is compensated,
   chain: chance to follow the current colour, star: chance to go for a shooting star, smart: perk-choice quality,
   look: how strongly nearby orbs are preferred (px), choice: seconds to read a choice, greed: stop range for the greed box */
const PROF={
  casual:{rate:4.2,react:.36,motor:.1,sigma:15,lead:.3,chain:.3,star:.55,smart:.3,look:150,choice:[.9,2.2],greed:[1,5],distract:.45},
  average:{rate:5.3,react:.3,motor:.085,sigma:12,lead:.5,chain:.5,star:.7,smart:.6,look:170,choice:[.6,1.6],greed:[2,6],distract:.3},
  skilled:{rate:6.4,react:.24,motor:.07,sigma:9,lead:.75,chain:.72,star:.85,smart:.9,look:190,choice:[.4,1.1],greed:[3,7],distract:.15},
};
const P=Object.assign({name:'average'},PROF.average);
function prof(n){Object.assign(P,PROF[n]||PROF.average,{name:n});return P}
function snap(){return JSON.stringify(D.S)}
function restore(s){const o=JSON.parse(s),S=D.S;for(const k in S)delete S[k];Object.assign(S,o);D.calcMeta()}
/* perception history: what the player "sees" is ~react seconds old */
let HIST=[],lastX=195,lastY=450,missN=0,tapN=0;
function remember(t){HIST.push({t,o:D.orbs.filter(o=>!o.ch).map(o=>({ref:o,x:o.x,y:o.y,vx:o.vx||0,vy:o.vy||0,ty:o.ty,c:o.c}))});while(HIST.length>2&&HIST[1].t<=t-P.react-.05)HIST.shift()}
function seen(t){let s=HIST[0];for(const h of HIST){if(h.t<=t-P.react)s=h;else break}return s?s.o:[]}
const RW={C:1,R:1.6,E:2.4,L:4,X:1.2};
function choosePerk(ch){
  if(Math.random()>P.smart)return pick(ch);
  const have=D.G.tags||{},att=D.G.eq?D.G.eq.a:null;
  const w=ch.map(p=>(RW[p.r]||1)*(1+.4*(have[p.t]||0))*(p.t===att?(window.__RESW||6):1));let x=Math.random()*w.reduce((a,b)=>a+b,0);
  for(let i=0;i<ch.length;i++){x-=w[i];if(x<=0)return ch[i]}return ch[ch.length-1];
}
function tapAt(x,y){tapN++;lastX=x;lastY=y;const before=D.G.combo,mt=D.orbs.length;D.runTap(x,y);if(D.orbs.length===mt&&!(D.G.boss&&D.G.boss.st==='fight'))missN++}
function doTap(){
  const G=D.G,orbs=D.orbs;
  if(G.boss&&G.boss.st==='fight'){aim(G.boss.x,G.boss.y,P.sigma*1.5);return}
  // choice orbs (chests, angel/devil, greed)
  for(const o of orbs)if(o.ch){
    if(o._t==null){o._t=G.t+rnd(P.choice[0],P.choice[1]);o._g=Math.floor(rnd(P.greed[0],P.greed[1]+1))}
    if(G.t>=o._t&&(o.ty!=='y'||(o.gi||0)>=o._g)){
      const gr=orbs.filter(q=>q.ch&&q.gid===o.gid);
      let t=pick(gr);const gold=gr.find(q=>q.ty==='k'&&q.tier==='gold');if(gold&&Math.random()<.5+P.smart*.4)t=gold;
      aim(t.x,t.y,P.sigma*.5);return}
  }
  const st=orbs.filter(o=>o.ty==='s'&&o.age>=P.react*.8);
  if(st.length&&Math.random()<P.star){const o=st[0];if(!o._try){o._try=1;aim(o.x+o.vx*.08*P.lead,o.y,P.sigma*1.2);return}}
  let L=orbs.filter(o=>!o.ch&&o.ty!=='s'&&o.age>=P.react&&!(o._tg>G.t-.6));
  if(!L.length){if(Math.random()<.08)aim(rnd(30,360),rnd(260,640),0);return}
  if(G.cn>0&&Math.random()<P.chain){const c=L.filter(o=>o.ty==='n'&&o.c===G.cc);if(c.length)L=c}
  // salience: specials and gold stars attract the eye, nearby orbs are easier to reach
  const w=L.map(o=>{const d=Math.hypot(o.x-lastX,o.y-lastY);return Math.exp(-d/P.look)*(o.ty==='n'?1:o.ty==='g'?2.2:1.6)});
  let x=Math.random()*w.reduce((a,b)=>a+b,0),t=L[L.length-1];for(let i=0;i<L.length;i++){x-=w[i];if(x<=0){t=L[i];break}}
  t._tg=G.t;
  // the finger lands ~motor seconds later; motion during the lag is only partly compensated
  aim(t.x-(t.vx||0)*P.react*(1-P.lead),t.y-(t.vy||0)*P.react*(1-P.lead),P.sigma);
}
let QT=[];
function aim(x,y,sg){QT.push({at:D.G.t+P.motor,x:x+gauss()*sg,y:y+gauss()*sg})}
function flushTaps(){const t=D.G.t;while(QT.length&&QT[0].at<=t){const q=QT.shift();tapAt(q.x,q.y)}}
const KEEP={results:1,render:1,showMenu:1,tick:1,init:1};
function runOne(mid,opt){
  opt=opt||{};window.__SIMQ=1;const saved={};for(const k in D.UI)if(typeof D.UI[k]==='function'&&!KEEP[k]){saved[k]=D.UI[k];D.UI[k]=()=>{}}
  D.runStart(mid||'normal');QT=[];missN=0;tapN=0;
  let r=null;const old=D.UI.results;D.UI.results=x=>{r=x};
  const dt=.05;let tapT=.3,steps=0,pushT=-1;
  try{
    while(!r&&steps<30000){
      const G=D.G;
      if(G.phase==='bless'){D.takeBless(opt.bless?G.blessCh.find(b=>b.id===opt.bless)||pick(G.blessCh):pick(G.blessCh.filter(b=>!b.ct).length&&Math.random()<.6?G.blessCh.filter(b=>!b.ct):G.blessCh))}
      else if(G.phase==='perk'){D.takePerk(choosePerk(G.pc.ch))}
      D.runUpdate(dt);if(window.__TICK)window.__TICK(dt);D.parts.length=0;D.txts.length=0;if(D.G.on&&D.G.time<=0&&D.G.__t0==null)D.G.__t0=D.G.t;
      if(D.G.on&&D.G.phase==='play')flushTaps();else QT=[];
      if(D.G.on&&D.G.phase==='play'){
        // eyes drift to the slot / JACKPOT show now and then
        const busy=(D.G.jp||D.G.spin)?P.distract:0;
        tapT-=dt*(1-busy);let n=0;while(tapT<=0&&n<3){tapT+=1/P.rate*rnd(.55,1.45);doTap();n++}}
      if(D.G.spin&&D.G.spin.fin&&!D.G.spin.done){if(pushT<0)pushT=D.G.t+rnd(.3,1.2);if(D.G.t>=pushT){D.pushPress();pushT=-1}}else pushT=-1;
      steps++;
    }
  }finally{D.UI.results=old;for(const k in saved)D.UI[k]=saved[k];window.__SIMQ=0}
  D.RANKQ.length=0;
  if(r){r.missRate=tapN?missN/tapN:0}
  return r;
}
return {P,PROF,prof,snap,restore,runOne};
})();
