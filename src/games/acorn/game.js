  /* ---------- acorn ---------- */
  const A=S.acorn;A.own=A.own||{};
  /* 영어 문구: 이름/설명 (ITEMS 순서와 무관하게 id 로 찾음), 소식 (NEWS 와 같은 순서) */
  const AEN={sq:['Squirrel Worker','Big cheek pouches'],tree:['Oak Tree','Acorns fall all by themselves'],belt:['Conveyor Belt','The squirrels love it'],
    owl:['Owl Accountant','Balances the books all night'],rocket:['Acorn Rocket','Off to the oak forest on the Moon'],moonfarm:['Moon Oak Farm','Low gravity, so acorns float down'],
    timem:['Acorn Time Machine',"Brings yesterday's acorns back today"],fleet:['Galactic Squirrel Fleet','Space-suit squirrels visit every star'],
    bhole:['Acorn Black Hole','Sucks in everything, spits out only acorns'],multi:['Parallel Universe Factory','Another you sends acorns from another universe']};
  const NEWS_EN=['A squirrel is watching with interest.','Rumors are spreading among the neighborhood squirrels.','A line of squirrels formed outside the factory.',
    'The squirrels want a lunch break.','The owl showed up with a tax form.','News flash: acorns now cost more than gold!',
    'The squirrel union is bargaining for rocket tickets.','The first acorn was found on the Moon!','First harvest from the Moon farm! The rabbit is jealous.',
    "The time machine came back loaded with yesterday's acorns.",'The Galactic Squirrel Fleet set sail. Destination: every star!',
    'The black hole went BURP and spat out acorns.','Another you from another universe is waving. They have lots of acorns too!'];
  /* 숫자 표기: 한국어는 fmt/fmtR/fullNum 그대로, 영어는 100만 미만 12,345 / 이상 1.23M·B·T·Qa (저장값은 그대로) */
  const aF=n=>{if(LANG!=='en')return fmt(n);n=Math.floor(n);if(n<1e6)return n.toLocaleString('en-US');
    for(const [v,u] of [[1e15,'Qa'],[1e12,'T'],[1e9,'B'],[1e6,'M']])if(n>=v)return (Math.floor(n/v*100)/100).toLocaleString('en-US',{maximumFractionDigits:2})+u;};
  const aFR=n=>LANG!=='en'?fmtR(n):n<1e4?(Math.round(n*10)/10).toLocaleString('en-US'):aF(n);
  const aFull=n=>LANG!=='en'?fullNum(n):n>=1e6?` (${Math.floor(n).toLocaleString('en-US')})`:'';
  const cost=it=>Math.ceil(it.base*1.12**(A.own[it.id]||0));
  /* 환생: 1번마다 생산·클릭 +100% (×2, ×3, ×4…). 필요 누적 = 3,000 × (환생 횟수+1) */
  A.rebirths=A.rebirths||0;delete A.gold;
  const mult=()=>1+A.rebirths;
  const needTotal=()=>3000*(A.rebirths+1);
  const canReborn=()=>A.total>=needTotal();
  const baseRate=()=>ITEMS.reduce((s,it)=>s+(A.own[it.id]||0)*it.rate,0);
  const rate=()=>baseRate()*mult();
  const clickPow=()=>Math.round((1+Math.floor(baseRate()/20))*mult()*10)/10;
  $('#shop').innerHTML=ITEMS.map(it=>`<button class="item" id="buy-${it.id}"><svg aria-hidden="true"><use href="#${it.id==='sq'?'squirrel':it.id}"/></svg><span><b class="nm"></b><small class="ds"></small><br><small class="price"></small></span><span class="cnt">0</span></button>`).join('');
  const aShop=()=>{for(const it of ITEMS){const b=$('#buy-'+it.id),e=AEN[it.id]||[it.name,it.d];
    b.querySelector('.nm').textContent=LT(it.name,e[0]);b.querySelector('.ds').textContent=LT(`${it.d} · 초당 +${fmtR(it.rate)}`,`${e[1]} · +${aFR(it.rate)}/s`);}};
  const aAria=()=>{$('#tap').setAttribute('aria-label',LT('도토리 줍기','Pick up an acorn'));$('#floor').setAttribute('aria-label',LT('공장 현황','Factory floor'));};
  aShop();aAria();
  for(const it of ITEMS)$('#buy-'+it.id).onclick=()=>{const c=cost(it);if(A.n<c)return;A.n-=c;A.own[it.id]=(A.own[it.id]||0)+1;drawFloor();paint();save();};
  const drawFloor=()=>{let h='';for(const it of ITEMS){const k=Math.min(A.own[it.id]||0,24);for(let i=0;i<k;i++)h+=`<svg aria-hidden="true"><use href="#${it.id==='sq'?'squirrel':it.id}"/></svg>`;}
    $('#floor').innerHTML=h||`<span style="color:var(--mute);font-size:14px">${LT('아직 공장이 텅 비어 있어요.','The factory is still empty.')}</span>`;};
  const paint=()=>{$('#aN').textContent=LT(fmt(A.n)+'개',aF(A.n));$('#aNfull').textContent=LANG==='en'?(A.n>=1e6?Math.floor(A.n).toLocaleString('en-US')+' acorns':''):A.n>=1e4?Math.floor(A.n).toLocaleString('ko-KR')+'개':'';$('#aRate').textContent=LT('초당 '+fmtR(rate())+' · 한 번에 '+fmtR(clickPow()),aFR(rate())+'/s · '+aFR(clickPow())+' per tap');
    for(const it of ITEMS){const b=$('#buy-'+it.id),c=cost(it);b.disabled=A.n<c;b.classList.toggle('can',A.n>=c);
      b.style.setProperty('--p',Math.min(100,A.n/c*100).toFixed(1)+'%');
      b.querySelector('.price').textContent=LT('도토리 '+fmt(c)+'개'+fullNum(c),aF(c)+' acorns'+aFull(c));b.querySelector('.cnt').textContent=A.own[it.id]||0;}
    if(!rebornMsg){let k=0;NEWS.forEach(([t],i)=>{if(A.total>=t)k=i;});$('#news').textContent=LT(NEWS[k][1],NEWS_EN[k]||NEWS[k][1]);}
    $('#aTotal').textContent=LT('이번 판 누적 '+fmt(A.total)+'개'+fullNum(A.total),'This run: '+aF(A.total)+' acorns'+aFull(A.total));
    const ok=canReborn();
    $('#aGold').innerHTML=LANG==='en'
      ?`Rebirths <b>${A.rebirths}</b> · Making & tapping <b>×${mult()}</b><br><span style="color:var(--mute);font-size:14px">${ok?`Rebirth now to become ×${mult()+1}`:`You can rebirth at ${aF(needTotal())} acorns this run (now ${aF(A.total)})`}</span>`
      :`환생 <b>${A.rebirths}번</b> · 생산·클릭 <b>×${mult()}</b><br><span style="color:var(--mute);font-size:14px">${ok?`지금 환생하면 ×${mult()+1}이 돼요`:`이번 판 누적 ${fmt(needTotal())}개부터 환생할 수 있어요 (지금 ${fmt(A.total)}개)`}</span>`;
    const rb=$('#aReset');rb.disabled=!ok;if(!rb.dataset.c)rb.textContent=ok?LT(`환생 (×${mult()+1})`,`Rebirth (×${mult()+1})`):LT('환생','Rebirth');};
  let rebornMsg=0;
  $('#tap').addEventListener('click',e=>{const p=clickPow();A.n+=p;A.total+=p;paint();
    const r=$('#tap').getBoundingClientRect(),z=pcFit.z,s=document.createElement('span');s.className='pop';s.textContent='+'+aFR(p);
    s.style.left=(((e.clientX||r.left+r.width/2)-r.left)/z-12)+'px';s.style.top=(((e.clientY||r.top+r.height/2)-r.top)/z-20)+'px';
    $('#tap').appendChild(s);setTimeout(()=>s.remove(),800);
    rainBurst(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2,p);});

  /* 도토리 비: 패널 뒤 캔버스. 초당 떨어지는 수 = 생산량의 로그에 비례(최대 25), 동시에 최대 150개 */
  const rainCv=$('#aRain'),rc=rainCv.getContext('2d'),rainP=$('#aPanel'),drops=[];
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const acornImg=new Image();
  acornImg.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M24 46 Q50 102 76 46 Z" fill="#c9792e" stroke="#1b1a17" stroke-width="5"/><path d="M18 46 Q20 22 50 20 Q80 22 82 46 Z" fill="#7a4a22" stroke="#1b1a17" stroke-width="5"/><path d="M50 20 Q52 8 60 6" fill="none" stroke="#1b1a17" stroke-width="6" stroke-linecap="round"/></svg>');
  let rW=0,rH=0,rAcc=0,rLast=0;
  const rFit=()=>{const b=rainP.getBoundingClientRect(),d=window.devicePixelRatio||1;rW=b.width;rH=b.height;
    rainCv.width=Math.round(rW*d);rainCv.height=Math.round(rH*d);rc.setTransform(d,0,0,d,0,0);};
  new ResizeObserver(rFit).observe(rainP);
  const drop=(x,y,vx,vy)=>{if(drops.length>=150)drops.shift();
    drops.push({x,y,vx,vy,rot:Math.random()*6.3,vr:(Math.random()-.5)*6,s:14+Math.random()*10});};
  function rainBurst(cx,cy,p){if(calm)return;const b=rainP.getBoundingClientRect(),n=Math.min(8,2+Math.floor(Math.log10(p+1)));
    for(let i=0;i<n;i++)drop(cx-b.left,cy-b.top,(Math.random()-.5)*300,-250-Math.random()*200);}
  const rainLoop=t=>{const dt=Math.min(.05,(t-(rLast||t))/1000);rLast=t;
    if(!calm&&!$('#v-acorn').hidden&&rW){
      const rt=rate();if(rt>0){const x=Math.log10(rt+1);rAcc+=dt*Math.min(25,1+1.5*x+.1*x*x);
        while(rAcc>=1){rAcc--;drop(Math.random()*rW,-20,(Math.random()-.5)*30,40+Math.random()*80);}}
      rc.clearRect(0,0,rW,rH);rc.globalAlpha=.75;
      for(const a of drops){a.vy+=500*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.rot+=a.vr*dt;
        rc.save();rc.translate(a.x,a.y);rc.rotate(a.rot);rc.drawImage(acornImg,-a.s/2,-a.s/2,a.s,a.s);rc.restore();}
      rc.globalAlpha=1;
      for(let i=drops.length-1;i>=0;i--)if(drops[i].y>rH+30)drops.splice(i,1);}
    requestAnimationFrame(rainLoop);};
  requestAnimationFrame(rainLoop);
  let lastA=performance.now(),saveT=0;
  setInterval(()=>{const now=performance.now(),dt=(now-lastA)/1000;lastA=now;const g=rate()*dt;A.n+=g;A.total+=g;
    if(!$('#v-acorn').hidden)paint();if((saveT+=dt)>3){saveT=0;save();}},100);
  $('#aReset').onclick=function(){if(!canReborn())return;
    if(this.dataset.c){const f=fresh().acorn;A.n=f.n;A.total=f.total;A.own={...f.own};A.rebirths++;delete this.dataset.c;
      rebornMsg=1;$('#news').textContent=LT(`공장을 허물고 다시 태어났어요! 이제 모든 게 ×${mult()}.`,`The factory was torn down and reborn! Everything is ×${mult()} now.`);setTimeout(()=>{rebornMsg=0;},6000);
      drawFloor();paint();save();}
    else{this.dataset.c=1;this.textContent=LT('정말 환생?','Really rebirth?');setTimeout(()=>{delete this.dataset.c;paint();},3000);}};
  drawFloor();paint();
  LANGCB.push(()=>{aShop();aAria();drawFloor();paint();});

