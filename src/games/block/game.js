  /* ===== 블록 채우기 =====
     8×8 판에 아래 블록 3개를 하나씩 끌어다 놓는다. 가로나 세로 한 줄이 꽉 차면 그 줄이 사라진다(가로·세로 동시도 됨).
     아래 블록을 끌지 않고 톡 누르면 시계 반대 방향으로 한 번 돈다.
     3개를 다 놓으면 새로 3개가 나온다. 남은 블록을 돌려 봐도 놓을 자리가 하나도 없으면 끝.
     점수: 놓은 칸 수 + 줄 보너스 10×n(n+1)/2 (1줄 10, 2줄 30, 3줄 60, 4줄 100 …) × 연속(줄을 지운 놓기가 이어지면 ×2, ×3 …, 못 지우면 끊김).
     판을 싹 비우면 +300. 새 블록 3개를 뽑을 때 판에 놓을 수 있는 게 하나도 없으면, 놓을 수 있는 모양으로 하나를 바꿔 준다.
     블록은 젤리 한 덩어리로 그린다(base/js/jelly-art.js). bk.g = 칸 색, bk.id = 어느 블록에서 온 칸인가(같은 블록끼리만 이어 그림).
     손가락으로 끌 때는 블록이 손가락 위로 떠서 가려지지 않게 한다(마우스는 커서 가운데). */
  S.block=S.block||{best:0};
  const bkCv=$('#bkCv'),bkX=bkCv.getContext('2d'),BW=480,BH=620,BN=8,BC=54,BX=24,BY=16,BTY=466,BTC=26;
  const BKCOL=['#ff9eb5','#9ad0ff','#b8e986','#ffd23f','#c9a0ff','#ffb07a','#7fe0c9'];
  const BKLN=[['한 줄!','Line!'],['두 줄 싹!','Double!'],['세 줄 와르르!','Triple!'],['솔캣도 깜짝 놀랐어요!','Solcat is amazed!']];
  /* 모양 목록: [[x,y],…]. 같은 모양을 여러 번 넣어 자주 나오게 한다 */
  const BKSH=(()=>{const s=[],add=(c,w=1)=>{for(let i=0;i<w;i++)s.push(c);};
    const N=c=>{const mx=Math.min(...c.map(p=>p[0])),my=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-mx,y-my]);};
    const rots=(c,n=4)=>{const o=[];let r=c;for(let i=0;i<n;i++){o.push(N(r));r=r.map(([x,y])=>[-y,x]);}return o;};
    add([[0,0]],2);
    rots([[0,0],[1,0]],2).forEach(c=>add(c,2));
    rots([[0,0],[1,0],[2,0]],2).forEach(c=>add(c,2));
    rots([[0,0],[1,0],[2,0],[3,0]],2).forEach(c=>add(c));
    rots([[0,0],[1,0],[2,0],[3,0],[4,0]],2).forEach(c=>add(c));
    add([[0,0],[1,0],[0,1],[1,1]],3);
    add([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]);
    rots([[0,0],[1,0],[0,1]]).forEach(c=>add(c));
    rots([[0,0],[0,1],[0,2],[1,2]]).forEach(c=>add(c));
    rots([[1,0],[1,1],[1,2],[0,2]]).forEach(c=>add(c));
    rots([[0,0],[1,0],[2,0],[1,1]]).forEach(c=>add(c));
    rots([[1,0],[2,0],[0,1],[1,1]],2).forEach(c=>add(c));
    rots([[0,0],[1,0],[1,1],[2,1]],2).forEach(c=>add(c));
    rots([[0,0],[0,1],[0,2],[1,2],[2,2]]).forEach(c=>add(c));
    rots([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],2).forEach(c=>add(c));
    return s;})();
  const bkDim=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1];
  const bk={g:[],id:[],n:0,wob:null,tray:[],score:0,combo:0,lines:0,over:false,endT:0,all:0,drag:null,fx:[],pops:[],sure:0};/* all = 랭킹에 보내는 플레이 시간(초) */
  const bkFits=(c,gx,gy)=>c.every(([x,y])=>{const a=gx+x,b=gy+y;return a>=0&&b>=0&&a<BN&&b<BN&&!bk.g[b*BN+a];});
  const bkAny=c=>{for(let y=0;y<BN;y++)for(let x=0;x<BN;x++)if(bkFits(c,x,y))return true;return false;};
  const bkTurn=c=>{const w=bkDim(c)[0];return c.map(([x,y])=>[y,w-1-x]);};/* 시계 반대 방향 */
  const bkAnyT=c=>{for(let i=0;i<4;i++){if(bkAny(c))return true;c=bkTurn(c);}return false;};/* 돌려서라도 놓을 수 있나 */
  const bkRnd=a=>a[Math.floor(Math.random()*a.length)];
  const bkDeal=()=>{const o=Math.floor(Math.random()*BKCOL.length);bk.tray=[0,1,2].map(i=>({c:bkRnd(BKSH),col:BKCOL[(o+i*2)%BKCOL.length]}));
    if(!bk.tray.some(p=>bkAnyT(p.c))){const ok=BKSH.filter(bkAny);if(ok.length)bkRnd(bk.tray).c=bkRnd(ok);}};
  let bkEndInfo=null;
  const bkHello=()=>{$('#bkMsg').textContent=LT('끌어서 놓고, 톡 누르면 돌아가요!','Drag a block onto the board. Tap it to turn it!');};
  const bkEndSay=()=>{if(!bkEndInfo)return;$('#bkMsg').textContent=LT(`더 놓을 자리가 없어요. ${bk.score}점, 지운 줄 ${bk.lines}개.`,`No room left. ${bk.score} pts, ${bk.lines} lines cleared.`)
      +(bkEndInfo.nb?LT(' 새 최고 기록!',' New best!'):'');};
  const bkPaint=()=>{$('#bkScore').textContent=bk.score;$('#bkLines').textContent=LT(`🧹 지운 줄 ${bk.lines}개`,`🧹 Lines ${bk.lines}`);
    $('#bkBestLine').textContent=S.block.best?LT(`최고 ${S.block.best}점`,`Best ${S.block.best}`):'';
    $('#bkNew').textContent=bk.sure>performance.now()?LT('한 번 더 누르면 새 판','Tap again for a new game'):LT('새 판','New game');
    bkCv.setAttribute('aria-label',LT('블록을 끌어다 놓는 8×8 판','8×8 board to drag blocks onto'));};
  LANGCB.push(()=>{bkPaint();if(bk.over)bkEndSay();else bkHello();});
  const bkNewGame=()=>{Object.assign(bk,{g:Array(BN*BN).fill(null),id:[],wob:null,score:0,combo:0,lines:0,over:false,all:0,drag:null,fx:[],pops:[],sure:0});
    bkEndInfo=null;bkDeal();bkHello();bkPaint();};
  const bkEnd=()=>{bk.over=true;bk.drag=null;bk.endT=performance.now();const nb=bk.score>(S.block.best||0);if(nb){S.block.best=bk.score;save();}rankEnd('block',bk.score,bk.all);
    bkEndInfo={nb};bkEndSay();setTimeout(()=>{sfx('bad');setTimeout(()=>sfx(nb?'perfect':'end'),350);},300);
    if(nb&&bk.score>0)toast(LT(`🧩 새 최고 기록! ${bk.score}점`,`🧩 New best! ${bk.score} pts`));bkPaint();};
  const bkPlace=(i,gx,gy)=>{const p=bk.tray[i],[w,h]=bkDim(p.c);bk.n++;bk.wob={id:bk.n,t:0};for(const [x,y] of p.c){const k=(gy+y)*BN+gx+x;bk.g[k]=p.col;bk.id[k]=bk.n;}bk.tray[i]=null;
    let pts=p.c.length,n=0;const clr=new Set();
    for(let k=0;k<BN;k++){let r=true,c=true;for(let j=0;j<BN;j++){if(!bk.g[k*BN+j])r=false;if(!bk.g[j*BN+k])c=false;}
      if(r){n++;for(let j=0;j<BN;j++)clr.add(k*BN+j);}if(c){n++;for(let j=0;j<BN;j++)clr.add(j*BN+k);}}
    const cx=BX+(gx+w/2)*BC,cy=BY+(gy+h/2)*BC;
    if(n){bk.combo++;for(const k of clr){bk.fx.push({x:k%BN,y:Math.floor(k/BN),col:bk.g[k],t:0});bk.g[k]=null;}
      const add=10*n*(n+1)/2*bk.combo,ln=BKLN[Math.min(n,4)-1];pts+=add;bk.lines+=n;
      bk.pops.push({x:cx,y:cy,txt:LT(`${ln[0]} +${add}`,`${ln[1]} +${add}`),l:1.4,gold:n>1});
      if(bk.combo>1)bk.pops.push({x:cx,y:cy+42,txt:LT(`연속 ×${bk.combo}`,`Combo ×${bk.combo}`),l:1.4,gold:true});
      if(bk.g.every(v=>!v)){pts+=300;bk.pops.push({x:BW/2,y:BY+BN*BC/2-50,txt:LT('판을 싹 비웠어요! +300','Board cleared! +300'),l:2,gold:true});setTimeout(()=>sfx('bonus'),200);}
      sfx(n>1||bk.combo>1?'perfect':'good');}
    else{bk.combo=0;sfx('place');}
    bk.score+=pts;
    if(bk.tray.every(v=>!v))bkDeal();
    if(!bk.tray.some(q=>q&&bkAnyT(q.c)))bkEnd();else if(!bk.tray.some(q=>q&&bkAny(q.c)))$('#bkMsg').textContent=LT('아래 블록을 톡 눌러 돌리면 놓을 자리가 있어요!','Tap a block below to turn it. Then it will fit!');else bkHello();
    bkPaint();};
  /* 끌기 */
  const bkPt=e=>{const r=bkCv.getBoundingClientRect();return [(e.clientX-r.left)*BW/r.width,(e.clientY-r.top)*BH/r.height];};
  const bkSlot=i=>[BW/6+i*BW/3,BTY+(BH-BTY)/2];
  const bkTL=d=>{const [w,h]=bkDim(bk.tray[d.i].c);return [d.x-w*BC/2,d.y-d.lift-h*BC];};
  const bkSnap=d=>{const [l,t]=bkTL(d),gx=Math.round((l-BX)/BC),gy=Math.round((t-BY)/BC);return bkFits(bk.tray[d.i].c,gx,gy)?[gx,gy]:null;};
  bkCv.addEventListener('pointerdown',e=>{e.preventDefault();
    if(bk.over){if(performance.now()-bk.endT>900){rankStart('block');bkNewGame();}return;}
    const [x,y]=bkPt(e);if(y<BTY-12)return;const i=Math.max(0,Math.min(2,Math.floor(x/(BW/3)))),p=bk.tray[i];if(!p)return;
    try{bkCv.setPointerCapture(e.pointerId);}catch(_){}
    const h=bkDim(p.c)[1];bk.drag={i,x,y,sx:x,sy:y,on:false,id:e.pointerId,lift:e.pointerType==='mouse'?-h*BC/2:64};sfx('pop');});
  bkCv.addEventListener('pointermove',e=>{const d=bk.drag;if(!d||e.pointerId!==d.id)return;e.preventDefault();[d.x,d.y]=bkPt(e);if(Math.hypot(d.x-d.sx,d.y-d.sy)>12)d.on=true;});
  bkCv.addEventListener('pointerup',e=>{const d=bk.drag;if(!d||e.pointerId!==d.id)return;[d.x,d.y]=bkPt(e);bk.drag=null;
    if(!d.on&&Math.hypot(d.x-d.sx,d.y-d.sy)<=12){const q=bk.tray[d.i];q.c=bkTurn(q.c);return;}
    const s=bkSnap(d);if(s)bkPlace(d.i,s[0],s[1]);});
  bkCv.addEventListener('pointercancel',e=>{if(bk.drag&&e.pointerId===bk.drag.id)bk.drag=null;});
  bkCv.addEventListener('contextmenu',e=>e.preventDefault());
  $('#bkNew').onclick=()=>{if(bk.over||!bk.score||bk.sure>performance.now()){rankStart('block');bkNewGame();sfx('start');return;}
    bk.sure=performance.now()+2500;bkPaint();setTimeout(bkPaint,2600);};
  /* 그리기 */
  const bkJel=(x,cells,px,py,s,col,face,sq)=>jyBlob(x,cells,px,py,s,col,BKCOL.indexOf(col)+1,face,sq);
  const bkFit=()=>{const r=bkCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    bkCv.width=Math.round(r.width*d);bkCv.height=Math.round(r.height*d);bkX.setTransform(bkCv.width/BW,0,0,bkCv.height/BH,0,0);};
  window.addEventListener('resize',bkFit);
  const bkDraw=()=>{const x=bkX,d=bk.drag?.on?bk.drag:null,p=d&&bk.tray[d.i],s=d&&bkSnap(d);
    x.fillStyle='#ffe9a8';x.fillRect(0,0,BW,BH);
    x.fillStyle='#fff6e0';x.fillRect(BX-6,BY-6,BN*BC+12,BN*BC+12);x.strokeStyle='#1b1a17';x.lineWidth=4;x.strokeRect(BX-6,BY-6,BN*BC+12,BN*BC+12);
    /* 놓을 자리 미리 보기: 그림자 + 이번에 지워질 줄은 블록 색으로 */
    let ghost=null,hot=null;
    if(s){ghost=new Set(p.c.map(([a,b])=>(s[1]+b)*BN+s[0]+a));hot=new Set();const f=k=>bk.g[k]||ghost.has(k);
      for(let k=0;k<BN;k++){let r=true,c=true;for(let j=0;j<BN;j++){if(!f(k*BN+j))r=false;if(!f(j*BN+k))c=false;}
        if(r)for(let j=0;j<BN;j++)hot.add(k*BN+j);if(c)for(let j=0;j<BN;j++)hot.add(j*BN+k);}}
    const lump=new Map(),hots=[];
    for(let gy=0;gy<BN;gy++)for(let gx=0;gx<BN;gx++){const k=gy*BN+gx;x.fillStyle=(gx+gy)%2?'#f3e2bb':'#f8ecd0';x.fillRect(BX+gx*BC,BY+gy*BC,BC,BC);
      if(hot&&hot.has(k)){hots.push([gx,gy]);continue;}if(!bk.g[k])continue;const id=bk.id[k]??'c'+k;if(!lump.has(id))lump.set(id,{col:bk.g[k],c:[]});lump.get(id).c.push([gx,gy]);}
    for(const [id,l] of lump)bkJel(x,l.c,BX,BY,BC,l.col,l.c.length>2?2:0,bk.wob?.id===id?Math.sin(bk.wob.t*26)*.1*(1-bk.wob.t/.35):0);
    if(ghost){const c=p.c.map(([a,b])=>[s[0]+a,s[1]+b]).filter(([a,b])=>!hot.has(b*BN+a));if(c.length){x.globalAlpha=.5;x.fillStyle=p.col;jyShape(x,c,BX,BY,BC,BC*.05,BC*.3);x.globalAlpha=1;}}
    if(hots.length)bkJel(x,hots,BX,BY,BC,p.col,0);
    for(const f of bk.fx){const q=f.t/.4,z=BC*(1-q*.8),px=BX+f.x*BC+(BC-z)/2,py=BY+f.y*BC+(BC-z)/2;
      x.globalAlpha=1-q;bkJel(x,[[0,0]],px,py,z,f.col,0);x.globalAlpha=1;}
    /* 블록 칸 */
    x.fillStyle='#fff3cf';x.fillRect(BX-6,BTY,BN*BC+12,BH-BTY-12);x.strokeStyle='#1b1a17';x.lineWidth=3;x.strokeRect(BX-6,BTY,BN*BC+12,BH-BTY-12);
    for(let i=0;i<3;i++){const q=bk.tray[i];if(!q||(d&&d.i===i))continue;const [cx,cy]=bkSlot(i),[w,h]=bkDim(q.c),ok=!bk.over&&bkAnyT(q.c);
      x.globalAlpha=ok?1:.35;bkJel(x,q.c,cx-w*BTC/2,cy-6-h*BTC/2,BTC,q.col,ok?1:2);x.globalAlpha=1;}
    if(d){const [l,t]=bkTL(d);bkJel(x,p.c,l,t,BC,p.col,1);}
    x.textAlign='center';x.textBaseline='middle';
    for(const q of bk.pops){const py=q.y-(1.4-q.l)*30,px=Math.max(140,Math.min(BW-140,q.x));x.globalAlpha=Math.min(1,q.l*2);x.font='bold 30px Jua,sans-serif';
      x.lineWidth=6;x.strokeStyle='#1b1a17';x.strokeText(q.txt,px,py);x.fillStyle=q.gold?'#ffd23f':'#fff';x.fillText(q.txt,px,py);}x.globalAlpha=1;
    if(bk.over){const my=BY+BN*BC/2;x.fillStyle='rgba(27,26,23,.55)';x.fillRect(BX-6,my-52,BN*BC+12,104);x.fillStyle='#fff';
      x.font='32px Jua,sans-serif';x.fillText(LT('더 놓을 자리가 없어요','No room left'),BW/2,my-16);x.font='24px Jua,sans-serif';x.fillText(LT('누르면 새 판','Tap for a new game'),BW/2,my+22);}};
  let bkPrev=0;
  const bkLoop=ts=>{requestAnimationFrame(bkLoop);if($('#v-block').hidden){bkPrev=0;return;}
    if(!bkCv.width||Math.abs(bkCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-bkCv.width)>2)bkFit();
    const dt=Math.max(0,Math.min(.04,bkPrev?(ts-bkPrev)/1000:0));bkPrev=ts;if(!bk.over)bk.all+=dt;
    if(bk.wob&&(bk.wob.t+=dt)>.35)bk.wob=null;
    for(const f of bk.fx)f.t+=dt;bk.fx=bk.fx.filter(f=>f.t<.4);for(const q of bk.pops)q.l-=dt;bk.pops=bk.pops.filter(q=>q.l>0);
    bkDraw();};
  requestAnimationFrame(bkLoop);
  ENTER.block=()=>{bkFit();bkPaint();};
  bkNewGame();

