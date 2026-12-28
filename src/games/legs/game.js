  /* ===== 솔캣 다리 저려 =====
     3D 균형 잡기. 라이브러리 없이 WebGL로 공·원기둥·원뿔·상자만 그린다. 기획과 숫자: tools/specs/legs.md
     캔버스 두 장: #lgGl = 3D 장면, #lgCv = 글·기울기 판(논리 크기 800×LGH, 기본 1074)과 입력.
     규칙(lgPhys): a = 기울기(-1~1, 1이면 넘어짐), u = 손가락 힘(-1~1). a'' = G·a + 6u - .9a' + 밀림. |a|가 초록 반폭 안일 때만 x(0~1)가 는다.
     카메라는 늘 +z 쪽이라 화면의 왼쪽·오른쪽과 a·u의 부호가 갈 때도 올 때도 같다.
     lg.ph: ready(누르기 기다림) → rise → go → kitchen → back → sit → won. 넘어지면 down 뒤에 lg.leg로 돌아가고, 세 번째면 lost */
  S.legs=Object.assign({lv:1,best:0,stars:{}},S.legs||{});
  const lgCv=$('#lgCv'),lgX=lgCv.getContext('2d'),lgGl=$('#lgGl'),LGW=800,LGINK='#1b1a17';let LGH=1074;/* 폰은 화면 높이에 맞춰 더 길다(lgFit) */
  /* [시작 단계, 편도(초), G, 찌릿 간격(초), 밀리는 세기, 초록 반폭, 귤(편도)] */
  const LGLV=[[1,8,1.2,3.4,.65,.38,0],[3,9,1.25,3.3,.7,.37,1],[6,10,1.4,3.1,.85,.35,2],[10,11,1.6,2.9,1,.33,2],[15,11,1.75,2.7,1.1,.32,3]];
  const LGA=6,LGD=.9,LGTRAY=1.18,LGWARN=.6,LGSPD=1.5,LGFALL=3,LGWAIT=.8,LGTILT=.95,LGDOWN=2.4;
  const lgRow=()=>LGLV.filter(r=>r[0]<=S.legs.lv).pop(),lgDist=()=>lgRow()[1]*LGSPD;
  const lg={ph:'ready',leg:'go',t:0,x:0,a:0,v:0,u:0,ptr:null,px:0,py:0,ox:0,key:0,falls:0,juice:100,next:2,warn:0,dir:1,slip:0,gy:[],ok:false,ease:false,okT:0,walk:0,step:0,amp:0,clock:0,stars:0,fd:1,cx:0,cry:'',mess:0,clk:0,ct:0,loose:[],drop:[],turn:0,note:null,nt:0,say:''};
  const lgSay=(ko,en,s=1.6)=>{lg.note=[ko,en];lg.nt=s;};
  /* 길 위의 귤: 가는 길, 오는 길마다 새로 놓는다. 시작과 끝 가까이에는 없다 */
  const lgOranges=()=>{const n=lgRow()[6];lg.gy=Array.from({length:n},(_,i)=>({p:.2+.62*(i+.2+Math.random()*.6)/n,s:Math.random()<.5?-1:1,hit:0}));};
  /* 방 안 물건(lg.loose): 넘어지면 가까운 것부터 차례로 와장창 넘어지고, 솔캣이 일어나면 제자리로 돌아온다.
     k = 모양, h = 반지름(옆, 위), o = 밀린 거리, r = 구른 각도, d = 넘어질 때까지 남은 시간 */
  const LGCUSH=['#5aa9e6','#ffd23f','#7fc96b','#e4577b'];
  const lgProps=()=>{lg.loose=[];const d=lgDist(),e=-d-2.6,add=(k,x,y,z,h,c)=>lg.loose.push({k,c,x,y,z,h,o:[0,0,0],v:null,r:0,d:0,s:1,hit:0});
    for(let z=-3.2,n=0;z>-d-.5;z-=6,n++){for(let i=0;i<4;i++)add('c',-3.05,i*.22,z,[.1,0],LGCUSH[(i+n)%4]);
      add('t',3.1,.5,z-1.6,[.75,.46]);for(const [a,b,h] of [[-.2,.1,.7],[.2,.05,.7],[0,-.25,.7],[0,0,.93]])add('o',3.1+a,h,z-1.6+b,[.17,.15]);
      if(z-3>-d-.9){add('b',-3.35,.4,z-3,[.4,.4],'#c98a52');add('v',-3.35,1.08,z-3.3,[.16,.27],'#8ec5ff');for(let i=0;i<3;i++)add('w',-3.35,.88+i*.13,z-2.65,[.2,.07],['#ff8a70','#fff3dc','#7fc6b5'][i]);}
      if(z-4.4>-d-.9)for(let i=0;i<3;i++)add('b',3.3,.24+i*.46,z-4.4,[.32-i*.05,.23],LGCUSH[(i+n+1)%4]);}
    for(let z=-3.1,n=0;z>e+1.4;z-=3.4,n++)for(const q of [-1,1])add('f',3.88*q,2.05,z,[.04,.36],LGCUSH[(n+(q>0?2:0))%4]);
    add('p',-1.5,1.45,e+.75,[.38,.28],'#ff8a70');add('v',1.6,1.46,e+.75,[.2,.27],'#8ec5ff');for(let i=0;i<5;i++)add('w',-1.2+i*.6,3.23,e+.45,[.22,.08],['#ff8a70','#fff3dc','#7fc6b5','#ffd23f','#8ec5ff'][i]);};
  const lgCrash=()=>{const z=lgZ();lg.mess=1;lg.clk=0;lg.ct=0;for(const o of lg.loose){o.d=.15+Math.min(.65,Math.abs(o.z-z)*.06)+Math.random()*.12;o.v=null;o.hit=0;o.s=Math.random()<.5?-1:1;}};
  const lgTumble=(o,dt)=>{if(!o.v){if((o.d-=dt)>0)return;const big=o.k==='t';o.v=[(o.x>2?-1:o.x<-2?1:Math.sign(o.x+.01)*.6)*(.3+Math.random()*(big?.5:1.5)),(big?2.6:1.4)+Math.random()*(big?.8:2.4),(Math.random()-.4)*2.2];if(o.k==='f')o.v[1]=.4;if(o.x<2&&o.x>-2)o.v[2]=.8+Math.random()*1.2;}
    o.v[1]-=9*dt;for(let i=0;i<3;i++)o.o[i]+=o.v[i]*dt;const sn=Math.abs(Math.sin(o.r)),cs=Math.cos(o.r),fl=o.h[0]*sn+(o.k==='t'&&cs<0?-.05*cs:o.h[1]*Math.abs(cs))-o.y;
    if(o.o[1]<fl){o.o[1]=fl;if(!o.hit){o.hit=1;lgClink(o);if(lg.drop.length<30)lg.drop.push({c:'#fffaf0',x:o.x+o.o[0],y:.15,z:o.z+o.o[2],v:[Math.random()-.5,1.4,.4],t:.4});}o.v[1]*=-.4;o.v[0]*=.8;o.v[2]*=.8;}
    /* 상은 뒤집히고, 나머지는 구르다가 네모난 자세로 멈춘다 */
    if(o.k==='t')o.r+=(Math.PI*o.s-o.r)*Math.min(1,dt*4);else if(o.k!=='c'){o.r-=(o.v[0]+o.s*Math.abs(o.v[2]))*dt*2.6;if(o.hit&&o.k!=='o'){const q=Math.round(o.r/(Math.PI/2))*Math.PI/2;o.r+=(q-o.r)*Math.min(1,dt*6);}}
    /* 벽을 뚫지 않고, 솔캣과 카메라 앞은 비켜 간다 */
    const X=o.x+o.o[0],Z=o.z+o.o[2],m=Z>lgZ()-1.3?1.7+o.h[0]*.5:o.h[0]*.5,w=3.8-o.h[0],g=Math.sign(o.x)||1;if(Math.abs(o.x)>2){if(X*g<m){o.o[0]=m*g-o.x;o.v[0]*=-.4;}else if(X*g>w&&o.hit){o.o[0]=w*g-o.x;o.v[0]*=-.4;}}};
  const lgStart=()=>{Object.assign(lg,{ph:'ready',leg:'go',t:0,x:0,a:0,v:0,u:0,falls:0,juice:100,next:2,warn:0,slip:0,ok:false,okT:0,walk:0,step:0,amp:0,stars:0,drop:[],turn:0,nt:0,mess:0});lg.ease=!S.legs.best;lgOranges();lgProps();lgPaint();};
  const lgGo=lv=>{S.legs.lv=lv;save();lgStart();};
  const lgStars=j=>j>=80?3:j>=50?2:1;
  const lgLean=()=>lg.a*LGTILT;
  const lgZ=()=>-lgDist()*(lg.leg==='back'?1-lg.x:lg.x);
  const lgSplash=n=>{if(lg.leg!=='back')return;for(let i=0;i<n&&lg.drop.length<24;i++)lg.drop.push({x:-lg.a*-1+(Math.random()-.5)*.7,y:1.6,z:lgZ()+.7,v:[Math.sign(lg.a)*(.4+Math.random()),1+Math.random()*1.4,Math.random()],t:0});};
  const lgPush=(d,f)=>{lg.v+=d*f;lgSplash(2);};
  const lgFall=()=>{lg.falls++;lg.fd=Math.sign(lg.a)||1;lg.ph='down';lg.t=0;lg.warn=0;lg.nt=0;lgSplash(10);if(lg.leg==='back')lg.juice=Math.max(0,lg.juice-25);
    lgCrash();lgThud();lgPaint();};
  const lgWin=()=>{const lv=S.legs.lv;lg.ph='won';lg.t=0;lg.stars=lgStars(lg.juice);S.legs.stars[lv]=Math.max(S.legs.stars[lv]||0,lg.stars);
    if(lv>S.legs.best){S.legs.best=lv;toast(LT(`🥛 ${lv}단계 식혜 배달 성공!`,`🥛 Stage ${lv} delivered!`));}S.legs.lv=lv+1;save();sfx('perfect');lgPaint();};
  /* 균형 한 걸음 */
  const lgPhys=dt=>{const [,L,G0,ti,tf,gw]=lgRow(),G=G0*(lg.leg==='back'?LGTRAY:1);
    const want=lg.ptr!=null?Math.max(-1,Math.min(1,(lg.px-lg.ox)/(LGW*.2))):lg.key*.8,sp=(lg.ptr!=null?14:5)*dt;lg.u+=Math.max(-sp,Math.min(sp,want-lg.u));
    if(lg.warn>0){lg.warn-=dt;if(lg.warn<=0){lg.warn=0;lgPush(lg.dir,tf*(.8+Math.random()*.4));lg.next=ti*(.7+Math.random()*.6)-LGWARN;}}
    else if(!lg.ease&&(lg.next-=dt)<=0){lg.warn=LGWARN;lg.dir=Math.random()<.5?-1:1;lgZap();}
    lg.v+=(G*lg.a+LGA*lg.u-LGD*lg.v+(Math.random()-.5))*dt;lg.a+=lg.v*dt;
    lg.ok=Math.abs(lg.a)<gw;
    if(lg.ok){lg.x=Math.min(1,lg.x+dt/L);lg.okT+=dt;lg.walk+=dt*6.3;if(lg.walk/Math.PI>lg.step+1){lg.step++;lgMeow();}}
    /* 첫 판 연습: 초록 칸에 1초 들어갈 때까지는 넘어지지 않는다 */
    if(lg.ease){if(Math.abs(lg.a)>.92){lg.a=Math.sign(lg.a)*.92;lg.v=0;}if(lg.okT>1){lg.ease=false;lg.next=2.4;}}
    for(const g of lg.gy)if(!g.hit&&lg.x>=g.p){g.hit=.001;lgPush(g.s,tf*.9);lgSay('앗, 귤이다!','Oops, a tangerine!',1);}
    if(lg.leg==='back'){const n=Math.max(0,Math.abs(lg.a)-gw)*16*dt+Math.max(0,Math.abs(lg.v)-1.2)*5*dt;lg.juice=Math.max(0,lg.juice-n);if(n>0&&Math.random()<n*2)lgSplash(1);}
    if(Math.abs(lg.a)>=1){lg.a=Math.sign(lg.a);lgFall();return;}
    if(lg.x>=1){lg.t=0;if(lg.leg==='go'){lg.ph='kitchen';sfx('good');}else lg.ph='sit';lg.warn=0;lgPaint();}};
  const lgStep=dt=>{lg.clock+=dt;lg.t+=dt;lg.nt=Math.max(0,lg.nt-dt);const on=lg.ph==='go'||lg.ph==='back';
    if(on)lgPhys(dt);
    else if(lg.ph!=='down'){const k=Math.exp(-dt*7);lg.a*=k;lg.v=0;lg.u*=k;}
    if(lg.ph==='rise'&&lg.t>1.1){lg.ph='go';lg.t=0;lg.a=(Math.random()<.5?-1:1)*.12;lgPaint();}
    else if(lg.ph==='kitchen'&&lg.t>1.8){lg.leg='back';lg.ph='back';lg.x=0;lg.t=0;lg.turn=1;lg.next=2;lgOranges();lgPaint();}
    else if(lg.ph==='sit'&&lg.t>1.5)lgWin();
    else if(lg.ph==='down'&&lg.t>LGDOWN){if(lg.falls>=LGFALL){lg.ph='lost';lg.t=0;sfx('end');}else{lg.ph=lg.leg;lg.a=lg.v=lg.u=0;lg.ox=lg.px;lg.next=2;}lgPaint();}
    if(lg.ph==='kitchen')lg.turn=Math.max(0,Math.min(1,(lg.t-.7)/.7));
    lg.cx+=((lg.ph==='lost'||lg.ph==='down'&&(lg.t<LGDOWN-.4||lg.falls>=LGFALL)?lg.fd*.8:lg.ph==='ready'?-.75:lg.ph==='won'?-.4:0)-lg.cx)*Math.min(1,dt*6);
    lg.amp+=((on&&lg.ok||lg.ph==='kitchen'&&lg.t<.3?1:0)-lg.amp)*Math.min(1,dt*9);
    for(const g of lg.gy)if(g.hit)g.hit+=dt;
    const cr=lg.ph==='down'||lg.ph==='lost';lg.ct=Math.max(0,lg.ct-dt);if(!cr)lg.mess*=Math.exp(-dt*4);
    for(const o of lg.loose)if(cr)lgTumble(o,dt);else if(o.v){const k=Math.exp(-dt*5);for(let i=0;i<3;i++)o.o[i]*=k;o.r*=k;if(Math.hypot(...o.o)<.01){o.o=[0,0,0];o.r=0;o.v=null;}}
    for(const d of lg.drop){d.t+=dt;d.v[1]-=8*dt;d.x+=d.v[0]*dt;d.y=Math.max(.02,d.y+d.v[1]*dt);d.z+=d.y>.03?d.v[2]*dt:0;}lg.drop=lg.drop.filter(d=>d.t<1.2);};
  /* ---- 소리: 걸을 때마다 고양이 울음 한 번 ---- */
  const lgBell=(f,t,v=.13)=>{for(const [m,a,d] of [[1,v,.22],[3,v*.16,.08],[5.4,v*.05,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  /* 울음: [길이(초), [[시간 비율, 음높이 배, 입 모양 F1, F2, 크기], …]]. 톱니파를 입 모양 필터 두 개에 통과시킨다 */
  const LGCRY={야옹:[.44,[[0,.8,300,2300,0],[.12,1,480,2150,.8],[.35,1.22,900,1550,1],[.65,1.05,620,950,.8],[.88,.82,380,780,.35],[1,.74,320,740,0]]],
    냥:[.27,[[0,.9,260,1900,0],[.16,1,300,2150,.5],[.42,1.2,920,1750,1],[.72,1.1,700,1500,.65],[1,.98,320,1350,0]]],
    웅냥:[.47,[[0,.66,300,720,0],[.12,.7,320,760,.55],[.36,.72,320,800,.5],[.46,.95,300,2050,.5],[.66,1.22,920,1750,1],[.84,1.1,680,1480,.6],[1,.98,320,1350,0]]],
    먀:[.2,[[0,.95,280,1500,0],[.2,1.05,420,2000,.7],[.55,1.28,900,1700,1],[1,1.36,820,1600,0]]]};
  /* 한 걸음에 한 번, 바로 앞과 다른 울음을 아무거나 */
  const lgMeow=()=>{const L=Object.keys(LGCRY).filter(k=>k!==lg.cry);lg.cry=L[Math.floor(Math.random()*L.length)];if(!cAudio())return;
    const [d,K]=LGCRY[lg.cry],c=cAC,t=c.currentTime+.01,f=580*(.93+Math.random()*.14),o=c.createOscillator(),g=c.createGain(),w=c.createOscillator(),wg=c.createGain();o.type='sawtooth';w.frequency.value=9;wg.gain.value=f*.01;w.connect(wg);wg.connect(o.frequency);
    const fl=(type,q,a)=>{const b=c.createBiquadFilter(),e=c.createGain();b.type=type;b.Q.value=q;e.gain.value=a;o.connect(b);b.connect(e);e.connect(g);return b;},F=[[fl('bandpass',5,1),2],[fl('bandpass',7,.75),3]];fl('lowpass',1,.22).frequency.value=f*1.6;
    K.forEach((q,i)=>{const at=t+q[0]*d,m=i?'linearRampToValueAtTime':'setValueAtTime';o.frequency[m](f*q[1],at);for(const [b,n] of F)b.frequency[m](q[n]*1.05,at);g.gain[m](q[4]*.42,at);});
    g.connect(c.destination);for(const n of [o,w]){n.start(t);n.stop(t+d+.02);}};
  const lgZap=()=>{if(!cAudio())return;for(let i=0;i<5;i++)tone(i%2?740:622,cAC.currentTime+i*.05,.05,'triangle',.1);};
  const lgThud=()=>{if(!cAudio())return;const t=cAC.currentTime;tone(220,t,.28,'sine',.3,85);[659.25,523.25,392].forEach((f,i)=>lgBell(f,t+.22+i*.13,.09));};
  /* 물건이 바닥에 닿는 순간마다 한 소리: 상은 쿵, 냄비와 그릇은 댕그랑, 액자와 상자는 딱 */
  const lgClink=o=>{if(lg.clk>17||lg.ct>0||!cAudio())return;lg.clk++;lg.ct=.035;const t=cAC.currentTime,q=.85+Math.random()*.3,v=1/(1+Math.abs(o.z-lgZ())*.09);
    if(o.k==='t')tone(150*q,t,.2,'triangle',.26*v,70);else if(o.k==='p'||o.k==='w'||o.k==='v'){const f=(o.k==='p'?620:1250)*q;for(const [m,a] of [[1,.1],[2.76,.05],[5.4,.022]]){tone(f*m,t,.3/Math.sqrt(m),'sine',a*v);tone(f*m*1.02,t+.09,.16/Math.sqrt(m),'sine',a*v*.5);}}
    else if(o.k==='o'||o.k==='c')tone(230*q,t,.08,'sine',.12*v,120);else{tone(480*q,t,.06,'triangle',.2*v,260);tone(420*q,t+.07,.05,'triangle',.1*v,240);}};
  /* ---- 글 ---- */
  const lgPaint=()=>{const T=S.legs,lv=lg.ph==='won'?T.lv-1:T.lv,left=LGFALL-lg.falls;$('#lgScore').textContent=lv;$('#lgBestLine').textContent=T.best?LT(`최고 ${T.best}단계까지 다녀왔어요`,`Best: ${T.best} cleared`):'';
    const m=lg.ph==='won'?LT(`식혜를 ${Math.round(lg.juice)}% 남겨 왔어요! 별 ${lg.stars}개예요.`,`${Math.round(lg.juice)}% of the drink made it! ${lg.stars} ${lg.stars===1?'star':'stars'}.`)
      :lg.ph==='lost'?LT('다리가 너무 저려요. 조금 쉬었다가 같은 단계를 다시 해 봐요.','Those legs are too sleepy. Rest a bit and try this stage again.')
      :lg.ph==='ready'?LT('솔캣이 일어나려고 해요. 화면을 눌러 시작해요.','Solcat is about to stand up. Press the picture to start.')
      :lg.leg==='go'?LT(`부엌까지 걸어가요. ${left}번 넘어지면 다시 해요.`,`Walk to the kitchen. ${left===1?'One more fall':left+' falls'} and you start over.`)
      :LT(`식혜를 들고 방석으로 돌아가요. 많이 남길수록 별이 많아요.`,`Carry the drink back to the cushion. Spill less for more stars.`);
    $('#lgMsg').textContent=m;$('#lgPrev').disabled=T.lv<=1;$('#lgNext').disabled=T.lv>T.best;lgCv.setAttribute('aria-label',LT(`${lv}단계. `,`Stage ${lv}. `)+m);};
  LANGCB.push(()=>lgPaint());
  /* ---- 3D: 모양(회전체와 상자)은 한 번 만들어 두고 크기·자리만 바꿔 그린다. 검은 테두리 = 살짝 부풀린 뒷면 ---- */
  let lgKeep=null,lgG=null,lgU=null,lgM=null,lgBad=false,lgLoc=null;
  const lgInit=()=>{const g=lgGl.getContext('webgl',{antialias:true,alpha:false});if(!g){lgBad=true;return;}
    const P=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,'precision mediump float;attribute vec3 p,n,s;uniform highp mat4 V,M;uniform mediump float o;varying vec3 N;void main(){vec4 w=M*vec4(p,1.);w.xyz+=normalize(mat3(M)*s)*o;N=mat3(M)*n;gl_Position=V*w;}'],
      [g.FRAGMENT_SHADER,'precision mediump float;varying vec3 N;uniform vec4 C;uniform mediump float o;void main(){float d=dot(normalize(N),vec3(-.42,.75,.51));float k=d>.25?1.:(d>-.25?.87:.74);gl_FragColor=o>0.?vec4(.106,.102,.09,1.):vec4(C.rgb*(C.a>1.?1.:k),1.);}']]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(P,h);}
    g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){lgBad=true;return;}g.useProgram(P);lgU={};for(const k of ['V','M','o','C'])lgU[k]=g.getUniformLocation(P,k);lgLoc=['p','n','s'].map(k=>g.getAttribLocation(P,k));
    const mk=a=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.STATIC_DRAW);return {b,n:a.length/9};};
    const rev=(pr,seg)=>{const o=[],pt=(i,j)=>{const [r,y,nr,ny]=pr[i],a=j/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return [r*c,y,r*s,nr*c,ny,nr*s,nr*c,ny,nr*s];};
      for(let i=0;i<pr.length-1;i++)for(let j=0;j<seg;j++){const A=pt(i,j),B=pt(i+1,j),C=pt(i+1,j+1),D=pt(i,j+1);if(pr[i+1][0])o.push(...A,...B,...C);if(pr[i][0])o.push(...A,...C,...D);}return mk(o);};
    const ball=(r,seg)=>rev(Array.from({length:r+1},(_,i)=>{const a=-Math.PI/2+i/r*Math.PI,c=i%r?Math.cos(a):0;return [c,Math.sin(a),c,Math.sin(a)];}),seg);
    const bx=[];for(let q=0;q<3;q++)for(const s of [-1,1]){const f=(u,v)=>{const p=[0,0,0],n=[0,0,0];p[q]=s;p[(q+1)%3]=u*s;p[(q+2)%3]=v;n[q]=s;return [...p,...n,...p];};bx.push(...f(-1,-1),...f(1,-1),...f(1,1),...f(-1,-1),...f(1,1),...f(-1,1));}
    lgM={ball:ball(10,16),dot:ball(6,10),cyl:rev([[0,-1,0,-1],[1,-1,0,-1],[1,-1,1,0],[1,1,1,0],[1,1,0,1],[0,1,0,1]],14),con:rev([[0,-1,0,-1],[1,-1,.3,-1],[1,-1,.9,.4],[0,1,.9,.4]],12),box:mk(bx)};lgG=g;};
  lgGl.addEventListener('webglcontextlost',e=>{e.preventDefault();lgG=null;});lgGl.addEventListener('webglcontextrestored',lgInit);
  const lgMul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return r;};
  const lgT=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],lgS=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
  const lgRx=a=>{const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},lgRy=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},lgRz=a=>{const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];};
  const lgCh=(...m)=>m.reduce(lgMul),lgHex={},lgRgb=h=>lgHex[h]||(lgHex[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
  let lgQ=[],lgV=null;
  /* 그릴 것 하나: 모양, 자리, 색, 테두리 두께(0이면 없음), 명암 없음 */
  const lgPut=(m,M,c,o=.022,flat=0)=>lgQ.push([lgM[m],M,lgRgb(c),o,flat]);
  const lgAt=(m,x,y,z,a,b,c,col,o,flat)=>lgPut(m,lgMul(lgT(x,y,z),lgS(a,b,c)),col,o,flat);
  const lgCam=(ex,ey,ez,tx,ty,tz)=>{let z=[ex-tx,ey-ty,ez-tz],l=Math.hypot(...z);z=z.map(v=>v/l);l=Math.hypot(z[2],z[0]);const x=[z[2]/l,0,-z[0]/l],y=[z[1]*x[2],z[2]*x[0]-z[0]*x[2],-z[1]*x[0]],d=v=>-(v[0]*ex+v[1]*ey+v[2]*ez),f=1/Math.tan(.43)*1074/LGH*(1+Math.min(.12,(LGH/1074-1)*.3)),n=.3,r=50;
    return lgMul([f*LGH/LGW,0,0,0,0,f,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0],[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1]);};
  /* 3D 자리 → #lgCv 좌표 */
  const lgPr=(x,y,z)=>{const v=lgV,w=v[3]*x+v[7]*y+v[11]*z+v[15];return [(1+(v[0]*x+v[4]*y+v[8]*z+v[12])/w)*LGW/2,(1-(v[1]*x+v[5]*y+v[9]*z+v[13])/w)*LGH/2];};
  const lgCushion=(M,c,s=1)=>{lgPut('ball',lgCh(M,lgT(0,.11,0),lgS(.62*s,.13,.62*s)),c);lgPut('dot',lgCh(M,lgT(0,.24,0),lgS(.07,.03,.07)),'#fff3dc',.01);};
  const lgOrange=(M,s=.17)=>{lgPut('ball',lgCh(M,lgS(s,s*.88,s)),'#ff9a2e');lgPut('dot',lgCh(M,lgT(0,s*.88,0),lgS(.045,.03,.045)),'#3da35d',.008);};
  const lgRoom=()=>{const d=lgDist(),e=-d-2.6,c=(5+e)/2,h=(5-e)/2;
    lgAt('box',0,-.05,c,4,.05,h,'#f0cf96',0);for(let z=4;z>e;z-=1.9)lgAt('box',0,.004,z,4,.004,.03,'#cfa468',0);for(const x of [-1.35,1.35])lgAt('box',x,.005,c,.03,.004,h,'#cfa468',0);
    for(const s of [-1,1]){lgAt('box',4*s,1.7,c,.06,1.8,h,s<0?'#fff6e4':'#fff1d6',0,1);lgAt('box',3.93*s,.25,c,.05,.25,h,'#c98a52',0,1);
      for(let z=-1.4;z>e+1;z-=3.4){const W=lgCh(lgT(0,1.75,z),lgRx(lg.mess*.07*Math.sin(z*5))),b=(x,y,q,a,b,c,col,o)=>lgPut('box',lgCh(W,lgT(x*s,y,q),lgS(a,b,c)),col,o,!o);b(3.9,0,0,.05,.8,1,'#c98a52',.022);b(3.86,0,0,.05,.68,.88,s<0?'#bfe8ff':'#fffaf0',0);for(const k of [-.3,.3])b(3.8,0,k,.03,.68,.03,'#c98a52',0);b(3.8,0,0,.03,.03,.88,'#c98a52',0);}}
    lgAt('box',0,1.7,e,4,1.8,.06,'#ffe3b0',0);
    /* 천장: 나무 보와 전등 (긴 폰 화면에서 보인다) */
    if(LGH>1300)for(let z=-3,q=-2.3;z>e+1;z-=4,q=-q){lgAt('box',0,4.75,z,4,.14,.14,'#d9a066',0,1);const L=lgCh(lgT(q,4.7,z),lgRz(Math.sin(lg.clock*8+z)*.7*lg.mess+Math.sin(lg.clock*1.3+z)*.03));lgPut('cyl',lgCh(L,lgT(0,-.25,0),lgS(.02,.25,.02)),LGINK,0);lgPut('con',lgCh(L,lgT(0,-.55,0),lgS(.42,.16,.42)),'#ff8a70');lgPut('dot',lgCh(L,lgT(0,-.7,0),lgS(.14,.12,.14)),'#fff27a');}
    /* 부엌 */
    const z=e+.75;lgAt('box',0,.55,z,2.2,.55,.45,'#7fc6b5');lgAt('box',0,1.13,z,2.3,.06,.52,'#fff8ea');for(const x of [-1.4,0,1.4])lgAt('box',x,.55,z+.46,.55,.38,.03,'#a5dccf');
    lgPut('box',lgCh(lgT(0,2.75,e+.3),lgRz(lg.mess*.13),lgS(1.7,.4,.25)),'#e9a35f');
    if(lg.leg==='go'&&!(lg.ph==='kitchen'&&lg.t>.7))lgTray(lgT(0,1.23,z+.1),0);
    /* 강아지: 와장창하면 깜짝 뛴다 */
    const p=lgCh(lgT(2.55,Math.abs(Math.sin(lg.clock*11))*.3*lg.mess,-1.6),lgRy(-.7)),w=(m,x,y,r,a,b,g,col,o)=>lgPut(m,lgCh(p,lgT(x,y,r),lgS(a,b,g)),col,o),br=Math.sin(lg.clock*2)*.012;lgCushion(p,'#8ec5ff');
    w('ball',0,.42+br,0,.46,.25,.36,'#fff3dc');w('ball',-.36,.42,.2,.25,.22,.24,'#fff3dc');w('dot',-.46,.47,.42,.05,.04,.04,'#1b1a17',0);w('ball',-.15,.5,.32,.09,.16,.08,'#c98a52');w('ball',-.55,.5,.1,.09,.16,.08,'#c98a52');w('ball',.42,.5+br,-.1,.16,.09,.09,'#c98a52');};
  const lgThing=o=>{const M=lgCh(lgT(o.x+o.o[0],o.y+o.o[1],o.z+o.o[2]),lgRz(o.r)),[a,h]=o.h,w=(m,x,y,z,p,q,g,c,t,f)=>lgPut(m,lgCh(M,lgT(x,y,z),lgS(p,q,g)),c,t,f);
    if(o.k==='c')lgCushion(M,o.c);else if(o.k==='o')lgOrange(M);
    else if(o.k==='t'){w('cyl',0,0,0,.8,.05,.8,'#b9713f');for(const [x,z] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])w('cyl',x,-.25,z,.06,.23,.06,'#8a5a3a');}
    else if(o.k==='b'){w('box',0,0,0,a,h,a*(a>.38?1.7:1),o.c);if(a>.38)for(const z of [-.34,.34]){w('box',a,0,z,.02,h*.72,.28,'#e9b57c',0);w('dot',a+.03,0,z,.05,.05,.05,'#ffd23f',.01);}}
    else if(o.k==='p'){w('cyl',0,0,0,a,.26,a,o.c);w('cyl',0,.27,0,a*1.04,.03,a*1.04,'#ffb39f');w('dot',0,.34,0,.08,.07,.08,'#ffd23f');for(const x of [-1,1])w('box',x*(a+.06),.08,0,.07,.04,.1,'#ffb39f',.014);}
    else if(o.k==='v'){w('cyl',0,-.04,0,a,h-.04,a,o.c);w('cyl',0,h-.03,0,a*.7,.05,a*.7,'#dff3ff');}
    else if(o.k==='w'){w('cyl',0,0,0,a,h,a,o.c);w('cyl',0,h,0,a*.8,.006,a*.8,'#c9b79a',0,1);}
    else {w('box',0,0,0,.04,h,.3,'#8a5a3a');for(const q of [-1,1]){w('box',q*.035,0,0,.012,h*.78,.22,o.c,0,1);w('dot',q*.05,-.02,0,.01,.12,.12,'#fff3dc',0);}}};
  /* 할머니 고양이. 끝나면 식혜를 받고 기뻐한다 */
  const lgGran=()=>{const end=lg.ph==='sit'||lg.ph==='won',b=end&&lg.ph==='won'?Math.abs(Math.sin(lg.clock*5))*.06:Math.abs(Math.sin(lg.clock*11))*.16*lg.mess,talk=lg.ph==='ready'&&lg.t<2.2||lg.ph==='won'&&lg.t<1.6,eek=lg.mess>.3,M=lgCh(lgT(-1.85,b,-.75),lgRy(.6)),w=(m,x,y,z,a,c,d,col,o,r)=>lgPut(m,r?lgCh(M,lgT(x,y,z),r,lgS(a,c,d)):lgCh(M,lgT(x,y,z),lgS(a,c,d)),col,o),G='#d9d3cb';
    lgCushion(lgT(-1.85,0,-.75),'#7fc96b');w('ball',0,.55,0,.5,.45,.45,'#a98bdc');w('ball',0,.62,.2,.3,.3,.3,'#fff3dc',0);w('ball',0,1.25,0,.46,.4,.4,G);w('ball',0,1.66,-.08,.2,.17,.2,'#f3efe9');
    for(const k of [-1,1]){w('con',.3*k,1.62,0,.15,.16,.1,G,.022,lgRz(-k*.35));w('ball',.42*k,.62,.2,.12,.24,.12,'#a98bdc',.022,lgRx(-.6));w('dot',.16*k,1.27,.37,eek?.05:.07,eek?.07:.018,.03,LGINK,0);w('dot',.28*k,1.15,.31,.07,.045,.05,'#ff9ec4',0);}
    w('dot',0,1.15,.38,.1,.07,.05,'#fff3dc',0);w('dot',0,1.18,.43,.035,.025,.02,'#ff7ba5',0);if(eek||talk&&Math.sin(lg.clock*16)>-.3)w('dot',0,1.085,.4,.045,.045,.03,'#b8433f',0);};
  /* 식혜 쟁반: 컵 속 높이 = 남은 식혜 */
  const lgTray=(M,tilt)=>{const T=lgMul(M,lgRz(tilt)),l=lg.juice/100;lgPut('cyl',lgCh(T,lgS(.6,.035,.42)),'#b9713f');for(const x of [-.26,.26]){lgPut('cyl',lgCh(T,lgT(x,.17,0),lgS(.17,.14,.17)),'#dff3ff');lgPut('cyl',lgCh(T,lgT(x,.312,0),lgS(.145,.004,.145)),'#b9d9ea',0,1);
      if(l>.02){lgPut('cyl',lgCh(T,lgT(x,.317,0),lgRz(-tilt*.6),lgS(.05+.09*l,.006,.05+.09*l)),'#f6d48a',0,1);lgPut('cyl',lgCh(T,lgT(x,.06+.11*l,.03),lgS(.155,.03+.1*l,.155)),'#f6d48a',0,1);}}};
  const lgCat=()=>{const z=lgZ(),dn=lg.ph==='down'||lg.ph==='lost',sit=lg.ph==='ready'?1:lg.ph==='rise'?1-Math.min(1,lg.t/.9):lg.ph==='won'?1:lg.ph==='sit'?Math.min(1,lg.t/.6):0,ss=sit*sit*(3-2*sit),back=lg.leg==='back',tray=back||lg.ph==='kitchen'&&lg.t>.7;
    let k=0;if(dn){const f=lg.ph==='lost'?1:Math.min(1,lg.t/.35),up=lg.ph!=='lost'&&lg.falls<LGFALL?Math.max(0,(lg.t-LGDOWN+.45)/.4):0;k=(f*f)*(1-up);}
    const lean=dn?lg.fd*(LGTILT+(1.38-LGTILT)*k)*(lg.t>LGDOWN-.45&&lg.ph==='down'&&lg.falls<LGFALL?k:1):lgLean(),bump=dn?Math.max(0,Math.sin(Math.min(1,Math.max(0,lg.t-.35)/.35)*Math.PI))*.16+.2*k:0;
    if(dn&&k>.02)lgCushion(lgCh(lgT(lg.fd*.8,0,z),lgS(k*1.35,k*1.5,k*1.2)),'#e4577b');
    const wob=!dn&&(lg.ph==='go'||lg.ph==='back')?Math.sin(lg.clock*17)*.012*(1+(lg.warn>0?3:0)):0;
    const M=lgCh(lgT(dn?lg.fd*-.4*k:0,bump-ss*.32+Math.abs(Math.sin(lg.walk))*.05*lg.amp+(lg.ph==='won'?Math.abs(Math.sin(lg.clock*5))*.05:0),z),lgRz(-lean+wob),lgRy(Math.PI*(1-lg.turn)));
    const OR='#ffb347',ST='#c9743a',CR='#fff3dc',s=(m,x,y,q,a,b,c,col,o,r)=>lgPut(m,r?lgCh(M,lgT(x,y,q),r,lgS(a,b,c)):lgCh(M,lgT(x,y,q),lgS(a,b,c)),col,o);
    lgAt('cyl',dn?lg.fd*.4*k:0,.012,z,.55,.004,.42,'#c79a5e',0,1);
    for(const i of [-1,1]){const w=Math.sin(lg.walk+(i>0?Math.PI:0))*.55*lg.amp+(1-lg.amp)*(1-ss)*i*.1,lift=Math.max(0,Math.cos(lg.walk+(i>0?Math.PI:0)))*.12*lg.amp;
      if(ss>.5){s('ball',.24*i,.42,.35,.14,.13,.28,OR);s('ball',.24*i,.44,.6,.15,.14,.13,CR);}
      else{s('cyl',.2*i,.32+lift,w*.35,.12,.24,.12,OR,.022,lgRx(-w*.8));s('ball',.2*i,.1+lift,w*.6+.06,.16,.11,.22,CR);}}
    s('ball',0,.92,0,.45,.52,.38,OR);s('ball',0,.88,.13,.32,.4,.28,CR,0);for(const y of [.72,.95,1.17])s('ball',0,y,y>1.1?-.25:-.3,.24,.045,.1,ST,0);
    s('ball',0,1.72,0,.56,.48,.48,OR);const joy=lg.ph==='won'||lg.ph==='sit'||lg.ph==='kitchen'&&lg.t>.7,eek=Math.abs(lg.a)>.62||dn,blink=joy||lg.clock%3.4<.12;
    for(const i of [-1,1]){s('con',.33*i,2.2,0,.19,.2,.12,OR,.022,lgRz(-i*.3));s('con',.33*i,2.18,.06,.1,.12,.09,'#ff9ec4',0,lgRz(-i*.3));
      s('ball',.2*i,1.75,.45,eek?.075:.06,blink?.018:eek?.11:.085,.04,LGINK,0);if(!blink)s('dot',.215*i,1.79,.487,.022,.026,.015,'#ffffff',0);s('ball',.34*i,1.6,.38,.09,.055,.06,'#ff9ec4',0);
      if(tray)s('cyl',.4*i,1.12,.25,.09,.3,.09,OR,.022,lgMul(lgRz(i*.25),lgRx(1.15)));else if(ss>.5)s('cyl',.42*i,.95,.16,.09,.26,.09,OR,.022,lgMul(lgRz(i*.2),lgRx(-.6)));
      else{const f=.35+Math.sin(lg.clock*13+i)*.12*(eek?2.4:.6)+i*lean*(lg.turn>.5?-.5:.5);s('cyl',.62*i,1.2+Math.sin(f-.35)*.28,0,.09,.32,.09,OR,.022,lgRz(i*(1.57-f)*-1+Math.PI));s('ball',.62*i+i*.32*Math.cos(f),1.2+Math.sin(f-.35)*.28+.3*Math.sin(f),0,.11,.11,.11,CR);}}
    s('ball',0,1.62,.47,.13,.09,.07,CR,0);s('dot',0,1.67,.54,.04,.03,.03,'#ff7ba5',0);if(eek)s('ball',0,1.555,.515,.05,.055,.03,'#b8433f',0);
    for(const x of [-.16,0,.16])s('ball',x,2.13,-.12,.045,.07,.2,ST,0);s('ball',0,1.8,-.42,.3,.05,.1,ST,0);s('ball',0,1.62,-.42,.26,.05,.1,ST,0);
    const sw=Math.sin(lg.clock*3)*.1+lg.a*.35*(lg.turn>.5?-1:1);for(let i=0;i<6;i++)s('dot',Math.sin(i*.5)*.2+sw*i*.35,.6+i*.13,-.4-i*.06+(i>3?(i-3)*.05:0),.09,.1,.09,i%2?ST:OR);
    if(tray)lgTray(lgCh(M,lgT(0,1.22+(ss?ss*.05:0),.72)),lean*.55*(dn?1.6*(1-k*.2):1));};
  const lgRender=()=>{const g=lgG;lgQ=[];const z=lgZ(),dist=lg.leg==='go'?4.9:4.6,cz=z+dist;
    const sh=lg.ph==='down'?Math.max(0,1-lg.t/1.3)*.11:0;lgV=lgCam(lg.cx+(lg.ph==='down'?0:lg.a*.12)+Math.sin(lg.clock*61)*sh,3+Math.sin(lg.clock*47)*sh,cz,lg.cx,1.15,z-1.2);
    lgRoom();lgCushion(lgT(0,0,0),'#e4577b');lgGran();lgCat();
    for(const o of lg.loose)lgThing(o);
    if(lg.ph!=='ready'&&lg.ph!=='sit'&&lg.ph!=='won')for(const p of lg.gy){const f=p.hit;if(f>1.2)continue;const q=lg.leg==='back'?1-p.p:p.p;lgOrange(lgCh(lgT(-p.s*(.2+f*4),.16+Math.max(0,Math.sin(Math.min(1,f/.7)*Math.PI))*.7,-lgDist()*q+(lg.leg==='back'?.25:-.25)),lgRz(f*9)));}
    for(const d of lg.drop)lgAt('dot',d.x,d.y,d.z,d.c?.1:.05,d.y>.03?d.c?.1:.06:.012,d.c?.1:.05,d.c||'#f6d48a',.01);
    g.viewport(0,0,lgGl.width,lgGl.height);g.clearColor(1,.94,.82,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);g.uniformMatrix4fv(lgU.V,false,lgV);
    /* 카메라 뒤는 건너뛰고, 같은 모양끼리 모아 그린다 */
    lgQ=lgQ.filter(q=>q[1][14]-Math.abs(q[1][10])<cz);const by=new Map();for(const q of lgQ){if(!by.has(q[0]))by.set(q[0],[]);by.get(q[0]).push(q);}
    for(const [m,L] of by){g.bindBuffer(g.ARRAY_BUFFER,m.b);lgLoc.forEach((l,i)=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,3,g.FLOAT,false,36,i*12);});
      g.cullFace(g.BACK);g.uniform1f(lgU.o,0);for(const [,M,c,,flat] of L){g.uniformMatrix4fv(lgU.M,false,M);g.uniform4f(lgU.C,c[0],c[1],c[2],flat?2:1);g.drawArrays(g.TRIANGLES,0,m.n);}
      g.cullFace(g.FRONT);for(const [,M,,o] of L)if(o){g.uniformMatrix4fv(lgU.M,false,M);g.uniform1f(lgU.o,o);g.drawArrays(g.TRIANGLES,0,m.n);}}};
  /* ---- 위에 얹는 글과 기울기 판 ---- */
  const lgDpr=()=>Math.min(2,window.devicePixelRatio||1);
  const lgFit=()=>{const r=lgCv.getBoundingClientRect();if(!r.width)return;for(const c of [lgCv,lgGl]){c.width=Math.round(r.width*lgDpr());c.height=Math.round(r.height*lgDpr());}LGH=Math.round(LGW*r.height/r.width);lgX.setTransform(lgCv.width/LGW,0,0,lgCv.height/LGH,0,0);};
  window.addEventListener('resize',lgFit);
  const lgStar=(x,cx,cy,r,fill)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.48:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=4;x.lineJoin='round';x.strokeStyle=LGINK;x.stroke();};
  const lgBolt=(x,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.beginPath();x.moveTo(6,-30);x.lineTo(-16,4);x.lineTo(-2,4);x.lineTo(-8,30);x.lineTo(16,-8);x.lineTo(2,-8);x.closePath();x.fillStyle='#ffe45c';x.strokeStyle=LGINK;x.lineWidth=5;x.lineJoin='round';x.stroke();x.fill();x.restore();};
  const lgPill=(x,t,cx,y,f=34,bg='#fff')=>{x.font=f+'px Jua,sans-serif';const w=x.measureText(t).width+f*1.3;x.fillStyle=bg;x.strokeStyle=LGINK;x.lineWidth=5;x.beginPath();x.roundRect(cx-w/2,y,w,f*1.7,f*.55);x.fill();x.stroke();x.fillStyle=LGINK;x.fillText(t,cx,y+f*.9);};
  /* 말풍선: (tx,ty)를 가리킨다. 글자는 한 자씩 나온다 */
  const lgTalk=(x,t,cx,y,tx,ty,n=99,f=40)=>{const L=t.split('\n');x.font=f+'px Jua,sans-serif';const w=Math.max(...L.map(l=>x.measureText(l).width))+f*1.3,h=L.length*f*1.2+f*.7;cx=Math.max(w/2+14,Math.min(LGW-w/2-14,cx));const b=Math.max(cx-w/2+46,Math.min(cx+w/2-46,tx));x.fillStyle='#fff';x.strokeStyle=LGINK;x.lineWidth=5;x.lineJoin='round';
    x.beginPath();x.moveTo(b-20,y+h-4);x.lineTo(tx,ty);x.lineTo(b+20,y+h-4);x.closePath();x.fill();x.stroke();x.beginPath();x.roundRect(cx-w/2,y,w,h,f*.7);x.fill();x.stroke();x.beginPath();x.moveTo(b-17,y+h-6);x.lineTo(b+17,y+h-6);x.lineTo(b+(tx-b)*.12,y+h+5);x.closePath();x.fill();
    x.fillStyle=LGINK;let k=n;L.forEach((l,i)=>{const m=x.textAlign;x.textAlign='left';x.fillText(l.slice(0,Math.max(0,k)),cx-x.measureText(l).width/2,y+f*.98+i*f*1.2);x.textAlign=m;k-=l.length;});};
  /* 기울기 판: 발밑의 부채꼴. 바늘이 초록 안이면 걷는다 */
  const lgDial=x=>{const X=400,Y=LGH+190-(LGH-1074)*.35,R=330,k=.62,gw=lgRow()[5],at=a=>-Math.PI/2+a*k,arc=(a,b,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(X,Y,R,at(a),at(b));x.stroke();};x.lineCap='round';arc(-1,1,LGINK,56);arc(-1,1,'#ffb9a3',44);x.lineCap='butt';arc(-gw,gw,LGINK,44);arc(-gw+.012,gw-.012,lg.ok?'#5fd35f':'#a6e87a',44);
    const a=at(Math.max(-1,Math.min(1,lg.a)));x.save();x.translate(X,Y);x.rotate(a+Math.PI/2);x.fillStyle=lg.ok?'#fff':'#ffe45c';x.strokeStyle=LGINK;x.lineWidth=5;x.beginPath();x.roundRect(-13,-R-40,26,80,12);x.fill();x.stroke();x.restore();
    if(lg.warn>0){const d=lg.dir,Y=LGH-205-(LGH-1074)*.35,p=1+Math.sin(lg.clock*40)*.12;x.fillStyle=x.strokeStyle=LGINK;for(const [c,w] of [[LGINK,18],['#ffe45c',9]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(400+d*60,Y);x.lineTo(400+d*150,Y);x.moveTo(400+d*122,Y-25);x.lineTo(400+d*150,Y);x.lineTo(400+d*122,Y+25);x.stroke();}lgBolt(x,400,Y,p);}};
  const lgHud=()=>{const x=lgX;x.clearRect(0,0,LGW,LGH);x.textAlign='center';x.textBaseline='middle';x.globalAlpha=1;
    if(lgBad){x.fillStyle='#fff6e0';x.fillRect(0,0,LGW,LGH);x.fillStyle=LGINK;x.font='38px Jua,sans-serif';x.fillText(LT('이 기기에서는 3D를 볼 수 없어요','3D is not available on this device'),400,500);x.font='30px Jua,sans-serif';x.fillText(LT('다른 브라우저로 열어 보세요','Please try another browser'),400,560);return;}
    /* 위: 길, 남은 방석, 식혜 */
    const p=lg.leg==='go'?lg.x:1-lg.x,X=a=>70+a*330;x.lineCap='round';for(const [c,w] of [[LGINK,22],['#fff',12]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(X(0),48);x.lineTo(X(1),48);x.stroke();}
    x.lineWidth=5;x.strokeStyle=LGINK;x.fillStyle='#e4577b';x.beginPath();x.ellipse(X(0),48,24,15,0,0,7);x.fill();x.stroke();x.fillStyle='#7fc6b5';x.beginPath();x.roundRect(X(1)-20,30,40,36,8);x.fill();x.stroke();
    x.fillStyle='#ffb347';const cx=X(p);for(const k of [-1,1]){x.beginPath();x.moveTo(cx+k*20,40);x.lineTo(cx+k*20,14);x.lineTo(cx+k*4,28);x.closePath();x.fill();x.stroke();}x.beginPath();x.arc(cx,48,22,0,7);x.fill();x.stroke();x.fillStyle=LGINK;for(const k of [-1,1]){x.beginPath();x.arc(cx+k*8,46,3.4,0,7);x.fill();}
    for(let i=0;i<LGFALL;i++){x.globalAlpha=i<LGFALL-lg.falls?1:.25;x.fillStyle='#e4577b';x.lineWidth=5;x.beginPath();x.ellipse(500+i*56,48,23,15,0,0,7);x.fill();x.stroke();x.fillStyle='#fff3dc';x.beginPath();x.arc(500+i*56,48,4,0,7);x.fill();}x.globalAlpha=1;
    if(lg.leg==='back'){x.fillStyle='#fff';x.lineWidth=5;x.beginPath();x.roundRect(690,16,86,96,14);x.fill();x.stroke();x.save();x.beginPath();x.roundRect(693,19,80,90,12);x.clip();x.fillStyle=lg.juice>=80?'#f6d48a':lg.juice>=50?'#f9c06a':'#ff9a7a';x.fillRect(690,112-93*lg.juice/100,86,96);x.strokeStyle='rgba(27,26,23,.35)';x.lineWidth=3;for(const m of [50,80]){x.beginPath();x.moveTo(690,112-.93*m);x.lineTo(776,112-.93*m);x.stroke();}x.restore();x.fillStyle=LGINK;x.font='28px Jua,sans-serif';x.fillText(Math.round(lg.juice)+'%',733,66);}
    const on=lg.ph==='go'||lg.ph==='back';if(on)lgDial(x);
    if(lg.warn>0&&on){const L=lgLean(),q=lgPr(Math.sin(L)*.3,.35,lgZ()+.3);for(const k of [-1,1])lgBolt(x,q[0]+k*(92+Math.sin(lg.clock*34)*7),q[1],1.15);}
    if(on&&lg.ptr!=null){x.globalAlpha=.55;x.strokeStyle='#fff';x.lineWidth=10;x.lineCap='round';x.beginPath();x.moveTo(lg.ox,lg.py);x.lineTo(lg.px,lg.py);x.stroke();x.fillStyle='#ff9ec4';x.strokeStyle=LGINK;x.lineWidth=4;x.beginPath();x.ellipse(lg.px,lg.py+8,24,19,0,0,7);x.fill();x.stroke();for(const [a,b] of [[-24,-14],[-9,-26],[9,-26],[24,-14]]){x.beginPath();x.arc(lg.px+a,lg.py+b,8.5,0,7);x.fill();x.stroke();}x.globalAlpha=1;}
    if(lg.ph==='go'&&lg.ease)lgPill(x,lg.ok?LT('좋아요! 초록 칸이면 걸어요','Great! Green means walking'):LT('누른 채 반대쪽으로 밀어요','Hold and slide the other way'),400,130,38,lg.ok?'#a6e87a':'#fff');
    else if(lg.ph==='down'){const q=Math.max(0,1-lg.t/1.4)*9;if(lg.t>.2){x.save();x.translate(400+Math.sin(lg.clock*70)*q,175+Math.cos(lg.clock*57)*q);x.rotate(-.05);x.font='88px Jua,sans-serif';x.lineJoin='round';x.lineWidth=20;x.strokeStyle=LGINK;const t=LT('와장창창!','Crash! Clang!');x.strokeText(t,0,0);x.fillStyle='#ffe45c';x.fillText(t,0,0);x.restore();}}
    else if(lg.nt>0&&lg.note)lgPill(x,LT(...lg.note),400,130);
    else if(lg.ph==='kitchen'&&lg.t>.7)lgPill(x,LT('식혜 받았다! 이제 돌아가요','Got the drink! Now head back'),400,130,38);
    /* 이야기: 할머니 심부름 → 대답 → 고맙다 */
    if(lg.ph==='ready'||lg.ph==='won'){const h=lgPr(-1.75,1.95,-.75),t=lg.ph==='ready'?LT('솔캣아,\n식혜 가져오렴~','Solcat dear, bring us\nsome sweet rice drink!'):LT('고맙다,\n우리 솔캣!','Thank you,\nmy dear Solcat!'),w=lg.t-(lg.ph==='won'?.3:.25);if(w>0)lgTalk(x,t,h[0]+110,h[1]-(lg.ph==='won'?165:215),h[0],h[1]-14,Math.floor(w*13),lg.ph==='won'?34:44);}
    if(lg.ph==='rise'){const h=lgPr(0,2.35,0);lgTalk(x,LT('네, 할머니!','Yes, Grandma!'),h[0]+120,h[1]-150,h[0]+20,h[1]-24,99,44);}
    if(lg.ph==='ready'){const Y=LGH-124,s=Math.sin(lg.clock*3)*90;lgPill(x,LT('누르면 솔캣이 일어나요','Press to help Solcat stand up'),400,Y-150,42);x.strokeStyle=LGINK;x.lineCap=x.lineJoin='round';x.lineWidth=8;x.beginPath();x.moveTo(270,Y);x.lineTo(530,Y);x.moveTo(290,Y-20);x.lineTo(270,Y);x.lineTo(290,Y+20);x.moveTo(510,Y-20);x.lineTo(530,Y);x.lineTo(510,Y+20);x.stroke();x.fillStyle='#ff9ec4';x.lineWidth=5;x.beginPath();x.arc(400+s,Y,28,0,7);x.fill();x.stroke();x.font='32px Jua,sans-serif';x.lineWidth=8;x.strokeStyle='#fff';const t=LT('좌우로 밀어 균형 잡기','Slide left and right to balance');x.strokeText(t,400,Y+70);x.fillStyle=LGINK;x.fillText(t,400,Y+70);}
    const card=(a,y,h)=>{x.globalAlpha=a;x.fillStyle='rgba(60,35,55,.9)';x.beginPath();x.roundRect(130,y,540,h,28);x.fill();x.strokeStyle='#ffe45c';x.lineWidth=5;x.stroke();};
    if(lg.ph==='won'&&lg.t>LGWAIT){const w=lg.t-LGWAIT;card(Math.min(1,w/.4),130,200);for(let i=0;i<3;i++)lgStar(x,290+i*110,205,44,i<lg.stars&&w>.3+i*.25?'#ffd23f':'#7a6472');x.fillStyle='#fff';x.font='36px Jua,sans-serif';x.fillText(LT('누르면 다음 단계로 가요','Tap for the next stage'),400,292);}
    else if(lg.ph==='lost'){card(Math.min(1,lg.t/.3),130,170);x.fillStyle='#fff';x.font='46px Jua,sans-serif';x.fillText(LT('다리가 너무 저려요…','Legs are too sleepy…'),400,186);x.font='32px Jua,sans-serif';x.fillText(LT('누르면 같은 단계를 다시 해요','Tap to try this stage again'),400,252);}
    x.globalAlpha=1;};
  let lgPrevT=0;
  const lgLoop=ts=>{requestAnimationFrame(lgLoop);if($('#v-legs').hidden){lgPrevT=0;return;}
    if(!lgG&&!lgBad&&!lgGl.dataset.on){lgGl.dataset.on=1;lgInit();}
    {const r=lgCv.getBoundingClientRect(),d=lgDpr();if(Math.abs(r.width*d-lgCv.width)>2||Math.abs(r.height*d-lgCv.height)>2)lgFit();}
    const dt=Math.max(0,Math.min(.04,lgPrevT?(ts-lgPrevT)/1000:0));lgPrevT=ts;if(!lgBad)lgStep(dt);if(lgG)lgRender();lgHud();};
  requestAnimationFrame(lgLoop);
  /* ---- 입력 ---- */
  /* 폰: 시작할 때 놀이 화면을 화면 맨 위로 맞춘다 */
  const lgTop=()=>{if(innerWidth>720)return;const y=lgCv.getBoundingClientRect().top-10;if(Math.abs(y)>4)window.scrollBy({top:y,behavior:'smooth'});};
  const lgPress=()=>{if(lgBad)return;cAudio();if(lg.ph==='ready'){lgTop();lg.ph='rise';lg.t=0;sfx('place');lgPaint();}else if(lg.ph==='won'&&lg.t>LGWAIT+.4||lg.ph==='lost'&&lg.t>.6)lgStart();};
  const lgPt=e=>{const r=lgCv.getBoundingClientRect();lg.px=(e.clientX-r.left)/r.width*LGW;lg.py=(e.clientY-r.top)/r.height*LGH;};
  lgCv.addEventListener('pointerdown',e=>{e.preventDefault();if(lg.ptr!=null)return;lg.ptr=e.pointerId;try{lgCv.setPointerCapture(e.pointerId);}catch(_){}lgPt(e);lg.ox=lg.px;lgPress();});
  /* 끝까지 밀면 시작점이 따라와서, 반대로 밀 때 바로 듣는다 */
  lgCv.addEventListener('pointermove',e=>{if(e.pointerId!==lg.ptr)return;lgPt(e);const m=LGW*.2;lg.ox=Math.max(lg.px-m,Math.min(lg.px+m,lg.ox));});
  for(const k of ['pointerup','pointercancel','lostpointercapture'])lgCv.addEventListener(k,e=>{if(e.pointerId===lg.ptr)lg.ptr=null;});
  window.addEventListener('keydown',e=>{if($('#v-legs').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(d){e.preventDefault();lg.key=d;if(lg.ph==='ready')lgPress();}else if((e.key===' '||e.key==='Enter')&&!e.repeat&&!e.target.closest?.('button,a')){e.preventDefault();lgPress();}});
  window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'&&lg.key<0||e.key==='ArrowRight'&&lg.key>0)lg.key=0;});
  lgCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',()=>{lg.key=0;lg.ptr=null;});
  $('#lgReset').onclick=()=>{lgGo(1);$('#lgReset').blur();};
  $('#lgPrev').onclick=()=>{if(S.legs.lv>1)lgGo(S.legs.lv-1);$('#lgPrev').blur();};
  $('#lgNext').onclick=()=>{if(S.legs.lv<=S.legs.best)lgGo(S.legs.lv+1);$('#lgNext').blur();};
  ENTER.legs=()=>{lg.key=0;lg.ptr=null;lgStart();};
