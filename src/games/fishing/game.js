  /* ===== 솔캣 얼음낚시 =====
     캔버스 논리 크기 800×840. 기획과 숫자: tools/specs/fishing.md
     누르는 동안 바늘(fs.y)이 내려가고 떼면 올라온다. 닿은 물고기는 fs.got에 쌓여 바늘 밑에 FSGAP 간격으로 매달린다(최대 5).
     얼음 구멍(FSY0)까지 올리면 점수 += 물고기 점수 합 × 마릿수. 장화나 물범에 닿으면 fs.got을 모두 잃고 바늘이 되감긴다(fs.snag 1). 다 감기면 FSFIX초 동안 솔캣이 바늘을 고치느라 멈춘다(fs.snag 2) */
  S.fishing=S.fishing||{best:0};
  const fsCv=$('#fsCv'),fsX=fsCv.getContext('2d'),FSW=800,FSH=840,FSHX=400,FSY0=215,FSBOT=800,FSGAP=34,FSMAX=5,FSTIME=60,FSDOWN=300,FSUP=340,FSBACK=400,FSFIX=1,FSINK='#1b1a17';
  /* 물고기: 점수, 반 길이, 반 높이, 사는 깊이, 한꺼번에 있는 수, 색 */
  const FSK=[{p:1,l:27,h:19,y:[290,425],n:4,c:'#ffd84a'},{p:2,l:35,h:20,y:[445,590],n:3,c:'#ff9a4a'},{p:3,l:45,h:33,y:[620,735],n:2,c:'#b79bff'},{p:5,l:37,h:24,y:[768,772],n:0,c:'#7fe6ff'}];
  /* 단계: [지난 시간(초)부터, 장화 수, 장화 속도, 물고기 속도 최소, 최대, 물범 간격(초, 0 = 없음)] */
  const FSLV=[[0,1,75,60,90,0],[15,3,95,70,110,0],[30,3,115,80,130,8],[45,4,135,90,150,6]];
  const FSSTAR=[12,32,48];
  const FSLANE=[330,395,460,525,590,655,720];
  const fs={on:false,over:false,t:0,sc:0,y:FSY0,down:false,snag:0,junk:null,got:[],fish:[],boots:[],seal:null,sealT:0,stars:0,fx:[],wait:[],board:null,boardT:0,mood:0,moodT:0,pail:0,clock:0,endAt:-9,tick:99,nb:false};
  const fsRnd=(a,b)=>a+Math.random()*(b-a),fsLv=()=>FSLV.filter(l=>fs.t>=l[0]).pop();
  const FSDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const fsFit=()=>{const r=fsCv.getBoundingClientRect();if(!r.width)return;const d=FSDPR();fsCv.width=Math.round(r.width*d);fsCv.height=Math.round(r.height*d);fsX.setTransform(fsCv.width/FSW,0,0,fsCv.height/FSH,0,0);};
  window.addEventListener('resize',fsFit);
  /* ---- 소리 ---- */
  const fsSnd=(k,n)=>{if(!cAudio())return;const t=cAC.currentTime,N=[523.25,587.33,659.25,783.99,880,1046.5];
    if(k==='hook'){tone(N[n-1],t,.12,'triangle',.2);tone(N[n-1]*2,t+.05,.12,'sine',.1);burst(t,.05,1800,.06);}
    if(k==='land'){burst(t,.22,900,.16);for(let i=0;i<=n;i++)tone(N[i],t+.05+i*.07,.2,'triangle',.18);if(n>=4)tone(1318.5,t+.1+n*.08,.4,'sine',.14);}
    if(k==='dip')burst(t,.14,1100,.1);
    if(k==='boot'){tone(170,t,.22,'triangle',.24,80);burst(t,.12,400,.16);}
    if(k==='seal'){for(let i=0;i<3;i++){burst(t+i*.13,.06,700,.16);tone(260+i*30,t+i*.13,.08,'triangle',.14,180);}}
    if(k==='warn'){tone(420,t,.1,'sine',.12,620);tone(480,t+.14,.1,'sine',.12,700);}
    if(k==='tick')tone(880,t,.06,'sine',.12);};
  /* ---- 글 ---- */
  const fsSay=()=>{$('#fsMsg').textContent=fs.over?LT(`시간이 다 됐어요! ${fs.sc}점을 모았어요.`,`Time's up! You scored ${fs.sc}.`)+(fs.nb?LT(' 새 최고 기록!',' New best!'):'')
    :fs.on?LT('노랑 1점, 주황 2점, 보라 3점, 별 5점! 많이 꿸수록 곱절이에요.','Yellow 1, orange 2, purple 3, star 5! More fish, bigger multiplier.'):LT('시작을 누르면 60초 동안 낚시해요.','Press Start and fish for 60 seconds.');};
  const fsPaint=()=>{$('#fsScore').textContent=fs.sc;$('#fsBestLine').textContent=S.fishing.best?LT(`최고 ${S.fishing.best}점`,`Best ${S.fishing.best}`):'';
    $('#fsGo').textContent=fs.on?LT('낚시 중…','Fishing…'):fs.over?LT('다시 시작','Play again'):LT('시작','Start');$('#fsGo').disabled=fs.on;
    fsCv.setAttribute('aria-label',LT('얼음 구멍에서 낚시하는 솔캣과 물속 물고기들','Solcat fishing through an ice hole with fish swimming below'));};
  LANGCB.push(()=>{fsPaint();fsSay();});
  /* ---- 물속 식구 ---- */
  const fsFishNew=(k,mid)=>{const f=FSK[k],l=fsLv(),dir=Math.random()<.5?1:-1;let x=dir>0?-60:FSW+60;if(mid){x=fsRnd(40,FSW-40);if(Math.abs(x-FSHX)<130)x+=x<FSHX?-130:130;}
    fs.fish.push({k,x,y:fsRnd(f.y[0],f.y[1]),v:dir*fsRnd(l[3],l[4])*(k===3?1.3:1),ph:Math.random()*6});};
  /* 장화는 서로 높이가 떨어진 줄에만 나온다(사이로 지나갈 틈) */
  const fsBoot=mid=>{const L=FSLANE.filter(y=>fs.boots.every(b=>Math.abs(b.y-y)>=125)),y=L[Math.floor(Math.random()*L.length)];if(!y)return;const dir=Math.random()<.5?1:-1;
    fs.boots.push({x:mid?(dir>0?60:FSW-60):dir>0?-60:FSW+60,y,dir,ph:Math.random()*6});};
  const fsFill=()=>{fs.fish=[];fs.boots=[];FSK.forEach((f,k)=>{for(let i=0;i<f.n;i++)fsFishNew(k,true);});fsBoot(true);};
  const fsStart=()=>{if(fs.on)return;rankStart('fishing');Object.assign(fs,{on:true,over:false,t:0,sc:0,y:FSY0,down:false,snag:0,junk:null,got:[],seal:null,sealT:2,stars:0,fx:[],wait:[],board:null,boardT:0,mood:0,moodT:0,pail:0,tick:99,nb:false});
    fsFill();$('#fsGo').blur();sfx('start');fsPaint();fsSay();fsCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  /* 매달린 자리: 바늘에서 i번째 물고기 입 */
  const fsAt=i=>fs.y+10+i*FSGAP;
  const fsFree=()=>{fs.got.forEach((k,i)=>fs.fx.push({flee:1,k,x:FSHX,y:fsAt(i),d:i%2?1:-1,vx:(i%2?1:-1)*(330+i*25),vy:20+i*12,l:1.3}));fs.got=[];};
  const fsEnd=()=>{fs.on=false;fs.over=true;fs.down=false;fs.snag=0;fs.endAt=fs.clock;fsFree();$('#fsBtn').classList.remove('on');rankEnd('fishing',fs.sc,fs.t);fs.nb=fs.sc>(S.fishing.best||0);if(fs.nb){S.fishing.best=fs.sc;save();toast(LT(`🎣 새 최고 기록! ${fs.sc}점`,`🎣 New best! ${fs.sc}`));}
    setTimeout(()=>sfx(fs.nb?'perfect':'end'),200);fsPaint();fsSay();};
  const fsSnag=seal=>{if(seal){fs.seal.yum=1.6;fs.got=[];fsSnd('seal');}else{fsFree();fsSnd('boot');}
    fs.snag=1;fs.moodT=0;};
  /* 올리기: 점수 합 × 마릿수 */
  const fsSum=()=>fs.got.reduce((a,k)=>a+FSK[k].p,0);
  const fsLand=()=>{const n=fs.got.length,s=fsSum();fs.sc+=s*n;fs.pail=Math.min(9,fs.pail+n);fs.board=s*n;fs.boardT=1.8;fs.mood=1;fs.moodT=1.2;
    fs.got.forEach((k,i)=>fs.fx.push({fly:1,k,t:-i*.06,l:1}));for(let i=0;i<10;i++)fs.fx.push({x:FSHX+fsRnd(-22,22),y:FSY0-30,vx:fsRnd(-130,130),vy:fsRnd(-260,-90),g:600,l:.6,r:fsRnd(3,6),c:'#dff6ff'});
    fs.got=[];fsSnd('land',n);fsPaint();};
  /* 바늘이나 매달린 물고기가 물체 상자(반 너비 w, 반 높이 h)에 닿나. pad는 매달린 물고기 쪽 크기 */
  const fsTouch=(o,w,h,pad)=>{for(let i=-1;i<fs.got.length;i++){const p=i<0?6:pad,y=i<0?fs.y:fsAt(i)+12;if(Math.abs(o.x-FSHX)<w+p&&Math.abs(o.y-y)<h+p)return true;}return false;};
  const fsStep=dt=>{fs.t+=dt;const l=fsLv(),left=FSTIME-fs.t;
    if(left<=10&&Math.ceil(left)<fs.tick){fs.tick=Math.ceil(left);if(fs.tick>0)fsSnd('tick');}
    if(left<=0){fsEnd();return;}
    /* 바늘: 맨 밑 물고기가 바닥에 닿으면 더 안 내려간다 */
    const old=fs.y,bot=FSBOT-(fs.got.length?fs.got.length*FSGAP+14:0);
    if(fs.snag===2){if((fs.fix-=dt)<=0){fs.snag=0;if(fs.junk)fs.fx.push({junk:1,x:FSHX,y:FSY0-20,vx:120,vy:-330,g:800,l:.9});fs.junk=null;}}
    else if(fs.snag){fs.y-=FSBACK*dt;if(fs.y<=FSY0){fs.y=FSY0;fs.snag=2;fs.fix=FSFIX;}}
    else if(fs.y>bot)fs.y=Math.max(bot,fs.y-400*dt);
    else if(fs.down){fs.y=Math.min(bot,fs.y+FSDOWN*dt);if(old<=FSY0)fsSnd('dip');if(Math.random()<dt*9)fs.fx.push({x:FSHX+fsRnd(-8,8),y:fs.y,vx:0,vy:-70,l:.8,r:fsRnd(3,6),c:'rgba(255,255,255,.7)'});}
    else fs.y=Math.max(FSY0,fs.y-FSUP*dt);
    if(fs.y<=FSY0&&fs.got.length)fsLand();
    const wet=!fs.snag&&fs.y>FSY0;
    /* 물고기 */
    for(const f of fs.fish){f.x+=f.v*dt;f.gone=f.v>0?f.x>FSW+70:f.x<-70;
      const K=FSK[f.k];if(wet&&fs.got.length<FSMAX&&fsTouch(f,K.l+6,K.h+6,8)){f.gone=true;fs.got.push(f.k);fsSnd('hook',fs.got.length);for(let i=0;i<5;i++)fs.fx.push({x:f.x,y:f.y,vx:fsRnd(-80,80),vy:fsRnd(-120,-30),l:.5,r:fsRnd(3,6),c:'rgba(255,255,255,.8)'});}
      if(f.gone&&f.k<3)fs.wait.push({k:f.k,t:fsRnd(.2,1.2)});}
    fs.fish=fs.fish.filter(f=>!f.gone);
    for(const w of fs.wait)if((w.t-=dt)<=0)fsFishNew(w.k);fs.wait=fs.wait.filter(w=>w.t>0);
    if(fs.t>=FSSTAR[fs.stars]){fs.stars++;fsFishNew(3);}
    /* 장화 */
    while(fs.boots.length<l[1]){const n=fs.boots.length;fsBoot();if(fs.boots.length===n)break;}
    for(const b of fs.boots){b.x+=b.dir*l[2]*dt;b.gone=b.dir>0?b.x>FSW+60:b.x<-60;if(!fs.snag&&wet&&fsTouch(b,24,26,10)){b.gone=true;fs.junk=b;fsSnag(false);}}
    fs.boots=fs.boots.filter(b=>!b.gone);
    /* 물범: 1초 전에 나올 쪽 끝에서 방울이 오른다 */
    if(l[5]&&!fs.seal&&(fs.sealT-=dt)<=0){const dir=Math.random()<.5?1:-1;fs.seal={dir,x:dir>0?-110:FSW+110,y:fsRnd(430,650),w:1,yum:0};fsSnd('warn');}
    const s=fs.seal;if(s){if(s.w>0){s.w-=dt;if(Math.random()<dt*22)fs.fx.push({x:s.dir>0?fsRnd(8,46):fsRnd(FSW-46,FSW-8),y:s.y+fsRnd(-10,30),vx:0,vy:-110,l:.9,r:fsRnd(5,11),c:'rgba(255,255,255,.85)'});}
      else{s.x+=s.dir*230*dt;if(s.yum>0)s.yum-=dt;if(!fs.snag&&wet&&fsTouch(s,66,24,10))fsSnag(true);if(s.dir>0?s.x>FSW+120:s.x<-120){fs.seal=null;fs.sealT=l[5]-5.5+fsRnd(0,1);}}}};
  /* ---- 그리기 ---- */
  const fsPoly=(x,pts,fill,lw=4)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=lw;x.strokeStyle=FSINK;x.stroke();};
  const fsStar=(x,r,c)=>{x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.48:r;x.lineTo(Math.cos(a)*q,Math.sin(a)*q);}x.closePath();x.fillStyle=c;x.fill();x.lineWidth=2.5;x.strokeStyle=FSINK;x.stroke();};
  /* 물고기: 오른쪽을 보고 가운데가 (0,0). sad면 입이 동그래진다 */
  const fsFish=(x,k,ph,sad)=>{const {l,h,c}=FSK[k],w=Math.sin(fs.clock*9+ph)*h*.28;x.lineJoin=x.lineCap='round';x.strokeStyle=FSINK;
    fsPoly(x,[[-l*.6,0],[-l*1.25,-h*.75+w],[-l*1.08,w*.6],[-l*1.25,h*.75+w]],c,3.5);
    x.beginPath();x.moveTo(-l*.1,-h*.8);x.quadraticCurveTo(-l*.2,-h*1.5,-l*.5,-h*1.15);x.lineTo(-l*.5,-h*.6);x.closePath();x.fillStyle=c;x.fill();x.stroke();
    x.beginPath();x.ellipse(0,0,l*.85,h,0,0,7);x.fill();x.save();x.clip();
    x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.ellipse(l*.1,h*.75,l*.8,h*.55,0,0,7);x.fill();
    if(k===1){x.fillStyle='#fff';x.fillRect(-l*.1,-h,l*.2,h*2);x.fillRect(-l*.6,-h,l*.18,h*2);}
    if(k===2){x.fillStyle='rgba(110,70,200,.35)';for(const [a,b,r] of [[-18,-12,6],[-4,-20,5],[-26,3,4]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}}
    x.restore();x.beginPath();x.ellipse(0,0,l*.85,h,0,0,7);x.stroke();
    if(k===3){x.save();x.translate(-7,0);fsStar(x,11,'#ffe14a');x.restore();}
    const ex=l*.42,ey=-h*.22,er=k===2?7:5.5;x.fillStyle='#fff';x.beginPath();x.arc(ex,ey,er,0,7);x.fill();x.lineWidth=2.5;x.stroke();x.fillStyle=FSINK;x.beginPath();x.arc(ex+1.5,ey,er*.5,0,7);x.fill();
    x.beginPath();if(sad)x.arc(l*.62,h*.4,3.5,0,7);else x.arc(l*.5,h*.22,h*.2,.2,1.9);x.stroke();};
  const fsBootD=x=>{x.lineJoin='round';x.beginPath();x.moveTo(-22,-34);x.lineTo(10,-34);x.lineTo(10,2);x.quadraticCurveTo(34,4,35,24);x.lineTo(-22,24);x.closePath();x.fillStyle='#8a6a4a';x.fill();x.lineWidth=4;x.strokeStyle=FSINK;x.stroke();
    x.fillStyle='#5f4630';x.fillRect(-22,18,57,9);x.strokeRect(-22,18,57,9);x.fillStyle='#b8946c';x.beginPath();x.roundRect(-26,-39,40,11,4);x.fill();x.stroke();
    x.fillStyle='#e9d9b0';x.save();x.translate(-6,-8);x.rotate(.25);x.fillRect(-8,-8,16,16);x.lineWidth=2.5;x.strokeRect(-8,-8,16,16);x.restore();};
  const fsSealD=(x,s)=>{const y=s.yum>0,w=Math.sin(fs.clock*7)*9,C='#9fb4c8';x.lineJoin=x.lineCap='round';x.strokeStyle=FSINK;
    fsPoly(x,[[-66,0],[-104,-22+w],[-92,w*.5],[-106,20+w]],C);
    x.beginPath();x.moveTo(-76,4);x.quadraticCurveTo(-40,-38,20,-36);x.quadraticCurveTo(76,-36,78,0);x.quadraticCurveTo(76,30,24,34);x.quadraticCurveTo(-40,36,-76,4);x.fillStyle=C;x.fill();x.stroke();
    x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(-2,20,46,11,-.05,0,7);x.fill();x.fillStyle='#7f96ad';for(const [a,b] of [[-30,-12],[-14,-20],[-42,-3]]){x.beginPath();x.arc(a,b,4,0,7);x.fill();}
    x.save();x.translate(0,24);x.rotate(.5+w*.03);x.beginPath();x.ellipse(0,12,9,20,0,0,7);x.fillStyle=C;x.fill();x.stroke();x.restore();
    const chew=y?Math.abs(Math.sin(fs.clock*16))*3:0;x.fillStyle='#fff';x.beginPath();x.ellipse(66,6,17+chew,13+chew,0,0,7);x.fill();x.lineWidth=3;x.stroke();x.fillStyle=FSINK;x.beginPath();x.ellipse(74,-3,6,4.5,0,0,7);x.fill();
    x.beginPath();x.arc(66,7,6,.3,2.8);x.stroke();if(y){x.beginPath();x.moveTo(40,-13);x.quadraticCurveTo(46,-21,52,-13);x.stroke();}else{x.beginPath();x.arc(46,-14,5.5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(48,-16,2,0,7);x.fill();}
    x.fillStyle='#ff9fb0';x.globalAlpha=.8;x.beginPath();x.arc(38,2,6+(y?3:0),0,7);x.fill();x.globalAlpha=1;};
  /* 낚싯대 끝: 무거울수록 휜다 */
  const fsTip=()=>[FSHX,54+fs.got.length*3+(fs.snag?8:0)];
  /* 얼음 위: 양동이, 걸상에 앉은 솔캣(방울 모자), 낚싯대 */
  const fsCat=x=>{const O='#ffb347',m=fs.snag?2:fs.moodT>0?fs.mood:0,bob=Math.sin(fs.clock*2)*1.5,st=(w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.stroke();};x.save();x.lineJoin=x.lineCap='round';
    for(let i=0;i<Math.min(4,fs.pail);i++){x.save();x.translate(152+i*15,118);x.rotate(Math.PI/2+(i-1.5)*.22);x.scale(.6,.6);fsFish(x,i%3,i);x.restore();}
    fsPoly(x,[[140,124],[208,124],[200,170],[148,170]],'#5aa9e6');x.beginPath();x.moveTo(142,136);x.lineTo(206,136);st(3,FSINK);
    fsPoly(x,[[240,150],[318,150],[310,170],[248,170]],'#e0405a');
    x.translate(278,0);x.beginPath();x.moveTo(-30,140);x.quadraticCurveTo(-66,142,-58,112+Math.sin(fs.clock*3)*5);st(15,FSINK);st(8,O);
    x.fillStyle=O;x.beginPath();x.ellipse(0,126,34,28,0,0,7);x.fill();st(4,FSINK);
    x.translate(0,bob);for(const s of [-1,1]){x.beginPath();x.moveTo(s*8,52);x.lineTo(s*34,28);x.lineTo(s*33,70);x.closePath();x.fillStyle=O;x.fill();st(4,FSINK);}
    x.fillStyle=O;x.beginPath();x.arc(0,78,34,0,7);x.fill();st(4,FSINK);
    x.beginPath();x.moveTo(-30,62);x.quadraticCurveTo(-24,30,0,30);x.quadraticCurveTo(24,30,30,62);x.quadraticCurveTo(0,50,-30,62);x.closePath();x.fillStyle='#7d6bff';x.fill();st(4,FSINK);x.beginPath();x.arc(0,26,9,0,7);x.fillStyle='#fff';x.fill();st(3.5,FSINK);
    x.lineWidth=4;x.fillStyle=FSINK;for(const s of [-6,18]){x.beginPath();if(m===1){x.moveTo(s-6,80);x.quadraticCurveTo(s,72,s+6,80);x.stroke();}else if(m===2){const d=s<0?1:-1;x.moveTo(s-5*d,72);x.lineTo(s+4*d,77);x.lineTo(s-5*d,82);x.stroke();}else{x.arc(s,77,4.2,0,7);x.fill();}}
    x.fillStyle='#ff8f8f';for(const s of [-16,27]){x.beginPath();x.arc(s,90,5.5,0,7);x.fill();}
    x.lineWidth=3;x.beginPath();if(m===2)x.arc(6,97,5,3.5,5.9);else{x.moveTo(0,88);x.quadraticCurveTo(3,93,6,88);x.quadraticCurveTo(9,93,12,88);}x.stroke();
    x.beginPath();x.roundRect(-28,103,56,14,7);x.fillStyle='#3fb8a0';x.fill();st(3.5,FSINK);x.restore();
    const [tx,ty]=fsTip();x.save();x.lineCap='round';x.beginPath();x.moveTo(300,140);x.quadraticCurveTo(360,86,tx,ty);st(9,FSINK);st(4,'#c98a4a');
    x.beginPath();x.moveTo(288,124);x.lineTo(314,130);st(17,FSINK);st(10,O);x.restore();};
  const fsTop=x=>{const g=x.createLinearGradient(0,0,0,170);g.addColorStop(0,'#ffc2cf');g.addColorStop(1,'#fff0da');x.fillStyle=g;x.fillRect(0,0,FSW,175);
    x.fillStyle='#fff';x.globalAlpha=.75;x.beginPath();x.moveTo(0,170);for(const [a,b] of [[0,120],[90,78],[170,116],[260,64],[360,112],[470,70],[560,108],[660,60],[760,104],[800,92],[800,170]])x.lineTo(a,b);x.fill();x.globalAlpha=1;
    for(let i=0;i<18;i++){x.beginPath();x.arc((i*137+Math.sin(fs.clock+i)*14+900)%800,(i*53+fs.clock*(16+i%4*6))%165,2+i%3,0,7);x.fill();}
    fsPoly(x,[[660,170],[728,84],[796,170]],'#ff6b6b');fsPoly(x,[[708,170],[728,120],[748,170]],'#7a2b36');x.beginPath();x.moveTo(728,84);x.lineTo(728,68);x.stroke();
    /* 계산판: 지금 매달린 것의 점수 합 × 마릿수 → 올리면 얻은 점수 */
    x.fillStyle='#9a6b3f';for(const a of [500,600]){x.fillRect(a,120,12,52);x.strokeRect(a,120,12,52);}x.beginPath();x.roundRect(466,74,180,62,10);x.fillStyle='#ffe9bf';x.fill();x.stroke();
    const n=fs.got.length,s=n?`${fsSum()} × ${n}`:fs.boardT>0?`+${fs.board}`:'';
    if(s){x.textAlign='center';x.textBaseline='middle';x.fillStyle=n?FSINK:'#e0405a';x.font='44px Jua,sans-serif';x.fillText(s,556,108);}else{x.save();x.translate(560,106);x.globalAlpha=.5;fsFish(x,0,0);x.restore();}};
  const fsDraw=()=>{const x=fsX;x.lineJoin='round';x.strokeStyle=FSINK;x.lineWidth=4;
    const g=x.createLinearGradient(0,200,0,FSH);g.addColorStop(0,'#62bfe8');g.addColorStop(.45,'#3d93cf');g.addColorStop(1,'#1f5796');x.fillStyle=g;x.fillRect(0,165,FSW,FSH);
    x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.moveTo(364,210);x.lineTo(436,210);x.lineTo(560,FSH);x.lineTo(240,FSH);x.fill();
    x.fillStyle='#e7cf9a';x.beginPath();x.moveTo(0,FSH);for(let i=0;i<=16;i++)x.lineTo(i*50,822+Math.sin(i*1.3)*7);x.lineTo(FSW,FSH);x.fill();
    x.lineCap='round';x.lineWidth=9;x.strokeStyle='#3fa36b';for(const a of [40,66,180,620,648,770]){x.beginPath();x.moveTo(a,826);for(let i=1;i<=4;i++)x.lineTo(a+Math.sin(fs.clock*1.5+i+a)*i*2.5,826-i*(13+a%7));x.stroke();}
    for(const f of fs.fish){x.save();x.translate(f.x,f.y+Math.sin(fs.clock*2+f.ph)*3);if(f.k===3){x.fillStyle=`rgba(255,245,160,${.25+.15*Math.sin(fs.clock*6)})`;x.beginPath();x.arc(0,0,52,0,7);x.fill();}x.scale(f.v>0?1:-1,1);fsFish(x,f.k,f.ph);x.restore();}
    for(const b of fs.boots){x.save();x.translate(b.x,b.y);x.rotate(Math.sin(fs.clock*1.4+b.ph)*.25);fsBootD(x);x.restore();}
    if(fs.seal&&fs.seal.w<=0){const s=fs.seal;x.save();x.translate(s.x,s.y+Math.sin(fs.clock*3)*4);x.scale(s.dir,1);fsSealD(x,s);x.restore();}
    /* 하늘, 구멍 난 얼음판, 솔캣 */
    x.lineWidth=4;x.strokeStyle=FSINK;fsTop(x);x.lineWidth=4;x.strokeStyle=FSINK;
    for(const [a,b] of [[-10,360],[440,820]]){x.fillStyle='#f4fbff';x.beginPath();x.roundRect(a,166,b-a,44,10);x.fill();x.stroke();x.fillStyle='#bfe3f5';x.fillRect(a+6,192,b-a-12,15);}
    x.fillStyle='#62bfe8';x.fillRect(362,178,76,34);x.strokeStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(366,180+Math.sin(fs.clock*3)*2);x.lineTo(434,180-Math.sin(fs.clock*3)*2);x.stroke();
    fsCat(x);
    /* 낚싯줄, 바늘, 매달린 물고기 */
    const [tx,ty]=fsTip(),n=fs.got.length;x.lineCap='round';x.strokeStyle=FSINK;x.lineWidth=3;x.beginPath();x.moveTo(tx,ty);x.lineTo(FSHX,n?fsAt(n-1):fs.y);x.stroke();
    fs.got.forEach((k,i)=>{x.save();x.translate(FSHX,fsAt(i));x.rotate((i%2?1:-1)*(.62+Math.sin(fs.clock*8+i)*.1)-Math.PI/2);x.scale(.85,.85);x.translate(-FSK[k].l*.8,0);fsFish(x,k,i,1);x.restore();});
    x.save();x.translate(FSHX,fs.y);x.beginPath();x.moveTo(0,-14);x.lineTo(0,2);x.arc(-8,2,8,0,Math.PI);x.lineWidth=8;x.strokeStyle=FSINK;x.stroke();x.lineWidth=3.5;x.strokeStyle='#e8eef5';x.stroke();x.beginPath();x.arc(0,-18,7,0,7);x.fillStyle='#ff4d6d';x.fill();x.lineWidth=3;x.strokeStyle=FSINK;x.stroke();if(fs.junk){x.translate(0,34);if(fs.snag===2)x.rotate(Math.sin(fs.clock*22)*.2);fsBootD(x);}x.restore();
    for(const f of fs.fx){x.save();if(f.flee){x.globalAlpha=Math.min(1,f.l*2);x.translate(f.x,f.y);x.scale(f.d,1);fsFish(x,f.k,f.y,1);}
      else if(f.fly){if(f.t>0){const q=Math.min(1,f.t/.45);x.translate(FSHX+(174-FSHX)*q,200-Math.sin(q*Math.PI)*150-70*q);x.rotate(-q*5);x.scale(.75,.75);fsFish(x,f.k,0);}}
      else if(f.junk){x.translate(f.x,f.y);x.rotate(f.l*6);fsBootD(x);}
      else{x.globalAlpha=Math.min(1,f.l*2.5);x.fillStyle=f.c;x.beginPath();x.arc(f.x,f.y,f.r,0,7);x.fill();}x.restore();}
    /* 점수와 남은 시간 */
    const left=Math.max(0,Math.ceil(FSTIME-fs.t)),txt=(s,a,b,al,c)=>{x.font='56px Jua,sans-serif';x.textAlign=al;x.textBaseline='middle';x.lineWidth=9;x.lineJoin='round';x.strokeStyle=FSINK;x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);};
    txt(fs.sc,22,44,'left','#fff');txt(left,FSW-24,42,'right',left<=10&&fs.on?'#ff6b6b':'#fff');
    x.beginPath();x.arc(FSW-118,40,17,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=4;x.stroke();x.beginPath();x.moveTo(FSW-118,30);x.lineTo(FSW-118,40);x.lineTo(FSW-111,44);x.stroke();
    if(!fs.on){x.fillStyle='rgba(17,30,60,.62)';x.fillRect(0,470,FSW,90);x.fillStyle='#fff';x.font='40px Jua,sans-serif';x.textAlign='center';x.fillText(fs.over?LT('판을 누르면 다시 해요','Tap the board to play again'):LT('판을 누르면 시작해요','Tap the board to start'),FSW/2,517);}};
  let fsPrev=0;
  const fsLoop=ts=>{requestAnimationFrame(fsLoop);if($('#v-fishing').hidden){fsPrev=0;fs.down=false;return;}
    if(!fsCv.width||Math.abs(fsCv.getBoundingClientRect().width*FSDPR()-fsCv.width)>2)fsFit();
    const dt=Math.max(0,Math.min(.04,fsPrev?(ts-fsPrev)/1000:0));fsPrev=ts;fs.clock+=dt;if(fs.boardT>0)fs.boardT-=dt;if(fs.moodT>0)fs.moodT-=dt;
    if(fs.on)fsStep(dt);else{fs.junk=null;fs.y=Math.max(FSY0,fs.y-FSUP*dt);for(const f of fs.fish){f.x+=f.v*dt;if(f.x>FSW+70)f.x=-60;if(f.x<-70)f.x=FSW+60;}}
    for(const f of fs.fx){if(f.fly){f.t+=dt;if(f.t>.45)f.l=0;continue;}f.l-=dt;if(f.g)f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;}fs.fx=fs.fx.filter(f=>f.l>0);
    fsDraw();};
  requestAnimationFrame(fsLoop);
  /* ---- 조작: 누르고 있는 동안만 내려간다. 시작하는 누름은 줄을 내리지 않는다 ---- */
  const fsHold=on=>{if(on&&!fs.on){if(!fs.over||fs.clock-fs.endAt>.8)fsStart();return;}fs.down=on&&fs.on;$('#fsBtn').classList.toggle('on',fs.down);};
  for(const el of [fsCv,$('#fsBtn')]){el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch{}fsHold(true);});
    for(const k of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(k,()=>fsHold(false));el.addEventListener('contextmenu',e=>e.preventDefault());}
  const fsIsKey=e=>e.key===' '||e.key==='ArrowDown';
  window.addEventListener('keydown',e=>{if($('#v-fishing').hidden||!fsIsKey(e))return;if(!fs.on&&(e.key!==' '||e.target.tagName==='BUTTON'))return;e.preventDefault();if(!e.repeat)fsHold(true);});
  window.addEventListener('keyup',e=>{if(!$('#v-fishing').hidden&&fsIsKey(e)&&fs.on){e.preventDefault();fsHold(false);}});
  window.addEventListener('blur',()=>fsHold(false));
  $('#fsGo').onclick=fsStart;
  ENTER.fishing=()=>{fsFit();fsPaint();fsSay();};
  fsFill();fsPaint();fsSay();
