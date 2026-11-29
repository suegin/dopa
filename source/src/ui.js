/* ===================== UI ===================== */
const UI={tab:'home',sub:null,buy:1,live:[],hc:{},disp:0,reelT:0,pkT:0,cbT:0};
function setT(id,t){if(UI.hc[id]===t)return;UI.hc[id]=t;const e=$(id);if(e)e.textContent=t}
function setKids(el,key,fn){if(el._k===key)return;el._k=key;el.replaceChildren(...fn().filter(x=>x!=null&&x!==false))}
let bnUntil=0,bnPri=0;
function banner(t,col,pri){pri=pri||1;const now=performance.now();if(now<bnUntil&&pri<bnPri)return;bnPri=pri;bnUntil=now+700;const b=$('bn');b.textContent=t;b.style.color=col||'';b.style.top=(G.on&&G.jp)?'70%':'';b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function banner2(t){const b=$('bn2');b.textContent=t;b.style.top=(G.on&&G.jp)?'80%':'';b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function toast(t,c){const el=h('div',{class:'toast',style:'--c:'+(c||'#ff2e88')},t),box=$('toasts');box.append(el);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),450)},2600)}
function fxBtn(b){b.classList.remove('fx');void b.offsetWidth;b.classList.add('fx')}
function stat(l,v){return h('div',null,l,h('b',null,v))}
/* ---------- modal queue ---------- */
const MQ=[];let mOpen=false;
function modal(build){MQ.push(build);if(!mOpen)nextModal()}
function nextModal(){const b=MQ.shift();if(!b){mOpen=false;$('mdl').classList.remove('on');if(!G.on)UI.render(true);return}mOpen=true;const p=$('mdlp');p.replaceChildren();p.scrollTop=0;b(p,closeModal);$('mdl').classList.add('on')}
function closeModal(){SFX.ui();nextModal()}
/* ---------- menu / tabs ---------- */
UI.homeVisible=()=>!G.on&&!$('menu').hidden&&UI.tab==='home'&&!UI.sub&&!mOpen&&!$('res').classList.contains('on')&&$('gst').hidden;
UI.showMenu=function(tab){$('menu').hidden=false;if(tab)UI.tab=tab;UI.sub=null;UI.render();bgm('home')};
UI.render=function(keep){
  const v=$('view'),st=keep?v.scrollTop:0;v.replaceChildren();v.className='';UI.live=[];
  try{if(UI.sub)SUBV[UI.sub](v);else TABV[UI.tab](v)}catch(e){console.error(e)}
  for(const b of document.querySelectorAll('#nav button'))b.classList.toggle('on',b.dataset.t===UI.tab);
  v.scrollTop=st;UI.tick();requestAnimationFrame(()=>{fitHome();homeArea();measure()});
};
function openSub(s){SFX.ui();UI.sub=s;UI.render()}
function back(v,title){v.append(h('button',{class:'back',onclick:()=>{SFX.ui();UI.sub=null;UI.render()}},'‹ もどる'),h('div',{class:'vh'},h('h2',null,title)))}
function lockV(t,why,d){return h('div',{class:'lockv'},h('b',null,t),why,h('p',{class:'note',style:'text-align:center'},d))}
function buyToggle(){const t=h('div',{class:'tg'});for(const [k,l] of [[1,'×1'],[10,'×10'],['max','MAX']]){const b=h('button',{class:UI.buy===k?'on':'',onclick:()=>{UI.buy=k;for(const x of t.children)x.classList.toggle('on',x===b);SFX.ui();UI.tick()}},l);t.append(b)}return t}
UI.tick=function(){
  setT('rkn',String(S.rank));const need=xpNeed(S.rank);$('xpi').style.width=(S.xp/need*100)+'%';setT('xpt',fmt(S.xp)+'/'+fmt(need));
  UI.dc=UI.dc==null||!isFinite(UI.dc)?S.coins:UI.dc+(S.coins-UI.dc)*.45;if(Math.abs(S.coins-UI.dc)<=Math.max(1,S.coins*1e-4))UI.dc=S.coins;setT('tc',fmt(UI.dc));setT('tr',RATE>0?'+'+fmtR(RATE)+'/秒':'');setT('tg',fmt(S.gems));
  $('pk').hidden=!(S.cryT>0);setT('tk',fmt(S.cry));
  for(const f of UI.live){try{f()}catch(e){}}
  const nb=document.querySelectorAll('#nav button');
  const badge={shop:UPS.some(u=>!(u.ru&&!unl(u.ru))&&!upMaxed(u)&&upCost(u,upLv(u.id))<=S.coins),factory:unl('factory')&&GENS.some((g,i)=>genVisible(i)&&genOpen(i)&&genCostN(g,1)<=S.coins),gacha:S.gems>=GACHA_COST[10]||freePull()||!!(eqItem()&&eqCanUp(eqItem())),more:misBadge()||(presGain()>0&&S.prestiges===0)};
  for(const b of nb){const t=b.dataset.t;let d=b.querySelector('.dot');if(badge[t]&&!d)b.append(h('i',{class:'dot'}));else if(!badge[t]&&d)d.remove();b.classList.toggle('lk',t==='factory'&&!unl('factory'))}
};
UI.coinBump=function(){const now=performance.now();if(now-UI.cbT<120)return;UI.cbT=now;const e=G.on?$('hcn'):$('pc');if(e){e.classList.remove(G.on?'bump2':'bp');void e.offsetWidth;e.classList.add(G.on?'bump2':'bp')}};
/* ---------- home ---------- */
function qbtn(label,fn,badge){const b=h('button',{class:'qb',onclick:fn},label);if(badge)UI.live.push(()=>{const on=badge();let d=b.querySelector('.dot');if(on&&!d)b.append(h('i',{class:'dot'}));else if(!on&&d)d.remove()});return b}
function modeCard(id){
  const m=MODES[id],lock=S.rank<m.rank;
  const c=h('button',{class:'md'+(S.mode===id?' sel':'')+(lock?' lock':''),style:`--c1:${m.c1};--c2:${m.c2};--ac:${m.ac}`,'data-lock':'ランク'+m.rank+'で解放'},
    h('h4',null,m.n),h('p',null,m.d),h('div',{class:'mm'},h('span',null,m.time+'秒'),m.score!==1?h('span',null,'スコア×'+m.score):null,m.coin!==1?h('span',null,'コイン×'+m.coin):null,id==='gold'?h('span',null,'ボスなし'):null),
    id==='normal'?h('div',{class:'bs'},'★'+(S.diff+1)+' '+DIFFS[S.diff].n+'  ベスト '+fmt(S.bestD[S.diff]||0)):h('div',{class:'bs'},'ベスト '+fmt(S.best[id]||0)),!lock&&id===bonusMode()?h('div',{class:'bday'},'本日ボーナス コイン・経験値×2'):null);
  c.onclick=()=>{if(lock){SFX.err();toast('ランク'+m.rank+'で解放されます','#ff3b3b');return}S.mode=id;SFX.ui();if(UI.dfw)UI.dfw.hidden=id!=='normal';for(const e of c.parentNode.children)e.classList.toggle('sel',e===c);c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});saveSoon()};
  return c;
}
function fitHome(){const v=$('view');if(!v||!v.classList.contains('home'))return;v.classList.remove('c1','c2','c3','c4');for(const c of ['c1','c2','c3','c4']){if(v.scrollHeight-v.clientHeight<=1)break;v.classList.add(c)}}
function vHome(v){
  v.className='home';
  v.append(h('div',{class:'logo'},'ドパドパ',h('small',null,'FEVER∞')));
  v.append(h('div',{class:'hfield'}));
  const tv=h('b');v.append(h('div',{class:'hhint'},'浮かぶ玉をタップで ',h('b',null,'コイン'),'（1タップ ',tv,'）'));
  const ng=nextGoal();if(ng)v.append(h('button',{class:'goal'+(ng[1]?' ia':''),onclick:ng[1]||null},'▶ '+ng[0]));
  v.append(h('div',{class:'hq ia'},qbtn('ミッション',()=>openSub('missions'),misBadge),qbtn('実績',()=>openSub('ach')),qbtn('図鑑',()=>openSub('dex')),presVisible()?qbtn('覚醒',()=>openSub('prestige'),()=>presGain()>0&&S.prestiges===0):null));
  const mc=h('div',{class:'modes ia'});for(const id of MODE_ORDER)mc.append(modeCard(id));v.append(mc);
  const dfw=diffRow(mc);dfw.hidden=S.mode!=='normal';UI.dfw=dfw;v.append(dfw);
  const ec=eqChip(()=>{SFX.ui();if(eqItem()||cardsOwned())openSub('equip');else{UI.tab='gacha';UI.sub=null;UI.render()}});ec.classList.add('ia','home');v.append(ec);
  const pb=h('button',{class:'btn p play ia',onclick:()=>{SFX.ui();runStart(S.mode)}});v.append(pb);
  UI.live.push(()=>{setKids(pb,S.mode+S.diff,()=>['PLAY ▶ '+MODES[S.mode].n+(S.mode==='normal'?' ★'+(S.diff+1):'')]);tv.textContent=fmt(tapValue())});
  requestAnimationFrame(()=>{const sel=mc.querySelector('.sel');if(sel)mc.scrollLeft=sel.offsetLeft-(mc.clientWidth-sel.clientWidth)/2});
}
function diffLockText(i){const D=DIFFS[i],p=DIFFS[i-1],ok=S.grD&&S.grD[i-1]!=null&&S.grD[i-1]<=2;return '★'+i+'「'+p.n+'」でS以上'+(S.rank<D.rank?(ok?'達成済み・':'＋')+'ランク'+D.rank:'')+'で解放'}
function diffRow(mc){
  const wrap=h('div',{class:'dfw ia'}),row=h('div',{class:'dfs'}),info=h('div',{class:'dfi'});wrap.append(row,info);
  const draw=()=>{
    row.replaceChildren();
    for(let i=0;i<DIFFS.length;i++){const D=DIFFS[i],lock=i>(S.dmax|0),g=S.grD&&S.grD[i]!=null?GRADES[S.grD[i]][0]:'';
      row.append(h('button',{class:'df'+(i===S.diff?' on':'')+(lock?' lk':''),style:'--c:'+D.c,onclick:()=>{if(lock){SFX.err();toast(diffLockText(i),'#ff3b3b');return}S.diff=i;SFX.ui();vibL(8);saveSoon();draw();
          const card=mc&&mc.querySelector('.md.sel .bs');if(card)card.textContent='★'+(S.diff+1)+' '+DIFFS[S.diff].n+'  ベスト '+fmt(S.bestD[S.diff]||0)}},
        h('b',null,'★'+(i+1)),h('span',null,D.n),lock?h('i',null,'LOCK'):g?h('em',{class:'g'+g.length},g):null))}
    const D=DIFFS[S.diff],T=gradeT('normal',S.diff);
    info.replaceChildren(h('div',null,h('b',{style:'color:'+D.c},'★'+(S.diff+1)+' '+D.n),'　コイン×'+D.coin+'・経験値×'+D.xp+(D.gem?'・S以上でジェム+'+D.gem:'')),
      h('div',{class:'dft'},'S '+fmt(T[2])+'　SS '+fmt(T[1])+'　SSS '+fmt(T[0])),
      S.diff===(S.dmax|0)&&S.dmax<DIFFS.length-1?h('div',{class:'dfn'},'次の難易度: '+diffLockText(S.dmax+1)):'');
  };
  draw();UI.dfDraw=draw;return wrap;
}
/* ---------- shop ---------- */
function autoToggle(key,label){
  if(!autoOn())return null;const A=S.auto||(S.auto={up:1,gen:1});
  const b=h('button',{class:'auto'+(A[key]!==0?' on':''),onclick:()=>{A[key]=A[key]!==0?0:1;b.classList.toggle('on',A[key]!==0);SFX.ui();saveSoon();if(A[key])autoBuy()}},h('i'),label);
  return b;
}
function vShop(v){
  v.append(h('div',{class:'vh'},h('h2',null,'強化'),buyToggle()),h('p',{class:'vsub'},'コインでずっと強くなる永久強化（覚醒するとリセット）。',h('b',null,'スコア倍率'),'は10レベルごとに★がつき、効果が×2・×4・×10…と跳ね上がる!'));
  const at=autoToggle('up','オート購入');if(at)v.append(h('div',{class:'autow'},at));
  for(const cat in UPC){const ups=UPS.filter(u=>u.cat===cat&&!(u.ru&&!unl(u.ru)));if(!ups.length)continue;ups.sort((a,b)=>(upMaxed(a)?1:0)-(upMaxed(b)?1:0));v.append(h('h3',null,UPC[cat][0]));for(const u of ups)v.append(upRow(u))}
}
/* floating feedback text over a DOM element */
function popTxt(el,t,c,big){const r=el.getBoundingClientRect();const e=h('div',{class:'ftx'+(big?' big':''),style:`left:${r.left+r.width/2}px;top:${r.top-4}px;--c:${c||'#9fffc0'}`},t);document.body.append(e);setTimeout(()=>e.remove(),big?1400:950)}
function rowFlash(row,cls){row.classList.remove('flash','flash2');void row.offsetWidth;row.classList.add(cls||'flash')}
function upEffTxt(u,lv){if(!lv)return 'なし';const t=upVal(u,lv);return u.star&&upStars(lv)?t+' ×'+upStarMul(lv):t}
function upRow(u){
  const nm=h('b'),ds=h('span'),b=h('button',{class:'buy'}),bar=h('i'),sl=h('small',{class:'stl2'});
  const row=h('div',{class:'row up'+(u.star?' star':'')},h('div',{class:'ic',style:'--c:'+UPC[u.cat][1]},u.ic),h('div',{class:'tx'},nm,ds,u.star?h('div',{class:'stp'},h('div',{class:'prog'},bar),sl):null),b);
  b.onclick=()=>{const l0=upLv(u.id),n=buyUp(u.id,UI.buy);if(!n){SFX.err();return}
    const l1=upLv(u.id);fxBtn(b);UI.tick();
    if(u.star&&upStars(l1)>upStars(l0)){rowFlash(row,'flash2');popTxt(b,'★'+upStars(l1)+' 効果×'+upStarMul(l1)+'!!','#ffe600',1);SFX.syn();hx('syn');FX.confetti(70);toast(u.n+' ★'+upStars(l1)+'!! 効果が×'+upStarMul(l1)+'に','#ffe600')}
    else if(u.max&&l1>=upMax(u)){rowFlash(row,'flash2');popTxt(b,'MAX!!','#ffe600',1);SFX.level();hx('level');FX.confetti(50)}
    else{rowFlash(row);popTxt(b,'+'+n+'レベル',null);SFX.buy();vibL(15)}};
  UI.live.push(()=>{
    const lv=upLv(u.id),mx=upMaxed(u),p=mx?null:upPlan(u,UI.buy);
    const um=upMax(u),nl=mx?upNextLB(u):0;
    setKids(nm,lv+'|'+um+'|'+nl,()=>[u.n,h('small',{class:'lv'},'Lv.'+lv+(u.max?'/'+um:'')),u.star&&upStars(lv)?h('small',{class:'stars'},'★'+upStars(lv)):null,nl?h('small',{class:'lbn'},'ランク'+nl+'で上限+'+u.lb):null]);
    setKids(ds,lv+'|'+(p?p.n:0),()=>{const nx=p?lv+p.n:lv,up=u.star&&upStars(nx)>upStars(lv);
      return [u.d+' ',h('b',{class:'cv'},upEffTxt(u,lv)),mx?'':' → ',mx?'':h('em',{class:up?'jump':''},upEffTxt(u,nx))]});
    if(u.star){const r=lv%STAR_EVERY;bar.style.width=(r/STAR_EVERY*100)+'%';setKids(sl,lv,()=>['あと'+(STAR_EVERY-r)+'レベルで ★'+(upStars(lv)+1)+'（効果×'+msMul(upStars(lv)+1)+'）'])}
    if(mx){b.className='buy mx';b.disabled=true;setKids(b,'mx',()=>['MAX'])}
    else{b.disabled=false;b.className='buy'+(p.cost<=S.coins?' can':'');setKids(b,p.n+'|'+p.cost,()=>[h('small',null,'×'+p.n),fmt(p.cost)])}
  });
  return row;
}
/* ---------- factory ---------- */
function vFactory(v){
  if(!unl('factory')){v.append(lockV('工場','ランク'+UNL.factory+'で解放','施設を買うと、放置しているだけでコインが増えていきます。まずは1回プレイしてみよう'));return}
  const rate=h('b'),cap=h('b');
  v.append(h('div',{class:'vh'},h('h2',null,'工場'),buyToggle()),h('p',{class:'vsub'},'毎秒 ',rate,' コイン',h('br'),'アプリを閉じていても最大 ',cap,' 生産'));
  const at=autoToggle('gen','オート購入');if(at)v.append(h('div',{class:'autow'},at));
  UI.live.push(()=>{rate.textContent='+'+fmtR(RATE);cap.textContent=fmtS(offlineCap())});
  GENS.forEach((g,i)=>{if(genVisible(i)&&genOpen(i))v.append(genRow(g,i));
    else if(i>0&&genVisible(i)&&!genOpen(i)&&genOpen(i-1))v.append(h('div',{class:'row tease'},h('div',{class:'ic',style:'--c:#555'},'🔒'),h('div',{class:'tx'},h('b',null,g.n),h('span',null,'ランク'+g.rk+'で解放 ・ 1個 基本'+fmt(g.p)+'/秒')),h('button',{class:'buy',disabled:true},fmt(g.c))));
    else if(i>0&&genVisible(i-1)&&genN(GENS[i-1].id)>0&&!genVisible(i))v.append(h('div',{class:'row tease'},h('div',{class:'ic',style:'--c:#555'},'?'),h('div',{class:'tx'},h('b',null,'？？？'),h('span',null,'ひとつ前の施設を買うと解放'+(genOpen(i)?'':'（ランク'+g.rk+'）'))),h('button',{class:'buy',disabled:true},fmt(g.c))))});
  v.append(h('p',{class:'note'},'同じ施設を10・20・40・60・100・200…個そろえるたびに、その施設の生産ボーナスが×2・×4・×10・×20・×40・×100…と増えます。施設の値段は2個ごとに上がります。ゲームの評価が高いほど「工場ボーナス」で生産量の何秒分ものコインがもらえます'));
}
function genRow(g,i){
  const nm=h('b'),ds=h('span'),bar=h('i'),b=h('button',{class:'buy'});
  const row=h('div',{class:'row gen'},h('div',{class:'ic',style:'--c:hsl('+(i*37%360)+',85%,55%)'},String(i+1)),h('div',{class:'tx'},nm,ds,h('div',{class:'prog'},bar)),b);
  b.onclick=()=>{const was=genN(g.id);const n=buyGen(g.id,UI.buy);if(!n){SFX.err();return}
    fxBtn(b);const ms2=genMs(genN(g.id))>genMs(was);
    if(ms2){const bm=msMul(genMs(genN(g.id)));rowFlash(row,'flash2');popTxt(b,'生産×'+bm+'!!','#ffe600',1);toast(g.n+'の生産ボーナスが×'+bm+'に!!','#ffb400');SFX.syn();hx('syn');FX.confetti(60)}
    else{rowFlash(row);popTxt(b,'+'+n+'個',null);SFX.buy();vibL(15)}
    if(!was||ms2)UI.render(true);else UI.tick()};
  UI.live.push(()=>{
    const n=genN(g.id),nx=genNextMs(n),p=genPlan(g,UI.buy);
    const k=genMs(n);setKids(nm,n,()=>[g.n,h('small',{class:'lv'},n+'個'),k?h('small',{class:'stars'},'×'+msMul(k)):null]);
    setKids(ds,n+'|'+genUnit(g),()=>[g.d,h('br'),'1個 基本'+fmtR(genBase(g))+'/秒 ・ 合計 ',h('em',null,fmtR(genRate(g))+'/秒'),nx?'　あと'+(nx-n)+'個で×'+msMul(k+1):'']);
    bar.style.width=nx?(n/nx*100)+'%':'100%';
    b.className='buy'+(p.cost<=S.coins?' can':'');setKids(b,p.n+'|'+p.cost,()=>[h('small',null,'×'+p.n),fmt(p.cost)]);
  });
  return row;
}
/* ---------- equipment / gacha ---------- */
const RSTAR={N:1,R:2,SR:3,SSR:4,UR:5};
function cardEl(c,o){
  o=o||{};const unk=o.unk,A=ATTR[c.a];
  return h('div',{class:'card r-'+c.r+(unk?' unk':'')+(o.big?' big':'')+(o.eq?' eqd':''),style:`--sc:${A.c};--rc:${RCOL[c.r]}`},
    h('div',{class:'cr'},c.r),h('div',{class:'cst'},'★'.repeat(RSTAR[c.r])),h('div',{class:'cg'},unk?'?':c.g),h('div',{class:'cn'},unk?'？？？':c.n),
    o.lv&&!unk?h('div',{class:'cl'+(o.up?' up':'')},(o.lv>=EQ_MAX?'MAX':'Lv.'+o.lv)+(o.up?'↑':'')):null,o.nw?h('div',{class:'cnw'},'NEW'):null,
    h('div',{class:'cat'},A.n),o.eq?h('div',{class:'ceq'},'装備中'):null);
}
function pctS(x){return '+'+fmt(Math.round(x*100))+'%'}
/* the lines that explain one item */
function eqLines(c,lv,full){
  const A=ATTR[c.a],E=EQ[c.r],L=Math.max(1,lv||1),k=eqK(c),out=[];
  out.push(h('div',{class:'eql'},h('i',{style:'--c:'+A.c},A.g),h('b',null,A.n+'属性'),h('span',null,A.d)));
  out.push(h('div',{class:'eql'},h('i',{style:'--c:#ffe600'},'↑'),h('b',null,'スコア・コイン・生産 '+pctS(eqBase(c,L))),full&&L<EQ_MAX?h('span',null,'Lv.'+(L+1)+'で '+pctS(eqBase(c,L+1))+'・Lv.MAXで '+pctS(eqBase(c,EQ_MAX))):null));
  out.push(h('div',{class:'eql'},h('i',{style:'--c:'+A.c},'◎'),h('b',null,A.n+'の強化が出やすい（×'+E.aff+'）'),E.g?h('span',null,'強化の選択肢に必ず1つ出る'):null));
  out.push(h('div',{class:'eql'},h('i',{style:'--c:#ff2e88'},'共'),h('b',null,'共鳴：'+A.n+'の強化 '+k+'つごとに スコア×2→×4→×10…'),L>=EQ_MAX?h('span',null,'Lv.MAX：毎回 共鳴Lv.1（×2）からスタート'):full?h('span',null,'Lv.MAXで毎回 共鳴Lv.1（×2）からスタート'):null));
  if(c.sd)out.push(h('div',{class:'eql sk'},h('i',{style:'--c:'+RCOL[c.r]},'技'),h('b',null,'スキル'),h('span',null,c.sd)));
  return out;
}
function eqChip(onclick){
  const e=eqItem();
  if(!e)return h('button',{class:'eqc none',onclick},h('b',null,'装備なし'),h('span',null,'ガチャで装備を手に入れよう ›'));
  const lv=cardLv(e.id),A=ATTR[e.a];
  return h('button',{class:'eqc',style:'--c:'+A.c+';--rc:'+RCOL[e.r],onclick},h('i',null,e.g),h('div',null,h('b',null,e.n,h('small',null,' '+e.r+' Lv.'+(lv>=EQ_MAX?'MAX':lv))),h('span',null,A.n+'属性 ・ 共鳴は'+eqK(e)+'つごと'+(lv>=EQ_MAX?'（Lv.1スタート）':'')+' ・ '+pctS(eqBase(e,lv)))),h('em',null,'変更 ›'));
}
function vGacha(v){
  const pu=CARD_BY[pickupId()];
  v.append(h('div',{class:'vh'},h('h2',null,'ドパミンガチャ'),h('button',{class:'qb',onclick:()=>openSub('dex')},'図鑑 '+cardsOwned()+' / 48')));
  v.append(eqChip(()=>openSub('equip')));
  const tl=h('b');
  v.append(h('div',{class:'gban',style:'--rc:'+RCOL[pu.r]},
    h('div',null,h('div',{class:'pu'},'PICK UP!! ',h('em',null,pu.r),h('em',{class:'pa',style:'--c:'+ATTR[pu.a].c},ATTR[pu.a].n)),h('h4',null,pu.n),
      h('p',{class:'pud'},pu.sd),h('p',{class:'puf'},pu.r+'が出たら50%でこの装備',h('br'),'入れ替えまで ',tl)),
    cardEl(pu,{lv:cardLv(pu.id)})));
  UI.live.push(()=>{tl.textContent=fmtS(msToMidnight()/1000)});
  const pb=h('i'),pt=h('div',{class:'ptx'});v.append(h('div',{class:'pity'},pt,h('div',{class:'pbar'},pb)));
  const bf=h('button',{class:'btn free',onclick:()=>doPull(1,true)});
  const b1=h('button',{class:'btn',onclick:()=>doPull(1)}),b10=h('button',{class:'btn p',onclick:()=>doPull(10)});
  v.append(bf,h('div',{class:'gbtns'},b1,b10));
  UI.live.push(()=>{
    bf.hidden=!freePull();setKids(bf,'f',()=>['無料ガチャ!!',h('small',null,'1日1回、単発がタダで引ける')]);
    setKids(b1,'a',()=>['単発',h('small',null,'ジェム 100')]);setKids(b10,'a',()=>['10連',h('small',null,'ジェム 1,000・SR以上1つ確定')]);b1.disabled=S.gems<100;b10.disabled=S.gems<1000;
    const pm=pityMax();pb.style.width=Math.min(100,S.pity/pm*100)+'%';
    setKids(pt,S.pity+'|'+pm+'|'+S.gems,()=>['UR確定まで あと ',h('b',null,(pm-S.pity)+'回'),h('span',null,'所持 ',h('b',null,fmt(S.gems)),' ジェム')])});
  const rt=h('div',{class:'rates'});for(const r of ['UR','SSR','SR','R','N'])rt.append(h('div',null,h('b',{style:'color:'+RCOL[r]},r),h('small',null,'★'.repeat(RSTAR[r])),trimZ((GACHA_RATE[r]*100).toFixed(1))+'%',h('small',null,'エキス'+EQ[r].ess)));
  v.append(h('h3',null,'排出率'),rt,h('p',{class:'vsub',style:'margin-top:8px'},'ガチャから出るのは「装備」。1つだけ装備でき、その属性の強化がゲーム中に出やすくなります。同じ属性の強化を集めると「共鳴」でスコアが×2→×4→×10…と跳ね上がる! 同じ装備が出るとLv.UP（Lv.MAXの後はジェムに）。引くたびにエキスがたまり、好きな装備を強化できます。80回引くとURが確定（天井）'));
  v.append(h('h3',null,'ジェムの集め方'),h('p',{class:'note'},'ミッション・ログインボーナス・実績・ランクアップ・高評価（S以上）・ゲーム中のジェム玉・JACKPOT・ボス撃破で手に入ります'));
}
function doPull(n,free){if(UI.gBusy)return;const res=gachaPull(n,free);if(!res){SFX.err();toast(free?'今日の無料ガチャは引きました':'ジェムが足りません','#ff3b3b');return}SFX.ui();gachaStage(res,n)}
/* gacha presentation: capsule (color = best rarity, may upgrade while shaking) → cards dealt face-down → flips (SSR/UR get their own show) → summary */
function gachaStage(res,n){
  const st=$('gst'),cap=$('gcap'),hint=$('ghint'),box=$('gcards'),cut=$('gcut'),sum=$('gsum'),skip=$('gskip'),ok=$('gok'),again=$('gagain');
  UI.gBusy=true;st.hidden=false;bgm('gacha');box.replaceChildren();box.className='gcards'+(n===1?' one':'');sum.hidden=true;sum.replaceChildren();ok.hidden=true;again.hidden=true;skip.hidden=false;cut.hidden=true;hint.textContent='';
  const ri=r=>RAR.indexOf(r.c.r),top=Math.max(...res.map(ri)),tier=top>=4?3:top>=3?2:top>=2?1:0;
  let cur=tier;if(tier>=2&&Math.random()<.5)cur=Math.max(0,tier-1-(tier===3&&Math.random()<.4?1:0));
  const TC=['#3aa7ff','#c04dff','#ffc400','#ff2e88'];
  cap.className='gcap t'+cur;cap.style.display='';
  let timers=[],phase=0,fast=false,idx=0;const slots=[];
  const T=(fn,ms)=>timers.push(setTimeout(fn,ms));
  const ctr=el=>{const r=el.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
  SFX.gDrop();hx('gshake');
  T(()=>{hint.textContent=n===1?'タップでオープン!':'タップで10連オープン!';phase=1},650);
  T(()=>{if(phase===1)shake()},2600);
  function shake(){
    if(phase!==1)return;phase=2;hint.textContent='';
    const ups=[];let c=cur;while(c<tier){c++;ups.push(c)}
    [0,1,2].forEach(i=>T(()=>{cap.classList.remove('shk');void cap.offsetWidth;cap.classList.add('shk');SFX.gShake(i);hx('gshake');
      const u=i>=1?ups.shift():null;if(u!=null){cur=u;cap.className='gcap t'+cur+' shk';const [x,y]=ctr(cap);FX.flash(.6,TC[cur]);FX.sparkle(x,y,40,TC[cur]);FX.lines(.9,TC[cur],x,y);SFX.gUpg(cur);hx('gupg');
        hint.textContent=cur===3?'虹色!?!?':cur===2?'金色!!':'!?';hint.className='gmsg up t'+cur}},i*520));
    T(open,1650);
  }
  function open(){
    phase=3;const [x,y]=ctr(cap);cap.classList.add('open');FX.flash(1,cur===3?'#fff':TC[cur]);FX.lines(1,cur>=2?TC[cur]:'#fff',x,y);FX.sparkle(x,y,cur>=2?90:50,TC[cur]);if(cur>=2)FX.confetti(cur===3?160:70);
    SFX.gOpen(cur);hx('gopen',cur);hint.textContent='';hint.className='gmsg';
    T(deal,420);
  }
  function deal(){
    cap.style.display='none';phase=4;
    res.forEach((r,i)=>{const rr=r.c.r,s=h('div',{class:'gslot',style:'animation-delay:'+(i*.05)+'s'},h('div',{class:'gflip'},h('div',{class:'gback'},h('b',null,'DP')),h('div',{class:'gfront'},face(r))));slots.push(s);box.append(s)});
    SFX.deal(n);T(flipNext,n===1?450:650);
  }
  function face(r){const e=cardEl(r.c,{lv:r.lv,nw:r.nw,up:!r.nw&&r.lv>r.lv0});if(r.conv)e.append(h('div',{class:'conv'},'+'+r.conv+'ジェム'));return e}
  function flipNext(){
    if(idx>=res.length){T(done,350);return}
    const i=idx++,r=res[i],s=slots[i],k=ri(r);
    if(k>=4&&!fast){s.classList.add('glow-u');T(()=>urCut(r,()=>{flip(s,r,k);T(flipNext,700)}),350);return}
    if(k>=3&&!fast){s.classList.add('glow-g');SFX.gUpg(2);hx('gupg');T(()=>{flip(s,r,k);T(flipNext,750)},420);return}
    if(k>=2&&!fast){s.classList.add('glow-p');T(()=>{flip(s,r,k);T(flipNext,380)},160);return}
    flip(s,r,k);T(flipNext,fast?60:n===1?0:150);
  }
  function flip(s,r,k){
    s.classList.add('on');SFX.card(r.c.r);const [x,y]=ctr(s);
    if(k>=2)FX.sparkle(x,y,k>=4?80:k>=3?50:20,RCOL[r.c.r]);
    if(k>=3){FX.flash(k>=4?.9:.5,k>=4?'#fff':'#ffd000');FX.lines(k>=4?1:.6,k>=4?'#fff':'#ffd000',x,y);s.append(h('div',{class:'gstamp r-'+r.c.r},r.c.r+'!!'));hx(k>=4?'jpEnd':'tri')}
    else if(k>=2)hx('pair');else vibL(8);
    if(r.nw)T(()=>{SFX.chain(3)},180);
  }
  function urCut(r,then){
    cut.hidden=false;cut.replaceChildren(h('div',{class:'gcr'}),h('b',{class:'gcu'},'UR'),h('div',{class:'gct'},'確定!!'),h('div',{class:'gcn'},r.c.n));
    SFX.urFan();hx('jpMax');FX.flash(1,'#fff');FX.confetti(200);
    T(()=>{cut.hidden=true;then()},1500);
  }
  function done(){
    phase=5;skip.hidden=true;ok.hidden=false;
    const cnt={};for(const r of res)cnt[r.c.r]=(cnt[r.c.r]||0)+1;const nn=res.filter(r=>r.nw).length,cv=res.reduce((a,r)=>a+r.conv,0),es=res.reduce((a,r)=>a+(r.ess||0),0);
    sum.replaceChildren(...['UR','SSR','SR','R','N'].filter(r=>cnt[r]).map(r=>h('span',{style:'--c:'+RCOL[r]},r+' ×'+cnt[r])),...(nn?[h('span',{class:'nw'},'NEW ×'+nn)]:[]),...(cv?[h('span',{style:'--c:#9fffc0'},'+'+cv+'ジェム')]:[]),...(es?[h('span',{style:'--c:#7cf5ff'},'エキス +'+fmt(es))]:[]),
      ...(res.auto?[h('span',{class:'nw',style:'--c:'+ATTR[CARD_BY[res.auto].a].c},'「'+CARD_BY[res.auto].n+'」を装備しました')]:[]),
      ...(n===1?[h('div',{class:'g1d'},h('b',{style:'color:'+ATTR[res[0].c.a].c},ATTR[res[0].c.a].n+'属性'),' ・ スコア・コイン・生産 '+pctS(eqBase(res[0].c,res[0].lv))+(res[0].c.sd?' ・ '+res[0].c.sd:''))]:[]));sum.hidden=false;
    again.hidden=!(n===10?S.gems>=1000:S.gems>=100);setKids(again,n+'|'+S.gems,()=>['もう一回 ',h('small',null,n===10?'10連 ジェム1,000':'単発 ジェム100')]);
    if(top>=3)SFX.rankUp();UI.gBusy=false;
  }
  st.onclick=e=>{if(e.target.closest('button'))return;if(phase===1)shake();else if(phase===4)fast=true};
  skip.onclick=()=>{SFX.ui();timers.forEach(clearTimeout);timers=[];cut.hidden=true;cap.style.display='none';hint.textContent='';
    if(phase<4){phase=4;res.forEach(r=>{const s=h('div',{class:'gslot on'},h('div',{class:'gflip'},h('div',{class:'gback'}),h('div',{class:'gfront'},face(r))));slots.push(s);box.append(s)})}
    else slots.forEach(s=>s.classList.add('on'));idx=res.length;done()};
  const close=()=>{SFX.ui();timers.forEach(clearTimeout);st.hidden=true;st.onclick=null;UI.gBusy=false;bgm('home');UI.render(true)};
  ok.onclick=close;
  again.onclick=()=>{timers.forEach(clearTimeout);const r2=gachaPull(n);if(!r2){SFX.err();return}SFX.ui();gachaStage(r2,n)};
}
/* ---------- more ---------- */
function vMore(v){
  v.append(h('div',{class:'vh'},h('h2',null,'メニュー')));
  const tiles=[['missions','ミッション','毎日の目標とログインボーナス',misBadge],['ach','実績',Object.keys(S.ach).length+' / '+ACH.length+' 解除'],['equip','装備',eqItem()?eqItem().n+'（'+ATTR[eqItem().a].n+'）':'ガチャで手に入る',()=>{const e=eqItem();return !!(e&&eqCanUp(e))}],['dex','図鑑',cardsOwned()+' / 48 種類'],
    ['prestige','覚醒',presVisible()?'リセットして永久に強くなる':'まだ解放されていません',()=>presGain()>0,!presVisible()],['stats','統計','これまでの記録'],['help','あそびかた','玉の種類とシステム'],['talent','タレント',unl('talent')?'流派を選んで永久強化':'ランク'+UNL.talent+'で解放',()=>talPending()>=0,!unl('talent')],['settings','設定','音・振動・表示'],['data','データ','引き継ぎ・リセット']];
  const t=h('div',{class:'tiles'});
  for(const [id,n,d,bd,lk] of tiles){const b=h('button',{class:'tile'+(lk?' lk':''),onclick:()=>openSub(id)},h('b',null,n),h('span',null,d));if(bd)UI.live.push(()=>{const on=bd();let x=b.querySelector('.dot');if(on&&!x)b.append(h('i',{class:'dot'}));else if(!on&&x)x.remove()});t.append(b)}
  v.append(t);
}
function vMissions(v){
  ensureDaily();back(v,'ミッション');
  v.append(h('h3',null,'ログインボーナス（通算'+S.login.days+'日）'));
  const cal=h('div',{class:'cal'}),cur=(S.login.days-1)%7;for(let i=0;i<7;i++)cal.append(h('div',{class:i<cur?'got':i===cur?'now':''},(i+1)+'日目',h('b',null,LOGIN_R[i]),'ジェム'));v.append(cal);
  v.append(h('h3',null,'デイリーミッション'),h('p',{class:'vsub'},'あと '+fmtS(msToMidnight()/1000)+' で新しいミッションに'));
  S.daily.ms.forEach((m,i)=>v.append(misRow(m,i)));
  const ab=h('button',{class:'btn c',onclick:()=>{const g=claimAllBonus();if(g){SFX.buy();toast('全達成ボーナス +'+g+'ジェム','#22e5ff');UI.tick()}else SFX.err()}});v.append(ab);
  UI.live.push(()=>{const can=allClaimable();ab.disabled=!can;setKids(ab,can+'|'+S.daily.bonus,()=>[S.daily.bonus?'全達成ボーナス受取済':'全達成ボーナス',h('small',null,'3つすべて受け取ると +100ジェム')])});
}
function misRow(m,i){
  const def=MIS_BY[m.id],bar=h('i'),sp=h('span'),b=h('button',{class:'buy'});
  const row=h('div',{class:'mis'},h('b',null,def.t(m.goal)),b,sp,h('div',{class:'prog'},bar));
  b.onclick=()=>{const r=claimMission(i);if(r){SFX.buy();fxBtn(b);toast('+'+r.gems+'ジェム ＋'+fmt(r.coins)+'コイン','#3bdc6a');UI.tick()}else SFX.err()};
  UI.live.push(()=>{const rw=misReward(),can=!m.cl&&m.prog>=m.goal;bar.style.width=(m.prog/m.goal*100)+'%';setKids(sp,m.prog+'|'+rw.coins,()=>[fmt(m.prog)+' / '+fmt(m.goal)+'　報酬 '+rw.gems+'ジェム＋'+fmt(rw.coins)+'コイン']);row.classList.toggle('done',m.cl);b.className='buy'+(can?' can':m.cl?' mx':'');b.disabled=!can;setKids(b,m.cl?'d':can?'c':'n',()=>[m.cl?'受取済':can?'受け取る':'未達成'])});
  return row;
}
function vAch(v){
  back(v,'実績');const n=Object.keys(S.ach).length;
  v.append(h('p',{class:'vsub'},n+' / '+ACH.length+' 解除 ・ 実績1つごとにスコアとコイン ',h('b',null,'+2%'),'（いま ',h('b',null,'+'+n*2+'%'),'）'));
  const sorted=ACH.slice().sort((a,b)=>(S.ach[b.id]?1:0)-(S.ach[a.id]?1:0));
  for(const a of sorted){const d=!!S.ach[a.id];v.append(h('div',{class:'ach'+(d?' done':'')},h('div',{class:'ai'},d?'★':'?'),h('div',null,h('b',null,a.n),h('span',null,a.d)),h('small',null,'+'+a.r)))}
}
function vDex(v){
  back(v,'図鑑');v.append(h('p',{class:'vsub'},cardsOwned()+' / 48 種類 ・ タップで装備の詳細'));
  for(const a of ATTR_ORDER){const A=ATTR[a],n=attrCount(a);
    v.append(h('div',{class:'sers',style:'--c:'+A.c},h('b',null,A.n),h('span',null,n+' / 8'),h('em',{class:'no'},A.d)));
    const g=h('div',{class:'dex'});for(const c of CARDS.filter(c=>c.a===a)){const e=cardEl(c,{lv:cardLv(c.id),unk:!cardCnt(c.id),eq:S.eq===c.id});e.onclick=()=>{SFX.ui();itemModal(c)};g.append(e)}v.append(g)}
}
/* equipment list: the equipped item on top, then everything owned (filter by attribute) */
function vEquip(v){
  back(v,'装備');
  const e=eqItem(),es=h('b');
  v.append(h('p',{class:'vsub'},'装備できるのは1つだけ。属性で、ゲーム中に出る強化（ビルド）が変わります。Lv.MAXにすると毎回 共鳴Lv.1 からスタート'));
  if(e){const lv=cardLv(e.id),ce=cardEl(e,{lv,eq:true});ce.onclick=()=>{SFX.ui();itemModal(e)};
    v.append(h('div',{class:'eqnow',style:'--c:'+ATTR[e.a].c},ce,h('div',{class:'eqi'},h('div',{class:'eqn'},e.n,h('small',null,e.r+' Lv.'+(lv>=EQ_MAX?'MAX':lv))),...eqLines(e,lv,false),eqUpBtn(e))))}
  else v.append(h('div',{class:'lockv'},h('b',null,'装備なし'),'ガチャで装備を手に入れよう'));
  v.append(h('div',{class:'essr'},'エキス ',es,h('span',null,'ガチャを引くたびにたまる（N10・R20・SR40・SSR100・UR400）')));
  UI.live.push(()=>{es.textContent=fmt(S.ess||0)});
  const own=CARDS.filter(c=>cardCnt(c.id)>0);
  if(!own.length)return;
  const f=UI.eqf||'all',tg=h('div',{class:'tg eqf'});
  for(const k of ['all',...ATTR_ORDER]){const b=h('button',{class:f===k?'on':'',style:k==='all'?'':'--c:'+ATTR[k].c,onclick:()=>{UI.eqf=k;SFX.ui();UI.render(true)}},k==='all'?'すべて':ATTR[k].n);tg.append(b)}
  v.append(tg);
  const list=own.filter(c=>f==='all'||c.a===f).sort((x,y)=>(y.id===S.eq)-(x.id===S.eq)||RAR.indexOf(y.r)-RAR.indexOf(x.r)||cardLv(y.id)-cardLv(x.id));
  const g=h('div',{class:'dex'});for(const c of list){const el=cardEl(c,{lv:cardLv(c.id),eq:S.eq===c.id});el.onclick=()=>{SFX.ui();itemModal(c)};g.append(el)}
  v.append(g);
  v.append(h('h3',null,'共鳴とは'),h('p',{class:'note'},'ゲーム中のレベルアップで、装備と同じ属性の強化を取るたびに「共鳴」が溜まります。決まった数（N・Rは4つ、SR以上は3つ）ごとに共鳴レベルが上がり、スコアが ×2 → ×4 → ×10 → ×20 → ×40 → ×100 …と跳ね上がります。同じ属性で固めるほど、自分だけのインフレが起こせます'));
}
function eqUpBtn(c){
  const b=h('button',{class:'btn c eub',onclick:()=>{if(eqUp(c.id)){SFX.level();hx('level');FX.confetti(80);toast(c.n+' がLv.'+cardLv(c.id)+'に!!',ATTR[c.a].c);UI.render(true)}else SFX.err()}});
  UI.live.push(()=>{const lv=cardLv(c.id);if(lv>=EQ_MAX){b.disabled=true;setKids(b,'mx',()=>['Lv.MAX'])}else{const k=eqCost(c,lv);b.disabled=(S.ess||0)<k;setKids(b,lv+'|'+k,()=>['強化する → Lv.'+(lv+1),h('small',null,'エキス '+fmt(k))])}});
  return b;
}
function itemModal(c){modal((p,close)=>{const lv=cardLv(c.id),unk=!cardCnt(c.id),on=S.eq===c.id;
  const ce=cardEl(c,{big:true,lv,unk,eq:on});ce.classList.add('mid');
  p.append(ce,h('div',{class:'st',style:'font-size:20px;margin-top:8px'},unk?'？？？':c.n),
    h('p',{class:'meta'},unk?'まだ持っていません（'+c.r+'・'+ATTR[c.a].n+'属性）':c.r+' ・ '+(lv>=EQ_MAX?'Lv.MAX':'Lv.'+lv+' / '+EQ_MAX)),
    h('div',{class:'eqls'},...eqLines(c,lv||1,!unk)));
  if(!unk){
    p.append(h('button',{class:'btn p',disabled:on,onclick:()=>{if(equip(c.id)){SFX.syn();hx('syn');FX.confetti(90);toast('「'+c.n+'」を装備!',ATTR[c.a].c);close()}}},on?'装備中':'装備する'));
    p.append(eqUpBtn(c),h('p',{class:'vsub',style:'text-align:center'},'所持エキス '+fmt(S.ess||0)+' ・ 同じ装備がガチャで出てもLv.UP'));
  }
  p.append(h('button',{class:'btn s',onclick:close},'とじる'));
  UI.tick();
})}
function vPrestige(v){
  back(v,'覚醒');
  if(!presVisible()){v.append(lockV('覚醒','もう少し先で解放','コインを '+fmt(PRES_MIN*.05)+' 枚稼ぐか、ランク12になると解放されます'));return}
  const g=presGain(),k=S.cryT;
  const cn=cryNext(k);
  v.append(h('div',{class:'pres'},h('div',{class:'lb',style:'color:#9ff'},'脳汁結晶'),h('div',{class:'big'},fmt(S.cry)),h('p',{class:'meta'},'これまでに得た結晶 ',h('b',null,fmt(k)),' 個 → スコア・コイン・生産 ',h('b',null,'+'+fmt(cryPct(k))+'%'),h('br'),'あと ',h('b',null,fmt(cn.need)),' 個で +'+fmt(cn.p)+'%'),
    g>0?h('p',{class:'meta'},'いま覚醒すると ',h('b',null,'+'+fmt(cryPct(k))+'%'),' → ',h('b',{style:'color:#9ff'},'+'+fmt(cryPct(k+g))+'%'),k>0&&g<k*.3?'（もう少し稼いでからがおすすめ）':''):null,
    h('p',{class:'meta'},'今回の周回で稼いだコイン ',h('b',null,fmt(S.cycleCoins))),
    h('button',{class:'btn c',disabled:g<=0,onclick:()=>presConfirm()},g>0?'覚醒する（結晶 +'+fmt(g)+'）':'覚醒できるまで',h('small',null,g>0?'コイン・強化・工場がリセットされます':'今回の周回で '+fmt(PRES_MIN)+' コイン稼ぐと覚醒できます'))));
  v.append(h('h3',null,'覚醒ツリー'),h('p',{class:'vsub'},'結晶を使って永久強化。覚醒してもリセットされません'));
  for(const p of PTREE)v.append(ptRow(p));
  v.append(h('h3',null,'覚醒とは'),h('p',{class:'note'},'コイン・強化（コイン）・工場を手放す代わりに「脳汁結晶」を手に入れます。結晶は持っているだけでスコア・コイン・工場の生産が上がり（100個で×2、400個で×3）、さらに覚醒ツリーで強力な効果と交換できます。カード・ジェム・ランク・実績・ベストスコアはそのまま残ります'));
}
function ptRow(p){
  const nm=h('b'),ds=h('span'),b=h('button',{class:'buy cy'});
  b.onclick=()=>{if(buyPT(p.id)){SFX.buy();fxBtn(b);toast(p.n+' を習得!','#22e5ff');UI.tick()}else SFX.err()};
  UI.live.push(()=>{const l=ptLv(p.id),mx=p.max&&l>=p.max,c=p.c(l);setKids(nm,l,()=>[p.n,h('small',{class:'lv'},'Lv.'+l+(p.max?'/'+p.max:''))]);
    if(p.v)setKids(ds,'v'+l,()=>[p.lb+' ',h('b',{class:'cv'},l?p.v(l):'なし'),mx?'':' → ',mx?'':h('em',null,p.v(l+1))]);else ds.textContent=p.d;
    if(mx){b.className='buy mx';b.disabled=true;setKids(b,'m',()=>['MAX'])}else{b.disabled=false;b.className='buy cy'+(S.cry>=c?' can':'');setKids(b,'c'+c,()=>[h('small',null,'結晶'),fmt(c)])}});
  return h('div',{class:'row'},h('div',{class:'ic',style:'--c:#22b5e5'},'◇'),h('div',{class:'tx'},nm,ds),b);
}
function presConfirm(){
  const g=presGain();if(g<=0)return;
  modal((p,close)=>{p.append(h('div',{class:'st'},'覚醒しますか?'),h('div',{class:'big',style:'color:#22e5ff'},'結晶 +'+fmt(g)),
    h('p',{class:'note'},'コイン・強化（コイン）・工場がリセットされます。カード・ジェム・ランク・実績・ベストスコア・覚醒ツリーは残ります。結晶が多いほどスコア・コイン・生産が永久にアップします'),
    h('button',{class:'btn c',onclick:()=>{const k0=S.cryT,got=doPrestige();close();if(got){checkAch();awakenFx(got,k0)}}},'覚醒する'),
    h('button',{class:'btn s',onclick:close},'やめておく'))});
}
/* full-screen awakening show */
function awakenFx(got,k0){
  const o=h('div',{class:'awk'}),num=h('b',{class:'awn'},'+0'),ok=h('button',{class:'btn c',style:'opacity:0'},'生まれ変わる!!');
  const rain=h('div',{class:'awr'});for(let i=0;i<26;i++)rain.append(h('i',{style:`left:${Math.random()*100}%;animation-delay:${(Math.random()*1.6).toFixed(2)}s;animation-duration:${(1.2+Math.random()*1.4).toFixed(2)}s;--s:${(.6+Math.random()*.9).toFixed(2)}`}));
  const before=cryPct(k0),after2=cryPct(k0+got);
  o.append(rain,h('div',{class:'awc'},h('div',{class:'awt'},...'覚醒!!'.split('').map((c,i)=>h('span',{style:'animation-delay:'+(.5+i*.12)+'s'},c))),h('div',{class:'awl'},'脳汁結晶'),num,
    h('p',{class:'meta'},'スコア・コイン・生産 ',h('b',null,'+'+fmt(before)+'%'),' → ',h('b',{style:'color:#9ff'},'+'+fmt(after2)+'%')),ok));
  document.body.append(o);SFX.awaken();hx('syn');FX.flash(1.2,'#fff');FX.lines(1,'#9ff');
  const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0-900)/1400);if(k>0)num.textContent='+'+fmt(Math.round(got*ease(k)));if(k<1)requestAnimationFrame(step);else{FX.confetti(160);SFX.rankUp();hx('rank');ok.style.opacity=1}};requestAnimationFrame(step);
  ok.onclick=()=>{SFX.ui();o.classList.add('out');setTimeout(()=>{o.remove();UI.render(true)},400)};
}
function vStats(v){
  back(v,'統計');const s=S.stats,l=h('div',{class:'stl'});
  const rows=[['プレイ回数',fmt(s.games)],['プレイ時間',fmtS(s.playTime)],['割った玉',fmt(s.pops)],['最大コンボ',fmt(s.maxCombo)],['ベストスコア',fmt(s.bestScore)],['合計スコア',fmt(s.totalScore)],['JACKPOT',fmt(s.jp)+'回'],['最高JP倍率','×'+s.maxMul],['最高連チャン',s.maxRen+'連'],['大当たり',fmt(s.tris)+'回'],['スロット回転',fmt(s.spins)+'回'],['ボス撃破',fmt(s.bosses)+'体'],['FEVER',fmt(s.fevers)+'回'],['SUPER / ULTRA',s.superF+' / '+s.ultraF],['クリティカル',fmt(s.crits)+'回'],['最大ボム連鎖',s.maxBombChain],['流れ星',s.stars+'回'],['ホームタップ',fmt(s.taps)+'回'],['ガチャ',fmt(s.pulls)+'回'],['生涯コイン',fmt(S.lifeCoins)],['覚醒',S.prestiges+'回'],['施設購入',fmt(s.gens)+'個'],['最高共鳴','Lv.'+(s.resMax||0)],['最高FEVER',s.fevMax?fevName(s.fevMax):'-'],['装備の強化',(s.eqUps||0)+'回']];
  for(const [a,b] of rows)l.append(h('div',null,a),h('div',null,b));v.append(l);
  v.append(h('h3',null,'モード別ベスト'));const m=h('div',{class:'stl'});for(const id of MODE_ORDER)if(id!=='normal')m.append(h('div',null,MODES[id].n),h('div',null,fmt(S.best[id]||0)));
  for(let i=0;i<DIFFS.length;i++)m.append(h('div',null,MODES.normal.n+' ★'+(i+1)+' '+DIFFS[i].n),h('div',null,i>(S.dmax|0)?'未解放':fmt(S.bestD[i]||0)+(S.grD[i]!=null?'（'+GRADES[S.grD[i]][0]+'）':'')));v.append(m);
}
function orbImg(ty){
  let c;if(ty==='s'){c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');starPath(g,32,32,26,11,5);g.fillStyle='#fff8c0';g.fill();g.lineWidth=3;g.strokeStyle='#ff9d00';g.stroke()}
  else c=orbSpr({ty,c:4,tier:'gold'});
  try{return h('img',{src:c.toDataURL(),alt:''})}catch(e){return h('span')}
}
function vHelp(v){
  back(v,'あそびかた');
  v.append(h('p',{class:'note'},'浮かぶ玉をタップして割ろう。連続で割るとコンボ、5コンボごとにスコア倍率アップ。玉のないところを押すと（FEVER中以外）コンボが切れます'));
  v.append(h('h3',null,'玉の種類'));const g=h('div',{class:'help'});
  for(const ty of ['n','g','r','t','c','m','b','x','f','l','q','s','k','a','d','y']){const o=OT[ty],lk=o.u&&!unl(o.u);g.append(orbImg(ty),h('div',null,h('b',null,o.n+(lk?'（ランク'+UNL[o.u]+'で解放）':'')),h('span',null,o.d)))}v.append(g);
  const sec=[['カラーチェイン','ふつうの玉は5色（色ごとに形もちがいます）。同じ色を続けて割るとスコアがどんどん伸び、5回続けると COLOR BURST でその色の玉が全部割れます。今つないでいる色の玉は白い輪で光ります。形の記号は設定でOFFにできます。どの色を追いかけるかはあなた次第'],
    ['難易度（スタンダード）','スタンダードは★1〜★5の5段階。S以上を取る（＋必要なランク）と次の難易度が解放されます。上の難易度ほど評価のハードルが上がるかわりに、コイン・経験値・ジェムが増えます。目標は★5「脳汁地獄」でSSS!'],
    ['えらぶ楽しさ','ゲーム前の「ブースト」3択、ゲーム中の宝箱・天使と悪魔・欲張りボックス、強化の3択、結果画面の宝箱、ランクの節目の「タレント」など、選ぶ場面がたくさんあります。安全に行くか、リスクを取るかは自由'],
    ['シナジーと契約','強化には種類（FEVER・コンボ・会心・スロット・カラー・破壊・フィールド・コイン）があり、同じ種類を3つ集めると「シナジー」が発動して大きなボーナス。赤い「契約」はデメリット付きの代わりに強力です'],
    ['スロットと保留','金★を割ると右上のスロットの保留が増え、順番に回ります。保留の色は期待度：白 < 青 < 緑 < 赤 < 金 < 虹。回る直前に色が変わる「保留変化」も。リーチ・SPリーチ・全回転が出たらチャンス'],
    ['JACKPOTと確変','777で JACKPOT。倍率が ×2 → ×5 → ×10 → ×20 → ×50 → ×100 と上がっていきます。JACKPOTの後は確率で「確変」に突入。確変中は保留が当たりやすくなり、連チャンを狙えます'],
    ['FEVER','ゲージが満タンでFEVER（スコア大幅アップ・残り時間+5秒）。FEVER中にもう一度満タンにすると SUPER FEVER、さらに ULTRA FEVER'],
    ['ボスとイベント','ランク3からボスが出現。連打で倒すと大量のボーナスと強化1つ。ランク5からはボーナスタイムや流れ星などのイベントも起こります'],
    ['ゲーム中の強化','一定数割るたびにレベルアップして、3つの強化から1つを選べます（そのゲームの間だけ有効）。装備と同じ属性の強化には「共鳴」マークがつきます'],
    ['永久強化・工場・覚醒','稼いだコインで「強化」を買うとずっと強くなります。「工場」の施設はアプリを閉じていてもコインを生産。たくさん稼いだら「覚醒」でリセットして脳汁結晶を手に入れ、さらに強くなれます'],
    ['強化のコツ','「スコア倍率」は10レベルごとに★がついて、効果が×2・×4・×10・×20…と跳ね上がります。会心倍率などの上限はランク24・30・36で解放されます。工場の新しい施設はランクが上がると買えるようになり、同じ施設を10・20・40…個そろえると、生産ボーナスが×2・×4・×10…と増えます。覚醒ツリーの「自動購入」を取ると、強化と工場をオートで買えます'],
    ['ガチャと装備','ジェムでガチャを回すと「装備」が手に入ります。装備できるのは1つだけ。スコア・コイン・生産が上がるほか、属性（FEVER・コンボ・会心・スロット・カラー・破壊）の強化がゲーム中に出やすくなります。同じ装備が出るとLv.UP、エキスでも強化できます。1日1回は無料、80回引くとURが確定'],
    ['共鳴とインフレ','装備と同じ属性の強化を取るたびに共鳴が溜まり、決まった数ごとにスコアが ×2 → ×4 → ×10 → ×20 …と跳ね上がります。さらに「会心の連鎖」「∞FEVER」「連チャンの鬼」など、ゲーム中ずっと倍率が積み上がる強化も。属性で固めて、自分だけのインフレを起こそう']];
  for(const [a,b] of sec)v.append(h('h3',null,a),h('p',{class:'note'},b));
}
function rangeRow(l,val,fn){const r=h('input',{type:'range',min:0,max:1,step:.05,value:val});r.oninput=()=>fn(+r.value);return h('div',{class:'set'},h('span',null,l),r)}
function swRow(l,sub,get,set){const b=h('button',{class:'sw'+(get()?' on':''),'aria-label':l});b.onclick=()=>{set(!get());b.classList.toggle('on',!!get());SFX.ui();saveSoon()};return h('div',{class:'set'},h('span',null,l,sub?h('small',null,sub):null),b)}
function segRow(l,opts,key,after){const t=h('div',{class:'tg'});for(const [k,lab] of opts){const b=h('button',{class:S.opt[key]===k?'on':'',onclick:()=>{S.opt[key]=k;for(const x of t.children)x.classList.toggle('on',x===b);SFX.ui();saveSoon();after&&after()}},lab);t.append(b)}return h('div',{class:'set'},h('span',null,l),t)}
function hxNote(){const c=hxCap();if(c==='cap')return '強さを選ぶと試しに振動します（アプリ版）';return c==='none'?'この端末・ブラウザは振動に対応していません':HX.blocked?'この画面では振動がブロックされています。ダウンロードしたファイルをスマホのChromeで開くと振動します':c==='ios'?'iPhoneはiOSのバージョンによって振動しない場合があります（Apple側の制限）':'強さを選ぶと試しに振動します'}
function hxRow(){
  const note=h('p',{class:'note',style:'margin:-4px 0 8px'},hxNote());
  const row=segRow('振動',[[0,'OFF'],[1,'弱'],[2,'標準'],[3,'強']],'hxl',()=>{S.opt.vib=S.opt.hxl?1:0;hxStop();if(S.opt.hxl)hx('test');setTimeout(()=>{note.textContent=hxNote()},60)});
  return [row,note];
}
function vSettings(v){
  back(v,'設定');
  v.append(rangeRow('BGM',S.opt.bgm,x=>{S.opt.bgm=x;applyVol();saveSoon()}),rangeRow('効果音',S.opt.se,x=>{S.opt.se=x;applyVol();SFX.pop(8);saveSoon()}),
    ...hxRow(),
    swRow('色の記号','色ごとに♥▲■などの形を玉に表示（色が見分けにくい人向け）',()=>S.opt.cb!==0,x=>S.opt.cb=x?1:0),
    swRow('フラッシュを抑える','画面の点滅を弱くします',()=>S.opt.flash,x=>S.opt.flash=x?1:0),
    swRow('画面の揺れ','',()=>S.opt.shake>0,x=>S.opt.shake=x?1:0),
    segRow('数字の表示',[['jp','1.2億'],['en','120M']],'num',()=>UI.tick()),
    segRow('画質',[['auto','自動'],['high','高'],['low','軽量']],'q',()=>{if(S.opt.q==='auto')qSet(2);qApply()}));
  v.append(h('p',{class:'note',style:'margin-top:14px'},'光の点滅や画面の揺れが多いゲームです。気分が悪くなったら「フラッシュを抑える」「画面の揺れ」で調整してください'));
}
/* ---------- backup (web storage can be wiped: low storage, Safari's 7-day rule) ---------- */
function isIOS(){return /iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function isStandalone(){try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}}
function isTop(){try{return window.top===window}catch(e){return false}}
function bkAgo(){if(!S.bk)return 'まだ一度もバックアップしていません';const d=Math.floor((Date.now()-S.bk)/864e5);return '最後のバックアップ: '+(d<1?'今日':d+'日前')}
function bkDue(){const day=864e5,since=Date.now()-(S.bk||S.created||Date.now()),asked=Date.now()-(S.bkAsk||0);
  return capPref()?S.stats.games>=12&&since>14*day&&asked>3*day:S.stats.games>=6&&since>3*day&&asked>day}
function bkBtns(ta,done){
  const ok=()=>{S.bk=Date.now();saveNow(true);done&&done()};
  const code=()=>ta?ta.value:exportSave();
  const cp=h('button',{class:'btn p',onclick:async()=>{try{await navigator.clipboard.writeText(code());toast('コピーしました! メモアプリなどに貼り付けて保存してね','#3bdc6a');ok()}catch(e){if(ta){ta.focus();ta.select()}toast('コードを長押ししてコピーしてください','#ffb400')}}},'引き継ぎコードをコピー');
  const sh=navigator.share?h('button',{class:'btn c',onclick:async()=>{try{await navigator.share({title:'ドパドパFEVER∞ 引き継ぎコード',text:code()});ok()}catch(e){if(e&&e.name!=='AbortError')toast('共有できませんでした。コピーを使ってね','#ffb400')}}},'メモ・メールに保存（共有）'):null;
  const fl=h('button',{class:'btn s',onclick:()=>{try{const u=URL.createObjectURL(new Blob([code()],{type:'text/plain'})),a=h('a',{href:u,download:'dopadopa-backup-'+today()+'.txt'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('保存しました','#3bdc6a');ok()}catch(e){toast('保存できませんでした。コピーを使ってね','#ffb400')}}},'ファイルとして保存');
  return [cp,sh,fl].filter(Boolean);
}
function backupModal(){S.bkAsk=Date.now();saveSoon();modal((p,close)=>{
  p.append(h('div',{class:'st'},'データを守ろう'),
    h('p',{class:'meta'},'ブラウザのデータは、端末の空き容量不足や'+(isIOS()?'Safariの仕様（しばらく開かないと削除）':'ブラウザの掃除')+'で消えることがあります。引き継ぎコードを保存しておけば、いつでも元に戻せます。'),
    h('p',{class:'note',style:'text-align:center'},bkAgo()),...bkBtns(null,close),h('button',{class:'btn s',onclick:close},'あとで'))})}
function a2hsDue(){return !S.tut.a2hs&&isIOS()&&!isStandalone()&&!capPref()&&isTop()&&S.stats.games>=3}
function a2hsModal(){S.tut.a2hs=1;saveSoon();modal((p,close)=>{
  p.append(h('div',{class:'st'},'ホーム画面に追加しよう'),
    h('p',{class:'meta'},'iPhoneのSafariは、7日ほどこのページを開かないと保存データを消すことがあります。ホーム画面に追加すると全画面で遊べて、データも消えにくくなります。'),
    h('div',{class:'note'},h('b',null,'① '),'画面下の共有ボタン（□に↑）をタップ',h('br'),h('b',null,'② '),'「ホーム画面に追加」を選ぶ',h('br'),h('b',null,'③ '),'ホーム画面のアイコンから起動 → 設定→データに、コピーしたコードを貼り付けて読み込む'),
    h('p',{class:'note'},'※ ホーム画面版はSafariとデータが別になるので、先にコードをコピーしてから移ってください'),
    ...bkBtns(null,null).slice(0,1),h('button',{class:'btn s',onclick:close},'とじる'))})}
function careModal(){if(G.on||mOpen)return;if(a2hsDue())a2hsModal();else if(bkDue())backupModal()}
function vData(v){
  back(v,'データ');
  const ex=h('textarea',{readonly:true});ex.value=exportSave();
  v.append(h('h3',null,'引き継ぎコード（バックアップ）'),h('p',{class:'vsub'},'このコードを保存しておくと、データが消えても・別の端末でも元に戻せます。'+bkAgo()),ex,...bkBtns(ex,()=>UI.render(true)));
  if(isIOS()&&!isStandalone()&&!capPref()&&isTop())v.append(h('p',{class:'note'},'iPhoneのSafariは、しばらく開かないとデータを消すことがあります。共有ボタン→「ホーム画面に追加」で消えにくくなります（ホーム画面版はデータが別なので、コードで引き継いでください）'));
  const im=h('textarea',{placeholder:'ここに引き継ぎコードを貼り付け'});
  v.append(h('h3',null,'データを読み込む'),im,h('button',{class:'btn',onclick:()=>{if(!im.value.trim()){SFX.err();return}modal((p,close)=>{p.append(h('div',{class:'st'},'読み込みますか?'),h('p',{class:'note'},'今のデータは上書きされます'),
    h('button',{class:'btn p',onclick:()=>{const ok=importSave(im.value);close();if(ok){calcMeta();ensureDaily();toast('読み込みました!','#3bdc6a');UI.sub=null;UI.tab='home';UI.render()}else{SFX.err();toast('コードが正しくありません','#ff3b3b')}}},'読み込む'),h('button',{class:'btn s',onclick:close},'やめる'))})}},'読み込む'));
  v.append(h('h3',null,'リセット'),h('button',{class:'btn s',onclick:()=>modal((p,close)=>{p.append(h('div',{class:'st'},'本当にリセット?'),h('p',{class:'note'},'すべてのデータが消えて最初からになります。元に戻せません'),
    h('button',{class:'btn p',onclick:()=>{resetSave().then(()=>location.reload())}},'リセットする'),h('button',{class:'btn s',onclick:close},'やめる'))})},'データを消して最初から'));
}
const TABV={home:vHome,shop:vShop,factory:vFactory,gacha:vGacha,more:vMore};
const SUBV={equip:vEquip,talent:vTalent,missions:vMissions,ach:vAch,dex:vDex,prestige:vPrestige,stats:vStats,help:vHelp,settings:vSettings,data:vData};
/* ---------- in-run HUD ---------- */
UI.enterRun=function(){
  $('menu').hidden=true;$('hud').hidden=false;$('pz').hidden=false;['res','perk','pzo'].forEach(i=>$(i).classList.remove('on'));
  UI.hc={};UI.disp=0;$('ms').className='';$('mst').textContent='';for(let i=0;i<3;i++){const e=$('m'+i);e.className='';e.textContent='7'}
  $('kk').hidden=true;$('push').hidden=true;$('chn').replaceChildren();$('chn')._k=null;$('fbar').className='bar fv';$('cb').classList.remove('on');$('chips').replaceChildren();$('hgw').hidden=true;
  UI.holds();requestAnimationFrame(measure);
};
UI.exitRun=function(){
  $('push').hidden=true;$('bls').classList.remove('on');
  $('hud').hidden=true;$('pz').hidden=true;$('cb').classList.remove('on');$('warn').hidden=true;$('jp').classList.remove('on');$('fin').classList.remove('on');$('perk').classList.remove('on');
  $('menu').hidden=false;UI.tab='home';UI.sub=null;UI.render();
};
UI.hud=function(){
  UI.disp+=(G.score-UI.disp)*.22;if(Math.abs(G.score-UI.disp)<1)UI.disp=G.score;
  setT('sc',fmt(UI.disp));setT('hlv','Lv.'+G.lv);setT('hcn',fmt(G.coins));
  if(G.gems>0){$('hgw').hidden=false;setT('hgm',String(G.gems))}
  const tr=clamp(G.time/Math.max(1,G.tmax),0,1);$('tb').style.width=(tr*100)+'%';
  setT('tt',G.stop?'STOP '+Math.max(0,Math.ceil(G.time))+'秒':Math.max(0,Math.ceil(G.time))+'秒');
  const tb=$('tbar');tb.classList.toggle('low',G.time<10&&!G.stop);tb.classList.toggle('frz',!!G.stop);
  const F=G.fev,fn=fevNeed();$('fb').style.width=(F.on?F.t/F.dur*100:F.g)+'%';
  setT('ft',F.on?fevName(F.lv)+(F.lv<3||(F.ul&&rs('fevInf')>0)?' ▶ '+Math.floor(F.g/fn*100)+'%':''):'FEVER '+Math.floor(F.g)+'%');
  const on=G.combo>=2;$('cb').classList.toggle('on',on);
  if(on){setT('cc',String(G.combo));let tier=null;for(const t of COMBO_TIERS)if(G.combo>=t[0])tier=t;
    const cc=$('cc');const rb=tier&&tier[2]==='rbw';cc.classList.toggle('rbw',!!rb);$('cb').style.setProperty('--tc',tier&&!rb?tier[2]:'#ff2e88');setT('ctier',tier?tier[1]:'');
    const cmx=comboMul();setT('cm','×'+fmt(cmx)+(cmx>=comboCap()*(G.R.cX2?2:1)?' MAX':'')+(F.on?'  FEVER×'+fmt(Math.round(feverMul())):'')+(G.boost.m>1?'  BOOST×'+G.boost.m:''))}
  const need=chainNeed(),cn=G.cn||0,cc=G.cc;setKids($('chn'),cc+'|'+cn+'|'+need,()=>{if(cn<1)return[];const col=COLORS[cc]?COLORS[cc].c:'#fff',a=[];for(let i=0;i<need;i++)a.push(h('i',{style:i<cn?'background:'+col+';box-shadow:0 0 8px '+col:''}));a.push(h('span',{style:'color:'+col},cbOn()?cbSvg(cc,13,col):null,COLORS[cc]?COLORS[cc].n+' ×'+cn:''));return a});
  if(G.kOn){$('kk').hidden=false;setT('kk','確変 残り'+G.kakuhen+'回');$('ms').classList.add('kk')}else if(!$('kk').hidden){$('kk').hidden=true;$('ms').classList.remove('kk')}
  UI.reels();
  const now=performance.now();if(now-(UI.chT||0)>150){UI.chT=now;const ch=[];
    if(G.boost.t>0)ch.push(['BOOST ×'+G.boost.m+' '+G.boost.t.toFixed(1),'#e07aff']);if(G.freezeT>0)ch.push([(G.stop?'TIME STOP ':'フリーズ ')+G.freezeT.toFixed(1),'#9fe8ff']);if(G.bonusT>0)ch.push(['ボーナス×3 '+G.bonusT.toFixed(1),'#ffe600']);
    if(G.eq&&G.resL>0)ch.push(['共鳴Lv.'+G.resL+' ×'+fmt(resMul(G.resL)),ATTR[G.eq.a].c]);
    {const im=inflMul();if(im>1.001)ch.push(['インフレ ×'+fmtX(im),'#9ff'])}if(G.critStk>0)ch.push(['会心倍率 +'+fmt(G.critStk),'#ffe600']);if(G.cRain.t>0)ch.push(['色の雨','#2ed8ff']);
    if(G.coinRainT>0)ch.push(['コインシャワー','#ffd54a']);if(G.bombRainT>0)ch.push(['ボムラッシュ','#ff9a7a']);if(G.slowT>0)ch.push(['スロー','#9cf']);if(G.shields>0)ch.push(['ガード ×'+G.shields,'#9cf']);if(G.lastChance)ch.push(['LAST CHANCE','#ff2e88']);
    const key=ch.map(c=>c[0]).join('|');const box=$('chips');setKids(box,key,()=>ch.map(([t,c])=>h('span',{class:'chip',style:'--c:'+c},t)))}
};
UI.holds=function(up){const box=$('hold'),n=holdMax(),H2=G.holds||[];box.replaceChildren();for(let i=0;i<n;i++){const d=h('i');if(i<H2.length)d.className='h'+H2[i].shown+(up&&i===0?' up':'');box.append(d)}$('ms').classList.toggle('on',H2.length>0||!!G.spin)};
UI.slotStart=function(sp){const ms=$('ms');ms.className='on'+(G.kOn?' kk':'')+(sp.type==='all'?' all':'');$('mst').textContent='';for(let i=0;i<3;i++)$('m'+i).className='sp';UI.reelT=0};
UI.slotMsg=function(t,cls){$('mst').textContent=t;const ms=$('ms');ms.classList.remove('reach','sp','all');if(cls)ms.classList.add(cls)};
UI.slotEnd=function(msg,cls){const ms=$('ms');ms.classList.remove('reach','sp','all');if(cls)ms.classList.add(cls);$('mst').textContent=msg;const sp=G.spin;for(let i=0;i<3;i++){const e=$('m'+i);e.className='st';if(sp&&sp.res)e.textContent=sp.res[i]}if(cls)after(1,()=>$('ms').classList.remove('win'));UI.holds()};
UI.reels=function(){
  const sp=G.spin;if(!sp||!sp.res)return;const now=performance.now();if(now-UI.reelT<55)return;UI.reelT=now;
  if(sp.type==='all'&&!sp.stop[2]){const s=SY[Math.floor(now/110)%SY.length];for(let i=0;i<3;i++){const e=$('m'+i);e.className='';e.textContent=s}SFX.reel();return}
  let any=false;for(let i=0;i<3;i++){const e=$('m'+i);if(sp.stop[i]){if(e.className!=='st'){e.className='st';e.textContent=sp.shown[i]}}else{e.textContent=pick(SY);any=true}}
  if(any)SFX.reel();
};
UI.kk=function(){$('kk').hidden=!G.kOn;$('ms').classList.toggle('kk',!!G.kOn)};
UI.fever=function(){const f=$('fbar');f.classList.toggle('on',G.fev.on);f.classList.toggle('l2',G.fev.lv===2);f.classList.toggle('l3',G.fev.lv>=3);f.classList.toggle('l4',G.fev.lv>=4)};
function fmtX(x){return x<10?trimZ(tr(x,1)):fmt(Math.floor(x))}
UI.scorePop=function(){const c=$('sc');if(!c)return;c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop')};
UI.comboBump=function(){const c=$('cc');c.classList.remove('bump2');void c.offsetWidth;c.classList.add('bump2')};
UI.bigCount=function(n){const c=$('cdn');c.textContent=n;c.classList.remove('go');void c.offsetWidth;c.classList.add('go')};
UI.warn=function(t){$('warnn').textContent=t+' 接近中!!';$('warn').hidden=false};
UI.warnHide=function(){$('warn').hidden=true};
UI.jpShow=function(ren){
  $('jp').classList.add('on');const ws=$('jpw');ws.replaceChildren();'JACKPOT'.split('').forEach((ch,i)=>ws.append(h('span',{style:'animation-delay:'+(i*.08)+'s'},ch)));
  $('jpn').textContent='';$('jpn').classList.add('go');for(const id of ['jpx','jpt','jps']){$(id).className='dg';$(id).textContent=''}
  if(ren>1)after(.5,()=>{UI.jpStamp(ren+'連チャン!!');SFX.level()});
};
UI.jpNum=function(v){$('jpn').textContent='+'+fmt(v)};
UI.jpStamp=function(t,mx){const x=$('jpx');x.textContent=t;x.className='dg';void x.offsetWidth;x.className='dg go'+(mx?' mx':'')};
UI.jpEnd=function(msg,sub){const t=$('jpt');t.textContent=msg;t.className='dg';void t.offsetWidth;t.className='dg go';const s=$('jps');s.textContent=sub;s.className='dg go';$('jpn').classList.remove('go')};
UI.jpHide=function(){$('jp').classList.remove('on')};
UI.finShow=function(){$('fin').classList.add('on');$('pz').hidden=true;const w=$('finw');w.replaceChildren();'FINISH!!'.split('').forEach((ch,i)=>w.append(h('span',{style:'animation-delay:'+(i*.07)+'s'},ch)));$('fins').textContent='';$('cb').classList.remove('on');$('warn').hidden=true;UI.perkHide()};
UI.finSub=function(t){const s=$('fins');s.textContent=t;s.classList.remove('go');void s.offsetWidth;s.classList.add('go')};
UI.finHide=function(){$('fin').classList.remove('on')};
/* ---------- perk ---------- */
UI.perkShow=function(pc,re){
  const box=$('pks');box.replaceChildren();delete box.dataset.done;
  $('plv').textContent=pc.src==='boss'?'ボス撃破報酬!!':'Lv.'+G.lv+'!! 強化をえらべ';
  const tg=Object.keys(G.tags).filter(t=>G.tags[t]>0),E=G.eq,k=resK();
  const rsb=E?h('div',{class:'rsb',style:'--c:'+ATTR[E.a].c},h('b',null,ATTR[E.a].n+'の共鳴 Lv.'+G.resL+'（×'+fmt(resMul(G.resL))+'）'),h('span',null,'あと '+(k-G.resN%k)+'つで Lv.'+(G.resL+1)+'（×'+fmt(resMul(G.resL+1))+'）')):null;
  if(E&&!S.tut.res){S.tut.res=1;setTimeout(()=>banner2('装備と同じ「'+ATTR[E.a].n+'」の強化を取ると共鳴! スコアが跳ね上がる'),500)}
  $('psub').replaceChildren(...[rsb,...(tg.length?tg.map(t=>h('span',{class:'tgc'+(G.syns.includes(t)?' on':''),style:'--t:'+TAGS[t][1]},TAGS[t][0]+' '+Math.min(3,G.tags[t])+'/3')):[h('span',null,'同じ種類を3つ集めるとシナジー発動!')])].filter(Boolean));
  pc.ch.forEach((p,i)=>{const lv=G.perks[p.id]||0,tg=TAGS[p.t],tc=G.tags[p.t]||0,done=G.syns.includes(p.t),will=!done&&tc+1>=3,res=E&&p.t===E.a,rup=res&&(G.resN+1)%k===0;
    const b=h('button',{class:'pk '+p.r+(will?' syn':'')+(res?' res':''),style:`--c:${PR[p.r].c};--ac:${res?ATTR[E.a].c:'transparent'};animation-delay:${i*.08}s`},h('div',{class:'ic'},p.g),h('small',null,PR[p.r].n+(lv?'　Lv.'+lv+' → '+(lv+1):'　NEW')),h('b',null,p.n),h('span',null,p.d),
      h('em',{class:'tg2',style:'--t:'+tg[1]},tg[0]+' '+(done?'シナジー済':Math.min(3,tc+1)+'/3'),will?h('strong',null,' → シナジー「'+SYN[p.t].n+'」発動!'):null),
      res?h('em',{class:'rsn'},rup?'共鳴 Lv.'+(G.resL+1)+'!! スコア×'+fmt(resMul(G.resL+1)):'共鳴 +1'):null);
    b.onclick=()=>{if(box.classList.contains('lock')||box.dataset.done)return;box.dataset.done='1';takePerk(p)};box.append(b)});
  box.classList.remove('lock');void box.offsetWidth;box.classList.add('lock');clearTimeout(UI.pkT);UI.pkT=setTimeout(()=>{box.classList.remove('lock');SFX.click()},re?350:900);
  const rr=$('prr');rr.hidden=G.rerolls<=0;rr.textContent='リロール（残り'+G.rerolls+'回）';
  $('perk').classList.add('on');
};
UI.perkHide=function(){$('perk').classList.remove('on')};
/* ---------- pause ---------- */
UI.pauseShow=function(){
  const p=$('pzp');const own=PERKS.filter(x=>G.perks[x.id]);
  p.replaceChildren(h('div',{class:'logo',style:'font-size:clamp(40px,12vw,60px);animation:none'},'PAUSE'),
    h('div',{class:'meta',style:'text-align:center'},MODES[G.mid].n+(G.mid==='normal'?' ★'+(G.di+1)+' '+DIFFS[G.di].n:'')),
    h('div',{class:'stats',style:'grid-template-columns:repeat(3,minmax(0,1fr))'},stat('スコア',fmt(G.score)),stat('残り',Math.max(0,Math.ceil(G.time))+'秒'),stat('Lv',G.lv)),
    G.eq?h('div',{class:'prk'},h('span',{style:'--c:'+ATTR[G.eq.a].c},'装備: '+G.eq.n+'（'+ATTR[G.eq.a].n+'）・共鳴Lv.'+G.resL+' ×'+fmt(resMul(G.resL))+(inflMul()>1.001?'・インフレ×'+fmtX(inflMul()):''))):null,
    h('div',{class:'prk'},G.bless?h('span',{style:'--c:'+(G.bless.ct?'#ff3b3b':'#ffe600')},(G.bless.ct?'契約: ':'ブースト: ')+G.bless.n):null,G.syns.map(t=>h('span',{style:'--c:'+TAGS[t][1]},'シナジー: '+SYN[t].n)),own.length?own.map(x=>h('span',{style:'--c:'+PR[x.r].c},x.n+(G.perks[x.id]>1?'×'+G.perks[x.id]:''))):h('span',null,'強化なし')),
    rangeRow('BGM',S.opt.bgm,x=>{S.opt.bgm=x;applyVol();saveSoon()}),rangeRow('効果音',S.opt.se,x=>{S.opt.se=x;applyVol();saveSoon()}),
    h('button',{class:'btn p',onclick:()=>runResume()},'再開する'),
    h('button',{class:'btn',onclick:()=>{UI.pauseHide();auResume();runStart(G.mid)}},'最初からやり直す'),
    h('button',{class:'btn s',onclick:()=>runQuit()},'ホームへ（記録されません）'));
  $('pzo').classList.add('on');
};
UI.pauseHide=function(){$('pzo').classList.remove('on')};
/* ---------- results ---------- */
UI.results=function(r){
  const p=$('resp');p.replaceChildren();p.scrollTop=0;bgm('result');
  const sc=h('div',{id:'rsc'},'0'),rk=h('div',{id:'rrk'},r.gr),nw=h('div',{id:'rnew'}),tot=h('b',null,'0'),xpb=h('i'),xpl=h('span'),box=h('div',{class:'rbox'});
  const own=PERKS.filter(x=>r.perks[x.id]);
  const T=gradeT(r.mid,r.di),nx=r.gi>0?T[r.gi-1]:0;
  p.append(h('div',{class:'lb'},MODES[r.mid].n+(r.mid==='normal'?' ★'+(r.di+1)+' '+DIFFS[r.di].n:'')+'  RESULT'),r.bonusDay?h('div',{class:'bday'},'本日ボーナスモード コイン・経験値×2'):'',sc,rk,nw,
    nx?h('div',{class:'nxg'},'次の評価 '+GRADES[r.gi-1][0]+' まで あと '+fmt(Math.max(0,nx-r.sc)),h('div',{class:'nxb'},h('i',{style:'width:'+gradeProg(r,T)+'%'}))):h('div',{class:'nxg'},'最高評価!!'),
    h('div',{class:'stats'},stat('最大コンボ',fmt(r.maxCombo)),stat('割った数',fmt(r.pops)),stat('レベル',r.lv),stat('JACKPOT',r.jps+'回'),stat('COLOR BURST',r.bursts+'回'),stat('最高倍率',r.maxMul?'×'+r.maxMul:'-')),
    r.eq?h('div',{class:'prk'},h('span',{style:'--c:'+ATTR[CARD_BY[r.eq].a].c},'装備: '+CARD_BY[r.eq].n+' ・ 共鳴Lv.'+r.resL+'（×'+fmt(resMul(r.resL))+'）'+(r.infl>1.001?' ・ インフレ×'+fmtX(r.infl):'')+(r.fevTop>=4?' ・ '+fevName(r.fevTop):''))):'',
    (r.bless||r.syns.length)?h('div',{class:'prk'},r.bless?h('span',{style:'--c:'+(r.bless.ct?'#ff3b3b':'#ffe600')},(r.bless.ct?'契約: ':'ブースト: ')+r.bless.n):null,r.syns.map(t=>h('span',{style:'--c:'+TAGS[t][1]},'シナジー: '+SYN[t].n))):'',
    own.length?h('div',{class:'prk'},own.map(x=>h('span',{style:'--c:'+PR[x.r].c},x.n+(r.perks[x.id]>1?'×'+r.perks[x.id]:'')))):'',
    h('div',{class:'brk'},h('div',null,'プレイで稼いだコイン',h('b',null,fmt(r.play))),h('div',null,'スコアボーナス',h('b',null,fmt(r.sb))),h('div',null,'工場ボーナス（評価'+r.gr+'：生産'+r.prodSec+'秒分）',h('b',null,RATE>0?fmt(r.prod):'工場なし')),h('div',{class:'tot'},'合計コイン',tot),
      r.gems?h('div',null,'ジェム',h('b',{style:'color:#ff9ad0'},'+'+r.gems)):null),
    h('div',{class:'xpline'},h('span',null,'経験値 +'+fmt(r.xp)),h('div',{class:'xpb'},xpb),xpl),
    box,
    h('button',{class:'btn p',onclick:()=>{SFX.ui();$('res').classList.remove('on');runStart(r.mid)}},'もう一回!!'),
    h('button',{class:'btn s',onclick:()=>{SFX.ui();$('res').classList.remove('on');UI.showMenu('home');afterResults()}},'ホームへ'));
  $('res').classList.add('on');
  xpb.style.width=(r.xp0/xpNeed(r.r0)*100)+'%';xpl.textContent='ランク'+r.r0;
  const t0=performance.now();let stage=0;
  const step=now=>{
    if(!$('res').classList.contains('on'))return;const k=Math.min(1,(now-t0)/1300);
    if(stage===0){sc.textContent=fmt(r.sc*ease(k));if(Math.random()<.5)tone(rand(800,1400),.03,'square',.03);
      if(k>=1){stage=.5;rk.textContent='?';rk.className='roll';SFX.roll();hx('reel');setTimeout(()=>{if(stage!==.5)return;stage=1;gradeStamp(rk,r);if(r.nb){nw.textContent='NEW RECORD!!';nw.classList.add('go');setTimeout(()=>{SFX.rankUp();hx('record')},650)}},700)}}
    else if(stage===.5){}
    else{const k2=Math.min(1,(now-t0-2300)/900);if(k2>0){tot.textContent=fmt(r.total*ease(k2));if(Math.random()<.4)SFX.coin()}
      if(k2>=1&&stage===1){stage=2;FX.coinFly(W/2,H*.55,10);xpb.style.width=(S.rank>r.r0?100:S.xp/xpNeed(S.rank)*100)+'%';xpl.textContent=S.rank>r.r0?'RANK UP!!':'ランク'+S.rank;resBonus(box,r);return}}
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
function gradeProg(r,T){const cur=r.gi<GRADES.length-1?T[r.gi]:T[T.length-1]/3,nx=T[r.gi-1];if(!nx)return 100;const a=Math.log(Math.max(1,r.sc)/cur),b=Math.log(nx/cur);return clamp(a/b*100,2,100)}
/* the grade stamp: bigger show for better grades */
function gradeStamp(rk,r){
  const g=r.gr,i=['C','B','A','S','SS','SSS'].indexOf(g);rk.textContent=g;rk.className='go g'+g.length+(g==='SSS'?' sss':'');
  hx('grade',g);SFX.grade(i);tone(80,.4,'sine',.4,0,.5);
  if(i>=3){FX.flash(i>=5?1:i>=4?.8:.5,i>=5?'#fff':'#ffe600');FX.lines(i>=5?1:i>=4?.8:.5,i>=5?'#fff':'#ffd000');FX.confetti(i>=5?260:i>=4?160:90)}else if(i>=2)FX.confetti(30);
  if(i>=4){const n=i>=5?7:3;for(let k=0;k<n;k++)setTimeout(()=>{const x=rand(W*.12,W*.88),y=rand(H*.1,H*.45);FX.burst(x,y,40,0,true,1.3);FX.ring(x,y,1,'#fff',false,90);SFX.pop(k*3)},250+k*260)}
  const p=$('resp');if(p){p.classList.remove('shk');void p.offsetWidth;p.classList.add('shk')}
}
function resBonus(box,r){
  const gi=Math.max(0,['C','B','A','S','SS','SSS'].indexOf(r.gr));
  const mk=()=>wpick([{w:3,f:()=>({k:'coin',v:Math.max(50,Math.floor(r.total*rand(.25,.9)))})},{w:2,f:()=>({k:'gem',v:[4,8,12,20,30,40][gi]*(Math.random()<.16?2:1)})},{w:2,f:()=>({k:'xp',v:Math.max(20,Math.floor(r.xp*rand(.4,1)))})},{w:1.2,f:()=>({k:'ticket',v:1})}],x=>x.w).f();
  const items=[mk(),mk(),mk()];
  const lab=it=>it.k==='coin'?'+'+fmt(it.v)+'コイン':it.k==='gem'?'+'+it.v+'ジェム':it.k==='xp'?'経験値 +'+fmt(it.v):'次のゲームで強化+1';
  let done=false;
  const btns=items.map((it,i)=>h('button',{class:'rch',onclick:()=>pickC(i)},h('b',null,'?'),h('span',null,'宝箱')));
  box.replaceChildren(h('div',{class:'st',style:'font-size:19px;margin-top:6px'},'ボーナス宝箱 — 1つ選べ!'),h('div',{class:'rchs'},btns));
  SFX.chest();
  function pickC(i){
    if(done)return;done=true;const it=items[i];
    if(it.k==='coin')earn(it.v);else if(it.k==='gem')S.gems+=it.v;else if(it.k==='xp')addXP(it.v);else S.nextPerk=(S.nextPerk||0)+1;
    saveSoon();SFX.big();vib([30,30,80]);FX.confetti(60);
    btns.forEach((b,j)=>{b.classList.add(j===i?'win':'lose');b.disabled=true;b.replaceChildren(h('b',null,j===i?'GET!':'…'),h('span',null,lab(items[j])))});
    UI.tick();setTimeout(()=>showRankUps(),700);
  }
}
function afterResults(){showRankUps();setTimeout(careModal,900);if(!S.tut.shop&&S.coins>=60){S.tut.shop=1;toast('コインがたまったら「強化」でパワーアップ!','#ffe600')}}
function showRankUps(){
  if(G.on)return;
  while(RANKQ.length){const q=RANKQ.shift();modal((p,close)=>{SFX.rankUp();hx('rank');FX.confetti(120);FX.lines(.8,'#ffe600');
    p.append(h('div',{class:'st rkup'},'RANK UP!!'),h('div',{class:'big rkn'},h('small',null,'ランク '),String(q.rank)),h('p',{class:'meta'},'報酬 ',h('b',null,q.gems+'ジェム'),' ＋ ',h('b',null,fmt(q.coins)+'コイン')),
      q.unl.length?h('div',{class:'note',style:'text-align:center;margin:10px 0'},h('b',{style:'color:#ffe600'},'解放!! '),q.unl.join('、')):null,h('button',{class:'btn p',onclick:close},'OK'))})}
  while(DIFFQ.length){const k=DIFFQ.shift(),D=DIFFS[k];modal((p,close)=>{SFX.syn();hx('syn');FX.confetti(160);
    p.append(h('div',{class:'st'},'新しい難易度 解放!!'),h('div',{class:'big',style:'color:'+D.c},'★'+(k+1)+' '+D.n),
      h('p',{class:'meta'},'コイン×'+D.coin+'・経験値×'+D.xp+'・S以上でジェム+'+D.gem),h('p',{class:'note',style:'text-align:center'},'評価のハードルも上がります。S: '+fmt(gradeT('normal',k)[2])),
      h('button',{class:'btn p',onclick:()=>{S.diff=k;S.mode='normal';saveSoon();close()}},'★'+(k+1)+'に挑戦する!'),h('button',{class:'btn s',onclick:close},'あとで'))})}
  checkTalents();
}
let talOpen=false;
function checkTalents(){if(G.on||talOpen)return;const i=talPending();if(i>=0)talentModal(i)}
function talentModal(i){
  const T=TALENTS[i];talOpen=true;
  modal((p,close)=>{
    const mk=c=>{const t=T[c];return h('button',{class:'tal',onclick:()=>{setTal(i,c);SFX.syn();vib([40,30,100]);FX.confetti(120);toast('タレント「'+t.n+'」を習得!','#ffe600');checkAch();talOpen=false;close();setTimeout(checkTalents,300)}},h('div',{class:'ic',style:'--c:'+(c==='a'?'#ff2e88':'#22b5e5')},t.g),h('b',null,t.n),h('span',null,t.d))};
    p.append(h('div',{class:'st'},'タレント解放!!'),h('p',{class:'meta'},'ランク'+T.rank+'の流派を1つ選ぼう（あとで'+TAL_COST+'ジェムで変更できます）'),h('div',{class:'tals'},mk('a'),h('div',{class:'vs'},'OR'),mk('b')));
  });
}
function vTalent(v){
  back(v,'タレント');
  if(!unl('talent')){v.append(lockV('タレント','ランク'+UNL.talent+'で解放','ランクの節目ごとに、2つの流派から1つを選んで永久に強くなれます'));return}
  v.append(h('p',{class:'vsub'},'ランクの節目で2つの流派から1つを選べます。選び直しは '+TAL_COST+' ジェム'));
  TALENTS.forEach((T,i)=>{
    const cur=S.tal&&S.tal[i],lock=S.rank<T.rank;v.append(h('h3',null,'ランク'+T.rank+(lock?'（未解放）':'')));
    const row=h('div',{class:'tals'+(lock?' lk':'')});
    for(const c of ['a','b']){const t=T[c],on=cur===c;
      row.append(h('button',{class:'tal'+(on?' on':''),disabled:lock,onclick:()=>{
        if(lock||on)return;if(!cur){setTal(i,c);SFX.buy();UI.render(true);return}
        if(S.gems<TAL_COST){SFX.err();toast('ジェムが足りません','#ff3b3b');return}
        modal((q,close)=>{q.append(h('div',{class:'st'},'流派を変更しますか?'),h('p',{class:'meta'},'「'+t.n+'」に変更（'+TAL_COST+'ジェム）'),h('button',{class:'btn p',onclick:()=>{S.gems-=TAL_COST;setTal(i,c);SFX.buy();close()}},'変更する'),h('button',{class:'btn s',onclick:close},'やめる'))})}},
        h('div',{class:'ic',style:'--c:'+(c==='a'?'#ff2e88':'#22b5e5')},t.g),on?h('em',{class:'talon'},'選択中'):null,h('b',null,t.n),h('span',null,t.d)));
      if(c==='a')row.append(h('div',{class:'vs'},'OR'));
    }
    v.append(row);
  });
}
/* ---------- blessing picker / PUSH ---------- */
UI.blessShow=function(ch){
  const list=$('blsl');list.replaceChildren();delete list.dataset.done;
  ch.forEach((b,i)=>{const e=h('button',{class:'pk bl'+(b.ct?' X':''),style:`--c:${b.ct?'#ff3b3b':'#ffe600'};animation-delay:${i*.09}s`},h('div',{class:'ic'},b.g),h('small',null,b.ct?'契約（ハイリスク・ハイリターン）':'ブースト'),h('b',null,b.n),h('span',null,b.d));
    e.onclick=()=>{if(list.classList.contains('lock')||list.dataset.done)return;list.dataset.done='1';takeBless(b)};list.append(e)});
  list.classList.remove('lock');void list.offsetWidth;list.classList.add('lock');setTimeout(()=>list.classList.remove('lock'),450);
  $('blsn').textContent=!S.tut.bless?'ゲーム前に、今回のブーストを1つ選ぼう!':G.bonusDay?'本日ボーナスモード（コイン・経験値×2）':'';S.tut.bless=1;
  $('bls').classList.add('on');SFX.perk();
};
UI.blessHide=function(){$('bls').classList.remove('on')};
UI.push=function(on){const b=$('push');if(!on){b.hidden=true;return}const r=$('ms').getBoundingClientRect(),hb=$('hud').getBoundingClientRect().bottom;b.style.top=(hb+6)+'px';b.style.right=Math.max(8,innerWidth-r.right)+'px';b.hidden=false};
function nextGoal(){
  if(!eqItem()&&S.gems>=100)return['ガチャで装備を手に入れよう!'+(S.gems>=1000?'（10連が引けます）':''),()=>{SFX.ui();UI.tab='gacha';UI.sub=null;UI.render()}];
  const ti=talPending();if(ti>=0)return['タレントを選べます!',()=>talentModal(ti)];
  if(misBadge())return['ミッション報酬を受け取れます!',()=>openSub('missions')];
  if(freePull()&&S.stats.games>=1)return['今日の無料ガチャが引けます!',()=>{SFX.ui();UI.tab='gacha';UI.sub=null;UI.render()}];
  {const e=eqItem();if(e&&eqCanUp(e))return['装備「'+e.n+'」をエキスで強化できます!',()=>openSub('equip')]}
  const dm=S.dmax|0;if(dm<DIFFS.length-1&&S.diff!==dm&&dm>0)return['★'+(dm+1)+'「'+DIFFS[dm].n+'」に挑戦できます!',()=>{S.diff=dm;SFX.ui();saveSoon();UI.render()}];
  const n=UPS.filter(u=>!(u.ru&&!unl(u.ru))&&!upMaxed(u)&&upCost(u,upLv(u.id))<=S.coins).length;
  if(n)return['強化できる項目が '+n+' 個あります',()=>{SFX.ui();UI.tab='shop';UI.sub=null;UI.render()}];
  let best=null;for(const k in UNL)if(UNL[k]>S.rank&&(!best||UNL[k]<best[0]))best=[UNL[k],UNL_TEXT[k]];
  for(const id of MODE_ORDER){const m=MODES[id];if(m.rank>S.rank&&(!best||m.rank<best[0]))best=[m.rank,'モード「'+m.n+'」']}
  if(best)return['ランク'+best[0]+'で '+best[1]+' が解放（あと '+fmt(xpNeed(S.rank)-S.xp)+' XPでランクアップ）',null];
  return null;
}
/* ---------- system modals ---------- */
function welcomeModal(f){
  modal((p,close)=>{p.append(h('div',{class:'logo',style:'font-size:44px;animation:none'},'ドパドパ',h('small',null,'FEVER∞')),h('div',{class:'st'},'ようこそ!!'),
    h('div',{class:'note'},'・浮かぶ玉をタップして割りまくる、90秒のスコアアタック',h('br'),'・同じ色を続けて割ると COLOR BURST、金★を割るとスロットが回って777で JACKPOT',h('br'),'・ジェムでガチャを回して「装備」をゲット。装備の属性で、ゲーム中の強化（ビルド）が変わる',h('br'),'・稼いだコインで「強化」と「工場」、どんどん強く',h('br'),'・目標は★5「脳汁地獄」で評価SSS!'),
    h('p',{class:'meta'},'はじめてのプレゼント ',h('b',null,fmt(f.gift)+'ジェム'),h('br'),'ガチャで「10連」を引いてみよう!',f.migrated?h('span',null,h('br'),'前のバージョンのカードを引き継ぎ、コインを ',h('b',null,fmt(f.migrated)+'ジェム'),' に交換しました'):null),
    h('p',{class:'vsub'},'光の点滅が多いゲームです。設定で「フラッシュを抑える」ことができます'),h('button',{class:'btn p',onclick:close},'はじめる!!'))});
}
/* shown once when a save from before the equipment update is loaded */
function update4Modal(u){
  modal((p,close)=>{const e=eqItem();SFX.rankUp();
    p.append(h('div',{class:'st'},'大型アップデート!!'),h('div',{class:'big',style:'font-size:30px;color:#7cf5ff'},'ガチャが「装備」に'),
      h('div',{class:'note'},'・ガチャのカードは「装備」になりました（レベルはそのまま）。装備できるのは1つだけ',h('br'),'・装備の属性の強化が、ゲーム中に出やすくなります',h('br'),'・同じ属性の強化を集めると「共鳴」でスコアが×2→×4→×10…',h('br'),'・ガチャを引くとエキスがたまり、装備を強化できます'),
      u.ess?h('p',{class:'meta'},'これまでのガチャのお礼に ',h('b',null,'エキス '+fmt(u.ess)),' をプレゼント!'):null,
      e?h('p',{class:'meta'},'いまの装備: ',h('b',{style:'color:'+ATTR[e.a].c},e.n+'（'+ATTR[e.a].n+'）')):null,
      h('button',{class:'btn p',onclick:()=>{close();openSub('equip')}},'装備を見る'),h('button',{class:'btn s',onclick:close},'あとで'))});
}
function loginModal(l){
  modal((p,close)=>{SFX.rankUp();const cal=h('div',{class:'cal'});for(let i=0;i<7;i++)cal.append(h('div',{class:i<l.i?'got':i===l.i?'now':''},(i+1)+'日目',h('b',null,LOGIN_R[i]),'ジェム'));
    p.append(h('div',{class:'st'},'ログインボーナス'),h('p',{class:'meta'},'通算 ',h('b',null,l.days+'日目')),cal,h('div',{class:'big',style:'margin-top:10px;color:#ff9ad0'},'+'+l.g+'ジェム'),h('button',{class:'btn p',onclick:close},'受け取る'))});
}
function offlineModal(amount,sec){
  modal((p,close)=>{
    const mults=[1,1.5,2,3,5],wts=[.35,.3,.2,.1,.05],cells=mults.map(m=>h('div',null,'×'+m)),amt=h('div',{class:'big'},fmt(amount));let busy=false;
    const take=m=>{earn(amount*m);SFX.buy();FX.coinFly(W/2,H/2,12);toast('+'+fmt(amount*m)+'コイン','#ffd54a');close()};
    const spinB=h('button',{class:'btn p',onclick:()=>{if(busy)return;busy=true;spinB.disabled=true;keepB.disabled=true;let x=Math.random(),idx=0;for(let i=0;i<5;i++){x-=wts[i];if(x<0){idx=i;break}}
      const total=15+idx;let n=0;const tick=()=>{cells.forEach((c,i)=>c.className=i===n%5?'on':'');SFX.roul();n++;if(n<=total)setTimeout(tick,50+n*n*.9);else{cells.forEach(c=>c.className='');cells[idx].className='win';SFX.big();vib([40,30,80]);amt.textContent=fmt(amount*mults[idx]);setTimeout(()=>take(mults[idx]),1100)}};tick()}},'ルーレットで受け取る');
    const keepB=h('button',{class:'btn s',onclick:()=>{if(!busy)take(1)}},'そのまま受け取る');
    p.append(h('div',{class:'st'},'おかえりなさい!'),h('p',{class:'meta'},fmtS(sec)+'のあいだに工場が稼いだコイン'),amt,h('div',{class:'rlt'},cells),spinB,keepB);
  });
}
UI.init=function(){
  for(const b of document.querySelectorAll('#nav button'))b.onclick=()=>{SFX.ui();UI.tab=b.dataset.t;UI.sub=null;UI.render()};
  $('rkb').onclick=()=>{SFX.ui();UI.tab='more';openSub('stats')};
  $('pz').onclick=()=>runPause();
  $('prr').onclick=()=>rerollPerk();
  $('push').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();auInit();pushPress()});
};
