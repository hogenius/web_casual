  /* ===== 솔캣 젤리 쌓기 =====
     떨어지는 젤리(2~5칸 한 덩어리)를 옮기고 돌려 10×10 유리그릇에 쌓는다. 가로줄이 꽉 차면 솔캣이 먹는다.
     같은 색은 닿으면 한 덩어리로 붙고, 줄이 사라지면 받침을 잃은 덩어리가 덩어리째 떨어져 연쇄가 생긴다.
     판 jl.g[y*10+x] = 0(빈칸) 또는 색 번호+1. 차례 jl.ph: play(내려오는 중) → eat(먹는 중) → fall(떨어지는 중) → play … over(끝)
     숫자는 tools/specs/jelly.md */
  S.jelly=S.jelly||{best:0};
  const jlCv=$('#jlCv'),jlX=jlCv.getContext('2d'),JLW=480,JLH=540,JLN=10,JLC=42,JLL=30,JLT=96;
  const JLCOL=['#ff7f9f','#ffd23f','#6cc6f5','#8fd96b','#b99cff'];
  const JLPT=[0,100,250,450,700],JLLOCK=.45,JLEAT=.45,JLFALL=.05;
  const jlTick=()=>Math.max(.22,.75-.06*Math.floor(jl.lines/10));
  /* 모양: 줄 수가 min을 넘으면 나오고, w만큼 자주 나온다 */
  const JLSH=[
    {min:0,w:3,c:[[0,0],[1,0]]},{min:0,w:3,c:[[0,0],[1,0],[2,0]]},{min:0,w:4,c:[[0,0],[0,1],[1,1]]},
    {min:5,w:3,c:[[0,0],[1,0],[0,1],[1,1]]},{min:5,w:3,c:[[0,0],[0,1],[1,1],[2,1]]},{min:5,w:3,c:[[2,0],[0,1],[1,1],[2,1]]},
    {min:15,w:1.5,c:[[0,0],[1,0],[0,1],[1,1],[2,1]]},{min:15,w:1.5,c:[[1,0],[2,0],[0,1],[1,1],[2,1]]},
    {min:15,w:1,c:[[0,0],[2,0],[0,1],[1,1],[2,1]]},{min:15,w:1,c:[[0,0],[0,1],[0,2],[1,2],[2,2]]}];
  const jl={g:Array(100).fill(0),ids:null,ph:'idle',p:null,next:null,score:0,lines:0,chain:0,yum:0,tick:0,lock:0,resets:0,low:0,num:0,
    hold:null,drag:null,eat:null,fallT:0,moved:null,wob:null,pops:[],endT:-9999,nb:false};
  /* --- 규칙 (판을 받아 판을 돌려주는 함수들) --- */
  const jlSize=c=>[Math.max(...c.map(q=>q[0]))+1,Math.max(...c.map(q=>q[1]))+1];
  const jlRot=c=>{const w=jlSize(c)[0];return c.map(([x,y])=>[y,w-1-x]);};/* 시계 반대 방향 */
  const jlFits=(g,c,x,y)=>c.every(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&X<JLN&&Y<JLN&&(Y<0||!g[Y*JLN+X]);});
  const jlLumps=g=>{const ids=Array(100).fill(0);let n=0;
    for(let k=0;k<100;k++){if(!g[k]||ids[k])continue;n++;const st=[k];ids[k]=n;
      while(st.length){const q=st.pop(),x=q%JLN;
        for(const r of [x>0?q-1:-1,x<JLN-1?q+1:-1,q-JLN,q+JLN])if(r>=0&&r<100&&!ids[r]&&g[r]===g[k]){ids[r]=n;st.push(r);}}}
    return ids;};
  /* 받침 없는 덩어리를 모두 한 칸 내린다. 내려간 칸 모음(없으면 null)을 돌려준다 */
  const jlFallStep=(g,ids)=>{const sup=new Set();
    for(let more=true;more;){more=false;for(let k=99;k>=0;k--)if(g[k]&&!sup.has(ids[k])&&(k>=90||(g[k+JLN]&&sup.has(ids[k+JLN])))){sup.add(ids[k]);more=true;}}
    const mv=new Set();for(let k=89;k>=0;k--)if(g[k]&&!sup.has(ids[k])){g[k+JLN]=g[k];ids[k+JLN]=ids[k];g[k]=0;ids[k]=0;mv.add(k+JLN);}
    return mv.size?mv:null;};
  const jlFullRows=g=>{const r=[];for(let y=0;y<JLN;y++)if(g.slice(y*JLN,y*JLN+JLN).every(v=>v))r.push(y);return r;};
  /* --- 진행 --- */
  const jlDeal=()=>{const a=JLSH.filter(s=>jl.lines>=s.min);let r=Math.random()*a.reduce((n,s)=>n+s.w,0),s=a[0];for(const q of a){s=q;r-=q.w;if(r<=0)break;}
    let c=s.c;for(let i=Math.floor(Math.random()*4);i>0;i--)c=jlRot(c);return {c,col:1+Math.floor(Math.random()*(jl.lines>=20?5:4))};};
  const jlNext=()=>{const p=jl.next;jl.next=jlDeal();const [w,h]=jlSize(p.c);p.x=Math.floor((JLN-w)/2);p.y=1-h;p.vx=p.x;p.vy=p.y-.6;
    Object.assign(jl,{p,ph:'play',tick:0,lock:0,resets:0,low:p.y,num:jl.num+1});if(!jlFits(jl.g,p.c,p.x,p.y))jlEnd();};
  const jlGround=()=>!jlFits(jl.g,jl.p.c,jl.p.x,jl.p.y+1);
  const jlTouch=()=>{if(jl.lock>0&&jl.resets<10){jl.lock=0;jl.resets++;}};
  const jlMove=d=>{const p=jl.p;if(jl.ph!=='play'||!jlFits(jl.g,p.c,p.x+d,p.y))return false;p.x+=d;jlTouch();return true;};
  const jlTurn=()=>{const p=jl.p;if(jl.ph!=='play')return false;const c=jlRot(p.c),[w,h]=jlSize(p.c),x=p.x+Math.trunc((w-h)/2),y=p.y+Math.trunc((h-w)/2);
    for(const [a,b] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]])if(jlFits(jl.g,c,x+a,y+b)){p.c=c;p.vx+=x+a-p.x;p.x=x+a;p.y=y+b;p.spin=1;jlTouch();sfx('pop');return true;}
    return false;};
  const jlDown=()=>{const p=jl.p;if(jl.ph!=='play'||jlGround())return false;p.y++;jl.tick=0;if(p.y>jl.low){jl.low=p.y;jl.lock=0;}return true;};
  const jlDrop=()=>{if(jl.ph!=='play')return;while(jlDown());jlLock();};
  const jlLock=()=>{const p=jl.p;let out=false;const at=new Set();for(const [a,b] of p.c){const k=(p.y+b)*JLN+p.x+a;if(k<0)out=true;else{jl.g[k]=p.col;at.add(k);}}
    jl.wob={at,t:0};jl.p=null;jl.chain=0;jl.drag=null;sfx('plop');jlCheck(out);};
  const jlCheck=out=>{const rows=jlFullRows(jl.g);
    if(!rows.length){if(out)jlEnd();else if(jl.p){const p=jl.p;while(!jlFits(jl.g,p.c,p.x,p.y)&&p.y>-4)p.y--;jl.ph='play';}else jlNext();jlPaint();return;}
    jl.chain++;const add=JLPT[Math.min(4,rows.length)]*jl.chain,was=Math.floor(jl.lines/8);jl.score+=add;jl.lines+=rows.length;
    const y=JLT+(rows[0]+.5)*JLC;jl.pops.push({y,txt:'+'+add,l:1.2});
    if(jl.chain>1)jl.pops.push({y:y-40,txt:LT(`연쇄 ×${jl.chain}`,`Chain ×${jl.chain}`),l:1.4,gold:true});
    if(Math.floor(jl.lines/8)>was&&jl.yum<2){jl.yum++;setTimeout(()=>sfx('bonus'),350);}
    sfx(jl.chain>1||rows.length>2?'perfect':'good');jlEat(rows);};
  const jlEat=rows=>{const bits=[];for(const y of rows)for(let x=0;x<JLN;x++){const k=y*JLN+x;if(jl.g[k])bits.push({x,y,c:jl.g[k]});jl.g[k]=0;}
    Object.assign(jl,{eat:{bits,t:0},ph:'eat',ids:jlLumps(jl.g),moved:null});jlPaint();};
  const jlYumUse=()=>{if(jl.ph!=='play'||!jl.yum)return;jl.yum--;jl.chain=0;sfx('good');jlEat([8,9]);};
  const jlStart=()=>{Object.assign(jl,{g:Array(100).fill(0),ids:null,p:null,score:0,lines:0,chain:0,yum:0,hold:null,drag:null,eat:null,moved:null,wob:null,pops:[],nb:false});
    jl.next=jlDeal();jlNext();sfx('start');jlPaint();$('#jlGo').blur();if(innerWidth<=720)jlCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const jlEnd=()=>{jl.ph='over';jl.hold=jl.drag=null;jl.endT=performance.now();jl.nb=jl.score>(S.jelly.best||0);if(jl.nb){S.jelly.best=jl.score;save();}
    sfx('bad');setTimeout(()=>sfx(jl.nb?'perfect':'end'),350);if(jl.nb)toast(LT(`🍮 새 최고 기록! ${jl.score}점`,`🍮 New best! ${jl.score} pts`));jlPaint();};
  const jlOn=()=>jl.ph!=='idle'&&jl.ph!=='over';
  const jlPaint=()=>{$('#jlScore').textContent=jl.score;$('#jlLines').textContent=LT(`😋 먹은 줄 ${jl.lines}개`,`😋 Rows ${jl.lines}`);
    $('#jlBest').textContent=S.jelly.best?LT(`최고 ${S.jelly.best}점`,`Best ${S.jelly.best}`):'';
    $('#jlGo').textContent=jlOn()?LT('처음부터','Restart'):jl.ph==='over'?LT('다시 시작','Play again'):LT('시작','Start');
    const y=$('#jlYum'),left=8-jl.lines%8;y.disabled=!jlOn()||!jl.yum;y.textContent=jl.yum?LT(`😋 냠냠 찬스 ${jl.yum}개 · 아래 두 줄 먹기`,`😋 Yum Chance ×${jl.yum} · eat 2 bottom rows`):LT(`냠냠 찬스까지 ${left}줄`,`${left} more ${left===1?'row':'rows'} to a Yum Chance`);
    $('#jlMsg').textContent=jl.ph==='over'?LT(`솔캣이 배불러요! ${jl.score}점, 먹은 줄 ${jl.lines}개.`,`Solcat is full! ${jl.score} pts, ${jl.lines} rows.`)+(jl.nb?LT(' 새 최고 기록!',' New best!'):'')
      :LT('같은 색끼리 붙이면 연쇄가 생겨요.','Same colors stick together and cause chains.');
    for(const [id,ko,en] of [['L','왼쪽으로','Move left'],['T','돌리기','Turn'],['R','오른쪽으로','Move right'],['D','바로 내리기','Drop']])$('#jl'+id).setAttribute('aria-label',LT(ko,en));
    jlCv.setAttribute('aria-label',LT('솔캣이 젤리를 먹는 유리그릇','Glass bowl of jellies for Solcat'));};
  LANGCB.push(jlPaint);
  /* --- 조작 --- */
  const jlWake=()=>{if(jlOn())return false;if(performance.now()-jl.endT>900)jlStart();return true;};
  const jlPt=e=>{const r=jlCv.getBoundingClientRect();return [(e.clientX-r.left)*JLW/r.width,(e.clientY-r.top)*JLH/r.height];};
  jlCv.addEventListener('pointerdown',e=>{e.preventDefault();if(jlWake())return;try{jlCv.setPointerCapture(e.pointerId);}catch(_){}
    const [x,y]=jlPt(e);jl.drag={id:e.pointerId,x,y,sx:x,sy:y,t:performance.now(),ax:'',num:jl.num};});
  jlCv.addEventListener('pointermove',e=>{const d=jl.drag;if(!d||e.pointerId!==d.id)return;const [x,y]=jlPt(e);
    if(!d.ax){if(Math.abs(x-d.sx)>14)d.ax='h';else if(Math.abs(y-d.sy)>18)d.ax='v';else return;}
    if(d.ax==='h'){while(Math.abs(x-d.x)>=JLC*.8){const s=Math.sign(x-d.x);d.x+=s*JLC*.8;jlMove(s);}}
    else if(d.num===jl.num&&performance.now()-d.t>220)while(y-d.y>=JLC){d.y+=JLC;jlDown();}});
  jlCv.addEventListener('pointerup',e=>{const d=jl.drag;if(!d||e.pointerId!==d.id)return;jl.drag=null;if(d.num!==jl.num)return;const y=jlPt(e)[1],ms=performance.now()-d.t;
    if(!d.ax){if(ms<450)jlTurn();}else if(d.ax==='v'&&ms<320&&y-d.sy>44)jlDrop();});
  jlCv.addEventListener('pointercancel',()=>{jl.drag=null;});
  jlCv.addEventListener('contextmenu',e=>e.preventDefault());
  for(const [id,f,rep] of [['#jlL',()=>jlMove(-1),1],['#jlR',()=>jlMove(1),1],['#jlT',jlTurn],['#jlD',jlDrop]]){const b=$(id);
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');if(jlWake())return;f();if(rep)jl.hold={f,t:.22};});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>{b.classList.remove('on');if(rep)jl.hold=null;});
    /* 키보드로 버튼을 고른 사람: 누른 자리가 없는 click만 받는다 */
    b.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType&&!e.clientX&&!jlWake())f();});
    b.addEventListener('contextmenu',e=>e.preventDefault());}
  window.addEventListener('keydown',e=>{if($('#v-jelly').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,bt=document.activeElement?.tagName==='BUTTON';
    if(k===' '&&bt&&!jlOn())return;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','c','C','ㅊ'].includes(k))return;e.preventDefault();
    if(!jlOn()){if(!e.repeat&&k===' ')jlWake();return;}
    if(k==='ArrowLeft')jlMove(-1);else if(k==='ArrowRight')jlMove(1);else if(k==='ArrowDown')jlDown();
    else if(e.repeat)return;else if(k==='ArrowUp')jlTurn();else if(k===' ')jlDrop();else jlYumUse();});
  $('#jlYum').onclick=jlYumUse;
  $('#jlGo').onclick=()=>{if(jl.ph!=='over'||performance.now()-jl.endT>600)jlStart();};
  /* --- 그리기 --- */
  const jlFit=()=>{const r=jlCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    jlCv.width=Math.round(r.width*d);jlCv.height=Math.round(r.height*d);jlX.setTransform(jlCv.width/JLW,0,0,jlCv.height/JLH,0,0);};
  window.addEventListener('resize',jlFit);
  /* 젤리 한 덩어리: cells=[[칸x,칸y]], (ox,oy)=왼쪽 위, s=칸 크기. 칸 경계 없이 하나로 이어 그린다. face: 1 눈 뜸, 2 잠듦 */
  const jlBlob=(x,cells,ox,oy,s,col,face,sq=0)=>{const has=new Set(cells.map(([a,b])=>a+','+b)),H=(a,b)=>has.has(a+','+b);
    x.save();
    if(sq){const bx=ox+(Math.min(...cells.map(c=>c[0]))+Math.max(...cells.map(c=>c[0]))+1)*s/2,by=oy+(Math.max(...cells.map(c=>c[1]))+1)*s;x.translate(bx,by);x.scale(1+sq*.6,1-sq);x.translate(-bx,-by);}
    const shape=(e,r)=>{x.beginPath();for(const [a,b] of cells){const px=ox+a*s,py=oy+b*s,R=H(a+1,b),D=H(a,b+1);x.roundRect(px+e,py+e,s-2*e,s-2*e,r);
      if(R)x.rect(px+s/2,py+e,s,s-2*e);if(D)x.rect(px+e,py+s/2,s-2*e,s);if(R&&D&&H(a+1,b+1))x.rect(px+s/2,py+s/2,s,s);}x.fill();};
    x.fillStyle='#1b1a17';shape(s*.02,s*.32);x.fillStyle=JLCOL[col-1];shape(s*.09,s*.27);
    /* 색마다 다른 속 무늬(색을 구별하기 어려운 사람도 알 수 있게) */
    x.fillStyle=x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=s*.07;
    for(const [a,b] of cells){const cx=ox+(a+.5)*s,cy=oy+(b+.64)*s,r=s*.11;x.beginPath();
      if(col===1)x.arc(cx,cy,r,0,7);else if(col===2){x.moveTo(cx,cy-r*1.3);x.lineTo(cx+r*1.3,cy);x.lineTo(cx,cy+r*1.3);x.lineTo(cx-r*1.3,cy);}
      else if(col===3){x.arc(cx,cy,r,0,7);x.stroke();continue;}else if(col===4){x.moveTo(cx,cy-r*1.2);x.lineTo(cx+r*1.3,cy+r);x.lineTo(cx-r*1.3,cy+r);}
      else{x.rect(cx-r*1.3,cy-r*.4,r*2.6,r*.8);x.rect(cx-r*.4,cy-r*1.3,r*.8,r*2.6);}x.fill();}
    x.fillStyle='rgba(255,255,255,.7)';for(const [a,b] of cells)if(!H(a,b-1)){const l=H(a-1,b)&&!H(a-1,b-1)?0:s*.24,r=H(a+1,b)&&!H(a+1,b-1)?0:s*.24;x.fillRect(ox+a*s+l,oy+b*s+s*.17,s-l-r,s*.09);}
    if(face){/* 얼굴은 위쪽 가운데 칸 하나에 */
      const mid=cells.reduce((m,c)=>m+c[0],0)/cells.length,[a,b]=[...cells].sort((p,q)=>Math.abs(p[0]-mid)-Math.abs(q[0]-mid)||p[1]-q[1])[0],cx=ox+(a+.5)*s,cy=oy+(b+.5)*s;
      x.fillStyle=JLCOL[col-1];x.fillRect(cx-s*.24,cy-s*.1,s*.48,s*.42);x.fillStyle=x.strokeStyle='#1b1a17';x.lineWidth=s*.055;x.lineCap='round';
      for(const d of [-1,1]){x.beginPath();if(face===1){x.arc(cx+d*s*.18,cy,s*.065,0,7);x.fill();}else{x.arc(cx+d*s*.18,cy-s*.02,s*.085,.3,2.84);x.stroke();}}
      x.beginPath();x.arc(cx,cy+s*.07,s*.08,.4,2.74);x.stroke();}
    x.restore();};
  const jlCat=(x,t)=>{const mouth=jl.ph==='eat'?.5+.5*Math.abs(Math.sin(t*14)):0,ov=jl.ph==='over';x.save();x.translate(64,58);if(ov)x.rotate(-.22);else x.translate(0,Math.sin(t*2)*1.5);
    x.strokeStyle='#1b1a17';x.lineWidth=4;x.lineJoin=x.lineCap='round';x.fillStyle='#ffb347';
    for(const d of [-1,1]){x.beginPath();x.moveTo(d*36,-10);x.lineTo(d*37,-44);x.lineTo(d*12,-31);x.closePath();x.fill();x.stroke();}
    x.beginPath();x.ellipse(0,0,42,35,0,0,7);x.fill();x.stroke();x.strokeStyle='#c9743a';x.beginPath();for(const a of [-8,0,8]){x.moveTo(a,-32);x.lineTo(a*.9,-23);}x.stroke();
    x.fillStyle='#ff8f8f';for(const d of [-1,1]){x.beginPath();x.arc(d*29,10,6,0,7);x.fill();}
    x.fillStyle=x.strokeStyle='#1b1a17';x.lineWidth=3.5;for(const d of [-1,1]){x.beginPath();if(ov||mouth){x.arc(d*17,0,6,Math.PI+.2,-.2);x.stroke();}else{x.arc(d*17,-3,5,0,7);x.fill();}}
    if(mouth){x.fillStyle='#b8433f';x.beginPath();x.ellipse(0,15,10,3+11*mouth,0,0,7);x.fill();x.stroke();}
    else{x.beginPath();x.arc(-5,8,5,.1,2.9);x.stroke();x.beginPath();x.arc(5,8,5,.2,3);x.stroke();}
    x.restore();};
  const jlDraw=t=>{const x=jlX,B=JLN*JLC;x.fillStyle='#ffe0ec';x.fillRect(0,0,JLW,JLH);x.fillStyle='#f2b98a';x.fillRect(0,JLH-44,JLW,44);
    jlCat(x,t);
    /* 다음 젤리 접시 */
    x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1b1a17';x.font='17px Jua,sans-serif';x.fillText(LT('다음','Next'),JLW-62,14);
    x.fillStyle='#fff';x.strokeStyle='#1b1a17';x.lineWidth=3;x.beginPath();x.roundRect(JLW-104,25,84,64,14);x.fill();x.stroke();
    if(jl.next&&jlOn()){const [w,h]=jlSize(jl.next.c),s=Math.min(22,54/h,70/w);jlBlob(x,jl.next.c,JLW-62-w*s/2,57-h*s/2,s,jl.next.col,0);}
    /* 그릇 */
    x.fillStyle='#effaff';x.beginPath();x.roundRect(JLL-5,JLT,B+10,B+5,[0,0,22,22]);x.fill();
    x.fillStyle='#cfe6f0';for(let b=0;b<JLN;b++)for(let a=0;a<JLN;a++){x.beginPath();x.arc(JLL+(a+.5)*JLC,JLT+(b+.5)*JLC,2,0,7);x.fill();}
    const p=jl.p;
    if(p&&jl.ph==='play'){const w=jlSize(p.c)[0];x.fillStyle='rgba(255,210,63,.2)';x.fillRect(JLL+p.x*JLC,JLT,w*JLC,B);}
    /* 쌓인 덩어리 */
    if(jl.ph!=='fall'&&jl.ph!=='eat')jl.ids=jlLumps(jl.g);
    const L=new Map();for(let k=0;k<100;k++)if(jl.g[k]){const i=jl.ids[k];if(!L.has(i))L.set(i,[]);L.get(i).push([k%JLN,Math.floor(k/JLN)]);}
    const fq=jl.ph==='fall'?Math.min(1,jl.fallT/JLFALL):1;
    for(const cs of L.values()){const k0=cs[0][1]*JLN+cs[0][0],dy=jl.moved?.has(k0)?-(1-fq)*JLC:0;
      const wb=jl.wob&&cs.length<9&&cs.some(([a,b])=>jl.wob.at.has(b*JLN+a))?Math.sin(jl.wob.t*26)*.13*Math.max(0,1-jl.wob.t/.35):0;
      jlBlob(x,cs,JLL,JLT+dy,JLC,jl.g[k0],cs.length>2?2:0,wb);}
    if(p){const s=p.spin>0?p.spin*.12:0;jlBlob(x,p.c,JLL+p.vx*JLC,JLT+p.vy*JLC,JLC,p.col,1,s);}
    x.strokeStyle='#1b1a17';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(JLL-5,JLT-4);x.lineTo(JLL-5,JLT+B-17);x.quadraticCurveTo(JLL-5,JLT+B+5,JLL+17,JLT+B+5);x.lineTo(JLL+B-17,JLT+B+5);x.quadraticCurveTo(JLL+B+5,JLT+B+5,JLL+B+5,JLT+B-17);x.lineTo(JLL+B+5,JLT-4);x.stroke();
    /* 먹히는 줄: 솔캣 입으로 날아간다 */
    if(jl.eat)for(const b of jl.eat.bits){const q=Math.max(0,Math.min(1,(jl.eat.t-b.x*.015)/(JLEAT-.15))),e=q*q,sx=JLL+(b.x+.5)*JLC,sy=JLT+(b.y+.5)*JLC,s=JLC*(1-.7*e);if(q>=1)continue;
      jlBlob(x,[[0,0]],sx+(64-sx)*e-s/2,sy+(74-sy)*e-s/2,s,b.c,0);}
    for(const q of jl.pops){const py=Math.max(40,q.y-(1.4-q.l)*36);x.globalAlpha=Math.min(1,q.l*2);x.font='bold 34px Jua,sans-serif';x.lineJoin='round';x.lineWidth=7;x.strokeStyle='#1b1a17';x.strokeText(q.txt,JLW/2,py);x.fillStyle=q.gold?'#ffd23f':'#fff';x.fillText(q.txt,JLW/2,py);}x.globalAlpha=1;
    if(!jlOn()){const o=jl.ph==='over',y=JLT+B*.42;x.fillStyle='rgba(27,26,23,.6)';x.fillRect(0,y-50,JLW,100);x.fillStyle='#fff';x.font='32px Jua,sans-serif';
      x.fillText(o?LT('그릇이 넘쳤어요!','The bowl is full!'):LT('누르면 시작해요','Tap to start'),JLW/2,o?y-16:y);if(o){x.font='23px Jua,sans-serif';x.fillText(LT('누르면 다시 시작해요','Tap to play again'),JLW/2,y+22);}}};
  const jlStep=dt=>{if(jl.wob&&(jl.wob.t+=dt)>.35)jl.wob=null;for(const q of jl.pops)q.l-=dt;jl.pops=jl.pops.filter(q=>q.l>0);
    if(jl.ph==='eat'){jl.eat.t+=dt;if(jl.eat.t>=JLEAT){jl.eat=null;jl.ph='fall';jl.ids=jlLumps(jl.g);jl.moved=jlFallStep(jl.g,jl.ids);jl.fallT=0;if(!jl.moved)jlCheck();}return;}
    if(jl.ph==='fall'){jl.fallT+=dt;if(jl.fallT<JLFALL)return;jl.fallT=0;jl.moved=jlFallStep(jl.g,jl.ids);if(!jl.moved){sfx('place');jlCheck();}return;}
    if(jl.ph!=='play')return;
    if(jl.hold&&(jl.hold.t-=dt)<=0){jl.hold.t=.06;jl.hold.f();}
    if(jlGround()){jl.tick=0;if((jl.lock+=dt)>=JLLOCK){jlLock();return;}}
    else{if((jl.tick+=dt)>=jlTick())jlDown();}
    const p=jl.p;p.vx+=(p.x-p.vx)*Math.min(1,dt*28);p.vy+=(p.y-p.vy)*Math.min(1,dt*22);if(p.spin>0)p.spin-=dt*6;};
  let jlPrev=0;
  const jlLoop=ts=>{requestAnimationFrame(jlLoop);if($('#v-jelly').hidden){jlPrev=0;jl.hold=null;return;}
    if(!jlCv.width||Math.abs(jlCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-jlCv.width)>2)jlFit();
    const dt=Math.max(0,Math.min(.04,jlPrev?(ts-jlPrev)/1000:0));jlPrev=ts;jlStep(dt);jlDraw(ts/1000);};
  requestAnimationFrame(jlLoop);
  ENTER.jelly=()=>{jlFit();jlPaint();};
  jlPaint();
