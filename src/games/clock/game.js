  /* ===== 시계 맞히기 =====
     10문제, 두 종류를 섞어서 낸다.
     read: 바늘 시계를 보고 보기 4개 중 시각 고르기 (헷갈리는 보기: 바늘 바꿔 읽기, 1시간 차이, 분 차이)
     set : 말한 시각이 되도록 긴바늘을 끌어 돌리기. 긴바늘이 12를 지나면 짧은바늘도 1시간 넘어간다.
     시각은 하루 12시간을 분으로 (0~719). 난이도별 분 단위: 쉬움 30분, 보통 15분, 어려움 5분 */
  S.clock=S.clock||{lv:'easy',best:{}};
  const CKLV={easy:['쉬움 (정각·30분)',30],mid:['보통 (15분)',15],hard:['어려움 (5분)',5]};
  const CKSAY=['학교 가는 시간이에요.','쉬는 시간이 시작돼요.','급식 시간이에요!','솔캣이 낮잠에서 깨는 시간이에요.','학원 버스가 와요.','만화 시작 시간이에요!','놀이터에서 친구를 만나기로 했어요.','잘 시간이에요. 쿨쿨.'];
  const CKLV_EN={easy:'Easy (:00 · :30)',mid:'Normal (15 min)',hard:'Hard (5 min)'};const ckLvName=k=>LT(CKLV[k][0],CKLV_EN[k]);
  const CKSAY_EN=['Time to go to school.','Break time is starting.','Lunch time!','Time for Solcat to wake up from a nap.','The after-school bus is here.','My cartoon is starting!',"I'm meeting a friend at the playground.",'Time for bed. Zzz.'];
  const ck={on:false,n:0,ok:0,q:null,T:0,t0:0,t1:0,busy:false,drag:false,pm:0};
  const ckTxt=T=>{const h=Math.floor(T/60)||12,m=T%60;return LT(m?`${h}시 ${m}분`:`${h}시`,m?`${h}:${String(m).padStart(2,'0')}`:`${h} o'clock`);};
  /* 조사: '시'로 끝나면 받침 없음(를/가/예요), '분'은 받침 있음(을/이/이에요) */
  const ckJ=(s,a,b)=>s+(s.endsWith('분')?a:b);
  const ckSvg=$('#ckSvg');
  ckSvg.innerHTML='<circle cx="100" cy="100" r="94" fill="#fff" stroke="#1b1a17" stroke-width="5"/>'
    +Array.from({length:60},(_,i)=>{const a=i*6*Math.PI/180,big=i%5===0,r1=big?80:85;return `<line x1="${100+r1*Math.sin(a)}" y1="${100-r1*Math.cos(a)}" x2="${100+89*Math.sin(a)}" y2="${100-89*Math.cos(a)}" stroke="#1b1a17" stroke-width="${big?2.5:1}"/>`;}).join('')
    +Array.from({length:12},(_,i)=>{const n=i+1,a=n*30*Math.PI/180;return `<text x="${100+67*Math.sin(a)}" y="${100-67*Math.cos(a)+7}" text-anchor="middle" font-family="Jua,sans-serif" font-size="19" fill="#1b1a17">${n}</text>`;}).join('')
    +'<g class="hand" id="ckH"><line x1="100" y1="106" x2="100" y2="54" stroke="#1b1a17" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="58" r="10" fill="#1b1a17" opacity="0" class="knob"/></g>'
    +'<g class="hand" id="ckM"><line x1="100" y1="110" x2="100" y2="24" stroke="#ff7a1a" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="30" r="10" fill="#ff7a1a" opacity="0" class="knob"/></g>'
    +'<circle cx="100" cy="100" r="6" fill="#1b1a17"/>';
  /* 바늘 각도: 짧은바늘은 분까지 반영해 숫자 사이에 선다. 회전값을 누적해서 12를 지날 때 거꾸로 한 바퀴 돌지 않게 한다 */
  let ckRotH=0,ckRotM=0;
  const ckNear=(cur,deg)=>{const d=((deg-cur)%360+540)%360-180;return cur+d;};
  const ckDraw=(T,now)=>{ckSvg.classList.toggle('now',!!now);ckRotH=ckNear(ckRotH,T/720*360);ckRotM=ckNear(ckRotM,(T%60)*6);
    $('#ckH').style.transform=`rotate(${ckRotH}deg)`;$('#ckM').style.transform=`rotate(${ckRotM}deg)`;};
  for(const g of ['#ckH','#ckM'])$(g).style.transformOrigin='100px 100px';
  const ckStep=()=>CKLV[S.clock.lv][1];
  const ckRand=()=>{const s=ckStep();return Math.floor(Math.random()*12)*60+Math.floor(Math.random()*(60/s))*s;};
  const ckShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const ckChoices=T=>{const s=ckStep(),h=Math.floor(T/60),m=T%60,set=new Set([T]);
    const swap=(m/5)%12*60+h*5;if(swap%s===0)set.add(swap%720);/* 긴바늘·짧은바늘을 바꿔 읽은 답 */
    for(const c of [T+60,T-60,T+s,T-s,T+60+s,T-60-s])if(set.size<4)set.add((c+720)%720);
    while(set.size<4)set.add(ckRand());return ckShuffle([...set].slice(0,4));};
  const ckPaint=()=>{$('#ckNo').textContent=LT(`문제 ${Math.min(ck.n,10)} / 10`,`Question ${Math.min(ck.n,10)} / 10`);$('#ckScore').textContent=`⭐ ${ck.ok}`;
    const b=S.clock.best[S.clock.lv];$('#ckBest').textContent=b?LT(`${ckLvName(S.clock.lv)} 최고 기록: ⭐ ${b.ok} · ${b.t}초`,`${ckLvName(S.clock.lv)} best: ⭐ ${b.ok} · ${b.t}s`):'';};
  const ckTime=()=>{$('#ckTime').textContent=(ck.t0?((ck.t1||performance.now())-ck.t0)/1000:0).toFixed(1)+LT('초','s');};
  setInterval(()=>{if(ck.on&&!$('#v-clock').hidden)ckTime();},100);
  const ckLvPaint=()=>{$('#ckLv').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===S.clock.lv));};
  for(const k in CKLV){const b=document.createElement('button');b.type='button';b.dataset.lv=k;b.textContent=ckLvName(k);
    b.onclick=()=>{if(ck.on)return;S.clock.lv=k;save();ckLvPaint();ckPaint();};$('#ckLv').appendChild(b);}
  const ckNext=()=>{ck.busy=false;ck.n++;if(ck.n>10){ckEnd();return;}
    const T=ckRand(),type=Math.random()<.5?'read':'set';ck.q={T,type};
    $('#ckMsg').textContent=LT(CKSAY,CKSAY_EN)[Math.floor(Math.random()*CKSAY.length)];
    if(type==='read'){$('#ckQ').textContent=LT('지금은 몇 시일까요?','What time is it?');ckDraw(T);$('#ckHr').hidden=true;$('#ckOk').hidden=true;ckSvg.classList.remove('drag');
      $('#ckCh').innerHTML=ckChoices(T).map(c=>`<button type="button" data-t="${c}">${ckTxt(c)}</button>`).join('');}
    else{let s;do{s=ckRand();}while(s===T);ck.T=s;ckDraw(s);$('#ckQ').textContent=LT(`${ckJ(ckTxt(T),'을','를')} 만들어요`,`Set the clock to ${ckTxt(T)}`);$('#ckCh').innerHTML='';
      $('#ckHr').hidden=false;$('#ckOk').hidden=false;ckSvg.classList.add('drag');}
    ckPaint();};
  const ckJudge=(good,shown)=>{ck.busy=true;if(good){ck.ok++;sfx('good');$('#ckMsg').textContent=LT(`딩동! ${ckJ(ckTxt(ck.q.T),'이','가')} 맞아요.`,`Ding dong! ${ckTxt(ck.q.T)} is right.`);}
    else{sfx('bad');$('#ckMsg').textContent=LT(`앗, ${ckJ(shown,'이','가')} 아니라 ${ckJ(ckTxt(ck.q.T),'이에요','예요')}. 시계를 잘 보세요.`,`Oops, it's not ${shown}. It's ${ckTxt(ck.q.T)}. Look closely at the clock.`);ckDraw(ck.q.T);}
    ckPaint();setTimeout(ckNext,good?900:2200);};
  $('#ckCh').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b||!ck.on||ck.busy)return;const c=+b.dataset.t,good=c===ck.q.T;
    b.classList.add(good?'ok':'bad');if(!good)$('#ckCh').querySelector(`[data-t="${ck.q.T}"]`)?.classList.add('ok');ckJudge(good,ckTxt(c));});
  $('#ckOk').onclick=()=>{if(!ck.on||ck.busy||ck.q.type!=='set')return;ckJudge(ck.T===ck.q.T,ckTxt(ck.T));};
  /* 포기: 틀린 것으로 치고 시계를 정답으로 돌려 보여 준 뒤 다음 문제로 */
  $('#ckGive').onclick=()=>{if(!ck.on||ck.busy)return;ck.busy=true;sfx('pop');const T=ck.q.T;ckDraw(T);
    $('#ckCh').querySelector(`[data-t="${T}"]`)?.classList.add('ok');
    $('#ckMsg').textContent=LT(`정답은 ${ckJ(ckTxt(T),'이에요','예요')}. 다음 문제로 가요.`,`The answer is ${ckTxt(T)}. On to the next one!`);ckPaint();setTimeout(ckNext,2200);};
  const ckHour=d=>{if(!ck.on||ck.busy||ck.q.type!=='set')return;ck.T=(ck.T+d+720)%720;ckDraw(ck.T);sfx('flip');};
  $('#ckHm').onclick=()=>ckHour(-60);$('#ckHp').onclick=()=>ckHour(60);
  /* 바늘 끌기: 손가락이 닿은 곳에서 가까운 바늘(긴바늘/짧은바늘)을 잡는다.
     끄는 동안은 칸에 맞추지 않고 손가락을 그대로 따라가고(짧은바늘도 함께 부드럽게), 손을 떼면 난이도 단위(5·15·30분)로 착 맞춘다.
     긴바늘 1도 = 1/6분, 짧은바늘 1도 = 2분. 각도 차이는 ±180도로 감아서 12를 지나도 끊기지 않는다 */
  const ckPos=e=>{const r=ckSvg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*200-100,y=(e.clientY-r.top)/r.height*200-100;
    return {a:(Math.atan2(x,-y)*180/Math.PI+360)%360,d:Math.hypot(x,y)};};
  const ckWrap=d=>((d%360)+540)%360-180;
  let ckTf=0,ckWho='',ckPa=0,ckTick=0;
  ckSvg.addEventListener('pointerdown',e=>{if(!ck.on||ck.busy||ck.q?.type!=='set')return;e.preventDefault();
    const {a,d}=ckPos(e),dm=Math.abs(ckWrap(a-(ck.T%60)*6)),dh=Math.abs(ckWrap(a-ck.T/2));
    ckWho=(d<58&&dh<45)||dh+12<dm?'h':'m';/* 안쪽을 잡았거나 짧은바늘에 더 가까우면 짧은바늘 */
    ck.drag=true;ckTf=ck.T;ckPa=a;ckTick=Math.floor(ck.T/ckStep());
    ckSvg.setPointerCapture(e.pointerId);$('#ck'+(ckWho==='h'?'H':'M')).classList.add('grab');ckMove(e);});
  const ckMove=e=>{if(!ck.drag)return;const {a}=ckPos(e),d=ckWrap(a-ckPa);ckPa=a;
    ckTf=((ckTf+(ckWho==='h'?d*2:d/6))%720+720)%720;ckDraw(ckTf,true);
    const k=Math.floor(ckTf/ckStep());if(k!==ckTick){ckTick=k;sfx('flip');}};
  const ckUp=()=>{if(!ck.drag)return;ck.drag=false;const s=ckStep();ck.T=(Math.round(ckTf/s)*s)%720;ckDraw(ck.T);
    $('#ckH').classList.remove('grab');$('#ckM').classList.remove('grab');};
  ckSvg.addEventListener('pointermove',ckMove);
  for(const k of ['pointerup','pointercancel','lostpointercapture'])ckSvg.addEventListener(k,ckUp);
  const ckEndSay=()=>{const {t,nb}=ck.res;
    $('#ckQ').textContent=ck.ok===10?LT('🎉 10문제 다 맞혔어요!','🎉 All 10 correct!'):LT(`⭐ ${ck.ok}개 맞혔어요`,`⭐ ${ck.ok} correct`);
    $('#ckMsg').textContent=LT((ck.ok>=9?'시계 박사예요! ':ck.ok>=6?'잘했어요! ':'조금만 더 연습해요. ')+`${t}초 걸렸어요.`+(nb?' 새 최고 기록!':''),(ck.ok>=9?'Clock expert! ':ck.ok>=6?'Well done! ':'Keep practicing! ')+`It took ${t}s.`+(nb?' New best!':''));};
  const ckEnd=()=>{ck.on=false;ck.t1=performance.now();ckTime();const t=Math.round((ck.t1-ck.t0)/100)/10,lv=S.clock.lv,b=S.clock.best[lv];
    const nb=!b||ck.ok>b.ok||(ck.ok===b.ok&&t<b.t);if(nb)S.clock.best[lv]={ok:ck.ok,t};save();
    ck.res={t,nb};ckEndSay();$('#ckCh').innerHTML='';$('#ckHr').hidden=true;$('#ckOk').hidden=true;ckSvg.classList.remove('drag');
    if(nb||ck.ok===10)sfx('perfect');if(ck.ok===10)toast(LT('🎉 시계 박사! 10문제 다 맞혔어요','🎉 Clock expert! All 10 correct'));
    $('#ckGo').textContent=LT('다시 시작','Play again');$('#ckGo').disabled=false;$('#ckGive').hidden=true;ck.n=10;ckPaint();};
  $('#ckGo').onclick=()=>{Object.assign(ck,{on:true,n:0,ok:0,t0:performance.now(),t1:0,res:null});$('#ckGo').disabled=true;$('#ckGo').textContent=LT('푸는 중…','Solving…');$('#ckGive').hidden=false;ckNext();};
  ckDraw(10*60+10,true);ckLvPaint();ckPaint();
  const ckLang=()=>{ckSvg.setAttribute('aria-label',LT('바늘 시계','Analog clock'));
    $('#ckLv').querySelectorAll('button').forEach(b=>{b.textContent=ckLvName(b.dataset.lv);});
    $('#ckGo').textContent=ck.on?LT('푸는 중…','Solving…'):ck.res?LT('다시 시작','Play again'):LT('시작','Start');
    if(!ck.on){if(ck.res)ckEndSay();else $('#ckQ').textContent=LT('시작을 누르세요','Press Start');}
    ckPaint();ckTime();};
  LANGCB.push(ckLang);ckLang();

