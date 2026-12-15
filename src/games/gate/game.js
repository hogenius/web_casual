  /* ===== 숫자 문 통과 =====
     위에서 내려다보는 길. 솔캣 무리가 앞으로 달리고, 좌우로 끌어서 줄마다 왼쪽/오른쪽 문 중 하나를 지난다.
     문: +a, ×b(파랑) / −a, ÷2, 강아지 떼 −a(빨강). ÷는 버림. 0마리가 되면 실패.
     길 끝 강아지 무리와 한 마리씩 맞바꾸며 싸워서 남으면 승리 → 다음 단계(줄 수·숫자 커짐).
     강아지 무리 수 = 매 줄 더 좋은 문을 골랐을 때의 최댓값 × (0.55 + 0.03×단계, 최대 0.79).
     모든 문 계산이 '들어온 수가 많을수록 나가는 수도 많은' 꼴이라, 줄마다 더 큰 쪽을 고르는 게 곧 최선이다. */
  S.gate=S.gate||{best:0};
  const gtCv=$('#gtCv'),gtX=gtCv.getContext('2d'),GTW=480,GTL=60,GTR=420,GTGAP=300;let GTH=640;
  const ngt={on:false,over:false,ph:'idle',st:1,n:5,x:240,tx:240,dist:0,rows:[],boss:0,bossD:0,bn:0,t:0,ft:0,pops:[],res:null,endT:0,nb:false,key:0};
  const gtR=n=>Math.floor(Math.random()*n);
  const gtApply=(n,g)=>g.op==='+'?n+g.v:g.op==='×'?n*g.v:g.op==='÷'?Math.floor(n/g.v):n-g.v;
  const gtGood=g=>g.op==='+'||g.op==='×';
  const gtTxt=g=>g.op==='dog'?`−${g.v}`:g.op==='-'?`−${g.v}`:`${g.op}${g.v}`;
  const gtGen=()=>{const s=ngt.st,good=()=>Math.random()<.35?{op:'×',v:s>3&&Math.random()<.25?3:2}:{op:'+',v:5*(1+gtR(2+s))},
      bad=()=>{const r=Math.random();return r<.22?{op:'÷',v:2}:r<.6?{op:'dog',v:3+gtR(4+s*3)}:{op:'-',v:5*(1+gtR(1+s))};};
    const rows=[],N=Math.min(13,5+s);let best=5;
    for(let i=0;i<N;i++){const r=Math.random();let a=good(),b=r<.45?good():r<.92?bad():bad();if(Math.random()<.5)[a,b]=[b,a];
      rows.push({d:420+i*GTGAP,L:a,R:b,done:false,pick:null});best=Math.min(9999,Math.max(gtApply(best,a),gtApply(best,b)));}
    ngt.rows=rows;ngt.bossD=420+N*GTGAP+120;ngt.boss=Math.max(3,Math.round(best*Math.min(.79,.55+.03*s)));ngt.bn=ngt.boss;};
  const gtPaint=()=>{$('#gtSt').textContent=ngt.st;$('#gtN').textContent=LT(`🐱 ${ngt.n}마리`,`🐱 ${ngt.n}`);
    $('#gtBoss').textContent=ngt.on||ngt.over?LT(`끝에 🐶 ${ngt.boss}마리`,`🐶 ${ngt.boss} at the end`):'';
    $('#gtBestLine').textContent=S.gate.best?LT(`최고 ${S.gate.best}단계`,`Best: stage ${S.gate.best}`):'';
    $('#gtGo').textContent=ngt.on?LT('달리는 중…','Running…'):ngt.over?LT('다시 시작','Play again'):LT('시작','Start');$('#gtGo').disabled=ngt.on;
    gtCv.setAttribute('aria-label',LT('솔캣 무리가 숫자 문을 지나는 길','Road where the Solcat crowd passes number gates'));};
  const gtSay=()=>{const m=$('#gtMsg');
    if(ngt.over){m.textContent=LT(`졌어요! ${ngt.st-1}단계까지 깼어요.`,`You lost! Cleared ${ngt.st-1} stage${ngt.st===2?'':'s'}.`)+(ngt.nb?LT(' 새 최고 기록!',' New best!'):'');return;}
    if(!ngt.on){m.textContent=LT('시작을 누르면 솔캣 5마리가 달리기 시작해요.','Press Start and 5 Solcats start running.');return;}
    m.textContent=LT(`좌우로 끌어서 더 좋은 문을 골라요. 끝에 강아지 ${ngt.boss}마리가 기다려요!`,`Drag left or right to pick the better gate. ${ngt.boss} puppies wait at the end!`);};
  LANGCB.push(()=>{gtPaint();gtSay();});
  const gtPop=(txt,col,x,y)=>ngt.pops.push({txt,col,x,y,l:1});
  const gtStage=()=>{gtGen();Object.assign(ngt,{ph:'run',n:5,dist:0,t:0,res:null,pops:[]});gtSay();gtPaint();};
  const gtStart=()=>{if(ngt.on)return;Object.assign(ngt,{on:true,over:false,st:1,nb:false,x:240,tx:240});sfx('start');gtStage();
    if(innerWidth<=720)gtCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const gtLose=why=>{ngt.ph='res';ngt.t=0;ngt.res={ok:false,txt:why};sfx('bad');};
  const gtEnd=()=>{ngt.on=false;ngt.over=true;ngt.ph='idle';ngt.endT=performance.now();sfx('end');
    if(ngt.nb)toast(LT(`🐱 새 최고 기록! ${S.gate.best}단계`,`🐱 New best! Stage ${S.gate.best}`));gtSay();gtPaint();};
  const gtPt=e=>{const r=gtCv.getBoundingClientRect();return (e.clientX-r.left)*GTW/r.width;};
  gtCv.addEventListener('pointerdown',e=>{e.preventDefault();if(!ngt.on){if(performance.now()-ngt.endT>900)gtStart();return;}ngt.tx=gtPt(e);});
  gtCv.addEventListener('pointermove',e=>{if(!ngt.on)return;if(e.pointerType!=='mouse'&&!e.buttons)return;ngt.tx=gtPt(e);});
  gtCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-gate').hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();ngt.key=e.key==='ArrowLeft'?-1:1;}
    else if((e.key===' '||e.key==='Enter')&&!ngt.on&&!(document.activeElement&&document.activeElement.tagName==='BUTTON')){e.preventDefault();gtStart();}});
  window.addEventListener('keyup',e=>{if((e.key==='ArrowLeft'&&ngt.key<0)||(e.key==='ArrowRight'&&ngt.key>0))ngt.key=0;});
  $('#gtGo').onclick=gtStart;
  const gtFit=()=>{const r=gtCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    GTH=Math.round(GTW*r.height/r.width);gtCv.width=Math.round(r.width*d);gtCv.height=Math.round(r.height*d);gtX.setTransform(gtCv.width/GTW,0,0,gtCv.height/GTH,0,0);};
  window.addEventListener('resize',gtFit);
  /* 크롬은 컬러 이모지에도 fillStyle 투명도를 곱하므로 이모지 전에는 불투명 색으로 */
  const gtEmo=(x,e,s,px,py)=>{x.fillStyle='#000';x.font=s+'px serif';x.fillText(e,px,py);};
  const gtCrowd=(x,e,n,cx,cy,max=40,s=24)=>{const k=Math.min(n,max);for(let i=0;i<k;i++){const r=Math.sqrt(i)*10.5,a=i*2.4;gtEmo(x,e,s,cx+Math.cos(a)*r,cy+Math.sin(a)*r*.7);}};
  const gtTag=(x,txt,px,py,bg)=>{x.font='bold 22px Jua,sans-serif';const w=Math.max(44,x.measureText(txt).width+22);x.fillStyle=bg;x.strokeStyle='#1b1a17';x.lineWidth=3;
    x.beginPath();if(x.roundRect)x.roundRect(px-w/2,py-16,w,32,16);else x.rect(px-w/2,py-16,w,32);x.fill();x.stroke();x.fillStyle='#1b1a17';x.fillText(txt,px,py+1);};
  const gtDraw=()=>{const x=gtX,PY=GTH-150,Y=d=>PY-(d-ngt.dist),now=performance.now()/1000;
    x.fillStyle='#9fd479';x.fillRect(0,0,GTW,GTH);x.fillStyle='#d8d2c4';x.fillRect(GTL,0,GTR-GTL,GTH);x.fillStyle='#1b1a17';x.fillRect(GTL-4,0,4,GTH);x.fillRect(GTR,0,4,GTH);
    x.fillStyle='#fff';for(let y=-40+(ngt.dist%60);y<GTH;y+=60)x.fillRect(237,y,6,30);
    x.textAlign='center';x.textBaseline='middle';
    for(let i=0;i<10;i++){const yy=((i*170+ngt.dist)%1700)-100;gtEmo(x,i%3?'🌳':'🌷',i%3?40:26,i%2?28:452,yy);}
    for(const r of ngt.rows){const y=Y(r.d);if(y<-60||y>GTH+60)continue;
      for(const [g,l,side] of [[r.L,GTL,'L'],[r.R,240,'R']]){const w=180,c=l+w/2,picked=r.done&&r.pick===side;
        if(r.done&&!picked)x.globalAlpha=.35;
        if(g.op==='dog'){gtCrowd(x,'🐶',g.v,c,y,14,22);x.globalAlpha=1;if(r.done&&!picked)x.globalAlpha=.35;gtTag(x,gtTxt(g),c,y-34,'#ffb3b3');}
        else{x.fillStyle=gtGood(g)?'#5aa9ff':'#ff6b6b';x.fillRect(l+6,y-26,w-12,52);x.strokeStyle='#1b1a17';x.lineWidth=3;x.strokeRect(l+6,y-26,w-12,52);
          x.font='bold 34px Jua,sans-serif';x.lineWidth=5;x.strokeText(gtTxt(g),c,y+2);x.fillStyle='#fff';x.fillText(gtTxt(g),c,y+2);}
        x.globalAlpha=1;}}
    /* 길 끝 강아지 무리 */
    const by=ngt.ph==='fight'||ngt.ph==='res'&&ngt.res&&ngt.res.fight?PY-90:Y(ngt.bossD);
    if(by>-80&&by<GTH+80&&(ngt.on||ngt.over)){x.fillStyle='rgba(255,107,107,.25)';x.fillRect(GTL,by-50,GTR-GTL,100);gtCrowd(x,'🐶',ngt.bn,240,by,40,24);gtTag(x,`🐶 ${ngt.bn}`,240,by-62,'#ffb3b3');}
    /* 솔캣 무리 */
    if(ngt.on||ngt.over){const bob=Math.sin(now*12)*2;gtCrowd(x,'🐱',Math.max(ngt.n,0),ngt.x,PY+bob);gtTag(x,`🐱 ${Math.max(0,ngt.n)}`,ngt.x,PY+62,'#fff');}
    for(const p of ngt.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 32px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';const py=p.y-(1-p.l)*50;
      x.strokeText(p.txt,p.x,py);x.fillStyle=p.col;x.fillText(p.txt,p.x,py);}x.globalAlpha=1;
    if(ngt.res){x.font='bold 40px Jua,sans-serif';x.lineWidth=7;x.strokeStyle='#1b1a17';x.strokeText(ngt.res.txt,GTW/2,GTH*.32);x.fillStyle=ngt.res.ok?'#ffd23f':'#fff';x.fillText(ngt.res.txt,GTW/2,GTH*.32);}
    if(!ngt.on){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,GTH*.42-34,GTW,68);x.fillStyle='#fff';x.font='30px Jua,sans-serif';
      x.fillText(ngt.over?LT('졌어요! 누르면 다시','You lost! Tap to retry'):LT('누르면 시작해요','Tap to start'),GTW/2,GTH*.42);}};
  let gtPrev=0;
  const gtLoop=ts=>{requestAnimationFrame(gtLoop);if($('#v-gate').hidden){gtPrev=0;return;}
    if(!gtCv.width||Math.abs(gtCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-gtCv.width)>2)gtFit();
    const dt=Math.max(0,Math.min(.04,gtPrev?(ts-gtPrev)/1000:0));gtPrev=ts;ngt.t+=dt;
    if(ngt.on){if(ngt.key)ngt.tx+=ngt.key*420*dt;ngt.tx=Math.max(GTL+40,Math.min(GTR-40,ngt.tx));ngt.x+=(ngt.tx-ngt.x)*Math.min(1,dt*12);
      if(ngt.ph==='run'){ngt.dist+=(190+ngt.st*8)*dt;
        for(const r of ngt.rows)if(!r.done&&ngt.dist>=r.d){r.done=true;r.pick=ngt.x<240?'L':'R';const g=r[r.pick],b=ngt.n;ngt.n=Math.max(0,gtApply(ngt.n,g));
          const d=ngt.n-b;gtPop(d>=0?`+${d}`:`${d}`,d>=0?'#ffd23f':'#ff6b6b',ngt.x,GTH-200);sfx(d>=0?(g.op==='×'?'perfect':'good'):'bad');gtPaint();
          if(ngt.n<=0){gtLose(LT('고양이가 다 사라졌어요!','No cats left!'));break;}}
        if(ngt.ph==='run'&&ngt.dist>=ngt.bossD-90){ngt.ph='fight';ngt.ft=0;sfx('pop');}}
      else if(ngt.ph==='fight'){ngt.ft+=dt;if(ngt.ft>.06){ngt.ft=0;const k=Math.max(1,Math.ceil(Math.min(ngt.n,ngt.bn)/18));ngt.n-=k;ngt.bn-=k;sfx('place');gtPaint();
          if(ngt.n<=0||ngt.bn<=0){ngt.n=Math.max(0,ngt.n);ngt.bn=Math.max(0,ngt.bn);
            if(ngt.n>0){ngt.res={ok:true,fight:true,txt:LT(`승리! ${ngt.n}마리 남았어요`,`Victory! ${ngt.n} left`)};sfx('perfect');
              if(ngt.st>(S.gate.best||0)){S.gate.best=ngt.st;ngt.nb=true;save();}}
            else{ngt.res={ok:false,fight:true,txt:LT('강아지가 더 많았어요…','Too many puppies…')};sfx('bad');}
            ngt.ph='res';ngt.t=0;gtPaint();}}}
      else if(ngt.ph==='res'&&ngt.t>1.9){if(ngt.res.ok){ngt.st++;gtStage();}else gtEnd();}}
    for(const p of ngt.pops)p.l-=dt*.9;ngt.pops=ngt.pops.filter(p=>p.l>0);
    gtDraw();};
  requestAnimationFrame(gtLoop);
  ENTER.gate=()=>{gtFit();gtPaint();gtSay();};
  gtPaint();gtSay();

