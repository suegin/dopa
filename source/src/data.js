/* ===================== data ===================== */
const RAR=['N','R','SR','SSR','UR'];
const RCOL={N:'#9aa0b8',R:'#3aa7ff',SR:'#c04dff',SSR:'#ffb400',UR:'#ff2e88'};
const GACHA_RATE={UR:.02,SSR:.08,SR:.2,R:.3,N:.4};
const CONV={N:2,R:6,SR:20,SSR:60,UR:200};
const GACHA_COST={1:100,10:1000};

/* unlock ranks */
const UNL={bomb:2,factory:3,bless:4,boss:5,angel:6,talent:6,boost:7,greed:9,events:10,contract:11,freeze:12,bolt:14,mystery:17};
const UNL_TEXT={bless:'ゲーム前のブースト選択',factory:'工場（放置でコインが増える）',bomb:'ボム玉',boss:'ボス出現',angel:'天使と悪魔イベント',talent:'タレント（流派）',boost:'ブースト玉',greed:'欲張りボックス',contract:'ハイリスクな「契約」',events:'ランダムイベント',freeze:'フリーズ玉',bolt:'雷玉',mystery:'ミステリー玉'};

const MODES={
  normal:{n:'スタンダード',d:'基本のモード。難易度を5段階から選べる',rank:1,time:90,spawn:1,life:1,score:1,coin:1,xp:1,gold:1,special:1,boss:32,bossHp:1,events:1,jp:0,c1:'#5a1aa0',c2:'#1a0638',ac:'#ff2e88',bg:['#2c0b66','#0b0220']},
  hyper:{n:'ハイパー',d:'玉が速くて多い。そのぶん稼ぎも大きい',rank:8,time:80,spawn:1.6,life:.78,score:3,gm:3,coin:3,xp:1.3,gold:1.1,special:1.2,boss:28,bossHp:1.6,events:1,jp:0,c1:'#a01a5a',c2:'#2a0418',ac:'#ff5a3c',bg:['#4a0a3c','#12010e']},
  gold:{n:'ゴールドラッシュ',d:'金★が大量発生。保留を溜めてスロット三昧',rank:13,time:60,spawn:1,life:1,score:2,gm:1,coin:2,xp:1.2,gold:6,special:.7,boss:0,bossHp:1,events:.6,jp:.04,c1:'#a07000',c2:'#2a1400',ac:'#ffc400',bg:['#4a3000','#140900']},
  boss:{n:'ボスラッシュ',d:'ボスが次々に出現。撃破報酬で強化を重ねろ',rank:16,time:90,spawn:.8,life:1,score:2,gm:1,coin:2,xp:1.4,gold:1,special:1,boss:11,bossHp:1.3,events:.5,jp:0,c1:'#a0101a',c2:'#2a0206',ac:'#ff3b3b',bg:['#4a0010','#120004']},
  chaos:{n:'カオス',d:'特殊玉もイベントも全部盛り。スコア×5',rank:20,time:90,spawn:1.35,life:.9,score:5,gm:5,coin:4,xp:1.6,gold:1.5,special:3,boss:24,bossHp:2,events:2.2,jp:.02,c1:'#0a6a8a',c2:'#02141e',ac:'#22e5ff',bg:['#002a3a','#00060c']},
};
const MODE_ORDER=['normal','hyper','gold','boss','chaos'];

/* orb types (for help & sprites) */
const OT={
  n:{n:'ふつうの玉',d:'5色あります（色ごとに♥▲■●☾の形つき）。同じ色を続けて割るとスコアが伸び、5連続でCOLOR BURST（その色が全部割れる）'},
  g:{n:'金★',d:'スロットの保留が1つ増える。保留の色で期待度がわかる'},
  r:{n:'虹ALL',d:'画面の玉をまとめて全部割る'},
  t:{n:'時計',d:'残り時間 +2秒（時間ボーナスは1ゲーム合計10秒まで）'},
  c:{n:'コイン玉',d:'コインがザクザク出る'},
  m:{n:'ジェム玉',d:'まれに出現。ガチャ用のジェムが手に入る'},
  b:{n:'ボム玉',d:'周りの玉を爆破。ボム同士は連鎖する',u:'bomb'},
  x:{n:'ブースト玉',d:'6秒間スコア×2。重ねると×4、×8',u:'boost'},
  f:{n:'フリーズ玉',d:'4秒間時間が止まり、玉がゆっくりになる（時間ボーナスの枠を使います）',u:'freeze'},
  l:{n:'雷玉',d:'近くの玉へ次々に雷が連鎖する',u:'bolt'},
  q:{n:'ミステリー玉',d:'ルーレットで何かが起こる',u:'mystery'},
  s:{n:'流れ星',d:'イベントで横切る。当てると激アツ保留',u:'events'},
  k:{n:'宝箱',d:'イベントで3つ出現。木は確実・銀はそこそこ・金は大当たりか、ハズレ（少しのコイン）'},
  a:{n:'天使',d:'天使と悪魔イベント。安全に保留+1とFEVERゲージ',u:'angel'},
  d:{n:'悪魔',d:'天使と悪魔イベント。40%でJACKPOT確定保留、外れると時間-6秒',u:'angel'},
  y:{n:'欲張りボックス',d:'倍率がどんどん上がる。爆発する前にタップで回収',u:'greed'},
};

const COMBO_TIERS=[[10,'GOOD!','#9cf'],[30,'GREAT!!','#3bdc6a'],[50,'EXCELLENT!!','#ffe600'],[100,'AMAZING!!!','#ff9d00'],[200,'UNBELIEVABLE!!!','#ff2e88'],[300,'GODLIKE!!!!','#c04dff'],[500,'DOPAMINE OVERLOAD','rbw'],[1000,'∞ INFINITY ∞','rbw']];
/* difficulty levels of the standard mode */
const DIFFS=[
  {n:'かんたん',rank:1,c:'#3bdc6a',spd:1,life:1,spawn:1,bossHp:1,coin:1,xp:1,gem:0},
  {n:'ふつう',rank:3,c:'#22b5e5',spd:1.1,life:.94,spawn:1.06,bossHp:1.3,coin:1.3,xp:1.2,gem:1},
  {n:'むずかしい',rank:8,c:'#ffe600',spd:1.2,life:.88,spawn:1.12,bossHp:1.6,coin:1.6,xp:1.4,gem:2},
  {n:'激ムズ',rank:18,c:'#ff9d00',spd:1.3,life:.82,spawn:1.18,bossHp:2,coin:2,xp:1.6,gem:3},
  {n:'脳汁地獄',rank:26,c:'#ff2e88',spd:1.4,life:.76,spawn:1.24,bossHp:2.4,coin:3,xp:2,gem:4},
];
/* score needed for SSS/SS/S/A/B at each difficulty (other modes: the higher of their row and the best unlocked difficulty, × their score bonus) */
const GRADE_T=[[4e8,1e8,3e7,1e7,3e6],[1e10,3e9,1e9,3e8,1e8],[3e12,1e12,3e11,1e11,3e10],[1e16,3e15,1e15,3e14,1e14],[4e17,2e17,6e16,2e16,6e15]];
const MODE_GD={hyper:2,gold:2,boss:2,chaos:3};
/* grade, production seconds, gems */
const GRADES=[['SSS',400,8],['SS',200,6],['S',100,4],['A',40,2],['B',20,1],['C',10,0]];

const EVENTS=[
  {id:'chest',n:'宝箱!!',d:'3つのうち1つをタップで選べ!',w:3,ru:null},
  {id:'angel',n:'天使と悪魔',d:'安全な天使か、ハイリスクな悪魔か',w:2,ru:'angel'},
  {id:'greed',n:'欲張りボックス',d:'倍率が上がっていく! 爆発する前にタップ!',w:2,ru:'greed'},
  {id:'bonus',n:'ボーナスタイム!!',d:'6秒間 スコア×3',w:1,ru:'events'},
  {id:'coin',n:'コインシャワー!!',d:'コイン玉が降り注ぐ',w:1,ru:'events'},
  {id:'seven',n:'ラッキーセブン!!',d:'保留 +3',w:1,ru:'events'},
  {id:'star',n:'流れ星!!',d:'横切る星をタップ!',w:1,ru:'events'},
  {id:'bomb',n:'ボムラッシュ!!',d:'ボム玉が大量発生',w:1,ru:'events',ru2:'bomb'},
  {id:'slow',n:'スローモーション',d:'玉がゆっくりになる',w:1,ru:'events'},
];
const COLORS=[{n:'赤',h:350,c:'#ff4d6d',p:'M50 84C24 66 12 50 16 34C20 20 38 14 50 30C62 14 80 20 84 34C88 50 76 66 50 84Z'},{n:'黄',h:48,c:'#ffd23f',p:'M50 16L86 80H14Z'},{n:'緑',h:140,c:'#3ee07a',p:'M22 22H78V78H22Z'},{n:'青',h:205,c:'#38b6ff',p:'M50 18A32 32 0 1 1 49.9 18Z'},{n:'紫',h:280,c:'#c06bff',p:'M48.3 18.0A32 32 0 1 0 76.9 63.7A27 27 0 0 1 48.3 18.0Z'}];
/* color-vision support: each orb color also has its own shape */
function cbOn(){return !S||!S.opt||S.opt.cb!==0}
function cbSvg(i,sz,col){const C=COLORS[i];if(!C)return null;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 100 100');s.setAttribute('width',sz);s.setAttribute('height',sz);s.setAttribute('class','cbs');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',C.p);p.setAttribute('fill',col||C.c);s.append(p);return s}
/* choice events */
const CHESTS={
  wood:{n:'木の宝箱',lab:'確実',c:'#c8915a',pool:[['coin',1,3],['hold',1,2],['fev',30,1.5],['time',2,1]]},
  silver:{n:'銀の宝箱',lab:'そこそこ',c:'#cfd8ea',pool:[['coin',3,3],['hold',2,2],['fev',60,2],['boost',4,1.5],['time',4,1]]},
  gold:{n:'金の宝箱',lab:'大当たり or ハズレ',c:'#ffc400',pool:[['hot',1,2],['perk',1,2],['gem',3,1],['coin',10,2],['all',1,1]],dud:.35},
};
const GREED=[1,2,3,4,6,8,10,20,40,80];
/* start-of-run boosts (blessings / contracts) */
const BLESS=[
  {id:'b_gold',n:'金運招来',d:'金★の出現 ×2',g:'★'},
  {id:'b_bomb',n:'爆弾日和',d:'ボム玉 ×2・爆発範囲 +30%',g:'B',ru:'bomb'},
  {id:'b_color',n:'色彩の祝福',d:'カラーバーストに必要な数 -1',g:'色'},
  {id:'b_fever',n:'フィーバー体質',d:'FEVERゲージの溜まり +50%',g:'F'},
  {id:'b_hold',n:'朝イチ保留',d:'開始と同時に保留 +3',g:'◉'},
  {id:'b_dash',n:'ロケットスタート',d:'最初の30秒 スコア ×2',g:'≫'},
  {id:'b_coin',n:'コイン日和',d:'このゲームのコイン ×2',g:'¢'},
  {id:'b_time',n:'時間の祝福',d:'持ち時間 +8秒',g:'時'},
  {id:'b_boss',n:'ボス日和',d:'ボスがすぐ来る・撃破報酬 ×2',g:'冠',ru:'boss'},
  {id:'b_kaku',n:'確変予報',d:'確変突入率 +20%',g:'確'},
  {id:'b_perk',n:'先行投資',d:'開始直後に強化を1つ選べる',g:'+1'},
  {id:'b_crit',n:'会心日和',d:'クリティカル率 +8%',g:'!'},
  {id:'b_chest',n:'宝探し',d:'宝箱イベントが起きやすく、中身も豪華に',g:'宝'},
  {id:'c_greed',n:'強欲の契約',d:'コイン ×3 ／ ただし持ち時間 -20秒',g:'欲',ct:1},
  {id:'c_short',n:'短期決戦',d:'スコア ×3 ／ ただし持ち時間 -30秒',g:'短',ct:1},
  {id:'c_jp',n:'一発勝負',d:'JACKPOT確率 ×3 ／ ただし金★ -50%',g:'7',ct:1},
  {id:'c_rope',n:'綱渡り',d:'スコア ×3 ／ ただし空振りで残り時間 -1秒（FEVER中は平気）',g:'綱',ct:1},
  {id:'c_rush',n:'狂乱',d:'玉の湧き +60%・スコア ×2 ／ ただし玉がすぐ消える',g:'狂',ct:1},
];

/* run perks — every perk has a tag. 6 tags are attributes (the equipment from the gacha has one of them), field / coin are general */
const PR={C:{n:'COMMON',c:'#3aa7ff',w:6},R:{n:'RARE',c:'#c04dff',w:3},E:{n:'EPIC',c:'#ffb400',w:1.4},L:{n:'LEGEND',c:'#ff2e88',w:.35},X:{n:'契約',c:'#ff3b3b',w:.7}};
const ATTR={
  fever:{n:'FEVER',c:'#ff7a3c',g:'F',d:'FEVERを伸ばして重ねて、倍率を上げ続ける'},
  combo:{n:'コンボ',c:'#ff5fc0',g:'連',d:'コンボを切らさず、倍率の天井を突き破る'},
  crit:{n:'会心',c:'#ffd23f',g:'!',d:'クリティカルを連発して、会心倍率を積み上げる'},
  slot:{n:'スロット',c:'#b46bff',g:'7',d:'保留を溜めてJACKPOTを連発する'},
  color:{n:'カラー',c:'#2ed8ff',g:'色',d:'同じ色をつないで、COLOR BURSTを連発する'},
  blast:{n:'破壊',c:'#5cf08a',g:'爆',d:'ボム・雷・小爆発で、画面ごと吹き飛ばす'},
};
const ATTR_ORDER=['fever','combo','crit','slot','color','blast'];
const TAGS={fever:['FEVER','#ff7a3c'],combo:['コンボ','#ff5fc0'],crit:['会心','#ffd23f'],slot:['スロット','#b46bff'],color:['カラー','#2ed8ff'],blast:['破壊','#5cf08a'],field:['フィールド','#9fb4d8'],coin:['コイン','#ffd54a']};
const SYN={
  fever:{n:'フィーバー王',d:'FEVER中のスコアがさらに×2'},
  combo:{n:'コンボマスター',d:'空振りしてもコンボが切れなくなる'},
  crit:{n:'会心の極み',d:'クリティカル率 +10%・倍率 +10'},
  slot:{n:'スロット狂',d:'保留が良い結果になりやすい・JACKPOT確率 +3%'},
  color:{n:'虹の申し子',d:'カラーバーストで他の色の玉も一緒に割れる'},
  blast:{n:'破壊神',d:'ボム玉・雷玉 ×2・爆発範囲 +50%・ボスへのダメージ ×2'},
  field:{n:'豊穣',d:'玉の湧き +30%・玉が長く残る'},
  coin:{n:'黄金郷',d:'このゲームのコイン ×2'},
};
const PERKS=[
  /* FEVER */
  {id:'fever',n:'ロングフィーバー',r:'C',t:'fever',k:'fever',v:2,d:'FEVER時間 +2秒',g:'F'},
  {id:'fgain',n:'脳汁ブースト',r:'C',t:'fever',k:'fgain',v:.3,d:'FEVERゲージの溜まり +30%',g:'滴'},
  {id:'fmul',n:'フィーバー狂',r:'R',t:'fever',k:'fmul',v:3,d:'FEVERのスコア倍率 +3',g:'狂'},
  {id:'fevP',n:'熱狂',r:'R',t:'fever',k:'fevP',v:.4,d:'FEVER中のスコア +40%',g:'熱'},
  {id:'fevT',n:'時を喰らう',r:'R',t:'fever',k:'fevT',v:2,d:'FEVER突入時の時間ボーナス +2秒',g:'時',max:3},
  {id:'superF',n:'スーパーフィーバー',r:'E',t:'fever',k:'superF',v:1,d:'FEVER中のゲージの溜まり×2（SUPER・ULTRAへ）',g:'S',max:2},
  {id:'fevInf',n:'∞FEVER',r:'E',t:'fever',k:'fevInf',v:1,d:'ULTRAの先へ。ゲージが溜まるたびにFEVERのレベルと倍率が上がり続ける',g:'∞',max:1},
  {id:'infinite',n:'永遠のFEVER',r:'L',t:'fever',k:'infinite',v:1,d:'50コンボ以上の間、FEVERが減らない',g:'永',max:1},
  /* combo */
  {id:'combo',n:'余韻',r:'C',t:'combo',k:'comboP',v:.2,d:'コンボ猶予 +20%',g:'∿'},
  {id:'score',n:'インフレ',r:'C',t:'combo',k:'score',v:.2,d:'全スコア +20%',g:'↑'},
  {id:'cstep',n:'加速',r:'R',t:'combo',k:'cstep',v:1,d:'倍率UPに必要なコンボ数 -1',g:'≫',max:3},
  {id:'miss',n:'保険',r:'R',t:'combo',k:'miss',v:3,d:'空振りしてもコンボが切れない（3回）',g:'盾',max:2},
  {id:'cAdd',n:'連打ボーナス',r:'R',t:'combo',k:'cAdd',v:10,d:'コンボ倍率 +10',g:'+',max:3},
  {id:'capUp',n:'限界突破',r:'E',t:'combo',k:'ccap',v:50,d:'コンボ倍率の上限 +50',g:'限',max:1},
  {id:'cInf',n:'コンボの極み',r:'E',t:'combo',k:'cInf',v:.1,d:'50コンボごとにスコア +10%（このゲーム中ずっと）',g:'極',max:2},
  {id:'cGod',n:'連打の神',r:'L',t:'combo',k:'cX2',v:1,d:'コンボ倍率 ×2',g:'神',max:1},
  {id:'x_blade',n:'諸刃の剣',r:'X',t:'combo',k:'x_blade',d:'全スコア ×2 ／ ただしコンボ猶予 -30%',g:'刃',max:1},
  /* crit */
  {id:'crit',n:'会心',r:'C',t:'crit',k:'crit',v:.04,d:'クリティカル率 +4%',g:'!'},
  {id:'critx',n:'会心の一撃',r:'C',t:'crit',k:'critx',v:6,d:'クリティカル倍率 +6',g:'!!'},
  {id:'critx2',n:'必殺',r:'R',t:'crit',k:'critx',v:10,d:'クリティカル倍率 +10',g:'殺'},
  {id:'wave',n:'衝撃波',r:'R',t:'crit',k:'wave',v:1,d:'クリティカルで近くの玉を1個まきこむ',g:'波',max:2},
  {id:'critC',n:'会心の嵐',r:'E',t:'crit',k:'critCoin',v:1,d:'クリティカルでもらえるコインが4倍',g:'嵐',max:1},
  {id:'critInf',n:'会心の連鎖',r:'E',t:'crit',k:'critInf',v:.1,d:'クリティカル10回ごとにクリティカル倍率 +1（このゲーム中ずっと）',g:'鎖',max:2},
  {id:'god',n:'神の手',r:'L',t:'crit',k:'god',v:1,d:'全スコア×2',g:'神'},
  /* slot */
  {id:'gold',n:'金運',r:'C',t:'slot',k:'gold',v:.5,d:'金★の出現 +50%',g:'★'},
  {id:'triple',n:'激アツ',r:'C',t:'slot',k:'triple',v:.08,d:'スロットの大当たり確率 +8%',g:'激'},
  {id:'dbl',n:'倍プッシュ',r:'R',t:'slot',k:'dbl',v:1,d:'大当たり・あたり・JACKPOTの配当 +100%',g:'×2'},
  {id:'hold',n:'保留マシマシ',r:'R',t:'slot',k:'hold',v:2,d:'スロットの保留上限 +2',g:'◉',max:2},
  {id:'jp',n:'確定演出',r:'R',t:'slot',k:'jp',v:.02,d:'JACKPOT確率 +2%',g:'7',max:3},
  {id:'kakuhen',n:'連チャン体質',r:'E',t:'slot',k:'kakuhen',v:.2,k2:'kakuhenN',v2:1,d:'確変突入率 +20%・確変の回数 +1',g:'確'},
  {id:'mul',n:'まだまだ!!',r:'R',t:'slot',k:'mul',v:.2,d:'JP倍率が×100へ上がる確率 +20%',g:'∞',max:2},
  {id:'luck',n:'先読み',r:'E',t:'slot',k:'luck',v:1,d:'保留の結果が良いほうに転びやすくなる',g:'眼',max:2},
  {id:'jpInf',n:'連チャンの鬼',r:'E',t:'slot',k:'jpInf',v:.4,d:'JACKPOTのたびにスコア +40%（このゲーム中ずっと）',g:'鬼',max:2},
  {id:'jpBoost',n:'JPブースト',r:'R',t:'slot',k:'jpBoost',v:1,d:'大当たりのあと4秒間 BOOST ×2、JACKPOTのあと8秒間 BOOST ×4',g:'⚡',max:1},
  {id:'jpGuar',n:'約束された勝利',r:'L',t:'slot',k:'jpGuar',v:1,d:'JACKPOT確定の虹保留を獲得',g:'虹',max:1},
  {id:'x_devil',n:'悪魔の囁き',r:'X',t:'slot',k:'x_devil',d:'JACKPOT確率 +10% ／ ただし保留上限 -2',g:'囁',max:1},
  {id:'x_gamble',n:'博徒',r:'X',t:'slot',k:'x_gamble',d:'大当たり・あたりの配当 ×4 ／ ただし金★ -40%',g:'博',max:1},
  /* color */
  {id:'chain1',n:'色彩感覚',r:'C',t:'color',k:'chainLess',v:1,d:'カラーバーストに必要な数 -1',g:'色',max:2},
  {id:'chain2',n:'色の調和',r:'C',t:'color',k:'chainBonus',v:1,d:'同じ色を続けたときのスコアボーナス ×2',g:'和'},
  {id:'rainbow',n:'虹の加護',r:'C',t:'color',k:'rainbow',v:.6,d:'虹ALL玉の出現 +60%',g:'虹'},
  {id:'burstF',n:'バースト充電',r:'R',t:'color',k:'burstFev',v:2,d:'カラーバーストでFEVERゲージが3倍溜まる',g:'充',max:2},
  {id:'cRain',n:'色の雨',r:'R',t:'color',k:'colorRain',v:1,d:'COLOR BURSTのあと4秒間、同じ色の玉がたくさん湧く',g:'雨',max:1},
  {id:'burstX',n:'色彩爆発',r:'E',t:'color',k:'burstX',v:2,d:'カラーバーストで割れた玉のスコア ×3',g:'爆',max:2},
  {id:'burstInf',n:'虹の連鎖',r:'E',t:'color',k:'burstInf',v:.01,d:'COLOR BURSTで割れた玉1個ごとにスコア +1%（このゲーム中ずっと）',g:'連',max:2},
  {id:'allColor',n:'全色解放',r:'L',t:'color',k:'allColor',v:1,d:'COLOR BURSTで画面の玉がすべて割れる',g:'◇',max:1},
  /* blast (bombs, lightning, bosses) */
  {id:'spark',n:'誘爆',r:'C',t:'blast',k:'spark',v:.1,d:'玉を割ると10%で小爆発（近くの玉を2個まきこむ）',g:'火',max:3},
  {id:'bombR',n:'爆風拡大',r:'C',t:'blast',k:'bombR',v:.3,d:'ボムの爆発範囲 +30%',g:'◎',max:4,ru:'bomb'},
  {id:'bossDmg',n:'ボス特攻',r:'C',t:'blast',k:'bossDmg',v:.4,d:'ボスへのダメージ +40%',g:'剣',ru:'boss'},
  {id:'bolt2',n:'放電',r:'C',t:'blast',k:'boltN',v:3,d:'雷の連鎖 +3',g:'電',ru:'bolt'},
  {id:'bomb',n:'ボム職人',r:'R',t:'blast',k:'bomb',v:.8,d:'ボム玉の出現 +80%',g:'B',ru:'bomb'},
  {id:'bolt',n:'雷神',r:'R',t:'blast',k:'bolt',v:.8,k2:'boltN',v2:2,d:'雷玉の出現 +80%・連鎖 +2',g:'雷',ru:'bolt'},
  {id:'bossC',n:'賞金首',r:'R',t:'blast',k:'bossCoin',v:1,d:'ボス撃破のコイン ×2',g:'¥',ru:'boss'},
  {id:'blastP',n:'破壊力',r:'R',t:'blast',k:'blastP',v:1,d:'ボム・雷・小爆発で割った玉のスコア +100%',g:'力',max:3},
  {id:'chainBomb',n:'連鎖反応',r:'E',t:'blast',k:'chainBomb',v:1,d:'ボム・雷で割った玉のスコア ×3',g:'鎖',max:1,ru:'bomb'},
  {id:'blastInf',n:'破壊衝動',r:'E',t:'blast',k:'blastInf',v:.1,d:'ボム・雷が10回発動するごとにスコア +10%（このゲーム中ずっと）',g:'衝',max:2,ru:'bomb'},
  {id:'thief',n:'時間泥棒',r:'L',t:'blast',k:'thief',v:1,d:'ボス撃破・JACKPOTのたびに残り時間 +4秒',g:'盗',max:1},
  /* general */
  {id:'size',n:'デカ玉',r:'C',t:'field',k:'size',v:.1,d:'玉が10%大きくなる',g:'●',max:3},
  {id:'spawn',n:'湧き増し',r:'C',t:'field',k:'spawn',v:.1,d:'玉の湧く量 +10%',g:'∴',max:4},
  {id:'time',n:'延長戦',r:'R',t:'field',k:'now',v:4,d:'残り時間 +4秒（すぐ効く）',g:'+4',max:2},
  {id:'boostT',n:'ブースト延長',r:'R',t:'field',k:'boostT',v:3,d:'ブーストの効果 +3秒',g:'≈',ru:'boost'},
  {id:'x_back',n:'背水の陣',r:'X',t:'field',k:'x_back',d:'全スコア ×3 ／ ただし残り時間 -10秒',g:'背',max:1},
  {id:'coin',n:'小銭稼ぎ',r:'C',t:'coin',k:'coin',v:.3,d:'このゲームのコイン +30%',g:'¢'},
  {id:'coin2',n:'錬金術',r:'R',t:'coin',k:'coinOrb',v:1,d:'コイン玉の出現と中身 ×2',g:'錬',max:2},
  {id:'midas',n:'ミダス王',r:'L',t:'coin',k:'midas',v:1,d:'ふつうの玉の10%が金★になる',g:'王',max:1},
  {id:'x_glut',n:'暴食',r:'X',t:'coin',k:'x_glut',d:'玉の湧き +40%・コイン ×2 ／ ただし玉がすぐ消える',g:'喰',max:1},
];
const PERK_BY={};for(const p of PERKS)PERK_BY[p.id]=p;
/* FEVER levels: names and score multipliers (4+ only with ∞FEVER) */
const FEV_N=['','FEVER','SUPER FEVER','ULTRA FEVER','HYPER FEVER','MEGA FEVER','GIGA FEVER','TERA FEVER','GOD FEVER','∞ FEVER'];
const FEV_M=[1,1,1.6,2.4,3,4,5,6,8,10,12,16,20,24,30,40];
function fevName(l){return l<FEV_N.length?FEV_N[l]:'∞ FEVER Lv.'+(l-8)}
function fevLvMul(l){return FEV_M[Math.min(l,FEV_M.length-1)]}

/* permanent upgrades (coins)
   cost(lv) = gv(gi(c) + lv*s): always a round number (1,2,3,4,5,6,8 ×10^k)
   star:1 = no cap; +10% per level and the whole effect doubles every 10 levels (★) */
const UPC={base:['基本','#ff2e88'],crit:['会心・FEVER','#ff9d00'],slot:['スロット','#ffc400'],special:['特殊玉・ボス','#c04dff'],util:['便利','#22b5e5']};
const UPS=[
  {id:'u_score',cat:'base',n:'スコア倍率',d:'全スコア',k:{score:.1},f:pct,max:0,c:1000,s:2,ic:'↑',star:1},
  {id:'u_coin',cat:'base',n:'コイン倍率',d:'ゲームで稼ぐコイン',k:{coin:.1},f:pct,max:0,c:300,s:1,ic:'¢'},
  {id:'u_time',cat:'base',n:'持ち時間',d:'ゲームの持ち時間',k:{time:1},f:v=>'+'+v+'秒',max:4,c:500,s:5,ic:'時'},
  {id:'u_spawn',cat:'base',n:'湧き量',d:'玉の湧く量',k:{spawn:.1},f:pct,max:5,c:800,s:10,ic:'∴',lb:1},
  {id:'u_combo',cat:'base',n:'コンボ猶予',d:'コンボが切れるまでの時間',k:{comboP:.1},f:pct,max:5,c:600,s:6,ic:'∿'},
  {id:'u_guard',cat:'base',n:'ミスガード',d:'空振りしてもコンボが切れない回数（毎ゲーム）',k:{guard:2},f:v=>'+'+v+'回',max:5,c:2000,s:6,ic:'盾'},
  {id:'u_crit',cat:'crit',n:'会心率',d:'クリティカルの確率',k:{crit:.02},f:pct,max:8,c:1000,s:8,ic:'!',lb:2},
  {id:'u_critx',cat:'crit',n:'会心倍率',d:'クリティカルの倍率',k:{critx:2},f:v=>'+'+v,max:20,c:1000,s:4,ic:'!!',lb:10},
  {id:'u_fever',cat:'crit',n:'FEVER時間',d:'FEVERの長さ',k:{fever:1},f:v=>'+'+v+'秒',max:6,c:2000,s:7,ic:'F',lb:2},
  {id:'u_fgain',cat:'crit',n:'FEVERゲージ',d:'FEVERゲージの溜まりやすさ',k:{fgain:.1},f:pct,max:10,c:1000,s:5,ic:'滴',lb:4},
  {id:'u_gold',cat:'slot',n:'金運',d:'金★の出現率',k:{gold:.1},f:pct,max:6,c:2000,s:8,ic:'★',lb:2},
  {id:'u_hold',cat:'slot',n:'保留上限',d:'スロットの保留の最大数',k:{hold:1},f:v=>'+'+v,max:4,c:1e4,s:8,ic:'◉'},
  {id:'u_jp',cat:'slot',n:'JACKPOT確率',d:'777が揃う確率（4%→最大6%）',k:{jp:.01},f:pct,max:2,c:4000,s:10,ic:'7'},
  {id:'u_tri',cat:'slot',n:'大当たり確率',d:'同じ絵柄が揃う確率',k:{triple:.02},f:pct,max:8,c:2000,s:6,ic:'激'},
  {id:'u_kakuhen',cat:'slot',n:'確変突入率',d:'JACKPOT後に確変に入る確率',k:{kakuhen:.02},f:pct,max:10,c:4000,s:5,ic:'確'},
  {id:'u_special',cat:'special',n:'特殊玉',d:'特殊な玉の出現率',k:{special:.1},f:pct,max:10,c:2000,s:5,ic:'◎',ru:'bomb',lb:4},
  {id:'u_boss',cat:'special',n:'ボス特攻',d:'ボスへのダメージ',k:{bossDmg:.1},f:pct,max:20,c:2000,s:3,ic:'剣',ru:'boss',lb:10},
  {id:'u_bossRew',cat:'special',n:'撃破報酬',d:'ボス撃破のコイン',k:{bossCoin:.2},f:pct,max:10,c:4000,s:5,ic:'冠',ru:'boss',lb:4},
  {id:'u_xp',cat:'util',n:'経験値',d:'ゲーム後の経験値',k:{xp:.2},f:pct,max:6,c:1000,s:7,ic:'XP'},
  {id:'u_tap',cat:'util',n:'タップ収入',d:'ホームで玉をタップしたときのコイン',k:{tap:.2},f:pct,max:0,c:300,s:1,ic:'指'},
  {id:'u_idle',cat:'util',n:'生産効率',d:'工場の生産量',k:{idle:.1},f:pct,max:0,c:6000,s:2,ic:'■',ru:'factory'},
  {id:'u_off',cat:'util',n:'オフライン上限',d:'留守中に生産できる時間',k:{offline:1},f:v=>'+'+v+'時間',max:8,c:2e4,s:5,ic:'夢',ru:'factory'},
  {id:'u_reroll',cat:'util',n:'リロール',d:'強化の選び直し（1ゲームごと）',k:{reroll:1},f:v=>v+'回',max:4,c:1e4,s:10,ic:'↻'},
  {id:'u_start',cat:'util',n:'スタートダッシュ',d:'最初からランダムな強化を持って始まる',k:{startPerk:1},f:v=>v+'個',max:3,c:3e4,s:14,ic:'≫'},
];
const STAR_EVERY=10;
/* 上限解放: at these ranks, upgrades with lb get their max raised by lb */
const LB_RANKS=[24,30,36];

/* idle generators: the n-th one costs gv(gi(c)+floor(n/2)) — two at each round price. rk = rank needed */
const GENS=[
  {id:'g1',rk:3,n:'連打する指',d:'ひたすら画面をタップする指',c:100,p:1},
  {id:'g2',rk:4,n:'通知ベル',d:'鳴るたびに脳汁が出る',c:1000,p:10},
  {id:'g3',rk:6,n:'無限スクロール機',d:'終わらないタイムライン',c:1e4,p:100},
  {id:'g4',rk:8,n:'ガチャ筐体',d:'回すだけで気持ちいい',c:1e5,p:500},
  {id:'g5',rk:10,n:'パチンコ台',d:'保留が光るたびに稼ぐ',c:1e6,p:2000},
  {id:'g6',rk:13,n:'脳汁ポンプ',d:'脳汁を汲み上げる機械',c:1e7,p:1e4},
  {id:'g7',rk:16,n:'ドーパミン工場',d:'24時間フル稼働',c:2e8,p:5e4},
  {id:'g8',rk:19,n:'快楽ラボ',d:'気持ちよさを研究し続ける',c:3e9,p:2e5},
  {id:'g9',rk:22,n:'多元宇宙カジノ',d:'全宇宙のJACKPOTを集める',c:5e10,p:2e6},
  {id:'g10',rk:26,n:'脳汁ブラックホール',d:'すべてを吸い込む快楽',c:8e11,p:1e7},
  {id:'g11',rk:30,n:'ドパミン神殿',d:'祈るだけで脳汁があふれる',c:1e13,p:5e7},
  {id:'g12',rk:34,n:'∞FEVER機関',d:'永久に止まらないFEVER',c:2e14,p:5e8},
];
const GEN_MS=[10,20,40,60,100,200,300,400,600,800,1000];
/* bonus after k milestones (facilities) or k stars (★ upgrades): 1,2,4,10,20,40,100,… — always a round number */
function msMul(k){return [1,2,4][k%3]*Math.pow(10,Math.floor(k/3))}

/* equipment (from the gacha). Only one can be equipped.
   base: スコア・コイン・生産 +X% per Lv (Lv.1-10)  aff: perks of its attribute show up that many times more often
   k: perks of its attribute per 共鳴 level (at Lv.MAX every run starts at 共鳴 Lv.1)  g: at least one perk of its attribute in every choice
   ess: エキス per pull of this rarity  ec: エキス for the first level-up (then up the round-number grid) — all round numbers */
const EQ={N:{base:.1,aff:3,k:4,g:0,ess:10,ec:40},R:{base:.2,aff:3,k:4,g:0,ess:20,ec:100},SR:{base:.4,aff:4,k:3,g:0,ess:40,ec:200},SSR:{base:.6,aff:5,k:3,g:1,ess:100,ec:400},UR:{base:1,aff:6,k:3,g:1,ess:400,ec:1000}};
const EQ_MAX=10;
/* skills (SR and up): sk = keys applied at the start of a run; special: start (a perk of its attribute), startFever, startHold, fevM (×), noMiss */
const CARDS=[
  ['c01','いいね1件','crit','N','♡'],['c02','通知バッジ','crit','N','!'],['c03','フォロワー+1','crit','R','+1'],['c04','引用リポスト','crit','R','引'],
  ['c05','急上昇入り','crit','SR','↑',{start:1},'ゲーム開始時に会心属性の強化を1つ獲得'],
  ['c06','トレンド1位','crit','SR','1',{crit:.1},'クリティカル率 +10%'],
  ['c07','バズった投稿','crit','SSR','爆',{critx:40},'クリティカル倍率 +40'],
  ['c08','神アプデ','crit','UR','神',{critInf:.2,wave:1},'会心の連鎖：クリティカル5回ごとにクリティカル倍率 +1（このゲーム中ずっと）・クリティカルで近くの玉を1個まきこむ'],
  ['c09','単発の祈り','slot','N','祈'],['c10','100円玉','slot','N','100'],['c11','リーチ!','slot','R','リ'],['c12','10連の夢','slot','R','10'],
  ['c13','確定演出','slot','SR','確',{start:1},'ゲーム開始時にスロット属性の強化を1つ獲得'],
  ['c14','天井到達','slot','SR','天',{hold:2,jp:.02},'保留上限 +2・JACKPOT確率 +2%'],
  ['c15','確変突入','slot','SSR','変',{kakuhen:.2,kakuhenN:2},'確変突入率 +20%・確変の回数 +2'],
  ['c16','777','slot','UR','7',{jpInf:.4,jp:.02,jpBoost:1},'連チャンの鬼：JACKPOTのたびにスコア +40%（このゲーム中ずっと）・JACKPOT確率 +2%・JPブースト（大当たり・JACKPOTのあとBOOST）'],
  ['c17','エナドリ','combo','N','E'],['c18','夜食ラーメン','combo','N','麺'],['c19','深夜テンション','combo','R','夜'],['c20','連打の鬼','combo','R','鬼'],
  ['c21','徹夜明け','combo','SR','徹',{start:1},'ゲーム開始時にコンボ属性の強化を1つ獲得'],
  ['c22','フルコンボ','combo','SR','FC',{comboP:.6,ccap:20},'コンボ猶予 +60%・コンボ倍率の上限 +20'],
  ['c23','無限ループ','combo','SSR','∞',{ccap:50,cstep:1},'コンボ倍率の上限 +50・倍率UPに必要なコンボ数 -1'],
  ['c24','永久機関','combo','UR','永',{cInf:.2,noMiss:1},'コンボの極み：50コンボごとにスコア +20%（このゲーム中ずっと）・空振りしてもコンボが切れない'],
  ['c25','ただの水','fever','N','水'],['c26','脳汁の雫','fever','N','滴'],['c27','セロトニン','fever','R','S'],['c28','エンドルフィン','fever','R','エ'],
  ['c29','脳汁の泉','fever','SR','泉',{start:1},'ゲーム開始時にFEVER属性の強化を1つ獲得'],
  ['c30','快楽中枢','fever','SR','快',{fevP:.6},'FEVER中のスコア +60%'],
  ['c31','ドーパミン原液','fever','SSR','D',{fevM:2,fever:4},'FEVER中のスコア ×2・FEVER時間 +4秒'],
  ['c32','脳汁大洪水','fever','UR','洪',{fevInf:1,startFever:1,fevP:.6},'∞FEVER：ULTRAの先へ、FEVERのレベルと倍率が上がり続ける・FEVER中のスコア +60%・ゲーム開始と同時にFEVER'],
  ['c33','色えんぴつ','color','N','筆'],['c34','ネオンサイン','color','N','ネ'],['c35','虹色演出','color','R','虹'],['c36','推しカラー','color','R','推'],
  ['c37','限定スキン','color','SR','限',{start:1},'ゲーム開始時にカラー属性の強化を1つ獲得'],
  ['c38','プリズム','color','SR','◇',{chainLess:1},'カラーバーストに必要な数 -1'],
  ['c39','オーロラ','color','SSR','オ',{burstX:2,chainLess:1},'カラーバーストで割れた玉のスコア ×3・バーストに必要な数 -1'],
  ['c40','七色の奇跡','color','UR','奇',{burstInf:.02,colorRain:1},'虹の連鎖：COLOR BURSTで割れた玉1個ごとにスコア +2%（このゲーム中ずっと）・バーストのあと同じ色の玉がたくさん湧く'],
  ['c41','爆竹','blast','N','竹'],['c42','静電気','blast','N','静'],['c43','打ち上げ花火','blast','R','花'],['c44','雷雲','blast','R','雷'],
  ['c45','大炎上','blast','SR','炎',{start:1},'ゲーム開始時に破壊属性の強化を1つ獲得'],
  ['c46','隕石','blast','SR','隕',{spark:.2},'玉を割ると20%で小爆発（近くの玉をまきこむ）'],
  ['c47','メテオ','blast','SSR','流',{chainBomb:1,bomb:1},'ボム・雷で割った玉のスコア ×3・ボム玉の出現 +100%'],
  ['c48','ビッグバン','blast','UR','轟',{blastInf:.2,spark:.2},'破壊衝動：ボム・雷が10回発動するごとにスコア +20%（このゲーム中ずっと）・玉を割ると20%で小爆発'],
].map(([id,n,a,r,g,sk,sd])=>({id,n,a,r,g,sk:sk||null,sd:sd||''}));
const CARD_BY={};for(const c of CARDS)CARD_BY[c.id]=c;

/* prestige tree (crystals). cost(l)=gv(gi(c)+floor(l*s)) — round numbers too */
const ptc=(c,st)=>l=>gv(gi(c)+Math.floor(l*st+1e-9));
const PTREE=[
  {id:'p_boost',n:'永久ブースト',d:'スコア・コイン +20%',lb:'スコア・コイン',v:l=>'+'+20*l+'%',k:{score:.2,coin:.2},max:20,c:ptc(6,.6)},
  {id:'p_score',n:'脳汁の極み',d:'スコア +10%（上限なし）',lb:'スコア（上限なし）',v:l=>'+'+10*l+'%',k:{score:.1},max:0,c:ptc(10,.5)},
  {id:'p_idle',n:'工場の極意',d:'工場の生産 +30%',lb:'工場の生産',v:l=>'+'+30*l+'%',k:{idle:.3},max:20,c:ptc(6,.6)},
  {id:'p_auto',n:'自動購入',d:'強化と工場をオートで買えるようになる（ON/OFFできます）',k:{auto:1},max:1,c:()=>3},
  {id:'p_start',n:'スタートダッシュ工場',d:'覚醒後、連打する指20本から始まる',k:{},max:1,c:()=>1},
  {id:'p_hold',n:'黄金の保留',d:'ゲーム開始時に保留 +2',lb:'ゲーム開始時の保留',v:l=>'+'+2*l,k:{startHold:2},max:3,c:ptc(2,1)},
  {id:'p_kakuhen',n:'確変体質',d:'確変の回数 +1',lb:'確変の回数',v:l=>'+'+l,k:{kakuhenN:1},max:2,c:ptc(3,2)},
  {id:'p_choice',n:'四択',d:'強化の選択肢が1つ増える',k:{choices:1},max:1,c:()=>5},
  {id:'p_legend',n:'レジェンド解放',d:'LEGEND強化が出現するようになる',k:{legend:1},max:1,c:()=>8},
  {id:'p_fever',n:'スタートフィーバー',d:'ゲーム開始と同時にFEVER',k:{startFever:1},max:1,c:()=>6},
  {id:'p_off',n:'夢の中でも',d:'オフライン上限 +4時間',lb:'オフライン上限',v:l=>'+'+4*l+'時間',k:{offline:4},max:3,c:ptc(2,1)},
  {id:'p_pity',n:'天井短縮',d:'ガチャの天井 -10回',lb:'ガチャの天井',v:l=>'-'+10*l+'回',k:{pity:10},max:2,c:ptc(4,2)},
  {id:'p_gem',n:'ジェム採掘',d:'1ゲームごとにジェム +2',lb:'1ゲームごとのジェム',v:l=>'+'+2*l,k:{runGem:2},max:5,c:ptc(2,1)},
  {id:'p_keep',n:'へそくり',d:'覚醒時にコインの10%を持ち越す',lb:'覚醒時に持ち越すコイン',v:l=>10*l+'%',k:{keep:.1},max:3,c:ptc(3,2)},
  {id:'p_boss',n:'ボス討伐者',d:'ボス撃破の報酬 ×2',lb:'ボス撃破の報酬',v:l=>'×'+(1+l),k:{bossRew:1},max:2,c:ptc(3,2)},
  {id:'p_xp',n:'経験の継承',d:'経験値 +10%',lb:'経験値',v:l=>'+'+10*l+'%',k:{xp:.1},max:5,c:ptc(4,2)},
  {id:'p_reroll',n:'運命の書き換え',d:'リロール +1回',lb:'リロール',v:l=>'+'+l+'回',k:{reroll:1},max:3,c:ptc(3,2)},
];
const PT_BY={};for(const p of PTREE)PT_BY[p.id]=p;
const UP_BY={};for(const u of UPS)UP_BY[u.id]=u;
const GEN_BY={};for(const g of GENS)GEN_BY[g.id]=g;

const LOGIN_R=[100,100,200,100,200,300,500];
/* talents: permanent 2-way choices at rank milestones */
const TALENTS=[
  {rank:6,a:{n:'連打派',d:'コンボ猶予 +20%・倍率UPに必要なコンボ -1',k:{comboP:.2,cstep:1},g:'連'},b:{n:'狙撃派',d:'同じ色を続けたときのボーナス ×2・クリティカル率 +6%',k:{chainBonus:1,crit:.06},g:'狙'}},
  {rank:10,a:{n:'スロット派',d:'金★ +30%・JACKPOT確率 +2%',k:{gold:.3,jp:.02},g:'7'},b:{n:'爆弾派',d:'ボム玉 +50%・爆発範囲 +30%',k:{bomb:.5,bombR:.3},g:'B'}},
  {rank:14,a:{n:'フィーバー派',d:'FEVER時間 +3秒・FEVERゲージ +20%',k:{fever:3,fgain:.2},g:'F'},b:{n:'ボス派',d:'ボスへのダメージ +80%・撃破コイン +100%',k:{bossDmg:.8,bossCoin:1},g:'冠'}},
  {rank:18,a:{n:'強欲派',d:'ゲームで稼ぐコイン +50%',k:{coin:.5},g:'¢'},b:{n:'求道派',d:'全スコア +50%',k:{score:.5},g:'↑'}},
  {rank:22,a:{n:'確変派',d:'確変突入率 +20%・確変の回数 +1',k:{kakuhen:.2,kakuhenN:1},g:'確'},b:{n:'雷神派',d:'雷玉 +80%・雷の連鎖 +3',k:{bolt:.8,boltN:3},g:'雷'}},
  {rank:26,a:{n:'工場長',d:'工場の生産 ×2',k:{idle:1},g:'■'},b:{n:'現場主義',d:'ゲームで稼ぐコイン ×2',k:{coin:1},g:'▶'}},
];
const TAL_COST=100;

/* missions */
const MIS=[
  {id:'pops',t:n=>'玉を'+fmt(n)+'個割る',ev:'pops',agg:'add',goal:r=>gRound(400+r*50)},
  {id:'combo',t:n=>'1ゲームで'+n+'コンボ',ev:'combo',agg:'max',goal:r=>gRound(Math.min(600,40+r*6))},
  {id:'score',t:n=>'1ゲームで'+fmt(n)+'点',ev:'score',agg:'max',goal:()=>gRound(400000*ms('scoreP'))},
  {id:'fever',t:n=>'FEVERに'+n+'回突入',ev:'fever',agg:'add',goal:r=>gRound(4+Math.floor(r/3))},
  {id:'jp',t:n=>'JACKPOTを'+n+'回出す',ev:'jp',agg:'add',goal:r=>r<10?1:2},
  {id:'boss',t:n=>'ボスを'+n+'体倒す',ev:'boss',agg:'add',goal:r=>gRound(2+Math.floor(r/8)),min:5},
  {id:'spin',t:n=>'スロットを'+n+'回まわす',ev:'spin',agg:'add',goal:r=>gRound(14+r)},
  {id:'games',t:n=>n+'回プレイする',ev:'games',agg:'add',goal:()=>3},
  {id:'bomb',t:n=>'ボム玉を'+n+'個割る',ev:'bomb',agg:'add',goal:r=>gRound(10+r),min:2},
  {id:'gold',t:n=>'金★を'+n+'個割る',ev:'gold',agg:'add',goal:r=>gRound(14+r)},
  {id:'crit',t:n=>'クリティカルを'+n+'回出す',ev:'crit',agg:'add',goal:r=>gRound(30+r*3)},
  {id:'gacha',t:n=>'ガチャを'+n+'回引く',ev:'gacha',agg:'add',goal:()=>10},
  {id:'buy',t:n=>'施設を'+n+'個買う',ev:'buy',agg:'add',goal:r=>gRound(10+r*2),min:3},
  {id:'tri',t:n=>'スロットで大当たりを'+n+'回',ev:'tri',agg:'add',goal:()=>3},
  {id:'tap',t:n=>'ホームの玉を'+n+'個タップ',ev:'tap',agg:'add',goal:()=>50},
  {id:'burst',t:n=>'COLOR BURSTを'+n+'回',ev:'burst',agg:'add',goal:r=>gRound(3+Math.floor(r/4))},
  {id:'chest',t:n=>'宝箱を'+n+'個開ける',ev:'chest',agg:'add',goal:()=>3},
  {id:'risk',t:n=>'ハイリスクな選択を'+n+'回',ev:'risk',agg:'add',goal:()=>3,min:9},
];
const MIS_BY={};for(const m of MIS)MIS_BY[m.id]=m;

/* achievements: c() reads S */
const genTotal=()=>{let s=0;for(const g of GENS)s+=S.gen[g.id]||0;return s};
const ACH=[
  {id:'g1',n:'はじめての脳汁',d:'ゲームを1回プレイ',c:()=>S.stats.games>=1,r:30},
  {id:'g10',n:'常連さん',d:'ゲームを10回プレイ',c:()=>S.stats.games>=10,r:60},
  {id:'g50',n:'ドパガキ',d:'ゲームを50回プレイ',c:()=>S.stats.games>=50,r:120},
  {id:'g200',n:'ドーパミン中毒',d:'ゲームを200回プレイ',c:()=>S.stats.games>=200,r:240},
  {id:'p1k',n:'指が止まらない',d:'玉を1,000個割る',c:()=>S.stats.pops>=1e3,r:30},
  {id:'p10k',n:'連打マシーン',d:'玉を1万個割る',c:()=>S.stats.pops>=1e4,r:80},
  {id:'p100k',n:'指が溶けた',d:'玉を10万個割る',c:()=>S.stats.pops>=1e5,r:200},
  {id:'p1m',n:'神の連打',d:'玉を100万個割る',c:()=>S.stats.pops>=1e6,r:500},
  {id:'c50',n:'コンボ入門',d:'50コンボ達成',c:()=>S.stats.maxCombo>=50,r:30},
  {id:'c100',n:'コンボ職人',d:'100コンボ達成',c:()=>S.stats.maxCombo>=100,r:60},
  {id:'c200',n:'コンボの鬼',d:'200コンボ達成',c:()=>S.stats.maxCombo>=200,r:100},
  {id:'c500',n:'DOPAMINE OVERLOAD',d:'500コンボ達成',c:()=>S.stats.maxCombo>=500,r:240},
  {id:'c1000',n:'∞',d:'1000コンボ達成',c:()=>S.stats.maxCombo>=1000,r:500},
  {id:'jp1',n:'初JACKPOT',d:'JACKPOTを1回出す',c:()=>S.stats.jp>=1,r:50},
  {id:'jp10',n:'JACKPOT常連',d:'JACKPOTを10回出す',c:()=>S.stats.jp>=10,r:120},
  {id:'jp100',n:'JACKPOT長者',d:'JACKPOTを100回出す',c:()=>S.stats.jp>=100,r:300},
  {id:'x20',n:'まだまだいける',d:'JACKPOT倍率×20に到達',c:()=>S.stats.maxMul>=20,r:80},
  {id:'x100',n:'MAX×100',d:'JACKPOT倍率×100に到達',c:()=>S.stats.maxMul>=100,r:300},
  {id:'kh3',n:'3連チャン',d:'確変で3連チャン',c:()=>S.stats.maxRen>=3,r:80},
  {id:'kh10',n:'止まらない確変',d:'確変で10連チャン',c:()=>S.stats.maxRen>=10,r:300},
  {id:'b1',n:'ボス撃破',d:'ボスを1体倒す',c:()=>S.stats.bosses>=1,r:30},
  {id:'b10',n:'ボスハンター',d:'ボスを10体倒す',c:()=>S.stats.bosses>=10,r:80},
  {id:'b100',n:'ボスキラー',d:'ボスを100体倒す',c:()=>S.stats.bosses>=100,r:240},
  {id:'f10',n:'フィーバー好き',d:'FEVERに10回突入',c:()=>S.stats.fevers>=10,r:30},
  {id:'f100',n:'フィーバー中毒',d:'FEVERに100回突入',c:()=>S.stats.fevers>=100,r:100},
  {id:'fs',n:'SUPER FEVER',d:'SUPER FEVERに突入',c:()=>S.stats.superF>=1,r:50},
  {id:'fu',n:'ULTRA FEVER',d:'ULTRA FEVERに突入',c:()=>S.stats.ultraF>=1,r:100},
  {id:'s1',n:'10万点',d:'1ゲームで10万点',c:()=>S.stats.bestScore>=1e5,r:30},
  {id:'s2',n:'100万点',d:'1ゲームで100万点',c:()=>S.stats.bestScore>=1e6,r:60},
  {id:'s3',n:'1億点',d:'1ゲームで1億点',c:()=>S.stats.bestScore>=1e8,r:160},
  {id:'s4',n:'1兆点',d:'1ゲームで1兆点',c:()=>S.stats.bestScore>=1e12,r:400},
  {id:'lc1',n:'小金持ち',d:'生涯で100万コイン稼ぐ',c:()=>S.lifeCoins>=1e6,r:50},
  {id:'lc2',n:'大金持ち',d:'生涯で10億コイン稼ぐ',c:()=>S.lifeCoins>=1e9,r:160},
  {id:'lc3',n:'兆万長者',d:'生涯で1兆コイン稼ぐ',c:()=>S.lifeCoins>=1e12,r:400},
  {id:'gn10',n:'工場長見習い',d:'施設を合計10個持つ',c:()=>genTotal()>=10,r:30},
  {id:'gn100',n:'工場長',d:'施設を合計100個持つ',c:()=>genTotal()>=100,r:100},
  {id:'gn500',n:'産業革命',d:'施設を合計500個持つ',c:()=>genTotal()>=500,r:300},
  {id:'gc10',n:'ガチャデビュー',d:'ガチャを10回引く',c:()=>S.stats.pulls>=10,r:30},
  {id:'gc100',n:'ガチャ廃人',d:'ガチャを100回引く',c:()=>S.stats.pulls>=100,r:100},
  {id:'ur',n:'虹を見た',d:'URの装備を手に入れる',c:()=>CARDS.some(c=>c.r==='UR'&&(S.cards[c.id]||0)>0),r:100},
  {id:'col24',n:'コレクター',d:'装備を24種類集める',c:()=>cardsOwned()>=24,r:100},
  {id:'col48',n:'図鑑コンプリート',d:'装備を48種類すべて集める',c:()=>cardsOwned()>=48,r:500},
  {id:'set1',n:'属性マスター',d:'1つの属性の装備を8種類すべて集める',c:()=>ATTR_ORDER.some(attrDone),r:100},
  {id:'pr1',n:'覚醒',d:'はじめて覚醒する',c:()=>S.prestiges>=1,r:100},
  {id:'pr5',n:'覚醒者',d:'覚醒を5回',c:()=>S.prestiges>=5,r:300},
  {id:'r10',n:'ランク10',d:'ランク10に到達',c:()=>S.rank>=10,r:100},
  {id:'r30',n:'ランク30',d:'ランク30に到達',c:()=>S.rank>=30,r:300},
  {id:'bc5',n:'連鎖爆破',d:'ボムを5連鎖させる',c:()=>S.stats.maxBombChain>=5,r:80},
  {id:'st1',n:'流れ星キャッチ',d:'流れ星を当てる',c:()=>S.stats.stars>=1,r:50},
  {id:'allm',n:'全モード制覇',d:'すべてのモードをプレイ',c:()=>MODE_ORDER.every(m=>S.played[m]),r:160},
  {id:'bu1',n:'COLOR BURST',d:'カラーバーストを出す',c:()=>S.stats.bursts>=1,r:30},
  {id:'bu100',n:'色の魔術師',d:'カラーバーストを100回',c:()=>S.stats.bursts>=100,r:160},
  {id:'ch10',n:'宝探し',d:'宝箱を10個開ける',c:()=>S.stats.chests>=10,r:60},
  {id:'gr21',n:'欲張り上手',d:'欲張りボックスを×20以上で回収',c:()=>S.stats.greedMax>=20,r:80},
  {id:'gr89',n:'欲望の果て',d:'欲張りボックスを×80で回収',c:()=>S.stats.greedMax>=80,r:300},
  {id:'dv1',n:'悪魔との取引',d:'悪魔の取引を成立させる',c:()=>S.stats.devilWin>=1,r:60},
  {id:'gd3',n:'腕利き',d:'★3「むずかしい」で評価S以上',c:()=>S.grD&&S.grD[2]!=null&&S.grD[2]<=2,r:120},
  {id:'gd5',n:'脳汁マスター',d:'★5「脳汁地獄」で評価SSS',c:()=>S.grD&&S.grD[4]===0,r:400},
  {id:'sy1',n:'シナジー発動',d:'強化のシナジーを発動する',c:()=>S.stats.syn>=1,r:50},
  {id:'sy3',n:'ビルドの達人',d:'1ゲームでシナジーを3つ発動',c:()=>S.stats.synMax>=3,r:200},
  {id:'ct5',n:'いのちしらず',d:'契約を5回結ぶ',c:()=>S.stats.contracts>=5,r:100},
  {id:'tl6',n:'極めし者',d:'タレントを6つすべて選ぶ',c:()=>Object.keys(S.tal||{}).length>=6,r:200},
  {id:'rs3',n:'共鳴',d:'1ゲームで共鳴Lv.3に到達',c:()=>(S.stats.resMax||0)>=3,r:100},
  {id:'rs6',n:'大共鳴',d:'1ゲームで共鳴Lv.6に到達',c:()=>(S.stats.resMax||0)>=6,r:300},
  {id:'eq10',n:'鍛え上げた相棒',d:'装備をLv.MAXにする',c:()=>CARDS.some(c=>(S.cards[c.id]||0)>=EQ_MAX),r:200},
  {id:'fv6',n:'GIGA FEVER',d:'GIGA FEVERに到達',c:()=>(S.stats.fevMax||0)>=6,r:200},
];
