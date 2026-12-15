  /* ===== 솔캣 버거 가게 =====
     하늘에서 재료가 떨어지고, 접시(아래쪽 빵)를 좌우로 움직여 받는다. 받은 재료는 쌓여서 다음 재료를 받는 높이가 올라간다.
     주문서(아래부터 위로)의 다음 재료면 +10, 위쪽 빵까지 받으면 완성 +30+층수×10, 시간 +3초.
     주문에 없거나 순서가 아닌 재료는 튕겨 나가고 -5점. 양말·뼈다귀·돌멩이는 -3초. 바닥에 떨어진 건 괜찮다.
     떨어지는 재료의 38%는 지금 필요한 재료로 뽑아서 기다림이 길지 않게 한다. 주문은 완성할수록 길어지고(2→6층) 떨어지는 속도가 빨라진다. 60초. */
  S.burger=S.burger||{best:0};
  /* 바닥(나무 마루)을 넉넉히 둬서 손가락을 거기에 대고 문지르면 햄버거를 가리지 않는다 */
  const buCv=$('#buCv'),buX=buCv.getContext('2d'),BUW=480,BUPW=150,BUFLOOR=140;let BUH=640;
  /* 재료: 이름, 두께, 그리기(가운데 x, 아래쪽 y, 폭) */
  const buG=(x,y0,y1,...cs)=>{const g=x.createLinearGradient(0,y0,0,y1);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g;};
  const buRR=(x,l,t,w,h,r)=>{x.beginPath();if(x.roundRect)x.roundRect(l,t,w,h,r);else x.rect(l,t,w,h);};
  const BUING={
    bunB:{n:['아래 빵','bottom bun'],h:24,d:(x,c,b,w)=>{x.fillStyle=buG(x,b-24,b,'#f7c879','#e39a45','#b96e26');buRR(x,c-w/2,b-24,w,24,[6,6,14,14]);x.fill();x.stroke();
      x.fillStyle='#fde9bf';buRR(x,c-w/2+5,b-22,w-10,6,3);x.fill();}},
    patty:{n:['패티','patty'],h:20,d:(x,c,b,w)=>{x.fillStyle=buG(x,b-20,b,'#8c4f2a','#6a3618','#45210c');buRR(x,c-w/2+2,b-20,w-4,20,10);x.fill();x.stroke();
      x.fillStyle='#a5683f';for(let i=0;i<14;i++){x.beginPath();x.arc(c-w/2+12+(w-24)*((i*37)%14)/13,b-14+((i*53)%3)*4,1.8,0,7);x.fill();}
      x.strokeStyle='rgba(255,220,180,.35)';x.lineWidth=2;x.beginPath();x.moveTo(c-w/2+14,b-17);x.lineTo(c+w/2-14,b-17);x.stroke();}},
    cheese:{n:['치즈','cheese'],h:9,d:(x,c,b,w)=>{x.fillStyle=buG(x,b-9,b+9,'#ffe36e','#ffc21a','#f0a500');x.beginPath();x.moveTo(c-w/2-3,b-9);x.lineTo(c+w/2+3,b-9);x.lineTo(c+w/2+3,b-2);
      for(const f of [.78,.5,.24]){const px=c-w/2+w*f;x.lineTo(px+7,b-2);x.quadraticCurveTo(px+7,b+9,px,b+9);x.quadraticCurveTo(px-7,b+9,px-7,b-2);}
      x.lineTo(c-w/2-3,b-2);x.closePath();x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.45)';buRR(x,c-w/2+6,b-8,w*.4,2.5,1.2);x.fill();}},
    lettuce:{n:['양상추','lettuce'],h:12,d:(x,c,b,w)=>{const L=c-w/2-8,W=w+16;x.fillStyle=buG(x,b-13,b+5,'#a8ea78','#64c040','#3f9428');x.beginPath();x.moveTo(L,b-4);
      for(let i=0;i<5;i++){const p0=L+W*i/5,p1=L+W*(i+1)/5;x.bezierCurveTo(p0+W/15,b-15,p1-W/15,b-9,p1,b-(i%2?4:7));}
      for(let i=12;i>0;i--){const p0=L+W*i/12,p1=L+W*(i-1)/12;x.quadraticCurveTo((p0+p1)/2,b+(i%2?7:4),p1,b+1);}x.closePath();x.fill();x.stroke();
      x.strokeStyle='rgba(225,255,200,.85)';x.lineWidth=1.6;x.beginPath();for(const f of [.15,.38,.62,.85]){const px=L+W*f;x.moveTo(px-6,b+1);x.quadraticCurveTo(px,b-3,px+5,b-9);}x.stroke();}},
    tomato:{n:['토마토','tomato'],h:11,d:(x,c,b,w)=>{for(const o of [-.24,.24]){const cx=c+o*w,rx=w*.29;
      x.fillStyle=buG(x,b-11,b,'#ff5a4a','#d92b22');x.beginPath();x.ellipse(cx,b-5.5,rx,6,0,0,7);x.fill();x.stroke();
      x.fillStyle='#ff8b78';x.beginPath();x.ellipse(cx,b-6,rx*.72,3.6,0,0,7);x.fill();
      x.fillStyle='#ffe08a';for(const s of [-.45,-.15,.15,.45]){x.beginPath();x.ellipse(cx+s*rx,b-6,2.2,1.3,0,0,7);x.fill();}}}},
    onion:{n:['양파','onion'],h:10,d:(x,c,b,w)=>{for(const o of [-.28,.02,.3]){const cx=c+o*w;
      x.strokeStyle='#7a3f9e';x.lineWidth=6;x.beginPath();x.ellipse(cx,b-5,w*.15,5,0,0,7);x.stroke();x.strokeStyle='#f6ecff';x.lineWidth=3;x.stroke();
      x.strokeStyle='#c79be0';x.lineWidth=2;x.beginPath();x.ellipse(cx,b-5,w*.08,2.4,0,0,7);x.stroke();}}},
    egg:{n:['달걀','egg'],h:13,d:(x,c,b,w)=>{x.fillStyle='#fffdf6';x.beginPath();x.moveTo(c-w*.46,b-3);x.bezierCurveTo(c-w*.5,b-13,c-w*.2,b-15,c,b-12);
      x.bezierCurveTo(c+w*.25,b-16,c+w*.52,b-11,c+w*.44,b-3);x.quadraticCurveTo(c,b+3,c-w*.46,b-3);x.closePath();x.fill();x.stroke();
      const g=x.createRadialGradient(c-3,b-11,1,c,b-8,9);g.addColorStop(0,'#ffe27a');g.addColorStop(1,'#ff9800');x.fillStyle=g;x.beginPath();x.ellipse(c,b-8,10,6.5,0,0,7);x.fill();x.stroke();
      x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(c-3.5,b-10,2.6,1.4,-.3,0,7);x.fill();}},
    bacon:{n:['베이컨','bacon'],h:10,d:(x,c,b,w)=>{const L=c-w/2-2,W=w+4,N=6,wv=i=>Math.sin(i*Math.PI)*3;x.fillStyle=buG(x,b-11,b,'#e0664a','#b8402a');x.beginPath();
      for(let i=0;i<=N*4;i++){const px=L+W*i/(N*4);x.lineTo(px,b-9+wv(i/4*2));}for(let i=N*4;i>=0;i--){const px=L+W*i/(N*4);x.lineTo(px,b-1+wv(i/4*2));}x.closePath();x.fill();x.stroke();
      x.strokeStyle='#ffd3bd';x.lineWidth=2;x.beginPath();for(let i=0;i<=N*4;i++){const px=L+W*i/(N*4);(i?x.lineTo:x.moveTo).call(x,px,b-5+wv(i/4*2));}x.stroke();}},
    pickle:{n:['피클','pickle'],h:8,d:(x,c,b,w)=>{for(const o of [-.3,0,.3]){const cx=c+o*w;x.fillStyle='#5e9b2c';x.beginPath();x.ellipse(cx,b-4,w*.13,4.5,0,0,7);x.fill();x.stroke();
      x.fillStyle='#c6e48b';x.beginPath();x.ellipse(cx,b-4.3,w*.09,2.6,0,0,7);x.fill();x.fillStyle='#eef7c8';for(const s of [-.5,0,.5]){x.beginPath();x.arc(cx+s*w*.06,b-4.3,1.1,0,7);x.fill();}}}},
    bunT:{n:['위쪽 빵','top bun'],h:34,d:(x,c,b,w)=>{const g=x.createRadialGradient(c-w*.18,b-30,4,c,b-10,w*.62);g.addColorStop(0,'#ffd99a');g.addColorStop(.45,'#ec9f48');g.addColorStop(1,'#b8681f');
      x.fillStyle=g;x.beginPath();x.moveTo(c-w/2,b-2);x.bezierCurveTo(c-w/2,b-46,c+w/2,b-46,c+w/2,b-2);x.quadraticCurveTo(c+w/2,b,c+w/2-6,b);x.lineTo(c-w/2+6,b);x.quadraticCurveTo(c-w/2,b,c-w/2,b-2);x.closePath();x.fill();x.stroke();
      x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(c-w*.2,b-24,w*.13,4,-.35,0,7);x.fill();
      x.lineWidth=1;x.strokeStyle='#c9a26b';for(const [dx,dy,r] of [[-.3,-12,.5],[-.12,-22,-.3],[.06,-27,.2],[.24,-20,-.5],[.34,-10,.4],[-.02,-15,.9],[.15,-11,-.1],[-.24,-23,.1]]){
        x.fillStyle='#fff6dc';x.beginPath();x.ellipse(c+dx*w,b+dy,3.4,1.9,r,0,7);x.fill();x.stroke();}}}};
  const BUMID=['patty','cheese','lettuce','tomato','onion','egg','bacon','pickle'],BUBAD=['🧦','🦴','🪨'];
  const bur={on:false,over:false,ph:'idle',score:0,done:0,left:60,order:[],stack:[],items:[],x:240,tx:240,key:0,spawnT:0,pops:[],serve:0,endT:0,nb:false,shown:-1};
  const buRnd=a=>a[Math.floor(Math.random()*a.length)];
  const buOrder=()=>{const n=Math.min(6,2+Math.floor(bur.done/2)),mid=[];for(let i=0;i<n;i++){let k;do k=buRnd(BUMID);while(mid[mid.length-1]===k);mid.push(k);}
    bur.order=['bunB',...mid,'bunT'];bur.stack=['bunB'];};
  const buNeed=()=>bur.order[bur.stack.length];
  const buPaint=()=>{$('#buScore').textContent=bur.score;$('#buDone').textContent=LT(`🍔 ${bur.done}개 완성`,`🍔 ${bur.done} made`);
    bur.shown=Math.ceil(bur.left);$('#buTime').textContent=bur.on||bur.over?LT(`⏱ ${Math.max(0,bur.shown)}초`,`⏱ ${Math.max(0,bur.shown)}s`):'';
    $('#buBestLine').textContent=S.burger.best?LT(`최고 ${S.burger.best}점`,`Best ${S.burger.best}`):'';
    $('#buGo').textContent=bur.on?LT('만드는 중…','Cooking…'):bur.over?LT('다시 시작','Play again'):LT('시작','Start');$('#buGo').disabled=bur.on;
    buCv.setAttribute('aria-label',LT('햄버거 재료가 떨어지는 가게','Shop where burger ingredients fall'));};
  const buSay=()=>{const m=$('#buMsg');
    if(bur.over){m.textContent=LT(`영업 끝! 햄버거 ${bur.done}개, ${bur.score}점.`,`Closing time! ${bur.done} burgers, ${bur.score} pts.`)+(bur.nb?LT(' 새 최고 기록!',' New best!'):'');return;}
    if(!bur.on){m.textContent=LT('시작을 누르면 가게 문을 열어요. 주문서를 잘 봐요!','Press Start to open the shop. Watch the ticket!');return;}
    const k=buNeed();m.textContent=k?LT(`다음 재료: ${BUING[k].n[0]}`,`Next: ${BUING[k].n[1]}`):LT('완성! 다음 주문을 받는 중…','Done! Taking the next order…');};
  LANGCB.push(()=>{buPaint();buSay();});
  const buPop=(txt,col,x,y)=>bur.pops.push({txt,col,x,y,l:1});
  const buStart=()=>{if(bur.on)return;Object.assign(bur,{on:true,over:false,ph:'play',score:0,done:0,left:60,items:[],pops:[],spawnT:.3,serve:0,nb:false});buOrder();sfx('start');buSay();buPaint();
    if(innerWidth<=720)buCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const buEnd=()=>{bur.on=false;bur.over=true;bur.ph='idle';bur.endT=performance.now();bur.left=0;bur.nb=bur.score>(S.burger.best||0);if(bur.nb){S.burger.best=bur.score;save();}
    sfx('end');if(bur.nb&&bur.score>0)toast(LT(`🍔 새 최고 기록! ${bur.score}점`,`🍔 New best! ${bur.score} pts`));buSay();buPaint();};
  const buSpawn=()=>{const r=Math.random(),need=buNeed()||buRnd(BUMID);let k;
    if(r<.38)k=need;else if(r<.5)k=buRnd(BUBAD);else k=Math.random()<.12?'bunT':buRnd(BUMID);
    bur.items.push({k,x:50+Math.random()*(BUW-100),y:-40,vy:Math.min(330,140+bur.done*14),vx:0,bounce:false,rot:0});};
  const buTop=G=>{let y=G;for(const k of bur.stack)y-=BUING[k].h;return y;};
  const buCatch=(it,G)=>{const need=buNeed();
    if(BUBAD.includes(it.k)){bur.left=Math.max(0,bur.left-3);buPop(LT('윽! -3초','Yuck! -3s'),'#ff6b6b',it.x,it.y-20);sfx('bad');it.bounce=true;it.vy=-260;it.vx=it.x<bur.x?-160:160;return false;}
    if(it.k===need){bur.stack.push(it.k);bur.score+=10;sfx('place');buPop('+10','#ffd23f',bur.x,buTop(G)-30);
      if(it.k==='bunT'){const b=30+(bur.order.length-2)*10;bur.score+=b;bur.done++;bur.left+=3;bur.ph='serve';bur.serve=0;sfx('perfect');
        buPop(LT(`완성! +${b} · +3초`,`Done! +${b} · +3s`),'#ffd23f',BUW/2,BUH*.3);}
      buSay();buPaint();return true;}
    bur.score=Math.max(0,bur.score-5);sfx('bad');it.bounce=true;it.vy=-240;it.vx=it.x<bur.x?-150:150;
    buPop(bur.order.indexOf(it.k,bur.stack.length)>0?LT('아직 아니에요 -5','Not yet -5'):bur.stack.includes(it.k)?LT('이미 넣었어요 -5','Already in -5'):LT('주문에 없어요 -5','Not on the ticket -5'),'#ff6b6b',it.x,it.y-20);buPaint();return false;};
  const buPt=e=>{const r=buCv.getBoundingClientRect();return (e.clientX-r.left)*BUW/r.width;};
  /* 손가락은 '닿은 자리에서 움직인 만큼'만 접시를 옮긴다(트랙패드처럼). 접시 위를 누르지 않아도 되니 손가락이 햄버거를 가리지 않는다.
     마우스는 커서 자리로 바로 간다 */
  let buDrag=null;
  buCv.addEventListener('pointerdown',e=>{e.preventDefault();if(!bur.on){if(performance.now()-bur.endT>900)buStart();return;}
    if(e.pointerType==='mouse')bur.tx=buPt(e);else{buDrag={id:e.pointerId,x0:buPt(e),p0:bur.x};try{buCv.setPointerCapture(e.pointerId);}catch(_){}}});
  buCv.addEventListener('pointermove',e=>{if(!bur.on)return;if(e.pointerType==='mouse'){bur.tx=buPt(e);return;}
    if(buDrag&&e.pointerId===buDrag.id){e.preventDefault();bur.tx=buDrag.p0+(buPt(e)-buDrag.x0)*1.3;}});
  for(const k of ['pointerup','pointercancel'])buCv.addEventListener(k,e=>{if(buDrag&&e.pointerId===buDrag.id)buDrag=null;});
  buCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-burger').hidden)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();bur.key=e.key==='ArrowLeft'?-1:1;}
    else if((e.key===' '||e.key==='Enter')&&!bur.on&&!(document.activeElement&&document.activeElement.tagName==='BUTTON')){e.preventDefault();buStart();}});
  window.addEventListener('keyup',e=>{if((e.key==='ArrowLeft'&&bur.key<0)||(e.key==='ArrowRight'&&bur.key>0))bur.key=0;});
  $('#buGo').onclick=buStart;
  const buFit=()=>{const r=buCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    BUH=Math.round(BUW*r.height/r.width);buCv.width=Math.round(r.width*d);buCv.height=Math.round(r.height*d);buX.setTransform(buCv.width/BUW,0,0,buCv.height/BUH,0,0);};
  window.addEventListener('resize',buFit);
  const buDrawIng=(x,k,c,b,w)=>{x.save();x.strokeStyle='#3a2414';x.lineWidth=2.5;x.lineJoin='round';BUING[k].d(x,c,b,w);x.restore();};
  const buDraw=()=>{const x=buX,G=BUH-BUFLOOR;
    const g=x.createLinearGradient(0,0,0,BUH);g.addColorStop(0,'#bfe6ff');g.addColorStop(.7,'#ffe9c7');x.fillStyle=g;x.fillRect(0,0,BUW,BUH);
    x.fillStyle='#c97b3c';x.fillRect(0,G+8,BUW,BUH-G);x.fillStyle='#a8612b';for(let i=0;i<BUW;i+=40)x.fillRect(i,G+8,3,BUH-G);x.fillStyle='#1b1a17';x.fillRect(0,G+8,BUW,4);
    if(bur.on){x.fillStyle='rgba(255,255,255,.75)';x.font='22px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(LT('👆 여기를 좌우로 문질러요','👆 Swipe here to move'),BUW/2,G+8+(BUH-G-8)/2);}
    /* 떨어지는 재료 */
    x.textAlign='center';x.textBaseline='middle';
    for(const it of bur.items){if(BUBAD.includes(it.k)){x.save();x.translate(it.x,it.y);x.rotate(it.rot);x.fillStyle='#000';x.font='42px serif';x.fillText(it.k,0,0);x.restore();}
      else{x.save();x.translate(it.x,it.y);x.rotate(it.rot);x.scale(1.3,1.3);buDrawIng(x,it.k,0,BUING[it.k].h/2,96);x.restore();
        if(!it.bounce){const nm=BUING[it.k].n[LANG==='en'?1:0];x.font='bold 17px Jua,sans-serif';x.lineWidth=4;x.strokeStyle='#fff';x.strokeText(nm,it.x,it.y+BUING[it.k].h*.65+16);x.fillStyle='#1b1a17';x.fillText(nm,it.x,it.y+BUING[it.k].h*.65+16);}}}
    /* 주문서 */
    if(bur.on||bur.over){const n=bur.order.length,cw=150,chh=32+n*26;x.fillStyle='rgba(255,255,255,.92)';x.strokeStyle='#1b1a17';x.lineWidth=3;x.fillRect(10,10,cw,chh);x.strokeRect(10,10,cw,chh);
      x.fillStyle='#1b1a17';x.font='19px Jua,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillText(LT('🧾 주문서','🧾 Ticket'),18,27);
      for(let i=n-1;i>=0;i--){const row=n-1-i,yy=54+row*26,k=bur.order[i],got=i<bur.stack.length,next=i===bur.stack.length;
        if(next){x.fillStyle='rgba(255,210,63,.6)';x.fillRect(12,yy-13,cw-4,26);}
        x.fillStyle=got?'#8a8a8a':'#1b1a17';x.font=(next?'bold ':'')+'18px Jua,sans-serif';x.fillText((got?'✓ ':next?'▶ ':'· ')+BUING[k].n[LANG==='en'?1:0],18,yy);}}
    x.textAlign='center';x.textBaseline='middle';
    /* 접시와 쌓인 햄버거 */
    const sx=bur.ph==='serve'?bur.x+bur.serve*bur.serve*900:bur.x;
    x.fillStyle='#fff';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.ellipse(bur.x,G+4,BUPW/2+14,10,0,0,7);x.fill();x.stroke();
    if(bur.on||bur.over){let b=G;for(const k of bur.stack){buDrawIng(x,k,sx,b,BUPW-(k==='bunB'||k==='bunT'?0:6));b-=BUING[k].h;}}
    x.fillStyle='#000';x.font='54px serif';x.textBaseline='alphabetic';x.fillText(bur.over?'😺':'🐱',bur.x+(bur.x>BUW/2?-110:110),G+2);x.textBaseline='middle';
    /* 남은 시간 막대 */
    if(bur.on){const f=Math.max(0,Math.min(1,bur.left/60));x.fillStyle='rgba(27,26,23,.3)';x.fillRect(BUW-150,14,136,14);x.fillStyle=f>.4?'#5fd35f':f>.2?'#ffd23f':'#ff6b6b';x.fillRect(BUW-150,14,136*f,14);x.strokeStyle='#1b1a17';x.lineWidth=2;x.strokeRect(BUW-150,14,136,14);}
    for(const p of bur.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 28px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';const py=p.y-(1-p.l)*40,px=Math.max(110,Math.min(BUW-110,p.x));
      x.strokeText(p.txt,px,py);x.fillStyle=p.col;x.fillText(p.txt,px,py);}x.globalAlpha=1;
    if(!bur.on){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,BUH*.42-34,BUW,68);x.fillStyle='#fff';x.font='30px Jua,sans-serif';
      x.fillText(bur.over?LT('영업 끝! 누르면 다시','Closed! Tap to play again'):LT('누르면 가게 문 열기','Tap to open the shop'),BUW/2,BUH*.42);}};
  let buPrev=0;
  const buLoop=ts=>{requestAnimationFrame(buLoop);if($('#v-burger').hidden){buPrev=0;return;}
    if(!buCv.width||Math.abs(buCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-buCv.width)>2)buFit();
    const dt=Math.max(0,Math.min(.04,buPrev?(ts-buPrev)/1000:0));buPrev=ts;const G=BUH-BUFLOOR;
    if(bur.on){if(bur.key)bur.tx+=bur.key*480*dt;bur.tx=Math.max(BUPW/2,Math.min(BUW-BUPW/2,bur.tx));bur.x+=(bur.tx-bur.x)*Math.min(1,dt*14);
      bur.left-=dt;if(Math.ceil(bur.left)!==bur.shown)buPaint();if(bur.left<=0){buEnd();}
      else{if(bur.ph==='serve'){bur.serve+=dt;if(bur.serve>.7){bur.ph='play';buOrder();buSay();}}
        bur.spawnT-=dt;if(bur.spawnT<=0){bur.spawnT=Math.max(.5,.95-bur.done*.03);buSpawn();}
        const top=buTop(G);
        for(const it of bur.items){it.y+=it.vy*dt;it.x+=it.vx*dt;if(it.bounce){it.vy+=900*dt;it.rot+=it.vx>0?6*dt:-6*dt;continue;}
          it.rot=Math.sin(it.y*.03)*.15;
          if(bur.ph==='play'&&it.y+12>=top&&it.y-12<=top&&Math.abs(it.x-bur.x)<BUPW/2+10){if(buCatch(it,G))it.gone=true;}}
        bur.items=bur.items.filter(it=>!it.gone&&it.y<BUH+60&&it.x>-80&&it.x<BUW+80);}}
    for(const p of bur.pops)p.l-=dt*.9;bur.pops=bur.pops.filter(p=>p.l>0);
    buDraw();};
  requestAnimationFrame(buLoop);
  ENTER.burger=()=>{buFit();buPaint();buSay();};
  buPaint();buSay();

