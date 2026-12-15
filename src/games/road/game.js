  /* ===== 솔캣 길 잇기 =====
     n×n 길 조각(열린 방향 비트: 북1 동2 남4 서8)을 눌러 시계 방향으로 돌린다. 왼쪽 (sr,0) 칸의 서쪽에서 들어가
     오른쪽 (gr,n-1) 칸의 동쪽으로 나가는 길이 이어지면 성공(BFS, 갈림길 조각으로 다른 길이 생겨도 인정).
     퍼즐은 무작위 경로(DFS)를 먼저 만들고 그 위에 맞는 조각을 놓은 뒤 나머지를 아무 조각으로 채우고 모두 돌려 섞어서, 항상 풀린다.
     기준 횟수(par) = 경로 조각을 정답 방향으로 돌리는 최소 횟수 합. 크기: 1단계 4, 2~3단계 5, 4~6단계 6, 그 뒤 7. */
  S.road=S.road||{best:0};
  const lkCv=$('#lkCv'),lkX=lkCv.getContext('2d'),LKW=480,LKH=500,LKX0=48,LKY0=64,LKS=384;
  const LKD={1:[-1,0],2:[0,1],4:[1,0],8:[0,-1]},lkOpp=d=>((d<<2)|(d>>2))&15,lkRot=m=>((m<<1)|(m>>3))&15;
  const lk={on:false,ph:'idle',stage:0,n:4,m:[],a:[],sr:0,gr:0,moves:0,par:0,stars:0,reach:null,walk:null,wt:0,winT:0,lastStars:0};
  const lkRnd=n=>Math.floor(Math.random()*n);
  const lkGen=n=>{for(let t=0;t<400;t++){const sr=lkRnd(n),gr=lkRnd(n),seen=new Uint8Array(n*n),path=[];let steps=0,found=null;
      const go=(r,c)=>{if(found||steps++>3000)return;seen[r*n+c]=1;path.push([r,c]);
        if(r===gr&&c===n-1)found=path.slice();else for(const d of [1,2,4,8].sort(()=>Math.random()-.5)){const nr=r+LKD[d][0],nc=c+LKD[d][1];
          if(nr>=0&&nr<n&&nc>=0&&nc<n&&!seen[nr*n+nc])go(nr,nc);if(found)break;}
        seen[r*n+c]=0;path.pop();};
      go(sr,0);if(!found)continue;const L=found.length;if(L<n+Math.floor(n/2)||L>n*n*.6)continue;return {sr,gr,path:found};}
    const sr=lkRnd(n),gr=lkRnd(n),path=[];for(let c=0;c<n;c++)path.push([sr,c]);for(let r=sr;r!==gr;){r+=gr>sr?1:-1;path.push([r,n-1]);}return {sr,gr,path};};
  const lkDir=(a,b)=>b[0]<a[0]?1:b[1]>a[1]?2:b[0]>a[0]?4:8;
  const lkSolve=()=>{const n=lk.n,s=lk.sr*n;lk.reach=new Uint8Array(n*n);const par=new Int16Array(n*n).fill(-1);
    if(!(lk.m[s]&8))return null;const q=[s];lk.reach[s]=1;
    while(q.length){const i=q.shift(),r=Math.floor(i/n),c=i%n;for(const d of [1,2,4,8]){if(!(lk.m[i]&d))continue;const nr=r+LKD[d][0],nc=c+LKD[d][1];
      if(nr<0||nr>=n||nc<0||nc>=n)continue;const j=nr*n+nc;if(lk.reach[j]||!(lk.m[j]&lkOpp(d)))continue;lk.reach[j]=1;par[j]=i;q.push(j);}}
    const g=lk.gr*n+n-1;if(!lk.reach[g]||!(lk.m[g]&2))return null;const route=[];for(let i=g;i!==-1;i=par[i])route.unshift(i);return route;};
  const lkNew=()=>{const n=lk.n=lk.stage<=1?4:lk.stage<=3?5:lk.stage<=6?6:7,{sr,gr,path}=lkGen(n);lk.sr=sr;lk.gr=gr;
    const target=new Array(n*n).fill(0),onPath=new Uint8Array(n*n);
    path.forEach((p,i)=>{const a=i?lkDir(p,path[i-1]):8,b=i<path.length-1?lkDir(p,path[i+1]):2;target[p[0]*n+p[1]]=a|b;onPath[p[0]*n+p[1]]=1;});
    const FILL=[5,5,5,3,3,3,3,7,7];
    lk.m=target.map((v,i)=>onPath[i]?v:FILL[lkRnd(FILL.length)]);
    lk.m=lk.m.map(v=>{for(let k=lkRnd(4);k>0;k--)v=lkRot(v);return v;});
    let guard=0;while(lkSolve()&&guard++<8){const p=path[lkRnd(path.length)],i=p[0]*n+p[1];lk.m[i]=lkRot(lk.m[i]);}
    lk.par=0;path.forEach(p=>{const i=p[0]*n+p[1];let v=lk.m[i],k=0;while(v!==target[i]&&k<4){v=lkRot(v);k++;}lk.par+=k;});
    lk.a=new Array(n*n).fill(0);lk.moves=0;lk.ph='play';lk.walk=null;lkSolve();};
  const lkPaint=()=>{$('#lkStage').textContent=lk.on?lk.stage:'-';$('#lkMoves').textContent=lk.on?LT(`🔄 ${lk.moves}번 돌림`,`🔄 ${lk.moves} turns`):'';
    $('#lkStars').textContent=lk.stars?`⭐ ${lk.stars}`:'';$('#lkBestLine').textContent=S.road.best?LT(`최고 ${S.road.best}단계`,`Best: stage ${S.road.best}`):'';
    $('#lkGo').textContent=lk.on?LT('새 길로 바꾸기','New puzzle'):LT('시작','Start');
    lkCv.setAttribute('aria-label',LT('길 조각을 돌려 솔캣과 생선을 잇는 판','Board of road tiles to link Solcat and the fish'));};
  const lkSay=s=>{$('#lkMsg').textContent=s!=null?s:!lk.on?LT('시작을 누르면 첫 번째 길이 나와요.','Press Start for the first road.'):
    LT(`조각을 눌러 돌려요. 기준 ${lk.par}번 안에 이으면 별 3개!`,`Tap tiles to turn them. Link it in ${lk.par} turns for 3 stars!`);};
  LANGCB.push(()=>{lkPaint();lkSay();});
  const lkStart=()=>{Object.assign(lk,{on:true,stage:1,stars:0});lkNew();sfx('start');lkPaint();lkSay();if(innerWidth<=720)lkCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  $('#lkGo').onclick=()=>{if(!lk.on){lkStart();return;}if(lk.ph!=='play')return;lkNew();sfx('flip');lkPaint();lkSay();};
  const lkCell=e=>{const r=lkCv.getBoundingClientRect(),x=(e.clientX-r.left)*LKW/r.width,y=(e.clientY-r.top)*LKH/r.height,cs=LKS/lk.n;
    const c=Math.floor((x-LKX0)/cs),rr=Math.floor((y-LKY0)/cs);return c>=0&&c<lk.n&&rr>=0&&rr<lk.n?rr*lk.n+c:-1;};
  lkCv.addEventListener('pointerdown',e=>{e.preventDefault();if(!lk.on){lkStart();return;}if(lk.ph!=='play')return;const i=lkCell(e);if(i<0)return;
    lk.m[i]=lkRot(lk.m[i]);lk.a[i]+=Math.PI/2;lk.moves++;sfx('flip');const route=lkSolve();
    if(route){lk.ph='walk';const n=lk.n,cs=LKS/n,cen=i=>[LKX0+(i%n+.5)*cs,LKY0+(Math.floor(i/n)+.5)*cs];
      lk.walk=[[LKX0-26,LKY0+(lk.sr+.5)*cs],...route.map(cen),[LKX0+LKS+26,LKY0+(lk.gr+.5)*cs]];lk.wt=0;sfx('good');
      lk.lastStars=lk.moves<=lk.par?3:lk.moves<=lk.par+4?2:1;lk.stars+=lk.lastStars;}
    lkPaint();});
  lkCv.addEventListener('contextmenu',e=>e.preventDefault());
  const lkFit=()=>{const r=lkCv.getBoundingClientRect();if(!r.width)return;const d=Math.min(3,window.devicePixelRatio||1);
    lkCv.width=Math.round(r.width*d);lkCv.height=Math.round(r.height*d);lkX.setTransform(lkCv.width/LKW,0,0,lkCv.height/LKH,0,0);};
  window.addEventListener('resize',lkFit);
  const lkRoad=(x,m,cs,lit)=>{const w=cs*.42,h=cs/2;x.lineCap='butt';
    for(const [col,lw] of [['#6b4a2b',w+7],[lit?'#ffd86b':'#f1dcb0',w]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();
      for(const d of [1,2,4,8])if(m&d){x.moveTo(0,0);x.lineTo(LKD[d][1]*h,LKD[d][0]*h);}x.stroke();x.fillStyle=col;x.beginPath();x.arc(0,0,lw/2,0,7);x.fill();}
    if(lit){x.fillStyle='rgba(160,110,40,.45)';for(const d of [1,2,4,8])if(m&d){const px=LKD[d][1]*h*.55,py=LKD[d][0]*h*.55;x.beginPath();x.arc(px,py,w*.09,0,7);x.fill();}}};
  const lkPath=(t,pts)=>{let L=0;const seg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(l);L+=l;}
    let d=Math.min(t,L);for(let i=0;i<seg.length;i++){if(d<=seg[i]){const f=seg[i]?d/seg[i]:0;return [pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f,t>=L];}d-=seg[i];}
    return [pts[pts.length-1][0],pts[pts.length-1][1],true];};
  const lkEmo=(x,e,px,py,sz)=>{x.fillStyle='#000';x.font=sz+'px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,px,py);};
  const lkDraw=()=>{const x=lkX;x.fillStyle='#cdeaa0';x.fillRect(0,0,LKW,LKH);
    x.fillStyle='#1b1a17';x.font='24px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';
    x.fillText(lk.on?LT(`${lk.stage}단계 · ${lk.n}×${lk.n}`,`Stage ${lk.stage} · ${lk.n}×${lk.n}`):LT('솔캣 길 잇기','Solcat Road Link'),LKW/2,32);
    if(!lk.on){for(let r=0;r<4;r++)for(let c=0;c<4;c++){const cs=LKS/4;x.fillStyle='#a8d877';x.strokeStyle='#7bb04a';x.lineWidth=2;x.beginPath();
        if(x.roundRect)x.roundRect(LKX0+c*cs+2,LKY0+r*cs+2,cs-4,cs-4,10);else x.rect(LKX0+c*cs+2,LKY0+r*cs+2,cs-4,cs-4);x.fill();x.stroke();}
      x.fillStyle='rgba(27,26,23,.55)';x.fillRect(0,LKY0+LKS/2-34,LKW,68);x.fillStyle='#fff';x.font='30px Jua,sans-serif';x.fillText(LT('누르면 시작','Tap to start'),LKW/2,LKY0+LKS/2);return;}
    const n=lk.n,cs=LKS/n,sy=LKY0+(lk.sr+.5)*cs,gy=LKY0+(lk.gr+.5)*cs,sLit=lk.reach&&lk.reach[lk.sr*n]&&(lk.m[lk.sr*n]&8);
    for(const [y0,lit,x0,x1] of [[sy,sLit,0,LKX0],[gy,lk.ph!=='play',LKX0+LKS,LKW]]){x.save();x.translate((x0+x1)/2,y0);x.lineCap='butt';
      for(const [col,lw] of [['#6b4a2b',cs*.42+7],[lit?'#ffd86b':'#f1dcb0',cs*.42]]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(-(x1-x0)/2,0);x.lineTo((x1-x0)/2,0);x.stroke();}x.restore();}
    for(let i=0;i<n*n;i++){const c=i%n,r=Math.floor(i/n),px=LKX0+c*cs,py=LKY0+r*cs;
      x.fillStyle='#a8d877';x.strokeStyle='#7bb04a';x.lineWidth=2;x.beginPath();if(x.roundRect)x.roundRect(px+2,py+2,cs-4,cs-4,Math.min(10,cs*.12));else x.rect(px+2,py+2,cs-4,cs-4);x.fill();x.stroke();
      x.save();x.beginPath();x.rect(px,py,cs,cs);x.clip();x.translate(px+cs/2,py+cs/2);x.rotate(-lk.a[i]);lkRoad(x,lk.m[i],cs,lk.reach&&lk.reach[i]);x.restore();}
    const fishY=gy,catSz=Math.min(46,cs*.7);lkEmo(x,'🐟',LKW-22,fishY,Math.min(40,cs*.6));
    let cp=[22,sy];if(lk.walk){const p=lkPath(lk.wt,lk.walk);cp=[p[0],p[1]];}lkEmo(x,lk.ph==='win'?'😻':'🐱',cp[0],cp[1],catSz);
    if(lk.ph==='win'){x.fillStyle='rgba(27,26,23,.55)';x.fillRect(0,LKY0+LKS/2-40,LKW,80);x.fillStyle='#fff';x.font='30px Jua,sans-serif';
      x.fillText(LT('도착! ','Arrived! ')+'⭐'.repeat(lk.lastStars),LKW/2,LKY0+LKS/2);}};
  let lkPrev=0;
  const lkLoop=ts=>{requestAnimationFrame(lkLoop);if($('#v-road').hidden){lkPrev=0;return;}
    if(!lkCv.width||Math.abs(lkCv.getBoundingClientRect().width*Math.min(3,window.devicePixelRatio||1)-lkCv.width)>2)lkFit();
    const dt=Math.max(0,Math.min(.04,lkPrev?(ts-lkPrev)/1000:0));lkPrev=ts;
    for(let i=0;i<lk.a.length;i++)if(lk.a[i]>0)lk.a[i]=Math.max(0,lk.a[i]-dt*14);
    if(lk.ph==='walk'){lk.wt+=dt*300;if(lkPath(lk.wt,lk.walk)[2]){lk.ph='win';lk.winT=0;sfx('perfect');
        if(lk.stage>(S.road.best||0)){S.road.best=lk.stage;save();}
        lkSay(LT(`${lk.stage}단계 성공! ${lk.moves}번 돌렸어요(기준 ${lk.par}번).`,`Stage ${lk.stage} cleared in ${lk.moves} turns (target ${lk.par}).`));lkPaint();}}
    else if(lk.ph==='win'){lk.winT+=dt;if(lk.winT>1.6){lk.stage++;lkNew();lkPaint();lkSay();}}
    lkDraw();};
  requestAnimationFrame(lkLoop);
  ENTER.road=()=>{lkFit();lkPaint();lkSay();};
  lkPaint();lkSay();

