  /* ===== 솔캣 승부차기 =====
     솔캣 팀과 상대 팀이 번갈아 찬다(솔캣 먼저). 5번씩 차고, 이미 승부가 났으면 일찍 끝, 같으면 한 번씩 더 차는 서든데스.
     찰 때: 화살표가 좌우로 오갈 때 톡 → 방향, 조준점이 위아래로 오갈 때 톡 → 높이. 골대 밖·크로스바 위면 실축.
       상대 골키퍼는 차는 순간 왼쪽/가운데/오른쪽 중 하나로 몸을 날린다(일부는 공 방향을 읽고, 나머지는 아무 데나).
       골키퍼 손이 닿는 곳: 옆으로 날면 그 구역 위쪽 조금 빼고, 가운데면 가운데 칸. 위쪽 구석은 못 막는다.
     막을 때: 상대가 달려와 차기 전에(차고 나서 아주 잠깐까지) 골대 왼쪽·가운데·오른쪽을 톡. 상대 머리 위 👀 화살표가 힌트(가끔 속임수).
     이기면 연승이 올라가고, 다음 상대는 더 세다(골키퍼가 잘 읽고, 화살표가 빨라지고, 상대 실축이 줄고, 힌트가 덜 맞음). */
  S.kick=S.kick||{best:0,streak:0};
  const kcCv=$('#kcCv'),kcX=kcCv.getContext('2d'),KW=480,KH=560,KGL=62,KGR=418,KGT=132,KGB=300,KSX=240,KSY=470;
  const KCOP=[['🐶','멍멍 FC','Woof FC'],['🐰','깡총 FC','Hop FC'],['🐻','곰돌 FC','Bear FC'],['🦊','여우 FC','Fox FC'],['🐼','판다 FC','Panda FC'],['🐯','어흥 FC','Roar FC']];
  const KZX=[130,240,350],kcZone=x=>x<185?0:x>295?2:1;
  const kc={on:false,over:false,ph:'idle',t:0,ax:240,adir:1,ay:KGB,ydir:-1,tx:0,ty:0,me:[],op:[],opp:KCOP[0],d:0,kd:null,zone:null,tellZ:1,res:null,goal:false,saved:false,endT:0,nb:false,win:false};
  const kcSpot=()=>({x:KSX,y:KSY});
  const kcTurnMe=()=>kc.me.length===kc.op.length;
  const kcFmt=a=>{return a.map(v=>v?'⚽':'❌').join('')+'⚪'.repeat(Math.max(0,5-a.length));};
  const kcPaint=()=>{const g=a=>a.filter(Boolean).length;$('#kcScore').textContent=`${g(kc.me)} : ${g(kc.op)}`;
    $('#kcVs').textContent=LT(`🐱 솔캣 대 ${kc.opp[0]} ${kc.opp[1]}`,`🐱 Solcat vs ${kc.opp[0]} ${kc.opp[2]}`);
    $('#kcMe').textContent=`🐱 ${kcFmt(kc.me)}`;$('#kcOp').textContent=`${kc.opp[0]} ${kcFmt(kc.op)}`;
    $('#kcBestLine').textContent=(S.kick.streak?LT(`지금 ${S.kick.streak}연승 · `,`Streak ${S.kick.streak} · `):'')+(S.kick.best?LT(`최고 ${S.kick.best}연승`,`Best ${S.kick.best}`):'');
    $('#kcGo').textContent=kc.on?LT('경기 중…','Playing…'):kc.over?(kc.win?LT('다음 경기','Next match'):LT('다시 도전','Try again')):LT('시작','Start');$('#kcGo').disabled=kc.on;
    kcCv.setAttribute('aria-label',LT('승부차기 골대','Penalty kick goal'));};
  const kcSay=()=>{const m=$('#kcMsg');
    if(kc.over){const g=a=>a.filter(Boolean).length;m.textContent=(kc.win?LT(`이겼어요! 솔캣 ${g(kc.me)} : ${g(kc.op)} ${kc.opp[1]}. ${S.kick.streak}연승!`,`You win! Solcat ${g(kc.me)} : ${g(kc.op)} ${kc.opp[2]}. ${S.kick.streak} in a row!`)
        :LT(`아쉽게 졌어요. 솔캣 ${g(kc.me)} : ${g(kc.op)} ${kc.opp[1]}. 다시 도전해요!`,`So close! Solcat ${g(kc.me)} : ${g(kc.op)} ${kc.opp[2]}. Try again!`))+(kc.nb?LT(' 새 최고 기록!',' New best!'):'');return;}
    if(!kc.on){m.textContent=LT('시작을 누르면 경기가 시작돼요. 솔캣이 먼저 차요!','Press Start to begin. Solcat kicks first!');return;}
    if(kc.ph==='aim')m.textContent=LT('⚽ 내 차례! 화살표가 원하는 곳에 오면 톡 (방향)','⚽ Your kick! Tap when the arrow is where you want (direction)');
    else if(kc.ph==='power')m.textContent=LT('이번엔 높이! 위쪽 구석은 못 막지만, 너무 높으면 넘어가요','Now the height! Top corners can’t be saved, but too high goes over');
    else if(kc.ph==='wind')m.textContent=LT('🧤 막을 차례! 골대 왼쪽·가운데·오른쪽 중 한 곳을 톡 (👀 힌트)','🧤 Your save! Tap the left, middle or right of the goal (👀 is a hint)');};
  LANGCB.push(()=>{kcPaint();kcSay();});
  const kcPop=(txt,col)=>{kc.res={txt,col};};
  const kcNext=()=>{kc.kd=null;kc.zone=null;kc.res=null;kc.t=0;kc.goal=kc.saved=false;
    kc.mine=kcTurnMe();if(kc.mine){kc.ph='aim';kc.ax=fdR(60,420);kc.adir=Math.random()<.5?1:-1;kc.ay=KGB;kc.ydir=-1;}
    else{kc.ph='wind';const d=kc.d;let tx=fdR(84,396),ty=fdR(150,290);const r=Math.random();
      if(r<.14-.08*d){if(Math.random()<.5)tx=Math.random()<.5?fdR(20,50):fdR(430,460);else ty=fdR(96,118);}
      kc.tx=tx;kc.ty=ty;const z=kcZone(tx);kc.tellZ=Math.random()<.75-.2*d?z:[0,1,2].filter(v=>v!==z)[Math.floor(Math.random()*2)];}
    kcSay();kcPaint();};
  const kcStart=()=>{if(kc.on)return;Object.assign(kc,{on:true,over:false,me:[],op:[],nb:false,win:false,opp:KCOP[Math.min(S.kick.streak,KCOP.length-1)],d:Math.min(1,S.kick.streak/5)});
    sfx('start');kcNext();if(innerWidth<=720)kcCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const kcDecided=()=>{const a=kc.me.length,b=kc.op.length,ga=kc.me.filter(Boolean).length,gb=kc.op.filter(Boolean).length;
    if(a<=5&&b<=5){if(ga+(5-a)<gb||gb+(5-b)<ga)return true;return a===5&&b===5&&ga!==gb;}
    return a===b&&ga!==gb;};
  const kcEnd=()=>{kc.on=false;kc.over=true;kc.endT=performance.now();const ga=kc.me.filter(Boolean).length,gb=kc.op.filter(Boolean).length;kc.win=ga>gb;
    if(kc.win){S.kick.streak=(S.kick.streak||0)+1;if(S.kick.streak>(S.kick.best||0)){S.kick.best=S.kick.streak;kc.nb=true;}}else S.kick.streak=0;save();
    sfx(kc.win?'bonus':'end');if(kc.nb)toast(LT(`⚽ 새 최고 기록! ${S.kick.best}연승`,`⚽ New best! ${S.kick.best} wins in a row`));kc.ph='idle';kcSay();kcPaint();};
  /* 차는 순간: 골키퍼가 몸을 날릴 곳을 정하고 결과를 미리 계산한다 */
  const kcReach=(z,x,y)=>z===1?Math.abs(x-240)<72&&y>=146:Math.abs(x-KZX[z])<82&&y>=162;
  const kcKick=()=>{kc.ph='fly';kc.t=0;sfx('pop');const me=kc.tx>=KGL&&kc.tx<=KGR&&kc.ty>=KGT+4;
    if(kc.mine){const z=Math.random()<.22+.33*kc.d?kcZone(kc.tx):Math.floor(Math.random()*3);kc.kd={z,t0:0};}
    kc.saved=me&&(kc.kd?kcReach(kc.kd.z,kc.tx,kc.ty):Math.abs(kc.tx-240)<45&&kc.ty>=170);kc.goal=me&&!kc.saved;kc.inGoal=me;};
  const kcResult=()=>{kc.ph='res';kc.t=0;const mine=kc.mine;(mine?kc.me:kc.op).push(kc.goal);
    if(mine)kcPop(kc.goal?LT('골~!!','GOAL!'):kc.saved?LT('막혔어요!','Saved!'):LT('밖으로 나갔어요','Missed!'),kc.goal?'#ffd23f':'#fff');
    else kcPop(kc.goal?LT('먹혔어요…','They scored…'):kc.saved?LT('막았다!!','SAVED!'):LT('상대가 실축했어요!','They missed!'),kc.goal?'#fff':'#ffd23f');
    sfx(mine?(kc.goal?'perfect':'bad'):(kc.goal?'bad':kc.saved?'perfect':'good'));kcPaint();};
  const kcTap=(x,y,key)=>{if(!kc.on){if(performance.now()-kc.endT>900)kcStart();return;}
    if(kc.ph==='aim'){kc.tx=kc.ax;kc.ph='power';sfx('flip');kcSay();return;}
    if(kc.ph==='power'){kc.ty=kc.ay;kc.ph='run';kc.t=0;sfx('flip');return;}
    if((kc.ph==='wind'||kc.ph==='run'&&!kc.mine||kc.ph==='fly'&&!kc.mine&&kc.t<.18)&&kc.zone==null){
      kc.zone=key!=null?key:kcZone(x);kc.kd={z:kc.zone,t0:0};sfx('flip');
      if(kc.ph==='fly')kc.saved=kc.inGoal&&kcReach(kc.zone,kc.tx,kc.ty),kc.goal=kc.inGoal&&!kc.saved;}};
  kcCv.addEventListener('pointerdown',e=>{e.preventDefault();const r=kcCv.getBoundingClientRect();kcTap((e.clientX-r.left)*KW/r.width,(e.clientY-r.top)*KH/r.height);});
  kcCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-kick').hidden)return;const k={ArrowLeft:0,ArrowDown:1,ArrowUp:1,ArrowRight:2}[e.key];
    if(k==null&&!(e.key===' '||e.key==='Enter'))return;if(e.key==='Enter'&&document.activeElement&&document.activeElement.tagName==='BUTTON')return;
    e.preventDefault();if(e.repeat)return;kcTap(k!=null?KZX[k]:240,200,k);});
  $('#kcGo').onclick=kcStart;
  const kcFit=()=>{const r=kcCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    kcCv.width=Math.round(r.width*d);kcCv.height=Math.round(r.height*d);kcX.setTransform(kcCv.width/KW,0,0,kcCv.height/KH,0,0);};
  window.addEventListener('resize',kcFit);
  const KCROWD=['#ffd23f','#ff9eb5','#9ad0ff','#b8e986','#fff','#ffb07a'];
  /* 크롬은 컬러 이모지에도 fillStyle 투명도를 곱하므로 이모지는 불투명 색으로 그린다 */
  const kcEmo=(x,e,s,px,py,rot=0)=>{x.save();x.fillStyle='#000';x.translate(px,py);x.rotate(rot);x.font=s+'px serif';x.fillText(e,0,0);x.restore();};
  const kcBallPos=()=>{if(kc.ph==='fly'){const u=Math.min(1,kc.t/.55),v=1-(1-u)*(1-u);
      return {x:KSX+(kc.tx-KSX)*v,y:KSY+(kc.ty-KSY)*v-Math.sin(Math.PI*u)*34,s:44-20*v,u};}
    if(kc.ph==='res'){const r=Math.min(1,kc.t/.6);
      if(kc.saved){const dir=kc.tx<240?-1:1;return {x:kc.tx+dir*150*r,y:kc.ty+40*r-Math.sin(Math.PI*r)*40,s:24,u:1};}
      if(!kc.inGoal){return {x:kc.tx+(kc.tx-KSX)*.5*r,y:kc.ty+(kc.ty-KSY)*.25*r,s:24-6*r,u:1,a:1-r};}
      return {x:kc.tx,y:Math.min(KGB-10,kc.ty+90*r*r),s:24,u:1};}
    return {x:KSX,y:KSY,s:44,u:0};};
  const kcDraw=()=>{const x=kcX,now=performance.now()/1000;
    x.fillStyle='#4a5c96';x.fillRect(0,0,KW,110);
    for(let i=0;i<64;i++){x.fillStyle=KCROWD[i%6];x.beginPath();x.arc((i*61)%KW+8,16+((i*37)%84)+(kc.ph==='res'?Math.sin(now*14+i)*2.5:0),7,0,7);x.fill();}
    for(let i=0;i<8;i++){x.fillStyle=i%2?'#7cc95a':'#8ad468';x.fillRect(0,110+i*57,KW,57);}
    x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=4;x.beginPath();x.moveTo(0,KGB);x.lineTo(KW,KGB);x.moveTo(14,KGB);x.lineTo(14,430);x.lineTo(466,430);x.lineTo(466,KGB);x.stroke();
    x.fillStyle='#fff';x.beginPath();x.arc(KSX,KSY+16,5,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.22)';x.fillRect(KGL-6,KGT-8,KGR-KGL+12,KGB-KGT+8);
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.5;x.beginPath();for(let gx=KGL;gx<=KGR;gx+=18){x.moveTo(gx,KGT);x.lineTo(gx,KGB);}for(let gy=KGT;gy<=KGB;gy+=18){x.moveTo(KGL,gy);x.lineTo(KGR,gy);}x.stroke();
    x.lineJoin='round';x.lineWidth=12;x.strokeStyle='#1b1a17';x.beginPath();x.moveTo(KGL-6,KGB);x.lineTo(KGL-6,KGT-8);x.lineTo(KGR+6,KGT-8);x.lineTo(KGR+6,KGB);x.stroke();
    x.lineWidth=7;x.strokeStyle='#fff';x.stroke();
    const mine=kc.on?kc.mine:true;
    /* 막을 때 구역 안내 */
    if(kc.on&&!mine&&(kc.ph==='wind'||kc.ph==='run')){for(let z=0;z<3;z++){const l=z===0?KGL:z===1?185:295,r=z===0?185:z===1?295:KGR;
      x.fillStyle=kc.zone===z?'rgba(255,210,63,.45)':'rgba(255,255,255,.16)';x.fillRect(l+2,KGT+2,r-l-4,KGB-KGT-4);}
      x.textAlign='center';x.textBaseline='middle';x.font='bold 30px Jua,sans-serif';x.fillStyle='rgba(27,26,23,.55)';x.fillText('◀',123,KGB-24);x.fillText('●',240,KGB-24);x.fillText('▶',357,KGB-24);}
    x.textAlign='center';x.textBaseline='middle';
    const b=kcBallPos(),ballFirst=kc.ph==='res'&&kc.goal;
    if(ballFirst)kcEmo(x,'⚽',b.s,b.x,b.y);
    /* 골키퍼 */
    const ke=mine?kc.opp[0]:'🐱',kd=kc.kd,p=kd?Math.min(1,kd.t0/.3):0,z=kd?kd.z:1,zx=KZX[z],kx=240+(zx-240)*p,rot=(z===0?-1.15:z===2?1.15:0)*p,ky=250-(z===1?20*Math.sin(Math.min(1,p)*Math.PI/2):0)-(z!==1?14*p:0);
    x.save();x.fillStyle='#000';x.translate(kx,ky);x.rotate(rot);x.font='74px serif';x.fillText(ke,0,0);x.font='26px serif';x.fillText('🧤',-46,-4);x.fillText('🧤',46,-4);x.restore();
    /* 키커 */
    const runP=kc.ph==='run'?Math.min(1,kc.t/.3):kc.ph==='fly'||kc.ph==='res'?1:0,ke2=mine?'🐱':kc.opp[0];
    kcEmo(x,ke2,78,KSX-70+38*runP,KSY+40-12*runP);
    if(!ballFirst){x.globalAlpha=b.a==null?1:Math.max(0,b.a);kcEmo(x,'⚽',b.s,b.x,b.y,kc.ph==='fly'?kc.t*14:0);x.globalAlpha=1;}
    /* 조준 */
    if(kc.on&&mine&&kc.ph==='aim'){x.strokeStyle='#ffd23f';x.lineWidth=4;x.setLineDash([10,8]);x.beginPath();x.moveTo(kc.ax,KGT);x.lineTo(kc.ax,KGB);x.stroke();x.setLineDash([]);
      x.fillStyle='#000';x.font='36px serif';x.fillText('⬇',kc.ax,KGT-30);}
    if(kc.on&&mine&&(kc.ph==='power'||kc.ph==='run')){const yy=kc.ph==='power'?kc.ay:kc.ty;x.strokeStyle='rgba(255,210,63,.7)';x.lineWidth=3;x.beginPath();x.moveTo(kc.tx,KGT-30);x.lineTo(kc.tx,KGB);x.stroke();
      x.strokeStyle='#ff3b3b';x.lineWidth=4;x.beginPath();x.arc(kc.tx,yy,15,0,7);x.moveTo(kc.tx-22,yy);x.lineTo(kc.tx+22,yy);x.moveTo(kc.tx,yy-22);x.lineTo(kc.tx,yy+22);x.stroke();}
    /* 상대 힌트 👀 */
    if(kc.on&&!mine&&kc.ph==='wind'&&kc.t>.3&&kc.t<1){x.fillStyle='#000';x.font='30px serif';x.fillText('👀',KSX-32,KSY-58);x.fillText(['⬅️','⬆️','➡️'][kc.tellZ],KSX+12,KSY-58);}
    /* 결과 글자 */
    if(kc.res){const s=1+Math.max(0,.25-kc.t)*1.6;x.save();x.translate(KW/2,370);x.scale(s,s);x.font='bold 46px Jua,sans-serif';x.lineWidth=8;x.strokeStyle='#1b1a17';
      x.strokeText(kc.res.txt,0,0);x.fillStyle=kc.res.col;x.fillText(kc.res.txt,0,0);x.restore();}
    if(!kc.on){x.fillStyle='rgba(27,26,23,.5)';x.fillRect(0,330,KW,90);x.fillStyle='#fff';x.font='34px Jua,sans-serif';
      x.fillText(kc.over?(kc.win?LT('승리! 누르면 다음 경기','You win! Tap for next match'):LT('졌어요… 누르면 다시','You lost… Tap to retry')):LT('누르면 경기 시작','Tap to start'),KW/2,375);}};
  let kcPrev=0;
  const kcLoop=ts=>{requestAnimationFrame(kcLoop);if($('#v-kick').hidden){kcPrev=0;return;}
    if(!kcCv.width||Math.abs(kcCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-kcCv.width)>2)kcFit();
    const dt=Math.max(0,Math.min(.04,kcPrev?(ts-kcPrev)/1000:0));kcPrev=ts;kc.t+=dt;if(kc.kd)kc.kd.t0+=dt;
    if(kc.on){const d=kc.d;
      if(kc.ph==='aim'){kc.ax+=kc.adir*(400+170*d)*dt;if(kc.ax<26){kc.ax=26;kc.adir=1;}else if(kc.ax>454){kc.ax=454;kc.adir=-1;}}
      else if(kc.ph==='power'){kc.ay+=kc.ydir*(290+120*d)*dt;if(kc.ay<92){kc.ay=92;kc.ydir=1;}else if(kc.ay>KGB-6){kc.ay=KGB-6;kc.ydir=-1;}}
      else if(kc.ph==='run'&&kc.t>=.3)kcKick();
      else if(kc.ph==='wind'&&kc.t>=1.1){kc.ph='run';kc.t=0;}
      else if(kc.ph==='fly'&&kc.t>=.55)kcResult();
      else if(kc.ph==='res'&&kc.t>=1.5){if(kcDecided())kcEnd();else kcNext();}}
    kcDraw();};
  requestAnimationFrame(kcLoop);
  ENTER.kick=()=>{kcFit();kcPaint();kcSay();};
  kcPaint();kcSay();

