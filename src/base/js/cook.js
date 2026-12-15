  /* ---------- cooking games (grill, bungeo) ---------- */
  S.cook=S.cook||{};
  let cNow=0;
  const hexRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
  const shadeOf=(st,d)=>{d=Math.max(0,d);let i=1;while(i<st.length-1&&d>st[i][0])i++;
    const [d0,c0]=st[i-1],[d1,c1]=st[i],t=Math.min(1,Math.max(0,(d-d0)/(d1-d0))),A=hexRGB(c0),Z=hexRGB(c1);
    return `rgb(${A.map((v,j)=>Math.round(v+(Z[j]-v)*t)).join(',')})`;};
  /* 익힘 정도 d: 0 날것, 1 딱 좋음, 1.4 넘으면 탐. 한 면 최대 50점 */
  const gradeOf=d=>d<.55?0:d<.85?20:d<=1.15?50:d<=1.4?25:0;
  const smokeSVG=(d,x,y)=>{const a=Math.min(.8,(d-1.15)*2.5);if(a<=0)return '';let h='';
    for(let i=0;i<3;i++){const p=(cNow/900+i/3)%1;h+=`<circle cx="${(x+(i-1)*12+Math.sin(p*6+i)*4).toFixed(1)}" cy="${(y-p*30).toFixed(1)}" r="${(5+p*7).toFixed(1)}" fill="${d>1.4?'#3a3a3a':'#d8d8d8'}" opacity="${(a*(1-p)).toFixed(2)}"/>`;}
    return h;};

  /* 효과음: Web Audio 합성. 파일 없음 */
  let cAC=null,noiseBuf=null,sizzle=null,sizLast=-1;
  const sndOn=()=>S.cookSnd!==false;
  const cAudio=()=>{if(!sndOn())return null;
    if(!cAC){try{cAC=new (window.AudioContext||window.webkitAudioContext)();}catch(_){return null;}}
    if(cAC.state==='suspended')cAC.resume();return cAC;};
  const noiseOf=a=>{if(!noiseBuf){noiseBuf=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}return noiseBuf;};
  const tone=(f,t0,dur,type,vol,f2)=>{const o=cAC.createOscillator(),gn=cAC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+dur);gn.gain.setValueAtTime(vol,t0);gn.gain.exponentialRampToValueAtTime(.001,t0+dur);
    o.connect(gn);gn.connect(cAC.destination);o.start(t0);o.stop(t0+dur+.02);};
  const burst=(t0,dur,freq,vol)=>{const s=cAC.createBufferSource(),f=cAC.createBiquadFilter(),gn=cAC.createGain();s.buffer=noiseOf(cAC);
    f.type='bandpass';f.frequency.value=freq;f.Q.value=1.2;gn.gain.setValueAtTime(vol,t0);gn.gain.exponentialRampToValueAtTime(.001,t0+dur);
    s.connect(f);f.connect(gn);gn.connect(cAC.destination);s.start(t0,Math.random());s.stop(t0+dur+.02);};
  const sfx=k=>{if(!cAudio())return;const t=cAC.currentTime;
    if(k==='place'){tone(220,t,.12,'sine',.2,110);burst(t,.12,2500,.08);}
    else if(k==='flip'){burst(t,.08,1800,.2);tone(520,t,.08,'triangle',.08,260);}
    else if(k==='pour'){burst(t,.35,700,.14);tone(160,t,.3,'sine',.08,90);}
    else if(k==='plop'){tone(180,t,.15,'sine',.22,90);}
    else if(k==='good'){tone(660,t,.15,'triangle',.13);tone(880,t+.09,.2,'triangle',.13);}
    else if(k==='perfect')[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.07,.22,'triangle',.12));
    else if(k==='bad')tone(300,t,.35,'sawtooth',.06,110);
    else if(k==='bonus')[523,659,784,1047].forEach((f,i)=>tone(f,t+i*.09,.3,'square',.05));
    else if(k==='pop')tone(900,t,.07,'sine',.14,1500);
    else if(k==='start'){tone(440,t,.12,'square',.05);tone(880,t+.14,.25,'square',.05);}
    else if(k==='end')[784,659,523,392].forEach((f,i)=>tone(f,t+i*.13,.32,'triangle',.11));};
  /* 지글지글: 반복 노이즈. heat = 불 위 재료 수(타기 직전이면 2배) */
  const sizzleSet=(heat,dt)=>{if(!cAC)return;const v=sndOn()?Math.min(.07,heat*.009):0;
    if(v>0&&!sizzle){const s=cAC.createBufferSource(),f=cAC.createBiquadFilter(),gn=cAC.createGain();s.buffer=noiseOf(cAC);s.loop=true;
      f.type='highpass';f.frequency.value=2800;gn.gain.value=0;s.connect(f);f.connect(gn);gn.connect(cAC.destination);s.start();sizzle=gn;}
    if(sizzle&&Math.abs(v-sizLast)>.002){sizzle.gain.setTargetAtTime(v,cAC.currentTime,.12);sizLast=v;}
    if(v>0&&Math.random()<dt*heat*.9)burst(cAC.currentTime,.03,3500+Math.random()*3000,.04);};
  const sndBtns=()=>{for(const b of document.querySelectorAll('[data-snd]')){b.textContent=sndOn()?LT('소리 켜짐','Sound on'):LT('소리 꺼짐','Sound off');b.setAttribute('aria-pressed',String(sndOn()));}};
  for(const b of document.querySelectorAll('[data-snd]'))b.onclick=()=>{S.cookSnd=!sndOn();save();sndBtns();if(sndOn())cAudio();};
  sndBtns();LANGCB.push(sndBtns);

  /* 요리 게임 점수 표기: 영어는 en-US 숫자 */
  const cFmt=n=>LANG==='en'?Math.floor(n).toLocaleString('en-US'):fmt(n);
  const cookGame=(id,cfg)=>{
    const G={on:false,left:cfg.secs,score:0,count:0,perfect:0,acc:0,slots:[]};
    const el=s=>$('#'+id+s),board=el('B');
    board.innerHTML=Array.from({length:cfg.n},(_,i)=>`<div class="cs"><button class="food" data-i="${i}" aria-label="${i+1}번 자리"></button>${cfg.gauge?'<svg class="gauge" viewBox="0 0 100 25" aria-hidden="true"></svg>':''}${cfg.takeOut?`<button class="take" data-t="${i}" disabled>접시로</button>`:'<span class="hint"></span>'}</div>`).join('');
    const cells=[...board.children];
    /* 메시지는 함수로도 받음(언어 바뀌면 다시 그림) */
    G.msg=t=>{G.lm=t;el('Msg').textContent=typeof t==='function'?t():t;};
    const labels=()=>{for(const b of board.querySelectorAll('[data-i]'))b.setAttribute('aria-label',LT(`${+b.dataset.i+1}번 자리`,`Spot ${+b.dataset.i+1}`));
      for(const b of board.querySelectorAll('[data-t]'))b.textContent=LT('접시로','Serve');
      el('Go').textContent=G.played?LT('다시 하기','Play again'):LT('시작','Start');};
    G.serve=(i,pts,word,perfect)=>{G.score+=pts;G.count++;if(perfect)G.perfect++;G.msg(word);G.slots[i]=cfg.empty();sfx(perfect?'perfect':pts>=50?'good':'bad');
      const s=document.createElement('span');s.className='pop';s.textContent='+'+pts;s.style.left='38%';s.style.top='20%';cells[i].appendChild(s);setTimeout(()=>s.remove(),800);};
    const parts=cells.map(c=>[c.querySelector('.food'),c.querySelector('.take,.hint'),c.querySelector('.gauge')]);
    G.food=i=>parts[i][0];
    G.paint=()=>{parts.forEach(([f,x,gz],i)=>{const s=G.slots[i];f.innerHTML=cfg.draw(s,G);if(gz)gz.innerHTML=cfg.gauge(s,G);
        if(cfg.takeOut)x.disabled=!G.on||!cfg.canTake(s);else x.textContent=G.on?cfg.hint(s):'';
        x.classList.toggle('ready',G.on&&!!cfg.ready?.(s));});
      el('Time').textContent=Math.ceil(G.left)+LT('초','s');el('Score').textContent=cFmt(G.score);cfg.panel?.(G);};
    const showBest=()=>{const b=S.cook[id];el('Best').textContent=b!=null?LT('최고 '+fmt(b)+'점','Best '+cFmt(b)):'';};
    const reset=()=>{G.slots=Array.from({length:cfg.n},()=>cfg.empty());G.score=0;G.count=0;G.perfect=0;cfg.reset?.(G);};
    board.addEventListener('click',e=>{const f=e.target.closest('[data-i]'),t=e.target.closest('[data-t]');if(!f&&!t)return;
      if(!G.on){G.msg(()=>LT('먼저 시작 버튼을 눌러요!','Press Start first!'));return;}
      if(f)cfg.tap(G,+f.dataset.i);else cfg.takeOut(G,+t.dataset.t);G.paint();});
    el('Go').onclick=()=>{reset();G.on=true;G.left=cfg.secs;G.msg(LT(...cfg.hello));el('Go').disabled=true;G.paint();sfx('start');};
    const end=()=>{G.on=false;G.left=0;const old=S.cook[id],rk=cfg.ranks.find(([v])=>G.score>=v),sc=G.score,cn=G.count,pf=G.perfect;
      let nb=false;
      if(old==null||G.score>old){S.cook[id]=G.score;save();if(old!=null)nb=true;}
      const m=()=>LT(`끝! ${fmt(sc)}점, ${cn}개 중 완벽 ${pf}개. 등급: ${rk[1]}.`+(nb?' 최고 기록!':''),`Done! ${cFmt(sc)} points, ${pf} perfect out of ${cn}. Rank: ${rk[2]}.`+(nb?' New best!':''));
      G.played=true;el('Go').disabled=false;el('Go').textContent=LT('다시 하기','Play again');G.paint();G.msg(m);showBest();sfx('end');};
    G.tick=dt=>{if(!G.on)return 0;G.left-=dt;let heat=0;for(const s of G.slots){cfg.cook(s,dt);const d=cfg.heat(s);if(d!=null)heat+=d>1.15?2:1;}
      if(G.left<=0){end();return 0;}if((G.acc+=dt)>=.1){G.acc=0;G.paint();}return heat;};
    reset();G.paint();showBest();labels();G.msg(()=>LT(...cfg.intro));
    LANGCB.push(()=>{labels();G.paint();showBest();if(typeof G.lm==='function')G.msg(G.lm);});
    return G;};

