  /* ===== 상자 탑 쌓기 =====
     좌우로 오가는 상자를 누르면 그 자리에 내려놓는다. 아래 상자와 겹친 부분만 남고, 삐져나간 부분은 잘려 떨어진다.
     6 이하로 어긋나면 '딱!'(안 잘리고 아래 상자 자리에 맞춤). 딱 3번 연속마다 폭 +16(처음 폭까지).
     하나도 안 겹치면 와르르 끝. 오가는 속도는 층마다 빨라진다(200 → 층마다 +5 → 최대 420, 44층). 예전 230+10/층(최대 560)은 너무 어렵다는 의견으로 낮춤.
     움직임은 달리기처럼 캔버스 정수 픽셀로 버림(갤럭시 크롬 떨림 대응). 높이에 따라 하늘이 낮 → 노을 → 밤 → 우주로 바뀐다 */
  S.stack=S.stack||{best:0};
  const skCv=$('#skCv'),skX=skCv.getContext('2d'),SW=600;let SH=600;
  const SKBH=40,SKW0=240,SKCOL=['#f6c26b','#ff9eb5','#9ad0ff','#b8e986','#c9a0ff','#ffd23f','#ffb07a'];
  const sk={on:false,over:false,boxes:[],mv:null,bits:[],pops:[],cam:0,combo:0,perf:0,catJ:0,t:0,fall:null};
  const SKMILE={5:['2층 집만큼 쌓았어요','As tall as a two-story house'],10:['전봇대보다 높아요','Taller than a utility pole'],
    15:['구름이 발밑에 있어요','The clouds are below your feet'],20:['비행기가 손 흔들어요','A plane waves hello'],
    25:['노을이 예쁘게 졌어요','What a pretty sunset'],30:['달님이 놀라서 쳐다봐요','The moon stares in surprise'],
    40:['우주까지 쌓았어요!','You stacked all the way to space!'],50:['외계인도 박수 쳐요','Even aliens are clapping'],
    60:['이제 별을 따러 가요','Off to pick some stars'],80:['솔캣 우주 정거장 완성!','Solcat space station complete!']};
  /* 높이(층)별 꾸미기: 층 위치에 떠 있다가 탑이 올라가면 아래로 지나간다 */
  const SKDECO=[[3,'🎈',470,40],[7,'🐦',90,40],[9,'☁️',420,60],[12,'☁️',120,70],[14,'☁️',500,54],[19,'✈️',150,50],
    [26,'🌙',470,56],[33,'🛰️',120,46],[42,'🪐',460,64],[52,'🌍',140,70],[64,'👽',470,50],[78,'☄️',130,50]];
  const skK=()=>skCv.width/SW||1;
  const skFit=()=>{const r=skCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    SH=Math.round(SW*r.height/r.width);skCv.width=Math.round(r.width*d);skCv.height=Math.round(r.height*d);skX.setTransform(skCv.width/SW,0,0,skCv.height/SH,0,0);};
  window.addEventListener('resize',skFit);
  const skN=()=>Math.max(0,sk.boxes.length-1);
  const skMix=(a,b,f)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join(',')})`;};
  const SKSKY=[[0,'#7cc4ff','#dff1ff'],[14,'#9ad0ff','#e8f6ff'],[24,'#ff9a5c','#ffd9a0'],[32,'#1d2b59','#3e4f86'],[42,'#05071a','#1d2b59']];
  const skSky=h=>{let i=0;while(i<SKSKY.length-1&&h>=SKSKY[i+1][0])i++;const a=SKSKY[i],b=SKSKY[Math.min(i+1,SKSKY.length-1)];
    const f=b===a?0:Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));return [skMix(a[1],b[1],f),skMix(a[2],b[2],f)];};
  const skPaint=()=>{$('#skScore').textContent=skN();$('#skPerf').textContent=LT(`✨ 딱 맞춤 ${sk.perf}번`,`✨ Perfect ×${sk.perf}`);
    $('#skBestLine').textContent=S.stack.best?LT(`최고 ${S.stack.best}층`,`Best ${S.stack.best}`):'';
    $('#skGo').textContent=sk.on?LT('쌓는 중…','Stacking…'):sk.over?LT('다시 시작','Play again'):LT('시작','Start');$('#skGo').disabled=sk.on;
    skCv.setAttribute('aria-label',LT('솔캣이 상자를 쌓는 판','Board where Solcat stacks boxes'));};
  let skEndInfo=null;
  const skEndSay=()=>{if(!skEndInfo)return;$('#skMsg').textContent=LT(`와르르! ${skN()}층까지 쌓았어요.`,`Crash! You stacked ${skN()} floors.`)
      +(sk.perf?LT(` 딱 맞춤 ${sk.perf}번.`,` ${sk.perf} perfect drops.`):'')+(skEndInfo.nb?LT(' 새 최고 기록!',' New best!'):'');};
  const skPlayMsg=()=>LT('상자가 아래 상자 위에 왔을 때 톡!','Tap when the box is right above the one below!');
  const skIntro=()=>{if(!sk.on&&!sk.over)$('#skMsg').textContent=LT('시작이나 내려놓기를 누르면 상자가 움직여요.','Press Start or Drop and a box starts sliding.');};
  LANGCB.push(()=>{skPaint();if(sk.over)skEndSay();else if(sk.on)$('#skMsg').textContent=skPlayMsg();else skIntro();});
  const skBase=()=>({x:(SW-SKW0)/2,w:SKW0,col:'#c97b3c'});
  const skNew=()=>{const top=sk.boxes[sk.boxes.length-1],n=sk.boxes.length,dir=n%2?1:-1;
    sk.mv={x:dir>0?-top.w*.3:SW-top.w*.7,w:top.w,dir,sp:Math.min(420,200+n*5),col:SKCOL[n%SKCOL.length]};};
  const skStart=()=>{if(sk.on)return;rankStart('stack');Object.assign(sk,{on:true,over:false,boxes:[skBase()],bits:[],pops:[],combo:0,perf:0,catJ:0,t:0,fall:null});
    skNew();skEndInfo=null;$('#skMsg').textContent=skPlayMsg();sfx('start');skPaint();
    if(innerWidth<=720)skCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const skEnd=()=>{sk.on=false;sk.over=true;sk.endT=performance.now();const sc=skN(),nb=sc>(S.stack.best||0);if(nb){S.stack.best=sc;save();}rankEnd('stack',sc,sk.t);
    skEndInfo={nb};skEndSay();sfx('bad');setTimeout(()=>sfx(nb?'perfect':'end'),350);
    if(nb&&sc>0)toast(LT(`📦 새 최고 기록! ${sc}층`,`📦 New best! ${sc} floors`));skPaint();};
  const skDrop=()=>{if(!sk.on){if(performance.now()-(sk.endT||0)>700)skStart();return;}const m=sk.mv;if(!m)return;
    const top=sk.boxes[sk.boxes.length-1],n=sk.boxes.length,y=n*SKBH,off=m.x-top.x;
    if(Math.abs(off)<=6){/* 딱 맞춤 */
      sk.combo++;sk.perf++;let x=top.x,w=top.w;
      if(sk.combo%3===0&&w<SKW0){const nw=Math.min(SKW0,w+16);x=Math.max(0,Math.min(SW-nw,x-(nw-w)/2));w=nw;
        sk.pops.push({x:SW/2,y:0,wy:y+SKBH*2.2,txt:LT('딱딱딱! 상자가 넓어져요','Triple perfect! Wider box!'),l:1.6,gold:true});}
      else sk.pops.push({x:x+w/2,y:0,wy:y+SKBH*1.6,txt:sk.combo>1?LT(`딱! ×${sk.combo}`,`Perfect ×${sk.combo}`):LT('딱 맞아요!','Perfect!'),l:1,gold:true});
      sk.boxes.push({x,w,col:m.col});sfx('good');}
    else{const l=Math.max(m.x,top.x),r=Math.min(m.x+m.w,top.x+top.w),ow=r-l;
      if(ow<=0){sk.bits.push({x:m.x,w:m.w,y,col:m.col,vy:0,rot:0,vr:m.dir*1.5});sk.mv=null;skEnd();return;}
      sk.combo=0;sk.boxes.push({x:l,w:ow,col:m.col});
      const cx=m.x<top.x?m.x:r,cw=m.w-ow;sk.bits.push({x:cx,w:cw,y,col:m.col,vy:0,rot:0,vr:(m.x<top.x?-1:1)*2.2});sfx('place');}
    sk.catJ=1;const sc=skN();const ms=SKMILE[sc];
    if(ms){sk.pops.push({x:SW/2,y:0,wy:y+SKBH*3,txt:LT(`${sc}층! ${ms[0]}`,`Floor ${sc}! ${ms[1]}`),l:2,gold:true});setTimeout(()=>sfx('bonus'),120);}
    skNew();skPaint();};
  skCv.addEventListener('pointerdown',e=>{e.preventDefault();skDrop();});
  { const b=$('#skDropBtn');b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');skDrop();});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>b.classList.remove('on'));
    b.addEventListener('contextmenu',e=>e.preventDefault()); }
  window.addEventListener('keydown',e=>{if($('#v-stack').hidden||!(e.key===' '||e.key==='Enter'||e.key==='ArrowDown'))return;
    if(e.key==='Enter'&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;e.preventDefault();if(e.repeat)return;skDrop();});
  const skBox=(x,b,sx,sy,w)=>{x.fillStyle=b.col;x.fillRect(sx,sy,w,SKBH);x.fillStyle='rgba(255,255,255,.5)';const tw=Math.min(14,w*.18);x.fillRect(sx+w/2-tw/2,sy,tw,SKBH);
    x.strokeStyle='#1b1a17';x.lineWidth=3;x.strokeRect(sx,sy,w,SKBH);};
  const skDraw=()=>{const x=skX,K=skK(),cam=Math.round(sk.cam*K)/K,G=SH-34,h=cam/SKBH;
    const [c0,c1]=skSky(h+SH/SKBH/2),sky=x.createLinearGradient(0,0,0,SH);sky.addColorStop(0,c0);sky.addColorStop(1,c1);x.fillStyle=sky;x.fillRect(0,0,SW,SH);
    const yOf=wy=>G-(wy-cam);
    if(h>22){x.fillStyle=`rgba(255,255,255,${Math.min(.9,(h-22)/12)})`;for(let i=0;i<46;i++){const sy=((i*97-cam*.2)%SH+SH)%SH;x.fillRect((i*131)%SW,sy,2,2);}}
    x.textAlign='center';x.textBaseline='middle';
    for(const [lv,e,dx,fs] of SKDECO){const sy=yOf(lv*SKBH);if(sy<-60||sy>SH+60)continue;x.font=fs+'px serif';x.fillText(e,dx,sy);}
    if(yOf(0)<SH+40){x.fillStyle='#9ccf6b';x.fillRect(0,yOf(0),SW,SH);x.fillStyle='#c97b3c';x.fillRect(0,yOf(0)+14,SW,SH);}
    sk.boxes.forEach((b,i)=>{const sy=yOf((i+1)*SKBH);if(sy>SH||sy<-SKBH)return;skBox(x,b,b.x,sy,b.w);});
    for(const b of sk.bits){x.save();x.translate(b.x+b.w/2,yOf(b.y+SKBH/2));x.rotate(b.rot);skBox(x,b,-b.w/2,-SKBH/2,b.w);x.restore();}
    if(sk.mv&&sk.on){const m=sk.mv,sy=yOf((sk.boxes.length+1)*SKBH);skBox(x,m,Math.floor(m.x*K)/K,sy,m.w);}
    /* 솔캣: 맨 위 상자 위에 앉아 있다가 상자가 올라오면 폴짝 */
    const top=sk.boxes[sk.boxes.length-1]||skBase(),ty=yOf(Math.max(1,sk.boxes.length)*SKBH),jy=Math.sin(Math.max(0,sk.catJ)*Math.PI)*26;
    x.font='42px serif';x.textBaseline='alphabetic';x.fillText(sk.over?'🙀':'🐱',top.x+top.w/2,ty-2-jy);
    x.textBaseline='middle';
    for(const p of sk.pops){const py=p.wy!=null?yOf(p.wy)-(1.6-p.l)*30:p.y;x.globalAlpha=Math.min(1,p.l*2);x.font='bold 30px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,Math.max(150,Math.min(SW-150,p.x)),py);x.fillStyle=p.gold?'#ffd23f':'#fff';x.fillText(p.txt,Math.max(150,Math.min(SW-150,p.x)),py);}x.globalAlpha=1;
    if(!sk.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(0,SH*.3-42,SW,84);x.fillStyle='#fff';x.font='34px Jua,sans-serif';
      x.fillText(sk.over?LT('와르르! 누르면 다시 쌓아요','Crash! Tap to stack again'):LT('누르면 시작해요','Tap to start'),SW/2,SH*.3);}};
  let skPrev=0;
  const skLoop=ts=>{requestAnimationFrame(skLoop);if($('#v-stack').hidden){skPrev=0;return;}
    if(!skCv.width||Math.abs(skCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-skCv.width)>2)skFit();
    const dt=Math.max(0,Math.min(.04,skPrev?(ts-skPrev)/1000:0));skPrev=ts;const K=skK();if(sk.on)sk.t+=dt;/* 랭킹에 보내는 플레이 시간 */
    if(sk.on&&sk.mv){const m=sk.mv,st=Math.floor(m.sp*dt*K)/K;m.x+=m.dir*st;
      const lo=-m.w*.35,hi=SW-m.w*.65;if(m.x<lo){m.x=lo;m.dir=1;}else if(m.x>hi){m.x=hi;m.dir=-1;}}
    /* 카메라: 맨 위가 판 높이의 45% 쯤에 오도록 부드럽게 따라 올라간다 */
    const camT=Math.max(0,(sk.boxes.length+1)*SKBH-(SH-34)*.55);sk.cam+=(camT-sk.cam)*Math.min(1,dt*5);
    for(const b of sk.bits){b.vy+=1500*dt;b.y-=b.vy*dt;b.rot+=b.vr*dt;}sk.bits=sk.bits.filter(b=>b.y>sk.cam-300);
    sk.catJ=Math.max(0,sk.catJ-dt*3);
    for(const p of sk.pops){p.l-=dt;}sk.pops=sk.pops.filter(p=>p.l>0);
    skDraw();};
  requestAnimationFrame(skLoop);
  $('#skGo').onclick=skStart;
  ENTER.stack=()=>{skFit();if(!sk.boxes.length)sk.boxes=[skBase()];skPaint();};
  sk.boxes=[skBase()];skPaint();skIntro();

