  /* ===== 종이비행기 착지 =====
     옆에서 보는 화면. 지붕(높이 PLROOF)에서 던진 종이비행기를 착륙장(🚩 줄무늬 매트)에 내려앉힌다.
     조종: 누르고 있으면 앞머리가 들리고(최대 +0.3rad), 떼면 숙인 활공 자세(-0.25rad)로 돌아간다(초당 1.8rad).
     속도: 숙이면 빨라지고 들면 느려진다(v += (-sin(a)·240 - (v-130)·0.45)·dt). 그냥 두면 약 1000 거리를 간다. 느리면 덜 뜨고(sink), 75 아래면 실속해서 앞머리가 꺾인다.
     착지 판정(땅에 닿는 순간): 착륙장 밖 / 나무에 걸림 / 내려오는 속도 120 넘거나 너무 숙임 → 실패(하트 -1, 같은 판 다시).
       성공: 내려오는 속도 50 미만이고 앞머리가 -0.15~0.4rad(살짝 든 자세)면 '사뿐!' 100점, 아니면 50점. 착륙장 가운데에 가까울수록 +최대 50. ⭐는 10점.
     단계가 오를수록 착륙장이 멀고 좁아지며, 2단계부터 바람·나무, 3단계부터 따뜻한 바람 기둥(지나가면 위로 뜸)이 나온다. 하트 3개. */
  S.plane=S.plane||{best:0};
  const plCv=$('#plCv'),plX=plCv.getContext('2d'),PLW=600,PLROOF=240;let PLH=450;
  const pl={on:false,over:false,ph:'idle',st:1,hearts:3,score:0,x:0,h:0,v:0,a:0,vy:0,hold:false,lock:false,stall:false,cam:-210,trail:[],trT:0,
    pad:{x:900,w:220},trees:[],therm:[],stars:[],wind:0,res:null,t:0,endT:0,nb:false};
  const plR=(a,b)=>a+Math.random()*(b-a);
  const plGen=()=>{const s=pl.st,D=Math.min(1900,820+s*110),w=Math.max(100,230-s*12);pl.pad={x:D,w};
    pl.wind=s<2?0:Math.round(plR(-1,1)*Math.min(45,10+s*4));
    pl.trees=[];for(let k=0;k<Math.min(4,s-1);k++){const x=plR(360,D-w/2-90);if(pl.trees.every(q=>Math.abs(q.x-x)>90))pl.trees.push({x,h:plR(80,100+s*10)});}
    pl.therm=[];if(s>=3)for(let k=0;k<Math.min(3,1+Math.floor((s-3)/2));k++)pl.therm.push({x:plR(420,D-260),w:90});
    pl.stars=[0,1,2].map(i=>({x:plR(260+i*(D-360)/3,260+(i+1)*(D-360)/3),h:plR(70,280),got:false}));};
  const plHearts=()=>'❤️'.repeat(pl.hearts)+'🤍'.repeat(Math.max(0,3-pl.hearts));
  const plPaint=()=>{$('#plSt').textContent=pl.st;$('#plScore').textContent=LT(`점수 ${pl.score}`,`Score ${pl.score}`);$('#plHearts').textContent=plHearts();
    $('#plBestLine').textContent=S.plane.best?LT(`최고 ${S.plane.best}점`,`Best ${S.plane.best}`):'';
    $('#plGo').textContent=pl.on?LT('나는 중…','Flying…'):pl.over?LT('다시 시작','Play again'):LT('시작','Start');$('#plGo').disabled=pl.on;
    plCv.setAttribute('aria-label',LT('종이비행기가 나는 하늘','Sky where the paper plane flies'));};
  const plWindTxt=()=>!pl.wind?LT('바람 없음','No wind'):(pl.wind>0?LT(`뒷바람 → ${Math.abs(pl.wind)}`,`Tailwind → ${Math.abs(pl.wind)}`):LT(`맞바람 ← ${Math.abs(pl.wind)}`,`Headwind ← ${Math.abs(pl.wind)}`));
  const plSay=()=>{const m=$('#plMsg');
    if(pl.over){m.textContent=LT(`하트를 다 썼어요. ${pl.st}단계, ${pl.score}점!`,`Out of hearts. Stage ${pl.st}, ${pl.score} pts!`)+(pl.nb?LT(' 새 최고 기록!',' New best!'):'');return;}
    if(!pl.on){m.textContent=LT('시작을 누르면 솔캣이 지붕에 올라가요.','Press Start and Solcat climbs onto the roof.');return;}
    if(pl.ph==='ready')m.textContent=LT(`톡 눌러 던져요! 착륙장은 저 멀리 🚩. ${plWindTxt()}`,`Tap to throw! The landing mat is far away 🚩. ${plWindTxt()}`);
    else if(pl.ph==='fly')m.textContent=LT('꾹 누르면 위로, 떼면 아래로. 땅 닿기 직전에 살짝 들어요!','Hold to lift, let go to glide. Lift a little just before touchdown!');};
  LANGCB.push(()=>{plPaint();plSay();});
  const plReady=()=>{Object.assign(pl,{ph:'ready',x:0,h:PLROOF+14,v:0,a:0,vy:0,trail:[],res:null,t:0,stall:false,cam:-PLW*.35});for(const s of pl.stars)s.got=false;plSay();plPaint();};
  const plStart=()=>{if(pl.on)return;Object.assign(pl,{on:true,over:false,st:1,hearts:3,score:0,nb:false});plGen();plReady();sfx('start');
    if(innerWidth<=720)plCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const plEnd=()=>{pl.on=false;pl.over=true;pl.ph='idle';pl.endT=performance.now();pl.nb=pl.score>(S.plane.best||0);if(pl.nb){S.plane.best=pl.score;save();}
    sfx('end');if(pl.nb&&pl.score>0)toast(LT(`✈️ 새 최고 기록! ${pl.score}점`,`✈️ New best! ${pl.score} pts`));plSay();plPaint();};
  const plLand=why=>{pl.ph='land';pl.t=0;const p=pl.pad,off=Math.abs(pl.x-p.x),down=-pl.vy;let ok=false,pts=0,txt;
    if(why==='tree')txt=LT('나무에 걸렸어요!','Stuck in a tree!');
    else if(off>p.w/2)txt=pl.x<p.x?LT('착륙장에 못 미쳤어요','Fell short of the mat'):LT('착륙장을 지나쳤어요','Flew past the mat');
    else if(down>120||pl.a<-.45)txt=LT('쿵! 너무 세게 내려왔어요','Thud! Too hard');
    else{ok=true;const c=Math.round(50*(1-off/(p.w/2)));
      if(down<50&&pl.a>-.15&&pl.a<.4){pts=100+c;txt=LT(`사뿐! +${pts}`,`Feather-soft! +${pts}`);sfx('perfect');}
      else{pts=50+c;txt=LT(`착륙 성공 +${pts}`,`Landed! +${pts}`);sfx('good');}}
    if(!ok){pl.hearts--;sfx('bad');}
    pl.h=Math.max(0,pl.h);pl.score+=pts;pl.res={ok,txt};
    $('#plMsg').textContent=ok?LT('잘했어요! 다음 착륙장은 더 멀어요.','Nice! The next mat is farther away.'):pl.hearts?LT('아까워요! 같은 곳에서 다시 날려요.','So close! Try the same flight again.'):'';plPaint();};
  const plDown=()=>{if(!pl.on){if(performance.now()-pl.endT>900)plStart();return;}
    if(pl.ph==='ready'){pl.ph='fly';pl.v=210;pl.a=.05;pl.lock=true;sfx('pop');plSay();return;}
    if(pl.ph==='fly'&&!pl.lock)pl.hold=true;};
  const plUp=()=>{pl.hold=false;pl.lock=false;};
  plCv.addEventListener('pointerdown',e=>{e.preventDefault();plDown();});
  for(const k of ['pointerup','pointercancel','pointerleave'])plCv.addEventListener(k,plUp);
  plCv.addEventListener('contextmenu',e=>e.preventDefault());
  { const b=$('#plBtn');b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');plDown();});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>{b.classList.remove('on');plUp();});
    b.addEventListener('contextmenu',e=>e.preventDefault()); }
  window.addEventListener('keydown',e=>{if($('#v-plane').hidden||!(e.key===' '||e.key==='ArrowUp'||e.key==='Enter'))return;
    if(e.key==='Enter'&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();if(e.repeat)return;plDown();});
  window.addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='Enter')plUp();});
  $('#plGo').onclick=plStart;
  const plFit=()=>{const r=plCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    PLH=Math.round(PLW*r.height/r.width);plCv.width=Math.round(r.width*d);plCv.height=Math.round(r.height*d);plX.setTransform(plCv.width/PLW,0,0,plCv.height/PLH,0,0);};
  window.addEventListener('resize',plFit);
  const plStep=dt=>{const tgt=pl.stall?-.7:pl.hold?.3:-.25,da=tgt-pl.a;pl.a+=Math.sign(da)*Math.min(Math.abs(da),(pl.stall?1.6:1.8)*dt);
    pl.v=Math.max(30,Math.min(430,pl.v+(-Math.sin(pl.a)*240-(pl.v-130)*.45)*dt));
    if(pl.v<75&&!pl.stall){pl.stall=true;$('#plMsg').textContent=LT('휘청! 너무 느려요. 손을 떼면 다시 날아요.','Stall! Too slow. Let go to recover.');}else if(pl.v>120&&pl.stall){pl.stall=false;plSay();}
    let vy=pl.v*Math.sin(pl.a)-Math.max(0,95-pl.v*.42)-(pl.stall?50:0);
    for(const th of pl.therm)if(Math.abs(pl.x-th.x)<th.w/2&&pl.h<440)vy+=115;
    pl.x+=(pl.v*Math.cos(pl.a)+pl.wind)*dt;pl.h+=vy*dt;pl.vy=vy;if(pl.h>460){pl.h=460;if(pl.a>0)pl.a*=.9;}
    for(const s of pl.stars)if(!s.got&&Math.hypot(s.x-pl.x,s.h-pl.h)<30){s.got=true;pl.score+=10;sfx('bonus');plPaint();}
    pl.trT+=dt;if(pl.trT>.05){pl.trT=0;pl.trail.push([pl.x,pl.h]);if(pl.trail.length>60)pl.trail.shift();}
    if(pl.trees.some(q=>Math.abs(q.x-pl.x)<28&&pl.h<q.h))plLand('tree');else if(pl.h<=0)plLand();};
  /* 크롬은 컬러 이모지에도 fillStyle 투명도를 곱하므로 이모지 전에는 불투명 색으로 */
  const plEmo=(x,e,s,px,py)=>{x.fillStyle='#000';x.font=s+'px serif';x.fillText(e,px,py);};
  const plPlane=(x,px,py,a)=>{x.save();x.translate(px,py);x.rotate(-a);x.scale(1.4,1.4);x.lineJoin='round';x.lineWidth=2.5;x.strokeStyle='#1b1a17';
    x.fillStyle='#fff';x.beginPath();x.moveTo(24,0);x.lineTo(-18,-11);x.lineTo(-10,0);x.closePath();x.fill();x.stroke();
    x.fillStyle='#dfe9f5';x.beginPath();x.moveTo(24,0);x.lineTo(-10,0);x.lineTo(-18,9);x.closePath();x.fill();x.stroke();x.restore();};
  const plDraw=()=>{const x=plX,G=PLH-46,cam=pl.cam,X=w=>w-cam,Y=h=>G-h,now=performance.now()/1000;
    const sky=x.createLinearGradient(0,0,0,G);sky.addColorStop(0,'#7cc4ff');sky.addColorStop(1,'#e8f7ff');x.fillStyle=sky;x.fillRect(0,0,PLW,PLH);
    x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<7;i++){const cx=((i*230-cam*.15)%1610+1610)%1610-120,cy=40+(i*53)%120;x.beginPath();x.arc(cx,cy,22,0,7);x.arc(cx+24,cy-8,26,0,7);x.arc(cx+50,cy,20,0,7);x.fill();}
    x.fillStyle='#b8e986';for(let i=0;i<9;i++){const hx=((i*300-cam*.4)%2700+2700)%2700-300;x.beginPath();x.ellipse(hx,G+10,190,70+(i%3)*24,0,Math.PI,0);x.fill();}
    x.fillStyle='#8ad468';x.fillRect(0,G,PLW,PLH-G);x.fillStyle='#6fbf4e';x.fillRect(0,G,PLW,5);
    /* 따뜻한 바람 기둥 */
    for(const th of pl.therm){const l=X(th.x-th.w/2);if(l>PLW||l+th.w<0)continue;x.fillStyle='rgba(255,170,80,.2)';x.fillRect(l,0,th.w,G);
      x.fillStyle='rgba(255,120,40,.55)';x.font='bold 26px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';for(let k=0;k<5;k++){const yy=G-((now*80+k*90)%450);x.fillText('⬆',l+th.w/2,yy);}}
    /* 솔캣 집 */
    const hx=X(-140);if(hx<PLW){x.fillStyle='#ffb07a';x.strokeStyle='#1b1a17';x.lineWidth=4;x.fillRect(hx,Y(PLROOF),150,PLROOF);x.strokeRect(hx,Y(PLROOF),150,PLROOF);
      x.fillStyle='#ff6b6b';x.beginPath();x.moveTo(hx-14,Y(PLROOF)+2);x.lineTo(hx+75,Y(PLROOF)-46);x.lineTo(hx+164,Y(PLROOF)+2);x.closePath();x.fill();x.stroke();
      x.fillStyle='#bfe6ff';for(let k=0;k<3;k++){x.fillRect(hx+24,Y(PLROOF)+30+k*70,34,34);x.strokeRect(hx+24,Y(PLROOF)+30+k*70,34,34);x.fillRect(hx+90,Y(PLROOF)+30+k*70,34,34);x.strokeRect(hx+90,Y(PLROOF)+30+k*70,34,34);}
      x.textAlign='center';x.textBaseline='alphabetic';plEmo(x,pl.ph==='ready'||pl.ph==='idle'?'🐱':'😺',46,X(-22),Y(PLROOF)-22);}
    /* 나무 */
    for(const q of pl.trees){const tx=X(q.x);if(tx<-60||tx>PLW+60)continue;x.fillStyle='#a0663a';x.strokeStyle='#1b1a17';x.lineWidth=3;x.fillRect(tx-9,Y(q.h*.55),18,q.h*.55);x.strokeRect(tx-9,Y(q.h*.55),18,q.h*.55);
      x.fillStyle='#4caf50';x.beginPath();x.arc(tx,Y(q.h)+28,32,0,7);x.arc(tx-22,Y(q.h)+44,22,0,7);x.arc(tx+22,Y(q.h)+44,22,0,7);x.fill();x.stroke();}
    /* 착륙장 */
    {const p=pl.pad,l=X(p.x-p.w/2);x.fillStyle='#fff';x.fillRect(l,G-4,p.w,10);x.fillStyle='#ff6b6b';for(let k=0;k<p.w;k+=24)x.fillRect(l+k,G-4,12,10);
      x.strokeStyle='#1b1a17';x.lineWidth=3;x.strokeRect(l,G-4,p.w,10);x.textAlign='center';x.textBaseline='alphabetic';plEmo(x,'🚩',34,X(p.x)+6,G-6);}
    /* 별 */
    x.textAlign='center';x.textBaseline='middle';for(const s of pl.stars)if(!s.got)plEmo(x,'⭐',28+Math.sin(now*5+s.x)*2,X(s.x),Y(s.h));
    /* 비행 자국 */
    if(pl.trail.length>1){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.setLineDash([6,7]);x.beginPath();pl.trail.forEach(([a,b],i)=>i?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.lineTo(X(pl.x),Y(pl.h));x.stroke();x.setLineDash([]);}
    if(pl.on||pl.over)plPlane(x,X(pl.x),Y(pl.h)-(pl.ph==='ready'?0:6),pl.a);
    /* 안내: 착륙장 방향·거리, 바람 */
    x.textAlign='left';x.textBaseline='middle';x.font='20px Jua,sans-serif';
    if(pl.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(8,8,170,30);x.fillStyle='#fff';x.fillText(plWindTxt(),16,24);
      const px=X(pl.pad.x);if(px>PLW-20){const m=Math.max(0,Math.round((pl.pad.x-pl.x)/10));x.textAlign='right';x.fillStyle='rgba(27,26,23,.45)';x.fillRect(PLW-140,8,132,30);x.fillStyle='#fff';x.fillText(`🚩 ${m}m ▶`,PLW-16,24);}}
    x.textAlign='center';
    if(pl.ph==='ready'){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,PLH*.42-30,PLW,60);x.fillStyle='#fff';x.font='28px Jua,sans-serif';x.fillText(LT('톡 누르면 슝 던져요!','Tap to throw!'),PLW/2,PLH*.42);}
    if(pl.stall&&pl.ph==='fly'){x.fillStyle='#ff3b3b';x.font='bold 26px Jua,sans-serif';x.fillText(LT('휘청! 손을 떼요','Stall! Let go'),PLW/2,70);}
    if(pl.res){x.font='bold 40px Jua,sans-serif';x.lineWidth=7;x.strokeStyle='#1b1a17';x.strokeText(pl.res.txt,PLW/2,PLH*.38);x.fillStyle=pl.res.ok?'#ffd23f':'#fff';x.fillText(pl.res.txt,PLW/2,PLH*.38);}
    if(!pl.on){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,PLH*.42-34,PLW,68);x.fillStyle='#fff';x.font='30px Jua,sans-serif';
      x.fillText(pl.over?LT('하트를 다 썼어요! 누르면 다시','Out of hearts! Tap to retry'):LT('누르면 시작해요','Tap to start'),PLW/2,PLH*.42);}};
  let plPrev=0;
  const plLoop=ts=>{requestAnimationFrame(plLoop);if($('#v-plane').hidden){plPrev=0;return;}
    if(!plCv.width||Math.abs(plCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-plCv.width)>2)plFit();
    const dt=Math.max(0,Math.min(.04,plPrev?(ts-plPrev)/1000:0));plPrev=ts;pl.t+=dt;
    if(pl.on){if(pl.ph==='fly')plStep(dt);
      else if(pl.ph==='land'&&pl.t>1.8){if(pl.res.ok){pl.st++;plGen();plReady();}else if(pl.hearts>0)plReady();else plEnd();}
      const ct=pl.ph==='ready'?-PLW*.35:pl.x-PLW*.35;pl.cam+=(ct-pl.cam)*Math.min(1,dt*(pl.ph==='ready'?3:8));}
    plDraw();};
  requestAnimationFrame(plLoop);
  ENTER.plane=()=>{plFit();plPaint();plSay();};
  plGen();plPaint();plSay();

