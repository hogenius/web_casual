  /* ---------- ramen ---------- */
  const R={round:0,scores:[],target:550,ml:0,rate:180,lag:.35,pouring:false,stopAt:0,done:false,last:0};
  const RATES=[[110,'약해요'],[180,'보통이에요'],[260,'강해요'],[340,'콸콸!'],[150,'변덕스러워요']];
  const RATES_EN=['weak','normal','strong','gushing!','moody'];
  const pot=$('#pot');
  /* 안내 문구: 상태(R)로 다시 만든다 (언어 전환 시에도 호출) */
  const rPaint=()=>{const i=R.round%5;
    if(!R.done){$('#rMsg').textContent=LT('수도꼭지 세기: '+RATES[i][1],'Faucet power: '+RATES_EN[i]);return;}
    const ml=Math.round(R.ml),diff=Math.abs(ml-R.target),pts=R.scores[R.round];
    const say=diff<=5?LT('장인의 손목!','Master chef wrist!'):diff<=20?LT('꽤 괜찮은 라면이 되겠어요.','That will be pretty good ramen.'):R.ml>R.target?LT('한강 라면이 됐어요.','Too much water. Ramen soup lake!'):LT('짜요. 아주 짜요.','Salty. Super salty.');
    let m=LT(`${ml}ml, ${diff}ml 차이로 ${pts}점. ${say}`,`${ml}ml, off by ${diff}ml: ${pts} pts. ${say}`);
    if(R.round>=4){const sum=R.scores.reduce((a,b)=>a+b,0);
      const g=sum>=470?LT('라면 명인','Ramen Master'):sum>=420?LT('분식집 사장님','Snack Shop Boss'):sum>=330?LT('자취 3년 차','Home Cook, Year 3'):LT('물 조절 수습생','Water Trainee');
      m+=LT(` 합계 ${sum}점, 등급: ${g}.`,` Total ${sum} pts. Rank: ${g}.`);}
    $('#rMsg').textContent=m;};
  const newRound=()=>{R.target=Math.round((420+Math.random()*260)/10)*10;R.ml=0;R.done=false;R.pouring=false;R.stopAt=0;
    const [r,t]=RATES[R.round%5];R.rate=r;R.lag=.25+Math.random()*.25;R.wobble=t==='변덕스러워요';
    $('#rTarget').textContent=R.target+'ml';$('#rNow').textContent='0ml';rPaint();
    $('#rNext').disabled=true;$('#pour').disabled=false;drawRounds();drawPot();};
  const drawRounds=()=>{$('#rRounds').innerHTML=[0,1,2,3,4].map(i=>`<div>${LT(`${i+1}판`,`Pot ${i+1}`)}<b>${R.scores[i]??(i===R.round?'…':'-')}</b></div>`).join('');
    $('#rBest').textContent=S.best!=null?LT('최고 '+S.best+'점','Best: '+S.best+' pts'):'';};
  const drawPot=()=>{const W=pot.clientWidth,H=pot.clientHeight;if(!W)return;
    const pw=Math.min(W*.7,360),px=(W-pw)/2,top=H*.32,bot=H-28,ph=bot-top,max=800;
    const y=v=>bot-ph*v/max;const flow=R.pouring||performance.now()<R.stopAt;
    const wy=y(R.ml),ty=y(R.target);
    pot.innerHTML=`<circle cx="${W*.85}" cy="${H*.15}" r="${H*.28}" fill="#ffd2a8"/>
    <rect x="${W/2-60}" y="0" width="120" height="26" fill="#9aa3b5" stroke="#1b1a17" stroke-width="4"/><rect x="${W/2-14}" y="24" width="28" height="30" fill="#9aa3b5" stroke="#1b1a17" stroke-width="4"/>
    ${flow?`<rect x="${W/2-7}" y="54" width="14" height="${Math.max(0,wy-54)}" fill="#7cc4ff"/>`:''}
    <rect x="${px-34}" y="${top+16}" width="40" height="14" rx="7" fill="#1b1a17"/><rect x="${px+pw-6}" y="${top+16}" width="40" height="14" rx="7" fill="#1b1a17"/>
    <path d="M${px} ${top} h${pw} v${ph-24} q0 24 -24 24 h${-(pw-48)} q-24 0 -24 -24z" fill="#d4d8de" stroke="#1b1a17" stroke-width="5"/>
    <rect x="${px+5}" y="${wy}" width="${pw-10}" height="${Math.max(0,bot-wy-4)}" fill="#7cc4ff" opacity=".9"/>
    <path d="M${px+5} ${ty}h${pw-10}" stroke="#e0a800" stroke-width="5" stroke-dasharray="14 8"/>
    <text x="${px+pw+12}" y="${ty+6}" font-family="Jua" font-size="16" fill="#1b1a17" style="paint-order:stroke;stroke:#ffe8d2;stroke-width:4px">${W>440?R.target+'ml':''}</text>
    <path d="M${px-4} ${top}h${pw+8}" stroke="#1b1a17" stroke-width="9" stroke-linecap="round"/>`;};
  const roPot=new ResizeObserver(drawPot);roPot.observe(pot);
  const finish=()=>{R.done=true;const diff=Math.abs(Math.round(R.ml)-R.target),pts=Math.max(0,100-diff);R.scores[R.round]=pts;
    $('#pour').disabled=true;
    if(R.round<4){$('#rNext').disabled=false;}else{const sum=R.scores.reduce((a,b)=>a+b,0);
      if(S.best==null||sum>S.best){S.best=sum;save();}}
    rPaint();drawRounds();};
  const tick=t=>{const dt=Math.min(.05,(t-(R.last||t))/1000);R.last=t;
    if(!R.done&&(R.pouring||t<R.stopAt)){let r=R.rate;if(R.wobble)r*=1+.6*Math.sin(t/180);R.ml+=r*dt;
      $('#rNow').textContent=Math.round(R.ml)+'ml';drawPot();
      if(R.ml>=800){R.pouring=false;R.stopAt=0;finish();}}
    else if(!R.done&&R.stopAt&&t>=R.stopAt){R.stopAt=0;drawPot();finish();}
    requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
  const press=()=>{if(R.done||R.stopAt)return;R.pouring=true;};
  const release=()=>{if(!R.pouring)return;R.pouring=false;R.stopAt=performance.now()+R.lag*1000;};
  const pb=$('#pour');
  pb.addEventListener('pointerdown',e=>{e.preventDefault();press();});
  for(const ev of ['pointerup','pointerleave','pointercancel'])pb.addEventListener(ev,release);
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&!$('#v-ramen').hidden&&!e.repeat){e.preventDefault();press();}});
  window.addEventListener('keyup',e=>{if(e.code==='Space'&&!$('#v-ramen').hidden){e.preventDefault();release();}});
  $('#rNext').onclick=()=>{R.round++;newRound();};
  $('#rReset').onclick=()=>{R.round=0;R.scores=[];newRound();};
  newRound();
  const rAria=()=>pot.setAttribute('aria-label',LT('냄비','Pot'));rAria();
  LANGCB.push(()=>{rAria();rPaint();drawRounds();});

