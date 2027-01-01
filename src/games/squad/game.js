  /* ===== 솔캣 비행대 =====
     솔캣의 장난감 비행기가 별사탕을 쏴서 심술쟁이들의 기분을 풀어 준다. 기분이 풀리면 둘레의 빗방울도 사라진다.
     판은 360×540. 한 하늘 = 무리 SQWAVE초 → 대장 → 다음 하늘. sq.ph: idle → play → over
     foes=심술쟁이(대장도 k:'boss'로 들어 있음), rain=빗방울, star=내 별사탕, item=별사탕 봉지, happy=기분 풀려 날아가는 친구
     숫자는 tools/specs/squad.md */
  S.squad=S.squad||{best:0};
  const sqCv=$('#sqCv'),sqX=sqCv.getContext('2d'),SQW=360,SQH=540;
  const SQHIT=6,SQRAIN=5,SQWAVE=45,SQMAX=120,SQFIRE=.13;
  const SQF={kid:{hp:2,r:16,p:10},crow:{hp:3,r:15,p:15},ball:{hp:6,r:20,p:30},big:{hp:14,r:30,p:50},boss:{r:50}};
  const sq={ph:'idle',x:180,y:430,tx:180,ty:430,tilt:0,hp:3,inv:0,lv:1,yaw:2,score:0,sky:1,t:0,gap:0,ball:0,rest:0,fire:0,tick:0,ring:null,boss:null,ban:null,gzT:0,
    foes:[],rain:[],star:[],item:[],happy:[],fx:[],pops:[],keys:{},drag:null,bg:0,endT:-9999,nb:false};
  const sqR=(a,b)=>a+Math.random()*(b-a),sqClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const sqSp=()=>Math.min(220,110+22*(sq.sky-1)),sqRate=()=>Math.max(.5,Math.pow(.87,sq.sky-1));
  const sqBossHp=()=>260+80*(sq.sky-1);
  /* --- 빗방울과 무리 --- */
  const sqDrop=(x,y,a,v)=>{if(sq.rain.length<SQMAX)sq.rain.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a});};
  const sqAim=f=>Math.atan2(sq.y-f.y,sq.x-f.x);
  const sqAdd=(k,o)=>{const n=sq.sky-1,hp=SQF[k].hp+(k==='big'?n*4:k==='ball'?0:Math.floor(n/2));sq.foes.push({k,hp,r:SQF[k].r,x:180,y:-40,t:0,ft:sqR(.6,2),hurt:0,...o});};
  const sqGroup=()=>{const n=sq.sky,early=n===1&&sq.t<12,r=Math.random(),bigs=sq.foes.filter(f=>f.k==='big').length;
    if(early||r<.34){const m=5+Math.min(2,n-1),cx=sqR(120,240),s=Math.random()<.5?1:-1;for(let i=0;i<m;i++){const x0=cx+(i-(m-1)/2)*38;sqAdd('kid',{x:x0,x0,y:-30-(s>0?i:m-1-i)*18,mv:'sin',vy:62,q:i*.5});}}
    else if(r<.58){const s=Math.random()<.5?1:-1,y=sqR(60,150);for(let i=0;i<5;i++)sqAdd('kid',{x:s>0?-30-i*38:SQW+30+i*38,y,mv:'go',vx:s*95,vy:16});}
    else if(r<.8||bigs>1)for(let i=0;i<3+(n>2);i++){const s=i%2?1:-1;sqAdd('crow',{x:180-s*sqR(90,170),y:-30-i*45,mv:'go',vx:s*sqR(30,70),vy:115});}
    else{const x0=sqR(80,280);sqAdd('big',{x:x0,x0,mv:'big',ty:sqR(80,140),ft:1.4});if(n>1)for(const s of [-1,1])sqAdd('kid',{x:x0+s*70,x0:x0+s*70,y:-60,mv:'sin',vy:55,q:0});}};
  const sqBall=()=>{const x0=sqR(60,300);sqAdd('ball',{x:x0,x0,mv:'sin',vy:42,q:0,ft:1e9});};
  const sqBossIn=()=>{const hp=sqBossHp();sq.boss={k:'boss',kind:(sq.sky-1)%3,hp,max:hp,r:SQF.boss.r,x:180,y:-80,t:0,ft:2.2,ft2:3.5,a:0,gapX:180,n:0,hurt:0,beat:0};sq.foes.push(sq.boss);sq.ball=8;
    sq.ban={t:0,a:[['뭉게 대장이 왔어요!','Puffy Boss is here!'],['빙글 대장이 왔어요!','Swirly Boss is here!'],['쿵쿵 대장이 왔어요!','Drummy Boss is here!']][sq.boss.kind]};sfx('bonus');};
  const sqBossStep=(b,dt)=>{const sp=sqSp(),rt=sqRate()*(b.hp<b.max*.35?.82:1);if(b.t<2){b.y+=(128-b.y)*Math.min(1,dt*2.5);return;}
    b.x=180+Math.sin((b.t-2)*.7)*72;b.y=128+Math.sin(b.t*1.3)*6;b.beat=Math.max(0,b.beat-dt*4);
    if((b.ft-=dt)<=0){
      if(b.kind===0){/* 부채꼴: 한 번씩 엇갈려서 사이가 생긴다 */const m=11+Math.min(4,sq.sky-1),w=2.5;b.n++;for(let i=0;i<m;i++)sqDrop(b.x,b.y+34,Math.PI/2+(i-(m-1)/2+(b.n%2?.5:0))*w/(m-1),sp);b.ft=.95*rt;b.beat=1;}
      else if(b.kind===1){const n=sq.sky>3?5:4;for(let i=0;i<n;i++)sqDrop(b.x,b.y+10,b.a+i*Math.PI*2/n,sp*.85);b.a+=.2;b.ft=.17*rt;}
      else{/* 줄무늬: 빈자리는 앞줄에서 90 안쪽으로만 옮겨 가서 늘 따라갈 수 있다 */b.gapX=sqClamp(b.gapX+sqR(-90,90),50,SQW-50);for(let x=15;x<SQW;x+=30)if(Math.abs(x-b.gapX)>42)sqDrop(x,b.y+40,Math.PI/2,sp*.9);b.ft=.85*rt;b.beat=1;if(cAudio()){tone(130,cAC.currentTime,.18,'sine',.2,70);}}}
    if(b.kind===0&&(b.ft2-=dt)<=0){const a=sqAim(b);for(const d of [-.16,0,.16])sqDrop(b.x,b.y+34,a+d,sp*1.1);b.ft2=2.6*rt;}};
  const sqShoot=f=>{const sp=sqSp(),rt=sqRate();
    if(f.k==='kid'){sqDrop(f.x,f.y+12,sqClamp(sqAim(f),Math.PI/2-.35,Math.PI/2+.35),sp);f.ft=1.9*rt;}
    else if(f.k==='crow'){sqDrop(f.x,f.y+10,sqAim(f),sp*1.1);f.ft=1.3*rt;}
    else if(f.k==='big'){const a=sqAim(f);for(let i=-3;i<4;i++)sqDrop(f.x,f.y+18,a+i*.24,sp);f.ft=1.5*rt;}};
  /* --- 기분 풀기, 비 지우기, 맞기 --- */
  const sqSpark=(x,y,c)=>{if(sq.fx.length<90)sq.fx.push({x,y,vx:sqR(-50,50),vy:sqR(-70,20),t:0,c});};
  const sqDry=(x,y,r)=>{sq.rain=sq.rain.filter(d=>{if((d.x-x)**2+(d.y-y)**2>r*r)return true;sqSpark(d.x,d.y,'#bfe8ff');return false;});};
  const sqCheer=f=>{f.out=true;sq.happy.push({k:f.k,kind:f.kind,x:f.x,y:f.y,t:0,s:f.x<180?-1:1});
    for(let i=0;i<(f.k==='boss'?24:5);i++)sqSpark(f.x+sqR(-f.r,f.r),f.y+sqR(-f.r,f.r)*.6,['#ffd23f','#ff9eb5','#fff'][i%3]);
    if(f.k==='boss'){const add=1000*sq.sky;sq.score+=add;sq.pops.push({x:f.x,y:f.y+50,txt:'+'+add,t:0});sqDry(180,270,900);sq.boss=null;sq.rest=2.8;if(sq.hp<3)sq.hp++;if(sq.yaw<3)sq.yaw++;sqBag(f.x,f.y);sfx('perfect');
      sq.ban={t:0,a:['대장이 활짝 웃었어요!','The boss is all smiles!']};sqPaint();return;}
    sq.score+=SQF[f.k].p;sqDry(f.x,f.y,f.k==='big'?90:50);if(f.k==='ball')sqBag(f.x,f.y);if(f.k==='big')sq.pops.push({x:f.x,y:f.y,txt:'+50',t:0});
    sfx(f.k==='big'?'good':'pop');};
  const sqBag=(x,y)=>sq.item.push({x:sqClamp(x,30,SQW-30),y,t:0});
  const sqHurt=(f,n)=>{if(f.out||(f.k==='boss'&&f.t<2))return;f.hp-=n;f.hurt=.08;if(f.hp<=0)sqCheer(f);};
  const sqHit=()=>{if(sq.inv>0||sq.ph!=='play')return;sq.hp--;sq.lv=Math.max(1,sq.lv-1);sq.inv=2;sqDry(sq.x,sq.y,110);for(let i=0;i<10;i++)sqSpark(sq.x,sq.y,'#7cc4ff');sfx('bad');if(sq.hp<=0)sqEnd();else sqPaint();};
  const sqYaw=()=>{if(sq.ph!=='play'||!sq.yaw||sq.ring)return;sq.yaw--;sq.ring={x:sq.x,y:sq.y,t:0};sq.inv=Math.max(sq.inv,1);sqDry(180,270,900);for(const f of [...sq.foes])if(f.y>-20)sqHurt(f,f.k==='boss'?20:12);
    if(cAudio()){const t=cAC.currentTime;tone(560,t,.16,'triangle',.16,980);tone(980,t+.14,.42,'triangle',.16,430);}sqPaint();};
  /* --- 진행 --- */
  const sqStart=()=>{rankStart('squad');Object.assign(sq,{ph:'play',x:180,y:430,tx:180,ty:430,hp:3,inv:1.5,lv:1,yaw:2,score:0,sky:1,t:0,all:0,gap:.6,ball:6,rest:0,fire:0,ring:null,boss:null,ban:{t:0,a:['심술쟁이들을 웃게 해 줘요!','Cheer up the grumps!']},foes:[],rain:[],star:[],item:[],happy:[],fx:[],pops:[],drag:null,nb:false});
    sfx('start');sqPaint();$('#sqGo').blur();if(innerWidth<=720)sqCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const sqEnd=()=>{sq.ph='over';sq.drag=null;sq.keys={};sq.endT=performance.now();sq.nb=sq.score>(S.squad.best||0);if(sq.nb){S.squad.best=sq.score;save();}rankEnd('squad',sq.score,sq.all);
    setTimeout(()=>sfx(sq.nb?'perfect':'end'),400);if(sq.nb)toast(LT(`🛩️ 새 최고 기록! ${sq.score}점`,`🛩️ New best! ${sq.score} pts`));sqPaint();};
  const SQSKY=[['낮 하늘','Day sky'],['노을 하늘','Sunset sky'],['밤하늘','Night sky']];
  const sqStars=()=>{const L=[[[0,0]],[[-7,0],[7,0]],[[0,0],[-9,-.1],[9,.1]],[[0,0],[-8,-.09],[8,.09],[-15,-.24],[15,.24]]][sq.lv-1];for(const [d,a] of L)sq.star.push({x:sq.x+d,y:sq.y-24+Math.abs(d)*.4,vx:Math.sin(a)*520,vy:-Math.cos(a)*520});
    if(++sq.tick%3===0&&cAudio())tone(1250,cAC.currentTime,.04,'sine',.018,1700);};
  const sqStep=dt=>{sq.bg+=dt;const on=sq.ph==='play';
    for(const p of sq.fx){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}sq.fx=sq.fx.filter(p=>p.t<.45);
    for(const p of sq.pops)p.t+=dt;sq.pops=sq.pops.filter(p=>p.t<1);
    for(const h of sq.happy){h.t+=dt;h.y-=(30+h.t*120)*dt;h.x+=h.s*40*dt;}sq.happy=sq.happy.filter(h=>h.y>-90&&h.t<3);
    if(sq.ring&&(sq.ring.t+=dt)>.6)sq.ring=null;if(sq.ban&&(sq.ban.t+=dt)>2)sq.ban=null;
    if(!on)return;sq.all+=dt;/* 랭킹에 보내는 플레이 시간 */
    /* 비행기 */
    const k=sq.keys,kx=(k.r||0)-(k.l||0),ky=(k.d||0)-(k.u||0);if(kx||ky){const v=250*dt/Math.hypot(kx,ky);sq.tx+=kx*v;sq.ty+=ky*v;}
    sq.tx=sqClamp(sq.tx,18,SQW-18);sq.ty=sqClamp(sq.ty,60,SQH-26);const ox=sq.x;sq.x+=(sq.tx-sq.x)*Math.min(1,dt*24);sq.y+=(sq.ty-sq.y)*Math.min(1,dt*24);
    sq.tilt+=(sqClamp((sq.x-ox)/dt/500,-.35,.35)-sq.tilt)*Math.min(1,dt*12);if(sq.inv>0)sq.inv-=dt;
    if((sq.fire-=dt)<=0){sq.fire+=SQFIRE;sqStars();}
    /* 하늘의 차례 */
    if(sq.rest>0){if((sq.rest-=dt)<=0){sq.sky++;sq.t=0;sq.gap=.8;sq.ball=7;sq.ban={t:0,a:SQSKY[(sq.sky-1)%3]};sqPaint();}}
    else{sq.t+=dt;if((sq.ball-=dt)<=0){sq.ball=14;sqBall();}
      if(!sq.boss){if(sq.t<SQWAVE){if((sq.gap-=dt)<=0){sq.gap=sq.sky===1&&sq.t<12?2.8:Math.max(1.3,2.2-.15*(sq.sky-1));sqGroup();}}else if(!sq.foes.length||sq.t>SQWAVE+5)sqBossIn();}}
    /* 심술쟁이 */
    for(const f of sq.foes){f.t+=dt;if(f.hurt>0)f.hurt-=dt;
      if(f.k==='boss')sqBossStep(f,dt);
      else{if(f.mv==='sin'){f.y+=f.vy*dt;f.x=f.x0+Math.sin(f.t*2+f.q)*24;}else if(f.mv==='go'){f.x+=f.vx*dt;f.y+=f.vy*dt;}
        else if(f.t<7.5){f.y+=(f.ty-f.y)*Math.min(1,dt*2);f.x=f.x0+Math.sin(f.t)*22;}else f.y-=80*dt;
        /* 코앞에서는 쏘지 않는다 */
        if((f.ft-=dt)<=0){if(f.y>0&&f.y<330&&f.y<sq.y-90&&f.x>8&&f.x<SQW-8)sqShoot(f);else f.ft=.3;}
        if(f.y>SQH+40||(f.t>3&&(f.x<-40||f.x>SQW+40||f.y<-50)))f.out=true;}
      if(!f.out&&(f.x-sq.x)**2+(f.y-sq.y)**2<(f.r*.65+SQHIT)**2)sqHit();}
    /* 별사탕 */
    for(const s of sq.star){s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y<-10||s.x<-10||s.x>SQW+10){s.out=true;continue;}
      for(const f of sq.foes)if(!f.out&&f.y>-f.r&&(f.x-s.x)**2+(f.y-s.y)**2<(f.r+5)**2){s.out=true;sqHurt(f,1);if(Math.random()<.4)sqSpark(s.x,s.y,'#ffd23f');break;}}
    sq.star=sq.star.filter(s=>!s.out);sq.foes=sq.foes.filter(f=>!f.out);
    /* 빗방울 */
    const was=sq.hp;for(const d of [...sq.rain]){d.x+=d.vx*dt;d.y+=d.vy*dt;const q=(d.x-sq.x)**2+(d.y-sq.y)**2;
      if(sq.inv<=0){if(q<(SQHIT+SQRAIN)**2){sqHit();break;}if(q<484&&!d.gz){d.gz=true;sq.score+=5;sqSpark(d.x,d.y,'#fff');if(sq.bg-sq.gzT>.12&&cAudio()){sq.gzT=sq.bg;tone(1900,cAC.currentTime,.05,'sine',.03,2300);}}}}
    if(sq.hp===was)sq.rain=sq.rain.filter(d=>d.y<SQH+12&&d.y>-20&&d.x>-14&&d.x<SQW+14);
    /* 별사탕 봉지: 가까이 가면 끌려온다 */
    for(const i of sq.item){i.t+=dt;const dx=sq.x-i.x,dy=sq.y-i.y,q=Math.hypot(dx,dy)||1;if(q<75){i.x+=dx/q*260*dt;i.y+=dy/q*260*dt;}else i.y+=72*dt;
      if(q<26){i.out=true;if(sq.lv<4)sq.lv++;else sq.score+=200;sq.pops.push({x:sq.x,y:sq.y-40,txt:sq.lv<4?LT('별사탕 더!','More candy!'):LT('별사탕 최고!','Max candy!'),t:0});sfx('good');}else if(i.y>SQH+20)i.out=true;}
    sq.item=sq.item.filter(i=>!i.out);
    if(sq.ph==='play')$('#sqScore').textContent=sq.score;};
  const sqPaint=()=>{const on=sq.ph==='play';$('#sqScore').textContent=sq.score;$('#sqSky').textContent=LT(`🌤️ ${sq.sky}번째 하늘`,`🌤️ Sky ${sq.sky}`);
    $('#sqBest').textContent=S.squad.best?LT(`최고 ${S.squad.best}점`,`Best ${S.squad.best}`):'';
    $('#sqGo').textContent=on?LT('처음부터','Restart'):sq.ph==='over'?LT('다시 시작','Play again'):LT('시작','Start');
    const y=$('#sqYaw');y.disabled=!on||!sq.yaw;y.textContent=sq.yaw||!on?LT(`😺 야옹! ${sq.yaw}개 · 비 모두 지우기`,`😺 Meow! ×${sq.yaw} · clear all the rain`):LT('대장을 웃기면 야옹이 생겨요','Cheer a boss to earn a Meow');
    $('#sqMsg').textContent=sq.ph==='over'?LT(`홀딱 젖었어요! ${sq.score}점, ${sq.sky}번째 하늘까지 갔어요.`,`Soaking wet! ${sq.score} pts, reached sky ${sq.sky}.`)+(sq.nb?LT(' 새 최고 기록!',' New best!'):''):LT('가슴의 하트에만 비를 안 맞으면 돼요!','Just keep the heart on your chest dry!');
    sqCv.setAttribute('aria-label',LT('솔캣 비행기가 나는 하늘','Sky where Solcat flies'));};
  LANGCB.push(sqPaint);
  /* --- 조작: 손가락은 끈 만큼, 마우스는 가리킨 곳으로 --- */
  const sqWake=()=>{if(sq.ph==='play')return false;if(performance.now()-sq.endT>900)sqStart();return true;};
  const sqPt=e=>{const r=sqCv.getBoundingClientRect();return [(e.clientX-r.left)*SQW/r.width,(e.clientY-r.top)*SQH/r.height];};
  sqCv.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button===2)return;if(sqWake())if(e.pointerType==='mouse')return;try{sqCv.setPointerCapture(e.pointerId);}catch(_){}
    if(e.pointerType==='mouse')return;const [x,y]=sqPt(e);sq.drag={id:e.pointerId,x,y,px:sq.tx,py:sq.ty};});
  sqCv.addEventListener('pointermove',e=>{if(sq.ph!=='play')return;const [x,y]=sqPt(e),d=sq.drag;
    if(e.pointerType==='mouse'){sq.tx=sqClamp(x,18,SQW-18);sq.ty=sqClamp(y,60,SQH-26);return;}
    if(!d||d.id!==e.pointerId)return;const nx=d.px+(x-d.x)*1.25,ny=d.py+(y-d.y)*1.25;sq.tx=sqClamp(nx,18,SQW-18);sq.ty=sqClamp(ny,60,SQH-26);
    /* 가장자리를 넘겨 끈 만큼은 잊는다: 되돌리면 바로 따라온다 */d.px+=sq.tx-nx;d.py+=sq.ty-ny;});
  for(const k of ['pointerup','pointercancel'])sqCv.addEventListener(k,e=>{if(sq.drag?.id===e.pointerId)sq.drag=null;});
  sqCv.addEventListener('contextmenu',e=>{e.preventDefault();sqYaw();});
  const SQKEY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'};
  window.addEventListener('keydown',e=>{if($('#v-squad').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const c=SQKEY[e.key];if(!c&&e.key!==' ')return;
    if(e.key===' '&&sq.ph!=='play'&&document.activeElement?.tagName==='BUTTON')return;e.preventDefault();
    if(c)sq.keys[c]=1;else if(!e.repeat&&!sqWake())sqYaw();});
  window.addEventListener('keyup',e=>{const c=SQKEY[e.key];if(c)sq.keys[c]=0;});
  window.addEventListener('blur',()=>{sq.keys={};});
  $('#sqYaw').addEventListener('pointerdown',e=>{e.preventDefault();sqYaw();});
  $('#sqYaw').addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&!e.clientX)sqYaw();});
  $('#sqGo').onclick=()=>{if(sq.ph!=='over'||performance.now()-sq.endT>600)sqStart();};
  /* --- 그림: 모두 한 번만 그려 두고(스프라이트) 찍는다. 빗방울이 많아도 끊기지 않게 --- */
  const sqFit=()=>{const r=sqCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,window.devicePixelRatio||1);
    sqCv.width=Math.round(r.width*d);sqCv.height=Math.round(r.height*d);sqX.setTransform(sqCv.width/SQW,0,0,sqCv.height/SQH,0,0);};
  window.addEventListener('resize',sqFit);
  const sqBank={},sqSpr=(key,w,h,fn)=>{let c=sqBank[key];if(!c){c=sqBank[key]=document.createElement('canvas');c.width=w*3;c.height=h*3;c.w=w;c.h=h;const x=c.getContext('2d');x.scale(3,3);x.translate(w/2,h/2);x.lineJoin=x.lineCap='round';fn(x);}return c;};
  const sqPut=(x,c,px,py,s=1,a=0)=>{if(!a){x.drawImage(c,px-c.w*s/2,py-c.h*s/2,c.w*s,c.h*s);return;}x.save();x.translate(px,py);x.rotate(a);x.drawImage(c,-c.w*s/2,-c.h*s/2,c.w*s,c.h*s);x.restore();};
  /* 뭉게구름: 동그라미들을 검은색으로 크게, 색으로 작게 */
  const sqPuff=(x,s,col,lw)=>{const C=[[-20,4,11],[-9,-7,13],[8,-9,14],[20,3,12],[0,8,14],[-12,8,11],[13,8,11]];for(const [c,g] of [['#1b1a17',lw],[col,0]]){x.fillStyle=c;for(const [a,b,r] of C){x.beginPath();x.arc(a*s,b*s,r*s+g,0,7);x.fill();}}
    x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(-7*s,-12*s,7*s,3.5*s,-.5,0,7);x.fill();};
  const sqFace=(x,s,glad,py=0)=>{x.save();x.translate(0,py);x.strokeStyle=x.fillStyle='#1b1a17';x.lineWidth=2.2*Math.max(1,s*.8);
    if(glad){x.fillStyle='#ff9eb5';for(const d of [-1,1]){x.beginPath();x.ellipse(d*13*s,5*s,3.6*s,2.4*s,0,0,7);x.fill();x.beginPath();x.arc(d*7.5*s,0,3.4*s,Math.PI+.2,-.2);x.stroke();}x.beginPath();x.arc(0,3*s,4.5*s,.2,Math.PI-.2);x.stroke();}
    else{for(const d of [-1,1]){x.beginPath();x.arc(d*7.5*s,1*s,2.3*s,0,7);x.fill();x.beginPath();x.moveTo(d*12*s,-6*s);x.lineTo(d*4*s,-2.8*s);x.stroke();}x.beginPath();x.arc(0,11*s,4*s,Math.PI+.35,-.35);x.stroke();}x.restore();};
  const sqFoe=(k,kind,glad,fr)=>{const g=glad?1:0;
    if(k==='kid')return sqSpr('kid'+g,56,46,x=>{sqPuff(x,.68,glad?'#fff':'#8f9bb5',2.6);sqFace(x,.8,glad);});
    if(k==='big')return sqSpr('big'+g,98,78,x=>{sqPuff(x,1.25,glad?'#fff':'#6f7a99',3);sqFace(x,1.35,glad);});
    if(k==='crow')return sqSpr('crow'+g+fr,64,50,x=>{const c=glad?'#7d6bc9':'#4a4560';x.strokeStyle='#1b1a17';x.lineWidth=2.6;x.fillStyle=c;for(const d of [-1,1]){x.beginPath();x.moveTo(d*8,-4);x.quadraticCurveTo(d*22,fr?-20:-2,d*29,fr?-8:10);x.quadraticCurveTo(d*18,fr?0:10,d*8,8);x.closePath();x.fill();x.stroke();}
      x.beginPath();x.ellipse(0,0,13,14,0,0,7);x.fill();x.stroke();x.fillStyle='#fff';for(const d of [-1,1]){x.beginPath();x.arc(d*5,-3,4,0,7);x.fill();}x.fillStyle='#1b1a17';for(const d of [-1,1]){if(glad){x.lineWidth=2;x.beginPath();x.arc(d*5,-2,2.4,Math.PI,0);x.stroke();}else{x.beginPath();x.arc(d*4.4,-2,2,0,7);x.fill();x.beginPath();x.moveTo(d*10,-10);x.lineTo(d*2,-6.5);x.stroke();}}
      x.fillStyle='#ffb347';x.lineWidth=2;x.beginPath();x.moveTo(-4,3);x.lineTo(4,3);x.lineTo(0,11);x.closePath();x.fill();x.stroke();});
    if(k==='ball')return sqSpr('ball'+g,54,76,x=>{x.strokeStyle='#1b1a17';x.lineWidth=2;x.beginPath();x.moveTo(0,13);x.quadraticCurveTo(-4,20,0,24);x.stroke();x.lineWidth=2.8;x.fillStyle=glad?'#ff9eb5':'#ff6b6b';x.beginPath();x.ellipse(0,-9,20,23,0,0,7);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.ellipse(-8,-20,4,6,.5,0,7);x.fill();sqFace(x,.9,glad,-9);
      if(!glad){x.fillStyle='#ffd23f';x.lineWidth=2;x.beginPath();x.roundRect(-7,22,14,13,3);x.fill();x.stroke();}});
    return sqSpr('boss'+kind+g,176,134,x=>{const c=glad?'#fff':['#6b78a3','#5d9a94','#9a6a9c'][kind];
      if(kind===2)for(const d of [-1,1]){x.strokeStyle='#1b1a17';x.lineWidth=3;x.fillStyle='#ff7a5c';x.beginPath();x.roundRect(d*66-15,14,30,30,5);x.fill();x.stroke();x.fillStyle='#fff3cf';x.beginPath();x.ellipse(d*66,14,15,6,0,0,7);x.fill();x.stroke();}
      sqPuff(x,2.2,c,3.6);if(kind===1){x.strokeStyle=glad?'#9ad8d0':'#d6f2ee';x.lineWidth=4;x.beginPath();for(let a=0;a<12;a+=.3){const r=1+a*1.25;x.lineTo(Math.cos(a)*r,-30+Math.sin(a)*r*.7);}x.stroke();}
      if(kind===0){x.fillStyle='#ffd23f';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.moveTo(-18,-42);x.lineTo(-20,-60);x.lineTo(-9,-51);x.lineTo(0,-63);x.lineTo(9,-51);x.lineTo(20,-60);x.lineTo(18,-42);x.closePath();x.fill();x.stroke();}
      sqFace(x,2.1,glad,4);});};
  const sqPlane=wet=>sqSpr('plane'+(wet?1:0),72,80,x=>{x.strokeStyle='#1b1a17';x.lineWidth=2.6;
    x.fillStyle='#ff6b6b';x.beginPath();x.roundRect(-13,22,26,8,4);x.fill();x.stroke();
    x.beginPath();x.roundRect(-30,1,60,14,7);x.fill();x.stroke();x.fillStyle='#fff';for(const d of [-1,1])x.fillRect(d*22-3,2.4,6,11.2);
    x.fillStyle='#ffd23f';x.beginPath();x.moveTo(-11,-14);x.quadraticCurveTo(0,-36,11,-14);x.lineTo(9,24);x.quadraticCurveTo(0,32,-9,24);x.closePath();x.fill();x.stroke();
    x.fillStyle='#ffb347';for(const d of [-1,1]){x.beginPath();x.moveTo(d*11.5,-15);x.lineTo(d*12,-28);x.lineTo(d*3,-22);x.closePath();x.fill();x.stroke();}
    x.beginPath();x.ellipse(0,-12,13,11,0,0,7);x.fill();x.stroke();x.lineWidth=1.6;x.strokeStyle='#c9743a';for(const a of [-3,0,3]){x.beginPath();x.moveTo(a,-22);x.lineTo(a*.9,-18.5);x.stroke();}
    x.strokeStyle=x.fillStyle='#1b1a17';x.lineWidth=1.8;for(const d of [-1,1]){x.beginPath();if(wet){x.moveTo(d*7,-14);x.lineTo(d*3,-12);x.lineTo(d*7,-10);x.stroke();}else{x.arc(d*5,-12.5,1.9,0,7);x.fill();}}
    x.beginPath();x.arc(-1.8,-8.6,1.8,.1,3);x.stroke();x.beginPath();x.arc(1.8,-8.6,1.8,.1,3);x.stroke();});
  const sqDropSpr=()=>sqSpr('drop',24,28,x=>{const p=(r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,-7-r);x.quadraticCurveTo(r,-2,r,2);x.arc(0,2,r,0,Math.PI);x.quadraticCurveTo(-r,-2,0,-7-r);x.fill();};p(8.5,'#fff');p(6.3,'#3a46c9');x.fillStyle='#b9c2ff';x.beginPath();x.arc(-2,2,1.7,0,7);x.fill();});
  const sqStarSpr=()=>sqSpr('star',16,16,x=>{x.fillStyle='#ffd23f';x.strokeStyle='#b97a00';x.lineWidth=1.4;x.beginPath();for(let i=0;i<10;i++){const r=i%2?3:6,a=i*Math.PI/5-Math.PI/2;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();x.stroke();});
  const sqHeart=(x,px,py,s,c)=>{x.fillStyle=c;x.strokeStyle='#1b1a17';x.lineWidth=2;x.beginPath();x.moveTo(px,py+s);x.bezierCurveTo(px-s*1.7,py-s*.2,px-s*.8,py-s*1.3,px,py-s*.4);x.bezierCurveTo(px+s*.8,py-s*1.3,px+s*1.7,py-s*.2,px,py+s);x.closePath();x.fill();x.stroke();};
  const sqBagSpr=()=>sqSpr('bag',40,44,x=>{x.strokeStyle='#1b1a17';x.lineWidth=2.6;x.fillStyle='#ff9eb5';x.beginPath();x.moveTo(-8,-10);x.quadraticCurveTo(-18,6,-12,16);x.lineTo(12,16);x.quadraticCurveTo(18,6,8,-10);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-10,-18);x.lineTo(-7,-10);x.lineTo(7,-10);x.lineTo(10,-18);x.closePath();x.fill();x.stroke();x.drawImage(sqStarSpr(),-9,-5,18,18);});
  const SQBG=[['#8fd3ff','#dff4ff'],['#ff9e7d','#ffe3b8'],['#2b2f6b','#6a5fa8']];
  const SQPUFF=[...Array(9)].map((_,i)=>({x:(i*137)%360,y:i*74,s:.8+(i*7%5)*.22,v:26+(i*5%4)*9}));
  const sqDraw=()=>{const x=sqX,t=sq.bg,z=(sq.sky-1)%3,G=x.createLinearGradient(0,0,0,SQH);G.addColorStop(0,SQBG[z][0]);G.addColorStop(1,SQBG[z][1]);x.fillStyle=G;x.fillRect(0,0,SQW,SQH);
    if(z===2){x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<34;i++)x.fillRect((i*97)%360,(i*53+t*14)%540,2,2);}
    /* 뒤쪽 구름은 테두리 없이 흐리게: 심술쟁이와 헷갈리지 않게 */
    x.globalAlpha=z===2?.13:.5;const far=sqSpr('far',110,70,c=>{c.fillStyle='#fff';for(const [a,b,r] of [[-26,6,16],[-8,-6,20],[14,-3,18],[30,8,13],[2,10,18]]){c.beginPath();c.arc(a,b,r,0,7);c.fill();}});
    for(const p of SQPUFF)sqPut(x,far,p.x,(p.y+t*p.v)%640-50,p.s);x.globalAlpha=1;
    for(const i of sq.item)sqPut(x,sqBagSpr(),i.x,i.y,1+Math.sin(i.t*6)*.07);
    for(const h of sq.happy){x.globalAlpha=Math.min(1,3-h.t);sqPut(x,sqFoe(h.k,h.kind,true,Math.floor(t*7)%2),h.x,h.y,1+Math.sin(Math.min(1,h.t*4)*Math.PI)*.18);}x.globalAlpha=1;
    x.globalAlpha=.85;const st=sqStarSpr();for(const s of sq.star)sqPut(x,st,s.x,s.y);x.globalAlpha=1;
    for(const f of sq.foes){const c=sqFoe(f.k,f.kind,false,Math.floor((t+f.x*.01)*7)%2),b=f.beat||0;if(f.k==='boss')x.drawImage(c,f.x-c.w*(1+b*.06)/2,f.y-c.h*(1-b*.06)/2,c.w*(1+b*.06),c.h*(1-b*.06));else sqPut(x,c,f.x,f.y+(f.k==='ball'?9:0),f.hurt>0?1.1:1);}
    /* 비행기 */
    const over=sq.ph==='over';if(sq.inv<=0||over||Math.floor(t*12)%2){x.save();x.translate(sq.x,sq.y);x.rotate(sq.tilt);x.scale(1.15,1.15);const c=sqPlane(over);x.drawImage(c,-36,-40,72,80);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(0,-27,13*Math.abs(Math.sin(t*38))+3,2.6,0,0,7);x.fill();x.restore();}
    sqHeart(x,sq.x,sq.y+1,7,'#ff4f7b');
    const d0=sqDropSpr();for(const d of sq.rain)sqPut(x,d0,d.x,d.y,1,d.a-Math.PI/2);
    for(const p of sq.fx){x.globalAlpha=1-p.t/.45;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,3.2,0,7);x.fill();}x.globalAlpha=1;
    x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const say=(s,px,py,f,c='#fff')=>{x.font=f+'px Jua,sans-serif';x.lineWidth=f*.24;x.strokeStyle='#1b1a17';x.strokeText(s,px,py);x.fillStyle=c;x.fillText(s,px,py);};
    if(sq.ring){const q=sq.ring.t/.6;x.globalAlpha=1-q;x.strokeStyle='#fff';x.lineWidth=14*(1-q)+2;x.beginPath();x.arc(sq.ring.x,sq.ring.y,40+q*520,0,7);x.stroke();say(LT('야옹!','Meow!'),sqClamp(sq.ring.x,70,290),sq.ring.y-58,38,'#ffd23f');x.globalAlpha=1;}
    for(const p of sq.pops){x.globalAlpha=Math.min(1,(1-p.t)*2);say(p.txt,sqClamp(p.x,60,300),p.y-p.t*26,20,'#ffd23f');}x.globalAlpha=1;
    if(sq.ph!=='idle'){for(let i=0;i<3;i++)sqHeart(x,20+i*24,21,8.5,i<sq.hp?'#ff4f7b':'rgba(255,255,255,.55)');x.textAlign='right';say(sq.score.toLocaleString(),SQW-12,21,22);x.textAlign='center';
      if(sq.boss&&sq.boss.t>1){const w=200,q=Math.max(0,sq.boss.hp/sq.boss.max);x.fillStyle='#1b1a17';x.beginPath();x.roundRect(SQW/2-w/2-3,37,w+6,14,7);x.fill();x.fillStyle='#fff';x.beginPath();x.roundRect(SQW/2-w/2,40,w,8,4);x.fill();x.fillStyle='#ff9eb5';x.beginPath();x.roundRect(SQW/2-w/2,40,Math.max(6,w*(1-q)),8,4);x.fill();say('😊',SQW/2+w/2+14,44,15);}}
    if(sq.ban&&sq.ph==='play'){x.globalAlpha=Math.min(1,sq.ban.t*5,(2-sq.ban.t)*3);say(LT(...sq.ban.a),SQW/2,sq.boss?236:150,25);x.globalAlpha=1;}
    if(sq.ph!=='play'){x.fillStyle='rgba(27,26,23,.6)';x.fillRect(0,208,SQW,92);x.fillStyle='#fff';x.font='27px Jua,sans-serif';x.fillText(over?LT('솔캣이 홀딱 젖었어요!','Solcat is soaking wet!'):LT('누르면 날아올라요','Tap to take off'),SQW/2,over?238:254);if(over){x.font='19px Jua,sans-serif';x.fillText(LT('누르면 다시 날아요','Tap to fly again'),SQW/2,273);}}};
  let sqPrev=0;
  const sqLoop=ts=>{requestAnimationFrame(sqLoop);if($('#v-squad').hidden){sqPrev=0;sq.keys={};sq.drag=null;return;}
    if(!sqCv.width||Math.abs(sqCv.getBoundingClientRect().width*Math.min(2,window.devicePixelRatio||1)-sqCv.width)>2)sqFit();
    const dt=Math.max(0,Math.min(.04,sqPrev?(ts-sqPrev)/1000:0));sqPrev=ts;if(dt)sqStep(dt);sqDraw();};
  requestAnimationFrame(sqLoop);
  ENTER.squad=()=>{sqFit();sqPaint();};
  sqPaint();
