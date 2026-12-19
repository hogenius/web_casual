  /* ===== 솔캣 캠핑장 =====
     캔버스 논리 크기 800×880. 기획과 숫자: tools/specs/camp.md
     cm.n×cm.n 판, cm.reg[칸] = 구역 번호, cm.sol[줄] = 답 텐트의 칸(열), cm.st[칸] = 0 빈칸, 1 텐트, 2 ✕.
     구역·가로줄·세로줄마다 텐트 1개, 텐트끼리 붙으면 안 됨(대각선도). 답이 하나이고 cmLogic(쉬운 생각)만으로 풀리는 판만 낸다 */
  S.camp=S.camp||{best:0,lv:1,help:true};
  const cmCv=$('#cmCv'),cmX=cmCv.getContext('2d'),CMW=800,CMH=880,CMB={x:40,y:140,w:720},CMINK='#1b1a17';
  /* 단계표: [몇 단계부터, 판 크기, 3칸 이하 구역 최소] */
  const CMLV=[[1,5,2],[4,6,2],[8,7,1],[13,8,0]];
  const CMC=['#ff9e9e','#ffc46b','#fff07a','#a6e87a','#7fd6ff','#b3adff','#f7a6e0','#8fe0c8'];
  const cm={n:5,reg:[],sol:[],st:[],won:false,wonT:0,hint:1,cur:-1,keys:false,drag:null,clock:0,pop:{},bad:[],fx:[]};
  const cmLv=()=>CMLV.filter(l=>S.camp.lv>=l[0]).pop();
  const cmShuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const CMDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const cmFit=()=>{const r=cmCv.getBoundingClientRect();if(!r.width)return;const d=CMDPR();cmCv.width=Math.round(r.width*d);cmCv.height=Math.round(r.height*d);cmX.setTransform(cmCv.width/CMW,0,0,cmCv.height/CMH,0,0);};
  window.addEventListener('resize',cmFit);
  /* ---- 판 만들기 ---- */
  /* 답: 줄마다 한 열, 열이 겹치지 않고 옆 줄과 2칸 이상 떨어짐 */
  const cmQueens=n=>{const c=[],used=[],go=r=>{if(r===n)return true;for(const x of cmShuf([...Array(n).keys()])){if(used[x]||r&&Math.abs(c[r-1]-x)<2)continue;used[x]=1;c[r]=x;if(go(r+1))return true;used[x]=0;}return false;};return go(0)?c:null;};
  /* 구역: 답 칸에서 시작해 무게를 따라 한 칸씩 넓힌다(무게가 작은 구역은 작게 남는다) */
  const cmGrow=(n,q)=>{const reg=Array(n*n).fill(-1),w=q.map(()=>Math.pow(Math.random(),1.6)+.04);q.forEach((x,i)=>reg[i*n+x]=i);let left=n*n-n;
    while(left){let r=0,s=Math.random()*w.reduce((a,b)=>a+b);while((s-=w[r])>0)r++;const opt=[];
      for(let k=0;k<n*n;k++)if(reg[k]===r)for(const [dy,dx] of [[0,1],[1,0],[0,-1],[-1,0]]){const y=Math.floor(k/n)+dy,x=k%n+dx;if(y>=0&&y<n&&x>=0&&x<n&&reg[y*n+x]<0)opt.push(y*n+x);}
      if(!opt.length){w[r]=0;continue;}reg[opt[Math.floor(Math.random()*opt.length)]]=r;left--;}return reg;};
  /* 답의 수(2에서 멈춤) */
  const cmCount=(n,reg)=>{let k=0;const col=[],rg=[],go=(r,p)=>{if(k>1)return;if(r===n){k++;return;}for(let x=0;x<n;x++){const g=reg[r*n+x];if(col[x]||rg[g]||r&&Math.abs(p-x)<2)continue;col[x]=rg[g]=1;go(r+1,x);col[x]=rg[g]=0;}};go(0,0);return k;};
  /* 쉬운 생각만으로 풀리나: 남은 칸이 하나면 놓기, 놓으면 지우기, 한 줄에 몰린 구역, 놓으면 다른 곳이 막히는 칸 지우기 */
  const cmLogic=(n,reg)=>{const N=n*n,cand=Array(N).fill(true),put=[],U=[];
    for(let i=0;i<n;i++){U.push([...Array(n).keys()].map(x=>i*n+x));U.push([...Array(n).keys()].map(y=>y*n+i));U.push([...Array(N).keys()].filter(k=>reg[k]===i));}
    const near=(a,b)=>Math.abs(Math.floor(a/n)-Math.floor(b/n))<=1&&Math.abs(a%n-b%n)<=1;
    const hit=(c,k)=>k!==c&&(Math.floor(k/n)===Math.floor(c/n)||k%n===c%n||reg[k]===reg[c]||near(c,k));
    const done=u=>u.some(k=>put[k]);
    const place=c=>{put[c]=true;for(let k=0;k<N;k++)if(hit(c,k))cand[k]=false;cand[c]=false;};
    for(let ch=true,g=0;ch&&g<200;g++){ch=false;
      for(const u of U){if(done(u))continue;const c=u.filter(k=>cand[k]);if(!c.length)return false;if(c.length===1){place(c[0]);ch=true;}}
      for(const u of U){if(done(u))continue;const c=u.filter(k=>cand[k]);
        for(const f of [k=>'r'+Math.floor(k/n),k=>'c'+k%n,k=>'g'+reg[k]]){const s=new Set(c.map(f));if(s.size!==1)continue;const key=[...s][0];
          for(let k=0;k<N;k++)if(cand[k]&&f(k)===key&&!u.includes(k)){cand[k]=false;ch=true;}}}
      for(let c=0;c<N;c++){if(!cand[c])continue;for(const u of U){if(done(u)||u.includes(c))continue;if(u.every(k=>!cand[k]||hit(c,k))){cand[c]=false;ch=true;break;}}}}
    return put.filter(Boolean).length===n;};
  const cmGen=(n,easy)=>{for(let t=0;t<3000;t++){const q=cmQueens(n),reg=cmGrow(n,q),sz=q.map((_,i)=>reg.filter(g=>g===i).length);
      if(sz.filter(s=>s<=3).length<easy||cmCount(n,reg)!==1||!cmLogic(n,reg))continue;
      /* 구역 색은 번호를 섞어서 */
      const o=cmShuf([...Array(n).keys()]);return {reg:reg.map(g=>o[g]),sol:q,tries:t+1};}return null;};
  /* ---- 소리: 텐트는 "퐁", 다 풀면 "모닥불 오르골"(사용자가 후보 중 고름) ---- */
  const cmBox=(f,t,v)=>{for(const [m,a,d] of [[1,1,.3],[3,.16,.1],[5.4,.05,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  const cmPong=(t,v)=>{const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.setValueAtTime(300,t);o.frequency.linearRampToValueAtTime(620,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setTargetAtTime(0,t+.042,.05);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+.4);};
  const cmSnd=k=>{if(!cAudio())return;const t=cAC.currentTime;
    if(k==='tent')cmPong(t,.3);
    if(k==='x')tone(1200,t,.04,'sine',.06);
    if(k==='clear')tone(300,t,.06,'sine',.08,200);
    if(k==='win'){[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>cmBox(f,t+.05+i*.1,.2));[1046.5,1318.5,1568].forEach((f,i)=>cmBox(f,t+.65,i?.11:.13));}};
  /* ---- 글 ---- */
  const cmSay=()=>{const b=cm.bad.length,t=cm.st.filter(s=>s===1).length;$('#cmMsg').textContent=cm.won?LT('모두 꿀잠 자요! 다음 단계로 가 봐요.','Everyone is sleeping well! On to the next stage.')
    :b?LT('빨간 텐트는 규칙에 안 맞아요. 같은 줄이나 같은 색이거나, 서로 붙어 있어요.','Red tents break a rule: same row, column or color, or touching.')
    :t?LT(`텐트 ${t}개를 놓았어요. ${cm.n}개를 다 놓아 봐요.`,`${t} of ${cm.n} tents placed.`):LT('색깔마다, 줄마다 텐트를 하나씩! 텐트끼리는 붙이지 않아요.','One tent in each color and each row and column. Tents must not touch.');};
  const cmPaint=()=>{$('#cmScore').textContent=S.camp.lv;$('#cmBestLine').textContent=S.camp.best?LT(`최고 ${S.camp.best}단계까지 깼어요`,`Best: ${S.camp.best} cleared`):'';
    $('#cmGo').textContent=cm.won?LT('다음 단계','Next stage'):LT('다른 판으로','Another board');$('#cmGo').classList.toggle('ghost',!cm.won);
    $('#cmHintT').textContent=LT(`힌트 (${cm.hint}번)`,`Hint (${cm.hint})`);$('#cmHint').disabled=cm.won||!cm.hint;
    $('#cmHelp').textContent=S.camp.help?LT('도와주기 켜짐','Helper on'):LT('도와주기 꺼짐','Helper off');$('#cmHelp').setAttribute('aria-pressed',String(!!S.camp.help));
    cmCv.setAttribute('aria-label',LT(`${cm.n}×${cm.n} 캠핑장 퍼즐 판`,`${cm.n} by ${cm.n} campsite puzzle board`));};
  LANGCB.push(()=>{cmPaint();cmSay();});
  /* ---- 판 상태 ---- */
  const cmNew=()=>{const l=cmLv(),g=cmGen(l[1],l[2]);Object.assign(cm,{n:l[1],reg:g.reg,sol:g.sol,st:Array(l[1]*l[1]).fill(0),won:false,wonT:0,hint:1,cur:-1,drag:null,pop:{},bad:[],fx:[]});cmPaint();cmSay();};
  /* 규칙에 어긋난 텐트들 */
  const cmCheck=()=>{const n=cm.n,T=[];cm.st.forEach((s,k)=>{if(s===1)T.push(k);});
    cm.bad=T.filter(a=>T.some(b=>b!==a&&(Math.floor(a/n)===Math.floor(b/n)||a%n===b%n||cm.reg[a]===cm.reg[b]||Math.abs(Math.floor(a/n)-Math.floor(b/n))<=1&&Math.abs(a%n-b%n)<=1)));
    if(T.length===n&&!cm.bad.length&&!cm.won){cm.won=true;cm.wonT=0;cm.drag=null;S.camp.best=Math.max(S.camp.best||0,S.camp.lv);S.camp.lv++;save();cmSnd('win');cmPaint();}
    cmSay();};
  /* 도와주기: 텐트 때문에 못 오는 칸 */
  const cmBlocked=()=>{const n=cm.n,b=Array(n*n).fill(false);if(!S.camp.help)return b;cm.st.forEach((s,c)=>{if(s!==1)return;for(let k=0;k<n*n;k++)if(k!==c&&(Math.floor(k/n)===Math.floor(c/n)||k%n===c%n||cm.reg[k]===cm.reg[c]||Math.abs(Math.floor(k/n)-Math.floor(c/n))<=1&&Math.abs(k%n-c%n)<=1))b[k]=true;});return b;};
  const cmSet=(k,v)=>{if(cm.won||cm.st[k]===v)return;cm.st[k]=v;cm.pop[k]=1;cmSnd(v===1?'tent':v===2?'x':'clear');cmCheck();};
  const cmTap=k=>cmSet(k,(cm.st[k]+1)%3);
  const cmHint=()=>{if(cm.won||!cm.hint)return;const n=cm.n,todo=cm.sol.map((x,y)=>y*n+x).filter(k=>cm.st[k]!==1);if(!todo.length)return;cm.hint--;$('#cmHint').blur();
    /* 답이 아닌 텐트는 먼저 치운다 */
    cm.st.forEach((s,k)=>{if(s===1&&cm.sol[Math.floor(k/n)]!==k%n)cm.st[k]=0;});const k=todo[Math.floor(Math.random()*todo.length)];cm.fx.push({k,l:1.2});cmSet(k,1);cmPaint();};
  /* ---- 조작 ---- */
  const cmCell=e=>{const r=cmCv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*CMW-CMB.x,y=(e.clientY-r.top)/r.height*CMH-CMB.y,s=CMB.w/cm.n;
    if(x<0||y<0||x>=CMB.w||y>=CMB.w)return -1;return Math.floor(y/s)*cm.n+Math.floor(x/s);};
  /* 누르고 떼면 한 칸 바꾸기. 누른 채 다른 칸으로 가면 끌기: 빈칸에서 시작하면 ✕ 칠하기, ✕에서 시작하면 ✕ 지우기 */
  cmCv.addEventListener('pointerdown',e=>{e.preventDefault();if(cm.won){if(cm.wonT>.6)cmNext();return;}if(cm.drag)return;const k=cmCell(e);if(k<0)return;try{cmCv.setPointerCapture(e.pointerId);}catch{}cm.keys=false;cm.drag={id:e.pointerId,k0:k,last:k,on:false,mode:cm.st[k]===2?0:2};});
  cmCv.addEventListener('pointermove',e=>{const d=cm.drag;if(!d||d.id!==e.pointerId)return;const k=cmCell(e);if(k<0||k===d.last)return;d.last=k;
    if(!d.on){d.on=true;if(cm.st[d.k0]!==1)cmSet(d.k0,d.mode);}if(cm.st[k]!==1)cmSet(k,d.mode);});
  const cmUp=e=>{const d=cm.drag;if(!d||d.id!==e.pointerId)return;cm.drag=null;if(!d.on&&e.type==='pointerup')cmTap(d.k0);};
  for(const k of ['pointerup','pointercancel','lostpointercapture'])cmCv.addEventListener(k,cmUp);
  cmCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-camp').hidden||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;const n=cm.n,v={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
    if(v){e.preventDefault();cm.keys=true;if(cm.cur<0){cm.cur=0;return;}const y=Math.min(n-1,Math.max(0,Math.floor(cm.cur/n)+v[0])),x=Math.min(n-1,Math.max(0,cm.cur%n+v[1]));cm.cur=y*n+x;return;}
    if(e.key===' '){e.preventDefault();if(cm.won){cmNext();return;}if(cm.cur>=0)cmSet(cm.cur,cm.st[cm.cur]===1?0:1);}
    if(e.key==='x'||e.key==='X'){if(cm.cur>=0&&!cm.won)cmSet(cm.cur,cm.st[cm.cur]===2?0:2);}});
  const cmNext=()=>{cmNew();$('#cmGo').blur();};
  $('#cmGo').onclick=cmNext;$('#cmHint').onclick=cmHint;
  $('#cmHelp').onclick=()=>{S.camp.help=!S.camp.help;save();cmPaint();};
  $('#cmReset').onclick=()=>{if(S.camp.lv===1&&!cm.won)return;S.camp.lv=1;save();cmNew();$('#cmReset').blur();};
  /* ---- 그리기 ---- */
  const cmInk=(x,w=4)=>{x.lineWidth=w;x.strokeStyle=CMINK;x.stroke();};
  /* 텐트: 가운데 (0,0), 크기 100 기준. open이면 솔캣 친구가 고개를 내민다 */
  const cmTent=(x,col,bad,open,ph)=>{x.lineJoin=x.lineCap='round';x.fillStyle='rgba(27,26,23,.18)';x.beginPath();x.ellipse(0,33,40,8,0,0,7);x.fill();
    x.beginPath();x.moveTo(-40,32);x.lineTo(0,-34);x.lineTo(40,32);x.closePath();x.fillStyle=bad?'#ff5d5d':col;x.fill();cmInk(x,5);
    x.save();x.clip();x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(0,-34);x.lineTo(-14,32);x.lineTo(-4,32);x.closePath();x.fill();x.restore();
    if(open){x.beginPath();x.moveTo(-18,32);x.lineTo(0,0);x.lineTo(18,32);x.closePath();x.fillStyle='#3a2a20';x.fill();cmInk(x,4);
      x.save();x.translate(0,20+Math.sin(ph)*1.5);x.fillStyle=['#ffb347','#d9d4cc','#8a8a8a','#f2e1c5'][Math.floor(ph)%4];for(const s of [-1,1]){x.beginPath();x.moveTo(s*4,-10);x.lineTo(s*13,-20);x.lineTo(s*14,-4);x.closePath();x.fill();cmInk(x,3);}
      x.beginPath();x.arc(0,0,14,0,7);x.fill();cmInk(x,3.5);x.fillStyle=CMINK;for(const s of [-5,5]){x.beginPath();x.moveTo(s-3,-1);x.quadraticCurveTo(s,-4,s+3,-1);x.lineWidth=2.4;x.stroke();}
      x.beginPath();x.arc(0,4,2.4,0,7);x.fill();x.restore();x.beginPath();x.moveTo(-18,32);x.lineTo(0,0);x.lineTo(18,32);cmInk(x,4);}
    else{x.beginPath();x.moveTo(-14,32);x.lineTo(0,6);x.lineTo(14,32);x.closePath();x.fillStyle='#3a2a20';x.fill();cmInk(x,4);x.beginPath();x.moveTo(0,6);x.quadraticCurveTo(12,18,18,32);x.lineTo(14,32);x.fillStyle=bad?'#c93b3b':'rgba(0,0,0,.18)';x.fill();}
    x.beginPath();x.moveTo(0,-34);x.lineTo(0,-50);cmInk(x,4);x.beginPath();x.moveTo(0,-50);x.lineTo(16,-45);x.lineTo(0,-40);x.closePath();x.fillStyle='#ffe14a';x.fill();cmInk(x,3);
    if(bad){x.beginPath();x.moveTo(30,-30);x.lineTo(30,-14);cmInk(x,6);x.lineWidth=3.5;x.strokeStyle='#fff';x.stroke();x.beginPath();x.arc(30,-5,3.5,0,7);x.fillStyle='#fff';x.fill();cmInk(x,2.5);}};
  const cmSky=x=>{const q=Math.min(1,cm.won?cm.wonT/1.2:0),mix=(a,b)=>{const p=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),A=p(a),B=p(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*q)).join(',')})`;};
    const g=x.createLinearGradient(0,0,0,140);g.addColorStop(0,mix('#7fc8ff','#1d2560'));g.addColorStop(1,mix('#dff4ff','#5a5aa8'));x.fillStyle=g;x.fillRect(0,0,CMW,140);
    if(q>.2){x.globalAlpha=q;x.fillStyle='#fff7d0';for(let i=0;i<22;i++){x.beginPath();x.arc((i*173+31)%800,(i*41+9)%90,1.6+i%3*.7,0,7);x.fill();}x.globalAlpha=1;}
    x.fillStyle=q>.5?'#fff1b0':'#ffe36b';x.beginPath();x.arc(560,52,26,0,7);x.fill();
    x.fillStyle=mix('#4fae7c','#1f4f4a');x.beginPath();x.moveTo(0,140);for(let i=0;i<=20;i++)x.lineTo(i*40,108+Math.sin(i*1.7)*10-(i%3?0:16));x.lineTo(CMW,140);x.fill();
    x.fillStyle=mix('#3c8f5e','#173f3c');for(const [a,h] of [[30,62],[90,46],[640,54],[700,72],[760,48]]){x.beginPath();x.moveTo(a-24,136);x.lineTo(a,136-h);x.lineTo(a+24,136);x.fill();}
    /* 모닥불: 다 풀면 불이 붙는다 */
    x.save();x.translate(690,118);x.lineJoin=x.lineCap='round';for(const r of [-.4,.4]){x.save();x.rotate(r);x.beginPath();x.roundRect(-24,-5,48,10,5);x.fillStyle='#8a5a3a';x.fill();cmInk(x,3.5);x.restore();}
    if(q>0){const f=1+Math.sin(cm.clock*14)*.08;x.scale(q*f,q/f);x.beginPath();x.moveTo(0,-46);x.bezierCurveTo(22,-22,18,0,0,0);x.bezierCurveTo(-18,0,-22,-22,0,-46);x.fillStyle='#ff8a3d';x.fill();cmInk(x,3.5);x.beginPath();x.moveTo(0,-26);x.bezierCurveTo(10,-12,8,-2,0,-2);x.bezierCurveTo(-8,-2,-10,-12,0,-26);x.fillStyle='#ffe14a';x.fill();}
    x.restore();
    const n=cm.st.filter(s=>s===1).length,txt=(s,a,b,al,c)=>{x.font='44px Jua,sans-serif';x.textAlign=al;x.textBaseline='middle';x.lineWidth=8;x.lineJoin='round';x.strokeStyle=CMINK;x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);};
    txt(LT(`${cm.won?S.camp.lv-1:S.camp.lv}단계`,`Stage ${cm.won?S.camp.lv-1:S.camp.lv}`),26,44,'left','#fff');txt(`${n} / ${cm.n}`,CMW/2-30,44,'center',cm.bad.length?'#ff8f8f':'#fff');
    x.save();x.translate(CMW/2-120,46);x.scale(.36,.36);cmTent(x,'#ff8a3d',false,false,0);x.restore();};
  const cmDraw=()=>{const x=cmX,n=cm.n,s=CMB.w/n,B=CMB,bl=cmBlocked(),bad=new Set(cm.bad);x.lineJoin=x.lineCap='round';x.fillStyle='#fdf6e3';x.fillRect(0,0,CMW,CMH);cmSky(x);
    /* 구역 색과 풀 */
    for(let k=0;k<n*n;k++){const px=B.x+k%n*s,py=B.y+Math.floor(k/n)*s;x.fillStyle=CMC[cm.reg[k]];x.fillRect(px,py,s+.5,s+.5);
      x.strokeStyle='rgba(27,26,23,.13)';x.lineWidth=3;for(let i=0;i<2;i++){const a=px+s*(.22+((k*7+i*5)%10)*.06),b=py+s*(.3+i*.42);x.beginPath();x.moveTo(a-6,b-7);x.lineTo(a,b);x.lineTo(a+5,b-9);x.stroke();}}
    if(cm.won){x.globalAlpha=Math.min(.42,cm.wonT*.35);x.fillStyle='#1d2560';x.fillRect(B.x,B.y,B.w,B.w);x.globalAlpha=1;}
    for(let k=0;k<n*n;k++)if(bl[k]&&cm.st[k]!==1){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(B.x+k%n*s,B.y+Math.floor(k/n)*s,s+.5,s+.5);}
    /* 칸 선(가늘게), 구역 경계(굵게) */
    x.strokeStyle='rgba(27,26,23,.25)';x.lineWidth=2;x.beginPath();for(let i=1;i<n;i++){x.moveTo(B.x+i*s,B.y);x.lineTo(B.x+i*s,B.y+B.w);x.moveTo(B.x,B.y+i*s);x.lineTo(B.x+B.w,B.y+i*s);}x.stroke();
    x.strokeStyle=CMINK;x.lineWidth=6;x.beginPath();for(let k=0;k<n*n;k++){const px=B.x+k%n*s,py=B.y+Math.floor(k/n)*s;
      if(k%n<n-1&&cm.reg[k]!==cm.reg[k+1]){x.moveTo(px+s,py);x.lineTo(px+s,py+s);}if(k<n*n-n&&cm.reg[k]!==cm.reg[k+n]){x.moveTo(px,py+s);x.lineTo(px+s,py+s);}}x.stroke();
    x.beginPath();x.roundRect(B.x,B.y,B.w,B.w,6);cmInk(x,7);
    /* 못 오는 칸, ✕, 텐트 */
    for(let k=0;k<n*n;k++){const cx=B.x+(k%n+.5)*s,cy=B.y+(Math.floor(k/n)+.5)*s,st=cm.st[k],p=cm.pop[k]||0;
      if(bl[k]&&st!==1&&st!==2){x.fillStyle='rgba(27,26,23,.4)';x.beginPath();x.arc(cx,cy,s*.06,0,7);x.fill();}
      if(st===2){const r=s*.16*(1+p*.4);x.beginPath();x.moveTo(cx-r,cy-r);x.lineTo(cx+r,cy+r);x.moveTo(cx+r,cy-r);x.lineTo(cx-r,cy+r);x.lineWidth=s*.07;x.strokeStyle=CMINK;x.stroke();}
      if(st===1){const sh=bad.has(k)?Math.sin(cm.clock*30)*s*.02:0;x.save();x.translate(cx+sh,cy+s*.02);const z=s/118*(1+p*.25-(cm.won?Math.abs(Math.sin(cm.clock*6+k))*.04:0));x.scale(z,z);
        cmTent(x,['#ff8a3d','#4d9bff','#9b5de5','#2fbf71','#ff5d8f','#f2b400','#00a6a6','#ff7a59'][cm.reg[k]],bad.has(k),cm.won&&cm.wonT>.5+Math.floor(k/n)*.08,k*1.37);x.restore();}}
    for(const f of cm.fx){const cx=B.x+(f.k%n+.5)*s,cy=B.y+(Math.floor(f.k/n)+.5)*s;x.globalAlpha=Math.min(1,f.l);x.beginPath();x.arc(cx,cy,s*(.5+(1.2-f.l)*.3),0,7);x.lineWidth=7;x.strokeStyle='#fff27a';x.stroke();x.globalAlpha=1;}
    if(cm.keys&&cm.cur>=0&&!cm.won){const px=B.x+cm.cur%n*s,py=B.y+Math.floor(cm.cur/n)*s;x.setLineDash([12,8]);x.lineDashOffset=-cm.clock*30;x.beginPath();x.roundRect(px+5,py+5,s-10,s-10,8);x.lineWidth=5;x.strokeStyle='#fff';x.stroke();x.setLineDash([]);}
    if(cm.won&&cm.wonT>1){x.globalAlpha=Math.min(1,cm.wonT-1);x.fillStyle='rgba(17,20,50,.72)';x.fillRect(0,B.y+B.w/2-45,CMW,90);x.fillStyle='#fff';x.font='40px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';
      x.fillText(LT('판을 누르면 다음 단계예요','Tap the board for the next stage'),CMW/2,B.y+B.w/2);x.globalAlpha=1;}};
  let cmPrev=0;
  const cmLoop=ts=>{requestAnimationFrame(cmLoop);if($('#v-camp').hidden){cmPrev=0;cm.drag=null;return;}
    if(!cmCv.width||Math.abs(cmCv.getBoundingClientRect().width*CMDPR()-cmCv.width)>2)cmFit();
    const dt=Math.max(0,Math.min(.04,cmPrev?(ts-cmPrev)/1000:0));cmPrev=ts;cm.clock+=dt;if(cm.won)cm.wonT+=dt;
    for(const k in cm.pop)if((cm.pop[k]-=dt*6)<=0)delete cm.pop[k];for(const f of cm.fx)f.l-=dt;cm.fx=cm.fx.filter(f=>f.l>0);cmDraw();};
  requestAnimationFrame(cmLoop);
  ENTER.camp=()=>{if(!cm.reg.length)cmNew();cmFit();cmPaint();cmSay();};
