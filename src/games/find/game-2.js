  const fdCfg=L=>{const cats=L<3?1:L<6?2:3;return {cats,n:Math.min(170,24+L*13),s:Math.max(30,58-L*2.6),ani:Math.min(.55,(L-1)*.12),big:L>=5,time:15+cats*10};};
  const fd={L:1,on:false,over:false,pause:false,left:0,max:0,cats:[],items:[],th:FDTH[0],hint:null,hintUsed:false,pops:[],miss:[],endT:0,nb:false,shown:-1};
  const fdGen=()=>{const c=fdCfg(fd.L),th=FDTH[(fd.L-1)%FDTH.length],cats=[],it=[];
    for(let k=0;k<c.cats;k++){let x,y,t=0;do{x=fdR(44,FW-44);y=fdR(FTOP+48,FH-44);t++;}while(t<60&&cats.some(q=>Math.hypot(q.x-x,q.y-y)<120));
      cats.push({x,y,s:c.s*fdR(.9,1.05),r:fdR(-.5,.5),e:'🐱',got:false});}
    const pool=c.big?FDANI.concat(FDBIG):FDANI;
    for(let k=0;k<c.n;k++){const s=c.s*fdR(.8,1.3);it.push({x:fdR(s/2,FW-s/2),y:fdR(FTOP+s/2,FH-s/2),s,r:fdR(-.6,.6),e:Math.random()<c.ani?fdRnd(pool):fdRnd(th.e)});}
    const cover=o=>cats.some(q=>Math.hypot(q.x-o.x,q.y-o.y)<(q.s+o.s)*.42);
    const rest=it.filter(o=>!cover(o)).concat(cats);for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
    Object.assign(fd,{th,cats,items:it.filter(cover).concat(rest),left:c.time,max:c.time,hint:null,hintUsed:false,miss:[]});fdRender();};
  /* 장면은 단계가 바뀌거나 크기가 바뀔 때만 따로 그려 두고, 매 프레임은 그 그림 위에 표시만 덧그린다 */
  const fdRender=()=>{if(!fdCv.width)return;fdSc.width=fdCv.width;fdSc.height=fdCv.height;const x=fdSX;x.setTransform(fdCv.width/FW,0,0,fdCv.height/FH,0,0);
    const g=x.createLinearGradient(0,0,0,FH);g.addColorStop(0,fd.th.bg[0]);g.addColorStop(1,fd.th.bg[1]);x.fillStyle=g;x.fillRect(0,0,FW,FH);
    x.textAlign='center';x.textBaseline='middle';
    for(const o of fd.items){x.save();x.translate(o.x,o.y);x.rotate(o.r);x.font=Math.round(o.s)+'px serif';x.fillText(o.e,0,0);x.restore();}};
  const fdFit=()=>{const r=fdCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    fdCv.width=Math.round(r.width*d);fdCv.height=Math.round(r.height*d);fdX.setTransform(fdCv.width/FW,0,0,fdCv.height/FH,0,0);fdRender();};
  window.addEventListener('resize',fdFit);
  const fdGot=()=>fd.cats.filter(q=>q.got).length;
  const fdPaint=()=>{const idle=!fd.on&&!fd.over;$('#fdLv').textContent=fd.L;
    $('#fdLeft').textContent=idle?'':LT(`🐱 ${fdGot()}/${fd.cats.length} 찾음`,`🐱 ${fdGot()}/${fd.cats.length} found`);
    fd.shown=Math.ceil(fd.left);$('#fdTime').textContent=idle?'':LT(`⏱ ${fd.shown}초`,`⏱ ${fd.shown}s`);
    $('#fdBestLine').textContent=S.find.best?LT(`최고 ${S.find.best}단계`,`Best: stage ${S.find.best}`):'';
    $('#fdGo').textContent=fd.on?(fd.sure>performance.now()?LT('한 번 더 누르면 처음부터','Tap again to restart'):LT('↺ 처음부터','↺ Start over')):fd.over?LT('다시 시작','Play again'):LT('시작','Start');
    $('#fdHint').textContent=LT('💡 힌트 (-5초)','💡 Hint (-5s)');$('#fdHint').disabled=!fd.on||fd.pause||fd.hintUsed;
    fdCv.setAttribute('aria-label',LT('솔캣이 숨어 있는 그림','Picture where Solcat is hiding'));};
  const fdGoal=()=>LT(`${fd.th.n[0]}에 숨은 솔캣 ${fd.cats.length}마리를 찾아요!`,`Find ${fd.cats.length} Solcat${fd.cats.length>1?'s':''} hiding in ${fd.th.n[1]}!`);
  const fdIntro=()=>{$('#fdMsg').textContent=LT('시작을 누르면 그림이 나와요. 솔캣 🐱을 찾아 톡!','Press Start to see the picture. Find Solcat 🐱 and tap it!');};
  const fdEndSay=()=>{const n=fd.L-1;$('#fdMsg').textContent=LT(`시간이 다 됐어요. 솔캣은 동그라미 친 곳에 있었어요. `,`Time’s up! Solcat was in the circles. `)
      +(n?LT(`${n}단계까지 깼어요.`,`You cleared ${n} stage${n===1?'':'s'}.`):LT('다음엔 꼭 찾을 수 있어요!','You’ll find it next time!'))
      +(fd.nb?LT(' 새 최고 기록!',' New best!'):'');};
  LANGCB.push(()=>{fdPaint();if(fd.over)fdEndSay();else if(fd.on)$('#fdMsg').textContent=fdGoal();else fdIntro();});
  const fdPop=(x,y,txt,col='#ffd23f',l=1)=>fd.pops.push({x,y,txt,col,l,l0:l});
  const fdLevel=()=>{fd.pause=false;fdGen();$('#fdMsg').textContent=fdGoal();fdPop(FW/2,FTOP+60,LT(`${fd.L}단계 · ${fd.th.n[0]}`,`Stage ${fd.L} · ${fd.th.n[1]}`),'#fff',1.4);fdPaint();};
  const fdStart=()=>{if(fd.on)return;Object.assign(fd,{L:1,on:true,over:false,pops:[],nb:false,sure:0,run:(fd.run||0)+1});sfx('start');fdLevel();
    if(innerWidth<=720)fdCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const fdEnd=()=>{fd.on=false;fd.over=true;fd.endT=performance.now();fd.left=0;sfx('end');fdEndSay();
    if(fd.nb)toast(LT(`🐱 새 최고 기록! ${S.find.best}단계`,`🐱 New best! Stage ${S.find.best}`));fdPaint();};
  const fdClear=()=>{fd.pause=true;if(fd.L>(S.find.best||0)){S.find.best=fd.L;fd.nb=true;save();}
    sfx('perfect');fdPop(FW/2,FH/2,LT(`${fd.L}단계 성공!`,`Stage ${fd.L} clear!`),'#ffd23f',1.3);
    $('#fdMsg').textContent=LT('다 찾았어요! 다음 단계로 가요.','Found them all! On to the next stage.');fdPaint();
    const run=fd.run;setTimeout(()=>{if(!fd.on||fd.run!==run)return;fd.L++;fdLevel();},1300);};
  fdCv.addEventListener('pointerdown',e=>{e.preventDefault();
    if(!fd.on){if(performance.now()-fd.endT>900)fdStart();return;}
    if(fd.pause)return;
    const r=fdCv.getBoundingClientRect(),x=(e.clientX-r.left)*FW/r.width,y=(e.clientY-r.top)*FH/r.height;
    const c=fd.cats.find(q=>!q.got&&Math.hypot(q.x-x,q.y-y)<Math.max(26,q.s*.62));
    if(c){c.got=true;sfx('good');fdPop(c.x,c.y-c.s*.8,LT('찾았다!','Found!'));if(fd.hint&&Math.hypot(fd.hint.cx-c.x,fd.hint.cy-c.y)<1)fd.hint=null;
      if(fd.cats.every(q=>q.got))fdClear();fdPaint();return;}
    if(fd.cats.some(q=>q.got&&Math.hypot(q.x-x,q.y-y)<Math.max(26,q.s*.62)))return;
    fd.left=Math.max(0,fd.left-3);fd.miss.push({x,y,l:.7});fdPop(x,y-30,LT('-3초','-3s'),'#ff6b6b',.8);sfx('bad');fdPaint();});
  fdCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 게임 중에는 '처음부터' 버튼: 실수로 누르지 않게 2.5초 안에 한 번 더 눌러야 1단계부터 다시 */
  $('#fdGo').onclick=()=>{if(!fd.on){fdStart();return;}
    if(fd.sure>performance.now()){fd.on=false;fd.hint=null;fdStart();return;}
    fd.sure=performance.now()+2500;fdPaint();setTimeout(fdPaint,2600);};
  $('#fdHint').onclick=()=>{if(!fd.on||fd.pause||fd.hintUsed)return;const c=fd.cats.find(q=>!q.got);if(!c)return;
    const a=Math.random()*Math.PI*2,d=fdR(20,55);fd.hint={x:c.x+Math.cos(a)*d,y:c.y+Math.sin(a)*d,cx:c.x,cy:c.y,t:0};fd.hintUsed=true;
    fd.left=Math.max(0,fd.left-5);sfx('bonus');$('#fdMsg').textContent=LT('💡 노란 동그라미 안을 잘 봐요!','💡 Look inside the yellow circle!');fdPaint();};
  const fdDraw=()=>{const x=fdX;
    if(!fd.on&&!fd.over){const g=x.createLinearGradient(0,0,0,FH);g.addColorStop(0,'#dff5c8');g.addColorStop(1,'#9fd479');x.fillStyle=g;x.fillRect(0,0,FW,FH);
      x.textAlign='center';x.textBaseline='middle';x.font='110px serif';x.fillText('🔍',FW/2,FH*.36);x.fillStyle='#1b1a17';
      x.font='38px Jua,sans-serif';x.fillText(LT('숨은 솔캣을 찾아라!','Find hidden Solcat!'),FW/2,FH*.58);x.font='26px Jua,sans-serif';x.fillText(LT('누르면 시작해요','Tap to start'),FW/2,FH*.67);return;}
    x.drawImage(fdSc,0,0,FW,FH);
    /* 남은 시간 막대 */
    const f=fd.max?fd.left/fd.max:0;x.fillStyle='rgba(27,26,23,.35)';x.fillRect(0,0,FW,FTOP);x.fillStyle=f>.5?'#5fd35f':f>.25?'#ffd23f':'#ff6b6b';x.fillRect(0,0,FW*f,FTOP);
    if(fd.hint){const h=fd.hint,p=1+Math.sin(h.t*6)*.06;x.strokeStyle='#ffd23f';x.lineWidth=6;x.setLineDash([12,8]);x.beginPath();x.arc(h.x,h.y,90*p,0,Math.PI*2);x.stroke();x.setLineDash([]);}
    if(fd.over){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,FH-80,FW,80);x.fillStyle='#fff';x.font='28px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';
      x.fillText(LT('시간 끝! 누르면 다시 해요','Time’s up! Tap to play again'),FW/2,FH-40);}
    for(const q of fd.cats){if(!q.got&&!fd.over)continue;x.strokeStyle=q.got?'#ff3b3b':'#ffd23f';x.lineWidth=5;x.beginPath();x.arc(q.x,q.y,q.s*.72,0,Math.PI*2);x.stroke();
      if(!q.got){x.strokeStyle='#1b1a17';x.lineWidth=2;x.stroke();}}
    for(const m of fd.miss){x.globalAlpha=Math.min(1,m.l*2);x.strokeStyle='#ff3b3b';x.lineWidth=5;x.beginPath();x.moveTo(m.x-12,m.y-12);x.lineTo(m.x+12,m.y+12);x.moveTo(m.x+12,m.y-12);x.lineTo(m.x-12,m.y+12);x.stroke();}x.globalAlpha=1;
    x.textAlign='center';x.textBaseline='middle';
    for(const p of fd.pops){const py=p.y-(p.l0-p.l)*30,px=Math.max(130,Math.min(FW-130,p.x));x.globalAlpha=Math.min(1,p.l*2);x.font='bold 32px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,px,py);x.fillStyle=p.col;x.fillText(p.txt,px,py);}x.globalAlpha=1;
    };
  let fdPrev=0;
  const fdLoop=ts=>{requestAnimationFrame(fdLoop);if($('#v-find').hidden){fdPrev=0;return;}
    if(!fdCv.width||Math.abs(fdCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-fdCv.width)>2)fdFit();
    const dt=Math.max(0,Math.min(.04,fdPrev?(ts-fdPrev)/1000:0));fdPrev=ts;
    if(fd.on&&!fd.pause){fd.left-=dt;if(fd.left<=0){fdEnd();}else if(Math.ceil(fd.left)!==fd.shown)fdPaint();}
    if(fd.hint)fd.hint.t+=dt;for(const m of fd.miss)m.l-=dt;fd.miss=fd.miss.filter(m=>m.l>0);for(const p of fd.pops)p.l-=dt;fd.pops=fd.pops.filter(p=>p.l>0);
    fdDraw();};
  requestAnimationFrame(fdLoop);
  ENTER.find=()=>{fdFit();fdPaint();};
  fdPaint();fdIntro();

