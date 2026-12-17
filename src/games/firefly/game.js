  /* ===== 솔캣 반딧불 길 =====
     캔버스 논리 크기 800×840. 기획과 숫자: tools/specs/firefly.md
     ff.mode: idle(시작 전) → show(대장이 길을 보여 줌) → play(따라 잇기) → win(집까지 날아감) → show … 하트가 없으면 over.
     ff.fl = 꽃들, ff.path = 이을 꽃 번호(차례대로), ff.pos = 지금까지 이은 수. 틀리면 하트만 줄고 ff.pos는 그대로다 */
  S.firefly=S.firefly||{best:0};
  const ffCv=$('#ffCv'),ffX=ffCv.getContext('2d'),FFW=800,FFH=840,FFINK='#1b1a17';
  const FFS={x:158,y:676},FFHM={x:672,y:196};   /* 등불(출발), 집(도착) */
  const FFGAP=130,FFCLR=80,FFOK=56,FFNO=36,FFTAP=62,FFREST=.6,FFLIFE=3,FFPEEK=3,FFBACK=5;
  /* 단계표: [몇 단계부터, 들판의 꽃, 이을 꽃, 한 송이 보여 주는 시간(초)] */
  const FFLV=[[1,7,3,.7],[3,9,4,.65],[5,11,5,.6],[8,12,6,.55],[11,14,7,.5],[15,15,8,.45],[20,16,9,.4]];
  const FFC=['#ff8fb3','#ffd84a','#8fd0ff','#ffa45c','#c9a2ff','#ff7f7f','#9df0b8','#fff3d6'];
  const ff={mode:'idle',st:0,life:FFLIFE,peek:FFPEEK,fl:[],path:[],pos:0,t:0,clock:0,s:0,lit:0,out:0,hint:0,rest:0,bad:-1,badT:0,bright:0,heartT:0,drag:null,cur:-1,keys:false,fx:[],nb:false,endAt:-9};
  const ffRnd=(a,b)=>a+Math.random()*(b-a),ffLv=()=>FFLV.filter(l=>ff.st+1>=l[0]).pop(),ffD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const FFDPR=()=>Math.min(3,window.devicePixelRatio||1);
  let ffBg=null;
  const ffFit=()=>{const r=ffCv.getBoundingClientRect();if(!r.width)return;const d=FFDPR();ffCv.width=Math.round(r.width*d);ffCv.height=Math.round(r.height*d);ffX.setTransform(ffCv.width/FFW,0,0,ffCv.height/FFH,0,0);ffBg=null;};
  window.addEventListener('resize',ffFit);
  /* ---- 소리: 꽃마다 한 음씩 올라간다. 오르골(사용자가 후보 6개 중 고름) ---- */
  const FFN=[523.25,587.33,659.25,783.99,880,1046.5,1174.7,1318.5,1568];
  /* 오르골 한 음: [배음, 크기, 줄어드는 시간] */
  const ffBox=(f,t,v)=>{for(const [m,a,d] of [[2,1,.3],[6,.16,.1],[10.8,.05,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  const ffSnd=(k,n=0)=>{if(!cAudio())return;const t=cAC.currentTime,f=FFN[Math.min(n,8)];
    if(k==='note')ffBox(f,t,.26);
    if(k==='home')[0,2,3,5,7].forEach((i,j)=>ffBox(FFN[i],t+.15+j*.09,.19));
    if(k==='no'){tone(300,t,.16,'sine',.2,220);tone(230,t+.15,.2,'sine',.18,180);}
    if(k==='heart'){tone(784,t+.6,.14,'sine',.16);tone(1174.7,t+.72,.3,'sine',.16);}};
  /* ---- 글 ---- */
  const ffSay=()=>{$('#ffMsg').textContent=ff.mode==='over'?LT(`${ff.st}단계를 깼어요!`,`You cleared ${ff.st} ${ff.st===1?'stage':'stages'}!`)+(ff.nb?LT(' 새 최고 기록!',' New best!'):LT(' 빛나는 꽃이 원래 길이에요.',' The glowing flowers show the path.'))
    :ff.mode==='show'?LT('대장 반딧불이가 가는 길을 잘 봐요.','Watch where the leader firefly goes.')
    :ff.mode==='play'?(ff.hint>0?LT('앗, 반짝이는 꽃이 맞아요. 거기부터 이어요.','Oops, it is the blinking flower. Go on from there.'):LT('이제 같은 차례로 꽃을 이어요!','Now link the flowers in the same order!'))
    :ff.mode==='win'?LT('집에 도착! 정말 잘했어요.','Home safe! Well done.'):LT('시작을 누르면 길을 보여 줘요.','Press Start to see the path.');};
  const ffPaint=()=>{const on=ff.mode!=='idle'&&ff.mode!=='over';$('#ffScore').textContent=ff.st;$('#ffBestLine').textContent=S.firefly.best?LT(`최고 ${S.firefly.best}단계`,`Best ${S.firefly.best}`):'';
    $('#ffGo').textContent=on?LT('노는 중…','Playing…'):ff.mode==='over'?LT('다시 시작','Play again'):LT('시작','Start');$('#ffGo').disabled=on;
    $('#ffPeekT').textContent=LT(`길 다시 보기 (${ff.peek}번)`,`Show the path again (${ff.peek})`);$('#ffPeek').disabled=ff.mode!=='play'||!ff.peek;
    ffCv.setAttribute('aria-label',LT('밤 들판의 꽃들과 반딧불이, 등불을 든 솔캣','Flowers and fireflies in a night field, with Solcat holding a lantern'));};
  const ffMode=m=>{ff.mode=m;ff.t=0;ffPaint();ffSay();};
  LANGCB.push(()=>{ffPaint();ffSay();});
  /* ---- 들판 만들기 ---- */
  /* 점 p와 선분 ab 사이 거리 */
  const ffSeg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l)):0;return Math.hypot(p.x-a.x-dx*u,p.y-a.y-dy*u);};
  const ffTurn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  const ffCross=(a,b,c,d)=>ffTurn(a,b,c)*ffTurn(a,b,d)<0&&ffTurn(c,d,a)*ffTurn(c,d,b)<0;
  /* 꽃 자리: 서로 FFGAP 이상. 솔캣, 집, 연못 자리는 비운다 */
  const ffPlace=n=>{const p=[];for(let i=0;i<900&&p.length<n;i++){const q={x:ffRnd(62,738),y:ffRnd(236,772)};
    if(ffD(q,FFS)<130||q.x<190&&q.y>560||ffD(q,FFHM)<135||q.x<330&&q.y<300)continue;if(p.every(o=>ffD(o,q)>=FFGAP))p.push(q);}return p.length<n?null:p;};
  /* 길: 등불 → 꽃 m송이 → 집. 선 위에 다른 꽃이 없고(FFCLR), 길끼리 엇갈리지 않는다 */
  const ffRoute=(p,m)=>{let left=1500;const go=r=>{if(left--<0)return null;const a=r.length?p[r[r.length-1]]:FFS,pts=[FFS,...r.map(i=>p[i])];
      const free=(b,bi)=>p.every((o,i)=>i===bi||o===a||ffSeg(o,a,b)>=FFCLR)&&pts.every((q,i)=>i>=pts.length-2||!ffCross(q,pts[i+1],a,b));
      if(r.length===m)return ffD(a,FFHM)<340&&free(FFHM,-1)?r:null;
      for(const i of p.map((_,i)=>i).filter(i=>!r.includes(i)&&ffD(p[i],a)<310&&ffD(p[i],FFHM)<340+300*(m-1-r.length)).sort(()=>Math.random()-.5))if(free(p[i],i)){const q=go([...r,i]);if(q)return q;}
      return null;};return go([]);};
  const ffField=(n,m)=>{for(let i=0;i<300;i++){const p=ffPlace(n),r=p&&ffRoute(p,m);if(r)return {p,r};}return n>m?ffField(n-1,m):null;};
  const ffNew=()=>{const l=ffLv(),{p,r}=ffField(l[1],l[2]),o=Math.floor(Math.random()*8);ff.fl=p.map((q,i)=>({...q,c:FFC[(i+o)%8],k:i%3,ph:Math.random()*6,open:0,glow:0})).sort((a,b)=>a.y-b.y);
    ff.path=r.map(i=>ff.fl.findIndex(f=>f.x===p[i].x&&f.y===p[i].y));ff.pos=0;ff.s=0;ff.cur=-1;ff.hint=0;ff.bad=-1;ff.bright=0;ffShow();};
  const ffShow=()=>{ff.lit=0;ffMode('show');};
  const ffStart=()=>{if(ff.mode!=='idle'&&ff.mode!=='over')return;Object.assign(ff,{st:0,life:FFLIFE,peek:FFPEEK,fx:[],nb:false,drag:null,keys:false,rest:0,heartT:0});$('#ffGo').blur();sfx('start');ffNew();ffCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const ffPeek=()=>{if(ff.mode!=='play'||!ff.peek)return;ff.peek--;$('#ffPeek').blur();ff.hint=0;ffShow();};
  /* ---- 잇기 ---- */
  const ffSpark=(f,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=ffRnd(50,170);ff.fx.push({x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:ffRnd(.4,.8),r:ffRnd(3,6),c:f.c});}};
  /* 꽃 i를 골랐다. 이미 이은 꽃은 아무 일도 없다. 맞았으면 1, 틀렸으면 -1 */
  const ffPick=i=>{if(ff.mode!=='play'||ff.path.indexOf(i)>=0&&ff.path.indexOf(i)<ff.pos)return 0;
    if(i===ff.path[ff.pos]){ffSnd('note',ff.pos);ffSpark(ff.fl[i],9);ff.pos++;if(ff.hint>0){ff.hint=0;ffSay();}
      if(ff.pos===ff.path.length){ff.drag=null;ff.st++;ffSnd('home');if(ff.st%FFBACK===0&&ff.life<FFLIFE){ff.life++;ff.heartT=1.2;ffSnd('heart');}ffMode('win');}return 1;}
    if(ff.rest>0)return 0;
    ff.life--;ff.rest=FFREST;ff.bad=i;ff.badT=.5;ff.hint=1.5;ffSnd('no');ffSay();if(!ff.life)ffEnd();return -1;};
  const ffEnd=()=>{ff.drag=null;ff.hint=0;ff.endAt=ff.clock;ff.nb=ff.st>(S.firefly.best||0);if(ff.nb){S.firefly.best=ff.st;save();toast(LT(`✨ 새 최고 기록! ${ff.st}단계`,`✨ New best! ${ff.st}`));}
    setTimeout(()=>sfx(ff.nb?'perfect':'end'),450);ffMode('over');};
  /* 손가락이 a에서 b로 움직였다. 맞는 꽃은 넓게(FFOK), 틀린 꽃은 그림에 제대로 닿아야(FFNO) 센다.
     한 번 틀리면 맞는 꽃에 닿거나 손을 뗄 때까지 더 틀리지 않는다(d.safe) */
  const ffMove=b=>{const d=ff.drag;if(!d)return;const a={x:d.x,y:d.y};d.x=b.x;d.y=b.y;if(ff.mode!=='play')return;const L=ffD(a,b),n=Math.max(1,Math.ceil(L/12));
    for(let k=1;k<=n&&ff.drag&&ff.mode==='play';k++){const q={x:a.x+(b.x-a.x)*k/n,y:a.y+(b.y-a.y)*k/n};
      if(ffD(q,ff.fl[ff.path[ff.pos]])<FFOK){ffPick(ff.path[ff.pos]);d.safe=false;d.in=-1;continue;}
      const i=ff.fl.findIndex(f=>ffD(f,q)<FFNO);if(i>=0&&i!==d.in&&!d.safe&&ffPick(i)<0)d.safe=true;if(i>=0)d.in=i;else if(d.in>=0&&ffD(ff.fl[d.in],q)>FFOK)d.in=-1;}};
  const ffPt=e=>{const r=ffCv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*FFW,y:(e.clientY-r.top)/r.height*FFH};};
  ffCv.addEventListener('pointerdown',e=>{e.preventDefault();if(ff.mode==='idle'||ff.mode==='over'){if(ff.mode==='idle'||ff.clock-ff.endAt>1)ffStart();return;}
    if(ff.drag&&ff.drag.id!==e.pointerId)return;try{ffCv.setPointerCapture(e.pointerId);}catch{}const p=ffPt(e);ff.keys=false;
    const i=ff.fl.findIndex(f=>ffD(f,p)<FFTAP);ff.drag={...p,id:e.pointerId,in:i,safe:false};if(i>=0&&ffPick(i)<0&&ff.drag)ff.drag.safe=true;});
  ffCv.addEventListener('pointermove',e=>{if(ff.drag&&ff.drag.id===e.pointerId)ffMove(ffPt(e));});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])ffCv.addEventListener(k,e=>{if(ff.drag&&ff.drag.id===e.pointerId)ff.drag=null;});
  ffCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 키보드: 방향키로 그쪽에서 가장 가까운 꽃, 스페이스로 고르기 */
  const FFK={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  window.addEventListener('keydown',e=>{if($('#v-firefly').hidden||e.target.tagName==='BUTTON'&&e.key===' ')return;const v=FFK[e.key];
    if(e.key===' '){e.preventDefault();if(e.repeat)return;if(ff.mode==='idle'||ff.mode==='over')ffStart();else if(ff.cur>=0)ffPick(ff.cur);return;}
    if(!v||ff.mode!=='play'&&ff.mode!=='show')return;e.preventDefault();ff.keys=true;const c=ff.cur>=0?ff.fl[ff.cur]:ff.pos?ff.fl[ff.path[ff.pos-1]]:FFS;let best=1e9;const was=ff.cur;
    ff.fl.forEach((f,i)=>{const dx=f.x-c.x,dy=f.y-c.y,al=dx*v[0]+dy*v[1],sd=Math.abs(dx*v[1])+Math.abs(dy*v[0]);if(i===was||al<=10)return;const s=al+sd*1.8;if(s<best){best=s;ff.cur=i;}});});
  $('#ffGo').onclick=ffStart;$('#ffPeek').onclick=ffPeek;
  /* ---- 한 프레임 ---- */
  /* 지금까지 이은 길 위에서 s만큼 간 자리 */
  const ffLine=()=>[FFS,...ff.path.slice(0,ff.pos).map(i=>ff.fl[i]),...(ff.mode==='win'?[FFHM]:[])];
  const ffAlong=(P,s)=>{for(let i=1;i<P.length;i++){const l=ffD(P[i-1],P[i]);if(s<=l)return {x:P[i-1].x+(P[i].x-P[i-1].x)*s/l,y:P[i-1].y+(P[i].y-P[i-1].y)*s/l};s-=l;}return P[P.length-1];};
  const ffLen=P=>P.reduce((a,p,i)=>i?a+ffD(P[i-1],p):0,0);
  const FFLEAD=.6,FFHOLD=.35;
  const ffStep=dt=>{ff.t+=dt;for(const k of ['rest','badT','heartT'])if(ff[k]>0)ff[k]-=dt;if(ff.hint>0&&(ff.hint-=dt)<=0)ffSay();
    const P=ffLine(),L=ffLen(P);
    if(ff.mode==='show'){const tt=ffLv()[3],n=Math.min(ff.path.length,Math.floor((ff.t-FFLEAD)/tt));while(ff.lit<n){ffSnd('note',ff.lit);ffSpark(ff.fl[ff.path[ff.lit]],5);ff.lit++;}
      if(ff.t>FFLEAD+tt*(ff.path.length+1)+FFHOLD)ffMode('play');}
    else if(ff.mode==='win'){ff.s+=dt*820;if(ff.s>L-60)ff.bright=Math.min(1,ff.bright+dt*4);if(ff.s>L+FFBABY*34+60&&ff.t>1.5)ffNew();}
    if(ff.mode!=='win')ff.s=Math.min(L,ff.s+dt*900);
    ff.fl.forEach((f,i)=>{const q=ff.path.indexOf(i),done=q>=0&&q<ff.pos,seen=ff.mode==='show'&&q>=0&&q<ff.lit||ff.mode==='over'&&q>=0;const to=(a,b,v)=>a+(b-a)*Math.min(1,dt*v);
      f.open=to(f.open,done||ff.mode==='win'?1:0,12);f.glow=to(f.glow,done||seen?1:0,seen?16:9);});};
  const FFBABY=5;
  /* ---- 그리기 ---- */
  const ffGlowC={};
  const ffGlow=(x,c,px,py,r,a)=>{let g=ffGlowC[c];if(!g){g=ffGlowC[c]=document.createElement('canvas');g.width=g.height=128;const q=g.getContext('2d'),G=q.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,c);G.addColorStop(.35,c+'88');G.addColorStop(1,c+'00');q.fillStyle=G;q.fillRect(0,0,128,128);}
    const o=x.globalAlpha;x.globalAlpha=o*a;x.drawImage(g,px-r,py-r,r*2,r*2);x.globalAlpha=o;};
  const ffInk=(x,w=4)=>{x.lineWidth=w;x.strokeStyle=FFINK;x.stroke();};
  /* 움직이지 않는 밤 들판은 한 번만 그려 둔다 */
  const ffBack=()=>{const c=document.createElement('canvas');c.width=ffCv.width;c.height=ffCv.height;const x=c.getContext('2d');x.setTransform(c.width/FFW,0,0,c.height/FFH,0,0);x.lineJoin=x.lineCap='round';
    let g=x.createLinearGradient(0,0,0,220);g.addColorStop(0,'#1d2560');g.addColorStop(1,'#5a5aa8');x.fillStyle=g;x.fillRect(0,0,FFW,230);
    x.fillStyle='#fff7d0';for(let i=0;i<46;i++){x.globalAlpha=.35+i%4*.18;x.beginPath();x.arc((i*173+31)%800,(i*67+13)%165,1.5+i%3*.8,0,7);x.fill();}x.globalAlpha=1;
    ffGlow(x,'#fff1b0',540,72,90,.5);x.fillStyle='#fff1b0';x.beginPath();x.arc(540,72,32,0,7);x.fill();x.fillStyle='#f2dc8c';for(const [a,b,r] of [[530,64,6],[550,82,8],[552,60,4]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}
    x.fillStyle='#2f4a86';x.beginPath();x.moveTo(0,230);x.lineTo(0,160);x.quadraticCurveTo(120,110,250,165);x.quadraticCurveTo(400,120,540,172);x.quadraticCurveTo(680,118,800,160);x.lineTo(800,230);x.fill();
    g=x.createLinearGradient(0,180,0,FFH);g.addColorStop(0,'#2d6a6a');g.addColorStop(.5,'#235a58');g.addColorStop(1,'#173f48');x.fillStyle=g;x.beginPath();x.moveTo(0,FFH);x.lineTo(0,196);x.quadraticCurveTo(210,170,420,192);x.quadraticCurveTo(620,212,800,186);x.lineTo(800,FFH);x.fill();
    /* 연못 */
    x.beginPath();x.ellipse(160,246,118,27,0,0,7);x.fillStyle='#4f86c6';x.fill();x.lineWidth=5;x.strokeStyle='#1b4550';x.stroke();x.fillStyle='#fff1b0';x.globalAlpha=.6;for(const [a,b,w] of [[170,238,22],[176,247,30],[168,256,16]])x.fillRect(a-w,b,w*2,3);x.globalAlpha=1;
    x.fillStyle='#4fae7c';for(const [a,b] of [[92,248],[232,252]]){x.beginPath();x.moveTo(a,b);x.ellipse(a,b,17,7,0,.5,6);x.fill();}
    /* 풀 */
    for(let i=0;i<90;i++){const a=(i*211+40)%800,b=225+(i*97)%600,h=9+i%4*3;x.strokeStyle=i%3?'#2f7a6c':'#3c8f76';x.lineWidth=3;x.beginPath();x.moveTo(a-6,b-h*.7);x.quadraticCurveTo(a-2,b-3,a,b);x.quadraticCurveTo(a+1,b-h*.6,a+2,b-h);x.moveTo(a,b);x.quadraticCurveTo(a+4,b-3,a+9,b-h*.7);x.stroke();}
    return c;};
  /* 꽃: open 0 = 봉오리, 1 = 활짝. 빛이 켜지면 제 색이 보인다 */
  const ffFlower=(x,f,i)=>{const bad=ff.badT>0&&ff.bad===i?Math.sin(ff.badT*50)*7:0,hint=ff.hint>0&&ff.path[ff.pos]===i?.5+.5*Math.sin(ff.clock*14):0,g=Math.max(f.glow,hint),sw=Math.sin(ff.clock*1.3+f.ph)*.05;
    x.save();x.translate(f.x+bad,f.y);if(g>.02)ffGlow(x,f.c,0,0,92,g*.75);x.rotate(sw);
    x.beginPath();x.moveTo(0,14);x.quadraticCurveTo(5,36,0,52);x.lineWidth=9;x.strokeStyle=FFINK;x.stroke();x.lineWidth=4;x.strokeStyle='#5fbf7a';x.stroke();
    x.beginPath();x.moveTo(1,44);x.quadraticCurveTo(22,40,26,24);x.quadraticCurveTo(6,24,1,44);x.fillStyle='#5fbf7a';x.fill();ffInk(x,3);
    const o=f.open,dim=1-Math.max(g,o);
    if(o>.05){x.save();x.scale(.55+o*.45,.55+o*.45);const n=[5,6,8][f.k],w=[15,12.5,9.5][f.k];for(let k=0;k<n;k++){x.save();x.rotate(k*Math.PI*2/n);x.beginPath();x.ellipse(0,-20,w,17,0,0,7);x.fillStyle=f.c;x.fill();ffInk(x,3.5);x.restore();}
      x.beginPath();x.arc(0,0,12,0,7);x.fillStyle=f.c==='#ffd84a'?'#ff9a3c':'#ffe27a';x.fill();ffInk(x,3.5);x.fillStyle=FFINK;for(const s of [-4,4]){x.beginPath();x.arc(s,-1,1.8,0,7);x.fill();}x.beginPath();x.arc(0,2,3.4,.3,2.8);x.lineWidth=2;x.stroke();x.restore();}
    else{x.beginPath();x.moveTo(0,-30);x.bezierCurveTo(26,-12,22,18,0,20);x.bezierCurveTo(-22,18,-26,-12,0,-30);x.fillStyle=f.c;x.fill();if(dim>0){x.globalAlpha=dim*.62;x.fillStyle='#3d4a86';x.fill();x.globalAlpha=1;}ffInk(x,4);
      x.beginPath();x.moveTo(0,-30);x.quadraticCurveTo(-9,-6,0,8);x.lineWidth=2.5;x.stroke();x.beginPath();x.moveTo(-16,8);x.quadraticCurveTo(0,28,16,8);x.quadraticCurveTo(0,16,-16,8);x.fillStyle='#5fbf7a';x.fill();ffInk(x,3);}
    if(ff.keys&&ff.cur===i&&(ff.mode==='play'||ff.mode==='show')){x.rotate(-sw);x.beginPath();x.arc(0,0,48,0,7);x.setLineDash([14,9]);x.lineDashOffset=-ff.clock*30;x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.setLineDash([]);}
    x.restore();};
  /* 반딧불이: big = 대장 */
  const ffBug=(x,p,k,ph)=>{const bx=p.x+Math.sin(ff.clock*3+ph)*5,by=p.y-26*k+Math.cos(ff.clock*4+ph)*5;x.save();x.translate(bx,by);ffGlow(x,'#fff27a',0,6*k,72*k,.75+.2*Math.sin(ff.clock*5+ph));x.scale(k,k);
    const fl=Math.sin(ff.clock*38+ph)*.35;for(const s of [-1,1]){x.save();x.scale(s,1);x.rotate(-.5+fl);x.beginPath();x.ellipse(17,-8,14,8,-.3,0,7);x.fillStyle='rgba(230,245,255,.85)';x.fill();ffInk(x,2.5);x.restore();}
    x.beginPath();x.ellipse(0,10,11,14,0,0,7);x.fillStyle='#fff27a';x.fill();ffInk(x,3);x.beginPath();x.arc(0,-8,13,0,7);x.fillStyle='#6b4a7a';x.fill();ffInk(x,3);
    for(const s of [-1,1]){x.beginPath();x.moveTo(s*5,-19);x.quadraticCurveTo(s*7,-29,s*13,-29);ffInk(x,2.5);x.fillStyle='#fff';x.beginPath();x.arc(s*5,-9,4,0,7);x.fill();x.fillStyle=FFINK;x.beginPath();x.arc(s*5,-8.5,2.1,0,7);x.fill();}
    x.beginPath();x.arc(0,-5,3.6,.3,2.8);x.lineWidth=2;x.strokeStyle='#fff';x.stroke();x.restore();};
  const ffHouse=x=>{const b=Math.max(ff.bright,.35);x.save();x.translate(FFHM.x,FFHM.y);ffGlow(x,'#ffd98a',0,0,130,b*.8);x.lineJoin='round';
    const leaf=(r,s,c)=>{x.save();x.rotate(r);x.scale(s,1);x.beginPath();x.moveTo(0,-104);x.bezierCurveTo(58,-58,60,10,22,48);x.lineTo(-22,48);x.bezierCurveTo(-60,10,-58,-58,0,-104);x.fillStyle=c;x.fill();ffInk(x);x.beginPath();x.moveTo(0,-104);x.lineTo(0,44);x.lineWidth=3;x.strokeStyle='rgba(27,26,23,.45)';x.stroke();x.restore();};
    x.beginPath();x.roundRect(-44,-18,88,66,16);x.fillStyle='#b98252';x.fill();ffInk(x);leaf(-.62,.62,'#56a862');leaf(.62,.62,'#56a862');leaf(0,.86,'#7fcf6d');
    x.beginPath();x.moveTo(-21,48);x.lineTo(-21,14);x.arc(0,14,21,Math.PI,0);x.lineTo(21,48);x.closePath();x.fillStyle='#ffe08a';x.fill();ffInk(x);x.beginPath();x.arc(0,-36,11,0,7);x.fill();ffInk(x);x.beginPath();x.moveTo(-11,-36);x.lineTo(11,-36);x.moveTo(0,-47);x.lineTo(0,-25);ffInk(x,3);x.restore();};
  /* 솔캣: 등불을 들고 길을 비춘다 */
  const ffCat=x=>{const O='#ffb347',m=ff.mode==='win'?1:ff.badT>0||ff.mode==='over'?2:0,bob=Math.sin(ff.clock*2)*1.5,hop=m===1?Math.abs(Math.sin(ff.clock*9))*9:0;x.save();x.lineJoin=x.lineCap='round';x.translate(74,742-hop);
    x.beginPath();x.moveTo(-26,40);x.quadraticCurveTo(-62,40,-54,6+Math.sin(ff.clock*2.4)*5);ffInk(x,15);x.lineWidth=8;x.strokeStyle=O;x.stroke();
    x.beginPath();x.ellipse(0,26,34,32,0,0,7);x.fillStyle=O;x.fill();ffInk(x);x.beginPath();x.ellipse(2,34,19,19,0,0,7);x.fillStyle='#ffe3b8';x.fill();for(const s of [-15,17]){x.beginPath();x.ellipse(s,56,13,8,0,0,7);x.fillStyle=O;x.fill();ffInk(x);}
    x.save();x.translate(0,bob-24);for(const s of [-1,1]){x.beginPath();x.moveTo(s*8,-28);x.lineTo(s*36,-50);x.lineTo(s*36,-6);x.closePath();x.fillStyle=O;x.fill();ffInk(x);}
    x.beginPath();x.arc(0,0,37,0,7);x.fillStyle=O;x.fill();ffInk(x);x.lineWidth=4;for(const s of [-8,0,8]){x.beginPath();x.moveTo(s,-35);x.lineTo(s*.8,-25);x.strokeStyle='#d9822b';x.stroke();}
    x.strokeStyle=x.fillStyle=FFINK;for(const s of [-8,20]){x.beginPath();if(m===1){x.moveTo(s-6,1);x.quadraticCurveTo(s,-8,s+6,1);x.stroke();}else if(m===2){x.arc(s,-1,3,0,7);x.fill();x.beginPath();x.moveTo(s-6,s<0?-10:-13);x.lineTo(s+6,s<0?-13:-10);x.lineWidth=3;x.stroke();x.lineWidth=4;}else{x.arc(s,-2,4.6,0,7);x.fill();}}
    x.fillStyle='#ff8f8f';for(const s of [-19,30]){x.beginPath();x.arc(s,11,5.5,0,7);x.fill();}x.lineWidth=3;x.beginPath();if(m===2)x.arc(6,17,5,3.5,5.9);else{x.moveTo(0,8);x.quadraticCurveTo(3,13,6,8);x.quadraticCurveTo(9,13,12,8);}x.stroke();x.restore();
    /* 팔과 등불 */
    x.beginPath();x.moveTo(24,18);x.lineTo(56,2);ffInk(x,18);x.lineWidth=11;x.strokeStyle=O;x.stroke();x.restore();
    const a=ff.mode==='play'&&!ff.pos?.75+.25*Math.sin(ff.clock*7):.7;x.save();x.translate(FFS.x-14,FFS.y+74-hop);ffGlow(x,'#ffd35c',0,4,86,a);x.beginPath();x.arc(0,-26,11,Math.PI,0);ffInk(x);x.beginPath();x.roundRect(-18,-18,36,44,9);x.fillStyle='#ffe98f';x.fill();ffInk(x);
    x.beginPath();x.moveTo(0,-8);x.bezierCurveTo(14,6,8,17,0,17);x.bezierCurveTo(-8,17,-14,6,0,-8);x.fillStyle='#ff9a3c';x.fill();x.fillStyle='#8a5a3a';for(const y of [-24,22]){x.beginPath();x.roundRect(-21,y,42,10,4);x.fill();ffInk(x,3.5);}x.restore();};
  const ffHeart=(x,px,py,k,on)=>{x.save();x.translate(px,py);x.scale(k,k);x.beginPath();x.moveTo(0,17);x.bezierCurveTo(-30,-3,-17,-25,0,-10);x.bezierCurveTo(17,-25,30,-3,0,17);x.fillStyle=on?'#ff5d7a':'rgba(255,255,255,.18)';x.fill();ffInk(x,4);x.restore();};
  const ffPathLine=(x,P,a)=>{if(P.length<2)return;x.beginPath();P.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.globalAlpha=a*.3;x.lineWidth=24;x.strokeStyle='#fff27a';x.stroke();x.globalAlpha=a;x.lineWidth=7;x.strokeStyle='#fff6b0';x.stroke();x.globalAlpha=1;};
  const ffDraw=()=>{const x=ffX;x.lineJoin=x.lineCap='round';if(!ffBg)ffBg=ffBack();x.drawImage(ffBg,0,0,FFW,FFH);
    if(ff.bright>0){x.globalAlpha=ff.bright*.3;x.fillStyle='#ffe58a';x.fillRect(0,0,FFW,FFH);x.globalAlpha=1;}
    ffHouse(x);
    const P=ffLine(),done=ff.pos?P:[];ffPathLine(x,done,.9);
    /* 보여 주는 길, 끝났을 때 원래 길 */
    let lead=null;if(ff.mode==='show'){const tt=ffLv()[3],Q=[FFS,...ff.path.map(i=>ff.fl[i]),FFHM],u=Math.max(0,Math.min(Q.length-1,(ff.t-FFLEAD)/tt)),i=Math.min(Q.length-2,Math.floor(u)),q=u-i,e=q*q*(3-2*q);lead={x:Q[i].x+(Q[i+1].x-Q[i].x)*e,y:Q[i].y+(Q[i+1].y-Q[i].y)*e};ffPathLine(x,[...Q.slice(0,i+1),lead],.55);}
    if(ff.mode==='over')ffPathLine(x,[FFS,...ff.path.map(i=>ff.fl[i]),FFHM],.55);
    if(ff.mode==='play'&&ff.drag&&!ff.drag.safe)ffPathLine(x,[P[P.length-1],ff.drag],.6);
    ffCat(x);ff.fl.forEach((f,i)=>ffFlower(x,f,i));
    /* 아기들은 대장 뒤를 한 줄로 따라간다. 집에 들어가면 안 보인다 */
    const L=ffLen(P);for(let i=FFBABY;i>=1;i--){const s=ff.s-i*34;if(ff.mode==='win'&&s>=L)continue;ffBug(x,s>0?ffAlong(P,s):{x:FFS.x+8+(i%3)*24,y:FFS.y-6-(i%2)*30-i*3},.55,i*1.7);}
    if(lead)ffBug(x,lead,1,0);else if(ff.mode!=='win'||ff.s<L)ffBug(x,ffAlong(P,ff.s),1,0);
    for(const f of ff.fx){x.globalAlpha=Math.min(1,f.l*2.5);x.fillStyle=f.c;x.beginPath();x.arc(f.x,f.y,f.r,0,7);x.fill();}x.globalAlpha=1;
    /* 하트, 단계, 지금 할 일 */
    for(let i=0;i<FFLIFE;i++)ffHeart(x,42+i*54,44,(ff.heartT>0&&i===ff.life-1?1+Math.sin(ff.heartT*9)*.25:1)*1.1,i<ff.life);
    const txt=(s,a,b,z,al,c)=>{x.font=z+'px Jua,sans-serif';x.textAlign=al;x.textBaseline='middle';x.lineWidth=8;x.strokeStyle=FFINK;x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);};
    txt(LT(`${ff.st+(ff.mode==='win'||ff.mode==='over'?0:1)}단계`,`Stage ${ff.st+(ff.mode==='win'||ff.mode==='over'?0:1)}`),336,44,44,'center','#fff');
    if(ff.mode==='show')txt(LT('잘 봐요','Watch'),336,102,38,'center','#fff27a');if(ff.mode==='play')txt(LT('따라 이어요!','Your turn!'),336,102,38,'center','#9df0b8');
    if(ff.mode==='idle'||ff.mode==='over'){x.fillStyle='rgba(17,20,50,.72)';x.fillRect(0,768,FFW,72);x.fillStyle='#fff';x.font='40px Jua,sans-serif';x.textAlign='center';x.fillText(ff.mode==='over'?LT('판을 누르면 다시 해요','Tap the board to play again'):LT('판을 누르면 시작해요','Tap the board to start'),FFW/2,805);}};
  let ffPrev=0;
  const ffLoop=ts=>{requestAnimationFrame(ffLoop);if($('#v-firefly').hidden){ffPrev=0;ff.drag=null;return;}
    if(!ffCv.width||Math.abs(ffCv.getBoundingClientRect().width*FFDPR()-ffCv.width)>2)ffFit();
    const dt=Math.max(0,Math.min(.04,ffPrev?(ts-ffPrev)/1000:0));ffPrev=ts;ff.clock+=dt;ffStep(dt);
    for(const f of ff.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=120*dt;}ff.fx=ff.fx.filter(f=>f.l>0);ffDraw();};
  requestAnimationFrame(ffLoop);
  ENTER.firefly=()=>{ffFit();ffPaint();ffSay();};
  /* 시작 전에도 꽃밭이 보이게 */
  {const {p}=ffField(11,5);ff.fl=p.map((q,i)=>({...q,c:FFC[i%8],k:i%3,ph:i,open:0,glow:0})).sort((a,b)=>a.y-b.y);}
  ffPaint();ffSay();
