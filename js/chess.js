/* 8 チェス：ルール一式（キャスリング・アンパッサン・昇格）＋コンピューター */
(function(){
'use strict';
const A=EK.A,U=EK.util,W=U.W,H=U.H;
const NAME={P:['Pawn','ポーン'],N:['Knight','ナイト'],B:['Bishop','ビショップ'],R:['Rook','ルーク'],Q:['Queen','クイーン'],K:['King','キング']};
const VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8,sideOf=p=>p===' '?null:(p<'a'?'w':'b'),opp=s=>s==='w'?'b':'w';
const INIT='rnbqkbnrpppppppp'+' '.repeat(32)+'PPPPPPPPRNBQKBNR';
function attacked(b,sq,by){const r=sq>>3,c=sq&7,n=by==='w'?'N':'n',k=by==='w'?'K':'k',p=by==='w'?'P':'p';
  for(const d of KN){if(inb(r+d[0],c+d[1])&&b[(r+d[0])*8+c+d[1]]===n)return true}
  for(const d of KG){if(inb(r+d[0],c+d[1])&&b[(r+d[0])*8+c+d[1]]===k)return true}
  const pr=by==='w'?r+1:r-1;for(const dc of[-1,1]){if(inb(pr,c+dc)&&b[pr*8+c+dc]===p)return true}
  for(const d of KG){const diag=d[0]!==0&&d[1]!==0;let rr=r+d[0],cc=c+d[1];while(inb(rr,cc)){const q=b[rr*8+cc];if(q!==' '){if(sideOf(q)===by){const T=q.toUpperCase();if(T==='Q'||(diag?T==='B':T==='R'))return true}break}rr+=d[0];cc+=d[1]}}
  return false}
function gen(S){const b=S.b,me=S.turn,ms=[];
  for(let f=0;f<64;f++){const p=b[f];if(p===' '||sideOf(p)!==me)continue;const r=f>>3,c=f&7,T=p.toUpperCase();
    if(T==='P'){const d=me==='w'?-1:1,st=me==='w'?6:1;
      if(inb(r+d,c)&&b[(r+d)*8+c]===' '){ms.push({f,t:(r+d)*8+c});if(r===st&&b[(r+2*d)*8+c]===' ')ms.push({f,t:(r+2*d)*8+c})}
      for(const dc of[-1,1]){if(!inb(r+d,c+dc))continue;const t=(r+d)*8+c+dc,q=b[t];if((q!==' '&&sideOf(q)!==me)||t===S.ep)ms.push({f,t})}}
    else if(T==='N'||T==='K'){for(const d of(T==='N'?KN:KG)){const rr=r+d[0],cc=c+d[1];if(!inb(rr,cc))continue;const q=b[rr*8+cc];if(q===' '||sideOf(q)!==me)ms.push({f,t:rr*8+cc})}
      if(T==='K'){const home=me==='w'?60:4,o=opp(me),R=me==='w'?'R':'r';
        if(f===home){if(S.cr.indexOf(me==='w'?'K':'k')>=0&&b[home+1]===' '&&b[home+2]===' '&&b[home+3]===R&&!attacked(b,home,o)&&!attacked(b,home+1,o))ms.push({f,t:home+2});
          if(S.cr.indexOf(me==='w'?'Q':'q')>=0&&b[home-1]===' '&&b[home-2]===' '&&b[home-3]===' '&&b[home-4]===R&&!attacked(b,home,o)&&!attacked(b,home-1,o))ms.push({f,t:home-2})}}}
    else{for(const d of KG){const diag=d[0]!==0&&d[1]!==0;if((T==='B'&&!diag)||(T==='R'&&diag))continue;let rr=r+d[0],cc=c+d[1];while(inb(rr,cc)){const q=b[rr*8+cc];if(q===' ')ms.push({f,t:rr*8+cc});else{if(sideOf(q)!==me)ms.push({f,t:rr*8+cc});break}rr+=d[0];cc+=d[1]}}}}
  return ms}
function apply(S,m){const b=S.b.slice(),p=b[m.f],T=p.toUpperCase();let ep=-1,cr=S.cr;b[m.t]=p;b[m.f]=' ';
  if(T==='P'){if(m.t===S.ep&&S.ep>=0)b[m.t+(S.turn==='w'?8:-8)]=' ';if(Math.abs(m.t-m.f)===16)ep=(m.f+m.t)/2;const tr=m.t>>3;if(tr===0||tr===7)b[m.t]=S.turn==='w'?'Q':'q'}
  if(T==='K'){if(m.t-m.f===2){b[m.t-1]=b[m.t+1];b[m.t+1]=' '}else if(m.f-m.t===2){b[m.t+1]=b[m.t-2];b[m.t-2]=' '}cr=cr.replace(S.turn==='w'?/[KQ]/g:/[kq]/g,'')}
  [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(x=>{if(m.f===x[0]||m.t===x[0])cr=cr.replace(x[1],'')});
  return{b,turn:opp(S.turn),cr,ep}}
const inCheck=S=>attacked(S.b,S.b.indexOf(S.turn==='w'?'K':'k'),opp(S.turn));
function legal(S){const me=S.turn,k=me==='w'?'K':'k';return gen(S).filter(m=>{const n=apply(S,m);return!attacked(n.b,n.b.indexOf(k),n.turn)})}
function evalB(b){let v=0;for(let i=0;i<64;i++){const p=b[i];if(p===' ')continue;const T=p.toUpperCase(),w=p<'a',r=i>>3,c=i&7;let x=VAL[T];const cen=7-Math.abs(c-3.5)-Math.abs(r-3.5);
  if(T==='N'||T==='B')x+=cen*5;else if(T==='P')x+=(w?6-r:r-1)*6+(c>1&&c<6?cen*2:0);else if(T==='Q')x+=cen;v+=w?x:-x}return v}
function search(S,d,al,be){const ms=legal(S);if(!ms.length)return inCheck(S)?-90000-d:0;if(d===0)return(S.turn==='w'?1:-1)*evalB(S.b);
  ms.sort((x,y)=>(S.b[y.t]!==' ')-(S.b[x.t]!==' '));let best=-1e9;for(const m of ms){const v=-search(apply(S,m),d-1,-be,-al);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best}
function bestMove(S,d,noise){let bm=null,bv=-1e9;for(const m of legal(S)){const v=-search(apply(S,m),d-1,-1e9,1e9)+Math.random()*noise;if(v>bv){bv=v;bm=m}}return bm}
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));
function moveText(S,m,n){const T=S.b[m.f].toUpperCase();let s;if(T==='K'&&Math.abs(m.t-m.f)===2)s='Castle';else{const cap=S.b[m.t]!==' '||(T==='P'&&m.t===S.ep);s=NAME[T][0]+(cap?' takes ':' to ')+sqn(m.t)}
  if(inCheck(n))s+=legal(n).length?'. Check!':'. Checkmate!';return s}
EK.chessEngine={INIT,legal,apply,inCheck,bestMove,gen};

EK.register({id:'chess',no:8,art:'i_chess',time:0,ownEnd:true,hud:false,stars:[50,150,300],modes:['cpu','2p'],twoP:'same',ownRival:true,
skill:'チェスの えいご・たんご クイズ',
how:'ふつうの チェスだよ。こまを タップして、行き先を タップ。うごかすたびに えいごで よみ上げるよ（Knight to f3 など）。「ヒント」と「まった」は たんごクイズに 正かいすると つかえる！',
start(api){
  let S={b:INIT.split(''),turn:'w',cr:'KQkq',ep:-1},hist=[],sel=-1,targets=[],log=[],over=null,thinking=false,hint=null,quiz=null,lastMove=null,plies=0,chk=false,dead=false;
  const two=api.mode==='2p',BX=8,BY=112,CS=43,depth=[1,2,3][api.cpu],noise=[70,15,4][api.cpu];
  const HB=[16,548,160,52],UB=[184,548,160,52],qb=i=>[36,286+i*60,288,50],QC=[110,470,140,44];
  const inR=(x,y,r)=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];
  function fin(){if(dead)return;
    if(two)api.finish({scores:[over==='w'?1:0,over==='b'?1:0],title:over==='draw'?'Draw ひきわけ！':(over==='w'?'White（しろ）':'Black（くろ）')+'の かち！'});
    else api.finish({score:over==='w'?300:over==='draw'?150:60,win:over==='w',title:over==='w'?'Checkmate! かち！':over==='draw'?'Draw ひきわけ':'まけ… また ちょうせん！',sub:plies+'手の しょうぶ'})}
  function doMove(m){hist.push({S,lastMove,log:log.slice(),plies});const n=apply(S,m),text=moveText(S,m,n);log.push((S.turn==='w'?'White: ':'Black: ')+text);api.say(text.replace(/([a-h])([1-8])/,'$1 $2'));
    S=n;lastMove=m;sel=-1;targets=[];hint=null;plies++;chk=inCheck(S);api.sfx.tap();
    const ms=legal(S);if(!ms.length)over=chk?opp(S.turn):'draw';else if(plies>=240||S.b.every(p=>p===' '||p==='K'||p==='k'))over='draw';
    if(over){setTimeout(fin,2000);return}
    if(!two&&S.turn==='b'){thinking=true;setTimeout(()=>{if(dead)return;const mv=bestMove(S,depth,noise);thinking=false;if(mv)doMove(mv)},500)}}
  function openQuiz(kind){const q=api.Q.word();quiz={kind,q,ch:api.Q.choices(q,3)};api.say(q.en)}
  return{
    destroy(){dead=true},
    update(){},
    tap(x,y){if(over||thinking)return;
      if(quiz){if(inR(x,y,QC)){quiz=null;return}
        for(let i=0;i<3;i++)if(inR(x,y,qb(i))){const ok=quiz.ch[i]===quiz.q,kind=quiz.kind;
          if(ok){api.right(quiz.q,180,250,0);if(kind==='hint')hint=bestMove(S,2,0);else{const k=two?1:2;let h;for(let j=0;j<k&&hist.length;j++)h=hist.pop();if(h){S=h.S;lastMove=h.lastMove;log=h.log;plies=h.plies;chk=inCheck(S);sel=-1;targets=[]}}}
          else{api.wrong(quiz.q,180,250);api.float(180,210,'ざんねん！ もういちど ちょうせん','#fff',15)}
          quiz=null;return}
        return}
      const c=Math.floor((x-BX)/CS),r=Math.floor((y-BY)/CS);
      if(inb(r,c)){const sq=r*8+c,mv=targets.find(m=>m.t===sq);
        if(sel>=0&&mv){doMove(mv);return}
        if(S.b[sq]!==' '&&sideOf(S.b[sq])===S.turn){sel=sq;targets=legal(S).filter(m=>m.f===sq);api.sfx.pop()}else{sel=-1;targets=[]}
        return}
      if(inR(x,y,HB))openQuiz('hint');else if(inR(x,y,UB)&&hist.length>=(two?1:2))openQuiz('undo')},
    draw(g){g.fillStyle=A.lg(g,0,0,0,H,['#27324f','#131a2c']);g.fillRect(0,0,W,H);
      api.txt(g,'Chess',14,24,22,'#fff');
      api.txt(g,over?(over==='draw'?'Draw':'Checkmate!'):thinking?'CPU is thinking…':(two?(S.turn==='w'?'White の ばん':'Black の ばん'):'Your turn')+(chk?'  Check!':''),304,24,15,chk||over?'#ffd24a':'#a9c4ff','right');
      const L=log.slice(-2);L.forEach((s,i)=>api.txt(g,s,14,62+i*24,i===L.length-1?16:14,i===L.length-1?'#fff':'#8fa2c8'));
      if(!L.length)api.txt(g,'White（しろ）から スタート！',14,74,15,'#8fa2c8');
      g.fillStyle='#0b0f1a';A.rr(g,BX-4,BY-4,CS*8+8,CS*8+8,6);g.fill();
      for(let i=0;i<64;i++){const r=i>>3,c=i&7,x=BX+c*CS,y=BY+r*CS;g.fillStyle=(r+c)%2?'#b58863':'#f0d9b5';g.fillRect(x,y,CS,CS);
        if(lastMove&&(i===lastMove.f||i===lastMove.t)){g.fillStyle='rgba(255,221,74,.45)';g.fillRect(x,y,CS,CS)}
        if(hint&&(i===hint.f||i===hint.t)){g.fillStyle='rgba(61,220,132,.6)';g.fillRect(x,y,CS,CS)}
        if(i===sel){g.fillStyle='rgba(60,130,255,.5)';g.fillRect(x,y,CS,CS)}
        if(c===0)api.txt(g,String(8-r),x+3,y+8,9,(r+c)%2?'#f0d9b5':'#8a6240');if(r===7)api.txt(g,'abcdefgh'[c],x+CS-8,y+CS-7,9,(r+c)%2?'#f0d9b5':'#8a6240')}
      for(let i=0;i<64;i++){const p=S.b[i];if(p===' ')continue;A.piece(g,p.toUpperCase(),p<'a',BX+(i&7)*CS+CS/2,BY+(i>>3)*CS+CS/2,CS*1.08)}
      targets.forEach(m=>{const x=BX+(m.t&7)*CS+CS/2,y=BY+(m.t>>3)*CS+CS/2;if(S.b[m.t]===' '){g.fillStyle='rgba(20,30,50,.4)';A.ell(g,x,y,7,7);g.fill()}else{g.strokeStyle='rgba(229,72,77,.9)';g.lineWidth=4;g.beginPath();g.arc(x,y,CS/2-4,0,Math.PI*2);g.stroke()}});
      if(sel>=0){const T=S.b[sel].toUpperCase();api.txt(g,NAME[T][0]+'（'+NAME[T][1]+'）',180,492,20,'#fff','center')}else api.txt(g,'こまを タップ → 行き先を タップ',180,492,14,'#8fa2c8','center');
      api.txt(g,'ヒント・まったは クイズに 正かいで つかえる',180,524,12,'#8fa2c8','center');
      EK.uiButton(g,api,HB[0],HB[1],HB[2],HB[3],'Hint（ヒント）','#1f7a4d','#fff',16);
      EK.uiButton(g,api,UB[0],UB[1],UB[2],UB[3],'Undo（まった）',hist.length>=(two?1:2)?'#3a4a78':'#2a3350','#fff',16);
      if(over){g.fillStyle='rgba(11,15,26,.7)';A.rr(g,40,BY+130,280,84,16);g.fill();api.txt(g,over==='draw'?'Draw':'Checkmate!',180,BY+160,30,'#ffd24a','center');api.txt(g,over==='draw'?'ひきわけ':(over==='w'?'White':'Black')+' の かち',180,BY+192,16,'#fff','center')}
      if(quiz){g.fillStyle='rgba(11,15,26,.72)';g.fillRect(0,0,W,H);g.fillStyle='#fffdf6';A.rr(g,20,170,320,356,18);g.fill();
        api.txt(g,'Quiz!　正かいで '+(quiz.kind==='hint'?'ヒント':'まった'),180,196,15,'#b0391f','center');api.txt(g,quiz.q.en,180,244,32,'#22263a','center');
        for(let i=0;i<3;i++){const b=qb(i);g.fillStyle='#1f2a44';A.rr(g,b[0],b[1],b[2],b[3],12);g.fill();api.txt(g,quiz.ch[i].ja,180,b[1]+b[3]/2+1,quiz.ch[i].ja.length>11?14:17,'#fff','center')}
        g.fillStyle='#e9e2d3';A.rr(g,QC[0],QC[1],QC[2],QC[3],12);g.fill();api.txt(g,'とじる',180,QC[1]+QC[3]/2+1,16,'#22263a','center')}
    }};
}});
})();
