  /* ---------- battle ---------- */
  const UT={
    eraser:{get name(){return LT('지우개 방패병','Eraser Shield')},get d(){return LT('단단하고 느려요. 맨 앞줄 담당이에요.','Tough and slow. Holds the front line.')},hp:130,dmg:9,range:3,speed:26,r:9,cd:.8,gap:18},
    pencil:{get name(){return LT('연필 창병','Pencil Spear')},get d(){return LT('빠르게 달려가 찔러요.','Runs in fast and pokes.')},hp:60,dmg:14,range:8,speed:54,r:7,cd:.6,gap:15},
    sling:{get name(){return LT('고무줄 저격수','Rubber Band Sniper')},get d(){return LT('멀리서 고무줄을 쏴요. 맞으면 아파요.','Shoots rubber bands from far away. Ouch!')},hp:40,dmg:8,range:150,speed:34,r:7,cd:1.1,gap:16,shot:'band'},
    glue:{get name(){return LT('딱풀 마법사','Glue Stick Wizard')},get d(){return LT('풀을 던져 적을 끈적하게 만들어요(느려짐).','Throws glue to make enemies sticky (slower).')},hp:50,dmg:3,range:120,speed:30,r:8,cd:1.6,gap:20,shot:'glue'},
    stapler:{get name(){return LT('스테이플러 포병','Stapler Cannon')},get d(){return LT('느리지만 철심 폭격으로 여럿을 때려요.','Slow, but its staple bombs hit lots of enemies.')},hp:180,dmg:22,range:190,speed:18,r:12,cd:2.6,gap:34,shot:'staple'},
    crayon:{get name(){return LT('크레파스 돌격대','Crayon Rush')},get d(){return LT('몸은 약하지만 떼로 우르르 몰려가요.','Weak, but they charge in big crowds.')},hp:28,dmg:7,range:5,speed:60,r:5,cd:.5,gap:10},
    scissors:{get name(){return LT('가위 쌍칼','Scissor Blades')},get d(){return LT('아주 빨리 달려가 싹둑싹둑 연달아 베요.','Dashes in super fast and snips again and again.')},hp:45,dmg:8,range:6,speed:85,r:7,cd:.25,gap:16},
    ruler:{get name(){return LT('30cm 자 기사','30cm Ruler Knight')},get d(){return LT('긴 자로 멀찍이서 찌르고 세게 밀어내요.','Pokes from far with a long ruler and pushes hard.')},hp:90,dmg:16,range:24,speed:36,r:8,cd:1,gap:18,kb:14},
    compass:{get name(){return LT('컴퍼스 회오리','Compass Spinner')},get d(){return LT('빙글 돌며 둘레의 적을 한꺼번에 베요.','Spins around and hits every enemy nearby at once.')},hp:85,dmg:11,range:6,speed:40,r:9,cd:.9,gap:22,aoe:28},
    clip:{get name(){return LT('클립 쌍둥이','Paper Clip Twins')},get d(){return LT('쓰러지면 작은 클립 둘로 갈라져 다시 싸워요.','When it falls, it splits into two small clips that keep fighting.')},hp:70,dmg:10,range:5,speed:42,r:8,cd:.7,gap:18,split:'clipS'},
    clipS:{get name(){return LT('작은 클립','Small Clip')},hide:1,hp:25,dmg:6,range:4,speed:55,r:5,cd:.6,gap:12},
    plane:{get name(){return LT('종이비행기 특공대','Paper Plane Squad')},get d(){return LT('친구들 위로 날아가 부딪히면 펑! 둘레까지 다쳐요.','Flies over friends and crashes. BOOM! Enemies nearby get hurt too.')},hp:20,dmg:38,range:2,speed:120,r:7,cd:0,gap:20,kami:34,fly:1},
    tape:{get name(){return LT('테이프 포수','Tape Shooter')},get d(){return LT('테이프를 쏴서 맞은 적을 잠깐 꽁꽁 묶어요.','Shoots tape that ties up enemies for a moment.')},hp:45,dmg:5,range:140,speed:32,r:7,cd:1.4,gap:18,shot:'tape'},
    marker:{get name(){return LT('형광펜 광선병','Highlighter Beam')},get d(){return LT('한 줄로 쭉 그어 줄 위의 적을 모두 맞혀요.','Draws one long line and hits every enemy on it.')},hp:40,dmg:12,range:170,speed:28,r:7,cd:2,gap:22,shot:'beam'},
    bandage:{get name(){return LT('반창고 보건병','Bandage Medic')},get d(){return LT('싸우지 않고 다친 친구를 따라다니며 치료해요.','Doesn\'t fight. Follows hurt friends and heals them.')},hp:50,dmg:0,range:40,speed:40,r:7,cd:.8,gap:24,heal:10},
    sharpener:{get name(){return LT('연필깎이 거인','Sharpener Giant')},get d(){return LT('엄청 튼튼하고 한 방이 세요. 대신 아주 느려요.','Super tough with a huge hit. But very, very slow.')},hp:420,dmg:45,range:6,speed:14,r:15,cd:1.8,gap:40,kb:10}};
  const TEAM=[{name:'파랑 볼펜',c:'#2453d6'},{name:'빨강 볼펜',c:'#e0332e'}];
  const tmN=t=>LT(TEAM[t].name.replace(' 볼펜',''),['Blue','Red'][t]);
  const KC={eraser:'#2453d6',pencil:'#e0332e',sling:'#2f9e44',glue:'#7b4fd6',stapler:'#e8590c',crayon:'#d6336c',scissors:'#0c8599',ruler:'#8d5524',
    compass:'#5c7cfa',clip:'#868e96',clipS:'#868e96',plane:'#1098ad',tape:'#37b24d',marker:'#f08c00',bandage:'#c2255c',sharpener:'#343a40'};
  /* free mode (B.mode 0): every kind is its own side, bandage is a neutral medic. team mode (1): left half blue, right half red */
  const fac=u=>B.mode?u.t:u.k==='clipS'?'clip':u.k;
  const neut=u=>!B.mode&&!!UT[u.k].heal;
  const foe=(a,b)=>!neut(a)&&!neut(b)&&fac(a)!==fac(b);
  const colOf=u=>B.mode?TEAM[u.t].c:KC[u.k];
  const B={u:[],p:[],fx:[],bm:[],mode:0,started:false,kind:'pencil',run:true,snd:false,W:0,H:0,fought:false,win:'',seeded:false};
  const bx=$('#bbox'),bgc=$('#bbg'),cv=$('#bcv'),g=cv.getContext('2d'),gb=bgc.getContext('2d');
  const R2=Math.random;
  const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);};
  const dot=(c,x,y,r)=>{c.moveTo(x+r,y);c.arc(x,y,r,0,7);};
  const paper=()=>{gb.fillStyle='#fdfcf6';gb.fillRect(0,0,B.W,B.H);gb.lineWidth=1;gb.strokeStyle='#cfe0f6';
    for(let y=36;y<B.H;y+=28){gb.beginPath();gb.moveTo(0,y+.5);gb.lineTo(B.W,y+.5);gb.stroke();}
    gb.strokeStyle='#f3a5a5';gb.beginPath();gb.moveTo(48.5,0);gb.lineTo(48.5,B.H);gb.stroke();};
  /* terrain: grid of TC px cells. 1 wall, 2 milk, 3 crumbs, 4 tack */
  const TR={wall:{get name(){return LT('자 벽','Ruler Wall')},get d(){return LT('아무도 못 지나가요. 날아가는 종이비행기와 던지는 포탄은 넘어가요.','Nobody can pass. Flying paper planes and thrown shots go over it.')},v:1,rad:7},
    milk:{get name(){return LT('엎지른 우유','Spilled Milk')},get d(){return LT('밟으면 철벅철벅 아주 느려져요.','Splish splash! Walking through it is very slow.')},v:2,rad:18},
    crumb:{get name(){return LT('지우개 가루','Eraser Crumbs')},get d(){return LT('밟으면 미끄러져 빨라지지만 이리저리 비틀거려요.','Slippery! You get faster, but you wobble all over.')},v:3,rad:18},
    tack:{get name(){return LT('압정','Thumbtack')},get d(){return LT('밟으면 콕! 크게 다쳐요. 한 번 밟히면 사라져요.','Ouch! Stepping on it hurts a lot. It vanishes after one step.')},v:4,gap:22},
    erase:{get name(){return LT('지우개질','Eraser Rub')},get d(){return LT('문지른 곳의 병사와 지형을 지워요.','Rub to wipe out soldiers and terrain.')},v:0,rad:18}};
  const TC=10,T={g:new Uint8Array(0),c:0,r:0,dirty:true};
  const trc=$('#btr'),gt=trc.getContext('2d');
  const tAt=(x,y)=>{const i=x/TC|0,j=y/TC|0;return i<0||j<0||i>=T.c||j>=T.r?0:T.g[i+j*T.c];};
  const wallAt=(x,y)=>tAt(x,y)===1;
  const tPaint=(x,y,rad,v)=>{const i0=Math.max(0,(x-rad)/TC|0),i1=Math.min(T.c-1,(x+rad)/TC|0),j0=Math.max(0,(y-rad)/TC|0),j1=Math.min(T.r-1,(y+rad)/TC|0);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if((i*TC+TC/2-x)**2+(j*TC+TC/2-y)**2<=rad*rad+TC*TC/4)T.g[i+j*T.c]=v;T.dirty=true;};
  const drawT=()=>{T.dirty=false;gt.clearRect(0,0,B.W,B.H);const h=TC/2,each=(v,f)=>{for(let j=0;j<T.r;j++)for(let i=0;i<T.c;i++)if(T.g[i+j*T.c]===v)f(i*TC+h,j*TC+h,i,j);};
    const blob=(v,r,line,fill)=>{for(const p of [0,1]){gt.fillStyle=p?fill:line;gt.beginPath();each(v,(x,y)=>dot(gt,x,y,r+(p?0:1.6)));gt.fill();}};
    blob(2,TC*.9,'#a9bccf','#f6f8fc');gt.fillStyle='#fff';each(2,(x,y,i,j)=>{if((i*7+j*13)%11===0){gt.beginPath();dot(gt,x-2,y-2,2);gt.fill();}});
    blob(3,TC*.75,'#f0b8c3','#fdeef1');gt.fillStyle='#d98c9b';each(3,(x,y,i,j)=>{const s=(i*73+j*151)%7-3;gt.fillRect(x+s,y-s*.7,2.4,2.4);gt.fillRect(x-s*.6,y+2,1.8,1.8);});
    blob(1,TC*.8,'#1b1a17','#f2e6a8');gt.strokeStyle='#8a7a3a';gt.lineWidth=1;gt.beginPath();each(1,(x,y,i,j)=>{if((i+j)%2===0){gt.moveTo(x-1.5,y-1.5);gt.lineTo(x+1.5,y+1.5);}});gt.stroke();
    each(4,(x,y)=>{gt.fillStyle='rgba(27,26,23,.18)';gt.beginPath();gt.ellipse(x+2,y+3,6,3,0,0,7);gt.fill();
      gt.strokeStyle='#1b1a17';gt.lineWidth=1.4;gt.fillStyle='#f1c232';gt.beginPath();gt.arc(x,y,5.5,0,7);gt.fill();gt.stroke();
      gt.fillStyle='#fff6c9';gt.beginPath();gt.arc(x-1.6,y-1.6,1.6,0,7);gt.fill();});};
  const fit=()=>{const r=bx.getBoundingClientRect(),d=window.devicePixelRatio||1;if(!r.width)return;
    const ow=B.W,oh=B.H;B.W=r.width;B.H=r.height;
    for(const c of [cv,bgc,trc]){c.width=Math.round(B.W*d);c.height=Math.round(B.H*d);}
    g.setTransform(d,0,0,d,0,0);gb.setTransform(d,0,0,d,0,0);gt.setTransform(d,0,0,d,0,0);paper();
    const nc=Math.ceil(B.W/TC),nr=Math.ceil(B.H/TC);
    if(nc!==T.c||nr!==T.r){const ng=new Uint8Array(nc*nr);if(T.c)for(let j=0;j<nr;j++)for(let i=0;i<nc;i++)ng[i+j*nc]=T.g[(i*T.c/nc|0)+(j*T.r/nr|0)*T.c];T.g=ng;T.c=nc;T.r=nr;}
    T.dirty=true;
    if(ow&&(ow!==B.W||oh!==B.H))for(const u of B.u){u.x*=B.W/ow;u.y*=B.H/oh;}};
  const roB=new ResizeObserver(fit);roB.observe(bx);

  const drawU=(c,k,col,x,y,ang,sc,flash,slow,stun)=>{c.save();c.translate(x,y);c.scale(sc,sc);c.lineWidth=1.6;c.strokeStyle='#1b1a17';c.lineJoin='round';
    if(k==='pencil'||k==='plane'||k==='ruler'){c.rotate(ang);
     if(k==='pencil'){rr(c,-11,-3.5,15,7,0);c.fillStyle='#ffcf3a';c.fill();c.stroke();
      c.beginPath();c.moveTo(4,-3.5);c.lineTo(11,0);c.lineTo(4,3.5);c.closePath();c.fillStyle='#f6d7a8';c.fill();c.stroke();
      c.beginPath();c.moveTo(8.4,-1.3);c.lineTo(11,0);c.lineTo(8.4,1.3);c.closePath();c.fillStyle=col;c.fill();
      rr(c,-15,-3.5,4,7,0);c.fillStyle='#f7a6b8';c.fill();c.stroke();c.fillStyle=col;c.fillRect(-11,-3.5,2.5,7);}
     if(k==='plane'){c.beginPath();c.moveTo(11,0);c.lineTo(-9,-7);c.lineTo(-5,0);c.lineTo(-9,7);c.closePath();c.fillStyle='#fff';c.fill();c.stroke();
      c.beginPath();c.moveTo(-5,0);c.lineTo(-9,-7);c.lineTo(-7,0);c.lineTo(-9,7);c.closePath();c.fillStyle=col;c.fill();c.beginPath();c.moveTo(11,0);c.lineTo(-5,0);c.stroke();}
     if(k==='ruler'){rr(c,-12,-3,26,6,1);c.fillStyle='#f2e6a8';c.fill();c.stroke();c.fillStyle=col;c.fillRect(-12,-3,5,6);
      c.lineWidth=1;c.beginPath();for(let i=-5;i<13;i+=3){c.moveTo(i,-3);c.lineTo(i,i%2?-1:0);}c.stroke();}}
    else{c.scale(Math.cos(ang)<0?-1:1,1);
      if(k==='crayon'){c.beginPath();c.moveTo(-3.5,-6);c.lineTo(0,-10);c.lineTo(3.5,-6);c.closePath();c.fillStyle=col;c.fill();c.stroke();
        rr(c,-3.5,-6,7,12,1.5);c.fillStyle=col;c.fill();c.stroke();rr(c,-3.5,-2.5,7,5,0);c.fillStyle='#fff';c.fill();c.stroke();}
      if(k==='scissors'){c.strokeStyle='#9aa1ad';c.lineWidth=3;c.beginPath();c.moveTo(-3,-3);c.lineTo(10,1.5);c.moveTo(-3,3);c.lineTo(10,-1.5);c.stroke();
        c.strokeStyle='#1b1a17';c.lineWidth=1.6;c.beginPath();dot(c,-6,-3.5,3.3);c.fillStyle=col;c.fill();c.stroke();c.beginPath();dot(c,-6,3.5,3.3);c.fill();c.stroke();}
      if(k==='compass'){c.strokeStyle='#6b7280';c.lineWidth=2.4;c.beginPath();c.moveTo(-1,0);c.lineTo(-7,9);c.moveTo(1,0);c.lineTo(7,9);c.stroke();
        c.strokeStyle='#1b1a17';c.lineWidth=1.6;c.beginPath();c.arc(0,-3,5.5,0,7);c.fillStyle=col;c.fill();c.stroke();}
      if(k==='clip'||k==='clipS'){if(k==='clipS')c.scale(.65,.65);c.strokeStyle='#1b1a17';c.lineWidth=4.4;c.beginPath();c.moveTo(-8,4);c.lineTo(5,4);c.arc(5,0,4,Math.PI/2,-Math.PI/2,true);c.lineTo(-6,-4);c.arc(-6,-1.5,2.5,-Math.PI/2,Math.PI/2,true);c.lineTo(3,1);c.stroke();
        c.strokeStyle=col;c.lineWidth=2.2;c.stroke();}
      if(k==='tape'){c.beginPath();c.arc(0,0,7,0,7);c.fillStyle='#dcecfb';c.fill();c.stroke();c.beginPath();c.arc(0,0,3,0,7);c.fillStyle=col;c.fill();c.stroke();
        rr(c,4,4,8,3,0);c.fillStyle='#dcecfb';c.fill();c.stroke();}
      if(k==='marker'){rr(c,-4,-6,8,14,2);c.fillStyle='#f4f75a';c.fill();c.stroke();rr(c,-4.5,-11,9,6,2);c.fillStyle=col;c.fill();c.stroke();}
      if(k==='bandage'){rr(c,-10,-4,20,8,4);c.fillStyle='#f2c9a0';c.fill();c.stroke();rr(c,-4,-3,8,6,1);c.fillStyle='#fff';c.fill();
        c.fillStyle=col;c.fillRect(-.9,-2.4,1.8,4.8);c.fillRect(-2.4,-.9,4.8,1.8);}
      if(k==='sharpener'){rr(c,-13,-11,26,22,4);c.fillStyle=col;c.fill();c.stroke();rr(c,-6,-2,15,9,2);c.fillStyle='#c9ced8';c.fill();c.stroke();
        c.beginPath();c.arc(2,2.5,3,0,7);c.fillStyle='#2b2b2b';c.fill();}
      if(k==='eraser'){rr(c,-9,-7,18,14,3);c.fillStyle='#fbe3e8';c.fill();c.stroke();rr(c,-9,0,18,6,0);c.fillStyle=col;c.fill();c.stroke();}
      if(k==='sling'){c.strokeStyle='#8a5a2b';c.lineWidth=2.4;c.beginPath();c.moveTo(5,8);c.lineTo(5,2);c.lineTo(2,-5);c.moveTo(5,2);c.lineTo(9,-5);c.stroke();
        c.strokeStyle='#1b1a17';c.lineWidth=1.6;c.beginPath();c.arc(-2,0,6,0,7);c.fillStyle=col;c.fill();c.stroke();}
      if(k==='glue'){rr(c,-5,-5,10,13,2);c.fillStyle='#fff';c.fill();c.stroke();rr(c,-5.5,-10,11,5,2);c.fillStyle=col;c.fill();c.stroke();}
      if(k==='stapler'){rr(c,-12,-1,24,7,2);c.fillStyle='#4a4e57';c.fill();c.stroke();rr(c,-12,-7,22,6,2);c.fillStyle=col;c.fill();c.stroke();}
      const e={eraser:[1,-4],sling:[-2,-2],glue:[-1,1],stapler:[2,-4],crayon:[-1.7,0],compass:[-1.2,-4],marker:[-1.7,-1],sharpener:[-9,-7]}[k];
      if(e){c.beginPath();dot(c,e[0],e[1],1.3);dot(c,e[0]+3.4,e[1],1.3);c.fillStyle=k==='sling'||k==='compass'||k==='sharpener'?'#fff':'#1b1a17';c.fill();}}
    if(stun){c.fillStyle='rgba(205,228,250,.9)';c.strokeStyle='#7fa7cf';c.lineWidth=1;for(const a of [.5,-.5]){c.save();c.rotate(a);c.fillRect(-11,-2.5,22,5);c.strokeRect(-11,-2.5,22,5);c.restore();}}
    if(slow){c.fillStyle='rgba(255,255,255,.85)';c.strokeStyle='#9aa3b5';c.lineWidth=1;c.beginPath();dot(c,-4,9,2.2);dot(c,3,10,1.8);c.fill();c.stroke();}
    if(flash){c.globalAlpha=.55;c.fillStyle='#fff';c.beginPath();c.arc(0,0,10,0,7);c.fill();}
    c.restore();};

  let ac=null,lastS=0;
  const snd=k=>{if(!B.snd||!ac)return;const n=ac.currentTime;if(n-lastS<.045)return;lastS=n;
    const o=ac.createOscillator(),gn=ac.createGain(),f={hit:180,band:640,glue:300,staple:110,pop:90,tape:480,beam:1100,heal:760}[k]||200;
    o.type=k==='staple'||k==='pop'?'square':'triangle';o.frequency.setValueAtTime(f*(.9+R2()*.2),n);o.frequency.exponentialRampToValueAtTime(f*.5,n+.09);
    gn.gain.setValueAtTime(.05,n);gn.gain.exponentialRampToValueAtTime(.001,n+.11);o.connect(gn);gn.connect(ac.destination);o.start(n);o.stop(n+.12);};

  const spawn=(k,t,x,y)=>{if(B.u.length>=1200)return;const s=UT[k];
    if(!s.fly&&wallAt(x,y))return;
    B.u.push({k,t,x,y,hp:s.hp,max:s.hp,cd:R2()*s.cd,tg:null,scan:0,slow:0,st:0,fl:0,ang:t?Math.PI:0,bob:R2()*6,mv:0,side:R2()<.5?-1:1});B.win='';};
  const fx=(x,y,col,n,sp=60)=>{for(let i=0;i<n;i++){const a=R2()*6.3,v=sp*(.4+R2());B.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+R2()*.3,c:col});}};
  const splat=u=>{const col=colOf(u);gb.save();gb.globalAlpha=.28;gb.strokeStyle=col;gb.lineWidth=1.4;gb.beginPath();
    let px=u.x,py=u.y;gb.moveTo(px,py);for(let i=0;i<9;i++){px=u.x+(R2()-.5)*UT[u.k].r*3;py=u.y+(R2()-.5)*UT[u.k].r*2.2;gb.lineTo(px,py);}gb.stroke();gb.restore();
    fx(u.x,u.y,col,6,80);snd('pop');};
  const boom=(p)=>{if(p.k==='glue'){gb.save();gb.globalAlpha=.35;gb.fillStyle='#e8ecf2';gb.beginPath();gb.arc(p.tx,p.ty,22+R2()*6,0,7);gb.fill();gb.restore();fx(p.tx,p.ty,'#c9d1de',6,50);}
    else{gb.save();gb.globalAlpha=.5;gb.strokeStyle='#4a4e57';gb.lineWidth=1.5;for(let i=0;i<4;i++){const x=p.tx+(R2()-.5)*40,y=p.ty+(R2()-.5)*28;gb.beginPath();gb.moveTo(x-4,y+2);gb.lineTo(x-4,y);gb.lineTo(x+4,y);gb.lineTo(x+4,y+2);gb.stroke();}gb.restore();
      fx(p.tx,p.ty,'#1b1a17',10,120);snd('staple');}};
  /* team-mode battle record: B.st (made on 시작) */
  const hurt=(o,n,a)=>{const was=o.hp>0;o.hp-=n;o.fl=.12;
    if(was&&o.hp<=0&&a&&B.st&&!B.st.end&&a.t!==o.t){a.kills=(a.kills||0)+1;if(!B.st.mvp||a.kills>B.st.mvp.kills)B.st.mvp={k:a.k,t:a.t,kills:a.kills};}};

  /* path finding around walls: per side, a BFS distance map (terrain cells) from every enemy; units walk downhill when the straight line is blocked */
  const FL={t:0,has:false,m:new Map()};
  const buildFlow=()=>{FL.m.clear();FL.has=T.g.includes(1);if(!FL.has)return;
    const N=T.c*T.r,C=T.c,q=new Int32Array(N),facs=new Set(),cellOf=v=>Math.min(C-1,Math.max(0,v.x/TC|0))+Math.min(T.r-1,Math.max(0,v.y/TC|0))*C;
    for(const u of B.u)if(!UT[u.k].fly&&!UT[u.k].heal)facs.add(fac(u));
    for(const f of facs){const D=new Int32Array(N).fill(-1);let h=0,tl=0;
      for(const v of B.u){if(neut(v)||fac(v)===f)continue;const k=cellOf(v);if(D[k]<0&&T.g[k]!==1){D[k]=0;q[tl++]=k;}}
      while(h<tl){const k=q[h++],i=k%C,nd=D[k]+1;
        for(const nk of [i>0?k-1:-1,i<C-1?k+1:-1,k-C,k+C])if(nk>=0&&nk<N&&D[nk]<0&&T.g[nk]!==1){D[nk]=nd;q[tl++]=nk;}}
      FL.m.set(f,D);}};
  const flowDir=u=>{const D=FL.m.get(fac(u));if(!D)return null;const i=u.x/TC|0,j=u.y/TC|0,C=T.c;if(i<0||j<0||i>=C||j>=T.r)return null;
    const k=i+j*C;let best=D[k]<0?1e9:D[k],bi=0,bj=0;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ni=i+di,nj=j+dj;if(ni<0||nj<0||ni>=C||nj>=T.r)continue;
      const nk=ni+nj*C;if(D[nk]<0)continue;if(di&&dj&&(T.g[ni+j*C]===1||T.g[i+nj*C]===1))continue;
      const v=D[nk]+(di&&dj?.4:0);if(v<best){best=v;bi=di;bj=dj;}}
    if(!bi&&!bj)return null;const tx=(i+bi+.5)*TC-u.x,ty=(j+bj+.5)*TC-u.y,l=Math.hypot(tx,ty)||1;return [tx/l,ty/l];};
  const los=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)/5);for(let i=1;i<n;i++)if(wallAt(a.x+dx*i/n,a.y+dy*i/n))return false;return true;};

  const step=dt=>{if((FL.t-=dt)<=0){FL.t=.3;buildFlow();}
    const cell=40,cols=Math.ceil(B.W/cell)+2,grid=new Map();
    for(const u of B.u){const key=(u.x/cell|0)+(u.y/cell|0)*cols;let a=grid.get(key);if(!a)grid.set(key,a=[]);a.push(u);}
    const near=(x,y,f)=>{const cx=x/cell|0,cy=y/cell|0;for(let j=cy-1;j<=cy+1;j++)for(let i=cx-1;i<=cx+1;i++){const a=grid.get(i+j*cols);if(a)for(const o of a)f(o);}};
    const d2o=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
    for(const u of B.u){const s=UT[u.k];u.cd-=dt;if(u.slow>0)u.slow-=dt;if(u.fl>0)u.fl-=dt;if(u.st>0)u.st-=dt;
      u.mv=0;const ox=u.x,oy=u.y,inW=s.fly||wallAt(ox,oy),can=(x,y)=>inW||!wallAt(x,y);
      if(u.st<=0&&u.hp>0){
      if(!u.tg||u.tg.hp<=0||(u.scan-=dt)<=0){u.scan=.25+R2()*.2;let best=null,bd=1e12;
        if(s.heal){for(const o of B.u)if(o!==u&&o.hp>0&&o.hp<o.max&&!foe(u,o)&&d2o(o,u)<bd){bd=d2o(o,u);best=o;}
          if(!best)for(const o of B.u)if(o!==u&&!UT[o.k].heal&&!foe(u,o)&&d2o(o,u)<bd){bd=d2o(o,u);best=o;}}
        else for(const o of B.u)if(foe(u,o)&&d2o(o,u)<bd){bd=d2o(o,u);best=o;}
        u.tg=best;}
      const o=u.tg;
      if(o){const dx=o.x-u.x,dy=o.y-u.y,d=Math.hypot(dx,dy)||1;u.ang=Math.atan2(dy,dx);
        const fix=!s.heal||o.hp<o.max,reach=fix?s.range+s.r+UT[o.k].r:55;
        const clear=!FL.has||s.fly||s.heal||los(u,o),blk=!clear&&(!s.shot||s.shot==='band'||s.shot==='tape');
        if(d>reach||blk){const tt=s.fly?0:tAt(u.x,u.y);let ux=dx/d,uy=dy/d;
          if(!clear){const fd=flowDir(u);if(fd){ux=fd[0];uy=fd[1];u.ang=Math.atan2(uy,ux);}}
          let sp=s.speed*(u.slow>0?.35:1)*(tt===2?.4:tt===3?1.5:1)*dt,mx=ux*sp,my=uy*sp;
          if(tt===3){const w=(R2()-.5)*sp*2.4;mx-=uy*w;my+=ux*w;}
          u.mv=1;
          if(can(u.x+mx,u.y+my)){u.x+=mx;u.y+=my;}
          else if(Math.abs(mx)>sp*.3&&can(u.x+mx,u.y)){u.x+=mx;}
          else if(Math.abs(my)>sp*.3&&can(u.x,u.y+my)){u.y+=my;}
          else{let px=-uy*sp*u.side,py=ux*sp*u.side;
            if(!can(u.x+px,u.y+py)||u.x+px<8||u.x+px>B.W-8||u.y+py<8||u.y+py>B.H-8){u.side*=-1;px=-px;py=-py;}
            if(can(u.x+px,u.y+py)){u.x+=px;u.y+=py;}}}
        else if(u.cd<=0&&fix){u.cd=s.cd*(.85+R2()*.3);
          if(s.heal){if(o.hp>0)o.hp=Math.min(o.max,o.hp+s.heal);fx(o.x,o.y,'#2fae63',3,30);snd('heal');}
          else if(s.kami){for(const v of B.u)if(foe(u,v)&&d2o(v,u)<s.kami**2)hurt(v,s.dmg,u);u.hp=0;fx(u.x,u.y,'#1b1a17',14,150);snd('staple');}
          else if(s.aoe){near(u.x,u.y,v=>{if(foe(u,v)&&d2o(v,u)<s.aoe**2)hurt(v,s.dmg,u);});
            for(let i=0;i<10;i++){const a=i*.63;B.fx.push({x:u.x+Math.cos(a)*s.aoe*.8,y:u.y+Math.sin(a)*s.aoe*.8,vx:-Math.sin(a)*90,vy:Math.cos(a)*90,life:.25,c:'#6b7280'});}snd('hit');}
          else if(s.shot==='beam'){const L=s.range+60,ux=dx/d,uy=dy/d;
            for(const v of B.u){if(!foe(u,v))continue;const px=v.x-u.x,py=v.y-u.y,al=px*ux+py*uy;if(al>0&&al<L&&Math.abs(px*uy-py*ux)<UT[v.k].r+5)hurt(v,s.dmg,u);}
            B.bm.push({x:u.x,y:u.y,x2:u.x+ux*L,y2:u.y+uy*L,c:colOf(u),life:.35});snd('beam');}
          else if(!s.shot){hurt(o,s.dmg,u);const kb=s.kb||3;o.x+=dx/d*kb;o.y+=dy/d*kb;fx(o.x,o.y,'#1b1a17',2,50);snd('hit');}
          else{const line=s.shot==='band'||s.shot==='tape',v={band:440,tape:380,glue:230}[s.shot]||260,tx=o.x+(R2()-.5)*10,ty=o.y+(R2()-.5)*10,dd=Math.hypot(tx-u.x,ty-u.y)||1;
            B.p.push({x:u.x,y:u.y,tx,ty,vx:(tx-u.x)/dd*v,vy:(ty-u.y)/dd*v,life:line?dd/v*1.4:dd/v,tot:dd/v,k:s.shot,o:u,c:colOf(u),dmg:s.dmg});snd(s.shot);}}}}
      if(!s.fly)near(u.x,u.y,v=>{if(v===u||UT[v.k].fly)return;const dx=u.x-v.x,dy=u.y-v.y,m=s.r+UT[v.k].r,d2=dx*dx+dy*dy;
        if(d2<m*m&&d2>.01){const d=Math.sqrt(d2),push=(m-d)*.5;u.x+=dx/d*push;u.y+=dy/d*push;}});
      u.x=Math.max(8,Math.min(B.W-8,u.x));u.y=Math.max(8,Math.min(B.H-8,u.y));
      if(!inW&&wallAt(u.x,u.y)){u.x=ox;u.y=oy;}
      if(!s.fly&&u.hp>0){const k=(u.x/TC|0)+(u.y/TC|0)*T.c;if(T.g[k]===4){T.g[k]=0;T.dirty=true;hurt(u,30);fx(u.x,u.y,'#f1c232',6,70);snd('staple');}}}
    for(const p of B.p){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if((p.k==='band'||p.k==='tape')&&p.life>0&&wallAt(p.x,p.y)){p.life=0;fx(p.x,p.y,'#8a7a3a',3,40);}
      if(p.k==='band'||p.k==='tape'){near(p.x,p.y,v=>{if(p.life>0&&foe(p.o,v)&&v.hp>0&&(v.x-p.x)**2+(v.y-p.y)**2<(UT[v.k].r+3)**2){hurt(v,p.dmg,p.o);if(p.k==='tape')v.st=1.6;p.life=0;fx(p.x,p.y,'#1b1a17',2,40);}});}
      else if(p.life<=0){const rad=p.k==='glue'?30:36;
        for(const v of B.u){if(!foe(p.o,v))continue;const d=Math.hypot(v.x-p.tx,v.y-p.ty);if(d<rad){if(p.k==='glue'){v.slow=2.5;hurt(v,p.dmg,p.o);}else hurt(v,p.dmg*(1-d/rad*.6),p.o);}}
        boom(p);}}
    B.p=B.p.filter(p=>p.life>0);
    const R=B.mode&&B.st&&!B.st.end?B.st:null;if(R)R.time+=dt;
    if(B.u.some(u=>u.hp<=0)){const born=[];for(const u of B.u)if(u.hp<=0){splat(u);if(R)R.deaths.push(R.time);if(UT[u.k].split)born.push(u);}B.u=B.u.filter(u=>u.hp>0);
      for(const u of born){spawn(UT[u.k].split,u.t,u.x-5,u.y-4);spawn(UT[u.k].split,u.t,u.x+5,u.y+4);}}
    const fs=new Set();for(const u of B.u)if(!neut(u))fs.add(fac(u));
    if(R&&R.time-R.hist.at(-1)[0]>=.25){const c0=B.u.filter(u=>u.t===0).length;R.hist.push([R.time,c0,B.u.length-c0]);}
    if(fs.size>1)B.fought=true;
    else if(B.fought){B.fought=false;const f=fs.size?[...fs][0]:-1;
      if(R){const c0=B.u.filter(u=>u.t===0).length;R.hist.push([R.time,c0,B.u.length-c0]);R.end=R.time;R.win=f;showEnd();}
      else if(!B.mode)B.win=()=>f===-1?LT('무승부!','Draw!'):LT(UT[f].name+' 승리!',UT[f].name+' wins!');}};

  const fxStep=dt=>{for(const f of B.fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92;}B.fx=B.fx.filter(f=>f.life>0);
    for(const b of B.bm)b.life-=dt;B.bm=B.bm.filter(b=>b.life>0);};
  let lastC=[-1,-1],lastCnt='';
  const render=t=>{g.clearRect(0,0,B.W,B.H);if(T.dirty)drawT();
    g.lineCap='round';for(const b of B.bm){g.globalAlpha=b.life/.35*.55;g.strokeStyle=b.c;g.lineWidth=9;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x2,b.y2);g.stroke();}g.globalAlpha=1;g.lineCap='butt';
    if(B.mode){g.save();g.setLineDash([4,6]);g.strokeStyle='#9a958a';g.lineWidth=1.5;g.beginPath();g.moveTo(B.W/2,0);g.lineTo(B.W/2,B.H);g.stroke();g.restore();}
    for(const p of B.p){const col=p.c;
      if(p.k==='band'||p.k==='tape'){g.strokeStyle=p.k==='tape'?'#8fb8e3':col;g.lineWidth=p.k==='tape'?4:2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.02,p.y-p.vy*.02);g.stroke();}
      else{const lift=Math.sin(Math.PI*Math.max(0,1-p.life/p.tot))*(p.k==='glue'?26:40);
        g.fillStyle=p.k==='glue'?'#fff':'#4a4e57';g.strokeStyle='#1b1a17';g.lineWidth=1.2;g.beginPath();
        if(p.k==='glue')g.arc(p.x,p.y-lift,4,0,7);else g.rect(p.x-4,p.y-lift-2,8,4);g.fill();g.stroke();}}
    B.u.sort((a,b)=>a.y-b.y);
    for(const u of B.u){const by=u.mv?Math.sin(t/70+u.bob)*1.2:0;drawU(g,u.k,colOf(u),u.x,u.y+by,u.ang,1,u.fl>0,u.slow>0,u.st>0);
      if(u.hp<u.max){const w=UT[u.k].r*2;g.fillStyle='rgba(27,26,23,.25)';g.fillRect(u.x-w/2,u.y-UT[u.k].r-7,w,2.5);g.fillStyle=colOf(u);g.fillRect(u.x-w/2,u.y-UT[u.k].r-7,w*Math.max(0,u.hp/u.max),2.5);}}
    for(const f of B.fx){g.globalAlpha=Math.min(1,f.life*3);g.fillStyle=f.c;g.fillRect(f.x-1.5,f.y-1.5,3,3);}g.globalAlpha=1;
    g.textAlign='center';
    if(B.win){const wt=B.win();g.font=(B.W<500?'32px':'44px')+' Jua, sans-serif';g.lineWidth=8;g.strokeStyle='#fdfcf6';g.strokeText(wt,B.W/2,B.H/2);g.fillStyle='#1b1a17';g.fillText(wt,B.W/2,B.H/2);}
    else if(!B.u.length){g.font='22px Jua, sans-serif';g.fillStyle='#6b665c';g.fillText(B.mode?LT('왼쪽은 파랑 편, 오른쪽은 빨강 편. 다 그리면 시작!','Left is Blue, right is Red. Draw, then Start!'):LT('아래에서 병사를 고르고 공책 위에 그어 보세요','Pick a soldier below and draw on the notebook'),B.W/2,B.H/2);}
    if(!B.run){g.font='20px Jua, sans-serif';g.fillStyle='#1b1a17';g.textAlign='center';g.fillText(LT('일시정지','Paused'),B.W/2,B.H*.3);}
    const c0=B.u.filter(u=>u.t===0).length,c1=B.u.length-c0;
    if(c0!==lastC[0]||c1!==lastC[1]){lastC=[c0,c1];$('#bs0').textContent=c0;$('#bs1').textContent=c1;const tot=c0+c1||2;
      $('#bb0').style.width=((c0||(tot===2?1:0))/tot*100)+'%';$('#bb1').style.width=((c1||(tot===2?1:0))/tot*100)+'%';}
    const cnt=new Map(),key=(t,k)=>B.mode?t+k:k;for(const u of B.u)cnt.set(key(u.t,u.k),(cnt.get(key(u.t,u.k))||0)+1);
    const cs=(B.mode?[0,1]:[0]).map(t=>Object.keys(UT).filter(k=>cnt.get(key(t,k))).map(k=>`<span><b style="color:${B.mode?TEAM[t].c:KC[k]}">●</b> ${UT[k].name} ${cnt.get(key(t,k))}</span>`).join('')).join('');
    if(cs!==lastCnt){lastCnt=cs;$('#bCnt').innerHTML=cs;}};

  const line=(k,t,x,y0,y1,stp)=>{for(let y=y0;y<=y1;y+=stp)spawn(k,t,x+(R2()-.5)*4,y);};
  const brush=(k,x,y)=>{const tr=TR[k];if(!tr){spawn(k,B.mode&&x>=B.W/2?1:0,x+(R2()-.5)*4,y+(R2()-.5)*4);return;}
    if(k==='tack'){const i=x/TC|0,j=y/TC|0;if(i>=0&&j>=0&&i<T.c&&j<T.r){T.g[i+j*T.c]=4;T.dirty=true;}return;}
    tPaint(x,y,tr.rad,tr.v);if(k==='erase')B.u=B.u.filter(u=>(u.x-x)**2+(u.y-y)**2>tr.rad**2);};
  const tLine=(k,x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/(TR[k].gap||5));for(let i=0;i<=n;i++)brush(k,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);};
  const demo=()=>{B.u=[];B.p=[];B.fx=[];B.bm=[];B.win='';B.fought=false;paper();T.g.fill(0);T.dirty=true;const W=B.W,H=B.H;
    tLine('wall',W*.5,H*.12,W*.5,H*.48);tLine('milk',W*.48,H*.66,W*.54,H*.8);tLine('tack',W*.42,H*.55,W*.42,H*.92);tLine('crumb',W*.56,H*.2,W*.6,H*.35);
    line('eraser',0,W*.32,H*.22,H*.78,20);line('pencil',0,W*.25,H*.2,H*.8,16);line('sling',0,W*.15,H*.3,H*.7,22);line('bandage',0,W*.2,H*.35,H*.65,40);line('plane',0,W*.08,H*.15,H*.4,26);
    line('ruler',1,W*.68,H*.25,H*.75,22);line('compass',1,W*.74,H*.3,H*.7,30);line('marker',1,W*.82,H*.3,H*.7,36);line('sharpener',1,W*.9,H*.4,H*.6,60);};
  const openBattle=()=>{fit();if(!B.seeded&&B.W){B.seeded=true;demo();}};

  let drawing=false,lastP=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
  cv.addEventListener('pointerdown',e=>{drawing=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}const [x,y]=pos(e);brush(B.kind,x,y);lastP=[x,y];});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;const [x,y]=pos(e),gap=TR[B.kind]?TR[B.kind].gap||5:UT[B.kind].gap;
    let dx=x-lastP[0],dy=y-lastP[1],d=Math.hypot(dx,dy);
    while(d>=gap){lastP=[lastP[0]+dx/d*gap,lastP[1]+dy/d*gap];brush(B.kind,lastP[0],lastP[1]);dx=x-lastP[0];dy=y-lastP[1];d=Math.hypot(dx,dy);}});
  for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,()=>{drawing=false;});

  $('#bUnits').innerHTML=Object.entries(UT).filter(([,s])=>!s.hide).map(([k,s])=>`<button class="ub" data-k="${k}" aria-pressed="false"><canvas width="80" height="80" aria-hidden="true"></canvas><span>${s.name}</span></button>`).join('');
  $('#bTerr').innerHTML=Object.entries(TR).map(([k,s])=>`<button class="ub" data-k="${k}" aria-pressed="false"><canvas width="80" height="80" aria-hidden="true"></canvas><span>${s.name}</span></button>`).join('');
  for(const b of $('#bTerr').querySelectorAll('.ub')){const c=b.querySelector('canvas').getContext('2d'),k=b.dataset.k;c.lineWidth=4;c.strokeStyle='#1b1a17';
    if(k==='wall'){rr(c,8,30,64,20,4);c.fillStyle='#f2e6a8';c.fill();c.stroke();c.lineWidth=2.5;c.beginPath();for(let x=18;x<70;x+=9){c.moveTo(x,30);c.lineTo(x,x%2?38:42);}c.stroke();}
    if(k==='milk'){c.beginPath();c.ellipse(36,44,28,18,0,0,7);c.ellipse(58,30,12,9,0,0,7);c.fillStyle='#f6f8fc';c.fill();c.strokeStyle='#a9bccf';c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(28,38,5,0,7);c.fill();}
    if(k==='crumb'){c.fillStyle='#d98c9b';for(const [x,y,r] of [[22,30,6],[40,46,8],[56,28,5],[30,56,5],[58,52,7],[44,22,4]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();}}
    if(k==='tack'){c.fillStyle='#f1c232';c.beginPath();c.arc(40,36,18,0,7);c.fill();c.stroke();c.fillStyle='#fff6c9';c.beginPath();c.arc(33,29,6,0,7);c.fill();c.beginPath();c.moveTo(40,54);c.lineTo(40,72);c.stroke();}
    if(k==='erase')drawU(c,'eraser','#8d8a84',40,42,0,2.8,false,false);}
  const icons=()=>{for(const b of $('#bUnits').querySelectorAll('.ub')){const c=b.querySelector('canvas').getContext('2d');c.clearRect(0,0,80,80);
      drawU(c,b.dataset.k,KC[b.dataset.k],40,42,0,2.8,false,false);}
    for(const b of document.querySelectorAll('#v-battle .ub'))b.setAttribute('aria-pressed',String(b.dataset.k===B.kind));
    const s=UT[B.kind],tr=TR[B.kind];$('#bInfo').textContent=tr?`${tr.name}: ${tr.d}`:LT(`${s.name}: ${s.d} 체력 ${s.hp} · ${s.heal?'치료 '+s.heal:'공격 '+s.dmg} · 사거리 ${s.range<20?'근접':s.range}`,`${s.name}: ${s.d} HP ${s.hp} · ${s.heal?'Heal '+s.heal:'Attack '+s.dmg} · Range ${s.range<20?'Melee':s.range}`);};
  for(const id of ['#bUnits','#bTerr'])$(id).addEventListener('click',e=>{const b=e.target.closest('.ub');if(!b)return;B.kind=b.dataset.k;icons();});
  const modeTxt=()=>B.mode?LT('팀 대전: 켜짐','Team Battle: ON'):LT('팀 대전: 꺼짐','Team Battle: OFF');
  const setMode=m=>{B.mode=m;B.started=false;B.win='';B.fought=false;for(const u of B.u){u.t=u.x<B.W/2?0:1;u.tg=null;}
    const b=$('#bMode');b.textContent=modeTxt();b.setAttribute('aria-pressed',String(!!m));
    $('#bScore').hidden=!m;$('#bStart').hidden=!m;lastCnt='';lastC=[-1,-1];};
  const hideEnd=()=>{B.st=null;$('#bEnd').hidden=true;$('#bStats').hidden=true;};
  const unstart=()=>{hideEnd();if(B.mode){B.started=false;$('#bStart').hidden=false;}};
  $('#bMode').onclick=()=>{hideEnd();setMode(B.mode?0:1);};
  const fmtT=s=>s<60?Math.max(1,Math.round(s))+LT('초','s'):Math.floor(s/60)+LT('분 ','m ')+Math.floor(s%60)+LT('초','s');
  const winName=f=>f===-1?LT('무승부','Draw'):LT(tmN(f)+' 편 승리',tmN(f)+' team wins');
  const showEnd=()=>{const f=B.st.win,h=$('#bEndT');h.textContent=winName(f)+'!';h.style.color=f===-1?'#fff':TEAM[f].c;$('#bEnd').hidden=false;};
  const icoTags=root=>{for(const c of root.querySelectorAll('canvas[data-k]')){c.width=c.height=60;drawU(c.getContext('2d'),c.dataset.k,c.dataset.c,30,32,0,2.1,false,false);}};
  const openStats=()=>{const R=B.st;if(!R)return;const f=R.win,end=R.end||R.time,H=R.hist;
    const now=[{},{}];for(const u of B.u)now[u.t][u.k]=(now[u.t][u.k]||0)+1;
    const tot=t=>Object.values(R.start[t]).reduce((a,b)=>a+b,0),left=t=>Object.values(now[t]).reduce((a,b)=>a+b,0);
    /* chart */
    const W=520,Hh=170,l=30,r=34,tp=10,bt=24,ym=Math.max(10,Math.ceil(Math.max(...H.map(h=>Math.max(h[1],h[2])))/10)*10),
      X=s=>l+(W-l-r)*(end?s/end:0),Y=n=>tp+(Hh-tp-bt)*(1-n/ym);
    const path=i=>H.map((h,j)=>(j?`L${X(h[0]).toFixed(1)} ${Y(H[j-1][i]).toFixed(1)} `:'M')+`${X(h[0]).toFixed(1)} ${Y(h[i]).toFixed(1)}`).join(' ');
    let svg=`<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${LT('시간에 따른 양 편 병사 수','Soldiers on each side over time')}">`;
    for(const v of [0,ym/2,ym])svg+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ece8de"/><text x="${l-6}" y="${Y(v)+4}" font-size="13" text-anchor="end" fill="#6b665c">${v}</text>`;
    for(const s of [0,end/2,end])svg+=`<text x="${X(s)}" y="${Hh-6}" font-size="13" text-anchor="middle" fill="#6b665c">${s?fmtT(s):LT('0초','0s')}</text>`;
    for(const i of [1,2]){const c=TEAM[i-1].c,last=H.at(-1)[i];svg+=`<path d="${path(i)}" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="${X(end)}" cy="${Y(last)}" r="4" fill="${c}"/><text x="${X(end)+8}" y="${Y(last)+4}" font-size="14" font-weight="700" fill="${c}">${last}</text>`;}
    svg+='</svg>';
    const team=t=>{const won=t===f,ks=Object.keys(UT).filter(k=>R.start[t][k]||now[t][k]);
      return `<div class="bmc${won?' won':''}" style="${won?`background:${TEAM[t].c};border-color:${TEAM[t].c}`:''}"><h4>${LT(tmN(t)+' 편'+(won?' · 승리':''),tmN(t)+' team'+(won?' · Winner':''))}</h4>`+
        ks.map(k=>`<div class="bmr"><canvas data-k="${k}" data-c="${TEAM[t].c}"></canvas><span>${UT[k].name}</span><span>${R.start[t][k]||0} → <b>${now[t][k]||0}</b></span></div>`).join('')+
        `<div class="bmr tot"><span>${LT('합계','Total')}</span><span>${tot(t)} → ${left(t)}</span></div></div>`;};
    /* facts */
    const facts=[];
    if(R.mvp)facts.push([R.mvp.k,TEAM[R.mvp.t].c,LT('최고의 병사','Top soldier'),LT(`${tmN(R.mvp.t)} 편 ${UT[R.mvp.k].name}이(가) 혼자 ${R.mvp.kills}명을 쓰러뜨렸어요.`,`${tmN(R.mvp.t)} team's ${UT[R.mvp.k].name} took down ${R.mvp.kills} ${R.mvp.kills===1?'enemy':'enemies'} all alone!`)]);
    const d=R.deaths.slice().sort((a,b)=>a-b);let bm=0,bt0=0;for(let i=0,j=0;i<d.length;i++){while(d[i]-d[j]>3)j++;if(i-j+1>bm){bm=i-j+1;bt0=d[j];}}
    if(bm)facts.push(['sharpener','#6b665c',LT('가장 치열했던 순간','Wildest moment'),LT(`${fmtT(bt0)}쯤, 3초 동안 ${bm}명이 쓰러졌어요.`,`Around ${fmtT(bt0)}, ${bm} ${bm===1?'soldier':'soldiers'} fell in just 3 seconds.`)]);
    if(f!==-1){const a=tot(f),b=tot(1-f);
      if(a<b)facts.push(['bandage',TEAM[f].c,LT('역전승','Comeback win'),LT(`${a} 대 ${b}로 적었는데도 이겼어요.`,`Won even though it was ${a} vs ${b}!`)]);
      else facts.push(['eraser',TEAM[f].c,LT('살아남은 병사','Survivors'),LT(`처음 ${a}명 가운데 ${left(f)}명이 끝까지 남았어요.`,`${left(f)} of ${a} soldiers made it to the end.`)]);}
    const ratio=f===-1?0:left(f)/Math.max(1,tot(f)),how=f===-1?LT('둘 다 모두 쓰러졌어요','Both sides were wiped out'):ratio>=.6?LT('여유 있게 이겼어요','An easy win'):ratio>=.25?LT('이겼어요','A win'):LT('아슬아슬하게 이겼어요','A super close win');
    $('#bStBody').innerHTML=`<h3 id="bStT" style="color:${f===-1?'#1b1a17':TEAM[f].c}">${winName(f)}</h3><p class="bmsub">${LT(`${fmtT(end)} 만에 ${how}.`,`${how} in ${fmtT(end)}.`)}</p>`+
      `<div class="bmc"><h4>${LT('남은 병사 수','Soldiers left')}</h4>${svg}</div><div class="bmteams">${team(0)}${team(1)}</div>`+
      `<div class="bmfacts">${facts.map(([k,c,t,s])=>`<div class="bmc"><canvas data-k="${k}" data-c="${c}"></canvas><b>${t}</b><p>${s}</p></div>`).join('')}</div>`;
    icoTags($('#bStBody'));$('#bStats').hidden=false;$('#bStX').focus();};
  $('#bStat').onclick=openStats;
  $('#bStX').onclick=()=>{$('#bStats').hidden=true;$('#bStat').focus();};
  $('#bStats').addEventListener('click',e=>{if(e.target.id==='bStats')$('#bStats').hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#bStats').hidden)$('#bStats').hidden=true;});
  $('#bNew').onclick=()=>{B.u=[];B.p=[];B.fx=[];B.bm=[];B.win='';B.fought=false;paper();unstart();};
  const tab=t=>{$('#bTabU').setAttribute('aria-pressed',String(!t));$('#bTabT').setAttribute('aria-pressed',String(t));$('#bUnits').hidden=t;$('#bTerr').hidden=!t;};
  $('#bTabU').onclick=()=>tab(false);$('#bTabT').onclick=()=>tab(true);
  $('#bStart').onclick=()=>{B.started=true;B.win='';B.fought=false;$('#bStart').hidden=true;
    const st=[{},{}];let c0=0;for(const u of B.u){u.kills=0;st[u.t][u.k]=(st[u.t][u.k]||0)+1;if(!u.t)c0++;}
    B.st={time:0,hist:[[0,c0,B.u.length-c0]],start:st,deaths:[],mvp:null,end:null,win:null};};
  $('#bRun').onclick=function(){B.run=!B.run;this.textContent=B.run?LT('일시정지','Pause'):LT('계속','Resume');};
  $('#bDemo').onclick=()=>{demo();unstart();};
  $('#bClr').onclick=()=>{B.u=[];B.p=[];B.fx=[];B.bm=[];T.g.fill(0);T.dirty=true;B.win='';B.fought=false;paper();unstart();};
  $('#bSnd').onclick=function(){B.snd=!B.snd;if(B.snd&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(_){B.snd=false;}}
    this.textContent=B.snd?LT('소리 켜짐','Sound On'):LT('소리 꺼짐','Sound Off');this.setAttribute('aria-pressed',String(B.snd));};
  const bLang=()=>{cv.setAttribute('aria-label',LT('전장. 병사를 고르고 드래그해서 배치. 종류가 다른 병사끼리 싸워요. 팀 대전을 켜면 왼쪽은 파랑, 오른쪽은 빨강 편이에요','Battlefield. Pick a soldier and drag to place them. Different kinds fight each other. With Team Battle on, the left side is Blue and the right side is Red'));
    $('#bStX').setAttribute('aria-label',LT('닫기','Close'));$('#bMode').textContent=modeTxt();
    $('#bRun').textContent=B.run?LT('일시정지','Pause'):LT('계속','Resume');$('#bSnd').textContent=B.snd?LT('소리 켜짐','Sound On'):LT('소리 꺼짐','Sound Off');
    for(const b of document.querySelectorAll('#v-battle .ub'))b.querySelector('span').textContent=(UT[b.dataset.k]||TR[b.dataset.k]).name;
    lastCnt='';if(B.st&&B.st.end!=null&&!$('#bEnd').hidden)showEnd();icons();};
  bLang();LANGCB.push(bLang);
  let bl=0;
  const loop=t=>{const dt=Math.min(.033,(t-(bl||t))/1000);bl=t;
    if(!$('#v-battle').hidden&&B.W){if(B.run){if(!B.mode||B.started)step(dt);fxStep(dt);}render(t);}
    requestAnimationFrame(loop);};
  requestAnimationFrame(loop);

