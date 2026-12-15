  /* ===== 솔캣 눈덩이 굴리기 =====
     캔버스 논리 크기 600×720, 위에서 비스듬히 본 마당 한 화면(이동 없음). 기획과 숫자: tools/specs/snow.md
     눈밭은 12px 칸(sb.g, 0 풀밭 ~ 1 눈). 눈덩이가 지나간 칸의 눈을 먹고 그만큼 넓이가 커진다(반지름² += 먹은 양×2.9).
     먹은 칸은 풀밭이 되어 14초에 걸쳐 다시 쌓인다. 목표 반지름이 되면 더 먹지 않고, 눈사람 자리(SBX,SBY)로 가져가면 몸통 → 머리 순서로 올라간다.
     입력: 판 밑의 스틱(sb.st, 휴대폰), 판을 누른 채 끌기(눈덩이가 따라감), 화살표 키. 끝은 시간이 다 됐을 때뿐 */
  S.snow=S.snow||{best:0};
  const sbCv=$('#sbCv'),sbX=sbCv.getContext('2d'),SBW=600,SBH=720,SBC=12,SBGW=SBW/SBC,SBGH=SBH/SBC,SBTOP=96,SBX=300,SBY=220,SBR0=16;
  const sb={on:false,over:false,t:60,tm:60,n:0,part:0,body:0,x:300,y:430,r:SBR0,vx:0,vy:0,dx:0,dy:-1,g:new Float32Array(SBGW*SBGH).fill(1),fires:[],sun:null,
    ptr:null,st:null,keys:{},up:null,done:null,fill:0,clock:0,hurt:0,beep:0,ready:false,nb:false,dots:[],walk:0,say:''};
  const sbGoal=()=>sb.part?Math.min(44,36+sb.n):Math.min(64,52+sb.n*2);
  const sbBonus=n=>Math.max(10,18-n);
  const sbFires=n=>n<1?0:n<2?1:n<4?2:3;
  const SBDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const sbFit=()=>{const r=sbCv.getBoundingClientRect();if(!r.width)return;const d=SBDPR();sbCv.width=Math.round(r.width*d);sbCv.height=Math.round(r.height*d);
    sbX.setTransform(sbCv.width/SBW,0,0,sbCv.height/SBH,0,0);};
  window.addEventListener('resize',sbFit);
  /* 눈덩이 겉의 얼룩: 공 표면의 점들을 구르는 방향으로 돌려 구르는 느낌을 낸다 */
  for(let i=0;i<14;i++){const z=1-2*(i+.5)/14,a=i*2.4,k=Math.sqrt(1-z*z);sb.dots.push([k*Math.cos(a),k*Math.sin(a),z]);}
  const sbRoll=(mx,my)=>{const d=Math.hypot(mx,my);if(d<.01)return;const a=d/sb.r,c=Math.cos(a),s=Math.sin(a),ux=mx/d,uy=my/d;
    for(const p of sb.dots){const f=p[0]*ux+p[1]*uy,f2=f*c+p[2]*s;p[2]=p[2]*c-f*s;p[0]+=(f2-f)*ux;p[1]+=(f2-f)*uy;}};
  /* 안내 문구: 지금 할 일 한 가지만 */
  const sbSay=()=>{let t;
    if(sb.over)t=LT(`시간이 다 됐어요! 눈사람 ${sb.n}개를 만들었어요.`,`Time's up! You built ${sb.n} ${sb.n===1?'snowman':'snowmen'}.`)+(sb.nb?LT(' 새 최고 기록!',' New best!'):'');
    else if(!sb.on)t=LT('시작을 누르고 눈덩이를 굴려요.','Press Start and roll the snowball.');
    else if(sb.ready)t=sb.part?LT('다 컸어요! 몸통 위로 가져가서 머리를 올려요.','Big enough! Roll it to the body to add the head.'):LT('다 컸어요! 위쪽 눈사람 자리로 가져가요.','Big enough! Roll it to the snowman spot at the top.');
    else t=sb.part?LT('이번엔 머리! 점선만큼 굴려요.','Now the head! Fill the dotted circle.'):LT('몸통을 만들어요. 눈이 남은 길로 점선만큼 굴려요.','Make the body. Roll over fresh snow to fill the dotted circle.');
    if(t!==sb.say)$('#sbMsg').textContent=sb.say=t;};
  const sbPaint=()=>{$('#sbScore').textContent=sb.n;
    $('#sbBestLine').textContent=S.snow.best?LT(`최고 ${S.snow.best}개`,`Best ${S.snow.best}`):'';
    $('#sbGo').textContent=sb.on?LT('굴리는 중…','Rolling…'):sb.over?LT('다시 시작','Play again'):LT('시작','Start');$('#sbGo').disabled=sb.on;
    sbCv.setAttribute('aria-label',LT('솔캣이 눈덩이를 굴리는 눈 쌓인 마당','A snowy yard where Solcat rolls a snowball'));};
  LANGCB.push(()=>{sbPaint();sbSay();});
  /* 모닥불 자리: 눈사람 자리·눈덩이·다른 모닥불과 떨어진 곳만 */
  const sbPlace=()=>{sb.fires=[];for(let k=sbFires(sb.n),n=0;k>0&&n<400;n++){const x=70+Math.random()*(SBW-140),y=SBTOP+90+Math.random()*(SBH-SBTOP-160);
      if(Math.hypot(x-SBX,y-SBY)<200||Math.hypot(x-sb.x,y-sb.y)<150||sb.fires.some(f=>Math.hypot(x-f.x,y-f.y)<170))continue;
      sb.fires.push({x,y,p:Math.random()*6});k--;}
    if(sb.n>=3&&!sb.sun){const a=Math.random()*6.28;sb.sun={x:Math.random()<.5?110:SBW-110,y:SBH-130,vx:Math.cos(a)*45,vy:Math.sin(a)*45,r:85};}};
  const sbBall=()=>{sb.x=SBX;sb.y=SBY+150;sb.r=SBR0;sb.vx=sb.vy=0;sb.ready=false;};
  const sbStart=()=>{if(sb.on)return;Object.assign(sb,{on:true,over:false,t:60,tm:60,n:0,part:0,body:0,fires:[],sun:null,up:null,done:null,fill:0,hurt:0,beep:0,nb:false,dx:0,dy:-1});
    sb.g.fill(1);sbBall();sb.y=430;sfx('start');sbPaint();sbSay();sbCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const sbStick=s=>{sb.st=s;sbStickAt(0,0,0,0);};
  const sbEnd=()=>{sb.on=false;sb.over=true;sb.ptr=null;sbStick(null);sb.endAt=sb.clock;sb.nb=sb.n>(S.snow.best||0);if(sb.nb){S.snow.best=sb.n;save();}
    sfx(sb.nb?'perfect':'end');if(sb.nb)toast(LT(`⛄ 새 최고 기록! 눈사람 ${sb.n}개`,`⛄ New best! ${sb.n} ${sb.n===1?'snowman':'snowmen'}`));sbPaint();sbSay();};
  /* 자리에 올리기: 몸통이면 다음은 머리, 머리면 눈사람 완성 */
  const sbStack=()=>{sb.up={x:sb.x,y:sb.y,r:sb.r,part:sb.part,k:0};
    if(!sb.part){sb.body=sb.r;sb.part=1;sfx('place');}
    else{sb.head=sb.r;sb.done={k:0,i:sb.n,rb:sb.body,rh:sb.r};sb.t+=sbBonus(sb.n);sb.tm=Math.max(60,sb.t);sb.gain={v:sbBonus(sb.n),k:1.4};sb.n++;sb.part=0;sb.body=0;sb.fill=1;sfx('bonus');sbPaint();}
    sbBall();if(sb.done&&sb.done.k===0)sbPlace();sbSay();};
  /* 5초 남으면 화면 전체가 1초에 한 번 부드럽게 붉어진다(깜빡임이 빠르면 눈에 해로우니 더 빠르게 하지 않는다). 움직임 줄이기 설정이면 은은하게 켜 두기만 */
  const sbCalm=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sbAlarm=()=>{const v=sb.on&&sb.t<=5?(sbCalm.matches?.5:.25+.75*Math.sin(Math.PI*(sb.t%1))):0;if(v!==sb.red)$('#sbAlarm').style.opacity=sb.red=v;};
  const sbStep=dt=>{
    sb.t-=dt;if(sb.t<=0){sb.t=0;sbEnd();return;}
    if(sb.t<10&&Math.ceil(sb.t)!==sb.beep){sb.beep=Math.ceil(sb.t);if(sb.beep>5)sfx('pop');else if(cAudio()){const t=cAC.currentTime;tone(880,t,.13,'square',.05);tone(660,t+.17,.16,'square',.05);}}
    /* 움직임: 가고 싶은 방향(키보드, 스틱, 판 위 손가락 순서) */
    const goal=sbGoal(),max=330-100*Math.min(1,(sb.r-SBR0)/(goal-SBR0)),K=sb.keys;let wx=(K.r||0)-(K.l||0),wy=(K.d||0)-(K.u||0);
    if(wx||wy){const d=Math.hypot(wx,wy);wx*=max/d;wy*=max/d;}
    else if(sb.st){wx=sb.st.x*max;wy=sb.st.y*max;}
    else if(sb.ptr){wx=sb.ptr.x-sb.x;wy=sb.ptr.y-sb.y;const d=Math.hypot(wx,wy),v=Math.min(max,d*9);if(d>2){wx*=v/d;wy*=v/d;}else wx=wy=0;}
    const f=Math.min(1,dt*12);sb.vx+=(wx-sb.vx)*f;sb.vy+=(wy-sb.vy)*f;
    const ox=sb.x,oy=sb.y;sb.x=Math.max(sb.r,Math.min(SBW-sb.r,sb.x+sb.vx*dt));sb.y=Math.max(SBTOP+sb.r*.6,Math.min(SBH-sb.r,sb.y+sb.vy*dt));
    /* 아직 덜 큰 눈덩이는 세워 둔 몸통을 뚫고 지나가지 않게 밀어낸다 */
    if(sb.part&&!sb.ready){const mx=sb.x-SBX,my=sb.y-SBY,d=Math.hypot(mx,my)||1,m=sb.body*.8+sb.r;if(d<m){sb.x=SBX+mx/d*m;sb.y=SBY+my/d*m;}}
    const mx=sb.x-ox,my=sb.y-oy,mv=Math.hypot(mx,my);sbRoll(mx,my);sb.walk+=mv;
    if(mv>.3){const a=Math.min(1,dt*10);sb.dx+=(mx/mv-sb.dx)*a;sb.dy+=(my/mv-sb.dy)*a;const d=Math.hypot(sb.dx,sb.dy)||1;sb.dx/=d;sb.dy/=d;}
    /* 눈 다시 쌓이기 + 눈 먹기 */
    const re=dt/14+(sb.fill>0?dt*1.2:0);if(sb.fill>0)sb.fill-=dt;
    for(let i=0;i<sb.g.length;i++)if(sb.g[i]<1)sb.g[i]=Math.min(1,sb.g[i]+re);
    for(const q of sb.fires)sbClear(q.x,q.y,44);
    if(sb.r<goal){const e=sbClear(sb.x,sb.y,sb.r*.95);sb.r=Math.min(goal,Math.sqrt(sb.r*sb.r+e*2.9));}
    /* 녹이는 것들 */
    let melt=0;for(const q of sb.fires)if(Math.hypot(q.x-sb.x,q.y-sb.y)<sb.r*.85+20)melt+=14;
    const u=sb.sun;if(u){u.x+=u.vx*dt;u.y+=u.vy*dt;if(u.x<u.r||u.x>SBW-u.r){u.vx=Math.abs(u.vx)*(u.x<u.r?1:-1);}if(u.y<SBY+150||u.y>SBH-u.r*.7){u.vy=Math.abs(u.vy)*(u.y<SBY+150?1:-1);}
      if(Math.hypot(u.x-sb.x,u.y-sb.y)<u.r)melt+=5;}
    if(melt){sb.r=Math.max(SBR0,sb.r-melt*dt);if(sb.clock-sb.hurt>.45){sb.hurt=sb.clock;sfx('plop');}}
    const was=sb.ready;sb.ready=sb.r>=goal-.01||(was&&sb.r>=goal-3);
    if(sb.ready&&!was)sfx('good');if(sb.ready!==was)sbSay();
    if(sb.ready&&Math.hypot(sb.x-SBX,sb.y-SBY)<(sb.part?sb.body+sb.r*.6:46))sbStack();};
  /* (x,y) 둘레 R 안의 눈을 없애고 없앤 양(칸 수)을 돌려준다. 가장자리 한 칸은 조금만 없애 둥글게 보이게 */
  const sbClear=(x,y,R)=>{let e=0;const a=Math.max(0,Math.floor((x-R)/SBC)-1),b=Math.min(SBGW-1,Math.floor((x+R)/SBC)+1),c=Math.max(Math.ceil(SBTOP/SBC),Math.floor((y-R)/SBC)-1),d=Math.min(SBGH-1,Math.floor((y+R)/SBC)+1);
    for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=j*SBGW+i,v=Math.max(0,Math.min(1,(Math.hypot((i+.5)*SBC-x,(j+.5)*SBC-y)-R)/SBC+.5));if(sb.g[k]>v){e+=sb.g[k]-v;sb.g[k]=v;}}return e;};
  /* ---- 그리기 ---- */
  const SBINK='#1b1a17',sbSnow=document.createElement('canvas');sbSnow.width=SBGW;sbSnow.height=SBGH;
  const sbSX=sbSnow.getContext('2d'),sbImg=sbSX.createImageData(SBGW,SBGH);
  const sbCircle=(x,cx,cy,r,fill,lw=3)=>{x.beginPath();x.arc(cx,cy,r,0,7);if(fill){x.fillStyle=fill;x.fill();}if(lw){x.strokeStyle=SBINK;x.lineWidth=lw;x.stroke();}};
  const sbBallDraw=(x,cx,cy,r,dots)=>{sbCircle(x,cx,cy,r,'#fff',0);x.save();x.beginPath();x.arc(cx,cy,r,0,7);x.clip();
    x.fillStyle='#d5e8f4';x.beginPath();x.arc(cx,cy,r,0,7);x.arc(cx-r*.22,cy-r*.26,r*1.02,0,7,true);x.fill();
    if(dots){x.fillStyle='#b9d6e8';for(const p of sb.dots)if(p[2]>.1){x.globalAlpha=Math.min(1,p[2]*1.4);x.beginPath();x.ellipse(cx+p[0]*r*.92,cy+p[1]*r*.92,r*.13*(.4+p[2]*.6),r*.1*(.4+p[2]*.6),0,0,7);x.fill();}x.globalAlpha=1;}
    x.restore();sbCircle(x,cx,cy,r,null);};
  /* 눈사람: 몸통 중심이 (cx,cy). 귀는 솔캣을 닮았고, 모자·목도리는 번호마다 바뀐다 */
  const SBSC=['#e0405a','#3b82f6','#2f9e5b','#f59e0b','#8b5cf6','#14b8a6'];
  const sbMan=(x,cx,cy,rb,rh,i,hop=0)=>{const hy=cy-rb*.72-rh*.72-hop,c=SBSC[i%6],k=rh/36;
    sbBallDraw(x,cx,cy,rb);x.fillStyle=SBINK;for(const d of [-.15,.22]){x.beginPath();x.arc(cx,cy+rb*d,rb*.07,0,7);x.fill();}
    x.strokeStyle='#7a4a22';x.lineWidth=Math.max(2,rb*.08);x.lineCap='round';for(const s of [-1,1]){x.beginPath();x.moveTo(cx+s*rb*.88,cy-rb*.25);x.lineTo(cx+s*rb*1.4,cy-rb*.62);x.moveTo(cx+s*rb*1.2,cy-rb*.48);x.lineTo(cx+s*rb*1.42,cy-rb*.36);x.stroke();}
    x.lineJoin='round';x.fillStyle='#fff';x.strokeStyle=SBINK;x.lineWidth=3;for(const s of [-1,1]){x.beginPath();x.moveTo(cx+s*rh*.28,hy-rh*.85);x.lineTo(cx+s*rh*.82,hy-rh*1.35);x.lineTo(cx+s*rh*.93,hy-rh*.42);x.closePath();x.fill();x.stroke();}
    sbBallDraw(x,cx,hy,rh);
    x.fillStyle=SBINK;for(const s of [-1,1]){x.beginPath();x.arc(cx+s*rh*.34,hy-rh*.08,3.4*k,0,7);x.fill();}
    x.fillStyle='#ff8a3d';x.beginPath();x.moveTo(cx-4*k,hy+rh*.12);x.lineTo(cx+4*k,hy+rh*.12);x.lineTo(cx,hy+rh*.3);x.closePath();x.fill();
    x.lineWidth=2*k;x.beginPath();for(const s of [-1,1]){x.moveTo(cx+s*rh*.5,hy+rh*.2);x.lineTo(cx+s*rh*.82,hy+rh*.14);x.moveTo(cx+s*rh*.5,hy+rh*.34);x.lineTo(cx+s*rh*.8,hy+rh*.4);}x.stroke();
    x.fillStyle=c;x.lineWidth=2.5;x.beginPath();x.roundRect(cx-rh*.82,hy+rh*.66,rh*1.64,rh*.36,rh*.16);x.fill();x.stroke();x.beginPath();x.roundRect(cx+rh*.24,hy+rh*.84,rh*.34,rh*.7,rh*.1);x.fill();x.stroke();
    const t=hy-rh*.78;if(i%3===0){x.beginPath();x.arc(cx,t,rh*.52,Math.PI,0);x.closePath();x.fill();x.stroke();sbCircle(x,cx,t-rh*.56,rh*.16,'#fff',2.5);}
    else if(i%3===1){x.fillStyle='#3a3631';x.beginPath();x.roundRect(cx-rh*.38,t-rh*.66,rh*.76,rh*.62,3);x.fill();x.stroke();x.fillStyle=c;x.fillRect(cx-rh*.36,t-rh*.26,rh*.72,rh*.16);x.fillStyle='#3a3631';x.beginPath();x.roundRect(cx-rh*.62,t-rh*.1,rh*1.24,rh*.16,3);x.fill();x.stroke();}
    else{x.beginPath();x.moveTo(cx-rh*.46,t);x.lineTo(cx-rh*.32,t-rh*.6);x.lineTo(cx+rh*.32,t-rh*.6);x.lineTo(cx+rh*.46,t);x.closePath();x.fill();x.stroke();}};
  /* 솔캣: 눈덩이 뒤(구르는 반대쪽)에서 앞발로 민다 */
  const sbCat=(x)=>{const a=sb.r+17,cx=sb.x-sb.dx*a,cy=sb.y-sb.dy*a,mv=Math.hypot(sb.vx,sb.vy)>25,bob=mv?Math.abs(Math.sin(sb.walk*.06))*4:0,f=sb.dx<0?-1:1,back=sb.dy<-.35;
    x.save();x.translate(cx,cy-bob);x.lineJoin=x.lineCap='round';x.strokeStyle=SBINK;
    x.fillStyle='rgba(27,26,23,.16)';x.beginPath();x.ellipse(0,20+bob,20,6,0,0,7);x.fill();
    const tail=Math.sin(sb.clock*6)*5;x.lineWidth=10;x.beginPath();x.moveTo(-f*10,12);x.quadraticCurveTo(-f*28,8,-f*26,-10+tail);x.stroke();x.strokeStyle='#ffb347';x.lineWidth=5;x.stroke();x.strokeStyle=SBINK;
    x.lineWidth=3;x.fillStyle='#ffb347';x.beginPath();x.ellipse(0,8,15,14,0,0,7);x.fill();x.stroke();
    /* 앞발은 눈덩이 겉면까지 */
    for(const s of [-1,1]){const px=-sb.dy*s*8,py=sb.dx*s*8,ex=px+sb.dx*20,ey=py*.8+sb.dy*20+4;x.lineWidth=11;x.strokeStyle=SBINK;x.beginPath();x.moveTo(px*.8,py*.5+6);x.lineTo(ex,ey);x.stroke();x.lineWidth=6;x.strokeStyle='#ffb347';x.stroke();}
    x.strokeStyle=SBINK;x.lineWidth=3;x.fillStyle='#ffb347';for(const s of [-1,1]){x.beginPath();x.moveTo(s*4,-20);x.lineTo(s*14,-31);x.lineTo(s*16,-14);x.closePath();x.fill();x.stroke();}
    sbCircle(x,0,-10,16,'#ffb347');
    x.fillStyle='#e0405a';x.lineWidth=2.5;x.beginPath();x.roundRect(-13,2,26,7,3.5);x.fill();x.stroke();
    if(back){x.lineWidth=2.5;x.strokeStyle='#d98324';x.beginPath();for(const d of [-5,0,5]){x.moveTo(d,-23);x.lineTo(d,-17);}x.stroke();}
    else{const ex=sb.dx*4;x.fillStyle=SBINK;for(const s of [-1,1]){x.beginPath();x.arc(ex+s*6,-11,2.2,0,7);x.fill();}x.lineWidth=2;x.beginPath();x.moveTo(ex-3,-5);x.quadraticCurveTo(ex,-2,ex+3,-5);x.stroke();}
    x.restore();};
  const sbFire=(x,q)=>{const k=1+Math.sin(sb.clock*11+q.p)*.1;x.lineJoin=x.lineCap='round';x.strokeStyle=SBINK;
    x.fillStyle='rgba(255,170,60,.22)';x.beginPath();x.arc(q.x,q.y,40*k,0,7);x.fill();
    for(const s of [-1,1]){x.lineWidth=11;x.strokeStyle=SBINK;x.beginPath();x.moveTo(q.x-20,q.y+14+s*5);x.lineTo(q.x+20,q.y+14-s*5);x.stroke();x.lineWidth=6;x.strokeStyle='#a5672f';x.stroke();}
    x.strokeStyle=SBINK;x.lineWidth=3;for(const [w,h,c] of [[17,42,'#ff7a1a'],[9,24,'#ffd23f']]){x.fillStyle=c;x.beginPath();x.moveTo(q.x,q.y+12-h*k);x.bezierCurveTo(q.x+w*.5,q.y-8,q.x+w*1.2,q.y+2,q.x+w*.7,q.y+12);x.lineTo(q.x-w*.7,q.y+12);x.bezierCurveTo(q.x-w*1.2,q.y+2,q.x-w*.6,q.y-6,q.x,q.y+12-h*k);x.fill();if(w>10)x.stroke();}};
  const sbDraw=()=>{const x=sbX,goal=sbGoal();
    x.fillStyle='#a9d48a';x.fillRect(0,0,SBW,SBH);x.strokeStyle='#8fbf70';x.lineWidth=2.5;x.lineCap='round';x.beginPath();
    for(let j=0;j<15;j++)for(let i=0;i<11;i++){const gx=i*58+(j%2)*29+8,gy=SBTOP+16+j*44;x.moveTo(gx,gy);x.lineTo(gx-3,gy-7);x.moveTo(gx+4,gy);x.lineTo(gx+6,gy-8);}x.stroke();
    const D=sbImg.data;for(let i=0;i<sb.g.length;i++){const v=sb.g[i],k=i*4;D[k]=D[k+1]=250;D[k+2]=255;D[k+3]=v*v*(3-2*v)*255;}
    sbSX.putImageData(sbImg,0,0);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(sbSnow,0,0,SBW,SBH);
    /* 위쪽: 하늘, 언덕, 완성한 눈사람 줄 */
    x.fillStyle='#bfe3f7';x.fillRect(0,0,SBW,SBTOP-14);x.fillStyle='#e9f5fc';x.beginPath();x.moveTo(0,SBTOP);for(let i=0;i<=6;i++)x.quadraticCurveTo(i*100+50,SBTOP-(i%2?36:22),i*100+100,SBTOP-14);x.lineTo(SBW,SBTOP);x.closePath();x.fill();
    x.strokeStyle=SBINK;x.lineWidth=3;x.beginPath();x.moveTo(0,SBTOP);x.lineTo(SBW,SBTOP);x.stroke();
    for(let i=Math.max(0,sb.n-9),s=0;i<sb.n;i++,s++){if(sb.done&&sb.done.i===i)continue;x.save();x.translate(150+s*34,SBTOP-13);x.scale(.3,.3);sbMan(x,0,0,52,36,i);x.restore();}
    /* 햇볕 */
    if(sb.sun){const u=sb.sun,g=x.createRadialGradient(u.x,u.y,10,u.x,u.y,u.r);g.addColorStop(0,'rgba(255,214,70,.6)');g.addColorStop(.8,'rgba(255,205,60,.38)');g.addColorStop(1,'rgba(255,190,40,.16)');x.fillStyle=g;x.beginPath();x.arc(u.x,u.y,u.r,0,7);x.fill();
      x.strokeStyle='#e09a10';x.lineWidth=3;x.setLineDash([3,12]);x.lineDashOffset=-sb.clock*14;x.beginPath();x.arc(u.x,u.y,u.r,0,7);x.stroke();x.setLineDash([]);x.lineDashOffset=0;
      x.font='30px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('☀️',u.x,u.y);}
    /* 눈사람 자리 */
    const glow=sb.ready?.5+Math.sin(sb.clock*8)*.5:0;
    if(!sb.part&&!sb.done){x.fillStyle=`rgba(255,210,63,${.25+glow*.45})`;x.beginPath();x.ellipse(SBX,SBY+6,56,44,0,0,7);x.fill();x.strokeStyle=sb.ready?'#e07b1a':'#7aa7bf';x.lineWidth=4;x.setLineDash([10,9]);x.stroke();x.setLineDash([]);
      x.globalAlpha=.4;x.save();x.translate(SBX,SBY+16);x.scale(.55,.55);sbMan(x,0,0,52,36,sb.n);x.restore();x.globalAlpha=1;}
    if(sb.part){if(sb.ready){x.fillStyle=`rgba(255,210,63,${.3+glow*.5})`;x.beginPath();x.arc(SBX,SBY,sb.body+14,0,7);x.fill();}
      if(!(sb.up&&!sb.up.part))sbBallDraw(x,SBX,SBY,sb.body);const hy=SBY-sb.body*.72-goal*.72;x.strokeStyle=sb.ready?'#e07b1a':'#7aa7bf';x.lineWidth=3.5;x.setLineDash([8,8]);x.beginPath();x.arc(SBX,hy,goal,0,7);x.stroke();x.setLineDash([]);}
    if(sb.done){const d=sb.done,hop=Math.abs(Math.sin(d.k*9))*14*(1-Math.min(1,d.k/1.1)),wait=sb.up&&sb.up.part;if(wait)sbBallDraw(x,SBX,SBY,d.rb);else{x.save();x.globalAlpha=Math.min(1,(1.5-d.k)*4);sbMan(x,SBX,SBY-hop,d.rb,d.rh,d.i);x.restore();}}
    for(const q of sb.fires)if(q.y<sb.y)sbFire(x,q);
    /* 눈덩이와 솔캣: 아래에 있는 쪽을 나중에 그린다 */
    if(sb.dy>0)sbCat(x);
    x.fillStyle='rgba(27,26,23,.14)';x.beginPath();x.ellipse(sb.x+4,sb.y+sb.r*.82,sb.r*.95,sb.r*.36,0,0,7);x.fill();sbBallDraw(x,sb.x,sb.y,sb.r,true);
    if(sb.dy<=0)sbCat(x);
    if(sb.on){x.strokeStyle=sb.ready?'#2f9e5b':'#e07b1a';x.lineWidth=sb.ready?5:3.5;if(!sb.ready){x.setLineDash([8,8]);x.lineDashOffset=sb.clock*10;}x.beginPath();x.arc(sb.x,sb.y,sb.ready?sb.r+5:goal,0,7);x.stroke();x.setLineDash([]);x.lineDashOffset=0;}
    for(const q of sb.fires)if(q.y>=sb.y)sbFire(x,q);
    if(sb.up){const u=sb.up,k=u.k/.35,ty=u.part?SBY-(sb.done?sb.done.rb:sb.body)*.72-u.r*.72:SBY;sbBallDraw(x,u.x+(SBX-u.x)*k,u.y+(ty-u.y)*k-Math.sin(k*Math.PI)*40,u.r);}
    /* 남은 시간: 맨 위 게이지. 꽉 찬 길이는 60초(시간을 얻어 60초가 넘으면 그때의 시간) */
    const bx=12,by=6,bw=SBW-24,bh=37,k=Math.max(0,Math.min(1,sb.t/sb.tm)),tt=LT(`${Math.ceil(sb.t)}초`,`${Math.ceil(sb.t)}s`);
    x.fillStyle='#fff';x.beginPath();x.roundRect(bx,by,bw,bh,18);x.fill();x.save();x.clip();x.fillStyle=sb.t<=5?'#ff5252':sb.t<=15?'#ffa62b':'#5cc46b';x.fillRect(bx,by,bw*k,bh);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(bx,by+4,bw*k,6);x.restore();
    x.strokeStyle=SBINK;x.lineWidth=3;x.beginPath();x.roundRect(bx,by,bw,bh,18);x.stroke();
    x.textAlign='center';x.textBaseline='middle';x.font='31px Jua,sans-serif';x.lineJoin='round';x.lineWidth=6;x.strokeStyle='#fff';x.strokeText(tt,SBW/2,by+bh/2+1);x.fillStyle=SBINK;x.fillText(tt,SBW/2,by+bh/2+1);
    if(sb.gain){x.globalAlpha=Math.min(1,sb.gain.k*2);x.strokeText('+'+sb.gain.v,SBW/2+76,by+bh/2+1);x.fillStyle='#1f7a41';x.fillText('+'+sb.gain.v,SBW/2+76,by+bh/2+1);x.globalAlpha=1;}
    x.textBaseline='middle';
    if(!sb.on){x.fillStyle='rgba(27,26,23,.55)';x.fillRect(0,SBH*.72-42,SBW,84);x.fillStyle='#fff';x.font='32px Jua,sans-serif';x.textAlign='center';
      x.fillText(sb.over?LT('판을 누르면 다시 해요','Tap the board to play again'):LT('판을 누르면 시작해요','Tap the board to start'),SBW/2,SBH*.72);}};
  let sbPrev=0;
  const sbLoop=ts=>{requestAnimationFrame(sbLoop);if($('#v-snow').hidden){sbPrev=0;sb.ptr=null;if(sb.st)sbStick(null);sb.keys={};return;}
    if(!sbCv.width||Math.abs(sbCv.getBoundingClientRect().width*SBDPR()-sbCv.width)>2)sbFit();
    const dt=Math.max(0,Math.min(.04,sbPrev?(ts-sbPrev)/1000:0));sbPrev=ts;sb.clock+=dt;
    if(sb.up){sb.up.k+=dt;if(sb.up.k>=.35)sb.up=null;}
    else if(sb.done){sb.done.k+=dt;if(sb.done.k>1.5)sb.done=null;}
    if(sb.gain){sb.gain.k-=dt;if(sb.gain.k<=0)sb.gain=null;}
    if(sb.on)sbStep(dt);sbAlarm();sbDraw();};
  requestAnimationFrame(sbLoop);
  /* 터치는 손가락에 눈덩이가 가려지지 않게 손가락보다 조금 위를 따라온다 */
  const sbPos=e=>{const r=sbCv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*SBW,y:(e.clientY-r.top)/r.height*SBH-(e.pointerType==='mouse'?0:56)};};
  sbCv.addEventListener('pointerdown',e=>{e.preventDefault();if(!sb.on){if(sb.over&&sb.clock-sb.endAt<.8)return;sbStart();}
    try{sbCv.setPointerCapture(e.pointerId);}catch(_){}sb.ptr=sbPos(e);sb.pid=e.pointerId;});
  sbCv.addEventListener('pointermove',e=>{if(sb.ptr&&e.pointerId===sb.pid)sb.ptr=sbPos(e);});
  for(const k of ['pointerup','pointercancel'])sbCv.addEventListener(k,e=>{if(e.pointerId===sb.pid)sb.ptr=null;});
  sbCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 스틱: 칸 아무 데나 누르면 그 자리가 가운데가 된다. 46px 밀면 최고 속도, 8px까지는 안 움직임. 더 멀리 밀면 바탕이 따라온다(그림은 칸 안에만) */
  const sbPadEl=$('#sbPad'),SBSR=46;
  const sbStickAt=(bx,by,kx,ky)=>{const mx=Math.max(0,sbPadEl.clientWidth/2-58),my=Math.max(0,sbPadEl.clientHeight/2-58);bx=Math.max(-mx,Math.min(mx,bx));by=Math.max(-my,Math.min(my,by));$('#sbBase').style.transform=`translate(${bx}px,${by}px)`;$('#sbKnob').style.transform=`translate(${kx}px,${ky}px)`;};
  sbPadEl.addEventListener('pointerdown',e=>{e.preventDefault();if(!sb.on){if(sb.over&&sb.clock-sb.endAt<.8)return;sbStart();}
    try{sbPadEl.setPointerCapture(e.pointerId);}catch(_){}const r=sbPadEl.getBoundingClientRect();
    sb.st={id:e.pointerId,ox:e.clientX,oy:e.clientY,bx:e.clientX-r.left-r.width/2,by:e.clientY-r.top-r.height/2,x:0,y:0};sbStickAt(sb.st.bx,sb.st.by,0,0);});
  sbPadEl.addEventListener('pointermove',e=>{const s=sb.st;if(!s||e.pointerId!==s.id)return;let dx=e.clientX-s.ox,dy=e.clientY-s.oy,d=Math.hypot(dx,dy);
    if(d>SBSR){const k=1-SBSR/d;s.ox+=dx*k;s.oy+=dy*k;s.bx+=dx*k;s.by+=dy*k;dx-=dx*k;dy-=dy*k;d=SBSR;}
    const v=d<8?0:(d-8)/(SBSR-8);s.x=d?dx/d*v:0;s.y=d?dy/d*v:0;sbStickAt(s.bx,s.by,dx,dy);});
  for(const k of ['pointerup','pointercancel'])sbPadEl.addEventListener(k,e=>{if(sb.st&&e.pointerId===sb.st.id)sbStick(null);});
  sbPadEl.addEventListener('contextmenu',e=>e.preventDefault());
  const SBKEY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};
  window.addEventListener('keydown',e=>{if($('#v-snow').hidden)return;
    if(e.key in SBKEY){e.preventDefault();if(sb.on)sb.keys[SBKEY[e.key]]=1;}
    else if(e.key===' '&&!sb.on&&e.target.tagName!=='BUTTON'){e.preventDefault();sbStart();}});
  window.addEventListener('keyup',e=>{if(e.key in SBKEY)sb.keys[SBKEY[e.key]]=0;});
  window.addEventListener('blur',()=>{sb.keys={};sb.ptr=null;sbStick(null);});
  $('#sbGo').onclick=sbStart;
  ENTER.snow=()=>{sbFit();sbPaint();sbSay();};
  sbPaint();sbSay();

