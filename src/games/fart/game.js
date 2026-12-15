  /* ---------- 방구 정거장 ---------- */
  /* 영어 [이름, 설명] (id 로 찾음) */
  const FRE={puu:['Toot','Toot! A classic, no-frills fart.'],ppong:['Pffft','Pffft~ Like a balloon losing its air.'],bbung:['Drum Fart','BOOM! The floor shook a little.'],
    squeak:['Mouse Fart','Squeak~ A mouse ran away in surprise.'],silent:['Silent Fart','No sound at all… and that makes it even scarier.'],tuba:['Trumpet Fart','Toot-toot-toooo~ Sounds like a parade is starting.'],
    duck:['Duck Fart','Quack! A duck walking by quacked back.'],flower:['Flower Fart','That’s weird. It smells like flowers.'],rocket:['Rocket Fart','Fart power lifted you 3 cm off the ground!'],
    gold:['Golden Fart','A sparkly golden fart! It will become a legend.'],long:['Long, Long Fart','You held it down so long… it’s still coming out.'],
    storm:['Fart Storm','You tapped so fast that a fart storm blew in!'],hundred:['100th Fart','100 farts! A celebration fart.']};
  const FR=[['puu','💨','뿡','뿡! 아주 기본에 충실한 방구.',30,{f0:120,f1:80,dur:.35,wob:24}],
    ['ppong','🎈','뽀옹','뽀옹~ 풍선 바람 빠지는 소리.',20,{f0:150,f1:240,dur:.3,wob:18}],
    ['bbung','🥁','북 방구','부웅! 바닥이 살짝 울렸어요.',15,{f0:70,f1:55,dur:.5,wob:14,lp:450,vol:.5}],
    ['squeak','🐭','쥐 방구','삐익~ 쥐가 깜짝 놀라 도망갔어요.',10,{f0:700,f1:950,dur:.25,wob:30,type:'square',lp:3000,vol:.1}],
    ['silent','🤫','소리 없는 방구','소리가 없어요… 그래서 더 무서워요.',8,{f0:90,f1:80,dur:.6,wob:10,lp:200,vol:.05}],
    ['tuba','🎺','나팔 방구','뿌우우~ 행진곡이 시작될 것 같아요.',6,{f0:98,f1:98,dur:.9,wob:6,lp:1200,vol:.3}],
    ['duck','🦆','오리 방구','꽥! 지나가던 오리가 대답했어요.',5,{f0:520,f1:380,dur:.25,wob:8,type:'square',lp:2200,vol:.12}],
    ['flower','🌸','꽃향기 방구','이상해요. 꽃향기가 나요.',3,{f0:330,f1:520,dur:.5,wob:5,type:'triangle',lp:4000,vol:.25}],
    ['rocket','🚀','로켓 방구','방구 힘으로 3cm 떠올랐어요!',2,{f0:70,f1:320,dur:.8,wob:40,vol:.35}],
    ['gold','🏆','황금 방구','반짝반짝 황금 방구! 전설로 남아요.',1,{f0:110,f1:60,dur:1.1,wob:20}],
    ['long','🌬️','길고 긴 방구','꾹 누르고 있었더니… 아직도 나와요.',0],
    ['storm','🌪️','방구 폭풍','빠르게 연타했더니 방구 폭풍이 불었어요!',0],
    ['hundred','🎉','100번째 방구','방구 100번 달성! 기념 방구.',0]].map(([id,e,n,t,w,p])=>({id,e,n,t,w,p,ne:FRE[id][0],te:FRE[id][1]}));
  S.fart=S.fart||{n:0,found:[]};
  let fLast=null,fNewOn=false;/* 마지막으로 나온 방구, 새로 찾았는지 (언어가 바뀌면 다시 그린다) */
  const fVoice=p=>{const ac=cAudio();if(!ac)return ()=>{};const t=ac.currentTime;
    const o=ac.createOscillator(),lfo=ac.createOscillator(),lg=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type=p.type||'sawtooth';o.frequency.setValueAtTime(p.f0,t);o.frequency.linearRampToValueAtTime(p.f1,t+p.dur);
    lfo.frequency.value=p.wob;lg.gain.value=p.f0*.3;lfo.connect(lg);lg.connect(o.frequency);
    f.type='lowpass';f.frequency.value=p.lp||700;f.Q.value=4;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p.vol||.3,t+.02);
    o.connect(f);f.connect(g);g.connect(ac.destination);o.start(t);lfo.start(t);
    let done=false;const stop=()=>{if(done)return;done=true;const end=Math.max(ac.currentTime,t+p.dur);g.gain.setTargetAtTime(0,end,.05);o.stop(end+.4);lfo.stop(end+.4);};
    setTimeout(stop,3000);return stop;};
  const fPaint=()=>{$('#fCnt').textContent=LT(`방구 ${S.fart.n.toLocaleString('ko-KR')}번`,`Farts: ${S.fart.n.toLocaleString('en-US')}`);$('#fFound').textContent=`${S.fart.found.length} / ${FR.length}`;
    $('#fDex').innerHTML=FR.map(r=>S.fart.found.includes(r.id)?`<div><span aria-hidden="true">${r.e}</span>${LT(r.n,r.ne)}</div>`:'<div class="no"><span aria-hidden="true">❓</span>???</div>').join('');
    $('#fSay').textContent=fLast?fLast.e+' '+LT(fLast.t,fLast.te):LT('눌러 보세요.','Press it!');
    $('#fNew').textContent=fNewOn?LT(`새 방구 발견! (${S.fart.found.length} / ${FR.length})`,`New fart found! (${S.fart.found.length} / ${FR.length})`):'';
    $('#fBtn').setAttribute('aria-label',LT('방구 버튼','Fart button'));};
  const fPuff=()=>{const b=$('#fBox'),s=document.createElement('span');s.className='fPuff';s.textContent='💨';s.setAttribute('aria-hidden','true');
    s.style.left=(35+Math.random()*30)+'%';s.style.top='45%';s.style.setProperty('--dx',(Math.random()*120-60)+'px');b.appendChild(s);setTimeout(()=>s.remove(),1000);};
  let fDown=0,fStop=null,fPick=null;const fTaps=[];
  const fRand=()=>{const pool=FR.filter(r=>r.w);let x=Math.random()*pool.reduce((a,r)=>a+r.w,0);for(const r of pool){x-=r.w;if(x<0)return r;}return pool[0];};
  const fPress=()=>{if(fDown)return;fDown=performance.now();fPick=fRand();fStop=fVoice(fPick.p);$('#fBtn').classList.add('on');fPuff();};
  const fRelease=()=>{if(!fDown)return;const now=performance.now(),held=now-fDown;fDown=0;fStop&&fStop();$('#fBtn').classList.remove('on');
    S.fart.n++;fTaps.push(now);while(fTaps.length&&now-fTaps[0]>2000)fTaps.shift();
    let r=fPick;const by=id=>FR.find(x=>x.id===id);
    if(S.fart.n%100===0)r=by('hundred');else if(held>=1200)r=by('long');else if(fTaps.length>=6){r=by('storm');fTaps.length=0;for(let i=0;i<5;i++)setTimeout(fPuff,i*90);}
    const isNew=!S.fart.found.includes(r.id);if(isNew)S.fart.found.push(r.id);
    if(r.id==='gold'||r.id==='hundred')sfx('perfect');else if(isNew)setTimeout(()=>sfx('bonus'),250);
    fLast=r;fNewOn=isNew;fPaint();save();};
  const fBtn=$('#fBtn');
  fBtn.addEventListener('pointerdown',e=>{e.preventDefault();fPress();});
  for(const k of ['pointerup','pointerleave','pointercancel'])fBtn.addEventListener(k,fRelease);
  fBtn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();fPress();}});
  fBtn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();fRelease();}});
  fBtn.addEventListener('contextmenu',e=>e.preventDefault());
  fPaint();LANGCB.push(fPaint);

