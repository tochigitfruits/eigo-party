/* 共通の土台：保存・出題・音・かたむき・画面切りかえ・ゲームループ */
(function(){
'use strict';
const EK=window.EK,D=EK.D,A=EK.A;
const W=360,H=640,HUD=46;
const FONT='"Hiragino Maru Gothic ProN","Hiragino Sans","Noto Sans JP","Yu Gothic UI",sans-serif';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
EK.util={clamp,rand,shuffle,FONT,W,H,HUD};

/* ---- 保存 ---- */
const SKEY='eigo-party-v1';
const save={stars:{},best:{},miss:{},m:{},coins:0,course:4,sound:true,tilt:false,cpu:1};
try{Object.assign(save,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(save))}catch(e){}}
const totalStars=()=>Object.values(save.stars).reduce((a,b)=>a+b,0);
const need=no=>no<=10?0:no<=18?no-10:8+(no-18)*2;

/* ---- 音 ---- */
let ac=null;
function tone(f,d,type,v,when){if(!save.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const t=ac.currentTime+(when||0),o=ac.createOscillator(),q=ac.createGain();o.type=type||'sine';o.frequency.value=f;q.gain.setValueAtTime(v||.14,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={ok(){tone(660,.1);tone(990,.16,'sine',.14,.08)},ng(){tone(170,.28,'sawtooth',.09)},tap(){tone(440,.05,'triangle',.1)},pop(){tone(880,.06,'square',.05)},go(){tone(880,.3,'triangle',.14)},tick(){tone(520,.08,'triangle',.1)},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.12))},lose(){[392,330,262].forEach((f,i)=>tone(f,.26,'triangle',.11,i*.16))}};
function say(t){if(!save.sound||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}

function sayAll(list){if(!save.sound||!window.speechSynthesis)return;try{speechSynthesis.cancel();list.forEach(o=>{const u=new SpeechSynthesisUtterance(o.t);u.lang='en-US';u.rate=.82;u.pitch=o.v?.65:1.2;speechSynthesis.speak(u)})}catch(e){}}
/* ---- かたむき（ジャイロ） ---- */
const tilt={x:0,y:0,on:false,b0:null,bound:false};
function onOri(e){if(e.gamma==null||e.beta==null)return;tilt.on=true;if(tilt.b0==null)tilt.b0=e.beta;tilt.x=clamp(e.gamma/24,-1,1);tilt.y=clamp((e.beta-tilt.b0)/24,-1,1)}
async function enableTilt(){try{if(typeof DeviceOrientationEvent==='undefined')return false;if(typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')return false}if(!tilt.bound){window.addEventListener('deviceorientation',onOri);tilt.bound=true}return true}catch(e){return false}}

/* ---- 出題 ---- */
const recent=[];
function gentle(arr){const seen=[],un=[];let learning=0;for(const it of arr){const m=save.m[it.key];if(m===undefined)un.push(it);else{seen.push(it);if(m<2)learning++}}let k=learning>=8?0:Math.min(3,8-learning);if(seen.length+k<4)k=4-seen.length;return seen.concat(un.slice(0,k))}
function weighted(arr){arr=gentle(arr);let tot=0;const ws=arr.map(it=>{const lv=save.m[it.key],w=(lv===undefined?3:[2.6,1.6,.7,.2][lv])+1.5*Math.min(save.miss[it.key]||0,3);tot+=w;return w});for(let n=0;n<6;n++){let r=Math.random()*tot,pick=arr[arr.length-1];for(let i=0;i<arr.length;i++){r-=ws[i];if(r<=0){pick=arr[i];break}}if(recent.indexOf(pick.key)<0||n===5){recent.push(pick.key);if(recent.length>8)recent.shift();return pick}}}
const frac=l=>{const a=D.words[l];return a.filter(w=>(save.m[w.key]||0)>=2).length/a.length};
function lv(){const r=Math.random();if(save.course===4){return r<clamp(.12+frac(5)*1.3,.12,.78)?4:5}const p=clamp(.15+frac(4)*1.3,.15,.75);return r<p?3:r<p+.06?5:4}
EK.pickW=weighted;
const Q={
  word(){const w=weighted(D.words[lv()]);if(cur&&!cur.ending&&w.lv===save.course&&save.m[w.key]===undefined){save.m[w.key]=0;cur.intro={item:w,t:0}}return w},
  choices(item,n){const pool=shuffle(D.words[item.lv].filter(w=>w.ja!==item.ja)).slice(0,n-1);pool.push(item);return shuffle(pool)},
  grammar(){const q=weighted(D.gram[lv()]);return Object.assign({},q,{opts:shuffle(q.opts)})},
  order(){return weighted(D.order[lv()])},
  food(keys){const list=keys?keys.map(k=>D.food[k]):D.foods;return list[rand(list.length)]}
};

/* ---- 画面 ---- */
function show(id){['hub','pre','play','result'].forEach(s=>{$(s).hidden=s!==id});window.scrollTo(0,0)}
let newly=[];
function renderHub(){
  const ts=totalStars();$('stars').textContent=ts;
  $('c4').textContent='4級コース（ゆっくり）';$('c4').setAttribute('aria-pressed',save.course===4);$('c3').setAttribute('aria-pressed',save.course===3);
  $('snd').textContent=save.sound?'おと ON':'おと OFF';
  const nx=D.roadmap.find(r=>need(r.no)>ts);
  $('next').textContent=nx?'つぎの ゲームまで あと ★'+(need(nx.no)-ts)+'こ':'ぜんぶの ゲームが ひらいたよ！';
  const mt=meter(),T=mt.reduce((a,x)=>a+x.tot,0),K=mt.reduce((a,x)=>a+x.ok,0),pc=Math.round(K/T*100);
  $('meter').innerHTML='<div class="mhead"><b>合かくメーター</b><span>'+save.course+'級コース</span><strong>'+pc+'%</strong></div><div class="mbar big"><i style="width:'+pc+'%"></i></div>'+
    '<div class="mrows">'+mt.map(x=>'<div class="mrow"><span>'+x.n+'</span><div class="mbar"><i style="width:'+Math.round(x.ok/x.tot*100)+'%"></i></div><em>'+x.ok+'/'+x.tot+'</em></div>').join('')+'</div>'+
    '<p class="mnote">2回 つづけて 正かいした もんだいが「おぼえた」に なるよ。100%が ゴール！　コイン '+save.coins+' まい（'+rankName()+'）</p>';
  const grid=$('grid');grid.innerHTML='';
  const ZONES=[['スタートひろば','z1'],['キッチンどおり','z2'],['グルメアイランド','z3'],['バトルサーキット','z4'],['ぼうけんマウンテン','z5'],['えいけんキャッスル','z6']];
  ZONES.forEach((z,zi)=>{
    const sec=document.createElement('section');sec.className='zone '+z[1];
    sec.innerHTML='<h2><span>'+(zi+1)+'</span>'+z[0]+'</h2>';
    const rs=D.roadmap.slice(zi*10,zi*10+10);
    for(let k=0;k<rs.length;k+=3){const row=document.createElement('div');row.className='rowm'+((k/3)%2?' rev':'');
      rs.slice(k,k+3).forEach(r=>{
        const def=EK.games[r.no],open=ts>=need(r.no),b=document.createElement('button');b.type='button';
        b.className='sp cat-'+r.cat+' '+(def&&open?'open':open?'soon':'lock')+(newly.indexOf(r.no)>=0?' new':'');
        b.style.setProperty('--d',(r.no%5)*-.4+'s');
        let stt;
        if(def&&open){const n=save.stars[def.id]||0;stt='<span class="on">'+'★'.repeat(n)+'</span><span class="off">'+'★'.repeat(3-n)+'</span>'}
        else if(!open)stt='★'+need(r.no)+'こで オープン';
        else stt='じゅんび中';
        b.innerHTML='<span class="disc"><span class="no">'+r.no+'</span>'+(def?'<canvas width="192" height="192" aria-hidden="true"></canvas>':'<span class="q" aria-hidden="true">'+(open?'…':LOCK)+'</span>')+'</span><span class="ti">'+esc(r.title)+'</span><span class="stt">'+stt+'</span>';
        if(def){const g=b.querySelector('canvas').getContext('2d');g.scale(1.92,1.92);g.globalAlpha=open?1:.5;A.draw(g,def.art,50,50,100)}
        if(def&&open)b.addEventListener('click',()=>{sfx.tap();showPre(def)});else b.disabled=true;
        row.appendChild(b)});
      sec.appendChild(row)}
    grid.appendChild(sec)});
  newly=[];
}
function meter(){const c=save.course,lvs=c===4?[5,4]:[5,4,3],ex=c===4?[4]:[4,3],F=(a,f)=>a.reduce((o,l)=>o.concat(f(l)),[]);
  const cats=[['たんご・じゅくご',F(lvs,l=>D.words[l])],['ぶんぽう・語順',F(lvs,l=>D.gram[l].concat(D.order[l]))],['かいわ',F(ex,l=>D.conv[l])],['リスニング',F(ex,l=>D.dia[l].concat(D.talk[l]))],['長文',F(ex,l=>F(D.read[l],r=>r.qs))]];
  if(c===3)cats.push(['さくぶん',F(D.write,w=>w.steps)]);
  return cats.map(x=>({n:x[0],tot:x[1].length,ok:x[1].filter(i=>(save.m[i.key]||0)>=2).length}))}
const RANKS=[[0,'みならいコック'],[150,'ルーキーシェフ'],[400,'うでききシェフ'],[800,'スターシェフ'],[1500,'マスターシェフ'],[3000,'でんせつの シェフ']];
const rankName=()=>RANKS.filter(r=>save.coins>=r[0]).pop()[1];
/* ---- パーティーモード：アクション3つ＋試験形式1つを まぜて れんぞくで あそぶ ---- */
let party=null;
function startParty(){const ts=totalStars(),ok=n=>EK.games[n]&&ts>=need(n);
  const act=shuffle([1,2,3,4,5,6,7,9,10].filter(ok)).slice(0,3),ex=shuffle([11,12,13,14,15,16].filter(ok))[0];
  const list=ex?[act[0],ex,act[1],act[2]]:act.concat(shuffle([1,2,3,4,5,6,7,9,10].filter(n=>ok(n)&&act.indexOf(n)<0)).slice(0,1));
  party={list:list.map(n=>EK.games[n]),i:0,coins:0,log:[]};showPre(party.list[0])}
function partyEnd(){const p=party;party=null;const before=rankName();save.coins+=p.coins;persist();const after=rankName();sfx.win();
  $('result').innerHTML='<div class="panel"><h2>パーティー けっか！</h2><div class="card"><ul class="plog">'+p.log.map(l=>'<li><span>'+esc(l.t)+'</span><b>'+'★'.repeat(l.s)+'<i>'+'★'.repeat(3-l.s)+'</i></b><em>+'+l.c+'</em></li>').join('')+'</ul></div>'+
    '<p class="coinbig">コイン +'+p.coins+'</p>'+(after!==before?'<div class="card"><p class="lead">ランクアップ！ 「'+after+'」</p></div>':'<p class="note" style="text-align:center">いまの ランク：'+after+'（コイン '+save.coins+' まい）</p>')+
    '<button type="button" class="btn" id="pagain">もういちど パーティー</button><button type="button" class="btn plain" id="home">ホームへ</button></div>';
  $('pagain').addEventListener('click',startParty);$('home').addEventListener('click',()=>{show('hub');renderHub()});show('result')}
const LOCK='<svg viewBox="0 0 24 24" width="30" height="30"><rect x="4" y="10" width="16" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';
function decorate(){
  const lg=$('logo'),cols=['#ff4d3d','#ffb300','#19b36b','#2f7bff','#a14dff','#ff3d8b'];
  lg.innerHTML=['えいご','クッキング','パーティー!'].map((w,k)=>'<span class="ln ln'+k+'">'+[...w].map((ch,i)=>'<i style="color:'+cols[(i+k*2)%6]+';--r:'+((i%2?4:-5))+'deg;--d:'+(-(i+k)*.18)+'s">'+ch+'</i>').join('')+'</span>').join('');
  const dc=$('deco');dc.innerHTML='';['i_burger','i_kart','i_pizza','i_chess','i_ink','i_mole'].forEach((n,i)=>{const c=document.createElement('canvas');c.width=c.height=160;c.style.setProperty('--d',-i*.35+'s');const g=c.getContext('2d');g.scale(1.6,1.6);A.draw(g,n,50,50,100);dc.appendChild(c)});
  document.querySelector('.bunting').innerHTML=Array.from({length:11},(_,i)=>'<b style="background:'+cols[i%6]+'"></b>').join('');
}
const MODE={solo:'ひとりで スコアアタック',cpu:'コンピューターと たいせん','2p':'ふたりで たいせん'};
function showPre(def){
  const el=$('pre');const pm=party?(def.modes.indexOf('cpu')>=0?'cpu':'solo'):null;
  el.innerHTML='<div class="panel">'+(party?'<p style="text-align:center;margin:0"><span class="tag">パーティー '+(party.i+1)+' / '+party.list.length+' ゲーム目</span></p>':'')+'<h2>'+esc(def.title)+'</h2><div class="hero"><canvas width="360" height="360" aria-hidden="true"></canvas></div>'+
   '<p style="text-align:center;margin:0"><span class="tag">'+esc(def.skill)+'</span></p>'+(save.course===4?'<p class="note" style="text-align:center">4級コース：じかんせいげん なし。ゆっくり 考えて だいじょうぶ！</p>':'')+
   '<div class="card"><p style="margin:0">'+esc(def.how)+'</p></div>'+
   (def.tilt?'<div class="card row"><span class="l">そうさ</span><div class="seg"><button type="button" id="t0">タッチ</button><button type="button" id="t1">かたむけ</button></div><p class="note" id="tnote"></p></div>':'')+
   (def.modes.indexOf('cpu')>=0?'<div class="card row"><span class="l">あいての つよさ</span><div class="seg" id="cpus"><button type="button">よわい</button><button type="button">ふつう</button><button type="button">つよい</button></div></div>':'')+
   (party?'<button type="button" class="btn" data-m="'+pm+'">スタート！</button>':def.modes.map((m,i)=>'<button type="button" class="btn'+(i?' alt':'')+'" data-m="'+m+'">'+MODE[m]+'</button>').join(''))+
   '<button type="button" class="btn plain" id="back">'+(party?'パーティーを やめる':'もどる')+'</button></div>';
  const g=el.querySelector('canvas').getContext('2d');g.scale(3.6,3.6);A.draw(g,def.art,50,50,100);
  const cp=el.querySelector('#cpus');
  if(cp){const bs=[...cp.children],upd=()=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===save.cpu));bs.forEach((b,i)=>b.addEventListener('click',()=>{save.cpu=i;persist();upd();sfx.tap()}));upd()}
  if(def.tilt){const t0=$('t0'),t1=$('t1'),note=$('tnote'),upd=()=>{t0.setAttribute('aria-pressed',!save.tilt);t1.setAttribute('aria-pressed',!!save.tilt)};
    t0.addEventListener('click',()=>{save.tilt=false;persist();upd();note.textContent=''});
    t1.addEventListener('click',async()=>{const ok=await enableTilt();save.tilt=ok;persist();upd();note.textContent=ok?'スマホを かたむけて うごかすよ。':'この たんまつでは かたむけが つかえません。タッチで あそんでね。'});upd()}
  el.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;if(def.tilt&&save.tilt)await enableTilt();say(' ');startGame(def,b.dataset.m)}));
  $('back').addEventListener('click',()=>{party=null;show('hub');renderHub()});
  show('pre');
}

/* ---- ゲーム実行 ---- */
const cv=$('cv'),g=cv.getContext('2d');let sc=1,cur=null,last=0,shakeT=0;
function fit(){const vw=window.innerWidth,vh=window.innerHeight,cw=Math.min(vw,vh*W/H),dpr=Math.min(window.devicePixelRatio||1,3);cv.style.width=cw+'px';cv.style.height=cw*H/W+'px';cv.width=Math.round(cw*dpr);cv.height=Math.round(cw*H/W*dpr);sc=cv.width/W}
window.addEventListener('resize',fit);
function txt(q,s,x,y,size,col,align,bold){q.font=(bold===false?'':'bold ')+size+'px '+FONT;q.fillStyle=col||'#22263a';q.textAlign=align||'left';q.textBaseline='middle';q.fillText(s,x,y)}
function wrap(q,s,x,y,maxW,lh,size,col,align,bold){q.font=(bold===false?'':'bold ')+size+'px '+FONT;const sp=s.indexOf(' ')>=0,parts=sp?s.split(' '):[...s],lines=[];let line='';parts.forEach(p=>{const t=line?(sp?line+' '+p:line+p):p;if(q.measureText(t).width>maxW&&line){lines.push(line);line=p}else line=t});lines.push(line);const y0=y-(lines.length-1)*lh/2;lines.forEach((l,i)=>txt(q,l,x,y0+i*lh,size,col,align,bold));return lines.length}
const api={W,H,HUD,A,Q,D,sfx,say,sayAll,txt,wrap,rand,clamp,shuffle,
  get mode(){return cur.mode},get time(){return cur.time},get el(){return cur.el},get score(){return cur.score},get cpu(){return save.cpu},get course(){return save.course},get soundOn(){return save.sound},get relax(){return cur.relax},
  add(n){cur.score=Math.max(0,cur.score+n)},
  float(x,y,t,c,size){x=clamp(x,Math.min(180,String(t).length*(size||18)*.5+6),Math.max(180,W-String(t).length*(size||18)*.5-6));cur.floats.push({x,y,t,c:c||'#fff',size:size||18,life:1.1})},
  right(item,x,y,pts){sfx.ok();if(pts){api.add(pts);api.float(x,y,'+'+pts,'#ffe14a',22)}cur.okN++;if(item&&item.key){const m=save.m[item.key];save.m[item.key]=(m===undefined&&item.lv>save.course)?2:Math.min(3,(m||0)+1)}roundDone();if(item&&item.key&&save.miss[item.key]){save.miss[item.key]--;if(save.miss[item.key]<=0)delete save.miss[item.key]}},
  wrong(item,x,y){sfx.ng();shakeT=.3;cur.ngN++;if(x!=null)api.float(x,y,'×','#ff5a4a',30);if(item){cur.missed.set(item.key||item.en,item);if(item.key){save.miss[item.key]=(save.miss[item.key]||0)+1;save.m[item.key]=0}}if(cur.def.roundOn!=='right')roundDone()},
  shake(){shakeT=.3},
  tilt(){return save.tilt&&tilt.on?tilt:null},
  finish(res){endRun(res||{})}
};
function roundDone(){const c=cur;if(!c.rounds||c.ending)return;c.done++;if(c.done>=c.rounds){c.ending=true;setTimeout(()=>{if(cur===c&&!c.over)endRun((c.game.end&&c.game.end())||{})},1500)}}
function startGame(def,mode){fit();show('play');playRun(def,mode,0,[])}
function playRun(def,mode,pi,scores){
  tilt.b0=null;
  const relax=save.course===4;
  cur={def,mode,pi,scores,relax,rounds:relax&&!def.ownEnd&&def.time?(def.rounds||10):0,done:0,ending:false,intro:null,score:0,time:relax?0:(def.time||0),el:0,missed:new Map(),floats:[],okN:0,ngN:0,over:false,stop:false,pre:1.6,rival:0,rivalT:0};
  if(mode==='cpu'&&!def.ownRival)cur.rivalT=(relax?cur.rounds*(def.rp||13)*[.45,.65,.85][save.cpu]:def.stars[1]*[.55,.85,1.15][save.cpu])*(.9+Math.random()*.2);
  cur.game=def.start(api);last=0;requestAnimationFrame(frame);
}
function frame(ts){
  const c=cur;if(!c||c.stop)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
  if(c.pre>0){const b=Math.ceil(c.pre/.53);c.pre-=dt;if(Math.ceil(c.pre/.53)!==b)c.pre>0?sfx.tick():sfx.go()}
  else if(c.intro){c.intro.t+=dt}
  else if(!c.over){c.el+=dt;c.game.update(dt);
    if(c.relax&&c.rivalT)c.rival=Math.floor(c.rivalT*Math.min(1,c.done/c.rounds)/5)*5;
    if(!c.over&&c.def.time&&!c.relax){c.time-=dt;if(c.rivalT)c.rival=Math.floor(c.rivalT*Math.min(1,c.el/c.def.time)/5)*5;if(c.time<=0){c.time=0;endRun((c.game.end&&c.game.end())||{})}}}
  if(c.stop)return;
  g.setTransform(sc,0,0,sc,0,0);g.clearRect(0,0,W,H);g.save();
  if(shakeT>0){shakeT-=dt;g.translate((Math.random()-.5)*8,(Math.random()-.5)*8)}
  c.game.draw(g);g.restore();
  c.floats=c.floats.filter(f=>(f.life-=dt)>0);c.floats.forEach(f=>{g.globalAlpha=Math.min(1,f.life*2);g.lineWidth=4;g.strokeStyle='rgba(20,24,40,.85)';g.font='bold '+f.size+'px '+FONT;g.textAlign='center';g.textBaseline='middle';const y=f.y-(1.1-f.life)*34;g.strokeText(f.t,f.x,y);g.fillStyle=f.c;g.fillText(f.t,f.x,y);g.globalAlpha=1});
  if(c.def.hud!==false)drawHUD();
  if(c.intro&&c.pre<=0&&!c.over){const it=c.intro.item;g.fillStyle='rgba(16,19,28,.72)';g.fillRect(0,0,W,H);g.fillStyle='#fffdf6';A.rr(g,24,190,312,250,24);g.fill();g.strokeStyle='#ffb300';g.lineWidth=6;g.stroke();g.fillStyle='#ff4d3d';A.rr(g,84,172,192,38,19);g.fill();txt(g,'あたらしい ことば',180,192,17,'#fff','center');
    let z=40;g.font='bold '+z+'px '+FONT;while(z>18&&g.measureText(it.en).width>280){z-=2;g.font='bold '+z+'px '+FONT}txt(g,it.en,180,268,z,'#1d2340','center');wrap(g,it.ja,180,336,280,26,22,'#0f8a55','center');txt(g,'こえに 出して 言ってみよう',180,392,13,'#5a6072','center');if(c.intro.t>.35)txt(g,'タップで すすむ',180,418,15,'#d9361e','center')}
  if(c.pre>0){g.fillStyle='rgba(16,19,28,.55)';g.fillRect(0,0,W,H);const n=Math.ceil(c.pre/.53);txt(g,n>0?String(n):'GO!',W/2,H/2-10,96,'#fff','center');if(c.mode==='2p'&&c.def.twoP==='turn')txt(g,(c.pi+1)+'P の ばん',W/2,H/2+70,26,'#ffe14a','center')}
  else if(c.over){g.fillStyle='rgba(16,19,28,.45)';g.fillRect(0,0,W,H);txt(g,c.def.time?'TIME UP!':'FINISH!',W/2,H/2,46,'#fff','center')}
  requestAnimationFrame(frame);
}
function drawHUD(){
  const c=cur;g.fillStyle='#1f2a44';g.fillRect(0,0,W,HUD);
  txt(g,'SCORE',10,13,10,'#a9b8d8');txt(g,String(c.score),10,31,21,'#fff');
  if(c.rounds){txt(g,'あと '+Math.max(0,c.rounds-c.done)+' もん',162,24,17,'#7dffb0','center')}
  else if(c.def.time&&!c.relax){const x=96,w=132;g.fillStyle='#0e1526';A.rr(g,x,16,w,14,7);g.fill();const p=clamp(c.time/c.def.time,0,1);if(p>0){g.fillStyle=c.time<10?'#ff5a4a':'#4ade80';A.rr(g,x,16,Math.max(14,w*p),14,7);g.fill()}txt(g,Math.ceil(c.time)+'',x+w/2,23.5,11,'#fff','center')}
  if(c.rivalT){txt(g,'CPU',240,13,10,'#a9b8d8');txt(g,String(c.rival),240,31,21,'#ffd24a')}
  else if(c.mode==='2p'&&c.def.twoP==='turn'){txt(g,(c.pi+1)+'P',240,24,22,'#ffd24a')}
}
function endRun(res){
  const c=cur;if(!c||c.over)return;c.over=true;c.res=res;if(res.score!=null)c.score=res.score;
  try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
  setTimeout(()=>{if(cur!==c)return;c.stop=true;c.game.destroy&&c.game.destroy();
    if(c.mode==='2p'&&c.def.twoP==='turn'&&c.pi===0)interstitial(c);else showResult(c)},1100);
}
function interstitial(c){
  const el=$('result');el.innerHTML='<div class="panel"><h2>1P おつかれさま！</h2><p class="score">1P の スコア：'+c.score+'</p><div class="card"><p class="lead">つぎは 2P の ばんだよ</p><p class="note" style="text-align:center">スマホを わたしてね</p></div><button type="button" class="btn" id="go2">2P スタート</button></div>';
  show('result');$('go2').addEventListener('click',()=>{show('play');playRun(c.def,c.mode,1,[c.score])});
}
function showResult(c){
  const def=c.def,res=c.res||{},before=D.roadmap.filter(r=>need(r.no)<=totalStars()).map(r=>r.no);
  let title,sub='',best=c.score,win=null;
  if(c.mode==='2p'){const s=res.scores||[c.scores[0],c.score];best=Math.max(s[0],s[1]);title=res.title||(s[0]===s[1]?'ひきわけ！':(s[0]>s[1]?'1P':'2P')+' の かち！');sub='1P '+s[0]+'　－　2P '+s[1];win=true}
  else if(c.mode==='cpu'||def.ownRival){win=res.win!=null?res.win:c.score>=c.rival;title=res.title||(win?'やったね！ かち！':'ざんねん… まけ');sub=res.sub||(c.rivalT?'きみ '+c.score+'　－　CPU '+c.rival:'スコア '+c.score)}
  else{title=res.title||'おつかれさま！';sub=res.sub||'スコア '+c.score}
  const tot=c.okN+c.ngN,acc=tot?c.okN/tot:0,accStars=c.relax&&def.id!=='chess';
  const stars=accStars?(tot>=3?(acc>=.9?3:acc>=.7?2:acc>=.5?1:0):0):def.stars.filter(t=>best>=t).length,isBest=best>(save.best[def.id]||0);
  save.stars[def.id]=Math.max(save.stars[def.id]||0,stars);save.best[def.id]=Math.max(save.best[def.id]||0,best);persist();
  const after=D.roadmap.filter(r=>need(r.no)<=totalStars()).map(r=>r.no);newly=after.filter(n=>before.indexOf(n)<0);
  const fresh=newly.filter(n=>EK.games[n]).map(n=>EK.games[n].title);
  (win===false?sfx.lose:sfx.win)();
  const missed=[...c.missed.values()];
  const el=$('result');
  el.innerHTML='<div class="panel"><h2>'+esc(title)+'</h2><div class="bigstars" aria-label="星'+stars+'こ">'+'★'.repeat(stars)+'<span class="off">'+'★'.repeat(3-stars)+'</span></div><p class="score">'+esc(sub)+(isBest&&c.mode!=='2p'?'　<span class="tag">じこベスト！</span>':'')+'</p>'+
    '<p class="note" style="text-align:center">せいかい '+c.okN+'　まちがい '+c.ngN+'　／　★の めやす：'+(accStars?'正かい 5わり・7わり・9わり':def.stars.join('・')+'てん')+'</p>'+
    (fresh.length?'<div class="card"><p class="lead">あたらしい ゲーム：'+esc(fresh.join('、'))+'</p></div>':'')+
    (missed.length?'<div class="card"><p style="margin:0 0 8px;font-weight:700">もういちど おぼえよう</p><ul class="miss">'+missed.map((m,i)=>'<li><span><span class="en">'+esc(m.en)+'</span><br><span class="ja">'+esc(m.ja)+'</span></span><button type="button" data-i="'+i+'">きく</button></li>').join('')+'</ul></div>':'<div class="card"><p class="lead">まちがい なし！ すごい！</p></div>')+
    (party?'<p class="coinbig">コイン +'+(stars*10+(win?10:0)+5)+'</p><button type="button" class="btn" id="pnext">'+(party.i+1<party.list.length?'つぎの ゲームへ':'けっか はっぴょう')+'</button>':'<button type="button" class="btn" id="again">もういちど</button><button type="button" class="btn plain" id="home">ホームへ</button>')+'</div>';
  el.querySelectorAll('.miss button').forEach(b=>b.addEventListener('click',()=>say(missed[+b.dataset.i].en)));
  if(party){const cn=stars*10+(win?10:0)+5;party.coins+=cn;party.log.push({t:def.title,s:stars,c:cn});$('pnext').addEventListener('click',()=>{party.i++;if(party.i<party.list.length)showPre(party.list[party.i]);else partyEnd()})}
  else{$('again').addEventListener('click',()=>showPre(def));$('home').addEventListener('click',()=>{show('hub');renderHub()})}
  cur=null;show('result');
}
/* ---- 入力 ---- */
function pos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]}
const live=()=>cur&&!cur.over&&cur.pre<=0&&!cur.ending&&!cur.intro;
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(ac&&ac.state==='suspended')ac.resume();if(cur&&cur.intro&&cur.pre<=0){if(cur.intro.t>.35){const it=cur.intro.item;cur.intro=null;say(it.en)}return}if(!live())return;const p=pos(e);cur.game.tap&&cur.game.tap(p[0],p[1],e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!live()||(e.pointerType==='mouse'&&!e.buttons))return;const p=pos(e);cur.game.drag&&cur.game.drag(p[0],p[1],e.pointerId)});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>{if(!live())return;const p=pos(e);cur.game.up&&cur.game.up(p[0],p[1],e.pointerId)}));
cv.addEventListener('contextmenu',e=>e.preventDefault());

EK.register=function(def){const r=D.roadmap[def.no-1];def.title=r.title;EK.games[def.no]=def};
EK.boot=function(){
  $('c4').addEventListener('click',()=>{save.course=4;persist();renderHub()});
  $('c3').addEventListener('click',()=>{save.course=3;persist();renderHub()});
  $('partyBtn').addEventListener('click',()=>{sfx.tap();startParty()});
  $('snd').addEventListener('click',()=>{save.sound=!save.sound;persist();renderHub();sfx.tap()});
  $('quit').addEventListener('click',()=>{if(!cur)return;if(!confirm('ゲームを やめますか？'))return;const c=cur;c.stop=true;c.game.destroy&&c.game.destroy();cur=null;party=null;persist();try{speechSynthesis.cancel()}catch(e){}show('hub');renderHub()});
  decorate();renderHub();show('hub');
};
EK._debug={finish:()=>endRun({}),save,start:(no,mode)=>startGame(EK.games[no],mode||'solo'),cur:()=>cur};
})();
