/* えいごカート／インクぬりバトル／はやおしバトル／もぐらリスニング */
(function(){
'use strict';
const A=EK.A,U=EK.util,W=U.W,H=U.H,HUD=U.HUD,clamp=U.clamp;
function fitTxt(g,api,s,x,y,size,maxW,col){let z=size;g.font='bold '+z+'px '+U.FONT;while(z>11&&g.measureText(s).width>maxW){z--;g.font='bold '+z+'px '+U.FONT}api.txt(g,s,x,y,z,col,'center')}

/* 6 えいごカート */
EK.register({id:'kart',no:6,art:'i_kart',time:0,ownEnd:true,stars:[70,130,190],modes:['cpu','2p'],twoP:'turn',tilt:true,ownRival:true,
skill:'ぶんぽう：（　）に 入る ことば',
how:'えいごの 文の（　）に 入る ことばの ゲートを くぐろう。正かいで ダッシュ、まちがえると スピン！ コーンを よけて、星を とって、ライバルより 先に ゴール。スマホを かたむけるか、ゆびで なぞって ハンドルそうさ。',
start(api){
  const GOAL=12000,LX=[80,180,280],PY=500,COL=['#2468d8','#2e9c3a','#b87400'];
  let x=180,tx=180,dist=0,spd=0,boostT=0,slowT=0,spin=0,q=null,gateD=800,correct=0,t=0,objs=[],done=false,chosen=false,hold=false;const RX=api.relax;
  const cpus=[0,1,2].map(i=>({d:0,base:[176,194,212][api.cpu]+i*13,x:LX[i],ph:Math.random()*6,art:['kartB','kartG','kartY'][i]}));
  function newQ(){q=api.Q.grammar();objs.push({d:gateD+330+Math.random()*200,x:LX[api.rand(3)],k:'cone'},{d:gateD+640+Math.random()*160,x:LX[api.rand(3)],k:'star'})}
  newQ();
  const rank=()=>1+cpus.filter(c=>c.d>dist).length;
  function fin(){if(done)return;done=true;const r=rank();api.add([100,60,30,10][r-1]);const res={win:r===1,sub:r+'い でゴール／せいかい '+correct+'もん／スコア '+api.score};if(api.mode!=='2p')res.title=r===1?'1い！ やったね！':r+'い で ゴール';api.finish(res)}
  return{
    update(dt){t+=dt;const tl=api.tilt();if(tl)x+=tl.x*380*dt;else x+=(tx-x)*Math.min(1,dt*10);x=clamp(x,56,304);
      hold=RX&&q&&!chosen&&gateD-dist<190;if(hold)return;
      boostT-=dt;slowT-=dt;spin=Math.max(0,spin-dt*2);
      const v=RX?(slowT>0?110:boostT>0?270:185):(slowT>0?105:boostT>0?315:215);spd+=(v-spd)*Math.min(1,dt*4);dist+=spd*dt;
      cpus.forEach(c=>c.d+=(c.base+18*Math.sin(t*.5+c.ph))*dt);
      if(q&&dist>=gateD){const lane=x<130?0:x<230?1:2;
        if(q.opts[lane]===q.ans){api.right(q,x,PY-50,10);boostT=2.6;correct++}else{api.wrong(q,x,PY-50);slowT=1.6;spin=1}
        api.float(180,PY-110,q.en,'#fff',q.en.length>30?12:14);
        chosen=false;gateD+=1000;if(gateD<GOAL-300)newQ();else q=null}
      objs=objs.filter(o=>{if(Math.abs(o.d-dist)<24&&Math.abs(o.x-x)<32){if(o.k==='cone'){slowT=1;spin=1;api.sfx.ng();api.shake()}else{boostT=Math.max(boostT,1.2);api.add(3);api.sfx.pop();api.float(x,PY-40,'+3','#ffe14a')}return false}return o.d>dist-200});
      if(dist>=GOAL||(!RX&&t>150))fin();
    },
    tap(px){if(hold){if(!api.tilt()){tx=LX[px<130?0:px<230?1:2];x=tx}chosen=true;api.sfx.pop();return}tx=px},drag(px){if(!hold)tx=px},
    draw(g){const sy=d=>PY-(d-dist),o=dist%80;
      g.fillStyle='#4fa83a';g.fillRect(0,0,W,H);g.fillStyle='#449a31';for(let y=o-80;y<H;y+=80){g.fillRect(0,y,30,40);g.fillRect(330,y,30,40)}
      g.fillStyle=A.lg(g,30,0,330,0,['#565b66','#6b717d','#565b66']);g.fillRect(30,0,300,H);
      for(let y=(dist%40)-40;y<H;y+=40){g.fillStyle='#e5484d';g.fillRect(30,y,8,20);g.fillRect(322,y,8,20);g.fillStyle='#fff';g.fillRect(30,y+20,8,20);g.fillRect(322,y+20,8,20)}
      g.fillStyle='rgba(255,255,255,.75)';for(let y=(dist%60)-60;y<H;y+=60){g.fillRect(128,y,4,30);g.fillRect(228,y,4,30)}
      const fy=sy(GOAL);if(fy>-40&&fy<H+40){for(let i=0;i<15;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#111':'#fff';g.fillRect(30+i*20,fy-20+j*20,20,20)}}
      cpus.forEach(c=>{const y=sy(c.d);if(y>-50&&y<H+50)A.draw(g,c.art,c.x,y,120)});
      if(q){const gy=sy(gateD);if(gy>-60&&gy<H+40){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(34,gy+24,292,8);q.opts.forEach((op,i)=>{g.fillStyle='#fffdf6';A.rr(g,LX[i]-46,gy-28,92,54,10);g.fill();g.strokeStyle=COL[i];g.lineWidth=4;g.stroke();fitTxt(g,api,op,LX[i],gy,19,82,'#22263a')})}}
      objs.forEach(ob=>{const y=sy(ob.d);if(y>-40&&y<H+40)A.draw(g,ob.k,ob.x,y,ob.k==='cone'?46:40)});
      if(boostT>0)A.flame(g,x,PY+46,10,t*2);
      A.draw(g,'kartR',x,PY,124,spin*Math.PI*2);
      if(q){EK.cookCard(g,api,'QUESTION',q.text,q.text.length>30?15:18);g.fillStyle='rgba(16,19,28,.78)';A.rr(g,12,HUD+68,336,24,8);g.fill();fitTxt(g,api,q.ja,180,HUD+80,13,320,'#fff')}
      if(hold){g.fillStyle='rgba(16,19,28,.82)';A.rr(g,30,PY-150,300,52,14);g.fill();api.txt(g,api.tilt()?'かたむけて えらんだら タップ！':'くぐる ゲートを タップ！（ゆっくりで OK）',180,PY-124,15,'#ffe14a','center')}
      g.fillStyle='rgba(16,19,28,.6)';A.rr(g,344,150,10,300,5);g.fill();
      cpus.forEach((c,i)=>{g.fillStyle=COL[i];A.ell(g,349,450-300*clamp(c.d/GOAL,0,1),5,5);g.fill()});
      g.fillStyle='#fff';A.ell(g,349,450-300*clamp(dist/GOAL,0,1),7,7);g.fill();g.fillStyle='#d92a1c';A.ell(g,349,450-300*clamp(dist/GOAL,0,1),5,5);g.fill();
      g.fillStyle='rgba(16,19,28,.75)';A.rr(g,8,H-52,76,44,10);g.fill();api.txt(g,rank()+' い',46,H-30,24,'#ffe14a','center');
    }};
}});

/* 7 インクぬりバトル */
EK.register({id:'ink',no:7,art:'i_ink',time:60,ownEnd:true,stars:[70,120,165],modes:['cpu','2p'],twoP:'turn',tilt:true,ownRival:true,
skill:'たんご：いみを えらぶ',
how:'ゆかを 自分の 色で たくさん ぬった方が かち！ ゆびで なぞる（または かたむける）と うごくよ。インクが なくなったら、下の たんごクイズに 正かいして ほじゅう。正かいすると スピードも アップ！',
start(api){
  const C=12,R=13,S=27,OX=18,OY=HUD+8,grid=new Uint8Array(C*R);
  const me={x:OX+S*1.5,y:OY+S*(R-1.5),tx:null,ty:null},cp={x:OX+S*(C-1.5),y:OY+S*1.5,tx:null,ty:null};
  let ink=100,boost=0,lock=0,q,ch,t=0,warned=false,ans=0,fin=false;const RX=api.relax,NQ=10;
  const newQ=()=>{q=api.Q.word();ch=api.Q.choices(q,3)};newQ();
  const btn=i=>[OX,468+i*56,324,48];
  const cell=(x,y)=>clamp(Math.floor((y-OY)/S),0,R-1)*C+clamp(Math.floor((x-OX)/S),0,C-1);
  const count=v=>grid.reduce((a,b)=>a+(b===v?1:0),0);
  function step(o,v,dt){if(o.tx==null)return;const dx=o.tx-o.x,dy=o.ty-o.y,d=Math.hypot(dx,dy);if(d<2)return;const m=Math.min(d,v*dt);o.x+=dx/d*m;o.y+=dy/d*m}
  function cpuTarget(){const list=[];for(let i=0;i<C*R;i++)if(grid[i]!==2){const x=OX+(i%C+.5)*S,y=OY+(Math.floor(i/C)+.5)*S;list.push([Math.hypot(x-cp.x,y-cp.y)+Math.random()*30,x,y])}if(!list.length)return;list.sort((a,b)=>a[0]-b[0]);const p=list[api.rand(Math.min(3,list.length))];cp.tx=p[1];cp.ty=p[2]}
  return{
    update(dt){t+=dt;boost-=dt;lock-=dt;const v=boost>0?180:125,tl=api.tilt();
      if(tl){me.x+=tl.x*v*dt;me.y+=tl.y*v*dt}else step(me,v,dt);
      me.x=clamp(me.x,OX+4,OX+C*S-4);me.y=clamp(me.y,OY+4,OY+R*S-4);
      const px0=me._x,py0=me._y;me._x=me.x;me._y=me.y;const moving=px0!=null&&Math.hypot(me.x-px0,me.y-py0)>.3;
      const i=cell(me.x,me.y);if(grid[i]!==1){if(ink>0){grid[i]=1;ink-=3.4;warned=false}else if(!warned){warned=true;api.float(me.x,me.y-24,ans>=NQ&&RX?'インクを つかいきった！':'インクぎれ！ クイズで ほじゅう','#fff',14)}}
      if(!RX||(moving&&ink>0)){if(cp.tx==null||grid[cell(cp.tx,cp.ty)]===2)cpuTarget();step(cp,[60,80,102][api.cpu],dt);grid[cell(cp.x,cp.y)]=2}
      if(RX&&!fin&&ans>=NQ&&ink<=0){fin=true;const self=this;setTimeout(()=>api.finish(self.end()),900)}
    },
    tap(x,y){if(y<OY+R*S+6){me.tx=x;me.ty=y;return}if(lock>0||(RX&&ans>=NQ))return;
      for(let k=0;k<3;k++){const b=btn(k);if(y>b[1]&&y<b[1]+b[3]){
        ans++;if(ch[k]===q){api.right(q,180,b[1],5);api.say(q.en);ink=100;boost=3}else{api.wrong(q,180,b[1]);api.float(180,b[1]-30,q.en+' ＝ '+q.ja,'#ffd0c8',15);lock=RX?.7:2;ink=Math.max(ink,RX?45:25)}
        newQ();return}}},
    drag(x,y){if(y<OY+R*S+6){me.tx=x;me.ty=y}},
    end(){const p=count(1),c=count(2);api.add(Math.round(p/(C*R)*200));return{win:p>c,sub:'きみ '+p+'マス　－　CPU '+c+'マス'}},
    draw(g){g.fillStyle='#161a26';g.fillRect(0,0,W,H);g.fillStyle='#eef1f5';A.rr(g,OX-4,OY-4,C*S+8,R*S+8,8);g.fill();
      for(let i=0;i<C*R;i++){const x=OX+(i%C)*S,y=OY+Math.floor(i/C)*S,v=grid[i];
        if(!v){g.fillStyle=((i%C)+Math.floor(i/C))%2?'#e3e7ee':'#d7dce5';g.fillRect(x,y,S,S);continue}
        g.fillStyle=v===1?'#ff7a1a':'#6a35f0';g.fillRect(x-.5,y-.5,S+1,S+1);g.fillStyle=v===1?'rgba(255,220,170,.55)':'rgba(190,170,255,.45)';A.ell(g,x+9,y+8,5,3,-.5);g.fill();
        if(v===2){g.fillStyle='rgba(20,5,70,.28)';g.fillRect(x+S-8,y+S-8,5,5)}}
      [[cp,['#c9b6ff','#6a35f0','#3d18a8']],[me,['#ffd09a','#ff7a1a','#c44d00']]].forEach(o=>{const b=o[0];g.fillStyle='rgba(0,0,0,.3)';A.ell(g,b.x+2,b.y+10,12,5);g.fill();g.fillStyle=A.rg(g,b.x-5,b.y-6,b.x,b.y,15,o[1]);A.ell(g,b.x,b.y,13,13+Math.sin(t*8)*1);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.fillStyle='#fff';A.ell(g,b.x-4,b.y-2,3.6,4.2);g.fill();A.ell(g,b.x+4,b.y-2,3.6,4.2);g.fill();g.fillStyle='#111';A.ell(g,b.x-4,b.y-1,1.8,2.2);g.fill();A.ell(g,b.x+4,b.y-1,1.8,2.2);g.fill()});
      const iy=OY+R*S+12;g.fillStyle='#0b0d14';A.rr(g,OX,iy,150,14,7);g.fill();if(ink>0){g.fillStyle=ink<25?'#e5484d':'#ff7a1a';A.rr(g,OX,iy,Math.max(14,150*ink/100),14,7);g.fill()}api.txt(g,'INK',OX+6,iy+7.5,10,'#fff');
      api.txt(g,'きみ '+count(1)+' ： '+count(2)+' CPU',342,iy+8,14,'#fff','right');
      api.txt(g,RX&&ans>=NQ?'のこりの インクで ぬりきろう！':q.en,180,iy+38,RX&&ans>=NQ?17:26,'#ffe14a','center');if(RX)api.txt(g,'クイズ あと '+Math.max(0,NQ-ans),342,iy+38,12,'#a9b8d8','right');
      for(let k=0;k<3;k++){const b=btn(k);g.fillStyle=lock>0?'#8b90a0':'#fffdf6';A.rr(g,b[0],b[1],b[2],b[3],12);g.fill();fitTxt(g,api,ch[k].ja,180,b[1]+b[3]/2+1,18,300,'#22263a')}
    }};
}});

/* 9 はやおしバトル */
EK.register({id:'buzz',no:9,art:'i_buzz',time:0,ownEnd:true,hud:false,stars:[50,90,130],modes:['cpu','2p'],twoP:'same',ownRival:true,
skill:'たんご：はやく いみを えらぶ',
how:'えいごの たんごの いみを 3つから えらぼう。先に 正かいした 方に 1点！ まちがえると その もんだいは おやすみ。12もんで しょうぶ。ふたりで あそぶ ときは スマホを まん中に おいて むかい合ってね。',
start(api){
  const N=12,two=api.mode==='2p';let n=0,q,ch,s=[0,0],locked,picked,phase,pt=0,cpuT=0,winner=-1,done=false;
  const btn=i=>[16,392+i*76,328,64];
  function newQ(){n++;q=api.Q.word();ch=api.Q.choices(q,3);locked=[false,false];picked=[-1,-1];phase='ask';winner=-1;cpuT=[3.4,2.5,1.7][api.cpu]+Math.random()*1.6;api.say(q.en)}
  function reveal(){phase='show';pt=1.5}
  const RX=api.relax;
  function answer(pi,i){if(phase!=='ask'||locked[pi])return;
    if(RX){if(picked[pi]>=0)return;picked[pi]=i;api.sfx.tap();if(!two){const ok=Math.random()<[.5,.68,.85][api.cpu],wr=[0,1,2].filter(k=>ch[k]!==q);picked[1]=ok?ch.indexOf(q):wr[api.rand(2)]}
      if(picked[0]>=0&&picked[1]>=0){[0,1].forEach(p=>{if(ch[picked[p]]===q)s[p]++});if(ch[picked[0]]===q)api.right(q,180,360,0);else api.wrong(q);winner=ch[picked[1]]===q?1:-1;reveal()}return}
    picked[pi]=i;
    if(ch[i]===q){winner=pi;s[pi]++;if(pi===0)api.right(q,180,360,0);else api.sfx.ok();reveal()}
    else{locked[pi]=true;if(pi===0)api.wrong(q);else api.sfx.ng();if(locked[0]&&locked[1])reveal();else if(!two)cpuT=Math.min(cpuT,.9)}}
  function hit(x,y){for(let i=0;i<3;i++){const b=btn(i);if(x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3])return i}return -1}
  function half(g,pi){
    fitTxt(g,api,q.en,180,356,34,330,'#22263a');
    for(let i=0;i<3;i++){const b=btn(i);let col='#ffffff',ink='#22263a';
      if(phase==='show'&&ch[i]===q){col='#1f9d55';ink='#fff'}else if(RX&&phase==='ask'&&picked[pi]===i){col='#ffe06a'}else if(picked[pi]===i&&ch[i]!==q){col='#e5484d';ink='#fff'}else if(locked[pi]){col='#c9ccd6'}
      g.fillStyle='rgba(0,0,0,.2)';A.rr(g,b[0],b[1]+4,b[2],b[3],14);g.fill();g.fillStyle=col;A.rr(g,b[0],b[1],b[2],b[3],14);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
      fitTxt(g,api,(phase==='show'&&ch[i]===q?'○ ':phase==='show'&&picked[pi]===i&&ch[i]!==q?'× ':'')+ch[i].ja,180,b[1]+b[3]/2+1,19,300,ink)}
    api.txt(g,(pi+1)+'P　'+s[pi]+' てん',180,628,15,'#22263a','center')}
  newQ();
  return{
    update(dt){if(done)return;
      if(phase==='ask'&&!two&&!RX){cpuT-=dt;if(cpuT<=0&&!locked[1]){if(Math.random()<[.6,.75,.9][api.cpu]){winner=1;s[1]++;picked[1]=ch.indexOf(q);api.sfx.ng();reveal()}else{locked[1]=true;if(locked[0])reveal()}}}
      if(phase==='show'){pt-=dt;if(pt<=0){if(n>=N){done=true;
        if(two)api.finish({scores:[s[0]*10,s[1]*10]});
        else{const win=s[0]>s[1];api.finish({score:s[0]*10+(win?30:0),win,title:s[0]===s[1]?'ひきわけ！':null,sub:'きみ '+s[0]+'　－　CPU '+s[1]})}}else newQ()}}},
    tap(x,y){if(y>330){const i=hit(x,y);if(i>=0)answer(0,i)}else if(two){const i=hit(W-x,H-y);if(i>=0)answer(1,i)}},
    draw(g){g.fillStyle='#fff3dc';g.fillRect(0,320,W,320);g.fillStyle=two?'#e3ecff':'#1f2a44';g.fillRect(0,0,W,320);
      half(g,0);
      if(two){g.save();g.translate(W,H);g.rotate(Math.PI);half(g,1);g.restore()}
      else{const cx=180,cy=150;g.fillStyle=A.lg(g,0,cy-60,0,cy+60,['#dfe6f5','#9aa7c4']);A.rr(g,cx-62,cy-56,124,104,22);g.fill();g.strokeStyle='#0e1526';g.lineWidth=3;g.stroke();
        g.fillStyle='#9aa7c4';g.fillRect(cx-3,cy-78,6,24);g.fillStyle=phase==='ask'?'#ffd24a':winner===1?'#3ddc84':'#e5484d';A.ell(g,cx,cy-82,8,8);g.fill();
        g.fillStyle='#0e1526';A.rr(g,cx-46,cy-36,92,44,12);g.fill();g.fillStyle='#6ee7ff';const bl=phase==='ask'?Math.abs(Math.sin(performance.now()/260))*10+4:14;A.ell(g,cx-22,cy-14,9,bl/1.4);g.fill();A.ell(g,cx+22,cy-14,9,bl/1.4);g.fill();
        g.fillStyle='#0e1526';A.rr(g,cx-26,cy+20,52,10,5);g.fill();
        api.txt(g,'CPU　'+s[1]+' てん',cx,cy+78,18,'#fff','center');
        api.txt(g,RX?(phase==='ask'?'きみの ばん。ゆっくり えらんでね':winner===1?'CPU は 正かい':'CPU は まちがい'):phase==='ask'?(locked[1]?'CPU：まちがえた！':'かんがえ中…'):winner===1?'CPU が 正かい！':winner===0?'きみが 正かい！':'ふたりとも ざんねん',cx,cy+108,15,'#ffe14a','center');
        api.txt(g,q.en,cx,30,14,'#a9b8d8','center')}
      g.fillStyle='#22263a';g.fillRect(0,318,W,4);for(let i=0;i<N;i++){g.fillStyle=i<n-(phase==='ask'?1:0)?'#ffd24a':'#fff';A.ell(g,180+(i-(N-1)/2)*16,320,5,5);g.fill();g.strokeStyle='#22263a';g.lineWidth=1.5;g.stroke()}
    }};
}});

/* 10 もぐらリスニング */
EK.register({id:'mole',no:10,art:'i_mole',time:60,rounds:10,rp:10,roundOn:'right',stars:[60,130,200],modes:['solo','cpu','2p'],twoP:'turn',
skill:'リスニング：聞こえた ことばを えらぶ',
how:'えいごが 聞こえたら、その ことばの いみを もっている もぐらを タップ！ カードを タップすると もういちど 聞けるよ。',
start(api){
  const HX=[70,180,290],HY=[280,400,520];let target,isPic,items,moles=[],phaseT=0;
  function pop(){const holes=api.shuffle([0,1,2,3,4,5,6,7,8]).slice(0,4);moles=items.map((it,i)=>({it,h:holes[i],up:0,down:false}));phaseT=Math.max(1.6,2.8-api.el*.016)}
  function newRound(){isPic=false;
    if(isPic){target=api.Q.food();items=api.shuffle([target].concat(api.shuffle(api.D.foods.filter(f=>f!==target)).slice(0,3)))}
    else{target=api.Q.word();items=api.Q.choices(target,4)}
    api.say(target.en);pop()}
  newRound();
  const mp=m=>[HX[m.h%3],HY[Math.floor(m.h/3)]-24-80*m.up];
  return{
    update(dt){if(!api.relax)phaseT-=dt;moles.forEach(m=>{const goal=(phaseT>.25&&!m.down)?1:0;m.up+=(goal-m.up)*Math.min(1,dt*9)});if(phaseT<=0)pop()},
    tap(x,y){if(y<HUD+70){api.say(target.en);return}
      for(const m of moles){if(m.up<.5||m.down)continue;const p=mp(m);if(Math.abs(x-p[0])<54&&Math.abs(y-p[1]-30)<62){
        if(m.it===target){api.right(target,p[0],p[1]-30,10);api.float(180,HUD+96,target.en+' ＝ '+target.ja,'#fff',17);newRound()}
        else{api.wrong(target,p[0],p[1]-30);m.down=true}
        return}}},
    draw(g){A.drawBg(g,'field');
      EK.cookCard(g,api,'LISTEN',api.soundOn?'♪ きこえた ことばは どれ？':target.en,api.soundOn?20:28,'タップで もういちど きく');
      for(let h=0;h<9;h++){const hx=HX[h%3],hy=HY[Math.floor(h/3)];g.fillStyle='#2a1c10';A.ell(g,hx,hy,50,17);g.fill();
        const m=moles.find(o=>o.h===h);
        if(m&&m.up>.02){g.save();g.beginPath();g.rect(hx-62,hy-170,124,173);g.clip();const p=mp(m);A.draw(g,'mole',hx,p[1]+74,98);g.fillStyle='#6a4520';g.fillRect(hx-3,p[1]+16,6,22);
          if(isPic){A.plate(g,hx,p[1],27);A.draw(g,m.it.k,hx,p[1],46)}
          else{g.fillStyle='#8a5a2a';A.rr(g,hx-52,p[1]-21,104,42,6);g.fill();g.fillStyle='#fff3d6';A.rr(g,hx-49,p[1]-18,98,36,4);g.fill();api.wrap(g,m.it.ja,hx,p[1],92,14,m.it.ja.length>7?11:13,'#22263a','center')}
          g.restore()}
        g.fillStyle='#5a3d22';g.beginPath();g.ellipse(hx,hy,52,19,0,0,Math.PI);g.fill();g.fillStyle='#2f7a25';g.beginPath();g.ellipse(hx,hy+5,56,16,0,.15,Math.PI-.15);g.fill()}
    }};
}});
})();
