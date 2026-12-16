  /* ===== 솔캣 주스 가게 (물 정렬 퍼즐 장르) =====
     컵마다 4칸. 맨 위의 같은 맛 덩어리를, 비었거나 맨 위가 같은 맛인 컵으로 자리가 되는 만큼 붓는다.
     모든 컵이 비었거나 한 맛으로 꽉 차면 성공. 퍼즐은 무작위로 섞은 뒤 DFS 풀이기로 풀리는지 확인한 것만 낸다.
     맛 수: 1~2단계 3, 3~4단계 4 … 최대 9. 빈 컵 2개. 되돌리기 무제한, 단계마다 빈 컵 추가 1번. */
  S.juice=S.juice||{best:0};
  const JCF=[['#ff4d6d','🍓'],['#ff9f1c','🍊'],['#ffe14d','🍋'],['#7ed957','🥝'],['#4d7cff','🫐'],['#9b5de5','🍇'],['#8b5a2b','🍫'],['#f7f3ea','🥛'],['#ff9ecb','🍑']];
  const JCN=['딸기','오렌지','레몬','키위','블루베리','포도','초코','우유','복숭아'],JCNE=['Strawberry','Orange','Lemon','Kiwi','Blueberry','Grape','Choco','Milk','Peach'];
  const jcCv=$('#jcCv'),jcX=jcCv.getContext('2d'),JCW=480,JCH=560,JCCAP=4;
  const jc={on:false,ph:'idle',stage:0,cups:[],start:null,hist:[],sel:-1,moves:0,extra:false,pour:null,shake:null,winT:0};
  const jcTop=c=>c[c.length-1],jcRun=c=>{let k=0;for(let i=c.length-1;i>=0&&c[i]===c[c.length-1];i--)k++;return k;};
  const jcDone=c=>!c.length||(c.length===JCCAP&&c.every(v=>v===c[0]));
  const jcCan=(cs,a,b)=>a!==b&&cs[a].length&&cs[b].length<JCCAP&&(!cs[b].length||jcTop(cs[b])===jcTop(cs[a]));
  const jcDo=(cs,a,b)=>{const k=Math.min(jcRun(cs[a]),JCCAP-cs[b].length),v=jcTop(cs[a]);for(let i=0;i<k;i++){cs[a].pop();cs[b].push(v);}return k;};
  const jcSolvable=cups=>{const key=cs=>cs.map(c=>c.join(',')).sort().join('|'),seen=new Set(),st=[cups.map(c=>c.slice())];let nodes=0;
    while(st.length){const cs=st.pop();if(cs.every(jcDone))return true;const k=key(cs);if(seen.has(k))continue;seen.add(k);if(++nodes>60000)return false;
      for(let a=0;a<cs.length;a++){if(jcDone(cs[a]))continue;const one=cs[a].every(v=>v===cs[a][0]);
        for(let b=0;b<cs.length;b++){if(!jcCan(cs,a,b))continue;if(one&&!cs[b].length)continue;const n=cs.map(c=>c.slice());jcDo(n,a,b);st.push(n);}}}
    return false;};
  const jcGen=s=>{const nc=Math.min(9,3+Math.floor((s-1)/2));for(let tr=0;tr<40;tr++){const u=[];for(let c=0;c<nc;c++)for(let i=0;i<JCCAP;i++)u.push(c);
      for(let i=u.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[u[i],u[j]]=[u[j],u[i]];}
      const cups=[];for(let c=0;c<nc;c++)cups.push(u.slice(c*JCCAP,c*JCCAP+JCCAP));cups.push([],[]);
      if(cups.some(c=>c.length&&jcDone(c)))continue;if(jcSolvable(cups))return cups;}
    const cups=[];for(let c=0;c<nc;c++)cups.push([c,c,c,c]);cups.push([],[]);for(let m=0;m<60;m++){const a=Math.floor(Math.random()*cups.length),b=Math.floor(Math.random()*cups.length);if(jcCan(cups,a,b))jcDo(cups,a,b);}return cups;};
  const jcLay=()=>{const n=jc.cups.length,rows=n>6?2:1,per=Math.ceil(n/rows),cw=Math.min(58,JCW/per*.6),ch=cw*.62*JCCAP+30,gap=JCW/per,out=[];
    for(let i=0;i<n;i++){const r=Math.floor(i/per),inRow=r<rows-1?per:n-per*(rows-1),c=i-r*per,x=JCW/2+(c-(inRow-1)/2)*gap,
      yb=rows===1?JCH*.64:(r===0?JCH*.48:JCH*.93);out.push({x,yb,w:cw,h:ch});}return out;};
  const jcPaint=()=>{$('#jcStage').textContent=jc.on?jc.stage:'-';$('#jcMoves').textContent=jc.on?LT(`🧃 ${jc.moves}번 따름`,`🧃 ${jc.moves} pours`):'';
    $('#jcBestLine').textContent=S.juice.best?LT(`최고 ${S.juice.best}단계`,`Best: stage ${S.juice.best}`):'';
    $('#jcGo').textContent=jc.on?LT('처음부터','Restart'):LT('시작','Start');
    $('#jcUndo').disabled=!jc.on||jc.ph!=='play'||!jc.hist.length;$('#jcCup').disabled=!jc.on||jc.ph!=='play'||jc.extra;$('#jcReset').disabled=!jc.on||jc.ph!=='play'||!jc.moves;
    jcCv.setAttribute('aria-label',LT('주스 컵이 놓인 가게','Shop with juice cups'));};
  const jcSay=s=>{$('#jcMsg').textContent=s!=null?s:!jc.on?LT('시작을 누르면 첫 번째 주문이 나와요.','Press Start for the first order.'):LT('컵을 누르고, 부을 컵을 눌러요.','Tap a cup, then tap where to pour.');};
  LANGCB.push(()=>{jcPaint();jcSay();});
  const jcNew=()=>{jc.cups=jcGen(jc.stage);jc.start=jc.cups.map(c=>c.slice());jc.hist=[];jc.sel=-1;jc.moves=0;jc.extra=false;jc.pour=null;jc.ph='play';};
  const jcStart=()=>{Object.assign(jc,{on:true,stage:1});jcNew();sfx('start');jcPaint();jcSay();if(innerWidth<=720)jcCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  let jcRestartT=0;
  $('#jcGo').onclick=()=>{if(jc.on&&jc.stage>1&&performance.now()-jcRestartT>2500){jcRestartT=performance.now();toast(LT('한 번 더 누르면 1단계부터 해요','Tap again to restart from stage 1'));return;}jcStart();};
  $('#jcUndo').onclick=()=>{if(jc.ph!=='play'||!jc.hist.length)return;jc.cups=jc.hist.pop();jc.sel=-1;jc.moves=Math.max(0,jc.moves-1);jc.pour=null;sfx('plop');jcPaint();};
  $('#jcCup').onclick=()=>{if(jc.ph!=='play'||jc.extra)return;jc.extra=true;jc.hist.push(jc.cups.map(c=>c.slice()));jc.cups.push([]);jc.sel=-1;sfx('place');jcPaint();jcSay(LT('빈 컵이 하나 생겼어요!','Here is an extra empty cup!'));};
  $('#jcReset').onclick=()=>{if(jc.ph!=='play')return;jc.cups=jc.start.map(c=>c.slice());jc.hist=[];jc.sel=-1;jc.moves=0;jc.extra=false;jc.pour=null;sfx('flip');jcPaint();jcSay();};
  /* 소리: 컵 고르기 = 유리잔 '띵~'(주스가 많이 든 컵일수록 낮은 음), 따르기 = '쪼르륵'(물줄기 잡음 + 잔물방울, 또렷한 음 없음) */
  const jcBlip=(f,f2,t,dur,vol,att)=>{const o=cAC.createOscillator(),g=cAC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+dur+.02);};
  const jcTing=n=>{if(!cAudio())return;const t=cAC.currentTime,f=[1319,1319,1175,1047,880][n];
    jcBlip(f,0,t,.7,.13,.004);jcBlip(f*2,0,t,.4,.04,.003);jcBlip(f*2.76,0,t,.16,.03,.002);};
  const jcPourD=k=>.4+k*.08;
  const jcPourSnd=(k,from)=>{if(!cAudio())return;const t=cAC.currentTime,d=jcPourD(k),up=1+(from+k)*.12;
    /* 물줄기: 걸러 낸 잡음 두 겹. 컵이 찰수록 조금 밝아지고, 세기가 불규칙하게 출렁인다 */
    for(const [f,q,v] of [[520,.9,.3],[1700,.7,.1]]){const s=cAC.createBufferSource(),b=cAC.createBiquadFilter(),g=cAC.createGain();s.buffer=noiseOf(cAC);b.type='bandpass';b.Q.value=q;
      b.frequency.setValueAtTime(f*up*.85,t);b.frequency.linearRampToValueAtTime(f*up*1.25,t+d);
      g.gain.setValueAtTime(.0001,t);for(let a=.04;a<d-.1;a+=.035+Math.random()*.04)g.gain.linearRampToValueAtTime(v*(.45+Math.random()*.55),t+a);g.gain.linearRampToValueAtTime(.0001,t+d);
      s.connect(b);b.connect(g);g.connect(cAC.destination);s.start(t,Math.random());s.stop(t+d+.02);}
    /* 잔물방울: 아주 짧고 작게, 높이와 때를 제멋대로(규칙적이면 닭 소리처럼 들림) */
    for(let a=.03;a<d-.04;a+=.012+Math.random()*.03){const f=(500+Math.random()*Math.random()*1500)*up;jcBlip(f,f*1.15,t+a,.018+Math.random()*.022,.02+Math.random()*.045,.002);}};
  const jcHit=e=>{const r=jcCv.getBoundingClientRect(),x=(e.clientX-r.left)*JCW/r.width,y=(e.clientY-r.top)*JCH/r.height;
    let best=-1,bd=1e9;jcLay().forEach((L,i)=>{const dx=Math.abs(x-L.x),cy=L.yb-L.h/2;if(dx<JCW/jc.cups.length*.6+10&&y>L.yb-L.h-50&&y<L.yb+30){const d=dx+Math.abs(y-cy)*.2;if(d<bd){bd=d;best=i;}}});return best;};
  jcCv.addEventListener('pointerdown',e=>{e.preventDefault();if(!jc.on){jcStart();return;}if(jc.ph!=='play')return;const i=jcHit(e);if(i<0){jc.sel=-1;return;}
    if(jc.sel<0){if(!jc.cups[i].length||jcDone(jc.cups[i])&&jc.cups[i].length){if(jc.cups[i].length){jc.shake={i,t:0};sfx('bad');}return;}jc.sel=i;jcTing(jc.cups[i].length);return;}
    if(jc.sel===i){jc.sel=-1;return;}
    const a=jc.sel;if(!jcCan(jc.cups,a,i)){jc.shake={i,t:0};sfx('bad');jcSay(jc.cups[i].length>=JCCAP?LT('그 컵은 꽉 찼어요.','That cup is full.'):LT('같은 맛 위에만 부을 수 있어요.','Only pour onto the same flavor.'));
      if(jc.cups[i].length&&!jcDone(jc.cups[i]))jc.sel=i;else jc.sel=-1;return;}
    jc.hist.push(jc.cups.map(c=>c.slice()));const v=jcTop(jc.cups[a]),k=jcDo(jc.cups,a,i);jc.moves++;jc.sel=-1;jc.pour={a,b:i,v,k,t:0};jcPourSnd(k,jc.cups[i].length-k);jcSay();const gl=jcPourD(k)*1000;
    if(jcDone(jc.cups[i])&&jc.cups[i].length)setTimeout(()=>sfx('good'),gl);
    if(jc.cups.every(jcDone)){jc.ph='win';jc.winT=0;if(jc.stage>(S.juice.best||0)){S.juice.best=jc.stage;save();}setTimeout(()=>sfx('perfect'),gl+100);
      jcSay(LT(`${jc.stage}단계 주스 완성! ${jc.moves}번 따랐어요.`,`Stage ${jc.stage} done in ${jc.moves} pours!`));}
    jcPaint();});
  jcCv.addEventListener('contextmenu',e=>e.preventDefault());
  const jcFit=()=>{const r=jcCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    jcCv.width=Math.round(r.width*d);jcCv.height=Math.round(r.height*d);jcX.setTransform(jcCv.width/JCW,0,0,jcCv.height/JCH,0,0);};
  window.addEventListener('resize',jcFit);
  const jcCupPath=(x,cx,yb,w,h)=>{const tw=w/2,bw=w*.4;x.beginPath();x.moveTo(cx-tw,yb-h);x.lineTo(cx-bw,yb-8);x.quadraticCurveTo(cx-bw,yb,cx-bw+8,yb);x.lineTo(cx+bw-8,yb);x.quadraticCurveTo(cx+bw,yb,cx+bw,yb-8);x.lineTo(cx+tw,yb-h);};
  const jcDraw=()=>{const x=jcX;const g=x.createLinearGradient(0,0,0,JCH);g.addColorStop(0,'#fff6e8');g.addColorStop(1,'#ffe2bd');x.fillStyle=g;x.fillRect(0,0,JCW,JCH);
    x.fillStyle='#1b1a17';x.font='24px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(jc.on?LT(`${jc.stage}단계 · 주스 ${jc.cups.filter(c=>c.length).length?new Set(jc.cups.flat()).size:0}가지`,`Stage ${jc.stage} · ${new Set(jc.cups.flat()).size} flavors`):LT('솔캣 주스 가게','Solcat Juice Shop'),JCW/2,30);
    if(!jc.on){x.font='90px serif';x.fillStyle='#000';x.fillText('🧃',JCW/2,JCH*.45);x.fillStyle='rgba(27,26,23,.55)';x.fillRect(0,JCH*.66-34,JCW,68);x.fillStyle='#fff';x.font='30px Jua,sans-serif';x.fillText(LT('누르면 가게 문 열기','Tap to open the shop'),JCW/2,JCH*.66);return;}
    const lay=jcLay();
    lay.forEach((L,i)=>{const c=jc.cups[i];let cx=L.x,yb=L.yb;if(jc.sel===i)yb-=20;if(jc.shake&&jc.shake.i===i)cx+=Math.sin(jc.shake.t*60)*6*(1-jc.shake.t/.35);
      const u=(L.h-30)/JCCAP;
      x.fillStyle='rgba(27,26,23,.12)';x.beginPath();x.ellipse(L.x,L.yb+6,L.w*.45,6,0,0,7);x.fill();
      x.save();jcCupPath(x,cx,yb,L.w,L.h);x.closePath();x.fillStyle='rgba(255,255,255,.6)';x.fill();x.clip();
      let shown=c.length;if(jc.pour&&jc.pour.b===i)shown=c.length-jc.pour.k*(1-Math.min(1,jc.pour.t/.3));
      for(let k=0;k<c.length;k++){const f=Math.max(0,Math.min(1,shown-k));if(!f)continue;const y1=yb-3-k*u,y0=y1-u*f;x.fillStyle=JCF[c[k]][0];x.fillRect(cx-L.w,y0,L.w*2,y1-y0+.5);
        if(f>.6){x.globalAlpha=1;x.fillStyle='rgba(0,0,0,.45)';x.font=Math.round(u*.5)+'px serif';x.fillText(JCF[c[k]][1],cx,(y0+y1)/2+1);}}
      if(jc.pour&&jc.pour.a===i&&jc.pour.t<.3){const k=jc.pour.k*(1-jc.pour.t/.3),y1=yb-3-c.length*u;x.fillStyle=JCF[jc.pour.v][0];x.fillRect(cx-L.w,y1-k*u,L.w*2,k*u);}
      if(shown>0){const ty=yb-3-shown*u;x.fillStyle='rgba(255,255,255,.35)';x.fillRect(cx-L.w,ty,L.w*2,3);}
      x.fillStyle='rgba(255,255,255,.45)';x.fillRect(cx-L.w*.34,yb-L.h+6,5,L.h-16);x.restore();
      x.strokeStyle='#1b1a17';x.lineWidth=3;x.lineJoin='round';jcCupPath(x,cx,yb,L.w,L.h);x.stroke();
      x.beginPath();x.ellipse(cx,yb-L.h,L.w/2,4,0,0,7);x.stroke();
      if(c.length===JCCAP&&jcDone(c)){x.save();x.translate(cx+L.w*.18,yb-L.h);x.rotate(.3);x.fillStyle='#fff';x.strokeStyle='#1b1a17';x.lineWidth=2;x.fillRect(-3.5,-34,7,52);x.strokeRect(-3.5,-34,7,52);
        x.fillStyle='#ff4d6d';for(let s=-30;s<16;s+=10)x.fillRect(-3.5,s,7,4);x.restore();}
      if(jc.sel===i){x.strokeStyle='#ffb000';x.lineWidth=4;x.globalAlpha=.8;jcCupPath(x,cx,yb+4,L.w+12,L.h+10);x.stroke();x.globalAlpha=1;}});
    if(jc.pour&&jc.pour.t<.3){const A=lay[jc.pour.a],B=lay[jc.pour.b],sx=A.x+(B.x>A.x?A.w*.45:-A.w*.45),sy=A.yb-A.h-14,ex=B.x,ey=B.yb-B.h+6;
      x.strokeStyle=JCF[jc.pour.v][0];x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(sx,sy);x.quadraticCurveTo((sx+ex)/2,Math.min(sy,ey)-40,ex,ey);x.stroke();
      x.strokeStyle='rgba(27,26,23,.35)';x.lineWidth=1.5;x.stroke();}
    x.fillStyle='#000';x.font='36px serif';x.textAlign='center';x.fillText(jc.ph==='win'?'😻':'🐱',JCW-30,30);
    if(jc.ph==='win'){x.fillStyle='rgba(27,26,23,.55)';x.fillRect(0,JCH/2-40,JCW,80);x.fillStyle='#fff';x.font='32px Jua,sans-serif';x.fillText(LT('주스 완성! 냠냠 🧃','All sorted! Yum 🧃'),JCW/2,JCH/2);}};
  let jcPrev=0;
  const jcLoop=ts=>{requestAnimationFrame(jcLoop);if($('#v-juice').hidden){jcPrev=0;return;}
    if(!jcCv.width||Math.abs(jcCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-jcCv.width)>2)jcFit();
    const dt=Math.max(0,Math.min(.04,jcPrev?(ts-jcPrev)/1000:0));jcPrev=ts;
    if(jc.pour){jc.pour.t+=dt;if(jc.pour.t>.35)jc.pour=null;}
    if(jc.shake){jc.shake.t+=dt;if(jc.shake.t>.35)jc.shake=null;}
    if(jc.ph==='win'){jc.winT+=dt;if(jc.winT>1.8){jc.stage++;jcNew();jcPaint();jcSay();}}
    jcDraw();};
  requestAnimationFrame(jcLoop);
  ENTER.juice=()=>{jcFit();jcPaint();jcSay();};
  jcPaint();jcSay();

