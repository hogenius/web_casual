  /* ===== 구구단 엘리베이터 =====
     손님이 a×b층을 외치면 답을 입력. 맞히면 그 층으로 이동, 틀리거나 시간 초과면 하트 -1.
     제한 시간은 손님이 늘수록 10초 → 4초까지 줄어든다. 틀린 문제는 S.gugu.miss에 쌓아 자주 틀린 문제로 보여 준다. */
  S.gugu=S.gugu||{best:0,miss:{},dans:[2,3,4,5,6,7,8,9]};
  const GGP=['🧑','👩','👦','👧','👴','👵','🧑‍🚒','👮','🧑‍🍳','🧑‍🚀','🐶','🐰','🐼','🦊','🐸','🐧'];
  const GGASK=[q=>`${q}층 가 주세요!`,q=>`${q}층이요! 급해요!`,q=>`음… ${q}층이요.`,q=>`${q}층에 친구가 기다려요.`,q=>`${q}층! 엘리베이터 출발~`];
  const GGTHX=['고마워요!','딱 맞았어요!','역시 엘리베이터 박사!','빠르다!','띵동~ 도착!','덕분에 안 늦었어요!'];
  const GGASK_EN=[q=>`Floor ${q}, please!`,q=>`Floor ${q}! I'm in a hurry!`,q=>`Umm… floor ${q}.`,q=>`My friend is waiting on floor ${q}.`,q=>`Floor ${q}! Let's go~`];
  const GGTHX_EN=['Thank you!','Spot on!','You are an elevator expert!','So fast!',"Ding dong~ we're here!","I'm not late, thanks to you!"];
  const gg={on:false,busy:false,a:0,b:0,inp:'',life:3,n:0,t0:0,lim:10000,fl:1,last:'',vip:false,tm:0};
  const ggPick=a=>a[Math.floor(Math.random()*a.length)];
  const GGBTN={start:['시작!','Start!'],again:['다시 시작','Play again'],busy:['영업 중…','Riding…']};let ggBtnK='start';
  const ggBtn=k=>{ggBtnK=k;$('#ggStart').textContent=LT(...GGBTN[k]);};
  const ggPaint=()=>{$('#ggLife').textContent='❤️'.repeat(gg.life)+'🤍'.repeat(3-gg.life);$('#ggLife').setAttribute('aria-label',LT('남은 하트','Hearts left'));$('#ggScore').textContent=LT(`손님 ${gg.n}명`,`${gg.n} rider${gg.n===1?'':'s'}`);
    $('#ggAns').textContent=gg.inp||' ';$('#ggBest').textContent=S.gugu.best?LT(`최고 기록 손님 ${S.gugu.best}명`,`Best: ${S.gugu.best} rider${S.gugu.best===1?'':'s'}`):'';};
  const ggDansPaint=()=>{$('#ggDans').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',S.gugu.dans.includes(+b.dataset.d)));};
  for(let d=2;d<=9;d++){const b=document.createElement('button');b.type='button';b.dataset.d=d;b.textContent=LT(d+'단','×'+d);
    b.onclick=()=>{if(gg.on)return;const i=S.gugu.dans.indexOf(d);if(i>=0){if(S.gugu.dans.length>1)S.gugu.dans.splice(i,1);}else S.gugu.dans.push(d);ggDansPaint();save();};
    $('#ggDans').appendChild(b);}
  for(const k of ['1','2','3','4','5','6','7','8','9','←','0','확인']){const b=document.createElement('button');b.type='button';b.textContent=k==='확인'?LT('확인','OK'):k;
    if(k==='확인')b.className='ok';if(k==='←')b.setAttribute('aria-label',LT('지우기','Delete'));b.onclick=()=>ggKey(k);$('#ggPad').appendChild(b);}
  const ggSay=t=>{$('#ggSay').textContent=t;};
  const ggMissPaint=()=>{const top=Object.entries(S.gugu.miss).sort((x,y)=>y[1]-x[1]).slice(0,5);
    $('#ggMiss').textContent=top.length?LT('자주 틀린 문제: ','Often missed: ')+top.map(([k,c])=>{const [a,b]=k.split('x');return `${a}×${b}=${a*b} (${LT(c+'번',c===1?'once':c+' times')})`;}).join(', '):'';};
  const ggNext=()=>{if(!gg.on)return;let a,b,k;
    do{a=ggPick(S.gugu.dans);b=2+Math.floor(Math.random()*8);k=a+'x'+b;}while(k===gg.last);
    gg.a=a;gg.b=b;gg.last=k;gg.inp='';gg.busy=false;gg.vip=(gg.n+1)%10===0;
    $('#ggIn').textContent=gg.vip?'🐱':ggPick(GGP);$('#ggCar').classList.add('open');
    $('#ggQ').textContent=`${a} × ${b}`;ggSay(gg.vip?LT(`👑 솔캣 VIP 손님! ${a}×${b}층으로 모셔 주세요.`,`👑 Solcat VIP rider! Please take me to floor ${a}×${b}.`):ggPick(LT(GGASK,GGASK_EN))(`${a}×${b}`));
    gg.lim=Math.max(4000,10000-gg.n*250);gg.t0=performance.now();ggPaint();};
  const ggLoop=()=>{if(!gg.on)return;
    if(location.hash!=='#gugu'){gg.on=false;$('#ggStart').disabled=false;ggBtn('start');return;}/* 다른 화면으로 나가면 영업 중단 */
    if(!gg.busy){const left=1-(performance.now()-gg.t0)/gg.lim;const bar=$('#ggBar');bar.style.width=Math.max(0,left)*100+'%';bar.classList.toggle('low',left<.3);
      if(left<=0)ggFail('late');}
    requestAnimationFrame(ggLoop);};
  const ggMiss=()=>{const k=gg.a+'x'+gg.b;S.gugu.miss[k]=(S.gugu.miss[k]||0)+1;};
  const ggFail=why=>{gg.busy=true;gg.life--;ggMiss();sfx('bad');const c=gg.a*gg.b;
    if(why==='late'){$('#ggCar').classList.remove('open');$('#ggIn').textContent='';ggSay(LT(`😠 너무 늦어요! 계단으로 갈래요. (${gg.a}×${gg.b}=${c})`,`😠 Too slow! I'll take the stairs. (${gg.a}×${gg.b}=${c})`));}
    else{const q=$('#ggQBox');q.classList.remove('shake');void q.offsetWidth;q.classList.add('shake');ggSay(LT(`😵 ${gg.inp}층이 아니에요! ${gg.a}×${gg.b}=${c}이에요.`,`😵 Not floor ${gg.inp}! ${gg.a}×${gg.b}=${c}.`));}
    ggPaint();save();clearTimeout(gg.tm);gg.tm=setTimeout(()=>{gg.life<=0?ggEnd():ggNext();},1800);};
  const ggGo=()=>{gg.busy=true;const to=gg.a*gg.b,from=gg.fl;sfx('good');$('#ggCar').classList.remove('open');
    const sh=$('#ggShaft');sh.classList.remove('up','dn');
    gg.tm=setTimeout(()=>{if(to===from){ggArrive();return;}sh.classList.add(to>from?'up':'dn');
      const steps=Math.abs(to-from),dt=Math.max(12,Math.min(80,900/steps));let i=0;
      const iv=setInterval(()=>{i++;gg.fl=from+Math.sign(to-from)*i;$('#ggFl').textContent=gg.fl;if(i%4===1)sfx('flip');
        if(i>=steps){clearInterval(iv);sh.classList.remove('up','dn');ggArrive();}},dt);},450);};
  const ggArrive=()=>{gg.n+=gg.vip?3:1;$('#ggCar').classList.add('open');
    ggSay(gg.vip?LT('🐱 냐옹! VIP 손님은 3명으로 쳐 줘요!','🐱 Meow! A VIP rider counts as 3!'):LT(`${gg.fl}층 도착! ${ggPick(GGTHX)}`,`Floor ${gg.fl}! ${ggPick(GGTHX_EN)}`));if(gg.vip||gg.n%10===0)sfx('perfect');
    ggPaint();gg.tm=setTimeout(()=>{$('#ggIn').textContent='';gg.tm=setTimeout(ggNext,350);},700);};
  const ggEndSay=()=>ggSay(LT(`🛗 영업 끝! 손님 ${gg.n}명을 태웠어요.${gg.nb?' 새 최고 기록!':''}`,`🛗 Closing time! You carried ${gg.n} rider${gg.n===1?'':'s'}.${gg.nb?' New best!':''}`));
  const ggEnd=()=>{gg.on=false;gg.done=true;$('#ggCar').classList.remove('open');$('#ggIn').textContent='';$('#ggQ').textContent='? × ?';gg.inp='';
    const best=gg.n>S.gugu.best;if(best)S.gugu.best=gg.n;save();
    gg.nb=!!(best&&gg.n);ggEndSay();if(best&&gg.n)sfx('perfect');
    $('#ggStart').disabled=false;ggBtn('again');ggPaint();ggMissPaint();};
  const ggKey=k=>{if(!gg.on||gg.busy)return;
    if(k==='←')gg.inp=gg.inp.slice(0,-1);
    else if(k==='확인'){if(!gg.inp)return;+gg.inp===gg.a*gg.b?ggGo():ggFail('wrong');return;}
    else if(gg.inp.length<2)gg.inp=(gg.inp+k).replace(/^0+(?=\d)/,'');
    ggPaint();};
  $('#ggStart').onclick=()=>{if(gg.on)return;clearTimeout(gg.tm);Object.assign(gg,{on:true,busy:false,life:3,n:0,last:'',done:false});
    $('#ggStart').disabled=true;ggBtn('busy');$('#ggMiss').textContent='';ggNext();requestAnimationFrame(ggLoop);
    if(matchMedia('(max-width:720px)').matches)$('#ggPad').parentElement.scrollIntoView({block:'end'});/* 모바일: 엘리베이터~숫자 패드가 한 화면에 */};
  document.addEventListener('keydown',e=>{if($('#v-gugu').hidden||!gg.on)return;
    if(/^[0-9]$/.test(e.key))ggKey(e.key);else if(e.key==='Backspace')ggKey('←');else if(e.key==='Enter')ggKey('확인');else return;e.preventDefault();});
  ggDansPaint();ggPaint();ggMissPaint();
  const ggLang=()=>{$('#ggDans').querySelectorAll('button').forEach(b=>{b.textContent=LT(b.dataset.d+'단','×'+b.dataset.d);});
    const pad=$('#ggPad');pad.querySelector('.ok').textContent=LT('확인','OK');[...pad.children].find(b=>b.textContent==='←')?.setAttribute('aria-label',LT('지우기','Delete'));
    ggBtn(ggBtnK);ggPaint();
    if(!gg.on){ggMissPaint();if(gg.done)ggEndSay();else ggSay(LT('시작을 누르면 첫 손님이 타요.','Press Start and the first rider hops in.'));}};
  LANGCB.push(ggLang);ggLang();

