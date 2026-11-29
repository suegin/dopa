/* ===================== audio ===================== */
const AU={ctx:null,vq:[],tag:null,warned:false};
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* iOS: Web Audio is muted by the silent switch unless the audio session is "playback" */
function auSession(){try{const a=navigator.audioSession;if(a&&a.type!=='playback')a.type='playback'}catch(e){}}
function silentWav(){const n=1600,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};
  w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);
  let t='';for(let i=0;i<b.length;i++)t+=String.fromCharCode(b[i]);return 'data:audio/wav;base64,'+btoa(t)}
function auUnmute(){
  if(!IOS)return;
  try{if(!AU.tag){const a=document.createElement('audio');a.setAttribute('x-webkit-airplay','deny');a.setAttribute('playsinline','');a.preload='auto';a.loop=true;a.src=silentWav();AU.tag=a}
    if(AU.tag.paused&&!document.hidden){const pr=AU.tag.play();if(pr&&pr.catch)pr.catch(()=>{})}}catch(e){}
}
function auKick(ctx){try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}}
function vAdd(ctx,e){AU.vq.push(e);if(AU.vq.length>120){const now=ctx.currentTime;AU.vq=AU.vq.filter(x=>x>now)}}
function vOK(ctx){const q=AU.vq;if(q.length>40){const now=ctx.currentTime;AU.vq=q.filter(e=>e>now)}return AU.vq.length<=46}
const mf=m=>440*Math.pow(2,(m-69)/12);
function mkImpulse(ctx,dur,dec){const len=ctx.sampleRate*dur|0,b=ctx.createBuffer(2,len,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,dec)}return b}
function auInit(){
  auSession();auUnmute();
  if(AU.ctx&&AU.ctx.state==='closed')AU.ctx=null;
  if(AU.ctx){if(AU.ctx.state!=='running'&&!(G.on&&G.paused)){const pr=AU.ctx.resume();if(pr&&pr.catch)pr.catch(()=>{});auKick(AU.ctx)}return}
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    const ctx=new C();AU.ctx=ctx;AU.vq=[];
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=10;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-4.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;
    const clip=ctx.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1,a=Math.abs(x);cv[i]=Math.sign(x)*(a<.7?a:.7+.28*Math.tanh((a-.7)/.28))}clip.curve=cv;
    const master=ctx.createGain();master.gain.value=1;master.connect(comp);comp.connect(lim);lim.connect(clip);clip.connect(ctx.destination);
    AU.se=ctx.createGain();AU.bgm=ctx.createGain();AU.se.connect(master);AU.bgm.connect(master);
    const rv=ctx.createConvolver();rv.buffer=mkImpulse(ctx,1.8,2.8);const rvo=ctx.createGain();rvo.gain.value=.55;rv.connect(rvo);rvo.connect(master);
    AU.rvSe=ctx.createGain();AU.rvBgm=ctx.createGain();AU.rvSe.connect(rv);AU.rvBgm.connect(rv);
    const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.nb=nb;
    applyVol();
    if(ctx.state!=='running'){const pr=ctx.resume();if(pr&&pr.catch)pr.catch(()=>{})}auKick(ctx);
  }catch(e){AU.ctx=null}
}
function auCheck(){if(AU.warned||AU.chk||!AU.ctx||AU.ctx.state==='running'||document.hidden||(G.on&&G.paused))return;AU.chk=1;setTimeout(()=>{AU.chk=0;if(AU.warned||!AU.ctx||document.hidden||(G.on&&G.paused))return;if(AU.ctx.state!=='running'){AU.warned=true;toast('音が出ないときは、もう一度画面をタップするか端末の音量を確認してね','#9cf')}},1500)}
const SE_G=3.2,BGM_G=2.8;
function applyVol(){if(!AU.ctx)return;const t=AU.ctx.currentTime;AU.se.gain.setTargetAtTime(S.opt.se*SE_G,t,.02);AU.rvSe.gain.setTargetAtTime(S.opt.se*SE_G*.35,t,.02);AU.bgm.gain.setTargetAtTime(S.opt.bgm*BGM_G,t,.05);AU.rvBgm.gain.setTargetAtTime(S.opt.bgm*BGM_G*.44,t,.05)}
function auSuspend(){try{AU.ctx&&AU.ctx.state==='running'&&AU.ctx.suspend()}catch(e){}}
function auResume(){try{if(AU.ctx&&AU.ctx.state!=='running'&&AU.ctx.state!=='closed'){const pr=AU.ctx.resume();if(pr&&pr.catch)pr.catch(()=>{})}}catch(e){}}
function tone(f,d,type,v,when,slide,o){
  const ctx=AU.ctx;if(!ctx||ctx.state!=='running'||!(v>0))return;o=o||{};
  const bgm=o.bus==='bgm';if(!bgm&&(S.opt.se<=.001||!vOK(ctx)))return;
  d=Math.max(d||.1,.03);const t=ctx.currentTime+(when||0),osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=type||'square';osc.frequency.setValueAtTime(f,t);if(o.det)osc.detune.value=o.det;
  if(slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
  const a=Math.min(o.att||.004,d*.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  let n=osc;if(o.lp){const fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;fl.Q.value=o.q||.8;osc.connect(fl);n=fl}
  n.connect(g);g.connect(bgm?AU.bgm:AU.se);
  if(o.rv){const s=ctx.createGain();s.gain.value=o.rv;g.connect(s);s.connect(bgm?AU.rvBgm:AU.rvSe)}
  osc.start(t);osc.stop(t+d+.03);vAdd(ctx,t+d+.03);
}
function noise(d,v,o){
  const ctx=AU.ctx;if(!ctx||ctx.state!=='running'||!(v>0))return;o=o||{};
  const bgm=o.bus==='bgm';if(!bgm&&(S.opt.se<=.001||!vOK(ctx)))return;
  const t=ctx.currentTime+(o.when||0),s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  s.buffer=AU.nb;s.loop=true;f.type=o.type||'highpass';f.frequency.setValueAtTime(o.f||5000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q||.7;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(bgm?AU.bgm:AU.se);
  if(o.rv){const r=ctx.createGain();r.gain.value=o.rv;g.connect(r);r.connect(bgm?AU.rvBgm:AU.rvSe)}
  s.start(t,Math.random()*.5);s.stop(t+d+.03);vAdd(ctx,t+d+.03);
}
const PENT=[0,2,4,7,9];
const SFX={
  pop(c){const i=c<15?c:14-(c%3);const f=mf(67+PENT[i%5]+12*Math.floor(i/5));tone(f*.5,.09,'sine',.12,0,1.9);tone(f,.08,'triangle',.06,0,1.5);tone(f,.07,'square',.036,0,0,{lp:5000});tone(f*2,.05,'triangle',.028,.015)},
  coin(){tone(mf(83),.06,'square',.022);tone(mf(88),.15,'square',.022,.055)},
  crit(){noise(.12,.08,{f:6000});[84,88,91,96].forEach((m,i)=>tone(mf(m),.18,'triangle',.04,i*.025,0,{rv:.4}));tone(mf(96),.25,'square',.03,0,.5)},
  miss(){tone(170,.2,'sawtooth',.07,0,.45,{lp:900})},
  guard(){tone(mf(84),.1,'square',.05);tone(mf(91),.2,'triangle',.05,.06,0,{rv:.4})},
  bomb(){noise(.55,.36,{type:'lowpass',f:2600,f2:90});tone(120,.5,'sine',.5,0,.28);tone(60,.7,'sine',.3,.02,.5)},
  zap(){for(let i=0;i<3;i++)tone(rand(700,1700),.06,'sawtooth',.03,i*.025,.4,{lp:4000});noise(.08,.05,{f:3000,type:'bandpass'})},
  freeze(){[96,100,103,108].forEach((m,i)=>tone(mf(m),.7,'sine',.045,i*.05,0,{rv:.7}));noise(.4,.05,{f:9000})},
  boost(){tone(260,.4,'sawtooth',.05,0,4,{lp:3000});tone(520,.4,'square',.025,.05,3,{lp:4000})},
  coinBag(){for(let i=0;i<6;i++)tone(mf(randi(84,96)),.08,'square',.02,i*.04)},
  gem(){[88,95,100,107].forEach((m,i)=>tone(mf(m),.3,'triangle',.05,i*.06,0,{rv:.6}))},
  time(){tone(mf(88),.08,'square',.05);tone(mf(93),.14,'square',.05,.07)},
  hold(c){const b=[84,86,88,91,93,96][c]||84;tone(mf(b),.07,'square',.045);tone(mf(b+7),.14,'square',.045,.065,0,{rv:.3});if(c>=3){tone(mf(b+12),.25,'triangle',.06,.13,0,{rv:.5});noise(.2,.05,{f:7000,when:.1})}},
  holdUp(c){tone(400,.35,'square',.05,0,3.5,{lp:4000});[88,92,95,100].forEach((m,i)=>tone(mf(m+c),.25,'triangle',.05,.3+i*.05,0,{rv:.5}))},
  reel(){tone(rand(700,1000),.02,'square',.011)},
  reelStop(i){tone(mf(64+i*5),.07,'square',.06);noise(.04,.05,{f:2500,type:'bandpass'})},
  reach(sp){const n=sp?22:9;for(let k=0;k<n;k++)tone(mf(70+k),.09,'square',.03,k*(sp?.1:.1),0,{lp:5000})},
  small(){[76,79,84].forEach((m,i)=>tone(mf(m),.1,'square',.04,i*.05))},
  big(){[[0,72],[.12,76],[.24,79],[.4,84]].forEach(([t,m])=>{tone(mf(m),m===84?.5:.14,'square',.06,t);tone(mf(m-12),m===84?.5:.14,'triangle',.05,t)})},
  jpHit(){tone(50,1,'sine',.6,0,.3);noise(.6,.25,{type:'lowpass',f:4000,f2:200})},
  jpLetter(i){tone(mf(72+i*2),.16,'square',.06);tone(mf(60+i*2),.16,'triangle',.05)},
  jpFan(){[[0,79],[.15,81],[.3,83],[.45,84],[.75,83],[.9,84],[1.05,88]].forEach(([t,m])=>{tone(mf(m),m===88?.9:.2,'square',.06,t);tone(mf(m-7),m===88?.9:.2,'triangle',.05,t)})},
  jpStep(i,mx){for(let k=0;k<8;k++)tone(mf(76+i*2+PENT[k%5]+12*Math.floor(k/5)),.12,'square',.05,k*.03);tone(55,.5,'sine',.6,0,.4);if(mx){for(let k=0;k<20;k++)tone(mf(72+k),.12,'square',.05,k*.04);noise(.8,.2,{f:5000})}},
  count(){tone(mf(84),.05,'square',.022)},
  tick(){tone(1200,.06,'square',.06)},
  warn(){for(let i=0;i<6;i++)tone(i%2?880:660,.2,'square',.055,i*.21,0,{lp:3000})},
  bossHit(){tone(rand(170,230),.09,'square',.07,0,.5,{lp:2500});noise(.06,.1,{type:'bandpass',f:1400})},
  bossDie(){SFX.bomb();noise(.8,.3,{type:'lowpass',f:3000,f2:80,when:.15});[[.3,72],[.42,76],[.54,79],[.7,84],[.86,88]].forEach(([t,m])=>{tone(mf(m),.25,'square',.06,t);tone(mf(m-12),.25,'sawtooth',.03,t,0,{lp:2000})})},
  fever(lv){noise(.7,.18,{type:'bandpass',f:300,f2:7000,q:1.5});const b=[72,76,79][lv-1]||72;[0,4,7,12,16].forEach((x,i)=>tone(mf(b+x),.3,'square',.05,.1+i*.05,0,{rv:.4}))},
  level(){[72,76,79,84,88].forEach((m,i)=>tone(mf(m),.12,'square',.045,i*.05))},
  perk(){[84,88,91,96,100].forEach((m,i)=>tone(mf(m),.25,'triangle',.04,i*.04,0,{rv:.6}))},
  epic(){for(let i=0;i<8;i++)tone(700+i*90,.08,'square',.04,.3+i*.06)},
  pick(r){const b=[72,74,76,79][r]||72;[0,4,7,12].forEach((x,i)=>tone(mf(b+x),.2,'square',.05,i*.03));if(r>=2)noise(.3,.08,{f:6000})},
  event(){[79,84,79,88].forEach((m,i)=>tone(mf(m),.12,'square',.05,i*.08))},
  gong(){[48,55,60,64].forEach(m=>{tone(mf(m),1.6,'square',.035,0,0,{lp:1500,rv:.6});tone(mf(m-12),1.8,'sine',.12)});noise(.8,.2,{type:'lowpass',f:3000,f2:200})},
  ui(){tone(mf(84),.04,'square',.025)},
  buy(){tone(mf(79),.05,'square',.04);tone(mf(91),.12,'square',.035,.05);tone(mf(96),.12,'triangle',.03,.1)},
  err(){tone(150,.1,'square',.05);tone(115,.15,'square',.05,.09)},
  rankUp(){[[0,72],[.1,76],[.2,79],[.3,84],[.5,88],[.6,91]].forEach(([t,m])=>{tone(mf(m),.25,'square',.05,t);tone(mf(m-12),.25,'triangle',.04,t)})},
  gRise(lv){for(let i=0;i<14+lv*4;i++)tone(300+i*(55+lv*15),.08,'square',.032,i*.055)},
  gUp(lv){noise(.5,.2,{f:4000});[0,4,7,12,16,19].forEach((x,i)=>tone(mf(76+lv*3+x),.3,'triangle',.05,i*.04,0,{rv:.5}))},
  card(r){const lv=RAR.indexOf(r);[0,4,7,12,16,19].slice(0,2+lv).forEach((x,i)=>tone(mf(72+lv*2+x),.15,'square',.04,i*.035));if(lv>=3)noise(.3,.08,{f:6000})},
  roul(){tone(mf(randi(80,90)),.03,'square',.02)},
  tapHome(gold){const f=mf(gold?91:randi(74,86));tone(f*.5,.08,'sine',.11,0,1.9);tone(f,.07,'triangle',.05,0,1.5);tone(f,.06,'square',.03);if(gold)SFX.coin()},
  click(){tone(mf(88),.03,'square',.02)},
  chain(n){tone(mf(72+[0,4,7,12,16,19][Math.min(5,n)]),.08,'triangle',.05,0,0,{rv:.3})},
  burst(){noise(.5,.2,{type:'bandpass',f:500,f2:6000,q:1.2});[72,76,79,84,88,91].forEach((m,i)=>tone(mf(m),.22,'square',.045,i*.035,0,{rv:.4}));tone(90,.4,'sine',.4,0,.4)},
  push(){tone(60,.5,'sine',.6,0,.3);noise(.3,.3,{type:'lowpass',f:3000,f2:200});tone(mf(96),.3,'square',.05,.02,.5)},
  chest(){[67,72,76,79].forEach((m,i)=>tone(mf(m),.14,'square',.045,i*.05))},
  mimic(){tone(220,.4,'sawtooth',.08,0,.3,{lp:1200});noise(.3,.15,{type:'lowpass',f:1500,f2:100})},
  greed(i){tone(mf(60+i*3),.09,'square',.045);if(i>=5)tone(mf(72+i*3),.09,'triangle',.04,.04)},
  devil(win){if(win){[60,63,67,72,75,79].forEach((m,i)=>tone(mf(m),.25,'sawtooth',.04,i*.06,0,{lp:2500,rv:.5}))}else{tone(110,.8,'sawtooth',.08,0,.4,{lp:900});noise(.6,.12,{type:'lowpass',f:800})}},
  angel(){[84,88,91,96,100].forEach((m,i)=>tone(mf(m),.4,'sine',.05,i*.05,0,{rv:.8}))},
  syn(){[[0,72],[.08,76],[.16,79],[.24,84],[.32,88],[.48,91],[.48,96]].forEach(([t,m])=>{tone(mf(m),.3,'square',.05,t);tone(mf(m-12),.3,'triangle',.04,t)});noise(.5,.12,{f:6000})},
  flip(){noise(.06,.08,{type:'bandpass',f:2500});tone(mf(79),.05,'square',.03)},
  /* gacha */
  gDrop(){tone(1400,.55,'sine',.05,0,.22,{rv:.4});noise(.5,.05,{type:'bandpass',f:3000,f2:600});tone(70,.35,'sine',.5,.62,.5);noise(.12,.18,{type:'lowpass',f:1800,when:.62});tone(mf(72),.12,'square',.04,.7)},
  gShake(i){noise(.09,.2,{type:'bandpass',f:900+i*300,q:1.4});tone(110+i*30,.14,'square',.08,0,.6,{lp:1200});tone(mf(76+i*4),.08,'triangle',.05,.04)},
  gUpg(t){const b=[79,79,84,88][t]||79;[0,4,7,12,16,19,24].slice(0,3+t*2).forEach((x,i)=>tone(mf(b+x),.22,'square',.05,i*.045,0,{rv:.5}));noise(.4,.1,{f:6000,when:.05});if(t>=3)[0,7,12].forEach((x,i)=>tone(mf(b+12+x),.6,'triangle',.06,.32+i*.02,0,{rv:.7}))},
  gOpen(t){noise(.7,.3,{type:'bandpass',f:400,f2:8000,q:1.2});tone(55,.6,'sine',.6,0,.4);const b=[72,74,76,79][t]||72;[0,4,7,12].forEach(x=>{tone(mf(b+x),.5,'square',.045,.06,0,{rv:.5});tone(mf(b+x-12),.5,'sawtooth',.025,.06,0,{lp:2500})});if(t>=2)[[.35,0],[.47,4],[.59,7],[.75,12]].forEach(([w,x])=>tone(mf(b+12+x),.3,'square',.05,w,0,{rv:.5}))},
  deal(n){for(let i=0;i<Math.min(n,10);i++){noise(.05,.09,{type:'bandpass',f:2600+i*90,when:i*.05});tone(mf(84+i),.03,'triangle',.02,i*.05)}},
  awaken(){noise(1.6,.2,{type:'bandpass',f:200,f2:9000,q:.8});tone(60,1.8,'sine',.5,0,2);[[0,[48,55,60]],[.5,[50,57,62]],[1,[52,59,64,67]],[1.5,[53,60,65,69,72]]].forEach(([w,ch])=>ch.forEach(m=>{tone(mf(m+12),w>=1.5?1.4:.6,'triangle',.05,w,0,{rv:.8});tone(mf(m),w>=1.5?1.4:.6,'sine',.06,w,0,{rv:.6})}));for(let i=0;i<16;i++)tone(mf(84+i),.12,'square',.02,.9+i*.06,0,{rv:.4})},
  roll(){for(let i=0;i<14;i++)noise(.05,.05+i*.006,{type:'bandpass',f:180+i*14,q:1.2,when:i*.045});tone(70,.7,'sine',.2,0,1.6)},
  grade(i){const sets=[[60,63],[64,67],[67,71,74],[72,76,79,84],[72,76,79,84,88],[72,76,79,84,88,91,96]];(sets[i]||sets[0]).forEach((m,k)=>{tone(mf(m),.4,'square',.05,k*.06,0,{rv:.5});tone(mf(m-12),.4,'triangle',.045,k*.06)});if(i>=4)noise(.8,.15,{f:5000,when:.1})},
  urFan(){noise(1.2,.25,{f:5000,f2:9000});tone(40,1.2,'sine',.7,0,.6);[[0,[60,64,67,72]],[.32,[62,65,69,74]],[.64,[64,67,71,76]],[1,[65,69,72,77,81]]].forEach(([w,ch])=>ch.forEach(m=>{tone(mf(m),w>=1?.9:.3,'sawtooth',.035,w,0,{lp:3200,rv:.5});tone(mf(m+12),w>=1?.9:.3,'square',.025,w,0,{lp:5000})}));for(let k=0;k<10;k++)tone(70,.08,'sine',.25,.62+k*.035,.7)},
  win(){[76,79,84,88].forEach((m,i)=>tone(mf(m),.14,'square',.05,i*.06))},
  lose(){tone(300,.5,'sawtooth',.06,0,.4,{lp:1500})},
};

/* ---------- procedural BGM ---------- */
const SONGS={
  home:{bpm:100,key:60,min:0,prog:[[0,[0,4,7,11]],[-3,[0,3,7,10]],[5,[0,4,7,11]],[7,[0,4,7,10]]],kit:'soft',bass:'sine',arp:'tri',lead:0,pad:1},
  game:{bpm:140,key:57,min:1,prog:[[0,[0,3,7]],[-4,[0,4,7]],[3,[0,4,7]],[-2,[0,4,7]]],kit:'four',bass:'pump',arp:'sq',lead:1},
  fever:{bpm:158,key:59,min:1,prog:[[0,[0,3,7]],[-4,[0,4,7]],[3,[0,4,7]],[-2,[0,4,7]]],kit:'fever',bass:'pump',arp:'saw',lead:2},
  boss:{bpm:150,key:52,min:1,prog:[[0,[0,3,7]],[1,[0,4,7]],[0,[0,3,7]],[-2,[0,4,7]]],kit:'four',bass:'pump',arp:'sq',lead:2},
  jp:{bpm:150,key:60,min:0,prog:[[0,[0,4,7]],[5,[0,4,7]],[7,[0,4,7]],[0,[0,4,7]]],kit:'march',bass:'pump',arp:'brass',lead:3},
  gacha:{bpm:132,key:57,min:1,prog:[[0,[0,3,7]],[1,[0,4,7]],[0,[0,3,7]],[-2,[0,4,7]]],kit:'four',bass:'pump',arp:'sq',lead:2},
  result:{bpm:92,key:60,min:0,prog:[[0,[0,4,7,11]],[5,[0,4,7,9]],[-3,[0,3,7,10]],[7,[0,4,7,10]]],kit:'soft',bass:'sine',arp:'tri',lead:0,pad:1},
};
const BG={name:'',song:null,step:0,next:0,int:0,seed:1,mot:{}};
function bgm(name){if(BG.name===name)return;BG.name=name;BG.song=SONGS[name]||null;BG.step=0;BG.seed=(Math.random()*1e9)|0;BG.mot={};if(AU.ctx)BG.next=AU.ctx.currentTime+.06}
function bgmInt(i){BG.int=i}
function bgSched(){
  const ctx=AU.ctx;if(!ctx||!BG.song)return;
  if(ctx.state!=='running'||S.opt.bgm<=.001){BG.next=ctx.currentTime+.05;return}
  const sp=60/BG.song.bpm/4;if(BG.next<ctx.currentTime-.05)BG.next=ctx.currentTime+.02;
  let n=0;while(BG.next<ctx.currentTime+.14&&n<8){bgStep(BG.step,Math.max(0,BG.next-ctx.currentTime),sp);BG.next+=sp;BG.step++;n++}
}
setInterval(bgSched,25);
function kick(w,v){tone(150,.22,'sine',v,w,.25,{bus:'bgm'});tone(320,.05,'triangle',v*.22,w,.35,{bus:'bgm'});noise(.014,v*.16,{type:'highpass',f:2800,when:w,bus:'bgm'})}
function snare(w,v){noise(.14,v,{type:'bandpass',f:1900,q:.8,when:w,bus:'bgm'});tone(190,.08,'triangle',v*.6,w,.6,{bus:'bgm'})}
function hat(w,v){noise(.035,v*1.3,{type:'highpass',f:7000,when:w,bus:'bgm'})}
function clap(w,v){for(let i=0;i<3;i++)noise(.06,v,{type:'bandpass',f:1500,q:1.2,when:w+i*.012,bus:'bgm'})}
function motif(ph){
  if(BG.mot[ph])return BG.mot[ph];
  const rng=mulberry32(BG.seed+ph*7919),a=[];let deg=4+Math.floor(rng()*3);
  for(let i=0;i<32;i++){
    const on=i%2===0?rng()<.62:rng()<.18;
    if(on){deg=clamp(deg+Math.round((rng()-.5)*4),0,9);a.push(deg)}else a.push(null);
  }
  BG.mot[ph]=a;return a;
}
function bgStep(st,w,sp){
  const s=BG.song,bar=Math.floor(st/16),b=st%16,ch=s.prog[bar%s.prog.length],root=s.key+ch[0],iv=ch[1],I=BG.int;
  const T=(f,d,ty,v,o)=>tone(f,d,ty,v,w,0,Object.assign({bus:'bgm'},o));
  if(s.kit==='soft'){if(b===0||b===10)kick(w,.26);if(b===4||b===12)noise(.1,.04,{type:'bandpass',f:2400,when:w,bus:'bgm'});if(b%4===2)hat(w,.022)}
  else{
    if(b%4===0)kick(w,.42);
    if(b===4||b===12)snare(w,.13);
    if(s.kit==='fever'){hat(w,b%2?.018:.034);if(b===4||b===12)clap(w,.09)}
    else if(b%2===0)hat(w,b%4===2?.045:.022);
    if(s.kit==='march'&&b>=13)snare(w,.07);
    if(I>=3&&b===14&&s.kit!=='soft')clap(w,.08);
  }
  if(s.bass==='sine'){if(b===0){T(mf(root-24),sp*14,'sine',.17,{att:.02});T(mf(root-12),sp*12,'triangle',.05,{att:.03})}if(b===8){T(mf(root-24+7),sp*7,'sine',.1,{att:.02});T(mf(root-12+7),sp*6,'triangle',.035,{att:.03})}}
  else if(b%2===0){const n=root-24+(b%4===2?12:0);T(mf(n),sp*1.6,'square',.06,{lp:700+I*200});T(mf(n),sp*1.7,'sine',.1)}
  if(s.pad&&b===0)for(const x of iv)T(mf(root+x),sp*15,'triangle',.026,{att:.3,rv:.5});
  const seq=iv.concat(iv.map(x=>x+12));
  if(s.arp==='tri'){if(b%2===0)T(mf(root+12+seq[(b/2+bar)%seq.length]),sp*1.8,'triangle',.05,{rv:.45})}
  else if(s.arp==='brass'){if(b%4===0)for(const x of iv)T(mf(root+x+12),sp*3,'sawtooth',.026,{lp:2600,rv:.3})}
  else if(I>=1||s.arp==='saw'){T(mf(root+12+seq[(b+(bar%2)*3)%seq.length]),sp*.9,s.arp==='saw'?'sawtooth':'square',.032,{lp:2600+I*400,rv:.3})}
  else if(b%4===0||b%4===3){T(mf(root+12+seq[(b+(bar%2)*3)%seq.length]),sp*1.4,'triangle',.042,{rv:.35})}
  if(s.lead&&(I>=2||s.lead>=2)){
    const ph=Math.floor(bar/2)%4,m=motif(ph%2?ph:0)[(bar%2)*16+b];
    if(m!=null){const sc=s.min?[0,3,5,7,10]:[0,2,4,7,9];const n=root-ch[0]+12+sc[m%5]+12*Math.floor(m/5);
      T(mf(n),sp*1.8,'square',.044,{lp:3400,rv:.35});if(s.lead>=2)T(mf(n),sp*1.8,'sawtooth',.024,{det:9,lp:3000})}
  }
}
