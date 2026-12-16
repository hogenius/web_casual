  /* ===== 솔캣 채소 썰기 =====
     캔버스 논리 크기 800x600. 냄비(아래 가운데)에서 재료를 위로 던지고 중력으로 떨어진다.
     포인터를 끄는 선분과 재료 원이 닿으면 썰림 → 두 조각 + 즙 방울.
     한 번 긋기(누름~뗌)에 3개 이상 썰면 콤보 보너스(+썬 개수). 황금 고구마 +10, 놓쳐도 하트는 안 줄어듦.
     썰지 못하고 떨어진 채소·과일, 썬 축구공 → 하트 -1. 하트 0이면 끝. 시간이 갈수록 더 자주, 더 많이 던진다
     10초 타임어택(ch.ta): 3·2·1 뒤 10초 동안 과일만 쏟아진다. 점수 = 썬 개수. 축구공·하트·콤보·황금 고구마 없음. 기록은 S.chop.ta */
  S.chop=S.chop||{best:0};
  const CHK=[{e:'🥕',ko:'당근',en:'Carrot',c:'#ff8a1f',r:48},{e:'🥒',ko:'오이',en:'Cucumber',c:'#7cc35a',r:48},{e:'🧅',ko:'양파',en:'Onion',c:'#f3e3c0',r:46},
    {e:'🍎',ko:'사과',en:'Apple',c:'#ff5a5a',r:46},{e:'🍉',ko:'수박',en:'Watermelon',c:'#ff4d6d',r:56},{e:'🍍',ko:'파인애플',en:'Pineapple',c:'#ffd23f',r:52}];
  const CHG={e:'🍠',ko:'황금 고구마',en:'Golden sweet potato',c:'#ffd23f',r:48,gold:true},CHB={e:'⚽',ko:'축구공',en:'Soccer ball',r:44,ball:true};
  /* 타임어택: 화면에 늘 CHTN개쯤 떠 있게 채운다(썰면 바로 새로 나옴 → 빨리 썰수록 더 많이 나와 점수에 끝이 없음) */
  const CHTA=10,CHTN=[32,46],CHTGAP=.02,CHTSP=1.2,CHTPOT=[150,400,650],
    CHF=[CHK[3],CHK[4],CHK[5],{e:'🍊',ko:'귤',en:'Tangerine',c:'#ff9f2e',r:46},{e:'🍑',ko:'복숭아',en:'Peach',c:'#ffab91',r:46},{e:'🍓',ko:'딸기',en:'Strawberry',c:'#ff4d5e',r:46}];
  const chCv=$('#chCv'),chX=chCv.getContext('2d'),CW=800;let CH=600;
  const ch={on:false,over:false,score:0,hearts:3,t:0,next:0,obj:[],bits:[],drops:[],trail:[],pops:[],swipe:0,down:false,last:null,cnt:{},flash:0,ta:false,pid:null};
  const chFit=()=>{const r=chCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,window.devicePixelRatio||1);
    CH=Math.round(CW*r.height/r.width);chCv.width=Math.round(r.width*d);chCv.height=Math.round(r.height*d);chX.setTransform(chCv.width/CW,0,0,chCv.height/CH,0,0);};
  window.addEventListener('resize',chFit);
  const chPaint=()=>{$('#chScore').textContent=ch.score.toLocaleString(LT('ko-KR','en-US'));
    $('#chLbl').textContent=ch.ta?LT('썬 과일','Fruit sliced'):LT('점수','Score');
    $('#chHearts').textContent=ch.ta?LT('⏱ 타임어택','⏱ Time Attack'):'❤️'.repeat(Math.max(0,ch.hearts))+'🤍'.repeat(3-Math.max(0,ch.hearts));
    if(ch.ta)$('#chHearts').removeAttribute('aria-label');else $('#chHearts').setAttribute('aria-label',LT(`하트 ${ch.hearts}개`,`${ch.hearts} hearts`));
    $('#chBestLine').textContent=ch.ta?(S.chop.ta?LT(`최고 ${S.chop.ta}개`,`Best ${S.chop.ta}`):''):S.chop.best?LT(`최고 ${S.chop.best.toLocaleString('ko-KR')}점`,`Best ${S.chop.best.toLocaleString('en-US')}`):'';
    $('#chGo').textContent=ch.on&&!ch.ta?LT('써는 중…','Chopping…'):ch.over&&!ch.ta?LT('다시 시작','Play again'):LT('시작','Start');
    $('#chTa').textContent=ch.on&&ch.ta?LT('써는 중…','Chopping…'):ch.over&&ch.ta?LT('⏱ 다시 10초','⏱ 10 more seconds'):LT('⏱ 10초 타임어택','⏱ 10-Second Attack');$('#chGo').disabled=$('#chTa').disabled=ch.on;
    chCv.setAttribute('aria-label',LT('채소를 써는 도마','Chopping board'));};
  let chEndInfo=null;
  const chEndSay=()=>{if(!chEndInfo)return;const {nb,top}=chEndInfo;
    $('#chMsg').textContent=(ch.ta?LT(`끝! 10초 동안 과일 ${ch.score}개를 썰었어요.`,`Done! You sliced ${ch.score} ${ch.score===1?'fruit':'fruits'} in 10 seconds.`):LT(`끝! ${ch.score.toLocaleString('ko-KR')}점이에요.`,`Done! You scored ${ch.score.toLocaleString('en-US')}.`))
      +(top?LT(` 제일 많이 썬 건 ${top.e} ${top.ko} ${chEndInfo.n}개.`,` Most sliced: ${top.e} ×${chEndInfo.n}.`):'')+(nb?LT(' 새 최고 기록!',' New best!'):'');};
  const chIntro=()=>{if(!ch.on&&!ch.over)$('#chMsg').textContent=LT('시작을 누르면 솔캣이 던지기 시작해요.','Press Start and Solcat starts tossing!');};
  LANGCB.push(()=>{chPaint();if(ch.over)chEndSay();else chIntro();});
  const chSlice=()=>{if(!cAudio())return;const t0=cAC.currentTime;burst(t0,.07,4200,.16);tone(1400,t0,.05,'sine',.05,700);};
  /* 난이도: 10초마다 1단계씩 올라 12단계(2분)에서 멈춘다. f=0→1
     한 번에 던지는 수 1~2개→최대 8개, 간격 1.8~2.2초→0.6~1.0초, 축구공 6%→25%, 날아가는 속도 1배→1.6배(높이는 같음) */
  const CHMAX=12,chLv=()=>Math.min(CHMAX,Math.floor(ch.t/10));
  const chToss=()=>{const L=chLv(),lv=L/CHMAX,n=1+Math.floor(Math.random()*(2+Math.floor(L/2)));
    for(let k=0;k<n;k++){const rnd=Math.random();
      const kind=rnd<.06+lv*.19?CHB:rnd<.11+lv*.19?CHG:CHK[Math.floor(Math.random()*CHK.length)];
      const x=260+Math.random()*280,tx=120+Math.random()*560,vy=-(720+Math.random()*180)*Math.sqrt(CH/600),flight=-2*vy/900;
      ch.obj.push({k:kind,x,y:CH+40,vx:(tx-x)/flight,vy,rot:Math.random()*6,vr:(Math.random()-.5)*5,born:ch.t+k*.18});}
    ch.next=ch.t+1.8-lv*1.2+Math.random()*.4;};
  const chPour=()=>{const n=ch.obj.filter(o=>!o.cut).length,want=CHTN[0]+(CHTN[1]-CHTN[0])*ch.t/CHTA;if(n>=want)return;
    const x=CHTPOT[Math.floor(Math.random()*3)]+(Math.random()-.5)*70,tx=70+Math.random()*(CW-140),vy=-(680+Math.random()*310)*Math.sqrt(CH/600);
    ch.obj.push({k:CHF[Math.floor(Math.random()*CHF.length)],x,y:CH+40,vx:(tx-x)/(-2*vy/900),vy,rot:Math.random()*6,vr:(Math.random()-.5)*7,born:ch.t});};
  const chLose=why=>{ch.hearts--;ch.flash=.35;sfx('bad');chPaint();
    if(why)$('#chMsg').textContent=why;
    if(ch.hearts<=0)chEnd();};
  const chEnd=()=>{ch.on=false;ch.over=true;let top=null,n=0;for(const k of ch.ta?CHF:CHK)if((ch.cnt[k.e]||0)>n){n=ch.cnt[k.e];top=k;}
    const key=ch.ta?'ta':'best',nb=ch.score>(S.chop[key]||0);if(nb){S.chop[key]=ch.score;save();}chEndInfo={nb,top,n};chEndSay();sfx(nb?'perfect':'end');
    if(nb&&ch.score>0)toast(LT(`🔪 새 최고 기록! ${ch.score.toLocaleString('ko-KR')}${ch.ta?'개':'점'}`,`🔪 New best! ${ch.score.toLocaleString('en-US')}`));chPaint();};
  const chCut=(o,ang)=>{o.cut=true;const k=o.k;
    if(k.ball){chLose(LT('앗, 축구공을 잘랐어요! 하트 -1','Oops, you sliced the soccer ball! −1 heart'));
      for(let i=0;i<10;i++)ch.drops.push({x:o.x,y:o.y,vx:(Math.random()-.5)*400,vy:(Math.random()-.5)*400,c:'#999',l:.5});return;}
    if(!ch.ta||ch.t-ch.snd>.05){ch.snd=ch.t;chSlice();}ch.swipe++;const pts=k.gold?10:1;ch.score+=pts;ch.cnt[k.e]=(ch.cnt[k.e]||0)+1;
    if(!ch.ta)ch.pops.push({x:o.x,y:o.y-20,txt:'+'+pts,l:.8,gold:!!k.gold});if(k.gold)sfx('bonus');
    for(const s of [-1,1])ch.bits.push({k,x:o.x,y:o.y,vx:o.vx*.4+Math.cos(ang+Math.PI/2)*s*120,vy:o.vy*.3-60+Math.sin(ang+Math.PI/2)*s*120,rot:o.rot,vr:o.vr+s*3,ang,s,l:ch.ta?.6:1.6});
    for(let i=0;i<(ch.ta?5:12);i++)ch.drops.push({x:o.x,y:o.y,vx:(Math.random()-.5)*500,vy:(Math.random()-.7)*420,c:k.c,l:.6+Math.random()*.4});
    chPaint();};
  const chSwipeEnd=()=>{if(ch.swipe>=3&&ch.on&&!ch.ta){const b=ch.swipe;ch.score+=b;sfx('good');
      ch.pops.push({x:ch.last?.x??CW/2,y:(ch.last?.y??CH/2)-40,txt:LT(`${b}개 한 번에! +${b}`,`${b} in one swipe! +${b}`),l:1.2,combo:true});chPaint();}
    ch.swipe=0;};
  const chPt=e=>{const r=chCv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*CW,y:(e.clientY-r.top)/r.height*CH,t:performance.now()};};
  const segHit=(a,b,o,r)=>{const dx=b.x-a.x,dy=b.y-a.y,L=dx*dx+dy*dy;let u=L?((o.x-a.x)*dx+(o.y-a.y)*dy)/L:0;u=Math.max(0,Math.min(1,u));
    const px=a.x+u*dx-o.x,py=a.y+u*dy-o.y;return px*px+py*py<r*r;};
  chCv.addEventListener('pointerdown',e=>{e.preventDefault();ch.down=true;ch.pid=e.pointerId;ch.swipe=0;ch.last=chPt(e);ch.trail=[ch.last];try{chCv.setPointerCapture(e.pointerId);}catch(_){}});
  chCv.addEventListener('pointermove',e=>{if(!ch.down||e.pointerId!==ch.pid)return;const p=chPt(e),a=ch.last;ch.last=p;ch.trail.push(p);
    if(!ch.on)return;const ang=Math.atan2(p.y-a.y,p.x-a.x);
    for(const o of ch.obj)if(!o.cut&&o.born<=ch.t&&segHit(a,p,o,o.k.r+6))chCut(o,ang);});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])chCv.addEventListener(k,e=>{if(!ch.down||e.pointerId!==ch.pid)return;ch.down=false;chSwipeEnd();});
  const chDraw=()=>{const x=chX;x.clearRect(0,0,CW,CH);
    x.fillStyle='#fff6e0';x.fillRect(0,0,CW,CH);x.strokeStyle='rgba(201,123,60,.18)';x.lineWidth=2;
    for(let i=1;i*80<CH;i++){x.beginPath();x.moveTo(0,i*80);x.lineTo(CW,i*80);x.stroke();}
    /* 냄비와 솔캣 */
    x.fillStyle='#c7ccd3';x.strokeStyle='#1b1a17';x.lineWidth=5;
    for(const c of ch.ta?CHTPOT:[400]){x.beginPath();x.moveTo(c-100,CH-60);x.lineTo(c+100,CH-60);x.lineTo(c+80,CH+10);x.lineTo(c-80,CH+10);x.closePath();x.fill();x.stroke();}
    x.font='56px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1b1a17';x.fillText('🐱',ch.ta?525:560,CH-58);
    x.textBaseline='middle';
    for(const d of ch.drops){x.globalAlpha=Math.max(0,d.l*1.4);x.fillStyle=d.c;x.beginPath();x.arc(d.x,d.y,5,0,7);x.fill();}x.globalAlpha=1;
    for(const o of ch.obj){if(o.cut||o.born>ch.t)continue;x.save();x.translate(o.x,o.y);x.rotate(o.rot);
      if(o.k.gold){x.shadowColor='#ffd23f';x.shadowBlur=28;}x.font=`${o.k.r*2}px serif`;x.fillText(o.k.e,0,4);x.restore();}
    for(const b of ch.bits){x.save();x.globalAlpha=Math.min(1,b.l);x.translate(b.x,b.y);x.rotate(b.ang);x.beginPath();x.rect(-80,b.s<0?-80:0,160,80);x.clip();
      x.rotate(b.rot-b.ang);x.font=`${b.k.r*2}px serif`;x.fillText(b.k.e,0,4);x.restore();}
    const now=performance.now(),tr=ch.trail.filter(p=>now-p.t<140);
    if(tr.length>1){x.lineCap='round';x.lineJoin='round';
      for(let i=1;i<tr.length;i++){const f=1-(now-tr[i].t)/140;x.strokeStyle=`rgba(255,255,255,${.9*f})`;x.lineWidth=4+12*f;x.beginPath();x.moveTo(tr[i-1].x,tr[i-1].y);x.lineTo(tr[i].x,tr[i].y);x.stroke();
        x.strokeStyle=`rgba(27,26,23,${.5*f})`;x.lineWidth=2;x.stroke();}}
    for(const p of ch.pops){x.globalAlpha=Math.min(1,p.l*2);x.font=p.combo?'bold 34px Jua,sans-serif':'bold 30px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,p.x,p.y);x.fillStyle=p.gold||p.combo?'#ffd23f':'#fff';x.fillText(p.txt,p.x,p.y);}x.globalAlpha=1;
    if(ch.flash>0){x.fillStyle=`rgba(255,60,60,${ch.flash})`;x.fillRect(0,0,CW,CH);}
    if(ch.ta&&ch.on){const left=Math.max(0,CHTA-Math.max(0,ch.t)),hot=left<=3;
      x.fillStyle='#fff';x.strokeStyle='#1b1a17';x.lineWidth=4;x.beginPath();x.rect(20,18,CW-40,24);x.fill();x.fillStyle=hot?'#ff5a5a':'#ff8a1f';x.fillRect(22,20,(CW-44)*left/CHTA,20);x.stroke();
      x.lineJoin='round';x.lineWidth=10;x.strokeStyle='#fff';x.font='64px Jua,sans-serif';x.fillStyle=hot?'#e03131':'#1b1a17';const s=left.toFixed(1);x.strokeText(s,CW/2,86);x.fillText(s,CW/2,86);
      if(ch.t<0){x.font='200px Jua,sans-serif';x.lineWidth=20;x.fillStyle='#ff8a1f';const c=String(Math.ceil(-ch.t/.7));x.strokeText(c,CW/2,CH/2);x.fillText(c,CW/2,CH/2);}}
    if(!ch.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(0,CH/2-46,CW,92);x.fillStyle='#fff';x.font='40px Jua,sans-serif';
      x.fillText(ch.over?ch.ta?LT(`끝! 과일 ${ch.score}개`,`Done! ${ch.score} sliced`):LT('끝! 다시 시작을 눌러요','Done! Press Play again'):LT('시작을 누르세요','Press Start'),CW/2,CH/2);}};
  let chPrev=0;
  const chLoop=ts=>{requestAnimationFrame(chLoop);if($('#v-chop').hidden){chPrev=0;return;}
    if(!chCv.width||Math.abs(chCv.getBoundingClientRect().width*Math.min(2,window.devicePixelRatio||1)-chCv.width)>2)chFit();
    const dt=chPrev?Math.min(.05,(ts-chPrev)/1000):0;chPrev=ts;
    if(ch.on&&ch.ta){const was=Math.ceil(-ch.t/.7),wl=Math.ceil(CHTA-ch.t);ch.t+=dt;
      if(ch.t<0){if(Math.ceil(-ch.t/.7)<was)sfx('pop');}
      else{if(was>0)sfx('start');else if(wl<=4&&Math.ceil(CHTA-ch.t)<wl&&ch.t<CHTA)sfx('pop');
        for(ch.acc+=dt;ch.acc>=CHTGAP;ch.acc-=CHTGAP)chPour();}
      const ds=dt*CHTSP;for(const o of ch.obj){o.vy+=900*ds;o.x+=o.vx*ds;o.y+=o.vy*ds;o.rot+=o.vr*ds;}
      ch.obj=ch.obj.filter(o=>!o.cut&&!(o.vy>0&&o.y>CH+70));
      if(ch.t>=CHTA){ch.swipe=0;chEnd();}}
    else if(ch.on){ch.t+=dt;const L=chLv();
      if(L>ch.lv){ch.lv=L;ch.sp=1+L/CHMAX*.6;sfx('pop');
        ch.pops.push({x:CW/2,y:CH*.3,txt:L>=CHMAX?LT('최고 단계!','Max level!'):LT(`${L+1}단계! 더 빨라져요`,`Level ${L+1}! Faster!`),l:1.4,combo:true});}
      if(ch.t>=ch.next)chToss();const ds=dt*ch.sp;
      for(const o of ch.obj){if(o.born>ch.t)continue;o.vy+=900*ds;o.x+=o.vx*ds;o.y+=o.vy*ds;o.rot+=o.vr*ds;
        if(!o.cut&&o.vy>0&&o.y>CH+o.k.r+10){o.cut=true;o.gone=true;if(!o.k.ball&&!o.k.gold&&ch.on)chLose(LT(`${o.k.e} 놓쳤어요! 하트 -1`,`Missed a ${o.k.e}! −1 heart`));}}
      ch.obj=ch.obj.filter(o=>!(o.cut&&(o.gone||o.y>CH+60))&&o.y<CH+200);}
    for(const b of ch.bits){b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vr*dt;b.l-=dt;}ch.bits=ch.bits.filter(b=>b.l>0&&b.y<CH+80);
    for(const d of ch.drops){d.vy+=700*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.l-=dt;}ch.drops=ch.drops.filter(d=>d.l>0);
    for(const p of ch.pops){p.y-=40*dt;p.l-=dt;}ch.pops=ch.pops.filter(p=>p.l>0);
    ch.flash=Math.max(0,ch.flash-dt);chDraw();};
  requestAnimationFrame(chLoop);
  const chStart=ta=>{Object.assign(ch,{ta,on:true,over:false,score:0,hearts:3,t:ta?-2.1:0,acc:0,snd:-1,swipe:0,lv:0,sp:1,next:.6,obj:[],bits:[],drops:[],pops:[],cnt:{},flash:0});chEndInfo=null;
    $('#chMsg').textContent=ta?LT('10초 동안 쓱쓱! 과일만 나오니 마음껏 썰어요.','Slice away for 10 seconds! It’s all fruit, so go wild.'):LT('쓱! 그어서 썰어요. 축구공은 조심!','Swipe to slice! Watch out for the soccer ball!');sfx(ta?'pop':'start');chPaint();
    if(innerWidth<=720)chCv.scrollIntoView({block:'center',behavior:'smooth'});};
  $('#chGo').onclick=()=>chStart(false);$('#chTa').onclick=()=>chStart(true);
  ENTER.chop=()=>{chFit();chPaint();};
  chPaint();chIntro();

