/* 料理ゲーム 5種：バーガータワー／フライパンキャッチ／じゅうじゅうクッキング／おすしレーン／ピザトッピング */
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

/* 1 バーガータワー */
EK.register({id:'burger',no:1,art:'i_burger',time:60,stars:[70,150,240],modes:['solo','cpu','2p'],twoP:'turn',
skill:'たんご：食べものの 名前',
how:'えいごで ちゅうもんが 出るよ。その ぐざいが タワーの ま上に 来たら 画面を タップ！ まん中に のせるほど 高とく点。ずれて かたむくと くずれるよ。',
start(api){
  const KEYS=['tomato','cheese','lettuce','meat','egg','bacon','onion','cucumber','mushroom','fish'];
  const baseX=180,groundY=604,beltY=158,LW=104,GAP=120,LOOP=480;
  let stack=[],belt=[],target=null,t=0,drop=null,cam=0,fallen=[];
  const sway=i=>Math.sin(t*1.7)*i*.8;
  const hSum=()=>stack.reduce((a,p)=>a+A.LH[p.k],0);
  const topY=()=>groundY-20-hSum();
  const topX=()=>stack.length?stack[stack.length-1].x+sway(stack.length):baseX;
  const fresh=()=>{let f,n=0;do{f=api.Q.food(KEYS)}while(belt.some(b=>b.f===f)&&++n<20);return f};
  function setTarget(){let c=belt.filter(b=>b.f!==target&&b.x<430);if(!c.length)c=belt.filter(b=>b.f!==target);target=c[api.rand(c.length)].f;api.say(target.en)}
  for(let i=0;i<4;i++)belt.push({x:30+i*GAP,f:null});belt.forEach(b=>b.f=fresh());setTarget();
  return{
    update(dt){t+=dt;const v=78+Math.min(stack.length,14)*6;
      belt.forEach(b=>{b.x-=v*dt;if(b.x<-50)b.x+=LOOP});
      cam+=(Math.max(0,hSum()-230)-cam)*Math.min(1,dt*5);
      if(drop){drop.vy+=1500*dt;drop.y+=drop.vy*dt;const h=A.LH[drop.f.k],landY=topY()+cam-h;
        if(drop.y>=landY){const dx=drop.x-topX();
          if(Math.abs(dx)>46){fallen.push({k:drop.f.k,x:drop.x,y:landY,vx:Math.sign(dx)*90,vy:-120});api.sfx.ng();api.float(drop.x,landY-20,'おしい！','#fff')}
          else{const n=stack.length+1;stack.push({k:drop.f.k,x:drop.x-sway(n)});const pts=10+Math.round(10*(1-Math.abs(dx)/46));api.right(target,drop.x,landY-8,pts);api.float(drop.x,landY-34,target.ja,'#fff',16);
            const avg=stack.reduce((a,p)=>a+p.x,0)/stack.length-baseX;
            if(stack.length>=3&&Math.abs(avg)>27){let y=groundY-20+cam;stack.forEach(p=>{y-=A.LH[p.k];fallen.push({k:p.k,x:p.x,y,vx:Math.sign(avg)*(60+Math.random()*120),vy:-80-Math.random()*160})});stack=[];api.shake();api.sfx.ng();api.float(180,380,'くずれた！','#ff9a8a',26)}}
          drop=null;setTarget()}}
      fallen=fallen.filter(f=>{f.vy+=1000*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;return f.y<700});
    },
    tap(x,y){if(y<HUD+70){api.say(target.en);return}if(drop)return;
      const tx=topX();let it=null,best=62;belt.forEach(b=>{const d=Math.abs(b.x-tx);if(d<best){best=d;it=b}});
      if(!it){api.sfx.tap();api.float(tx,beltY+50,'まだだよ','#fff',15);return}
      if(it.f!==target){api.wrong(target,it.x,beltY);api.float(it.x,beltY+44,'これは '+it.f.en,'#fff',15);return}
      drop={f:it.f,x:it.x,y:beltY,vy:0};it.x+=LOOP;it.f=null;it.f=fresh();api.sfx.pop()},
    end(){api.add(stack.length*5);return{}},
    draw(g){A.drawBg(g,'kitchen');
      g.fillStyle='#2b2f3a';g.fillRect(0,beltY-38,W,76);g.fillStyle='#3d4352';for(let x=-(t*90%40);x<W;x+=40)g.fillRect(x,beltY-38,20,76);
      g.fillStyle='rgba(255,255,255,.12)';g.fillRect(0,beltY-38,W,5);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,beltY+34,W,6);
      belt.forEach(b=>{A.plate(g,b.x,beltY,32);A.draw(g,b.f.k,b.x,beltY,56)});
      const tx=topX(),ty=topY()+cam;g.setLineDash([5,7]);g.strokeStyle='rgba(34,38,58,.45)';g.lineWidth=2;g.beginPath();g.moveTo(tx,beltY+44);g.lineTo(tx,ty-4);g.stroke();g.setLineDash([]);
      g.fillStyle='rgba(34,38,58,.6)';g.beginPath();g.moveTo(tx-8,beltY+44);g.lineTo(tx+8,beltY+44);g.lineTo(tx,beltY+56);g.fill();
      g.save();g.translate(0,cam);g.fillStyle='rgba(0,0,0,.25)';A.ell(g,baseX,groundY+10,84,9);g.fill();g.fillStyle=A.lg(g,0,groundY,0,groundY+12,['#ffffff','#d9d5ca']);A.rr(g,baseX-80,groundY,160,10,5);g.fill();A.layer(g,'bunB',baseX,groundY-20,LW);let y=groundY-20;stack.forEach((p,i)=>{y-=A.LH[p.k];A.layer(g,p.k,p.x+sway(i+1),y,LW)});g.restore();
      if(drop)A.layer(g,drop.f.k,drop.x,drop.y,LW);
      fallen.forEach(f=>A.layer(g,f.k,f.x,f.y,LW));
      card(g,api,'ORDER',target.en,30,'タップで もういちど きく');
      api.txt(g,'たかさ '+stack.length+' だん',12,H-14,14,'#4a3418');
    }};
}});

/* 2 フライパンキャッチ */
EK.register({id:'catch',no:2,art:'i_pan',time:60,stars:[60,130,200],modes:['solo','cpu','2p'],twoP:'turn',tilt:true,
skill:'たんご：食べものの 名前',
how:'えいごで 言われた 食べものだけを フライパンで キャッチ！ スマホを かたむけるか、ゆびで なぞって フライパンを うごかそう。ちがうものを とると まちがい。',
start(api){
  const pan={x:180,y:566,tx:180};let items=[],target=null,spT=.3,caught=[];
  function setTarget(){let f;do{f=api.Q.food()}while(f===target);target=f;api.say(f.en)}
  setTarget();
  return{
    update(dt){const tl=api.tilt();if(tl)pan.x+=tl.x*480*dt;else pan.x+=(pan.tx-pan.x)*Math.min(1,dt*14);pan.x=clamp(pan.x,52,308);
      spT-=dt;if(spT<=0){spT=Math.max(.5,.95-api.el*.006);const has=items.some(i=>i.f===target),isT=Math.random()<(has?.3:.6);
        items.push({f:isT?target:api.Q.food(),x:34+Math.random()*292,y:HUD+74,vy:120+api.el*1.6+Math.random()*40,r:Math.random()*6,vr:(Math.random()-.5)*3})}
      items=items.filter(it=>{it.y+=it.vy*dt;it.r+=it.vr*dt;
        if(it.y>pan.y-24&&it.y<pan.y+4&&Math.abs(it.x-pan.x)<46){
          if(it.f===target){api.right(target,it.x,pan.y-34,10);api.float(it.x,pan.y-60,target.ja,'#fff',16);caught.push({f:it.f,life:.5});setTarget()}
          else{api.wrong(target,it.x,pan.y-34);api.float(it.x,pan.y-62,'これは '+it.f.en,'#fff',15)}
          return false}
        return it.y<H+40});
      caught=caught.filter(c=>(c.life-=dt)>0);
    },
    tap(x,y){if(y<HUD+70){api.say(target.en);return}pan.tx=x},drag(x){pan.tx=x},
    draw(g){A.drawBg(g,'kitchen');
      items.forEach(it=>A.draw(g,it.f.k,it.x,it.y,58,it.r));
      caught.forEach(c=>{g.globalAlpha=c.life*2;A.draw(g,c.f.k,pan.x-8,pan.y-22,44);g.globalAlpha=1});
      g.save();g.translate(pan.x,pan.y);A.panSide(g,1);g.restore();
      card(g,api,'CATCH',target.en,30,'タップで もういちど きく');
    }};
}});

/* 3 じゅうじゅうクッキング */
EK.register({id:'cook',no:3,art:'i_cook',time:70,stars:[80,160,240],modes:['solo','cpu','2p'],twoP:'turn',tilt:true,
skill:'たんご・リスニング：Cook the ～',
how:'「Cook the fish!」のように ちゅうもんが 出るよ。フライパンを うごかして、その 食べものを 火の上に のせて やこう。メーターが みどりの うちに 食べものを タップして できあがり！ やきすぎると こげるよ。',
start(api){
  const KEYS=['meat','fish','egg','bacon','sausage','shrimp','mushroom','corn','potato','onion'];
  const B={x:180,y:372},pan={x:180,y:330,r:104},OFF=[[0,-58],[-50,29],[50,29]];
  let slots=[],order=api.rand(3),t=0,down=null,steam=[];
  function fresh(i){let f;do{f=api.Q.food(KEYS)}while(slots.some((s,j)=>j!==i&&s&&s.f===f));slots[i]={f,cook:0}}
  for(let i=0;i<3;i++)fresh(i);
  const line=()=>'Cook the '+slots[order].f.en+'!';
  function nextOrder(){const c=[0,1,2].filter(i=>i!==order).sort((a,b)=>slots[a].cook-slots[b].cook);order=c[0];api.say(line())}
  api.say(line());
  const P=i=>[pan.x+OFF[i][0],pan.y+OFF[i][1]];
  function serve(x,y){let i=-1;for(let k=0;k<3;k++){const p=P(k);if(Math.hypot(p[0]-x,p[1]-y)<38)i=k}
    if(i<0){if(y<HUD+70)api.say(line());return}
    const s=slots[i],p=P(i);
    if(i!==order){api.wrong(slots[order].f,p[0],p[1]);api.float(p[0],p[1]-44,'これは '+s.f.en,'#fff',15);return}
    if(s.cook<.65){api.sfx.tap();api.float(p[0],p[1]-44,'まだ raw（なま）','#fff',15);return}
    const pts=s.cook<=1?20+Math.round(10*(1-Math.abs(s.cook-.82)/.18)):8;
    api.right(s.f,p[0],p[1]-10,pts);api.float(p[0],p[1]-46,s.cook<=1?'Good! '+s.f.ja:'ちょっと こげた…','#fff',15);
    fresh(i);nextOrder()}
  return{
    update(dt){t+=dt;const tl=api.tilt();if(tl){pan.x+=tl.x*300*dt;pan.y+=tl.y*300*dt}
      pan.x=clamp(pan.x,84,276);pan.y=clamp(pan.y,250,500);
      slots.forEach((s,i)=>{const p=P(i),d=Math.hypot(p[0]-B.x,p[1]-B.y);
        if(d<44){s.cook+=dt*.3*(1-d/110);if(Math.random()<dt*8)steam.push({x:p[0]+(Math.random()-.5)*24,y:p[1]-10,life:1})}
        if(s.cook>1.15){api.float(p[0],p[1]-40,'burnt… こげた！','#ffb0a0',16);api.add(-5);api.sfx.ng();fresh(i);if(i===order)api.say(line())}});
      steam=steam.filter(s=>{s.y-=40*dt;return(s.life-=dt)>0});
    },
    tap(x,y){down={x,y,t:api.el,px:pan.x,py:pan.y,moved:0}},
    drag(x,y){if(!down)return;down.moved=Math.max(down.moved,Math.hypot(x-down.x,y-down.y));if(!api.tilt()){pan.x=down.px+x-down.x;pan.y=down.py+y-down.y}},
    up(x,y){if(down&&down.moved<12&&api.el-down.t<.6)serve(down.x,down.y);down=null},
    draw(g){A.drawBg(g,'stove');
      g.fillStyle='#0c0d10';A.ell(g,B.x,B.y,70,70);g.fill();g.strokeStyle='#4a4f5a';g.lineWidth=5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(B.x+Math.cos(i*Math.PI/4)*74,B.y+Math.sin(i*Math.PI/4)*74);g.lineTo(B.x-Math.cos(i*Math.PI/4)*74,B.y-Math.sin(i*Math.PI/4)*74);g.stroke()}
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;A.flame(g,B.x+Math.cos(a)*40,B.y+Math.sin(a)*40+6,11,t+i)}
      A.pan(g,pan.x,pan.y,pan.r,.75);
      g.save();A.ell(g,pan.x,pan.y,pan.r*.9,pan.r*.9);g.clip();g.fillStyle=A.rg(g,B.x,B.y,B.x,B.y,60,['rgba(255,110,30,.6)','rgba(255,60,10,.25)','rgba(255,60,10,0)']);A.ell(g,B.x,B.y,60,60);g.fill();g.restore();
      slots.forEach((s,i)=>{const p=P(i);A.draw(g,s.f.k,p[0],p[1],62);
        if(s.cook>.8){g.fillStyle='rgba(30,12,4,'+clamp((s.cook-.8)*1.4,0,.55)+')';A.ell(g,p[0],p[1],24,22);g.fill()}
        const a0=-Math.PI/2,full=Math.PI*2,R=37;g.lineWidth=6;g.lineCap='butt';
        g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.arc(p[0],p[1],R,0,full);g.stroke();
        g.strokeStyle='#3ddc84';g.beginPath();g.arc(p[0],p[1],R,a0+full*.65/1.15,a0+full*1/1.15);g.stroke();
        g.strokeStyle='#e5484d';g.beginPath();g.arc(p[0],p[1],R,a0+full*1/1.15,a0+full);g.stroke();
        const a=a0+full*clamp(s.cook/1.15,0,1);g.fillStyle='#fff';A.ell(g,p[0]+Math.cos(a)*R,p[1]+Math.sin(a)*R,6,6);g.fill();g.strokeStyle='#22263a';g.lineWidth=2;g.stroke();
        api.txt(g,s.cook<.65?'raw':s.cook<=1?'good!':'too much',p[0],p[1]+52,12,s.cook<.65?'#cfd6e6':s.cook<=1?'#7dffb0':'#ff9a8a','center')});
      steam.forEach(s=>{g.fillStyle='rgba(255,255,255,'+s.life*.25+')';A.ell(g,s.x,s.y,7+(1-s.life)*8,7+(1-s.life)*8);g.fill()});
      card(g,api,'ORDER',line(),26,'タップで もういちど きく');
      api.txt(g,api.tilt()?'かたむけて うごかす／食べものを タップで できあがり':'なぞって うごかす／食べものを タップで できあがり',180,H-16,12,'#cfd6e6','center');
    }};
}});

/* 4 おすしレーン（語順） */
EK.register({id:'sushi',no:4,art:'i_sushi',time:75,stars:[50,110,170],modes:['solo','cpu','2p'],twoP:'turn',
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
    update(dt){if(doneT>0){doneT-=dt;if(doneT<=0)setQ();return}off+=(40+api.el*.3)*dt;plates.forEach(p=>p.shake=Math.max(0,p.shake-dt))},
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

/* 5 ピザトッピング（リスニング） */
EK.register({id:'pizza',no:5,art:'i_pizza',time:75,stars:[45,100,160],modes:['solo','cpu','2p'],twoP:'turn',
skill:'リスニング：数と 食べもの',
how:'えいごの ちゅうもんを よく 聞いて、言われた ぐざいを 言われた 数だけ ピザに のせよう。できたら「Cook!」を タップ。カードを タップすると もういちど 聞けるよ。',
start(api){
  const KEYS=['tomato','mushroom','onion','egg','carrot','potato','lemon','strawberry','banana','sausage','apple'];
  const PX=180,PY=268,PR=100;let q,tray,placed,showT=0,ok=null;
  const cell=i=>[16+(i%3)*112,386+Math.floor(i/3)*72,104,64];
  function setQ(){const two=api.course===3&&Math.random()<.5,fs=api.shuffle(KEYS).slice(0,6).map(k=>api.D.food[k]);
    const needs=[{f:fs[0],n:1+api.rand(two?4:6)}];if(two)needs.push({f:fs[1],n:1+api.rand(4)});
    const ph=o=>api.D.nums[o.n]+' '+(o.n===1?o.f.en:o.f.pl);let en;
    if(two)en='Put '+ph(needs[0])+' and '+ph(needs[1])+' on the pizza.';
    else{const p=ph(needs[0]);en=['Put '+p+' on the pizza.','Can I have '+p+'?',p.charAt(0).toUpperCase()+p.slice(1)+', please.'][api.rand(3)]}
    q={needs,en,ja:'ピザに '+needs.map(o=>o.f.ja+'を '+o.n+'こ').join('、')};tray=api.shuffle(fs);placed=[];ok=null;api.say(en)}
  setQ();
  function submit(){const cnt={};placed.forEach(p=>cnt[p.f.k]=(cnt[p.f.k]||0)+1);
    ok=q.needs.every(o=>cnt[o.f.k]===o.n)&&Object.keys(cnt).length===q.needs.length;
    const item={en:q.en,ja:q.ja};if(ok)api.right(item,PX,PY,q.needs.length>1?25:15);else api.wrong(item,PX,PY);showT=ok?1.6:3}
  return{
    update(dt){if(showT>0){showT-=dt;if(showT<=0)setQ()}},
    tap(x,y){if(showT>0)return;if(y<HUD+70){api.say(q.en);return}
      for(let i=0;i<6;i++){const c=cell(i);if(x>c[0]&&x<c[0]+c[2]&&y>c[1]&&y<c[1]+c[3]){if(placed.length<16){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*70;placed.push({f:tray[i],x:PX+Math.cos(a)*d,y:PY+Math.sin(a)*d,r:Math.random()*6});api.sfx.pop()}return}}
      if(y>536&&y<592){if(x<120){placed=[];api.sfx.tap()}else submit()}},
    draw(g){A.drawBg(g,'wood');
      if(ok==null)card(g,api,'LISTEN',api.soundOn?'♪ よく きいてね':q.en,api.soundOn?22:16,'タップで もういちど きく');
      else card(g,api,ok?'せいかい！':'こたえ',q.en,16,q.ja);
      A.plate(g,PX,PY+2,PR+14);A.pizza(g,PX,PY,PR);
      placed.forEach(p=>A.draw(g,p.f.k,p.x,p.y,40,p.r));
      if(ok!=null){g.fillStyle='rgba(16,19,28,.72)';A.rr(g,PX-96,PY-30,192,60,16);g.fill();api.txt(g,ok?'Yummy!':'Oops…',PX,PY+2,36,ok?'#7dffb0':'#ffb0a0','center')}
      tray.forEach((f,i)=>{const c=cell(i),n=placed.filter(p=>p.f===f).length;g.fillStyle='rgba(0,0,0,.25)';A.rr(g,c[0],c[1]+4,c[2],c[3],12);g.fill();g.fillStyle='#fffdf6';A.rr(g,c[0],c[1],c[2],c[3],12);g.fill();A.draw(g,f.k,c[0]+c[2]/2-10,c[1]+c[3]/2,54);
        if(n){g.fillStyle='#d9361e';A.ell(g,c[0]+c[2]-20,c[1]+20,14,14);g.fill();api.txt(g,String(n),c[0]+c[2]-20,c[1]+21,16,'#fff','center')}});
      button(g,api,16,538,100,52,'クリア','#fffdf6','#22263a',16);button(g,api,124,538,220,52,'Cook!（やく）','#d9361e');
    }};
}});
})();
