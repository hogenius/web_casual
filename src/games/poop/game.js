  /* ===== 솔캣 똥 피하기 =====
     캔버스 논리 크기 800×PH(화면 비율 따라). 위쪽에서 비둘기가 좌우로 날며 똥을 떨어뜨리고, 솔캣은 바닥에서 좌우로만 달린다.
     조작: 판을 누르거나 끌면 그 자리로 달려감(마우스는 올려만 놓아도 따라감), 키보드 ← → / A D.
     똥이 바닥에 떨어지면 +1점. 맞으면 하트 -1 + 잠깐 무적(깜빡), 하트 0이면 끝.
     🐟 생선 +5점, ☂️ 우산 6초 동안 똥을 튕겨 냄(받는 즉시 6초로 채움, 겹치지 않음).
     10초마다 1단계, 13단계(2분)에서 멈춘다. 실제 세기는 단계+PDOFF(6): 처음 만든 버전의 7단계 수준에서 시작(사용자 요청, 두 번 올림).
     세기 D: 비둘기 2+D/3마리(최대 6), 똥 간격(비둘기마다) 1.8-0.08D초(최소 0.5), 떨어지는 속도 증가, D≥6(=1단계)부터 바람에 비스듬히 오는 똥 */
  S.poop=S.poop||{best:0};
  const pdCv=$('#pdCv'),pdX=pdCv.getContext('2d'),PW=800;let PH=600;
  const pd={on:false,over:false,score:0,hearts:3,t:0,lv:0,cat:400,tx:null,keys:{},birds:[],obj:[],splats:[],pops:[],inv:0,shield:0,flash:0,face:1,fish:0,next:0,down:false};
  /* 단계가 오를 때 뜨는 한마디(2단계부터 13단계=최고 단계까지 차례로) */
  const PDLVMSG=[['비둘기들 배가 슬슬 아파요','Pigeons are getting tummy aches'],['똥소나기가 내리기 시작해요','A poop shower begins'],
    ['비둘기 친구들이 몰려와요','Pigeon pals are flocking in'],['오늘 날씨: 흐리고 곳곳에 똥','Forecast: cloudy with a chance of poop'],
    ['똥바람이 솔솔 불어와요','A poopy breeze is blowing'],['똥 장마가 시작됐어요','Poop monsoon season is here'],
    ['하늘에 구멍이 났나 봐요','The sky must have a leak'],['오늘은 비둘기 단체 회식 날','It is pigeon party night'],
    ['똥 태풍 경보 발령!','Poop typhoon warning!'],['우산이 시급해요!','Umbrella needed, ASAP!'],
    ['똥 폭풍 한가운데예요','Right in the eye of the poop storm'],['똥 대재앙이 왔어요','The great poopocalypse!']];
  const PDOFF=6,PDMAX=12,pdLv=()=>Math.min(PDMAX,Math.floor(pd.t/10)),PDG=()=>PH-64,PDSPD=720;
  const pdFit=()=>{const r=pdCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,window.devicePixelRatio||1);
    PH=Math.round(PW*r.height/r.width);pdCv.width=Math.round(r.width*d);pdCv.height=Math.round(r.height*d);pdX.setTransform(pdCv.width/PW,0,0,pdCv.height/PH,0,0);};
  window.addEventListener('resize',pdFit);
  const pdPaint=()=>{$('#pdScore').textContent=pd.score.toLocaleString(LT('ko-KR','en-US'));
    $('#pdHearts').textContent='❤️'.repeat(Math.max(0,pd.hearts))+'🤍'.repeat(3-Math.max(0,pd.hearts));
    $('#pdHearts').setAttribute('aria-label',LT(`하트 ${pd.hearts}개`,`${pd.hearts} hearts`));
    $('#pdBestLine').textContent=S.poop.best?LT(`최고 ${S.poop.best.toLocaleString('ko-KR')}점`,`Best ${S.poop.best.toLocaleString('en-US')}`):'';
    $('#pdGo').textContent=pd.on?LT('피하는 중…','Dodging…'):pd.over?LT('다시 시작','Play again'):LT('시작','Start');$('#pdGo').disabled=pd.on;
    pdCv.setAttribute('aria-label',LT('비둘기가 똥을 떨어뜨리는 마당','Yard where pigeons drop poop'));};
  let pdEndInfo=null;
  const pdEndSay=()=>{if(!pdEndInfo)return;const {nb}=pdEndInfo;
    $('#pdMsg').textContent=LT(`끝! ${pd.score.toLocaleString('ko-KR')}점이에요. ${Math.floor(pd.t)}초 버텼어요.`,`Done! ${pd.score.toLocaleString('en-US')} points. You lasted ${Math.floor(pd.t)}s.`)
      +(pd.fish?LT(` 🐟 ${pd.fish}마리 냠냠.`,` Ate 🐟 ×${pd.fish}.`):'')+(nb?LT(' 새 최고 기록!',' New best!'):'');};
  const pdIntro=()=>{if(!pd.on&&!pd.over)$('#pdMsg').textContent=LT('시작을 누르면 비둘기가 날아와요.','Press Start and the pigeons fly in.');};
  LANGCB.push(()=>{pdPaint();if(pd.over)pdEndSay();else if(pd.on)$('#pdMsg').textContent=LT('좌우로 달려서 똥을 피해요!','Run left and right to dodge the poop!');else pdIntro();});
  const pdNeedBirds=()=>{const want=Math.min(6,2+Math.floor((pd.lv+PDOFF)/3));
    while(pd.birds.length<want){const i=pd.birds.length,dir=Math.random()<.5?1:-1;
      pd.birds.push({x:dir>0?-40:PW+40,y:46+i*30,dir,sp:110+Math.random()*90,next:pd.t+.6+Math.random()*1.5,flap:Math.random()*6});}};
  const pdDrop=b=>{const L=pd.lv+PDOFF,wind=L>=6&&Math.random()<.35?(Math.random()<.5?-1:1)*(40+L*8):0;
    pd.obj.push({k:'poop',x:b.x,y:b.y+16,vx:b.dir*b.sp*.25+wind,vy:40+L*12,g:520+L*45,rot:Math.random()*.6-.3,r:17});
    b.next=pd.t+Math.max(.5,1.8-L*.08)*(.7+Math.random()*.6);};
  const pdItem=()=>{const fish=Math.random()<.7;pd.obj.push({k:fish?'fish':'umb',x:60+Math.random()*(PW-120),y:-30,vx:0,vy:60,g:180,rot:0,r:24});
    pd.next=pd.t+7+Math.random()*4;};
  const pdHit=o=>{if(pd.shield>0){sfx('flip');o.vy=-260;o.vx=(o.x<pd.cat?-1:1)*260;o.bounced=true;
      pd.pops.push({x:pd.cat,y:PDG()-110,txt:LT('☂️ 팅!','☂️ Bonk!'),l:.7});return;}
    o.gone=true;if(pd.inv>0)return;pd.hearts--;pd.inv=1;pd.flash=.35;sfx('bad');
    pd.pops.push({x:pd.cat,y:PDG()-100,txt:LT('💩 으악!','💩 Yuck!'),l:.9});pdPaint();if(pd.hearts<=0)pdEnd();};
  const pdGet=o=>{o.gone=true;if(o.k==='fish'){pd.score+=5;pd.fish++;sfx('bonus');pd.pops.push({x:o.x,y:o.y-30,txt:'+5 🐟',l:.9,gold:true});}
    else{pd.shield=6;sfx('good');pd.pops.push({x:o.x,y:o.y-30,txt:LT('☂️ 우산!','☂️ Umbrella!'),l:.9,gold:true});}pdPaint();};
  const pdEnd=()=>{pd.on=false;pd.over=true;const nb=pd.score>(S.poop.best||0);if(nb){S.poop.best=pd.score;save();}rankEnd('poop',pd.score,pd.t);
    pdEndInfo={nb};pdEndSay();sfx(nb?'perfect':'end');
    if(nb&&pd.score>0)toast(LT(`💩 새 최고 기록! ${pd.score.toLocaleString('ko-KR')}점`,`💩 New best! ${pd.score.toLocaleString('en-US')}`));pdPaint();};
  const pdPx=e=>{const r=pdCv.getBoundingClientRect();return (e.clientX-r.left)/r.width*PW;};
  pdCv.addEventListener('pointerdown',e=>{e.preventDefault();pd.down=true;pd.tx=pdPx(e);try{pdCv.setPointerCapture(e.pointerId);}catch(_){}});
  pdCv.addEventListener('pointermove',e=>{if(pd.down||e.pointerType==='mouse')pd.tx=pdPx(e);});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])pdCv.addEventListener(k,e=>{pd.down=false;if(e.pointerType!=='mouse')pd.tx=null;});
  pdCv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!pd.down)pd.tx=null;});
  const PDKEY={ArrowLeft:-1,ArrowRight:1,a:-1,d:1,A:-1,D:1};
  window.addEventListener('keydown',e=>{if($('#v-poop').hidden||!(e.key in PDKEY))return;e.preventDefault();pd.keys[e.key]=1;pd.tx=null;});
  window.addEventListener('keyup',e=>{delete pd.keys[e.key];});
  const pdDraw=()=>{const x=pdX,G=PDG();x.clearRect(0,0,PW,PH);
    const sky=x.createLinearGradient(0,0,0,G);sky.addColorStop(0,'#9ad0ff');sky.addColorStop(1,'#e8f6ff');x.fillStyle=sky;x.fillRect(0,0,PW,G);
    x.fillStyle='rgba(255,255,255,.9)';for(const [cx,cy,s] of [[120,90,1],[560,60,1.3],[380,150,.8],[700,200,.9]]){x.beginPath();x.arc(cx,cy,22*s,0,7);x.arc(cx+26*s,cy-8*s,28*s,0,7);x.arc(cx+54*s,cy,20*s,0,7);x.fill();}
    x.fillStyle='#9ccf6b';x.fillRect(0,G,PW,18);x.fillStyle='#c97b3c';x.fillRect(0,G+18,PW,PH-G-18);
    x.textAlign='center';x.textBaseline='middle';
    for(const s of pd.splats){x.globalAlpha=Math.min(1,s.l);x.fillStyle='#8b5a2b';x.beginPath();x.ellipse(s.x,G+6,22,6,0,0,7);x.fill();
      x.beginPath();x.arc(s.x-10,G+2,5,0,7);x.arc(s.x+12,G+3,4,0,7);x.fill();}x.globalAlpha=1;
    x.font='42px serif';for(const b of pd.birds){x.save();x.translate(b.x,b.y+Math.sin(b.flap)*4);if(b.dir>0)x.scale(-1,1);x.fillText('🐦',0,0);x.restore();}
    for(const o of pd.obj){x.save();x.translate(o.x,o.y);x.rotate(o.rot);x.font=o.k==='poop'?'38px serif':'46px serif';
      x.fillText(o.k==='poop'?'💩':o.k==='fish'?'🐟':'☂️',0,0);x.restore();}
    const cy=G-30;if(!(pd.inv>0&&Math.floor(pd.inv*12)%2)){x.save();x.translate(pd.cat,cy);if(pd.face<0)x.scale(-1,1);x.font='64px serif';x.fillText('🐱',0,0);x.restore();}
    if(pd.shield>0){x.globalAlpha=pd.shield<1.5&&Math.floor(pd.shield*8)%2?.35:1;x.font='60px serif';x.fillText('☂️',pd.cat,cy-58);x.globalAlpha=1;
      x.fillStyle='rgba(27,26,23,.25)';x.fillRect(pd.cat-30,cy+38,60,6);x.fillStyle='#ffd23f';x.fillRect(pd.cat-30,cy+38,60*pd.shield/6,6);}
    for(const p of pd.pops){x.globalAlpha=Math.min(1,p.l*2);x.font='bold 30px Jua,sans-serif';x.lineWidth=6;x.strokeStyle='#1b1a17';
      x.strokeText(p.txt,p.x,p.y);x.fillStyle=p.gold?'#ffd23f':'#fff';x.fillText(p.txt,p.x,p.y);}x.globalAlpha=1;
    if(pd.flash>0){x.fillStyle=`rgba(139,90,43,${pd.flash})`;x.fillRect(0,0,PW,PH);}
    if(!pd.on){x.fillStyle='rgba(27,26,23,.45)';x.fillRect(0,PH/2-46,PW,92);x.fillStyle='#fff';x.font='40px Jua,sans-serif';
      x.fillText(pd.over?LT('끝! 다시 시작을 눌러요','Done! Press Play again'):LT('시작을 누르세요','Press Start'),PW/2,PH/2);}};
  let pdPrev=0;
  const pdLoop=ts=>{requestAnimationFrame(pdLoop);if($('#v-poop').hidden){pdPrev=0;return;}
    if(!pdCv.width||Math.abs(pdCv.getBoundingClientRect().width*Math.min(2,window.devicePixelRatio||1)-pdCv.width)>2)pdFit();
    const dt=pdPrev?Math.min(.05,(ts-pdPrev)/1000):0;pdPrev=ts;const G=PDG();
    /* 솔캣 이동: 키가 눌렸으면 키 방향, 아니면 목표 x로 최대 속도까지 */
    let mv=0;for(const k in pd.keys)mv+=PDKEY[k]||0;mv=Math.sign(mv);
    if(mv)pd.cat+=mv*PDSPD*dt;else if(pd.tx!=null){const d=pd.tx-pd.cat;mv=Math.sign(d);pd.cat+=Math.sign(d)*Math.min(Math.abs(d),PDSPD*1.2*dt);if(Math.abs(d)<2)mv=0;}
    if(mv)pd.face=mv;pd.cat=Math.max(34,Math.min(PW-34,pd.cat));
    if(pd.on){pd.t+=dt;const L=pdLv();
      if(L>pd.lv){pd.lv=L;sfx('pop');const m=PDLVMSG[L-1]||PDLVMSG[PDLVMSG.length-1];
        pd.pops.push({x:PW/2,y:PH*.32,txt:L>=PDMAX?LT(`최고 단계! ${m[0]}`,`Max level! ${m[1]}`):LT(`${L+1}단계! ${m[0]}`,`Level ${L+1}! ${m[1]}`),l:2});}
      pdNeedBirds();
      for(const b of pd.birds){b.x+=b.dir*b.sp*dt;b.flap+=dt*10;if(b.x<-50&&b.dir<0||b.x>PW+50&&b.dir>0){b.dir*=-1;b.sp=110+Math.random()*(90+(L+PDOFF)*12);}
        if(pd.t>=b.next&&b.x>20&&b.x<PW-20)pdDrop(b);}
      if(pd.t>=pd.next)pdItem();
      pd.inv=Math.max(0,pd.inv-dt);pd.shield=Math.max(0,pd.shield-dt);}
    else for(const b of pd.birds){b.x+=b.dir*b.sp*dt;b.flap+=dt*10;if(b.x<-50&&b.dir<0||b.x>PW+50&&b.dir>0)b.dir*=-1;}
    const cy=G-30;
    for(const o of pd.obj){o.vy+=o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.k==='poop')o.rot+=o.vx*.002*dt;
      if(o.x<16||o.x>PW-16){o.vx*=-1;o.x=Math.max(16,Math.min(PW-16,o.x));}
      if(!o.gone&&!o.bounced&&pd.on&&Math.hypot(o.x-pd.cat,(o.y-cy)*1.1)<o.r+26){if(o.k==='poop')pdHit(o);else pdGet(o);}
      if(!o.gone&&o.y>G-6&&o.vy>0){o.gone=true;if(o.k==='poop'){pd.splats.push({x:o.x,l:2.5});if(pd.on&&!o.bounced){pd.score++;pdPaint();}}}}
    pd.obj=pd.obj.filter(o=>!o.gone&&o.y<PH+60);
    for(const s of pd.splats)s.l-=dt;pd.splats=pd.splats.filter(s=>s.l>0);
    for(const p of pd.pops){p.y-=40*dt;p.l-=dt;}pd.pops=pd.pops.filter(p=>p.l>0);
    pd.flash=Math.max(0,pd.flash-dt);pdDraw();};
  requestAnimationFrame(pdLoop);
  $('#pdGo').onclick=()=>{rankStart('poop');Object.assign(pd,{on:true,over:false,score:0,hearts:3,t:0,lv:0,birds:[],obj:[],splats:[],pops:[],inv:0,shield:0,flash:0,fish:0,next:6+Math.random()*3});pdEndInfo=null;
    $('#pdMsg').textContent=LT('좌우로 달려서 똥을 피해요!','Run left and right to dodge the poop!');sfx('start');pdPaint();
    if(innerWidth<=720)pdCv.scrollIntoView({block:'center',behavior:'smooth'});};
  ENTER.poop=()=>{pdFit();pdPaint();};
  pdPaint();pdIntro();

