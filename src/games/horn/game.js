  /* ===== 솔캣 빙하 나팔 =====
     캔버스 논리 크기 800×600. 기획과 숫자: tools/specs/horn.md
     빙하는 묶음(hn.bars 한 개 = 묶음 + 쉬는 박)으로 온다. 묶음 안은 한 박에 하나씩 고르게, 그다음 쉬는 동안 펭귄이 방금 분 가락을 따라 부른다.
     빙하는 반주 박자에 정확히 과녁 가운데에 닿는다: x = HNT + (도착 시각 - hn.song) × 속도.
     과녁(HNT) ±HNR 안에 들어왔을 때 작은 빙하(도·미)는 왼쪽, 큰 빙하(파·솔)는 오른쪽. 간격이 항상 판정 폭보다 넓어 둘이 같이 들어오지 않는다.
     틀리거나 놓치면 하트 -1(한 묶음에 1개만). 빈 과녁에 누르면 연속 기록만 끊긴다 */
  S.horn=S.horn||{best:0};
  const hnCv=$('#hnCv'),hnX=hnCv.getContext('2d'),HNW=800,HNH=600,HNT=330,HNR=70,HNSEA=372,HNIN=900,HNINK='#1b1a17';
  /* 빠르기: [성공 횟수, 빙하 간격(초) = 한 박, 속도]. 사이는 고르게 이어서 조금씩 빨라진다.
     엇박은 없다. 간격 × 속도가 늘 150px을 넘어야 한다 */
  const HNLV=[[0,.7,250],[10,.65,270],[30,.55,320],[60,.42,410],[100,.34,470],[150,.28,545]];
  /* 묶음 크기: [지금까지 나온 빙하 수부터, 고를 크기들(여러 번 적힌 것이 더 자주)] */
  const HNSZ=[[0,[1]],[2,[2]],[6,[3,3,3,2]],[24,[4,4,3,2]],[48,[4,5,5,3,2]],[90,[5,5,5,4,3]]];
  /* 묶음 하나가 차지하는 박 수(묶음 + 쉼). 펭귄은 묶음이 끝난 다음 박부터 반 박에 하나씩 부른다. 쿵짝이 맞게 모두 짝수 */
  const HNTOT=[0,2,4,6,6,8];
  const hnLv=()=>{const i=HNLV.findIndex(l=>hn.n<l[0]);if(i<0)return HNLV[HNLV.length-1].slice(1);const a=HNLV[i-1],b=HNLV[i],k=(hn.n-a[0])/(b[0]-a[0]);return [a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
  /* 반주 화음: 네 마디가 돈다. [쿵 소리, 짝 소리 두 음]. 도·미·솔 어느 것을 불어도 어울리는 화음만 쓴다 */
  const HNCH=[[130.81,329.63,392],[220,261.63,329.63],[174.61,261.63,440],[196,261.63,392]];
  const hn={on:false,over:false,n:0,hp:3,combo:0,pg:0,v:250,song:0,ice:[],fx:[],bars:[],end:0,barN:0,echo:[],pulse:0,sing:0,made:0,mel:[],bye:[],fw:1,toot:0,side:0,bad:0,lit:0,clock:0,endAt:-9,nb:false};
  const HNDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const hnFit=()=>{const r=hnCv.getBoundingClientRect();if(!r.width)return;const d=HNDPR();hnCv.width=Math.round(r.width*d);hnCv.height=Math.round(r.height*d);
    hnX.setTransform(hnCv.width/HNW,0,0,hnCv.height/HNH,0,0);};
  window.addEventListener('resize',hnFit);
  /* 나팔 소리: 금관악기 소리를 직접 계산해 한 번 만들어 두고 튼다(녹음 파일 없음).
     금관다운 점 세 가지: 세게 불수록 높은 배음이 늦게 따라 나와 "뿌와" 하고 밝아짐, 첫 순간 입김 소리와 살짝 낮은 음에서 미끄러져 올라감, 길게 불면 떨림 */
  const hnWave=(f,sr,len)=>{const N=Math.floor(sr*len),o=new Float32Array(N),K=Math.min(24,Math.floor(sr*.42/f)),P=new Float64Array(K+1).map((_,k)=>k*1109),T=Float32Array.from({length:4096},(_,i)=>Math.sin(i/4096*2*Math.PI));let ph=0,ns=0,top=0;
    /* 배음 크기: 나팔관이 1200Hz 근처를 키우고 그 위는 빠르게 줄어든다 */
    const A=Array.from({length:K+1},(_,k)=>{const h=k*f;return k?(.55/Math.pow(k,.55)+.9*Math.exp(-(((h-1150)/620)**2)))/(1+(h/2400)**3):0;});
    for(let i=0;i<N;i++){const t=i/sr,at=Math.min(1,t/.018),rel=Math.min(1,(len-t)/.13),e=at*(t<.09?1:.74+.26*Math.exp(-(t-.09)*9))*rel*rel*(3-2*rel);
      const br=Math.min(1,t/.045)*(.8+.2*Math.exp(-t*7))*rel,vib=t>.2?Math.sin((t-.2)*34.5)*.005*Math.min(1,(t-.2)/.15):0;
      ph+=4096*f*(1-.022*Math.exp(-t/.018)+vib)/sr;const q=Math.pow(br,.34);let v=0,g=1;for(let k=1;k<=K;k++){g*=q;v+=A[k]*g*T[(k*ph+P[k])&4095];}
      ns=ns*.72+(Math.random()*2-1)*.28;o[i]=e*v+ns*(.9*Math.exp(-t/.016)+.05*e)*Math.min(1,t/.003);top=Math.max(top,Math.abs(o[i]));}
    for(let i=0;i<N;i++)o[i]*=.9/top;return o;};
  const hnBuf={};let hnBus=null,hnNow=null;
  const hnNote=(nt,up)=>{const key=nt+(up?'u':'');if(!hnBuf[key]){const w=hnWave([261.63,329.63,392,349.23][nt]*(up?2:1),cAC.sampleRate,up?.2:.5),b=cAC.createBuffer(1,w.length,cAC.sampleRate);b.copyToChannel(w,0);hnBuf[key]=b;}return hnBuf[key];};
  /* 밤바다 울림을 살짝 */
  const hnOut=()=>{if(hnBus)return hnBus;const c=cAC.createConvolver(),n=Math.floor(cAC.sampleRate*.7),b=cAC.createBuffer(2,n,cAC.sampleRate),wet=cAC.createGain();
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0;for(let i=0;i<n;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l*Math.exp(-i/n*6);}}
    c.buffer=b;wet.gain.value=.22;hnBus=cAC.createGain();hnBus.connect(cAC.destination);hnBus.connect(c);c.connect(wet);wet.connect(cAC.destination);return hnBus;};
  const hnReady=()=>{if(cAudio()){hnOut();[[0],[1],[2],[3],[0,true],[1,true],[2,true],[3,true]].forEach(([b,u],i)=>setTimeout(()=>hnNote(b,u),i*60));}};
  /* nt 0 도, 1 미, 2 솔, 3 파. up이면 펭귄이 따라 부는 작은 나팔. 솔캣 나팔은 하나라 새로 불면 앞 소리를 끊는다 */
  const hnToot=(nt,up,when)=>{if(!cAudio())return;const t=cAC.currentTime+(when||0),s=cAC.createBufferSource(),g=cAC.createGain();s.buffer=hnNote(nt,up);g.gain.setValueAtTime(up?.16+.025*hn.pg:.4,t);s.connect(g);g.connect(hnOut());s.start(t);
    if(up)return;if(hnNow){hnNow.gain.setValueAtTime(.4,t);hnNow.gain.linearRampToValueAtTime(0,t+.035);}hnNow=g;};
  /* 반주 한 칸(반 박): 쿵-짝-쿵-짝. 펭귄이 늘면 찰찰이 → 종 → 더 촘촘한 찰찰이 → 높은 종이 더해진다. 펭귄이 따라 부를 때는 작게 */
  /* 솔솔파미도 묶음은 파가 울리는 동안(솔캣 3번째 박, 펭귄 7번째 박) 솔 화음, 미도에서 도 화음으로 풀린다. 다른 화음의 미와 파가 부딪히지 않게 */
  const hnCh=(i,b)=>b.fa?(i<6||i>=10&&i<14?3:0):b.n%4;
  const hnBand=(i,b,when)=>{if(!cAudio())return;const beat=b.beat,t=cAC.currentTime+Math.max(0,when),c=HNCH[hnCh(i,b)],pg=hn.pg,m=hn.echo.length?.4:1;i%=8;
    if(i===0||i===4){tone(i?c[0]*(c[0]<150?1.5:.75):c[0],t,.34,'triangle',.2*m);tone(90,t,.1,'sine',.16*m,50);}
    if(i===2||i===6){tone(c[1],t,.2,'triangle',.055*m);tone(c[2],t,.2,'triangle',.055*m);burst(t,.05,2600,.07*m);}
    if(pg>=2&&i%2||pg>=4&&beat>.45)burst(t,.035,7000,(i%2?.05:.03)*m);
    if(pg>=3&&i%4===0)tone(c[1+i/4]*2,t,.5,'sine',.035*m);
    if(pg>=5&&i%2===0)tone(c[1+i/2%2]*4,t,.3,'sine',.018*m);};
  const hnSay=()=>{$('#hnMsg').textContent=hn.over?LT(`하트를 다 썼어요! 나팔을 ${hn.n}번 불었어요.`,`Out of hearts! You played ${hn.n} ${hn.n===1?'toot':'toots'}.`)+(hn.nb?LT(' 새 최고 기록!',' New best!'):'')
    :hn.on?LT('네모 안에 들어오면! 작은 빙하(도, 미)는 왼쪽, 큰 빙하(파, 솔)는 오른쪽.','When it enters the box: small = left (do, mi), big = right (fa, sol).'):LT('시작을 누르면 빙하가 떠내려와요.','Press Start and the icebergs drift in.');};
  const hnPaint=()=>{$('#hnScore').textContent=hn.n;$('#hnBestLine').textContent=S.horn.best?LT(`최고 ${S.horn.best}번`,`Best ${S.horn.best}`):'';
    $('#hnGo').textContent=hn.on?LT('연주 중…','Playing…'):hn.over?LT('다시 시작','Play again'):LT('시작','Start');$('#hnGo').disabled=hn.on;
    hnCv.setAttribute('aria-label',LT('밤바다에서 나팔을 부는 솔캣과 떠내려오는 빙하','Solcat playing a horn at night while icebergs drift by'));};
  LANGCB.push(()=>{hnPaint();hnSay();});
  /* 가락: 묶음 크기마다 정해 둔 것에서 고른다. 0 도, 1 미, 2 솔, 3 파. 크기마다 맨 앞 가락이 처음 나오고, 같은 크기에서 같은 가락이 이어서 나오지 않는다.
     파(3)는 솔솔파미도(22310)에만 쓴다. 이 가락은 5개 묶음 세 번에 한 번쯤 나온다(바로 앞이 아니었으면 절반) */
  const HNMEL=[,['0','2'],['02','20','10','01','21'],['012','210','020','121','220'],['0121','2210','0022','2120'],['22310','22202','01210','00220','21012']];
  const hnPick=k=>{const L=HNMEL[k],o=hn.mel[k];let m=L[0];if(o){const r=L.filter(s=>s!==o&&!s.includes('3')),f=L.find(s=>s.includes('3'));m=f&&o!==f&&Math.random()<.5?f:r[Math.floor(Math.random()*r.length)];}
    hn.mel[k]=m;hn.made+=k;return [...m].map(Number);};
  const hnSpawn=()=>{const [beat,v]=hnLv(),sz=HNSZ.filter(z=>hn.made>=z[0]).pop()[1],k=sz[Math.floor(Math.random()*sz.length)],pack={left:k,ok:true,seq:hnPick(k),et:hn.end+k*beat,st:beat/2};
    pack.seq.forEach((nt,i)=>hn.ice.push({t:hn.end+i*beat,x:999,nt,big:nt>1?1:0,pack,s:0,k:0,ph:Math.random()*6}));
    hn.bars.push({t:hn.end,beat,tot:HNTOT[k],n:hn.barN++,i:0,fa:pack.seq.includes(3)});hn.goal=v;hn.goalT=Math.max(.3,hn.end-hn.song);hn.end+=beat*HNTOT[k];};
  const hnStart=()=>{if(hn.on)return;Object.assign(hn,{on:true,over:false,n:0,hp:3,combo:0,pg:1,v:250,goal:250,goalT:0,song:0,ice:[],fx:[],bars:[{t:.15,beat:.7,tot:4,n:0,i:0}],end:.15+.7*4,barN:0,echo:[],pulse:0,sing:0,made:0,mel:[],bye:[],fw:1,toot:0,bad:0,nb:false});
    hnReady();sfx('start');hnPaint();hnSay();hnCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  /* 끝날 때는 펭귄이 떠나지 않는다. 말풍선만 띄우고 아직 서 있던 펭귄도 다시 남는다 */
  const hnEnd=()=>{const stay=hn.bye.filter(p=>p.k<HNBYE);hn.pg=Math.min(5,hn.pg+stay.length);hn.bye=hn.bye.filter(p=>p.k>=HNBYE);hn.on=false;hn.over=true;hn.endAt=hn.clock;hn.bars=[];hn.echo=[];hn.sing=0;hn.nb=hn.n>(S.horn.best||0);if(hn.nb){S.horn.best=hn.n;save();toast(LT(`🎺 새 최고 기록! 나팔 ${hn.n}번`,`🎺 New best! ${hn.n} toots`));}
    setTimeout(()=>sfx(hn.nb?'perfect':'end'),250);hnPaint();hnSay();};
  /* 묶음을 하나도 안 틀렸으면 펭귄들이 쉬는 박에 맞춰 따라 부른다 */
  const hnDone=b=>{const p=b.pack;if(--p.left||!p.ok)return;p.seq.forEach((nt,i)=>{const t=p.et+i*p.st-hn.song;hn.echo.push({t,nt});hnToot(nt,true,Math.max(0,t));});};
  /* 실수하면 맨 뒤 펭귄이 HNBYE초 동안 말풍선(....)을 띄우고 HNOUT초 동안 옆으로 스윽 사라진다. 마지막 1마리는 남는다 */
  const HNBYE=.9,HNOUT=.7;
  const hnBad=b=>{b.s=2;b.k=0;hn.bad=.35;hn.combo=0;if(b.pack.ok){b.pack.ok=false;hn.hp--;if(hn.hp>0&&hn.pg>1)hn.bye.push({i:--hn.pg,k:0});sfx('bad');}else sfx('flip');hnDone(b);if(hn.hp<=0)hnEnd();};
  const hnPress=big=>{if(!hn.on){if(!hn.over||hn.clock-hn.endAt>.8)hnStart();return;}
    const b=hn.ice.find(b=>!b.s&&Math.abs(b.x-HNT)<=HNR);hn.side=big;
    if(!b){hn.combo=0;sfx('flip');hn.toot=.08;return;}
    if(b.big!==big){hnBad(b);return;}
    b.s=1;b.k=0;hn.n++;hn.combo++;hn.toot=.22;hn.lit=.2;hnToot(b.nt);if(hn.combo%10===0&&hn.pg<5){hn.pg++;sfx('good');}
    hn.fx.push({note:1,nt:b.nt,x:HNT-92,y:HNSEA+20,vx:-30-Math.random()*50,l:1});
    if(Math.abs(b.x-HNT)<=22)for(let i=0;i<7;i++){const a=i*.9;hn.fx.push({x:b.x,y:HNSEA-60,vx:Math.cos(a)*170,vy:Math.sin(a)*170,l:.5});}
    hnDone(b);hnPaint();};
  /* ---- 그리기 ---- */
  const hnStar=Array.from({length:46},(_,i)=>[(i*173.3)%HNW,(i*97.7)%210+8,1+(i%3)*.7,i]);
  const hnPath=(x,pts,fill,lw=4)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill();if(lw){x.lineWidth=lw;x.strokeStyle=HNINK;x.stroke();}};
  /* 빙하: 솔 = 높은 보라 봉우리, 파 = 조금 낮은 분홍 쌍봉우리, 도 = 낮고 넓은 하늘색, 미 = 뾰족한 연두색 둘. 도·미는 점선 아래. 모양과 색이 모두 다르게 */
  const hnIce=(x,b)=>{const bob=Math.sin(hn.clock*2+b.ph)*3,hit=b.s===1,bad=b.s===2;x.save();x.translate(b.x+(bad?Math.sin(b.k*50)*5*Math.max(0,1-b.k*3):0),HNSEA+8+bob-(hit?Math.sin(Math.min(1,b.k*4)*Math.PI)*26:0));
    if(b.nt===3){hnPath(x,[[-60,8],[-52,-70],[-28,-138],[-8,-96],[6,-104],[28,-130],[50,-62],[60,8]],bad?'#a58d9b':hit?'#ffe27a':'#ffb3d3');x.fillStyle='rgba(255,255,255,.8)';for(const [px,py] of [[-28,-131],[28,-123]]){x.beginPath();x.moveTo(px,py);x.lineTo(px-12,py+32);x.lineTo(px-1,py+24);x.lineTo(px+11,py+32);x.closePath();x.fill();}x.fillStyle='rgba(150,40,90,.15)';x.beginPath();x.moveTo(30,-94);x.lineTo(47,-58);x.lineTo(57,6);x.lineTo(24,6);x.closePath();x.fill();}
    else if(b.big){hnPath(x,[[-60,8],[-46,-92],[-22,-66],[6,-168],[34,-84],[60,8]],bad?'#8d8fa8':hit?'#ffe27a':'#c4bfff');x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.moveTo(6,-162);x.lineTo(-6,-118);x.lineTo(6,-128);x.lineTo(19,-114);x.closePath();x.fill();x.fillStyle='rgba(60,50,140,.18)';x.beginPath();x.moveTo(8,-120);x.lineTo(32,-82);x.lineTo(57,6);x.lineTo(22,6);x.closePath();x.fill();}
    else if(b.nt===1){hnPath(x,[[-40,8],[-27,-60],[-14,-34],[-2,-40],[13,-78],[38,8]],bad?'#8da596':hit?'#ffe27a':'#a6f2b4');x.fillStyle='rgba(255,255,255,.8)';for(const [px,py] of [[13,-71],[-26,-54]]){x.beginPath();x.moveTo(px,py);x.lineTo(px-6,py+20);x.lineTo(px+1,py+15);x.lineTo(px+6,py+20);x.closePath();x.fill();}}
    else{hnPath(x,[[-46,8],[-32,-28],[-8,-40],[12,-50],[30,-30],[46,8]],bad?'#8d9aa8':hit?'#ffe27a':'#c9f5ff');x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(12,-45);x.lineTo(-8,-35);x.lineTo(-2,-27);x.lineTo(10,-33);x.lineTo(24,-27);x.closePath();x.fill();}
    x.restore();};
  const hnCat=x=>{const on=hn.toot>0,p=on?1:0,cy=468+Math.sin(hn.clock*2)*3+hn.pulse*5;x.save();x.translate(HNT,cy);x.lineJoin=x.lineCap='round';
    hnPath(x,[[-128,66],[-96,44],[104,44],[132,66],[96,96],[-92,96]],'#eefaff');x.fillStyle='#b8dff0';x.beginPath();x.moveTo(-122,70);x.lineTo(128,70);x.lineTo(95,94);x.lineTo(-91,94);x.closePath();x.fill();
    const O='#ffb347',st=(w,c)=>{x.lineWidth=w;x.strokeStyle=c;x.stroke();};
    x.beginPath();x.moveTo(58,38);x.quadraticCurveTo(104,36,92,-2+Math.sin(hn.clock*3)*6);st(17,HNINK);st(9,O);
    x.fillStyle=O;x.beginPath();x.ellipse(24,20,42,36,0,0,7);x.fill();st(4,HNINK);
    for(const s of [-1,1]){x.beginPath();x.moveTo(20+s*10,-66);x.lineTo(20+s*34,-92);x.lineTo(20+s*38,-46);x.closePath();x.fillStyle=O;x.fill();st(4,HNINK);}
    x.fillStyle=O;x.beginPath();x.arc(20,-36,40,0,7);x.fill();st(4,HNINK);
    x.fillStyle=HNINK;if(on){x.beginPath();for(const s of [4,34]){x.moveTo(s-6,-42);x.quadraticCurveTo(s,-49,s+6,-42);}st(4,HNINK);}else for(const s of [4,34]){x.beginPath();x.arc(s,-42,4.5,0,7);x.fill();}
    x.fillStyle='#ff8f8f';x.beginPath();x.arc(38,-24,7+p*4,0,7);x.arc(-4,-24,6+p*4,0,7);x.fill();
    x.fillStyle='#e0405a';x.beginPath();x.roundRect(-14,-4,70,17,8);x.fill();st(3.5,HNINK);x.beginPath();x.roundRect(36,6,16,32,5);x.fill();st(3.5,HNINK);
    /* 둥글게 감긴 나팔: 입대 → 동그란 관 → 위를 보는 나팔꽃 */
    const g=1+p*.12;x.save();x.translate(-52,6);x.scale(g,g);x.beginPath();x.moveTo(58,-30);x.lineTo(16,-8);st(13,HNINK);st(6,'#ffd23f');x.beginPath();x.arc(0,0,21,0,7);st(17,HNINK);st(9,'#ffd23f');
    x.beginPath();x.moveTo(-14,-14);x.quadraticCurveTo(-40,-34,-74,-32);x.lineTo(-42,-82);x.quadraticCurveTo(-28,-44,6,-22);x.closePath();x.fillStyle='#ffd23f';x.fill();st(4,HNINK);
    x.save();x.translate(-58,-57);x.rotate(-1);x.fillStyle='#b8860b';x.beginPath();x.ellipse(0,0,31,10,0,0,7);x.fill();st(4,HNINK);x.restore();x.restore();
    x.beginPath();x.moveTo(6,18);x.quadraticCurveTo(-14,30,-36,18);st(17,HNINK);st(10,O);x.restore();};
  const hnPeng=(x,i,dx=0,al=1)=>{const s=hn.sing>0&&i<hn.pg,cx=504+i*54+dx,cy=488-hn.pulse*4-(s?Math.sin(Math.min(1,hn.sing/.16)*Math.PI/2)*16:0)+Math.sin(hn.clock*2+i)*2;x.save();x.globalAlpha=al;x.translate(cx,cy);x.lineJoin='round';x.lineWidth=3.5;x.strokeStyle=HNINK;
    x.fillStyle='#33405e';x.beginPath();x.ellipse(0,0,22,32,0,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.ellipse(0,7,14,21,0,0,7);x.fill();
    for(const k of [-1,1]){x.fillStyle='#fff';x.beginPath();x.arc(k*7,-14,6,0,7);x.fill();x.fillStyle=HNINK;x.beginPath();x.arc(k*7-1,-14,2.8,0,7);x.fill();}
    x.fillStyle='#ff9a3d';x.beginPath();x.moveTo(-6,-7);x.lineTo(6,-7);x.lineTo(0,s?6:1);x.closePath();x.fill();x.beginPath();x.ellipse(-8,32,8,4,0,0,7);x.ellipse(8,32,8,4,0,0,7);x.fill();
    x.fillStyle=['#e0405a','#ffd23f','#5cc46b','#4aa8ff','#c77dff'][i];x.beginPath();x.moveTo(0,-4);x.lineTo(-10,-1);x.lineTo(-10,8);x.lineTo(10,-1);x.lineTo(10,8);x.closePath();x.globalAlpha=.95*al;x.translate(0,6);x.fill();x.restore();};
  /* 펭귄 머리 위 말풍선: 점 네 개가 하나씩 찍힌다. k = 뜬 지 몇 초 */
  const hnDots=(x,i,k,dx=0,al=1)=>{if(k<=0)return;const g=Math.min(1,k/.12);x.save();x.globalAlpha=al;x.translate(504+i*54+dx,430+Math.sin(hn.clock*2+i)*2);x.scale(g,g);x.lineJoin='round';
    x.beginPath();x.moveTo(-5,13);x.lineTo(0,23);x.lineTo(6,13);x.lineTo(13,13);x.quadraticCurveTo(24,13,24,0);x.quadraticCurveTo(24,-14,13,-14);x.lineTo(-13,-14);x.quadraticCurveTo(-24,-14,-24,0);x.quadraticCurveTo(-24,13,-13,13);x.closePath();x.fillStyle='#fff';x.fill();x.lineWidth=3;x.strokeStyle=HNINK;x.stroke();
    x.fillStyle=HNINK;for(let d=0;d<4&&k>.1+d*.13;d++){x.beginPath();x.arc(-13.5+d*9,0,3,0,7);x.fill();}x.restore();};
  const hnBg=x=>{let g=x.createLinearGradient(0,0,0,HNSEA);g.addColorStop(0,'#111a42');g.addColorStop(1,'#3a4f95');x.fillStyle=g;x.fillRect(0,0,HNW,HNSEA+20);
    for(const s of hnStar){x.globalAlpha=.45+.4*Math.sin(hn.clock*1.5+s[3]);x.fillStyle='#fff';x.beginPath();x.arc(s[0],s[1],s[2],0,7);x.fill();}x.globalAlpha=1;
    [['#58e0b0',70,.34],['#9b7bff',125,.28],['#5fd0ff',30,.2]].forEach(([c,y,a],k)=>{x.globalAlpha=a;x.fillStyle=c;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(i*40,y+Math.sin(i*.5+hn.clock*.35+k*2)*22);for(let i=20;i>=0;i--)x.lineTo(i*40,y+50+Math.sin(i*.42+hn.clock*.3+k*2+.6)*24);x.fill();});x.globalAlpha=1;
    /* 먼 눈 언덕과 등대 */
    x.fillStyle='#53669f';x.beginPath();x.moveTo(0,HNSEA);for(let i=0;i<=16;i++)x.lineTo(i*50,HNSEA-22-Math.abs(Math.sin(i*1.7))*26);x.lineTo(HNW,HNSEA);x.fill();
    hnPath(x,[[0,HNSEA],[0,330],[50,318],[104,344],[132,HNSEA]],'#eaf4ff',4);hnPath(x,[[38,328],[46,206],[78,206],[86,328]],'#fff',4);hnPath(x,[[41,290],[43,256],[81,256],[83,290]],'#e0405a',3);x.fillStyle='#ffe98a';x.fillRect(48,180,28,26);x.strokeStyle=HNINK;x.lineWidth=4;x.strokeRect(48,180,28,26);hnPath(x,[[40,180],[62,156],[84,180]],'#e0405a',4);};
  const hnDraw=()=>{const x=hnX,TT=192;hnBg(x);
    /* 등대 불빛 → 네모 과녁. 네모 폭 = 판정 폭이라 빙하 가운데(봉우리)가 네모 안이면 맞는다. 점선 위 = 큰 빙하(파·솔), 아래 = 작은 빙하(도·미). 박자마다 테두리가 살짝 굵어진다 */
    const li=hn.lit>0?.3:0,L=HNT-HNR,W=HNR*2,TH=HNSEA+4,TM=(TT+TH)/2;x.fillStyle=`rgba(255,233,138,${.17+li*.4})`;x.beginPath();x.moveTo(76,186);x.lineTo(L,TT);x.lineTo(L,TH);x.lineTo(76,202);x.fill();
    x.fillStyle=`rgba(190,180,255,${.4+li})`;x.fillRect(L,TT,W,TM-TT);x.fillStyle=`rgba(150,232,250,${.4+li})`;x.fillRect(L,TM,W,TH-TM);
    for(const b of hn.ice)if(b.x<HNW+80)hnIce(x,b);
    const g=x.createLinearGradient(0,HNSEA,0,HNH);g.addColorStop(0,'#3b86c9');g.addColorStop(1,'#1b4480');x.fillStyle=g;x.beginPath();x.moveTo(0,HNH);for(let i=0;i<=40;i++)x.lineTo(i*20,HNSEA+4+Math.sin(i*.9+hn.clock*2.2)*4);x.lineTo(HNW,HNH);x.fill();
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=4;x.lineCap='round';x.beginPath();for(let i=0;i<12;i++){const wx=((i*137-hn.clock*(20+i%3*8))%860+860)%860-30,wy=HNSEA+34+(i*53)%170;x.moveTo(wx,wy);x.quadraticCurveTo(wx+16,wy-7,wx+32,wy);}x.stroke();
    const tc=hn.bad>0?'#ff5a5a':'#ffd23f';x.lineJoin='round';x.beginPath();x.roundRect(L,TT,W,TH-TT,8);x.lineWidth=10;x.strokeStyle=HNINK;x.stroke();x.lineWidth=5+hn.pulse*4;x.strokeStyle=tc;x.stroke();
    x.lineCap='butt';x.setLineDash([13,9]);x.beginPath();x.moveTo(L+6,TM);x.lineTo(L+W-5,TM);x.lineWidth=8;x.strokeStyle='rgba(27,26,23,.55)';x.stroke();x.lineWidth=4;x.strokeStyle=tc;x.stroke();x.setLineDash([]);
    if(hn.pg){const w=470+hn.fw*54;hnPath(x,[[468,530],[480,514],[w+12,514],[w+26,530],[w+6,552],[486,552]],'#eefaff');for(let i=0;i<hn.pg;i++)hnPeng(x,i);
      for(const p of hn.bye){const q=Math.max(0,(p.k-HNBYE)/HNOUT),dx=q*q*90;hnPeng(x,p.i,dx,1-q);hnDots(x,p.i,p.k,dx,1-q);}
      if(hn.over)for(let i=0;i<hn.pg;i++)hnDots(x,i,hn.clock-hn.endAt-i*.08);}
    hnCat(x);
    for(const f of hn.fx){x.globalAlpha=Math.min(1,f.l*2);if(f.note){x.font=`bold ${54*(f.s||1)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=7;x.lineJoin='round';x.strokeStyle=HNINK;const nx=f.x+Math.sin(f.l*7)*8;x.strokeText(f.nt>1?'♫':'♪',nx,f.y);x.fillStyle=['#8fe3f7','#a6f2b4','#c4bfff','#ffb3d3'][f.nt];x.fillText(f.nt>1?'♫':'♪',nx,f.y);}else{x.fillStyle='#fff3a8';x.beginPath();x.arc(f.x,f.y,6,0,7);x.fill();}}x.globalAlpha=1;
    /* 하트와 점수 */
    for(let i=0;i<3;i++){x.save();x.translate(HNW-38-i*48,40);x.scale(1.25,1.25);x.beginPath();x.moveTo(0,13);x.bezierCurveTo(-24,-4,-12,-20,0,-8);x.bezierCurveTo(12,-20,24,-4,0,13);x.fillStyle=i<hn.hp?'#ff4d6d':'rgba(255,255,255,.18)';x.fill();x.lineWidth=3;x.strokeStyle=HNINK;x.stroke();x.restore();}
    x.font='58px Jua,sans-serif';x.textAlign='left';x.textBaseline='middle';x.lineWidth=9;x.lineJoin='round';x.strokeStyle=HNINK;x.strokeText(hn.n,22,46);x.fillStyle='#fff';x.fillText(hn.n,22,46);
    if(hn.bad>0){x.fillStyle=`rgba(255,60,60,${hn.bad*.45})`;x.fillRect(0,0,HNW,HNH);}
    if(!hn.on){x.fillStyle='rgba(17,20,45,.6)';x.fillRect(0,96,HNW,80);x.fillStyle='#fff';x.font='38px Jua,sans-serif';x.textAlign='center';x.fillText(hn.over?LT('판을 누르면 다시 해요','Tap the board to play again'):LT('판을 누르면 시작해요','Tap the board to start'),HNW/2,138);}};
  let hnPrev=0;
  const hnLoop=ts=>{requestAnimationFrame(hnLoop);if($('#v-horn').hidden){hnPrev=0;return;}
    if(!hnCv.width||Math.abs(hnCv.getBoundingClientRect().width*HNDPR()-hnCv.width)>2)hnFit();
    const dt=Math.max(0,Math.min(.04,hnPrev?(ts-hnPrev)/1000:0));hnPrev=ts;hn.clock+=dt;
    for(const k of ['toot','bad','lit'])if(hn[k]>0)hn[k]-=dt;
    hn.pulse=Math.max(0,hn.pulse-dt*4);if(hn.sing>0)hn.sing-=dt;
    for(const p of hn.bye)p.k+=dt;hn.bye=hn.bye.filter(p=>p.k<HNBYE+HNOUT);
    /* 얼음판은 서 있는 펭귄 수에 맞춰 부드럽게 늘고 준다 */
    hn.fw+=(Math.max(hn.pg,...hn.bye.filter(p=>p.k<HNBYE+HNOUT*.5).map(p=>p.i+1))-hn.fw)*Math.min(1,dt*7);
    for(const e of hn.echo){e.t-=dt;if(e.t<=0){hn.sing=.16;hn.fx.push({note:1,nt:e.nt,s:.7,x:504+Math.floor(Math.random()*hn.pg)*54,y:436,vx:10+Math.random()*30,l:.8});}}hn.echo=hn.echo.filter(e=>e.t>0);
    for(const f of hn.fx){f.l-=dt;f.x+=f.vx*dt;f.y+=(f.note?-130:f.vy)*dt;}hn.fx=hn.fx.filter(f=>f.l>0);
    if(hn.on){hn.song+=dt;while(hn.end-hn.song<(HNIN-HNT)/hn.v)hnSpawn();
      /* 새 속도에는 그 마디가 과녁에 닿기 전까지 천천히 맞춘다(빙하가 뒤로 가지 않게) */
      if(hn.goalT>dt){hn.v+=(hn.goal-hn.v)*dt/hn.goalT;hn.goalT-=dt;}else hn.v=hn.goal;
      /* 반주는 0.1초 앞서 예약해서 화면이 잠깐 느려도 박자가 고르다 */
      for(const b of hn.bars)while(b.i<b.tot*2&&b.t+b.i*b.beat/2<hn.song+.1){hnBand(b.i,b,b.t+b.i*b.beat/2-hn.song);b.i++;}
      for(const b of hn.bars){const q=(hn.song-b.t)/b.beat;if(q>=0&&q<b.tot&&q%1<dt/b.beat)hn.pulse=1;}
      hn.bars=hn.bars.filter(b=>hn.song<b.t+b.beat*b.tot+.1);
      for(const b of hn.ice){b.x=HNT+(b.t-hn.song)*hn.v;b.k+=dt;if(hn.on&&!b.s&&b.x<HNT-HNR)hnBad(b);}
      hn.ice=hn.ice.filter(b=>b.x>-80);}
    hnDraw();};
  requestAnimationFrame(hnLoop);
  /* 판: 마우스는 왼쪽/오른쪽 버튼, 손가락은 누른 쪽 */
  hnCv.addEventListener('pointerdown',e=>{e.preventDefault();const r=hnCv.getBoundingClientRect();hnPress(e.pointerType==='mouse'?(e.button===2?1:0):(e.clientX<r.left+r.width/2?0:1));});
  hnCv.addEventListener('contextmenu',e=>e.preventDefault());
  const hnBtn=(b,on)=>b.classList.toggle('on',on);
  [['#hnL',0],['#hnR',1]].forEach(([id,big])=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();hnBtn(b,true);hnPress(e.pointerType==='mouse'&&e.button===2?1:big);});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>hnBtn(b,false));b.addEventListener('contextmenu',e=>e.preventDefault());});
  const HNKEY={ArrowLeft:0,a:0,A:0,ArrowRight:1,d:1,D:1};
  window.addEventListener('keydown',e=>{if($('#v-horn').hidden)return;
    if(e.key in HNKEY){e.preventDefault();if(e.repeat)return;hnBtn($(HNKEY[e.key]?'#hnR':'#hnL'),true);hnPress(HNKEY[e.key]);}
    else if(e.key===' '&&!hn.on&&e.target.tagName!=='BUTTON'){e.preventDefault();hnStart();}});
  window.addEventListener('keyup',e=>{if(e.key in HNKEY)hnBtn($(HNKEY[e.key]?'#hnR':'#hnL'),false);});
  $('#hnGo').onclick=hnStart;
  ENTER.horn=()=>{hnFit();hnPaint();hnSay();};
  hnPaint();hnSay();

