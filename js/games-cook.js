/* 料理ゲーム 5種。料理は遊び方で、出題は英検の単語・文法・語順・リスニング */
(function(){
'use strict';
const A=EK.A,U=EK.util,W=U.W,H=U.H,HUD=U.HUD,clamp=U.clamp;
function card(g,api,label,text,size,sub){
  const y=HUD+6,h=58;g.fillStyle='rgba(0,0,0,.2)';A.rr(g,12,y+3,336,h,14);g.fill();g.fillStyle='#fffdf6';A.rr(g,12,y,336,h,14);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
  api.txt(g,label,24,y+13,11,'#b0391f');if(sub)api.txt(g,sub,336,y+13,11,'#5a6072','right');
  api.wrap(g,text,180,y+h/2+7,312,size*1.15,size,'#22263a','center');
}
EK.cookCard=card;
function button(g,api,x,y,w,h,label,col,ink,size){g.fillStyle='rgba(0,0,0,.25)';A.rr(g,x,y+4,w,h,12);g.fill();g.fillStyle=col;A.rr(g,x,y,w,h,12);g.fill();api.txt(g,label,x+w/2,y+h/2+1,size||18,ink||'#fff','center')}
EK.uiButton=button;
function fitTxt(g,api,s,x,y,size,maxW,col){let z=size;g.font='bold '+z+'px '+U.FONT;while(z>10&&g.measureText(s).width>maxW){z--;g.font='bold '+z+'px '+U.FONT}api.txt(g,s,x,y,z,col,'center')}

/* 1 バーガータワー（単語：えいご→いみ） */
EK.register({id:'burger',no:1,art:'i_burger',time:60,rounds:10,rp:15,stars:[60,130,210],modes:['solo','cpu','2p'],twoP:'turn',
skill:'たんご：えいご → いみ',
how:'えいごの たんごが 出るよ。その「いみ」の ふだが ついた ぐざいが タワーの ま上に 来たら 画面を タップ！ まん中に のせるほど 高とく点。ずれて かたむくと くずれるよ。',
start(api){
  const KEYS=['tomato','cheese','lettuce','meat','egg','bacon','onion','cucumber','mushroom','fish'];
  const baseX=180,groundY=604,beltY=150,LW=104,GAP=120,LOOP=480;
  let stack=[],belt=[],target=null,t=0,drop=null,cam=0,fallen=[],pend=null;const RX=api.relax,NB=RX?3:4;
  const sway=i=>Math.sin(t*1.7)*i*(RX?.45:.8);
  const hSum=()=>stack.reduce((a,p)=>a+A.LH[p.k],0);
  const topY=()=>groundY-20-hSum();
  const topX=()=>stack.length?stack[stack.length-1].x+sway(stack.length):baseX;
  const fresh=()=>{let f,n=0;do{f=api.Q.food(KEYS)}while(belt.some(b=>b.f===f)&&++n<20);return f};
  const pendX=()=>180+Math.sin((t-pend.t0)*1.9)*95;
  function setRound(){target=api.Q.word();const ch=api.Q.choices(target,NB);belt.forEach((b,i)=>b.w=ch[i]);api.say(target.en)}
  for(let i=0;i<NB;i++)belt.push({x:RX?64+i*116:30+i*GAP,f:null,w:null});belt.forEach(b=>b.f=fresh());setRound();
  return{
    update(dt){t+=dt;const v=92+Math.min(stack.length,14)*5;
      if(!RX)belt.forEach(b=>{b.x-=v*dt;if(b.x<-60)b.x+=LOOP});
      cam+=(Math.max(0,hSum()-210)-cam)*Math.min(1,dt*5);
      if(drop){drop.vy+=1500*dt;drop.y+=drop.vy*dt;const h=A.LH[drop.f.k],landY=topY()+cam-h;
        if(drop.y>=landY){const dx=drop.x-topX();
          if(Math.abs(dx)>46){fallen.push({k:drop.f.k,x:drop.x,y:landY,vx:Math.sign(dx)*90,vy:-120});api.right(target,drop.x,landY-8,4);api.float(drop.x,landY-34,'ずれた！','#fff',15)}
          else{const n=stack.length+1;stack.push({k:drop.f.k,x:drop.x-sway(n)});const pts=10+Math.round(10*(1-Math.abs(dx)/46));api.right(target,drop.x,landY-8,pts);
            const avg=stack.reduce((a,p)=>a+p.x,0)/stack.length-baseX;
            if(stack.length>=3&&Math.abs(avg)>27){let y=groundY-20+cam;stack.forEach(p=>{y-=A.LH[p.k];fallen.push({k:p.k,x:p.x,y,vx:Math.sign(avg)*(60+Math.random()*120),vy:-80-Math.random()*160})});stack=[];api.shake();api.sfx.ng();api.float(180,380,'くずれた！','#ff9a8a',26)}}
          api.float(180,HUD+92,target.en+' ＝ '+target.ja,'#fff',16);drop=null;setRound()}}
      fallen=fallen.filter(f=>{f.vy+=1000*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.y<700});
    },
    tap(x,y){if(y<HUD+70){api.say(target.en);return}if(drop)return;
      if(RX){if(pend){drop={f:pend.f,x:pendX(),y:250,vy:0};pend=null;api.sfx.pop();return}
        const b=belt.find(o=>Math.abs(x-o.x)<58&&y>beltY-42&&y<beltY+68);if(!b)return;
        if(b.w!==target){api.wrong(target,b.x,beltY);api.float(180,HUD+92,target.en+' ＝ '+target.ja,'#ffd0c8',16);setRound();return}
        pend={f:b.f,t0:t};b.f=null;b.f=fresh();api.sfx.ok();return}
      const tx=topX();let it=null,best=62;belt.forEach(b=>{const d=Math.abs(b.x-tx);if(d<best){best=d;it=b}});
      if(!it){api.sfx.tap();api.float(tx,beltY+84,'まだだよ','#fff',15);return}
      if(it.w!==target){api.wrong(target,it.x,beltY);api.float(180,HUD+92,target.en+' ＝ '+target.ja,'#ffd0c8',16);setRound();return}
      drop={f:it.f,x:it.x,y:beltY,vy:0};it.x+=LOOP;it.f=null;it.f=fresh();api.sfx.pop()},
    end(){api.add(stack.length*5);return{}},
    draw(g){A.drawBg(g,'kitchen');
      g.fillStyle='#2b2f3a';g.fillRect(0,beltY-38,W,108);g.fillStyle='#3d4352';for(let x=-(t*90%40);x<W;x+=40)g.fillRect(x,beltY-38,20,108);
      g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,beltY-38,W,5);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,beltY+66,W,6);
      belt.forEach(b=>{A.plate(g,b.x,beltY-4,30);A.draw(g,b.f.k,b.x,beltY-4,52);g.fillStyle='#fffdf6';A.rr(g,b.x-57,beltY+32,114,28,9);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();fitTxt(g,api,b.w.ja,b.x,beltY+47,14,106,'#22263a')});
      const tx=topX(),ty=topY()+cam;if(!RX||pend||drop){g.setLineDash([5,7]);g.strokeStyle='rgba(34,38,58,.45)';g.lineWidth=2;g.beginPath();g.moveTo(tx,beltY+76);g.lineTo(tx,ty-4);g.stroke();g.setLineDash([]);
      g.fillStyle='rgba(34,38,58,.7)';g.beginPath();g.moveTo(tx-9,beltY+74);g.lineTo(tx+9,beltY+74);g.lineTo(tx,beltY+88);g.fill()}
      g.save();g.translate(0,cam);g.fillStyle='rgba(0,0,0,.25)';A.ell(g,baseX,groundY+10,84,9);g.fill();g.fillStyle=A.lg(g,0,groundY,0,groundY+12,['#ffffff','#d9d5ca']);A.rr(g,baseX-80,groundY,160,10,5);g.fill();A.layer(g,'bunB',baseX,groundY-20,LW);let y=groundY-20;stack.forEach((p,i)=>{y-=A.LH[p.k];A.layer(g,p.k,p.x+sway(i+1),y,LW)});g.restore();
      if(drop)A.layer(g,drop.f.k,drop.x,drop.y,LW);
      if(pend){A.layer(g,pend.f.k,pendX(),250,LW);api.txt(g,'正かい！ タワーの 上で タップして つもう',180,296,14,'#22263a','center')}
      else if(RX&&!drop)api.txt(g,'いみが 合う ぐざいを タップ（ゆっくりで OK）',180,beltY+92,13,'#22263a','center');
      fallen.forEach(f=>A.layer(g,f.k,f.x,f.y,LW));
      card(g,api,'この いみは どれ？',target.en,30,'タップで もういちど きく');
      api.txt(g,'たかさ '+stack.length+' だん',12,H-14,14,'#4a3418');
    }};
}});

/* 2 フライパンキャッチ（文法の穴うめ） */
EK.register({id:'catch',no:2,art:'i_pan',time:70,rounds:10,rp:12,stars:[50,110,170],modes:['solo','cpu','2p'],twoP:'turn',tilt:true,
skill:'ぶんぽう：（　）に 入る ことば',
how:'えいごの 文の（　）に 入る ことばを えらぶよ。正しい ことばの ふだが ついた 食べものだけを フライパンで キャッチ！ スマホを かたむけるか、ゆびで なぞって うごかそう。',
start(api){
  const pan={x:180,y:566,tx:180};let items=[],q=null,spT=.5,caught=[],fl=[],t=0;const RX=api.relax;
  function setQ(){q=api.Q.grammar();items=[];spT=.5;if(RX)fl=q.opts.map((o,i)=>({o,f:api.Q.food(),x:70+i*110,y:HUD+168}))}
  setQ();
  return{
    update(dt){t+=dt;const tl=api.tilt();if(tl)pan.x+=tl.x*480*dt;else pan.x+=(pan.tx-pan.x)*Math.min(1,dt*14);pan.x=clamp(pan.x,52,308);
      if(RX){const it=items[0];if(it){it.y+=it.vy*dt;it.x+=Math.sin(t*2.2)*28*dt;
          if(it.y>pan.y-30&&it.y<pan.y+4&&Math.abs(it.x-pan.x)<50){api.right(q,it.x,pan.y-40,15);api.float(180,pan.y-96,q.en,'#fff',q.en.length>30?12:14);caught.push({f:it.f,life:.5});setQ()}
          else if(it.y>H+30){api.right(q,180,pan.y-40,8);api.float(180,pan.y-96,'キャッチは おしい！ でも 正かい','#fff',14);setQ()}}
        caught=caught.filter(c=>(c.life-=dt)>0);return}
      spT-=dt;if(spT<=0){spT=Math.max(.75,1.15-api.el*.004);const has=items.some(i=>i.o===q.ans),wr=q.opts.filter(o=>o!==q.ans);
        items.push({o:Math.random()<(has?.2:.55)?q.ans:wr[api.rand(wr.length)],f:api.Q.food(),x:56+Math.random()*248,y:HUD+110,vy:92+api.el*.8+Math.random()*26})}
      let res=0,hit=null;
      items=items.filter(it=>{it.y+=it.vy*dt;if(!res&&it.y>pan.y-30&&it.y<pan.y+4&&Math.abs(it.x-pan.x)<48){res=it.o===q.ans?1:-1;hit=it;return false}return it.y<H+40});
      if(res>0){api.right(q,hit.x,pan.y-40,10);api.float(180,pan.y-96,q.en,'#fff',q.en.length>30?12:14);caught.push({f:hit.f,life:.5});setQ()}
      else if(res<0){api.wrong(q,hit.x,pan.y-40);api.float(180,pan.y-96,q.en,'#ffd0c8',q.en.length>30?12:14);setQ()}
      caught=caught.filter(c=>(c.life-=dt)>0);
    },
    tap(x,y){if(RX&&!items.length&&y<HUD+230){const f=fl.find(o=>Math.abs(x-o.x)<54&&Math.abs(y-o.y)<52);if(!f)return;
        if(f.o===q.ans){items=[{o:f.o,f:f.f,x:f.x,y:f.y,vy:150}];fl=[];api.sfx.ok()}else{api.wrong(q,f.x,f.y);api.float(180,pan.y-96,q.en,'#ffd0c8',q.en.length>30?12:14);setQ()}return}
      pan.tx=x},drag(x,y){if(!RX||y>HUD+230||items.length)pan.tx=x},
    draw(g){A.drawBg(g,'kitchen');
      if(RX&&fl.length)api.txt(g,'えらんで タップ → おちてくるのを キャッチ！',180,HUD+262,13,'#22263a','center');
      (RX?fl.map((o,i)=>Object.assign({},o,{y:o.y+Math.sin(t*2+i)*5})).concat(items):items).forEach(it=>{A.draw(g,it.f.k,it.x,it.y-12,46);g.font='bold 17px '+U.FONT;const w=Math.max(54,g.measureText(it.o).width+22);g.fillStyle='rgba(0,0,0,.2)';A.rr(g,it.x-w/2,it.y+10,w,30,10);g.fill();g.fillStyle='#fffdf6';A.rr(g,it.x-w/2,it.y+7,w,30,10);g.fill();g.strokeStyle='#d9361e';g.lineWidth=2.5;g.stroke();api.txt(g,it.o,it.x,it.y+23,17,'#22263a','center')});
      caught.forEach(c=>{g.globalAlpha=c.life*2;A.draw(g,c.f.k,pan.x-8,pan.y-22,44);g.globalAlpha=1});
      g.save();g.translate(pan.x,pan.y);A.panSide(g,1);g.restore();
      card(g,api,'（　）に 入るのは？',q.text,q.text.length>30?15:18);
      g.fillStyle='rgba(16,19,28,.78)';A.rr(g,12,HUD+68,336,24,8);g.fill();fitTxt(g,api,q.ja,180,HUD+80,13,320,'#fff');
    }};
}});

/* 3 じゅうじゅうクッキング（単語：いみ→えいご） */
EK.register({id:'cook',no:3,art:'i_cook',time:70,rounds:8,rp:24,stars:[70,140,220],modes:['solo','cpu','2p'],twoP:'turn',tilt:true,
skill:'たんご：いみ → えいごの つづり',
how:'日本語の いみが 出るよ。それに 合う えいごの ふだが ついた 食べものを、フライパンを うごかして 火の上に のせて やこう。メーターが みどりの うちに タップして できあがり！ やきすぎると こげるよ。',
start(api){
  const KEYS=['meat','fish','egg','bacon','sausage','shrimp','mushroom','corn','potato','onion'];
  const B={x:180,y:372},pan={x:180,y:330,r:104},OFF=[[0,-58],[-50,29],[50,29]];
  let slots=[],target=null,t=0,down=null,steam=[];
  function fresh(i){let f;do{f=api.Q.food(KEYS)}while(slots.some((s,j)=>j!==i&&s&&s.f===f));slots[i]={f,cook:0,w:slots[i]?slots[i].w:null}}
  for(let i=0;i<3;i++)fresh(i);
  function setRound(){target=api.Q.word();const ch=api.Q.choices(target,3);slots.forEach((s,i)=>s.w=ch[i])}
  setRound();
  const P=i=>[pan.x+OFF[i][0],pan.y+OFF[i][1]];
  function serve(x,y){let i=-1;for(let k=0;k<3;k++){const p=P(k);if(Math.hypot(p[0]-x,p[1]-y)<40)i=k}
    if(i<0)return;const s=slots[i],p=P(i);
    if(s.w!==target){api.wrong(target,p[0],p[1]);api.float(180,HUD+92,target.ja+' ＝ '+target.en,'#ffd0c8',16);setRound();return}
    if(s.cook<.65){api.sfx.tap();api.float(p[0],p[1]-48,'まだ なま！','#fff',15);return}
    const pts=s.cook<=1?20+Math.round(10*(1-Math.abs(s.cook-.82)/.18)):8;
    api.right(target,p[0],p[1]-10,pts);api.say(target.en);api.float(180,HUD+92,(s.cook<=1?'Good!  ':'ちょっと こげた…  ')+target.en,'#fff',16);
    fresh(i);setRound()}
  return{
    update(dt){t+=dt;const tl=api.tilt();if(tl){pan.x+=tl.x*300*dt;pan.y+=tl.y*300*dt}
      pan.x=clamp(pan.x,84,276);pan.y=clamp(pan.y,250,500);
      slots.forEach((s,i)=>{const p=P(i),d=Math.hypot(p[0]-B.x,p[1]-B.y);
        if(d<44){s.cook+=dt*(api.relax?.19:.3)*(1-d/110);if(Math.random()<dt*8)steam.push({x:p[0]+(Math.random()-.5)*24,y:p[1]-10,life:1})}
        if(s.cook>1.15){api.float(p[0],p[1]-40,'こげた！','#ffb0a0',16);api.add(-5);api.sfx.ng();fresh(i)}});
      steam=steam.filter(s=>{s.y-=40*dt;return(s.life-=dt)>0});
    },
    tap(x,y){down={x,y,t:api.el,px:pan.x,py:pan.y,moved:0}},
    drag(x,y){if(!down)return;down.moved=Math.max(down.moved,Math.hypot(x-down.x,y-down.y));if(!api.tilt()){pan.x=down.px+x-down.x;pan.y=down.py+y-down.y}},
    up(){if(down&&down.moved<12&&api.el-down.t<.6)serve(down.x,down.y);down=null},
    draw(g){A.drawBg(g,'stove');
      g.fillStyle='#0c0d10';A.ell(g,B.x,B.y,70,70);g.fill();g.strokeStyle='#4a4f5a';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(B.x+Math.cos(i*Math.PI/4)*74,B.y+Math.sin(i*Math.PI/4)*74);g.lineTo(B.x-Math.cos(i*Math.PI/4)*74,B.y-Math.sin(i*Math.PI/4)*74);g.stroke()}
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;A.flame(g,B.x+Math.cos(a)*40,B.y+Math.sin(a)*40+6,11,t+i)}
      A.pan(g,pan.x,pan.y,pan.r,.75);
      g.save();A.ell(g,pan.x,pan.y,pan.r*.9,pan.r*.9);g.clip();g.fillStyle=A.rg(g,B.x,B.y,B.x,B.y,60,['rgba(255,110,30,.6)','rgba(255,60,10,.25)','rgba(255,60,10,0)']);A.ell(g,B.x,B.y,60,60);g.fill();g.restore();
      slots.forEach((s,i)=>{const p=P(i);A.draw(g,s.f.k,p[0],p[1]-4,56);
        if(s.cook>.8){g.fillStyle='rgba(30,12,4,'+clamp((s.cook-.8)*1.4,0,.55)+')';A.ell(g,p[0],p[1]-4,22,20);g.fill()}
        const a0=-Math.PI/2,full=Math.PI*2,R=37;g.lineWidth=6;g.lineCap='butt';
        g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(p[0],p[1],R,0,full);g.stroke();
        g.strokeStyle='#3ddc84';g.beginPath();g.arc(p[0],p[1],R,a0+full*.65/1.15,a0+full*1/1.15);g.stroke();
        g.strokeStyle='#e5484d';g.beginPath();g.arc(p[0],p[1],R,a0+full*1/1.15,a0+full);g.stroke();
        const a=a0+full*clamp(s.cook/1.15,0,1);g.fillStyle='#fff';A.ell(g,p[0]+Math.cos(a)*R,p[1]+Math.sin(a)*R,6,6);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
        g.font='bold 15px '+U.FONT;const w=Math.min(98,Math.max(50,g.measureText(s.w.en).width+16));g.fillStyle='#fffdf6';A.rr(g,p[0]-w/2,p[1]+16,w,24,8);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();fitTxt(g,api,s.w.en,p[0],p[1]+28,15,w-8,'#22263a')});
      steam.forEach(s=>{g.fillStyle='rgba(255,255,255,'+s.life*.25+')';A.ell(g,s.x,s.y,7+(1-s.life)*8,7+(1-s.life)*8);g.fill()});
      card(g,api,'えいごで どれ？',target.ja,target.ja.length>9?20:26);
      api.txt(g,(api.tilt()?'かたむけて':'なぞって')+' うごかす／みどりの うちに タップで できあがり',180,H-16,12,'#cfd6e6','center');
    }};
}});

/* 4 おすしレーン（語順） */
EK.register({id:'sushi',no:4,art:'i_sushi',time:75,rounds:6,rp:22,roundOn:'right',stars:[50,110,170],modes:['solo','cpu','2p'],twoP:'turn',
skill:'ならべかえ：文の じゅんばん',
how:'日本語の 文を 見て、ながれてくる えいごの おさらを 正しい じゅんばんに タップ！ 文が できると 点が 入るよ。',
start(api){
  const LY=[318,408];let q,next,plates,len,off=0,doneT=0,miss=false,built;
  function setQ(){q=api.Q.order();next=0;built=[];miss=false;plates=[];const L=[0,0];
    api.shuffle(q.words.map(w=>w)).forEach((w,k)=>{const lane=k%2,pw=Math.max(60,w.length*11.5+32);plates.push({w,lane,x:L[lane],pw,taken:false,shake:0});L[lane]+=pw+30});
    len=[Math.max(440,L[0]),Math.max(440,L[1])]}
  const sx=p=>{const l=len[p.lane],v=p.lane?off:-off;return(((p.x+v)%l)+l)%l-60};
  setQ();
  return{
    update(dt){if(doneT>0){doneT-=dt;if(doneT<=0)setQ();return}off+=(api.relax?20:40+api.el*.3)*dt;plates.forEach(p=>p.shake=Math.max(0,p.shake-dt))},
    tap(x,y){if(doneT>0)return;
      for(const p of plates){if(p.taken)continue;const px=sx(p);if(x>px-4&&x<px+p.pw+4&&Math.abs(y-LY[p.lane])<32){
        if(p.w===q.words[next]){p.taken=true;built.push(p.w);next++;api.sfx.pop();
          if(next===q.words.length){api.right(miss?null:q,180,214,10+3*q.words.length);api.say(q.en);doneT=1.5}}
        else{api.wrong(q,x,y);miss=true;p.shake=.3}
        return}}},
    draw(g){A.drawBg(g,'wood');
      card(g,api,'日本語',q.ja,17);
      g.fillStyle='rgba(255,253,246,.92)';A.rr(g,12,HUD+74,336,96,14);g.fill();g.strokeStyle=doneT>0?'#1f9d55':'#22263a';g.lineWidth=doneT>0?4:2;g.stroke();
      const rest=q.words.length-next,line=built.join(' ')+(rest?(built.length?' ':'')+Array(rest).fill('__').join(' '):'');
      api.wrap(g,line,180,HUD+122,310,28,21,doneT>0?'#157a43':'#22263a','center');
      LY.forEach((y,i)=>{g.fillStyle='#2b2f3a';g.fillRect(0,y-38,W,76);g.fillStyle='#3a4050';const d=(i?off:-off)%40;for(let x=d-40;x<W+40;x+=40)g.fillRect(x,y-38,3,76);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,y-38,W,4);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y+34,W,6)});
      plates.forEach(p=>{if(p.taken)return;const x=sx(p)+(p.shake?Math.sin(p.shake*60)*5:0),y=LY[p.lane];
        g.fillStyle='rgba(0,0,0,.3)';A.rr(g,x+2,y-23,p.pw,52,26);g.fill();g.fillStyle=A.lg(g,0,y-26,0,y+26,['#ffffff','#e9e5da']);A.rr(g,x,y-26,p.pw,52,26);g.fill();g.strokeStyle=p.shake?'#e5484d':'#c9342a';g.lineWidth=3;A.rr(g,x+4,y-22,p.pw-8,44,22);g.stroke();
        api.txt(g,p.w,x+p.pw/2,y+1,19,'#22263a','center')});
      api.txt(g,doneT>0?'Good!':'じゅんばんに タップ！',180,476,doneT>0?30:16,doneT>0?'#157a43':'#4a3418','center');
      A.draw(g,'i_sushi',70,556,96);A.draw(g,'i_sushi',180,566,110);A.draw(g,'i_sushi',290,556,96);
    }};
}});

/* 5 ピザトッピング（リスニング：聞いた単語のつづり） */
EK.register({id:'pizza',no:5,art:'i_pizza',time:70,rounds:12,rp:11,stars:[60,120,190],modes:['solo','cpu','2p'],twoP:'turn',
skill:'リスニング：聞いた ことばの つづり',
how:'えいごの たんごが 聞こえるよ。その つづりが 書いてある トッピングを タップして ピザに のせよう。4つ のせると ピザが やき上がって ボーナス！ カードを タップすると もういちど 聞けるよ。',
start(api){
  const KEYS=['tomato','mushroom','onion','egg','carrot','potato','lemon','strawberry','banana','sausage','apple','shrimp','corn','cheese'];
  const PX=180,PY=246,PR=88;let target,tray,placed=[],showT=0,wrongT=0,bakeT=0;
  const cell=i=>[14+(i%2)*170,360+Math.floor(i/2)*64,162,56];
  function setQ(){target=api.Q.word();const ch=api.Q.choices(target,6),fs=api.shuffle(KEYS);tray=ch.map((w,i)=>({w,f:api.D.food[fs[i]]}));api.say(target.en)}
  setQ();
  return{
    update(dt){if(wrongT>0){wrongT-=dt;if(wrongT<=0)setQ()}if(bakeT>0){bakeT-=dt;if(bakeT<=0){placed=[];setQ()}}},
    tap(x,y){if(wrongT>0||bakeT>0)return;if(y<HUD+70){api.say(target.en);return}
      for(let i=0;i<6;i++){const c=cell(i);if(x>c[0]&&x<c[0]+c[2]&&y>c[1]&&y<c[1]+c[3]){
        if(tray[i].w===target){api.right(target,c[0]+c[2]/2,c[1],10);api.float(PX,PY-PR-14,target.en+' ＝ '+target.ja,'#fff',16);
          for(let k=0;k<3;k++){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*62;placed.push({f:tray[i].f,x:PX+Math.cos(a)*d,y:PY+Math.sin(a)*d,r:Math.random()*6})}
          if(placed.length>=12){api.add(10);api.float(PX,PY,'ピザ かんせい！ +10','#ffe14a',20);api.sfx.win();bakeT=1.2}else setQ()}
        else{api.wrong(target,c[0]+c[2]/2,c[1]+c[3]/2);wrongT=1.6}
        return}}},
    draw(g){A.drawBg(g,'wood');
      EK.cookCard(g,api,'LISTEN',api.soundOn?'♪ きこえた ことばを のせよう':target.ja,api.soundOn?19:24,'タップで もういちど きく');
      A.plate(g,PX,PY+2,PR+12);A.pizza(g,PX,PY,PR);placed.forEach(p=>A.draw(g,p.f.k,p.x,p.y,36,p.r));
      api.txt(g,'のせた かず '+(placed.length/3)+' / 4',PX,PY+PR+20,13,'#4a3418','center');
      tray.forEach((o,i)=>{const c=cell(i),ok=wrongT>0&&o.w===target;g.fillStyle='rgba(0,0,0,.25)';A.rr(g,c[0],c[1]+4,c[2],c[3],12);g.fill();g.fillStyle=ok?'#1f9d55':'#fffdf6';A.rr(g,c[0],c[1],c[2],c[3],12);g.fill();
        A.draw(g,o.f.k,c[0]+26,c[1]+c[3]/2,44);fitTxt(g,api,o.w.en,c[0]+100,c[1]+c[3]/2+1,19,112,ok?'#fff':'#22263a')});
      if(wrongT>0)api.txt(g,'正かいは '+target.en+'（'+target.ja+'）',180,H-42,15,'#4a3418','center');
    }};
}});
})();
