/* ===================== render ===================== */
const cv=$('c'),cv2=$('c2'),cx0=cv.getContext('2d'),cx2=cv2.getContext('2d');let cx=cx0,ovDirty=false;
let W=innerWidth,H=innerHeight,DPR=1,TOP=190,BOT=110,T=0;
const Q={lvl:2,dprMax:2,pmax:1200,slow:0,fast:0};
const COINT={x:40,y:60};
function qSet(l){Q.lvl=l;Q.dprMax=[1,1.5,2][l];Q.pmax=[450,800,1200][l]}
function qApply(){const o=S.opt.q;qSet(o==='low'?0:o==='high'?2:Q.lvl);resize()}
function perfTrack(dt){if(S.opt.q!=='auto')return;if(dt>.027){Q.slow++;Q.fast=0}else if(dt<.019){Q.fast++;if(Q.fast>400)Q.slow=Math.max(0,Q.slow-1)}if(Q.slow>90&&Q.lvl>0){qSet(Q.lvl-1);Q.slow=0;resize()}}
function resize(){DPR=Math.min(devicePixelRatio||1,Q.dprMax);W=innerWidth;H=innerHeight;for(const [c,x] of [[cv,cx0],[cv2,cx2]]){c.width=Math.round(W*DPR);c.height=Math.round(H*DPR);x.setTransform(DPR,0,0,DPR,0,0)}measure()}
function measure(){
  const hud=$('hud');if(hud&&!hud.hidden){const b=hud.getBoundingClientRect().bottom;if(b>0)TOP=b+6}
  BOT=Math.max(96,Math.min(140,H*.15));
  const t=G.on?$('hcn'):$('tc');if(t){const r=t.getBoundingClientRect();if(r.width){COINT.x=r.left+8;COINT.y=r.top+r.height/2}}
}
/* ---------- sprites ---------- */
const SPS=128,SR0=SPS*.36,SPR=new Map();
function sprC(){const c=document.createElement('canvas');c.width=c.height=SPS;return c}
function font(px){return px+'px "Dela Gothic One","M PLUS Rounded 1c",sans-serif'}
function ballSpr(c1,c2,c3,deco){
  const c=sprC(),g=c.getContext('2d'),m=SPS/2,r=SR0;
  g.globalAlpha=.3;g.fillStyle=c2;g.beginPath();g.arc(m,m,r*1.3,0,7);g.fill();g.globalAlpha=1;
  const gr=g.createRadialGradient(m-r*.35,m-r*.4,r*.08,m,m,r);gr.addColorStop(0,c1);gr.addColorStop(.6,c2);gr.addColorStop(1,c3);
  g.fillStyle=gr;g.beginPath();g.arc(m,m,r,0,7);g.fill();
  g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;g.beginPath();g.arc(m,m,r-1,0,7);g.stroke();
  if(deco)deco(g,m,r);
  g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.ellipse(m-r*.32,m-r*.44,r*.3,r*.15,-.5,0,7);g.fill();
  return c;
}
function lab(g,m,r,t,sz,fill,stroke){g.font=font(sz);g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle=stroke||'rgba(0,0,0,.45)';g.strokeText(t,m,m+3);g.fillStyle=fill||'#fff';g.fillText(t,m,m+3)}
function starPath(g,x,y,R,r,n){g.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rr=i%2?r:R;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()}
const SPDEF={
  g:()=>ballSpr('#fff6b0','#ffb000','#a04a00',(g,m,r)=>{starPath(g,m,m+2,r*.62,r*.27,5);g.fillStyle='#fff';g.fill();g.lineWidth=4;g.strokeStyle='#c25a00';g.stroke()}),
  t:()=>ballSpr('#dafffa','#00b4e0','#00456a',(g,m,r)=>{g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=4;g.beginPath();g.arc(m,m,r*.7,0,7);g.stroke();lab(g,m,r,'+2',r*.72)}),
  c:()=>ballSpr('#fff3b0','#f2b400','#7a4a00',(g,m,r)=>{g.strokeStyle='#a86a00';g.lineWidth=5;g.beginPath();g.arc(m,m,r*.72,0,7);g.stroke();lab(g,m,r,'¢',r*1.05,'#8a5000','rgba(255,255,255,.6)')}),
  m:()=>ballSpr('#ffe0f4','#ff3d9a','#6a0030',(g,m,r)=>{g.beginPath();g.moveTo(m,m-r*.62);g.lineTo(m+r*.5,m-r*.1);g.lineTo(m,m+r*.6);g.lineTo(m-r*.5,m-r*.1);g.closePath();g.fillStyle='#fff';g.fill();g.fillStyle='#ffb3dd';g.beginPath();g.moveTo(m,m-r*.62);g.lineTo(m+r*.5,m-r*.1);g.lineTo(m,m-r*.1);g.closePath();g.fill()}),
  b:()=>ballSpr('#7a7a8a','#2a2a35','#050508',(g,m,r)=>{g.strokeStyle='#ff3b3b';g.lineWidth=4;g.beginPath();g.arc(m,m,r*.78,0,7);g.stroke();g.strokeStyle='#d8b070';g.lineWidth=5;g.beginPath();g.moveTo(m+r*.35,m-r*.75);g.quadraticCurveTo(m+r*.6,m-r*1.05,m+r*.85,m-r*.95);g.stroke();lab(g,m,r,'B',r*.8,'#ff5a5a','rgba(0,0,0,.6)')}),
  x:()=>ballSpr('#ffd8ff','#c400ff','#40005a',(g,m,r)=>lab(g,m,r,'×2',r*.78)),
  f:()=>ballSpr('#ffffff','#7fd8ff','#1a5a90',(g,m,r)=>{g.strokeStyle='#fff';g.lineWidth=4;g.lineCap='round';for(let i=0;i<6;i++){const a=i*Math.PI/3,x2=m+Math.cos(a)*r*.62,y2=m+Math.sin(a)*r*.62;g.beginPath();g.moveTo(m,m);g.lineTo(x2,y2);g.stroke();const bx=m+Math.cos(a)*r*.38,by=m+Math.sin(a)*r*.38;for(const s of [-1,1]){g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a+s*.9)*r*.2,by+Math.sin(a+s*.9)*r*.2);g.stroke()}}}),
  l:()=>ballSpr('#ffffd0','#ffd000','#7a5a00',(g,m,r)=>{g.beginPath();const p=[[.1,-.7],[-.35,.05],[-.02,.05],[-.15,.7],[.38,-.12],[.04,-.12],[.22,-.7]];p.forEach(([a,b],i)=>i?g.lineTo(m+a*r,m+b*r):g.moveTo(m+a*r,m+b*r));g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle='#5a2a90';g.stroke()}),
  q:()=>ballSpr('#ffffff','#8a5cff','#20084a',(g,m,r)=>lab(g,m,r,'?',r*1.05)),
  a:()=>ballSpr('#ffffff','#ffe9a8','#b08a30',(g,m,r)=>{g.strokeStyle='#fff2a0';g.lineWidth=5;g.beginPath();g.ellipse(m,m-r*.82,r*.5,r*.14,0,0,7);g.stroke();lab(g,m,r,'天',r*.8,'#fff','rgba(160,110,0,.7)')}),
  d:()=>ballSpr('#ff8a8a','#a0001a','#20000a',(g,m,r)=>{g.fillStyle='#2a0008';for(const s of [-1,1]){g.beginPath();g.moveTo(m+s*r*.35,m-r*.7);g.lineTo(m+s*r*.75,m-r*1.18);g.lineTo(m+s*r*.62,m-r*.55);g.closePath();g.fill()}lab(g,m,r,'魔',r*.8,'#ffd0d0','rgba(0,0,0,.6)')}),
  y:()=>ballSpr('#ffe0ff','#d040ff','#40006a',(g,m,r)=>{g.strokeStyle='#ffe600';g.lineWidth=4;g.setLineDash([6,5]);g.beginPath();g.arc(m,m,r*.8,0,7);g.stroke();g.setLineDash([])}),
};
function chestDeco(lid,body,trim){return (g,m,r)=>{const w=r*1.15,hh=r*.62,x0=m-w/2,y0=m-hh*.2;
  g.fillStyle=body;g.fillRect(x0,y0,w,hh);g.fillStyle=lid;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(m,y0-hh*.95,x0+w,y0);g.closePath();g.fill();
  g.strokeStyle=trim;g.lineWidth=4;g.strokeRect(x0,y0,w,hh);g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(m,y0-hh*.95,x0+w,y0);g.stroke();
  g.fillStyle=trim;g.fillRect(m-r*.12,y0-r*.08,r*.24,r*.3);g.fillStyle='#2a1000';g.fillRect(m-r*.04,y0+r*.04,r*.08,r*.1)}}
const CHSPR={wood:['#ffe0b8','#c8915a','#5a3410','#8a5a2a','#c8915a','#ffd27a'],silver:['#ffffff','#b8c4d8','#3a4058','#e8eef8','#aab4c8','#ffffff'],gold:['#fff6b0','#ffb000','#7a4000','#ffe066','#e09a00','#fff6b0']};
function orbSpr(o){
  let key;
  if(o.ty==='n')key='n'+(o.c|0)+(cbOn()?'s':'');else if(o.ty==='r')key='r'+(Math.floor(T*10)%12);else if(o.ty==='k')key='k'+o.tier;else key=o.ty;
  let s=SPR.get(key);if(s)return s;
  if(o.ty==='n'){const C=COLORS[o.c|0],h=C.h;s=ballSpr(`hsl(${h},100%,86%)`,`hsl(${h},95%,56%)`,`hsl(${h},90%,27%)`,cbOn()?(g,m,r)=>{const k=r*1.02/100;g.save();g.translate(m-50*k,m-50*k+2);g.scale(k,k);const p=new Path2D(C.p);g.lineJoin='round';g.lineWidth=9;g.strokeStyle='rgba(0,0,0,.3)';g.stroke(p);g.fillStyle='rgba(255,255,255,.72)';g.fill(p);g.restore()}:null)}
  else if(o.ty==='k'){const c=CHSPR[o.tier]||CHSPR.wood;s=ballSpr(c[0],c[1],c[2],chestDeco(c[3],c[4],c[5]))}
  else if(o.ty==='r'){const k=+key.slice(1),h=k*30;s=ballSpr(`hsl(${h},100%,88%)`,`hsl(${(h+120)%360},100%,55%)`,`hsl(${(h+240)%360},90%,30%)`,(g,m,r)=>lab(g,m,r,'ALL',r*.62))}
  else s=(SPDEF[o.ty]||SPDEF.q)();
  SPR.set(key,s);return s;
}
const BOKEH=[];
function bokehSpr(h){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,`hsla(${h},100%,70%,.55)`);gr.addColorStop(1,`hsla(${h},100%,60%,0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);return c}
const BK_SPR=[280,320,200,40,180,300].map(bokehSpr);
for(let i=0;i<14;i++)BOKEH.push({x:Math.random(),y:Math.random(),r:rand(40,130),s:i%BK_SPR.length,v:rand(.004,.014),p:rand(0,6)});
const STARS=Array.from({length:80},()=>({x:Math.random(),y:Math.random(),s:rand(.6,2.2),p:rand(0,6)}));
/* ---------- fx state ---------- */
const orbs=[],parts=[],txts=[];
let shakeV=0,flashA=0,flashC='#fff',finFW=0,fwT=0;
const LINES={a:0,c:'#fff',x:0,y:0};
function pAdd(p,imp){if(parts.length>=Q.pmax){if(!imp)return;parts.shift()}parts.push(p)}
const QN=()=>[.45,.75,1][Q.lvl];
const FX={
  burst(x,y,n,hu,rbw,sp){sp=sp||1;n=Math.ceil(n*QN());for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rand(80,420)*sp;pAdd({k:Math.random()<.3?'st':'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,life:rand(.4,.9),s:rand(3,8),c:`hsl(${rbw?Math.random()*360:(hu||0)+rand(-20,20)},100%,${rand(55,75)|0}%)`})}},
  sparkle(x,y,n,c){n=Math.ceil(n*QN());for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rand(40,260);pAdd({k:'st',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,life:rand(.5,1),s:rand(4,9),c})}},
  ring(x,y,n,c,big,R){for(let i=0;i<n;i++)pAdd({k:'rg',x,y,age:-i*.12,life:big?.8:.5,c,R:R||(big?Math.max(W,H)*.75:110),w:big?14:5},1)},
  coinFly(x,y,n){n=Math.min(n,12);for(let i=0;i<n;i++)pAdd({k:'cn',sx:x+rand(-15,15),sy:y+rand(-15,15),mx:x+rand(-120,120),my:y+rand(-160,-40),age:-i*.03,life:rand(.55,.8),x,y})},
  coinFount(x,y,n){n=Math.ceil(n*QN());for(let i=0;i<n;i++)pAdd({k:'gc',x,y,vx:rand(-320,320),vy:rand(-900,-400),age:0,life:3,s:rand(8,14),r:rand(0,6),vr:rand(6,14)})},
  confetti(n){n=Math.ceil(n*QN());for(let i=0;i<n;i++)pAdd({k:'cf',x:rand(0,W),y:rand(-H*.4,-10),vx:rand(-60,60),vy:rand(100,300),age:0,life:rand(2,3.2),s:rand(6,11),r:rand(0,6),vr:rand(-8,8),c:`hsl(${Math.random()*360|0},100%,60%)`})},
  bolt(x1,y1,x2,y2){const pts=[[x1,y1]],d=Math.hypot(x2-x1,y2-y1),n=Math.max(3,Math.floor(d/16));for(let i=1;i<n;i++){const t=i/n;pts.push([lerp(x1,x2,t)+rand(-12,12),lerp(y1,y2,t)+rand(-12,12)])}pts.push([x2,y2]);pAdd({k:'bt',pts,age:0,life:.28},1)},
  ice(x,y,n){n=Math.ceil(n*QN());for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rand(60,300);pAdd({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,life:rand(.6,1.1),s:rand(3,7),c:Math.random()<.5?'#fff':'#9fe8ff'})}},
  shake(v){shakeV=Math.max(shakeV,v)},
  /* manga speed lines (集中線) toward a point */
  lines(a,c,x,y){LINES.a=Math.max(LINES.a,a);LINES.c=c||'#fff';LINES.x=x==null?W/2:x;LINES.y=y==null?H*.45:y},
  flash(a,c){if(a>=flashA||c!==flashC){flashA=Math.max(flashA,a);flashC=c||'#fff'}},
};
function say(t,x,y,c,sz,o){if(txts.length>70)txts.shift();o=o||{};txts.push({t:String(t),x:clamp(x,40,W-40),y,c:c||'#fff',sz:sz||24,age:0,life:o.life||.9,vy:o.vy||-55})}
function fxUpdate(dt){
  T+=dt;
  if(finFW||(G.on&&G.jp)){fwT-=dt;if(fwT<=0){fwT=.3;const fx=rand(W*.1,W*.9),fy=rand(H*.12,H*.55);FX.burst(fx,fy,34,0,true,1.3);pAdd({k:'rg',x:fx,y:fy,age:0,life:.45,c:'#fff',R:90,w:4});if(G.on)noise(.05,.04,{f:6000})}}
  if(G.on&&G.jp&&Math.random()<.7)pAdd({k:'gc',x:rand(0,W),y:rand(-60,-10),vx:rand(-40,40),vy:rand(250,500),age:0,life:3,s:rand(8,13),r:rand(0,6),vr:rand(6,14)});
  let snd=0;
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;
    if(p.k==='cn'){if(p.age>=p.life){parts.splice(i,1);snd++;continue}if(p.age<0)continue;const t=p.age/p.life,u=1-t;p.x=u*u*p.sx+2*u*t*p.mx+t*t*COINT.x;p.y=u*u*p.sy+2*u*t*p.my+t*t*COINT.y;continue}
    if(p.age>p.life){parts.splice(i,1);continue}
    if(p.k==='rg'||p.k==='bt')continue;
    if(p.k==='gc'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;p.r+=p.vr*dt;if(p.y>H+30)parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.k==='cf'){p.r+=p.vr*dt;p.vx+=Math.sin(T*3+p.s)*20*dt}else{p.vx*=.93;p.vy=p.vy*.93+300*dt}
  }
  if(snd){SFX.coin();UI.coinBump()}
  for(let i=txts.length-1;i>=0;i--){const t=txts[i];t.age+=dt;t.y+=t.vy*dt;if(t.age>t.life)txts.splice(i,1)}
  shakeV*=Math.pow(.02,dt);if(shakeV<.3)shakeV=0;
  flashA=Math.max(0,flashA-dt*2.4);LINES.a=Math.max(0,LINES.a-dt*1.8);
}
/* ---------- draw ---------- */
function drawBg(){
  const md=G.on?G.md:MODES[S.mode]||MODES.normal,R=Math.max(W,H);let spin=.12,rayC='rgba(255,46,136,.05)';
  if(G.on&&G.jp){const g=cx.createRadialGradient(W/2,H*.45,0,W/2,H*.45,R*.8);g.addColorStop(0,'#fff3a0');g.addColorStop(.35,'#ffb400');g.addColorStop(1,'#5a1a00');cx.fillStyle=g;spin=1.6;rayC='rgba(255,255,255,.2)'}
  else if(G.on&&G.fev.on){const hh=(T*(80+G.fev.lv*50))%360,g=cx.createRadialGradient(W/2,H/2,0,W/2,H/2,R*.8);g.addColorStop(0,`hsl(${hh},100%,${58+G.fev.lv*4}%)`);g.addColorStop(1,`hsl(${(hh+90)%360},100%,20%)`);cx.fillStyle=g;spin=.8+G.fev.lv*.4;rayC='rgba(255,255,255,.14)'}
  else{const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,md.bg[0]);g.addColorStop(1,md.bg[1]);cx.fillStyle=g}
  cx.fillRect(0,0,W,H);
  cx.save();cx.translate(W/2,H*.5);cx.rotate(T*spin);cx.fillStyle=rayC;const nr=G.on&&G.jp?24:16;
  for(let i=0;i<nr;i+=2){cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,R,i*Math.PI*2/nr,(i+1)*Math.PI*2/nr);cx.fill()}cx.restore();
  if(Q.lvl>0){cx.globalCompositeOperation='lighter';for(const b of BOKEH){const y=((b.y-T*b.v)%1+1)%1;cx.globalAlpha=.35+.25*Math.sin(T+b.p);cx.drawImage(BK_SPR[b.s],b.x*W-b.r,y*H-b.r,b.r*2,b.r*2)}cx.globalCompositeOperation='source-over'}
  cx.fillStyle='#fff';for(const s of STARS){cx.globalAlpha=.35+.6*Math.abs(Math.sin(T*2+s.p));cx.fillRect(s.x*W,s.y*H,s.s,s.s)}cx.globalAlpha=1;
}
function vign(col,a){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,col.replace('A',a));cx.fillStyle=g;cx.fillRect(0,0,W,H)}
function fevEdge(){const l=G.fev.lv,w=20+l*12,a=.42+.14*l,hb=(T*(140+l*90))%360;
  for(let i=0;i<4;i++){const hh=(hb+i*70)%360,g=i===0?cx.createLinearGradient(0,0,0,w):i===1?cx.createLinearGradient(0,H,0,H-w):i===2?cx.createLinearGradient(0,0,w,0):cx.createLinearGradient(W,0,W-w,0);
    g.addColorStop(0,`hsla(${hh},100%,62%,${a})`);g.addColorStop(1,`hsla(${hh},100%,62%,0)`);cx.fillStyle=g;if(i===0)cx.fillRect(0,0,W,w);else if(i===1)cx.fillRect(0,H-w,W,w);else if(i===2)cx.fillRect(0,0,w,H);else cx.fillRect(W-w,0,w,H)}}
function drawOrb(o){
  let s=1;if(o.age<.18)s=Math.max(.01,easeBack(o.age/.18));
  const rem=o.life-o.age;const a=(o.ty!=='s'&&rem<.5)?(Math.sin(o.age*40)>0?1:.35):1;
  const r=o.r*s*(1+Math.sin(T*6+o.ph)*.04);
  if(o.ty==='s'){drawStar(o,r);return}
  let ox=o.x,oy=o.y;
  if(o.ch){oy+=Math.sin(T*3+o.ph)*5;if(o.ty==='y'){const k=(o.gi||0)/9;ox+=rand(-1,1)*k*9;oy+=rand(-1,1)*k*9}}
  if(G.on&&o.ty==='n'&&G.cn>0&&o.c===G.cc){cx.globalAlpha=.5+.4*Math.sin(T*10);cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(ox,oy,r*1.18,0,7);cx.stroke();cx.globalAlpha=1}
  const sp=orbSpr(o),sz=SPS*(r/SR0)*(o.ty==='y'?1+(o.gi||0)*.04:1);cx.globalAlpha=a;cx.drawImage(sp,ox-sz/2,oy-sz/2,sz,sz);
  if(o.ch){cx.textAlign='center';cx.textBaseline='middle';
    if(o.ty==='y'){const m=GREED[o.gi||0],fs=Math.round(r*(.55+(o.gi||0)*.05));cx.font=font(fs);cx.lineWidth=6;cx.strokeStyle='#3a0050';cx.strokeText('×'+m,ox,oy+2);cx.fillStyle=(o.gi||0)>=6?'#ff5a5a':'#fff';cx.fillText('×'+m,ox,oy+2)}
    if(o.lab){cx.font=font(14);cx.lineWidth=4;cx.strokeStyle='#1a0030';const ly=oy+r+16;cx.strokeText(o.lab,ox,ly);cx.fillStyle=o.ty==='d'?'#ff8a8a':o.ty==='k'&&o.tier==='gold'?'#ffe066':'#fff';cx.fillText(o.lab,ox,ly)}}
  if(o.ty==='b'){const fx=o.x+r*.85,fy=o.y-r*.95;cx.fillStyle=Math.random()<.5?'#ffe600':'#ff5a00';cx.beginPath();cx.arc(fx,fy,3+Math.random()*4,0,7);cx.fill()}
  if(G.on&&G.bonusT>0&&o.ty==='n'){cx.strokeStyle='#ffe600';cx.lineWidth=3;cx.beginPath();cx.arc(o.x,o.y,r*1.08,0,7);cx.stroke()}
  cx.globalAlpha=1;
}
function drawStar(o,r){
  if(Math.random()<.8)pAdd({k:'st',x:o.x-Math.sign(o.vx)*r*.6,y:o.y+rand(-8,8),vx:-o.vx*.15,vy:rand(-20,20),age:0,life:.6,s:rand(4,8),c:`hsl(${rand(40,60)|0},100%,75%)`});
  cx.save();cx.translate(o.x,o.y);cx.rotate(T*4);cx.globalCompositeOperation='lighter';
  const g=cx.createRadialGradient(0,0,0,0,0,r*1.8);g.addColorStop(0,'rgba(255,255,220,.9)');g.addColorStop(1,'rgba(255,200,0,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r*1.8,0,7);cx.fill();
  cx.globalCompositeOperation='source-over';starPath(cx,0,0,r*1.05,r*.45,5);cx.fillStyle='#fff8c0';cx.fill();cx.lineWidth=3;cx.strokeStyle='#ff9d00';cx.stroke();cx.restore();
}
function drawBoss(b){
  if(b.st==='warn')return;
  const r=b.r*(b.st==='dead'?1+b.age*1.5:1)*(1+Math.sin(T*5)*.03)*(1+b.hf*.06),x=b.x,y=b.y;
  cx.save();if(b.st==='dead')cx.globalAlpha=Math.max(0,1-b.age/.8);if(b.kind==='ghost')cx.globalAlpha*=.75+.2*Math.sin(T*9);
  const pal={king:['#ffd0f0','#ff2e88','#4a0028'],metal:['#ffffff','#b8c0d8','#3a4058'],ghost:['#efe0ff','#9a5cff','#2a0a5a'],split:['#e0ffd0','#3bdc6a','#0a4a1a']}[b.kind];
  cx.globalAlpha*=.35;cx.fillStyle=pal[1];cx.beginPath();cx.arc(x,y,r*1.25,0,7);cx.fill();cx.globalAlpha=b.st==='dead'?Math.max(0,1-b.age/.8):(b.kind==='ghost'?.85:1);
  const g=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,pal[0]);g.addColorStop(.6,pal[1]);g.addColorStop(1,pal[2]);cx.fillStyle=g;
  if(b.kind==='ghost'){cx.beginPath();cx.arc(x,y,r,Math.PI,0);for(let i=0;i<=6;i++){const px=x+r-i*(2*r/6),py=y+r*.75+Math.sin(T*8+i)*r*.12+(i%2?r*.18:0);cx.lineTo(px,py)}cx.closePath();cx.fill()}
  else{cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}
  if(b.kind==='metal'){cx.fillStyle='rgba(255,255,255,.5)';const sx=x+Math.sin(T*2)*r*.5;cx.beginPath();cx.ellipse(sx,y-r*.2,r*.12,r*.7,.4,0,7);cx.fill()}
  if(b.kind==='split'){cx.strokeStyle='rgba(0,80,20,.5)';cx.lineWidth=4;cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x,y+r);cx.moveTo(x-r,y);cx.lineTo(x+r,y);cx.stroke()}
  cx.fillStyle='rgba(255,255,255,.6)';cx.beginPath();cx.ellipse(x-r*.35,y-r*.5,r*.28,r*.13,-.5,0,7);cx.fill();
  if(b.kind==='king'){starPath(cx,x,y-r*1.05,r*.42,r*.2,5);cx.fillStyle='#ffd000';cx.fill();cx.strokeStyle='#a05a00';cx.lineWidth=3;cx.stroke();cx.fillStyle='#ffd000';cx.fillRect(x-r*.42,y-r*1.0,r*.84,r*.18)}
  const lx=clamp(((b.lx||x)-x)/W*20,-1,1)*r*.07,ly=clamp(((b.ly||y)-y)/H*20,-1,1)*r*.07,ey=y-r*.08;
  if(b.hf>.4||b.st==='dead'){cx.strokeStyle='#1a0020';cx.lineWidth=Math.max(3,r*.06);cx.lineCap='round';cx.lineJoin='round';const w=r*.11,hg=r*.1;for(const s of [-1,1]){const ex=x+s*r*.32,dr=-s;cx.beginPath();cx.moveTo(ex-dr*w,ey-hg);cx.lineTo(ex+dr*w,ey);cx.lineTo(ex-dr*w,ey+hg);cx.stroke()}}
  else{for(const s of [-1,1]){const ex=x+s*r*.32;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(ex,ey,r*.17,r*.21,0,0,7);cx.fill();cx.fillStyle='#1a0020';cx.beginPath();cx.arc(ex+lx,ey+ly,r*.09,0,7);cx.fill()}}
  cx.strokeStyle='#1a0020';cx.lineWidth=Math.max(3,r*.05);cx.beginPath();if(b.hf>.4)cx.arc(x,y+r*.38,r*.16,0,7);else cx.arc(x,y+r*.25,r*.22,.15*Math.PI,.85*Math.PI);cx.stroke();
  if(b.hf>0){cx.globalAlpha=b.hf*.55;cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}
  cx.restore();
  if(b.st==='fight'||b.st==='in'){
    const bw=Math.min(W*.7,r*2.4),bx=x-bw/2,by=y-r-(b.kind==='king'?r*.6:0)-28;
    cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(bx-2,by-2,bw+4,14);const k=clamp(b.hp/b.mhp,0,1);const hg=cx.createLinearGradient(bx,0,bx+bw,0);hg.addColorStop(0,'#ff3b3b');hg.addColorStop(1,'#ffe600');cx.fillStyle=hg;cx.fillRect(bx,by,bw*k,10);
    cx.font=font(13);cx.textAlign='center';cx.textBaseline='bottom';cx.lineWidth=4;cx.strokeStyle='#000';const nm=b.name+' Lv.'+b.lvl+'  '+Math.ceil(b.tLeft)+'秒';cx.strokeText(nm,x,by-3);cx.fillStyle='#fff';cx.fillText(nm,x,by-3);
  }
}
function drawLines(){
  if(LINES.a<=0)return;const L=LINES,R=Math.hypot(W,H),n=Q.lvl?52:30;cx.save();cx.globalAlpha=Math.min(.85,L.a)*(S.opt.flash?.35:1);cx.fillStyle=L.c;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.1,w=.006+Math.random()*.016,r0=R*(.3+Math.random()*.24);
    cx.beginPath();cx.moveTo(L.x+Math.cos(a)*r0,L.y+Math.sin(a)*r0);cx.lineTo(L.x+Math.cos(a-w)*R,L.y+Math.sin(a-w)*R);cx.lineTo(L.x+Math.cos(a+w)*R,L.y+Math.sin(a+w)*R);cx.closePath();cx.fill()}
  cx.restore();
}
function drawParts(){
  for(const p of parts){
    if(p.k==='cn'){if(p.age<0)continue;cx.fillStyle='#ffcc00';cx.strokeStyle='#b36b00';cx.lineWidth=2;cx.beginPath();cx.arc(p.x,p.y,6,0,7);cx.fill();cx.stroke();continue}
    if(p.k==='gc'){const w=Math.abs(Math.cos(p.r))*p.s+1.5;cx.fillStyle=Math.cos(p.r)>0?'#ffd21f':'#e09a00';cx.strokeStyle='#8a4b00';cx.lineWidth=2;cx.beginPath();cx.ellipse(p.x,p.y,w,p.s,0,0,7);cx.fill();cx.stroke();continue}
    if(p.age<0)continue;const a=1-p.age/p.life;
    if(p.k==='rg'){const k=p.age/p.life;cx.globalAlpha=1-k;cx.strokeStyle=p.c;cx.lineWidth=p.w*(1-k)+1;cx.beginPath();cx.arc(p.x,p.y,k*p.R,0,7);cx.stroke();continue}
    if(p.k==='bt'){cx.globalAlpha=a;cx.lineJoin='round';for(const [lw,c] of [[10,'rgba(160,120,255,.35)'],[3,'#fff']]){cx.strokeStyle=c;cx.lineWidth=lw;cx.beginPath();p.pts.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke()}continue}
    cx.globalAlpha=p.k==='cf'?Math.min(1,a*3):a;cx.fillStyle=p.c;
    if(p.k==='cf'){cx.save();cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);cx.restore()}
    else if(p.k==='st'){const z=p.s*(1+a);cx.beginPath();cx.moveTo(p.x,p.y-z);cx.lineTo(p.x+z*.3,p.y);cx.lineTo(p.x,p.y+z);cx.lineTo(p.x-z*.3,p.y);cx.fill();cx.fillRect(p.x-z,p.y-z*.15,z*2,z*.3)}
    else{cx.beginPath();cx.arc(p.x,p.y,p.s*a+1,0,7);cx.fill()}
  }
  cx.globalAlpha=1;
}
function drawTxt(){
  cx.textAlign='center';cx.textBaseline='middle';
  for(const t of txts){const k=t.age/t.life,sc=k<.12?1+(.12-k)*6:1;cx.globalAlpha=k>.7?(1-k)/.3:1;cx.font=font(t.sz*sc|0);cx.lineWidth=5;cx.strokeStyle='#2a004f';cx.strokeText(t.t,t.x,t.y);cx.fillStyle=t.c;cx.fillText(t.t,t.x,t.y)}
  cx.globalAlpha=1;
}
function draw(){
  cx=cx0;const sm=S.opt.shake,sx=shakeV>.5&&sm>0?rand(-shakeV,shakeV)*sm:0,sy=shakeV>.5&&sm>0?rand(-shakeV,shakeV)*sm:0;cx.save();cx.translate(sx,sy);
  drawBg();
  const OL=G.on?orbs:HO;for(const o of OL)if(!o.ch)drawOrb(o);for(const o of OL)if(o.ch)drawOrb(o);
  if(G.on&&G.boss)drawBoss(G.boss);
  if(G.on){drawLines();drawParts();drawTxt()}
  cx.restore();
  /* outside a run, particles and pop-up text go on the overlay canvas (above the menus, results and gacha) */
  if(!G.on){const any=parts.length||txts.length||flashA>0||LINES.a>0;if(any||ovDirty){cx2.clearRect(0,0,W,H);ovDirty=any;
    if(any){cx=cx2;cx.save();cx.translate(sx,sy);drawLines();drawParts();drawTxt();cx.restore();
      if(flashA>0){cx.globalAlpha=Math.min(1,flashA)*(S.opt.flash?.25:1);cx.fillStyle=flashC;cx.fillRect(0,0,W,H);cx.globalAlpha=1}cx=cx0}}return}
  else if(ovDirty){cx2.clearRect(0,0,W,H);ovDirty=false}
  if(G.on){
    if(G.freezeT>0)vign('rgba(120,220,255,A)',.55);
    if(G.boss&&G.boss.st!=='dead')vign('rgba(255,0,40,A)',.25+.15*Math.sin(T*6));
    if(G.bonusT>0)vign('rgba(255,210,0,A)',.4);
    if(G.spin&&G.spin.type==='sp')vign('rgba(255,0,60,A)',.35+.25*Math.sin(T*14));
    if(G.kOn)vign(`hsla(${(T*120)%360|0},100%,60%,A)`,.22);
    if(G.fev.on)fevEdge();
    if(G.phase==='play'&&G.time<5&&!G.stop)vign('rgba(255,0,40,A)',.25+.2*Math.sin(T*12));
  }
  if(flashA>0){cx.globalAlpha=Math.min(1,flashA)*(S.opt.flash?.25:1);cx.fillStyle=flashC;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
}
/* ---------- home orbs (tap for coins) ---------- */
const HO=[];let hoT=0,HA={y1:200,y2:500};
function homeArea(){const l=document.querySelector('#view .logo'),q=document.querySelector('#view .hhint');if(l&&q){const a=l.getBoundingClientRect().top+4,b=q.getBoundingClientRect().top-4;if(b-a>80){HA.y1=a;HA.y2=b;return}}HA.y1=H*.3;HA.y2=H*.5}
function homeUpdate(dt){
  if(!UI.homeVisible()){HO.length=0;return}
  hoT-=dt;if(hoT<=0&&HO.length<9){hoT=rand(.35,.8);const gold=Math.random()<.06,r=rand(24,38);HO.push({x:rand(r+10,W-r-10),y:rand(HA.y1+r,Math.max(HA.y1+r+1,HA.y2-r)),r,ty:gold?'g':'n',c:randi(0,4),h:0,age:0,life:rand(3,5),vx:rand(-30,30),vy:rand(-25,25),ph:rand(0,6)})}
  for(let i=HO.length-1;i>=0;i--){const o=HO[i];o.age+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<o.r||o.x>W-o.r)o.vx*=-1;if(o.y<HA.y1+o.r||o.y>HA.y2-o.r)o.vy*=-1;if(o.age>o.life)HO.splice(i,1)}
}
function homeTap(x,y){
  if(!UI.homeVisible())return false;let best=null,bd=1e9;for(const o of HO){const d=Math.hypot(o.x-x,o.y-y);if(d<o.r*1.4&&d<bd){bd=d;best=o}}
  if(!best)return false;HO.splice(HO.indexOf(best),1);
  const v=tapValue()*(best.ty==='g'?10:1);earn(v);S.stats.taps++;misEvent('tap',1);
  FX.burst(best.x,best.y,best.ty==='g'?26:14,COLORS[best.c|0].h,best.ty==='g');FX.coinFly(best.x,best.y,best.ty==='g'?6:2);
  say('+'+fmt(v),best.x,best.y,best.ty==='g'?'#ffe600':'#fff',best.ty==='g'?30:22);SFX.tapHome(best.ty==='g');vibL(10);
  const hh=$('hhint');if(hh&&!S.tut.home){S.tut.home=1}
  return true;
}
