/* 英検の出題形式そのままの8ゲーム：会話文／リスニング3種／長文／英作文／もぎテスト */
(function(){
'use strict';
const A=EK.A,U=EK.util,W=U.W,H=U.H,HUD=U.HUD,D=EK.D;
/* ---- アイコン ---- */
A.add('i_rest',(g,h)=>{h.shadow(g,40,36);g.fillStyle=h.lg(g,0,24,0,34,['#fff','#cfcabd']);h.rr(g,-42,24,84,9,4);g.fill();g.beginPath();g.ellipse(0,24,36,34,0,Math.PI,0);g.closePath();g.fillStyle=h.rg(g,-12,-6,0,10,40,['#ffffff','#c8ced8','#7d8796']);g.fill();g.fillStyle='#8d97a6';h.ell(g,0,-13,6,5);g.fill();h.gloss(g,-14,2,8,14,.5,.7)});
A.add('i_curry',(g,h)=>{h.shadow(g,40,36);g.fillStyle='#8a1f16';h.rr(g,-46,-6,14,9,4);g.fill();h.rr(g,32,-6,14,9,4);g.fill();g.fillStyle=h.lg(g,-34,0,34,0,['#ff6a52','#d32f1e','#8f170d']);h.rr(g,-34,-10,68,46,12);g.fill();g.fillStyle=h.rg(g,-8,-12,0,-10,34,['#e0a04a','#a86418','#7a4208']);h.ell(g,0,-10,34,10);g.fill();g.fillStyle='#f2a01e';h.ell(g,-12,-11,5,3);g.fill();g.fillStyle='#f7e7b0';h.ell(g,8,-9,6,3);g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3;[-12,4,18].forEach((x,i)=>{g.beginPath();g.moveTo(x,-22);g.quadraticCurveTo(x+6,-30,x,-38-(i%2)*4);g.stroke()});h.gloss(g,-20,4,5,14,0,.4)});
A.add('i_bento',(g,h)=>{h.shadow(g,42,34);g.fillStyle=h.lg(g,0,-28,0,30,['#3a2a22','#150d0a']);h.rr(g,-42,-28,84,58,10);g.fill();g.fillStyle='#fff';h.rr(g,-36,-22,36,46,5);g.fill();g.fillStyle='#d92a1c';h.ell(g,-18,1,6,6);g.fill();g.fillStyle='#f6c628';h.rr(g,4,-22,32,20,4);g.fill();g.fillStyle='#4fa832';h.rr(g,4,2,14,22,4);g.fill();g.fillStyle='#c8553c';h.rr(g,22,2,14,22,4);g.fill();h.gloss(g,-24,-14,10,4,0,.5)});
A.add('i_board',(g,h)=>{h.shadow(g,40,38);g.fillStyle='#7a4a22';h.rr(g,-42,-36,84,70,6);g.fill();g.fillStyle=h.lg(g,0,-30,0,30,['#e0b077','#c99052']);h.rr(g,-36,-30,72,58,3);g.fill();g.save();g.rotate(-.06);g.fillStyle='#fff';h.rr(g,-26,-22,34,42,2);g.fill();g.fillStyle='#9aa3b5';[-14,-7,0,7].forEach(y=>g.fillRect(-21,y,24,2.5));g.restore();g.fillStyle='#ffe98a';h.rr(g,10,-6,22,22,2);g.fill();g.fillStyle='#d92a1c';h.ell(g,-8,-22,4,4);g.fill();g.fillStyle='#2f7bff';h.ell(g,21,-5,3.5,3.5);g.fill()});
A.add('i_ear',(g,h)=>{h.shadow(g,36,38);g.strokeStyle=h.lg(g,0,-36,0,0,['#5a6072','#1d2340']);g.lineWidth=8;g.lineCap='round';g.beginPath();g.arc(0,0,30,Math.PI*1.05,Math.PI*1.95);g.stroke();[-1,1].forEach(s=>{g.fillStyle=h.lg(g,s*20,0,s*38,0,['#ff7a66','#c2281a']);h.rr(g,s*30-10,-8,20,34,9);g.fill();h.gloss(g,s*30-3,2,3,9,0,.5)});g.fillStyle='#1d2340';h.ell(g,-2,14,6,5,-.4);g.fill();g.fillRect(2,-6,3,20);g.beginPath();g.moveTo(5,-6);g.quadraticCurveTo(14,-4,13,4);g.lineTo(5,0);g.fill()});
A.add('i_pen',(g,h)=>{h.shadow(g,38,38);g.fillStyle='#fff';h.rr(g,-34,-36,56,70,5);g.fill();g.fillStyle='#b9c2d6';[-24,-14,-4,6,16].forEach(y=>g.fillRect(-26,y,40,3));g.save();g.translate(16,6);g.rotate(.7);g.fillStyle=h.lg(g,-7,0,7,0,['#ffe06a','#f0a400']);g.fillRect(-7,-36,14,50);g.fillStyle='#f3d2a6';g.beginPath();g.moveTo(-7,14);g.lineTo(7,14);g.lineTo(0,30);g.fill();g.fillStyle='#22263a';g.beginPath();g.moveTo(-2.5,24);g.lineTo(2.5,24);g.lineTo(0,30);g.fill();g.fillStyle='#ff7a8a';g.fillRect(-7,-44,14,8);g.restore()});
const crown=n=>(g,h)=>{h.shadow(g,38,36);g.fillStyle=h.lg(g,0,-30,0,26,['#fff3a0','#ffc21a','#d88600']);g.beginPath();g.moveTo(-36,26);g.lineTo(-40,-18);g.lineTo(-20,2);g.lineTo(0,-32);g.lineTo(20,2);g.lineTo(40,-18);g.lineTo(36,26);g.closePath();g.fill();g.strokeStyle='#8a5a00';g.lineWidth=2.5;g.stroke();[[-40,-18,'#ff4d3d'],[0,-32,'#2f7bff'],[40,-18,'#19b36b']].forEach(p=>{g.fillStyle=p[2];h.ell(g,p[0],p[1],5,5);g.fill()});g.fillStyle='#1d2340';g.font='900 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,12);h.gloss(g,-18,6,6,12,.2,.5)};
A.add('i_boss4',crown('4'));A.add('i_boss3',crown('3'));

/* ---- 問題づくり ---- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
function draw1(name,lv){return EK.pickW(D[name][lv])}
const lvOf=api=>api.course===4?4:(Math.random()<.3?4:3);
const qConvR=(lv)=>{const c=draw1('conv',lv);return{big:'A:  '+c.a+'\nB:  (　　　　　)',prompt:'B の へんじは どれ？',opts:c.opts,ans:c.ans,ja:c.ja,en:c.en,key:c.key}};
const qConvL=(lv)=>{const c=draw1('conv',lv);return{audio:[{t:c.a,v:0}],script:'A:  '+c.a+'\nB:  '+c.ans,prompt:'へんじとして よいのは どれ？',opts:c.opts,ans:c.ans,ja:c.ja,en:c.en,key:c.key}};
const qDia=(lv)=>{const d=draw1('dia',lv);return{audio:d.lines.map((t,i)=>({t,v:i%2})).concat([{t:'Question. '+d.q,v:0}]),script:d.lines.map((t,i)=>(i%2?'B:  ':'A:  ')+t).join('\n'),prompt:d.q,opts:d.opts,ans:d.ans,ja:d.ja,en:d.en,key:d.key}};
const qTalk=(lv)=>{const d=draw1('talk',lv);return{audio:[{t:d.text,v:0},{t:'Question. '+d.q,v:1}],script:d.text,prompt:d.q,opts:d.opts,ans:d.ans,ja:d.ja,en:d.en,key:d.key}};
const qRead=(lv)=>{const r=draw1('read',lv);return r.qs.map(q=>({passage:r.text,prompt:q.q,opts:q.opts,ans:q.ans,ja:r.ja,en:q.en,key:q.key}))};
const qGram=(lv)=>{const q=pick(D.gram[lv]);return{big:q.text,prompt:'（　　）に 入るのは どれ？',opts:q.opts,ans:q.ans,ja:q.ja,en:q.en,key:q.key}};
let wbag=[];function qWrite(){if(!wbag.length)wbag=U.shuffle(D.write);const w=wbag.pop(),built=[];w.steps.forEach(s=>{if(!s.key)s.key='wr:'+s.ans});const NAME=['① じぶんの 考え','② 理由が 2つ あると 言う','③ 1つ目の 理由','④ 2つ目の 理由'],E=['① 1つ目の 質問の 答え','② 2つ目の 質問の 答え'];
  return w.steps.map((s,i)=>({passage:()=>'QUESTION\n'+w.q+'\n（'+w.ja+'）\n\nきみの 答え\n'+(built.join(' ')||'…'),prompt:(w.steps.length===2?E:NAME)[i]+'として 正しい 文は？',opts:s.opts,ans:s.ans,ja:'正しい文： '+s.ans,en:s.ans,key:s.key,done:()=>built.push(s.ans)}))}


function wl(g,text,maxW){const out=[];text.split('\n').forEach(par=>{const ws=par.split(' ');let line='';ws.forEach(w=>{while(g.measureText(w).width>maxW){if(line){out.push(line);line=''}let n=w.length;while(n>1&&g.measureText(w.slice(0,n)).width>maxW)n--;out.push(w.slice(0,n));w=w.slice(n)}const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function fitTxt(g,api,s,x,y,size,maxW,col){let z=size;g.font='bold '+z+'px '+U.FONT;while(z>10&&g.measureText(s).width>maxW){z--;g.font='bold '+z+'px '+U.FONT}api.txt(g,s,x,y,z,col,'center')}

function exam(def,build){
  EK.register(Object.assign({time:0,ownEnd:true,stars:[60,95,125],modes:['solo','2p'],twoP:'turn'},def,{start(api){
    const N=def.n||10,LIMIT=def.limit||30;let queue=[],q=null,idx=0,tq=0,state='ask',st=0,marks=[],combo=0,picked=-1,dead=false,bt=0,bp=0;const FOODS=['egg','meat','fish','shrimp','tomato','cheese'],bx=()=>180+Math.sin(bp)*150;let bf='egg';
    const btn=i=>[14,474+i*55,332,49];
    function next(){if(idx>=N){dead=true;api.finish(def.fin?def.fin(api,marks):{});return}
      if(!queue.length){const b=build(api,idx);queue=Array.isArray(b)?b.slice():[b]}
      q=queue.shift();q.sh=api.shuffle(q.opts);idx++;tq=LIMIT;state='ask';picked=-1;if(q.audio)api.sayAll(q.audio)}
    function answer(i){if(state!=='ask')return;picked=i;const ok=i>=0&&q.sh[i]===q.ans;marks.push(ok);
      try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
      if(ok){combo++;const pts=def.flat?def.flat:api.relax?12:10+Math.round(5*tq/LIMIT)+(combo>=3?2:0);api.right(q,180,392,pts);if(combo>=3)api.float(180,366,combo+' れんぞく！','#ffe14a',16)}
      else{combo=0;api.wrong(q,180,392)}
      if(q.done)q.done();if(ok&&!def.flat){state='bonus';bt=2.4;bp=Math.random()*6;bf=FOODS[Math.floor(Math.random()*FOODS.length)]}else{state='show';st=ok?1.2:3.6}}
    next();
    return{
      destroy(){dead=true},
      update(dt){if(dead)return;if(state==='ask'){if(!api.relax){tq-=dt;if(tq<=0)answer(-1)}}else if(state==='bonus'){bp+=dt*(api.relax?2.3:4.2+idx*.15);if(!api.relax)bt-=dt;if(bt<=0){state='show';st=.5}}else{st-=dt;if(st<=0)next()}},
      tap(x,y){if(dead)return;if(state==='bonus'){const d=Math.abs(bx()-180),b=d<14?8:d<34?5:d<64?2:0;if(b){api.add(b);api.float(180,340,(b===8?'ぴったり！ ':'キャッチ！ ')+'+'+b,'#ffe14a',20);api.sfx.pop()}else{api.float(180,340,'おしい！','#fff',18);api.sfx.tap()}state='show';st=.9;return}if(state==='show'){if(st<(marks[marks.length-1]?1.4:3))st=0;return}
        for(let i=0;i<3;i++){const b=btn(i);if(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3]){answer(i);return}}
        if(q.audio&&y<420)api.sayAll(q.audio)},
      draw(g){A.drawBg(g,'kitchen');
        if(!api.relax){g.fillStyle='#0e1526';g.fillRect(0,HUD,W,5);g.fillStyle=tq<8?'#ff5a4a':'#4ade80';g.fillRect(0,HUD,W*Math.max(0,tq/LIMIT),5)}
        for(let i=0;i<N;i++){const x=180+(i-(N-1)/2)*Math.min(22,330/N),m=marks[i];g.fillStyle=m===true?'#1f9d55':m===false?'#e5484d':i===idx-1?'#ffd24a':'#fff';A.ell(g,x,HUD+18,6.5,6.5);g.fill();g.strokeStyle='#22263a';g.lineWidth=1.5;g.stroke()}
        const y0=HUD+32,y1=408;g.fillStyle='rgba(0,0,0,.2)';A.rr(g,10,y0+3,340,y1-y0,14);g.fill();g.fillStyle='#fffdf6';A.rr(g,10,y0,340,y1-y0,14);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
        const listening=q.audio&&state==='ask';
        if(listening){const s=1+Math.sin(performance.now()/180)*.06;g.save();g.translate(180,(y0+y1)/2-24);g.scale(s,s);A.draw(g,'i_ear',0,0,120);g.restore();api.txt(g,api.soundOn?'♪ よく きいてね':'おとが OFF です',180,(y0+y1)/2+58,20,'#22263a','center');api.txt(g,'ここを タップで もういちど きく',180,(y0+y1)/2+86,13,'#5a6072','center');
          if(!api.soundOn)api.txt(g,'ホームで おとを ON に してね',180,(y0+y1)/2+108,13,'#b0391f','center')}
        else{const text=q.audio?q.script:typeof q.passage==='function'?q.passage():(q.passage||q.big),big=!q.passage&&!q.audio;let z=big?22:18,lines;
          for(;;z--){g.font='bold '+z+'px '+U.FONT;lines=wl(g,text,316);if(lines.length*z*1.38<=y1-y0-20||z<=11)break}
          const lh=z*1.38,ty=big?(y0+y1)/2-lines.length*lh/2+lh/2:y0+14+lh/2;lines.forEach((l,i)=>api.txt(g,l,big?180:22,ty+i*lh,z,'#22263a',big?'center':'left'))}
        if(state==='bonus'){g.fillStyle='rgba(255,253,246,.96)';A.rr(g,14,322,332,82,12);g.fill();g.strokeStyle='#d9361e';g.lineWidth=3;g.stroke();api.txt(g,'ボーナスチャンス！ フライパンの 上で タップ',180,336,13,'#b0391f','center');g.save();g.translate(180,388);A.panSide(g,.8);g.restore();const x=bx();A.draw(g,bf,x,366-Math.abs(Math.cos(bp))*14,40,bp)}
        g.fillStyle=state!=='ask'?(marks[marks.length-1]?'#157a43':'#b3261e'):'#1f2a44';A.rr(g,10,416,340,50,10);g.fill();
        if(state==='ask')api.wrap(g,q.prompt,180,441,324,17,q.prompt.length>38?13:15,'#fff','center');
        else{const t=(marks[marks.length-1]?'○　':'×　')+q.ja,z=t.length>46?11:t.length>26?12:14;g.font='bold '+z+'px '+U.FONT;const ls=wl(g,t,326).slice(0,3);ls.forEach((l,i)=>api.txt(g,l,180,441-(ls.length-1)*(z+3)/2+i*(z+3),z,'#fff','center'))}
        for(let i=0;i<3;i++){const b=btn(i),isAns=q.sh[i]===q.ans;let col='#fffdf6',ink='#22263a';
          if(state!=='ask'){if(isAns){col='#1f9d55';ink='#fff'}else if(i===picked){col='#e5484d';ink='#fff'}else col='#d9dbe3'}
          g.fillStyle='rgba(0,0,0,.22)';A.rr(g,b[0],b[1]+3,b[2],b[3],12);g.fill();g.fillStyle=col;A.rr(g,b[0],b[1],b[2],b[3],12);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
          fitTxt(g,api,(state!=='ask'&&isAns?'○ ':state!=='ask'&&i===picked?'× ':'')+q.sh[i],180,b[1]+b[3]/2+1,17,316,ink)}
      }};
  }}));
}
exam({id:'rest',no:11,art:'i_rest',skill:'会話文：へんじを えらぶ（リーディング 大問2）',how:'A さんの ことばを 読んで、B さんの へんじとして いちばん よいものを えらぼう。はやく 答えると ボーナス、れんぞく 正かいで さらに ボーナス！'},api=>qConvR(lvOf(api)));
exam({id:'curryL',no:12,art:'i_curry',skill:'リスニング 第1部：へんじを えらぶ',how:'えいごの ことばが 聞こえるよ（文字は 出ない）。へんじとして いちばん よいものを えらぼう。上の わくを タップすると もういちど 聞ける。本番は 2回 ながれるよ。'},api=>qConvL(lvOf(api)));
exam({id:'bentoL',no:13,art:'i_bento',limit:45,skill:'リスニング 第2部：会話の 内容',how:'ふたりの 会話と しつもんが 聞こえるよ。内容に 合う 答えを えらぼう。答えたあとに 会話の 文が 見られるので、聞きとれなかった ところを かくにんしよう。'},api=>qDia(lvOf(api)));
exam({id:'board',no:14,art:'i_board',limit:70,n:8,stars:[50,80,105],skill:'長文：けいじ・メール・説明文（大問4）',how:'けいじや メール、お話を 読んで しつもんに 答えよう。1つの 文に しつもんが 2つ あるよ。先に しつもんを 読んでから 本文を さがすのが コツ！'},api=>qRead(lvOf(api)));
exam({id:'talkL',no:15,art:'i_ear',limit:45,skill:'リスニング 第3部：文の 内容',how:'みじかい お話や アナウンスと しつもんが 聞こえるよ。内容に 合う 答えを えらぼう。数字・曜日・場所を よく 聞くのが コツ！'},api=>qTalk(lvOf(api)));
exam({id:'write',no:16,art:'i_pen',limit:40,n:8,stars:[50,80,105],skill:'3級 ライティング：英作文と Eメールの 型',how:'3級の 英作文は「考え → 理由が2つ あると言う → First, … → Second, …」の 型で 書くよ。正しい 文を じゅんに えらんで 答えを 組み立てよう。Eメールは 2つの 質問に 1文ずつ 答える。'},()=>qWrite());
function mock(lv,no,id){exam({id,no,art:'i_boss'+lv,n:20,limit:60,flat:5,stars:[50,70,85],skill:lv+'級 もぎテスト（20もん）',how:'本番と 同じ 形式の もんだいが 20もん 出るよ（語句・会話文・長文・リスニング）。7わり（14もん）正かいが 合かくの めやす。'+lv+'級の もんだいだけが 出る。',
  fin(api,marks){const c=marks.filter(Boolean).length,res={score:c*5,win:c>=14,sub:c>=14?'めやすの 7わりを こえたよ！':'めやすの 7わり（14もん）まで あと '+(14-c)+'もん'};if(api.mode!=='2p')res.title='20もん中 '+c+'もん 正かい';return res}},
  (api,i)=>i<5?qGram(lv):i<8?qConvR(lv):i<12?qRead(lv):i<15?qConvL(lv):i<18?qDia(lv):qTalk(lv))}
mock(4,17,'mock4');mock(3,18,'mock3');
})();
