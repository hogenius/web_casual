  /* ===== 솔캣 로켓 =====
     캔버스 논리 크기 480×RKH(PC 3:4, 휴대폰 4:5). 세 줄(왼쪽·가운데·오른쪽) 중 한 줄에 로켓이 있고, 위에서 운석이 내려온다.
     흐름: 대기 → 연료(3초 카운트다운 동안 연타, 한 번에 +5, 최대 100) → 발사(버튼 또는 카운트 끝) → 이륙 0.8초(장애물 없음). 연료 = 시작 난이도: ⛽ 한 번(10%)마다 출발 시속 +50km: 속도 +111(=50/0.45)만큼 진행된 시점(rk.t)에서 시작. 연료 100% = 시속 635km에서 출발 → 비행 → 끝.
     ❤️ 3개, 부딪히면 1.4초 무적. 줄 사이 간격 = 440에서 1초에 4씩 줄어 400에서 고정. 속도가 빨라져도 넓어지지 않음(예전엔 속도에 따라 넓어져 빠를수록 멀어 보인다는 의견, 사용자 요청). 줄마다 운석: 항상 2개(세 줄 중 한 줄만 빈다, 사용자 요청). 별똥별(⚠️ 예고 뒤 떨어짐)은 사용자 요청으로 뺌(rkMet 코드는 남아 있지만 부르지 않음). 🐟(+20m)는 사용자 요청으로 뺌.
     속도(px/초) 300 → 초당 +8 → 최대 1556(시속 700km, 약 157초에 도달) (화면은 가로 560으로 넓혀 다음 운석 줄까지 보이게). 높이 m = 지나온 px / 8. 높이에 따라 구역 이름과 하늘색이 바뀐다.
     입력: 터치는 판의 왼쪽/오른쪽 반, 마우스는 왼쪽/오른쪽 버튼, 키보드 ← →(연료 단계: ←·스페이스 = 연료, →·엔터 = 발사) */
  S.rocket=S.rocket||{best:0};
  const rkCv=$('#rkCv'),rkX=rkCv.getContext('2d'),QW=560;let QH=996;
  const rk={ph:'idle',hp:3,inv:0,t:0,m:0,fish:0,lane:1,lx:1,fuel:0,cd:0,boost:0,sp:300,obs:[],pops:[],stars:[],gap:0,dead:0,nb:false,why:''};
  const QLX=i=>QW*(1+2*i)/6,QRY=()=>QH-130;
  const QDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const rkFit=()=>{const r=rkCv.getBoundingClientRect();if(!r.width)return;const d=QDPR();
    QH=Math.round(QW*r.height/r.width);rkCv.width=Math.round(r.width*d);rkCv.height=Math.round(r.height*d);rkX.setTransform(rkCv.width/QW,0,0,rkCv.height/QH,0,0);};
  window.addEventListener('resize',rkFit);
  for(let i=0;i<70;i++)rk.stars.push({x:Math.random()*QW,y:Math.random()*900,s:Math.random()<.2?2.4:1.4,v:.3+Math.random()*.5});
  const QSPR={};
  const rkEmo=(x,e,fs,cx,by)=>{const k=rkCv.width/QW||1,key=e+fs+'|'+k.toFixed(3);let sp=QSPR[key];
    if(!sp){const W=Math.ceil(fs*1.6),c=document.createElement('canvas');c.width=c.height=Math.ceil(W*k);const g=c.getContext('2d');g.scale(k,k);
      g.font=fs+'px serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(e,W/2,W*.78);sp=QSPR[key]={c,W};}
    x.drawImage(sp.c,cx-sp.W/2,by-sp.W*.78,sp.W,sp.W);};
  /* 구역: [시작 높이 m, 이름, 하늘 위, 하늘 아래] */
  const QZONE=[[0,['솔캣 동네 하늘','Solcat Town Sky'],'#5fb4ff','#cfeaff'],[300,['구름 바다','Sea of Clouds'],'#3f7fe0','#a8d4ff'],[800,['높은 하늘','High Sky'],'#22357a','#5a7fd0'],
    [1500,['반짝 별밭','Twinkle Star Field'],'#0d1440','#25306e'],[2500,['달 근처','Near the Moon'],'#0b0f2e','#1c2150'],[4000,['은하수 길','Milky Way Road'],'#12082e','#2c1650'],[6000,['먼 먼 우주','Far Far Space'],'#05040f','#150d2a']];
  const rkZi=()=>{let k=0;QZONE.forEach((z,i)=>{if(rk.m>=z[0])k=i;});return k;};
  const rkM=()=>Math.floor(rk.m).toLocaleString(LT('ko-KR','en-US'));
  const rkPaint=()=>{$('#rkScore').textContent=rkM()+'m';
    $('#rkBestLine').textContent=S.rocket.best?LT(`최고 ${S.rocket.best.toLocaleString('ko-KR')}m`,`Best ${S.rocket.best.toLocaleString('en-US')} m`):'';
    const busy=rk.ph==='fuel'||rk.ph==='fly';
    $('#rkGo').textContent=busy?LT('날아가는 중…','Flying…'):rk.ph==='over'?LT('다시 시작','Play again'):LT('시작','Start');$('#rkGo').disabled=busy;
    $('#rkL').textContent=rk.ph==='fly'?LT('◀ 왼쪽','◀ Left'):LT('⛽ 연료','⛽ Fuel');$('#rkR').textContent=rk.ph==='fly'?LT('오른쪽 ▶','Right ▶'):LT('🚀 발사','🚀 Launch');
    rkCv.setAttribute('aria-label',LT('솔캣이 탄 로켓이 나는 하늘','The sky where Solcat flies a rocket'));};
  const rkSay=()=>{const m=$('#rkMsg');
    if(rk.ph==='idle')m.textContent=LT('시작을 누르면 카운트다운! ⛽ 연료를 마구 눌러요.','Press Start for the countdown, then tap ⛽ Fuel like crazy!');
    else if(rk.ph==='fuel')m.textContent=LT('⛽ 연료를 마구 눌러요! 다 됐으면 🚀 발사!','Tap ⛽ Fuel like crazy! Then 🚀 Launch!');
    else if(rk.ph==='fly')m.textContent=LT('왼쪽·오른쪽으로 줄을 옮겨 운석을 피해요.','Switch lanes left and right to dodge the asteroids.');
    else if(rk.ph==='over')m.textContent=LT(`❤️를 다 썼어요! ${rkM()}m까지 날았어요. 최고 시속 ${rkKmh(rk.top)}km!`,`Out of hearts! You flew ${rkM()} m. Top speed ${rkKmh(rk.top)} km/h!`)+(rk.nb?LT(' 새 최고 기록!',' New best!'):'');};
  LANGCB.push(()=>{rkPaint();rkSay();});
  /* 시속: 화면 8px = 1m(높이와 같은 기준) → km/h = 속도/8×3.6. 출발 300 = 135km, 최고 1556 = 700km */
  const rkKmh=v=>Math.round(v*.45);
  const rkPop=(x,y,txt,c)=>rk.pops.push({x,y,txt,c:c||'#ffe066',l:1});
  const rkStart=()=>{if(rk.ph==='fuel'||rk.ph==='fly')return;rankStart('rocket');
    Object.assign(rk,{ph:'fuel',hp:3,inv:0,t:0,m:0,fish:0,lane:1,lx:1,fuel:0,cd:3,boost:0,sp:300,top:0,obs:[],pops:[],gap:0,lastFree:null,dead:0,nb:false,why:''});
    sfx('start');rkPaint();rkSay();if(innerWidth<=720)rkCv.parentNode.scrollIntoView({block:'end',behavior:'smooth'});};
  const rkFuel=()=>{if(rk.ph!=='fuel')return;rk.fuel=Math.min(100,rk.fuel+10);sfx(rk.fuel>=100?'bonus':'plop');};
  const rkLaunch=()=>{if(rk.ph!=='fuel')return;rk.ph='fly';rk.t=rk.fuel/10*(50/.45)/8;rk.boost=.8;rkFill();sfx('perfect');
    rkPop(QW/2,QH*.42,rk.fuel>=100?LT('연료 가득! 최고 속도로 출발!','Full tank! Top-speed start!'):LT(`연료 ${rk.fuel}%! 그만큼 빠르게 출발!`,`Fuel ${rk.fuel}%! Starting that much faster!`));rkPaint();rkSay();};
  const rkMove=d=>{if(rk.ph!=='fly')return;const n=Math.max(0,Math.min(2,rk.lane+d));if(n!==rk.lane){rk.lane=n;sfx('flip');}};
  const rkDie=why=>{rk.ph='over';rk.why=why;rk.dead=1;const sc=Math.floor(rk.m);rk.nb=sc>(S.rocket.best||0);if(rk.nb){S.rocket.best=sc;save();}rankEnd('rocket',sc,rk.t-rk.fuel/10*(50/.45)/8);
    sfx('bad');setTimeout(()=>sfx(rk.nb?'perfect':'end'),350);if(rk.nb&&sc>0)toast(LT(`🚀 새 최고 기록! ${sc.toLocaleString('ko-KR')}m`,`🚀 New best! ${sc.toLocaleString('en-US')} m`));rkPaint();rkSay();};
  /* 운석 한 줄: 막을 줄 1~2개(항상 하나는 비움). 빈 줄에 가끔 🐟 */
  const rkRock=()=>{const pts=[];for(let i=0;i<9;i++)pts.push(.78+Math.random()*.22);return {pts,rot:Math.random()*6,vr:(Math.random()-.5)*1.2,cr:[[-.3,-.2,.22],[.28,.15,.16],[-.05,.38,.12]]};};
  /* 운석 줄은 화면 위 아주 먼 곳(RKFAR)에서 만들어 원근 화면에서 지평선 근처부터 보이게 함. 위에서 보는 화면에선 화면 밖이라 안 보임.
     발사 때 첫 줄(예전처럼 이륙 0.8초 + 140px 뒤 도착)부터 RKFAR까지 줄을 미리 채워 출발 타이밍·간격은 예전과 같음 */
  const RKFAR=-5000;
  const rkFill=()=>{rk.sp=Math.min(1556,300+rk.t*8);const g=Math.max(400,440-rk.t*4);let y=-80-140-rk.sp*.8;while(y>=RKFAR){rkRow(y);y-=g;}rk.gap=RKFAR-y;};
  /* 운석은 한 줄에 항상 2개(빈 줄 1개). 다음 빈 줄은 지난 빈 줄의 바로 옆 줄만: 매 줄 버튼을 꼭 한 번 누르게(같은 줄 반복·두 칸 이동 금지, 사용자 요청). 첫 줄은 가운데 기준이라 왼쪽이나 오른쪽 */
  const rkRow=(yy=-80)=>{const p=rk.lastFree?rk.lastFree[0]:1,cand=[p-1,p+1].filter(l=>l>=0&&l<3),fl=cand[Math.floor(Math.random()*cand.length)],block=[0,1,2].filter(l=>l!==fl);
    for(const l of block)rk.obs.push({k:'rock',lane:l,y:yy,r:69,...rkRock()});
    const free=[fl];rk.lastFree=free;
    };
  const rkMet=()=>{const f=rk.lastFree||[0,1,2],ln=f[Math.floor(Math.random()*f.length)];rk.obs.push({k:'met',lane:ln,y:-40,r:20,warn:.8});};
  /* 로켓: 흰 몸통 + 빨간 날개 + 둥근 창(솔캣) + 불꽃 */
  const QSC=1.3;/* 로켓 크기 배율. 몸통 세로 범위 = -64~+46 × QSC (부딪힘 판정도 이 길이 전체) */
  const rkShip=(x,cx,cy,tilt)=>{x.save();x.translate(cx,cy);x.rotate(tilt);x.scale(QSC,QSC);if(rk.inv>0&&Math.floor(rk.inv*10)%2)x.globalAlpha=.35;x.strokeStyle='#1b1a17';x.lineWidth=3;
    const fl=rk.ph==='fly'||rk.ph==='fuel'?(rk.ph==='fuel'?.35+rk.fuel/200:1)*(1+Math.sin(rk.t*40)*.15)*(rk.boost>0?1.6:1):0;
    if(fl>0){x.fillStyle='#ffb02e';x.beginPath();x.moveTo(-16,44);x.lineTo(0,44+46*fl);x.lineTo(16,44);x.fill();x.stroke();x.fillStyle='#ffe066';x.beginPath();x.moveTo(-8,44);x.lineTo(0,44+26*fl);x.lineTo(8,44);x.fill();}
    x.fillStyle='#ff4d6d';x.beginPath();x.moveTo(-22,8);x.lineTo(-40,44);x.lineTo(-18,38);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(22,8);x.lineTo(40,44);x.lineTo(18,38);x.closePath();x.fill();x.stroke();
    x.fillStyle='#fff';x.beginPath();x.moveTo(0,-64);x.bezierCurveTo(26,-40,28,0,22,46);x.lineTo(-22,46);x.bezierCurveTo(-28,0,-26,-40,0,-64);x.fill();x.stroke();
    x.fillStyle='#ff4d6d';x.beginPath();x.moveTo(0,-64);x.bezierCurveTo(10,-55,15,-46,17,-38);x.lineTo(-17,-38);x.bezierCurveTo(-15,-46,-10,-55,0,-64);x.fill();x.stroke();
    x.fillStyle='#bfe6ff';x.beginPath();x.arc(0,-8,17,0,7);x.fill();x.stroke();rkEmo(x,'🐱',24,0,1);x.globalAlpha=1;x.restore();};
  const rkDrawRock=(x,o,cx)=>{x.save();x.translate(cx,o.y);x.rotate(o.rot);x.fillStyle='#a3a9b3';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();
    o.pts.forEach((p,i)=>{const a=i/o.pts.length*Math.PI*2,R=o.r*p;i?x.lineTo(Math.cos(a)*R,Math.sin(a)*R):x.moveTo(Math.cos(a)*R,Math.sin(a)*R);});x.closePath();x.fill();x.stroke();
    x.fillStyle='#868c96';for(const [a,b,c] of o.cr){x.beginPath();x.arc(a*o.r,b*o.r,c*o.r,0,7);x.fill();x.stroke();}x.restore();};
  const rkMix=(a,b,f)=>{const P=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=P(a),B=P(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join(',')})`;};
  /* 원근(3D) 보기: 시속 350km부터 400km까지 위에서 보던 화면이 로켓 뒤에서 내다보는 화면으로 서서히 바뀜(부드러운 섞기).
     그리기만 바뀌고 게임 규칙·판정·줄 간격은 위에서 보던 좌표 그대로. 앞쪽 거리 d = 로켓 y - 물체 y, 크기 s = F/(F+d), 지평선 QH×0.12 */
  const rkPer=()=>{const k=Math.min(1,Math.max(0,(rk.sp*.45-350)/50));/* 반올림한 표시용 시속(rkKmh)을 쓰면 1km 단위로 끊겨 보여서 실제 값 사용 */return k*k*(3-2*k);};
  /* 원근 세기를 0에서 서서히 키움: 초점거리 F = (로켓 y - 지평선)/p. p→0이면 F가 무한대라 위에서 보는 화면과 똑같고,
     p=1이면 지평선이 화면 위 12%. 위치를 두 화면 사이에서 섞지 않아 먼 줄이 끝에 한꺼번에 쏟아지지 않음 */
  const rkP=(wx,wy,p)=>{if(p<=0)return [wx,wy,1];const Y=QRY(),F=(Y-QH*.12)/p,d=Math.max(-F*.8,Y-wy),s=F/(F+d);
    return [QW/2+(wx-QW/2)*s,Y-d*s,s];};
  const rkDraw=()=>{const x=rkX,pv=rkPer(),zi=rkZi(),z=QZONE[zi],nz=QZONE[Math.min(zi+1,QZONE.length-1)],span=nz[0]-z[0],f=span>0?Math.max(0,(rk.m-z[0]-span*.7)/(span*.3)):0;
    const sky=x.createLinearGradient(0,0,0,QH);sky.addColorStop(0,rkMix(z[2],nz[2],f));sky.addColorStop(1,rkMix(z[3],nz[3],f));x.fillStyle=sky;x.fillRect(0,0,QW,QH);
    const night=Math.min(1,Math.max(0,(rk.m-500)/1000));
    if(night>0){x.fillStyle=`rgba(255,255,255,${night})`;for(const st of rk.stars){const y=(st.y+rk.m*8*st.v*.05)%900;if(y<QH)x.fillRect(st.x,y,st.s,st.s);}}
    if(rk.m<1200){x.globalAlpha=Math.max(0,1-rk.m/1200);x.fillStyle='rgba(255,255,255,.85)';for(const [cx,cy,r] of [[90,140,30],[124,130,38],[160,146,26],[350,300,26],[382,290,34],[414,304,24],[150,470,24],[180,462,30]]){const y=(cy+rk.m*8*.5)%(QH+200)-60;x.beginPath();x.arc(cx,y,r,0,7);x.fill();}x.globalAlpha=1;}
    if(rk.ph==='idle'||rk.ph==='fuel'||rk.m<40){const gy=QRY()+56+rk.m*8;if(gy<QH+40){x.fillStyle='#9bd16f';x.fillRect(0,gy,QW,QH);x.fillStyle='#1b1a17';x.fillRect(0,gy-2,QW,4);
      x.fillStyle='#d9d2c4';x.strokeStyle='#1b1a17';x.lineWidth=3;x.fillRect(QW/2-70,gy-10,140,12);x.strokeRect(QW/2-70,gy-10,140,12);}}
    /* 줄 경계선: 항상 같은 점선을 원근으로 그림(위에서 보는 화면에선 곧은 세로선). 바깥 가장자리는 원근이 생길수록 옅게 나타남 */
    x.lineWidth=2;x.setLineDash([14,18]);
    for(const [lx,a] of [[QW/3,.2],[QW*2/3,.2],[QW*.02,.12*pv],[QW*.98,.12*pv]]){if(a<=0)continue;x.strokeStyle=`rgba(255,255,255,${a})`;x.beginPath();
      for(let i=0;i<=24;i++){const wy=QH+200-i*i*12,[px,py]=rkP(lx,wy,pv);if(i)x.lineTo(px,py);else x.moveTo(px,py);}x.stroke();}
    x.setLineDash([]);
    /* 먼 것부터 그려야 가까운 운석이 위에 옴 */
    for(const o of [...rk.obs].sort((a,b)=>a.y-b.y)){const cx=QLX(o.lane);
      if(o.k==='rock'){if(pv<=0&&o.y<-o.r-10)continue;if(pv>0&&o.y<RKFAR+60)continue;if(pv>0){const [px,py,sc]=rkP(cx,o.y,pv);x.save();x.globalAlpha=(1-pv)+pv*Math.min(1,Math.max(0,(py-QH*.1)/(QH*.25)));/* 화면 위쪽(먼 곳)일수록 흐리게: 지평선이 내려올 때 먼 줄이 한꺼번에 튀어나오지 않게 */rkDrawRock(x,{...o,y:py,r:o.r*sc},px);x.restore();}else rkDrawRock(x,o,cx);}
      else if(o.k==='fish')rkEmo(x,'🐟',44,cx,o.y+16);
      else if(o.k==='met'){if(o.warn>0){if(Math.floor(o.warn*8)%2===0)rkEmo(x,'⚠️',42,cx,54);}
        else{x.strokeStyle='rgba(255,176,46,.6)';x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(cx,o.y-70);x.lineTo(cx,o.y);x.stroke();x.fillStyle='#ff8a00';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.arc(cx,o.y,o.r,0,7);x.fill();x.stroke();x.fillStyle='#ffe066';x.beginPath();x.arc(cx-5,o.y-5,o.r*.45,0,7);x.fill();}}}
    const sx=QW*(1+2*rk.lx)/6,tilt=(rk.lane-rk.lx)*.5,shake=rk.ph==='fuel'?Math.sin(rk.t*60)*rk.fuel/60:0;
    if(rk.ph!=='over'||rk.dead>.5)rkShip(x,sx+shake,QRY(),rk.ph==='over'?(1-rk.dead)*6:tilt);
    if(rk.ph==='over')rkEmo(x,'💥',90*(1.2-rk.dead*.4),sx,QRY()+30);
    x.textAlign='center';x.textBaseline='alphabetic';
    if(rk.ph==='fly'||rk.ph==='over')for(let i=0;i<3;i++)rkEmo(x,i<rk.hp?'❤️':'🖤',26,24+i*32,40);
    x.font='bold 30px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';const mt=rkM()+'m';x.textAlign='right';x.strokeText(mt,QW-14,38);x.fillStyle='#7ee8ff';x.fillText(mt,QW-14,38);
    if(rk.ph==='fly'){const kt=LT(`시속 ${rkKmh(rk.sp)}km`,`${rkKmh(rk.sp)} km/h`);x.font='bold 18px Jua,sans-serif';x.lineWidth=4;x.strokeText(kt,QW-14,62);x.fillStyle='#fff';x.fillText(kt,QW-14,62);}
    x.textAlign='center';
    if(rk.ph==='fuel'){x.fillStyle='rgba(27,26,23,.55)';x.fillRect(QW-58,QH*.25,34,QH*.4);x.fillStyle=rk.fuel>=100?'#7CFC9A':'#ffb02e';const fh=QH*.4*rk.fuel/100;x.fillRect(QW-58,QH*.25+QH*.4-fh,34,fh);
      x.strokeStyle='#1b1a17';x.lineWidth=3;x.strokeRect(QW-58,QH*.25,34,QH*.4);rkEmo(x,'⛽',30,QW-41,QH*.25-6);
      x.font='bold 120px Jua,sans-serif';x.lineWidth=10;const c=String(Math.max(1,Math.ceil(rk.cd)));x.strokeText(c,QW/2,QH*.36);x.fillStyle='#fff';x.fillText(c,QW/2,QH*.36);
      x.font='bold 30px Jua,sans-serif';x.lineWidth=6;const tx=LT('⛽ 연료 연타!','⛽ Tap Fuel!');x.strokeText(tx,QW/2,QH*.36+50);x.fillStyle='#ffe066';x.fillText(tx,QW/2,QH*.36+50);}
    for(const p of rk.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 32px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';x.strokeText(p.txt,p.x,p.y);x.fillStyle=p.c;x.fillText(p.txt,p.x,p.y);}x.globalAlpha=1;
    if(rk.ph==='idle'||rk.ph==='over'){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,QH*.3-42,QW,84);x.fillStyle='#fff';x.font='30px Jua,sans-serif';x.textBaseline='middle';
      x.fillText(rk.ph==='over'?LT('콰광! 판을 누르면 다시 해요','Boom! Tap the board to retry'):LT('판을 누르면 카운트다운!','Tap the board to start'),QW/2,QH*.3);x.textBaseline='alphabetic';}};
  let rkPrev=0;
  const rkLoop=ts=>{requestAnimationFrame(rkLoop);if($('#v-rocket').hidden){rkPrev=0;return;}
    if(!rkCv.width||Math.abs(rkCv.getBoundingClientRect().width*QDPR()-rkCv.width)>2)rkFit();
    const dt=Math.max(0,Math.min(.04,rkPrev?(ts-rkPrev)/1000:0));rkPrev=ts;rk.t+=rk.ph==='fly'||rk.ph==='fuel'?dt:0;
    rk.lx+=(rk.lane-rk.lx)*Math.min(1,dt*18);if(Math.abs(rk.lane-rk.lx)<.01)rk.lx=rk.lane;
    if(rk.dead>0&&rk.ph==='over')rk.dead=Math.max(0,rk.dead-dt*1.5);
    if(rk.ph==='fuel'){rk.cd-=dt;if(rk.cd<=0)rkLaunch();}
    else if(rk.ph==='fly'){const boosting=rk.boost>0;if(boosting)rk.boost-=dt;
      rk.sp=Math.min(1556,300+rk.t*8);rk.top=Math.max(rk.top||0,rk.sp);const v=rk.sp*dt,mOld=rk.m;rk.m+=v/8;
      rk.gap-=v;if(rk.gap<=0){rkRow(RKFAR+rk.gap);rk.gap+=Math.max(400,440-rk.t*4);}
      if(rk.metDue!=null){rk.metDue-=dt;if(rk.metDue<=0){rk.metDue=null;rkMet();}}
      for(const o of rk.obs){if(o.k==='met'){if(o.warn>0){o.warn-=dt;continue;}o.y+=v*2.3+dt*120;}else{o.y+=v;if(o.rot!=null)o.rot+=o.vr*dt;}}
      const Y=QRY();
      if(rk.inv>0)rk.inv-=dt;
      /* 로켓이 길어서, 줄을 너무 일찍 옮기면 옆으로 지나가는 운석 꼬리에, 너무 늦으면 위 운석에 박는다 */
      /* 판정은 화면에 보이는 그대로: 로켓은 몸통(코 아래 ~ 날개가 시작되는 곳, 창문 포함)만 둥근 막대(반지름 18×QSC), 날개·꼬리·불꽃은 빼고.
         운석은 그림 반지름의 68% 동그라미. 로켓 가로 위치는 줄 번호가 아니라 지금 그려지는 위치(rk.lx). 예전(줄 번호 + 로켓 전체 길이 + 운석 80%)은
         운석이 다 지나간 것처럼 보여도 날개 옆에 걸려 부딪힌다는 의견으로 바꿈 */
      const top=Y-64*QSC,sx=QW*(1+2*rk.lx)/6,ca=Y-46*QSC,cb=Y+8*QSC,cr=18*QSC;
      for(const o of rk.obs){if(o.warn>0)continue;const rr=o.k==='fish'?o.r:o.r*.68,ox=QLX(o.lane),cy=Math.max(ca,Math.min(cb,o.y));
        if(Math.hypot(ox-sx,o.y-cy)>rr+cr)continue;
        if(o.k==='fish'){o.got=true;rk.m+=20;rk.fish++;sfx('bonus');rkPop(QLX(o.lane),top-30,'+20m 🐟');continue;}
        if(rk.inv>0)continue;o.got=true;rk.hp--;
        if(rk.hp<=0){rkDie(o.k);break;}
        rk.inv=1.4;sfx('bad');rkPop(QLX(o.lane),top-30,LT('쿵! ❤️ -1','Bonk! ❤️ -1'),'#ff8fa3');}
      rk.obs=rk.obs.filter(o=>!o.got&&o.y<QH+120);
      /* 구역이 바뀔 때 화면 가운데에 이름을 띄우던 것은 집중을 흐린다는 의견으로 뺌(왼쪽 위 이름표만 바뀜) */
      if(Math.floor(rk.m/10)!==Math.floor(mOld/10))rkPaint();}
    for(const p of rk.pops){p.y-=36*dt;p.l-=dt*.8;}rk.pops=rk.pops.filter(p=>p.l>0);
    rkDraw();};
  requestAnimationFrame(rkLoop);
  /* 마우스: 왼쪽 버튼 = 연료/왼쪽, 오른쪽 버튼 = 발사/오른쪽. 터치·펜: 누른 위치 */
  const rkAct=side=>{if(rk.ph==='idle'||rk.ph==='over'){if(rk.dead<=0)rkStart();return;}
    if(rk.ph==='fuel'){side<0?rkFuel():rkLaunch();return;}rkMove(side);};
  rkCv.addEventListener('pointerdown',e=>{e.preventDefault();let side;
    if(e.pointerType==='mouse')side=e.button===2?1:-1;else{const r=rkCv.getBoundingClientRect();side=e.clientX<r.left+r.width/2?-1:1;}rkAct(side);});
  rkCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-rocket').hidden)return;
    const L={ArrowLeft:1,a:1,A:1},R={ArrowRight:1,d:1,D:1};
    if(e.key in L||e.key in R){e.preventDefault();if(e.repeat)return;rkAct(e.key in L?-1:1);}
    else if(e.key===' '){e.preventDefault();if(e.repeat)return;if(rk.ph==='fuel')rkFuel();else if(rk.ph!=='fly'&&rk.dead<=0)rkStart();}
    else if(e.key==='Enter'&&rk.ph==='fuel'){e.preventDefault();rkLaunch();}});
  for(const [id,side] of [['#rkL',-1],['#rkR',1]]){const b=$(id);
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');rkAct(side);});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>b.classList.remove('on'));
    b.addEventListener('contextmenu',e=>e.preventDefault());}
  $('#rkGo').onclick=rkStart;
  ENTER.rocket=()=>{rkFit();rkPaint();rkSay();};
  rkPaint();rkSay();
