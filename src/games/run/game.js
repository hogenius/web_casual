  /* ===== 솔캣 달리기 =====
     캔버스 논리 크기 800×RH(4:3). 솔캣은 왼쪽 RX에 서 있고 세상이 왼쪽으로 흐른다(속도 sp px/초).
     점프: 누르는 순간 위로, 일찍 떼면 낮게(짧은 점프). 숙이기는 없음(사용자 요청으로 뺌).
     장애물: 땅(화분·공사 표지판·자전거·물웅덩이, 뛰어넘기), 상자 더미(2배 높이, 꾹 눌러 높이 뛰어야 넘음, 5초부터 20%), 비둘기(머리 높이, 뛰어넘기). 한 번 부딪히면 끝.
     점수 = 달린 거리(40px = 1m) + 🐟×10. 속도 420 → 초당 +8 → 최대 900. 500m마다 낮 → 저녁 → 밤 */
  S.run=S.run||{best:0};
  const rnCv=$('#rnCv'),rnX=rnCv.getContext('2d'),RW=800,RX=150;let RH=600;
  const rn={on:false,over:false,t:0,dist:0,sp:420,fish:0,y:0,vy:0,obs:[],items:[],pops:[],nextAt:300,down:null,dead:0};
  const RGY=()=>RH-110;
  const RNOB={pot:{e:'🪴',w:42,h:56,fs:58},sign:{e:'🚧',w:54,h:46,fs:56},bike:{e:'🚲',w:74,h:48,fs:76},boxes:{e:'📦',w:52,h:104,fs:54,stack:2},puddle:{w:92,h:10},bird:{e:'🐦',w:44,h:34,fs:46,fly:true}};
  const rnScore=()=>Math.floor(rn.dist/40)+rn.fish*10;
  /* 캔버스 픽셀을 화면 실제 픽셀과 거의 1:1로 맞춘다(갤럭시 배율 2.6~3). 2로 묶어 두면 브라우저가 캔버스를 한 번 더 확대해 테두리가 흔들린다 */
  const RNDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const rnFit=()=>{const r=rnCv.getBoundingClientRect();if(!r.width)return;const d=RNDPR();
    RH=Math.round(RW*r.height/r.width);rnCv.width=Math.round(r.width*d);rnCv.height=Math.round(r.height*d);rnX.setTransform(rnCv.width/RW,0,0,rnCv.height/RH,0,0);
    for(const o of rn.obs)o.x=rnPx(o.x);for(const it of rn.items)it.x=rnPx(it.x);};
  /* 캔버스 픽셀 1칸 = 게임 좌표 1/k. 움직이는 것은 모두 이 칸 위에 두고, 매 프레임 정수 칸씩만 옮긴다(크롬 다이노와 같은 방식) */
  const rnK=()=>rnCv.width/RW||1,rnPx=v=>{const k=rnK();return Math.round(v*k)/k;};
  window.addEventListener('resize',rnFit);
  const rnPaint=()=>{$('#rnScore').textContent=rnScore().toLocaleString(LT('ko-KR','en-US'));
    $('#rnDist').textContent=LT(`🏃 ${Math.floor(rn.dist/40).toLocaleString('ko-KR')}m · 🐟 ${rn.fish}`,`🏃 ${Math.floor(rn.dist/40).toLocaleString('en-US')}m · 🐟 ${rn.fish}`);
    $('#rnBestLine').textContent=S.run.best?LT(`최고 ${S.run.best.toLocaleString('ko-KR')}점`,`Best ${S.run.best.toLocaleString('en-US')}`):'';
    $('#rnGo').textContent=rn.on?LT('달리는 중…','Running…'):rn.over?LT('다시 시작','Play again'):LT('시작','Start');$('#rnGo').disabled=rn.on;
    rnCv.setAttribute('aria-label',LT('솔캣이 달리는 동네 길','Town street where Solcat runs'));};
  let rnEndInfo=null;
  const rnEndSay=()=>{if(!rnEndInfo)return;const {nb,by}=rnEndInfo;
    $('#rnMsg').textContent=LT(`${by} 부딪혔어요! ${Math.floor(rn.dist/40).toLocaleString('ko-KR')}m 달리고 🐟 ${rn.fish}마리, ${rnScore().toLocaleString('ko-KR')}점.`,`Bumped into ${by}! You ran ${Math.floor(rn.dist/40).toLocaleString('en-US')}m with 🐟 ×${rn.fish}: ${rnScore().toLocaleString('en-US')} points.`)
      +(nb?LT(' 새 최고 기록!',' New best!'):'');};
  const rnPlayMsg=()=>LT('점프로 뛰어넘어요. 비둘기도 조심!','Jump over everything. Watch the pigeons!');
  const rnIntro=()=>{if(!rn.on&&!rn.over)$('#rnMsg').textContent=LT('시작이나 ⬆ 점프를 누르면 달려요.','Press Start or ⬆ Jump to run.');};
  LANGCB.push(()=>{rnPaint();if(rn.over)rnEndSay();else if(rn.on)$('#rnMsg').textContent=rnPlayMsg();else rnIntro();});
  const rnJump=()=>{if(!rn.on||rn.y>0.5)return;rn.vy=1020;rn.y=1;sfx('flip');};
  const rnCut=()=>{if(rn.vy>380)rn.vy=380;};
  /* 다음 장애물: 떨어진 거리 = 속도 × (0.75~1.65초). 20초부터 화분 두 개 붙여 나오기, 8초부터 비둘기 */
  const rnSpawn=()=>{const tm=rn.t,r=Math.random(),x=RW+40;let k;
    if(tm>8&&r<(tm>40?.34:.24))k='bird';else if(tm>5&&Math.random()<.2){k='boxes';if(!rn.tallSeen){rn.tallSeen=true;rn.pops.push({x:RW/2,y:RH*.3,txt:LT('높은 상자! 꾹 눌러 높이 뛰어요','Tall boxes! Hold to jump high'),l:1.6});}}
    else{const g=['pot','pot','sign','bike','puddle'];k=g[Math.floor(Math.random()*g.length)];}
    rn.obs.push({k,x:rnPx(x)});if(k==='pot'&&tm>20&&Math.random()<.25)rn.obs.push({k:'pot',x:rnPx(x+44)});
    const gap=rn.sp*(.75+Math.random()*.9);rn.nextAt=rn.dist+gap;
    if(Math.random()<.4)rn.items.push({x:rnPx(x+gap*.5),h:Math.random()<.5?40:170});};
  const rnBox=()=>{const G=RGY(),h=56;return {l:RX-20,r:RX+20,t:G-rn.y-h,b:G-rn.y-4};};
  const rnObBox=o=>{const d=RNOB[o.k],G=RGY();if(o.k==='bird')return {l:o.x+6,r:o.x+d.w-6,t:G-80,b:G-46};
    if(o.k==='puddle')return {l:o.x+14,r:o.x+d.w-14,t:G-6,b:G+4};return {l:o.x+6,r:o.x+d.w-6,t:G-d.h+6,b:G};};
  const rnHitT=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
  const RNWHO={pot:['화분에','a flowerpot'],sign:['공사 표지판에','a work sign'],bike:['자전거에','a bike'],boxes:['상자 더미에','a stack of boxes'],puddle:['물웅덩이에','a puddle'],bird:['비둘기에','a pigeon']};
  const rnDie=o=>{rn.on=false;rn.over=true;rn.dead=1;rn.vy=600;const sc=rnScore(),nb=sc>(S.run.best||0);if(nb){S.run.best=sc;save();}rankEnd('run',sc,rn.t);
    rnEndInfo={nb,by:LT(RNWHO[o.k][0],RNWHO[o.k][1])};rnEndSay();sfx('bad');setTimeout(()=>sfx(nb?'perfect':'end'),350);
    if(nb&&sc>0)toast(LT(`🐈 새 최고 기록! ${sc.toLocaleString('ko-KR')}점`,`🐈 New best! ${sc.toLocaleString('en-US')}`));rnPaint();};
  const rnStart=()=>{if(rn.on)return;rankStart('run');Object.assign(rn,{on:true,over:false,t:0,dist:0,sp:420,fish:0,y:0,vy:0,obs:[],items:[],pops:[],nextAt:500,dead:0,tallSeen:false,bg:0});rnEndInfo=null;
    $('#rnMsg').textContent=rnPlayMsg();sfx('start');rnPaint();if(innerWidth<=720)rnCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  rnCv.addEventListener('pointerdown',e=>{e.preventDefault();try{rnCv.setPointerCapture(e.pointerId);}catch(_){}
    rn.down={id:e.pointerId};if(!rn.on){if(!rn.over||rn.dead<=0)rnStart();return;}rnJump();});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])rnCv.addEventListener(k,e=>{if(!rn.down||e.pointerId!==rn.down.id)return;rn.down=null;rnCut();});
  const RNUP={' ':1,ArrowUp:1,w:1,W:1};
  window.addEventListener('keydown',e=>{if($('#v-run').hidden||!(e.key in RNUP))return;e.preventDefault();if(e.repeat)return;
    if(!rn.on){if(rn.dead<=0)rnStart();}else rnJump();});
  window.addEventListener('keyup',e=>{if(e.key in RNUP)rnCut();});
  /* 하늘색: 500m마다 낮(0)→저녁(1)→밤(2), 경계 앞 40m 동안 섞는다 */
  const RNSKY=[['#7cc4ff','#dff1ff'],['#ff9a5c','#ffd9a0'],['#1d2b59','#3e4f86']];
  const rnMix=(a,b,f)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join(',')})`;};
  const RNBLD=Array.from({length:9},(_,i)=>({x:i*150+Math.random()*40,w:80+Math.random()*60,h:110+Math.random()*130}));
  /* 이모지는 한 번만 작은 그림으로 구워 두고 그 그림을 옮겨 그린다.
     매 프레임 글자로 그리면 휴대폰에서 느리고(프레임이 밀림), 글자는 픽셀 칸에 붙어 움직여 덜덜 떨려 보인다.
     그림은 소수점 위치에도 부드럽게 그려진다. 위치는 fillText(가운데 정렬, alphabetic 기준선)와 같게 맞춘다 */
  const RNSPR={};/* 그림 픽셀 1칸이 캔버스 1칸에 딱 맞게 그려 확대·축소로 흐려지지 않게 한다 */
  const rnSpr=(e,fs,up=1)=>{const k=(rnCv.width/RW||1)*up,key=e+fs+'|'+k.toFixed(3);let s=RNSPR[key];
    if(!s){const W=Math.ceil(fs*1.6),H=Math.ceil(fs*1.6),c=document.createElement('canvas');c.width=Math.ceil(W*k);c.height=Math.ceil(H*k);
      const g=c.getContext('2d');g.scale(k,k);g.font=fs+'px serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(e,W/2,H*.78);
      s=RNSPR[key]={c,W,H,k};}
    return s;};
  const rnEmo=(x,e,fs,cx,by,up)=>{const s=rnSpr(e,fs,up),snap=up?v=>v:rnPx;x.drawImage(s.c,snap(cx-s.W/2),snap(by-s.H*.78),s.c.width/s.k,s.c.height/s.k);};
  const rnDraw=()=>{const x=rnX,G=RGY(),m=rn.dist/40,ph=Math.floor(m/500)%3,f=Math.max(0,(m%500-460)/40),nx=(ph+1)%3;
    const sky=x.createLinearGradient(0,0,0,G);sky.addColorStop(0,rnMix(RNSKY[ph][0],RNSKY[nx][0],f));sky.addColorStop(1,rnMix(RNSKY[ph][1],RNSKY[nx][1],f));
    x.fillStyle=sky;x.fillRect(0,0,RW,G);const night=(ph===2?1-f:0)+(nx===2?f:0);
    if(night>0){x.fillStyle=`rgba(255,255,255,${night*.9})`;for(let i=0;i<40;i++){const sx=(i*197+rn.dist*.02)%RW,sy=(i*83)%(G*.6);x.fillRect(rnPx(RW-sx),sy,2,2);}
      x.font='40px serif';x.textAlign='center';x.textBaseline='middle';x.globalAlpha=night;x.fillText('🌙',RW-90,70);x.globalAlpha=1;}
    x.fillStyle=night>.5?'#2a3157':'#c9d8ea';x.strokeStyle='#1b1a17';x.lineWidth=3;
    for(const b of RNBLD){const bx=rnPx(((b.x-(rn.bg||0))%1350+1350)%1350-150);x.fillRect(bx,G-b.h,b.w,b.h);x.strokeRect(bx,G-b.h,b.w,b.h);
      x.fillStyle=night>.5?'#ffe066':'rgba(255,255,255,.8)';for(let wy=G-b.h+16;wy<G-24;wy+=30)for(let wx=bx+12;wx<bx+b.w-16;wx+=24)x.fillRect(wx,wy,10,14);
      x.fillStyle=night>.5?'#2a3157':'#c9d8ea';}
    x.fillStyle='#b9b2a5';x.fillRect(0,G,RW,RH-G);x.fillStyle='#1b1a17';x.fillRect(0,G-2,RW,4);
    x.fillStyle='#fff';const off=rn.dist%80;for(let lx=-off;lx<RW;lx+=80)x.fillRect(rnPx(lx),G+46,40,6);
    x.textAlign='center';x.textBaseline='alphabetic';
    for(const o of rn.obs){const d=RNOB[o.k];
      if(o.k==='puddle'){x.fillStyle='#6fb6ff';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.ellipse(rnPx(o.x+d.w/2),G+2,d.w/2,8,0,0,7);x.fill();x.stroke();continue;}
      if(o.k==='bird')rnEmo(x,d.e,d.fs,o.x+d.w/2,G-46+Math.sin(rn.t*14)*3);
      else for(let s=0;s<(d.stack||1);s++)rnEmo(x,d.e,d.fs,o.x+d.w/2,G+4-s*d.h/(d.stack||1));}
    for(const it of rn.items)rnEmo(x,'🐟',40,it.x,G-it.h+14);
    /* 솔캣: 🐈를 오른쪽 보게 뒤집어 그린다. 달릴 때 통통, 부딪히면 뒤집힘 */
    x.save();x.translate(RX,G-rn.y);if(rn.dead>0)x.rotate(Math.PI*(1-rn.dead)*.8);
    /* 통통: 바닥에서 뾰족하게 튀던 |sin| 대신 부드러운 물결로, 폭도 줄임 */
    const bob=rn.on&&rn.y<1?(1-Math.cos(rn.t*20))*1.5:0;x.scale(-1.15,1.15);rnEmo(x,'🐈',60,0,-bob,1.15);x.restore();
    for(const p of rn.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 30px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,p.x,p.y);x.fillStyle='#ffd23f';x.fillText(p.txt,p.x,p.y);}x.globalAlpha=1;
    if(!rn.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(0,RH/2-46,RW,92);x.fillStyle='#fff';x.font='38px Jua,sans-serif';x.textBaseline='middle';
      x.fillText(rn.over?LT('쿵! 점프를 누르면 다시 달려요','Bonk! Press Jump to run again'):LT('점프를 누르면 달려요','Press Jump to run'),RW/2,RH/2);}};
  let rnPrev=0;
  /* 크롬 다이노와 같은 방식: 화면이 그릴 때마다 매번 그리고, 실제 흐른 시간만큼의 이동을 캔버스 정수 픽셀로 '버림'한다.
     갤럭시에서 실험(lab/jitter.html)해 보니 이 방식이 가장 매끄러웠다. 60번으로 묶기·남는 소수 모으기는 오히려 떨렸다 */
  const rnLoop=ts=>{requestAnimationFrame(rnLoop);if($('#v-run').hidden){rnPrev=0;return;}
    if(!rnCv.width||Math.abs(rnCv.getBoundingClientRect().width*RNDPR()-rnCv.width)>2)rnFit();
    const raw=rnPrev?(ts-rnPrev)/1000:0;rnPrev=ts;
    const dt=Math.max(0,Math.min(.04,raw));
    /* 한 프레임 이동 = 캔버스 정수 칸(버림). 비둘기(1.12배)와 뒤 건물(0.3배)도 각자 정수 칸 */
    const K=rnK(),cell=n=>Math.floor(rn.sp*dt*K*n)/K;let dx=0;
    if(rn.dead>0){rn.dead=Math.max(0,rn.dead-dt*1.6);}
    if(rn.on){rn.t+=dt;rn.sp=Math.min(900,420+rn.t*8);dx=cell(1);rn.dist+=dx;rn.bg=(rn.bg||0)+cell(.3);
      if(rn.y>0||rn.vy>0){rn.vy-=2900*dt;rn.y+=rn.vy*dt;if(rn.y<=0){rn.y=0;rn.vy=0;}}
      if(rn.dist>=rn.nextAt)rnSpawn();
      const dxb=cell(1.12);for(const o of rn.obs)o.x-=o.k==='bird'?dxb:dx;for(const it of rn.items)it.x-=dx;
      rn.obs=rn.obs.filter(o=>o.x>-120);
      const me=rnBox();
      for(const it of rn.items)if(!it.got&&Math.abs(it.x-RX)<34&&Math.abs((RGY()-it.h)-(me.t+me.b)/2)<44){it.got=true;rn.fish++;sfx('bonus');rn.pops.push({x:it.x,y:RGY()-it.h-30,txt:'+10 🐟',l:.8});}
      rn.items=rn.items.filter(it=>!it.got&&it.x>-60);
      for(const o of rn.obs)if(rnHitT(me,rnObBox(o))){rnDie(o);break;}
      if(rn.on&&Math.floor(rn.t*4)!==Math.floor((rn.t-dt)*4))rnPaint();}
    else if(rn.over&&rn.y>0){rn.vy-=2900*dt;rn.y=Math.max(0,rn.y+rn.vy*dt);}
    for(const p of rn.pops){p.y-=40*dt;p.l-=dt;}rn.pops=rn.pops.filter(p=>p.l>0);
    rnDraw();};
  requestAnimationFrame(rnLoop);
  $('#rnGo').onclick=rnStart;
  /* 큰 버튼: 누르는 순간 점프(안 달리고 있으면 시작), 떼면 짧은 점프 처리 */
  const rnBtn=(id,down,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('on');down();});
    for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');up();});
    b.addEventListener('contextmenu',e=>e.preventDefault());};
  rnBtn('#rnJumpBtn',()=>{if(!rn.on){if(rn.dead<=0)rnStart();}else rnJump();},rnCut);
  ENTER.run=()=>{rnFit();rnPaint();};
  rnPaint();rnIntro();

