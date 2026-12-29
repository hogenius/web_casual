  /* ===== 솔캣 뿅망치 =====
     캔버스 논리 크기 800×HH(4:3). 솔캣은 가운데(HX)에 서 있고, 너구리는 양쪽 끝에서 가운데로 걸어온다.
     왼쪽/오른쪽을 누르면 그쪽으로 뿅망치를 휘두른다. 닿는 거리(HR) 안의 그쪽 너구리는 한 번에 모두 맞는다(겹치면 같이).
     닿는 거리 안에 아무도 없는데 휘두르면(헛방망이) 끝, 너구리가 HC까지 오면(잡힘) 끝. 처음 1초는 헛방망이를 봐준다.
     25마리마다 냄비 뚜껑을 든 대장 너구리: 첫 번째 방망이는 뚜껑으로 막고 뒤로 밀려나며, 두 번째에 맞는다.
     속도 150 → 한 마리마다 +2.4 → 최대 300(닿는 거리 118px를 0.39초에 지나감). 입력: 터치는 위치, 마우스는 왼쪽/오른쪽 버튼, 키보드 ← → */
  S.hammer=S.hammer||{best:0};
  const hmCv=$('#hmCv'),hmX=hmCv.getContext('2d'),HW=800,HX=400,HR=180,HC=62;let HH=600;
  const hm={on:false,over:false,t:0,n:0,boss:0,foes:[],fly:[],pops:[],sw:null,face:1,next:1,dead:0,why:'',bossDue:false};
  const HGY=()=>HH-90;
  const HDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const hmFit=()=>{const r=hmCv.getBoundingClientRect();if(!r.width)return;const d=HDPR();
    HH=Math.round(HW*r.height/r.width);hmCv.width=Math.round(r.width*d);hmCv.height=Math.round(r.height*d);hmX.setTransform(hmCv.width/HW,0,0,hmCv.height/HH,0,0);};
  window.addEventListener('resize',hmFit);
  /* 이모지는 한 번 그림으로 구워 두고 옮겨 그린다(달리기와 같은 방식) */
  const HSPR={};
  const hmEmo=(x,e,fs,cx,by)=>{const k=hmCv.width/HW||1,key=e+fs+'|'+k.toFixed(3);let sp=HSPR[key];
    if(!sp){const W=Math.ceil(fs*1.6),c=document.createElement('canvas');c.width=c.height=Math.ceil(W*k);const g=c.getContext('2d');g.scale(k,k);
      g.font=fs+'px serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(e,W/2,W*.78);sp=HSPR[key]={c,W};}
    x.drawImage(sp.c,cx-sp.W/2,by-sp.W*.78,sp.W,sp.W);};
  const hmSp=()=>Math.min(300,150+hm.n*2.4);
  const hmPaint=()=>{$('#hmScore').textContent=hm.n;
    $('#hmBoss').textContent=LT(`👑 대장 ${hm.boss}마리`,`👑 Bosses ${hm.boss}`);
    $('#hmBestLine').textContent=S.hammer.best?LT(`최고 ${S.hammer.best}마리`,`Best ${S.hammer.best}`):'';
    $('#hmGo').textContent=hm.on?LT('뿅뿅 중…','Bonking…'):hm.over?LT('다시 시작','Play again'):LT('시작','Start');$('#hmGo').disabled=hm.on;
    hmCv.setAttribute('aria-label',LT('솔캣과 너구리들이 있는 마당','A yard with Solcat and raccoons'));};
  const hmPlayMsg=()=>LT('너구리가 밝은 칸에 들어오면 그쪽으로 뿅! 아무도 없을 때 휘두르면 끝나요.','When a raccoon steps into the light zone, bonk that way! Swinging at nobody ends the game.');
  const hmIntro=()=>{if(!hm.on&&!hm.over)$('#hmMsg').textContent=LT('시작을 누르면 너구리들이 와요.','Press Start and the raccoons come.');};
  const hmEndSay=()=>{if(!hm.over)return;const nb=hm.nb;
    $('#hmMsg').textContent=(hm.why==='miss'?LT('헛방망이! ','Swung at nothing! '):LT('너구리에게 잡혔어요! ','A raccoon got you! '))
      +LT(`너구리 ${hm.n}마리를 뿅 했어요.`,`You bonked ${hm.n} raccoons.`)+(nb?LT(' 새 최고 기록!',' New best!'):'');};
  LANGCB.push(()=>{hmPaint();if(hm.over)hmEndSay();else if(hm.on)$('#hmMsg').textContent=hmPlayMsg();else hmIntro();});
  const hmPop=(x,y,txt,c)=>hm.pops.push({x,y,txt,c:c||'#ffd23f',l:.9});
  /* 새 너구리: 양쪽 중 아무 데서나. 8마리부터 가끔 바로 뒤에 한 마리 더(같이 맞히기) */
  const hmSpawn=()=>{const sp=hmSp();
    if(hm.bossDue&&!hm.foes.some(f=>f.boss)){hm.bossDue=false;const side=Math.random()<.5?-1:1;
      hm.foes.push({side,x:HX+side*(HW/2+60),v:sp*.7,boss:true,lid:true,ph:Math.random()*6});sfx('bonus');
      hmPop(HX,HH*.28,LT('👑 대장 너구리! 두 번 뿅!','👑 Boss raccoon! Bonk it twice!'),'#ffb3c7');return;}
    const side=Math.random()<.5?-1:1,v=sp*(.8+Math.random()*.45);
    hm.foes.push({side,x:HX+side*(HW/2+50),v,ph:Math.random()*6});
    if(hm.n>=8&&Math.random()<.22)hm.foes.push({side,x:HX+side*(HW/2+50+44),v,ph:Math.random()*6});};
  const hmGap=()=>Math.max(.45,1.25-hm.n*.012)*(.7+Math.random()*.6)*(hm.foes.some(f=>f.boss)?1.5:1);
  const hmDie=why=>{hm.on=false;hm.over=true;hm.dead=1;hm.why=why;hm.nb=hm.n>(S.hammer.best||0);if(hm.nb){S.hammer.best=hm.n;save();}rankEnd('hammer',hm.n,hm.t);
    hmEndSay();sfx('bad');setTimeout(()=>sfx(hm.nb?'perfect':'end'),350);
    if(hm.nb&&hm.n>0)toast(LT(`🔨 새 최고 기록! 너구리 ${hm.n}마리`,`🔨 New best! ${hm.n} raccoons`));hmPaint();};
  const hmSwing=side=>{if(!hm.on)return;hm.face=side;hm.sw={side,t:.16};
    const hits=hm.foes.filter(f=>f.side===side&&Math.abs(f.x-HX)<=HR);
    if(!hits.length){if(hm.t<1){sfx('flip');return;}hmDie('miss');return;}
    let k=0;
    for(const f of hits){
      if(f.boss&&f.lid){f.lid=false;f.x=HX+side*(HR+90);sfx('place');hmPop(f.x,HGY()-190,LT('쨍! 뚜껑으로 막았어요','Clang! Blocked by the lid'),'#dfe6ee');
        hm.fly.push({x:f.x,y:HGY()-60,vx:side*260,vy:-620,r:0,vr:side*9,e:'lid',l:1.4});continue;}
      f.gone=true;k++;if(f.boss){hm.boss++;hmPop(HX,HH*.28,LT('👑 대장 너구리 뿅!','👑 Boss bonked!'),'#ffb3c7');}
      hm.fly.push({x:f.x,y:HGY(),vx:side*(380+Math.random()*120),vy:-560-Math.random()*160,r:0,vr:side*(8+Math.random()*4),e:'🦝',fs:f.boss?120:92,l:1.4});}
    hm.foes=hm.foes.filter(f=>!f.gone);
    if(k){const was=hm.n;hm.n+=k;sfx(k>1||hits.some(f=>f.boss)?'perfect':'pop');
      hmPop(HX+side*HR*.7,HGY()-170,k>1?LT(`뿅뿅! ${k}마리 한 번에!`,`Bonk! ${k} at once!`):LT('뿅!','Bonk!'));
      if(Math.floor(hm.n/25)>Math.floor(was/25))hm.bossDue=true;hmPaint();}};
  const hmStart=()=>{if(hm.on)return;rankStart('hammer');Object.assign(hm,{on:true,over:false,t:0,n:0,boss:0,foes:[],fly:[],pops:[],sw:null,face:1,next:1,dead:0,why:'',bossDue:false,nb:false});
    $('#hmMsg').textContent=hmPlayMsg();sfx('start');hmPaint();if(innerWidth<=720)hmCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  /* 마우스: 왼쪽 버튼=왼쪽, 오른쪽 버튼=오른쪽. 터치·펜: 누른 위치(판의 왼쪽 반/오른쪽 반) */
  hmCv.addEventListener('pointerdown',e=>{e.preventDefault();
    if(!hm.on){if(!hm.over||hm.dead<=0)hmStart();return;}
    let side;if(e.pointerType==='mouse')side=e.button===2?1:-1;else{const r=hmCv.getBoundingClientRect();side=e.clientX<r.left+r.width/2?-1:1;}
    hmSwing(side);});
  hmCv.addEventListener('contextmenu',e=>e.preventDefault());
  const HMKEY={ArrowLeft:-1,a:-1,A:-1,ArrowRight:1,d:1,D:1};
  window.addEventListener('keydown',e=>{if($('#v-hammer').hidden)return;
    if(e.key in HMKEY){e.preventDefault();if(e.repeat)return;if(!hm.on){if(hm.dead<=0)hmStart();return;}hmSwing(HMKEY[e.key]);}
    else if(e.key===' '&&!hm.on){e.preventDefault();if(hm.dead<=0)hmStart();}});
  for(const [id,side] of [['#hmL',-1],['#hmR',1]]){const b=$(id);
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');if(!hm.on){if(!hm.over||hm.dead<=0)hmStart();return;}hmSwing(side);});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>b.classList.remove('on'));
    b.addEventListener('contextmenu',e=>e.preventDefault());}
  /* 뿅망치: 손잡이 끝(솔캣 손)을 축으로 돌린다. 평소엔 살짝 앞으로 기울이고, 휘두르면 앞쪽 아래로 내려친다 */
  const hmHammer=(x,face,ang)=>{const G=HGY();x.save();x.translate(HX+face*30,G-62);x.scale(face*1.35,1.35);x.rotate(ang);
    x.lineCap='round';x.strokeStyle='#1b1a17';x.lineWidth=11;x.beginPath();x.moveTo(0,0);x.lineTo(0,-72);x.stroke();
    x.strokeStyle='#c8874a';x.lineWidth=6;x.stroke();
    x.fillStyle='#ff4d6d';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.roundRect(-30,-104,60,34,10);x.fill();x.stroke();
    x.strokeStyle='#ffd23f';x.lineWidth=6;x.beginPath();x.moveTo(-16,-102);x.lineTo(-16,-72);x.moveTo(16,-102);x.lineTo(16,-72);x.stroke();x.restore();};
  const hmLid=(x,cx,cy,face)=>{x.save();x.translate(cx,cy);x.fillStyle='#c9d2dc';x.strokeStyle='#1b1a17';x.lineWidth=3;
    x.beginPath();x.ellipse(0,0,18,48,0,0,7);x.fill();x.stroke();x.fillStyle='#8a96a3';x.beginPath();x.ellipse(-face*8,0,6,9,0,0,7);x.fill();x.stroke();x.restore();};
  const hmDraw=()=>{const x=hmX,G=HGY(),boss=hm.foes.some(f=>f.boss);
    const sky=x.createLinearGradient(0,0,0,G);sky.addColorStop(0,boss?'#7a5fc0':'#7cc4ff');sky.addColorStop(1,boss?'#e3c6ff':'#dff1ff');x.fillStyle=sky;x.fillRect(0,0,HW,G);
    x.fillStyle='rgba(255,255,255,.85)';for(const [cx,cy,r] of [[130,80,26],[165,70,32],[200,84,24],[600,60,22],[632,52,28],[662,64,20]]){x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
    x.fillStyle='#d9a066';x.strokeStyle='#1b1a17';x.lineWidth=3;for(let fx=20;fx<HW;fx+=56){x.fillRect(fx,G-64,24,64);x.strokeRect(fx,G-64,24,64);}
    x.fillRect(0,G-50,HW,10);x.strokeRect(-4,G-50,HW+8,10);
    x.fillStyle='#9bd16f';x.fillRect(0,G,HW,HH-G);x.fillStyle='#1b1a17';x.fillRect(0,G-2,HW,4);
    /* 닿는 거리: 땅 위 밝은 칸 */
    x.fillStyle='rgba(255,246,201,.85)';x.beginPath();x.roundRect(HX-HR,G+10,HR*2,30,15);x.fill();
    x.strokeStyle='rgba(27,26,23,.35)';x.lineWidth=2;x.setLineDash([6,6]);x.beginPath();x.moveTo(HX-HR,G+4);x.lineTo(HX-HR,G+38);x.moveTo(HX+HR,G+4);x.lineTo(HX+HR,G+38);x.stroke();x.setLineDash([]);
    for(const f of hm.foes){const fs=f.boss?120:92,bob=hm.on?Math.abs(Math.sin(hm.t*12+f.ph))*6:0;
      x.save();x.translate(f.x,G+4-bob);if(f.side<0)x.scale(-1,1);hmEmo(x,'🦝',fs,0,0);x.restore();
      if(f.boss){hmEmo(x,'👑',46,f.x,G-fs*.86-bob);if(f.lid)hmLid(x,f.x-f.side*fs*.42,G-fs*.38-bob,f.side);}}
    /* 솔캣: 휘두르는 쪽을 본다. 🐈는 왼쪽을 보므로 오른쪽일 때 뒤집는다 */
    x.save();x.translate(HX,G+4);if(hm.dead>0)x.rotate(-hm.face*Math.PI*.5*(1-hm.dead));if(hm.face>0)x.scale(-1,1);hmEmo(x,'🐈',110,0,0);x.restore();
    const sw=hm.sw;hmHammer(x,sw?sw.side:hm.face,sw?.3+(1-sw.t/.16)*1.5:.3);
    if(hm.over)hmEmo(x,'💫',50,HX,G-110);
    for(const fl of hm.fly){x.save();x.globalAlpha=Math.min(1,fl.l);x.translate(fl.x,fl.y);x.rotate(fl.r);
      if(fl.e==='lid')hmLid(x,0,0,1);else{hmEmo(x,fl.e,fl.fs,0,fl.fs*.3);hmEmo(x,'💫',30,0,-fl.fs*.6);}x.restore();}x.globalAlpha=1;
    x.textAlign='center';x.textBaseline='alphabetic';
    for(const p of hm.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 34px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,p.x,p.y);x.fillStyle=p.c;x.fillText(p.txt,p.x,p.y);}x.globalAlpha=1;
    if(!hm.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(0,HH*.3-44,HW,88);x.fillStyle='#fff';x.font='36px Jua,sans-serif';x.textBaseline='middle';
      x.fillText(hm.over?LT('뿅! 시작을 누르면 다시 해요','Press Start to play again'):LT('판을 누르면 시작해요','Tap the board to start'),HW/2,HH*.3);}};
  let hmPrev=0;
  const hmLoop=ts=>{requestAnimationFrame(hmLoop);if($('#v-hammer').hidden){hmPrev=0;return;}
    if(!hmCv.width||Math.abs(hmCv.getBoundingClientRect().width*HDPR()-hmCv.width)>2)hmFit();
    const dt=Math.max(0,Math.min(.04,hmPrev?(ts-hmPrev)/1000:0));hmPrev=ts;
    if(hm.dead>0)hm.dead=Math.max(0,hm.dead-dt*1.6);
    if(hm.sw){hm.sw.t-=dt;if(hm.sw.t<=0)hm.sw=null;}
    if(hm.on){hm.t+=dt;hm.next-=dt;if(hm.next<=0){hmSpawn();hm.next=hmGap();}
      for(const f of hm.foes){f.x-=f.side*f.v*dt;if(Math.abs(f.x-HX)<=HC){hmDie('catch');break;}}}
    for(const fl of hm.fly){fl.vy+=1500*dt;fl.x+=fl.vx*dt;fl.y+=fl.vy*dt;fl.r+=fl.vr*dt;fl.l-=dt;}hm.fly=hm.fly.filter(fl=>fl.l>0);
    for(const p of hm.pops){p.y-=40*dt;p.l-=dt;}hm.pops=hm.pops.filter(p=>p.l>0);
    hmDraw();};
  requestAnimationFrame(hmLoop);
  $('#hmGo').onclick=hmStart;
  ENTER.hammer=()=>{hmFit();hmPaint();hmIntro();};
  hmPaint();hmIntro();

