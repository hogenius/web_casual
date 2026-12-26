  /* ===== 솔캣 고리 풀기 =====
     캔버스 논리 크기 800×1074 (위 150은 솔캣과 꼬리, 남은 횟수). 기획과 숫자: tools/specs/ring.md
     고리 = 격자 칸 하나. g[i] = 틈의 방향(0 위, 1 오른쪽, 2 아래, 3 왼쪽, -1 틈 없음). on = 남은 고리 비트.
     이웃한 두 고리는 둘 다 틈이 상대를 향하지 않을 때만 걸려 있다(rgLink). 걸린 곳이 없는 고리는 빠진다(rgSettle).
     판 만들기(rgGen): 무작위로 만들고 rgSolve가 답을 찾은 판만 쓴다. 답의 돌리기 수가 기준(par), 제한은 par+RGMORE.
     규칙은 누르는 순간 끝나고 화면(vs, tn, fly, tail)이 뒤따라간다. 고리가 모두 꼬리에 걸린 뒤에 성공으로 친다 */
  S.ring=Object.assign({lv:1,best:0,stars:{}},S.ring||{});
  const rgCv=$('#rgCv'),rgX=rgCv.getContext('2d'),RGW=800,RGH=1074,RGTOP=150,RGINK='#1b1a17',RGWAIT=1.2,RGMORE=6,RGUNDO=3,RGTURN=.14,RGFLY=.5;
  /* [시작 단계, 고리, 가로 칸, 세로 칸, 동그란 고리, 별 고리 쌍, 언 고리] */
  const RGLV=[[1,10,4,4,0,0,0],[2,12,4,5,1,0,0],[4,15,4,5,1,1,0],[8,18,5,5,2,1,1],[12,22,5,6,2,2,2]];
  const RGD=[[-1,0],[0,1],[1,0],[0,-1]],RGA=[-90,0,90,180].map(a=>a*Math.PI/180);
  const RGCOL=['#f25f5c','#3f7fd9','#ffb02e','#2fa36b','#a66bf0','#ff7bac','#1fb5a6','#ff8a3d'];
  const rgRnd=n=>Math.floor(Math.random()*n),rgShuf=a=>{for(let i=a.length-1;i>0;i--){const j=rgRnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const rgLv=lv=>RGLV.filter(r=>r[0]<=lv).pop(),rgCount=x=>{let c=0;while(x){x&=x-1;c++;}return c;};
  /* ---- 규칙 ---- */
  const rgLink=(g,i,d,j)=>g[i]!==d&&g[j]!==(d+2)%4;
  const rgFree=(B,g,on,i)=>{for(let d=0;d<4;d++){const j=B.nb[i][d];if(j>=0&&on>>j&1&&rgLink(g,i,d,j))return false;}return true;};
  /* 빠질 것이 없을 때까지. waves를 주면 [고리…]를 차례대로 담는다 */
  const rgSettle=(B,g,on,waves)=>{for(;;){const w=[];for(let i=0;i<B.n;i++)if(on>>i&1&&rgFree(B,g,on,i))w.push(i);if(!w.length)return on;for(const i of w)on&=~(1<<i);if(waves)waves.push(w);}};
  const rgCold=(B,on,i)=>!!B.ice[i]&&B.nb[i].every(j=>j<0||on>>j&1);
  const rgCan=(B,on,i)=>!!(on>>i&1)&&B.g0[i]>=0&&!rgCold(B,on,i);
  const rgTurn=(B,s,i,waves)=>{if(!rgCan(B,s.on,i))return null;const g=s.g.slice(),p=B.pair[i];g[i]=(g[i]+1)%4;if(p>=0&&s.on>>p&1)g[p]=(g[p]+1)%4;return {g,on:rgSettle(B,g,s.on,waves),c:s.c+1,p:{i,p:s.p}};};
  /* 푸는 방법: 고리 하나를 빼는 데까지를 한 걸음으로 보고, 좋은 상태 60개씩만 남기며 찾는다. {c 돌린 수, path 누른 차례} */
  const rgSolve=(B,s0)=>{let L=[{g:s0.g,on:s0.on,c:0,p:null}],best=null;
    for(let it=0;it<B.n&&L.length;it++){const m=new Map();
      for(const s of L)for(let i=0;i<B.n;i++)if(s.on>>i&1)for(let t=0,T=rgCan(B,s.on,i)?4:1;t<T;t++){let q=s;for(let k=0;k<t&&q;k++)q=rgTurn(B,q,i);
        for(let d=0;q&&d<4&&q.on>>i&1;d++){const j=B.nb[i][d];let z=0;while(q&&j>=0&&q.on>>j&1&&q.on>>i&1&&rgLink(q.g,i,d,j)&&z++<3)q=rgTurn(B,q,j);}
        if(!q||q.on===s.on)continue;if(!q.on){if(!best||q.c<best.c)best=q;continue;}if(best&&q.c>=best.c)continue;
        let k=q.on+':';for(let a=0;a<B.n;a++)if(q.on>>a&1)k+=q.g[a];const e=m.get(k);if(!e||e.c>q.c)m.set(k,q);}
      L=[...m.values()].map(q=>[q.c+rgCount(q.on)*2.2,q]).sort((a,b)=>a[0]-b[0]).slice(0,60).map(a=>a[1]);}
    if(!best)return null;const path=[];for(let p=best.p;p;p=p.p)path.unshift(p.i);return {c:best.c,path};};
  const rgGen=lv=>{const [,n,W,H,nc,np,ni]=rgLv(lv),all=2**n-1;
    for(;;){const at=new Map([[rgRnd(H)*W+rgRnd(W),0]]),q=[...at.keys()];
      while(q.length<n){const a=q[rgRnd(q.length)],d=RGD[rgRnd(4)],r=Math.floor(a/W)+d[0],c=a%W+d[1],k=r*W+c;if(r<0||c<0||r>=H||c>=W||at.has(k))continue;at.set(k,q.length);q.push(k);}
      const cells=q.map(k=>[Math.floor(k/W),k%W]),nb=cells.map(([r,c])=>RGD.map(d=>{const a=r+d[0],b=c+d[1];return a<0||b<0||a>=H||b>=W||!at.has(a*W+b)?-1:at.get(a*W+b);}));
      const g0=q.map(()=>rgRnd(4)),pair=q.map(()=>-1),ice=q.map(()=>0),o=rgShuf([...q.keys()]);let k=0;
      while(k<nc)g0[o[k++]]=-1;const ps=[];for(let i=0;i<np;i++,k+=2){pair[o[k]]=o[k+1];pair[o[k+1]]=o[k];ps.push([o[k],o[k+1]]);}for(let i=0;i<ni;i++)ice[o[k++]]=1;
      const B={n,cells,nb,g0,pair,ice,ps};if(q.some((_,i)=>rgFree(B,g0,all,i)))continue;const s=rgSolve(B,{g:g0,on:all});if(!s)continue;
      /* 색: 옆 고리와 다르게, 짝은 같은 색으로 */
      const col=q.map(()=>-1);for(let i=0;i<n;i++){if(col[i]>=0)continue;const no=new Set([i,pair[i]].filter(a=>a>=0).flatMap(a=>nb[a]).filter(a=>a>=0).map(a=>col[a])),ok=RGCOL.map((_,a)=>a).filter(a=>!no.has(a));col[i]=(ok.length?ok:[rgRnd(8)])[rgRnd(ok.length||1)];if(pair[i]>=0)col[pair[i]]=col[i];}
      const rs=cells.map(a=>a[0]),cs=cells.map(a=>a[1]),r0=Math.min(...rs),r1=Math.max(...rs),c0=Math.min(...cs),c1=Math.max(...cs),p=Math.min(165,776/(c1-c0+1.4),914/(r1-r0+1.4));
      B.P=p;B.pos=cells.map(([r,c])=>[RGW/2+(c-(c0+c1)/2)*p,(RGTOP+RGH)/2+(r-(r0+r1)/2)*p]);B.col=col;B.par=s.c;B.path=s.path;return B;}};
  /* ---- 상태. hist = 되돌리기용 이전 상태 ---- */
  const rg={B:null,s:null,hist:[],undo:RGUNDO,vs:0,tn:[],fly:[],tail:[],won:false,dead:false,lost:false,stars:0,clock:0,wt:0,shake:-1,sh:0,cur:-1,note:'',nt:0,hop:0};
  const rgLim=()=>rg.B.par+RGMORE,rgLeft=()=>rgLim()-rg.s.c;
  const rgReset=()=>{const B=rg.B;rg.s={g:B.g0.slice(),on:2**B.n-1,c:0,p:null};rg.vs=rg.s.on;rg.hist=[];rg.undo=RGUNDO;rg.tn=B.g0.map(()=>0);rg.fly=[];rg.tail=[];rg.won=rg.dead=rg.lost=false;rg.stars=0;rg.wt=0;rg.cur=-1;rg.shake=-1;rg.note='';};
  const rgNew=()=>{rg.B=rgGen(S.ring.lv);rgReset();};
  const rgTap=i=>{const B=rg.B,s=rg.s;if(rg.won||rg.dead)return;
    /* 이미 풀려서 곧 빠질 고리를 누르면 기다리지 않고 바로 빠진다 */
    if(!(s.on>>i&1)){const f=rg.fly.find(f=>f.i===i);if(f&&f.t<0)f.t=-.001;return;}
    if(!rgCan(B,s.on,i)){rg.shake=i;rg.sh=.35;rg.nt=1.8;rg.note=B.g0[i]<0?'round':'ice';if(cAudio())tone(240,cAC.currentTime,.12,'sine',.14,190);rgPaint();return;}
    const waves=[],n=rgTurn(B,s,i,waves),p=B.pair[i];rg.hist.push(s);rg.s=n;rg.note='';for(const a of p>=0&&s.on>>p&1?[i,p]:[i])rg.tn[a]+=Math.PI/2;sfx('flip');
    waves.forEach((w,k)=>w.forEach((a,z)=>rg.fly.push({i:a,t:-(RGTURN+.04+k*.16+z*.06)})));if(n.on&&n.c>=rgLim())rg.dead=true;rgPaint();};
  const rgUndo=()=>{if(rg.won||!rg.undo||!rg.hist.length)return;const o=rg.s,s=rg.hist.pop();rg.undo--;rg.s=s;for(let i=0;i<rg.B.n;i++)if(s.on>>i&1&&s.g[i]!==o.g[i])rg.tn[i]-=Math.PI/2;
    rg.fly=rg.fly.filter(f=>!(s.on>>f.i&1));rg.tail=rg.tail.filter(i=>!(s.on>>i&1));rg.vs|=s.on;rg.dead=rg.lost=false;rg.note='';sfx('place');rgPaint();};
  const rgWin=()=>{const lv=S.ring.lv,c=rg.s.c,p=rg.B.par;rg.won=true;rg.wt=0;rg.stars=c<=p+2?3:c<=p+4?2:1;S.ring.stars[lv]=Math.max(S.ring.stars[lv]||0,rg.stars);
    if(lv>S.ring.best){S.ring.best=lv;toast(LT(`💍 ${lv}단계 고리를 다 풀었어요!`,`💍 Stage ${lv} rings all untangled!`));}S.ring.lv=lv+1;save();sfx('perfect');rgPaint();};
  const rgGo=lv=>{S.ring.lv=lv;save();rgNew();rgPaint();};
  const rgPaint=()=>{const T=S.ring,lv=rg.won?T.lv-1:T.lv,k=rgCount(rg.s.on),c=rg.s.c,p=rg.B.par;$('#rgScore').textContent=lv;$('#rgBestLine').textContent=T.best?LT(`최고 ${T.best}단계까지 풀었어요`,`Best: ${T.best} cleared`):'';
    $('#rgMsg').textContent=rg.won?LT(`고리를 모두 풀었어요! ${c}번 돌려서 별 ${rg.stars}개예요.`,`All untangled! ${c} turns, ${rg.stars} ${rg.stars===1?'star':'stars'}.`)
      :rg.dead?(rg.undo?LT('솔캣이 잠들었어요. 되돌리기를 쓰면 이어서 할 수 있어요.','Solcat fell asleep. Undo lets you keep going.'):LT('솔캣이 잠들었어요. 같은 판을 다시 풀어 봐요.','Solcat fell asleep. Try the same rings again.'))
      :rg.note==='round'?LT('틈이 없는 고리예요. 옆 고리들의 틈을 이쪽으로 돌려요.','This ring has no gap. Turn its neighbors’ gaps toward it.')
      :rg.note==='ice'?LT('꽁꽁 얼었어요. 옆에 있는 고리를 하나 빼면 녹아요.','Frozen! Free a ring next to it to thaw it.')
      :LT(`남은 고리 ${k}개. ${p+2}번 안에 풀면 별 3개!`,`${k} ${k===1?'ring':'rings'} left. Finish within ${p+2} turns for 3 stars!`);
    $('#rgUndoT').textContent=rg.undo?LT(`되돌리기 ${rg.undo}번`,`${rg.undo} ${rg.undo===1?'undo':'undos'}`):LT('되돌리기 끝','No undo left');$('#rgUndo').disabled=!rg.undo||rg.won||!rg.hist.length;
    $('#rgRetry').textContent=rg.won?LT('다음 단계','Next stage'):LT('처음부터','Start over');$('#rgRetry').classList.toggle('go',rg.won||rg.dead);
    $('#rgPrev').disabled=T.lv<=1;$('#rgNext').disabled=T.lv>T.best;
    rgCv.setAttribute('aria-label',LT(`${lv}단계. 고리 ${rg.B.n}개 중 ${k}개 남음. 남은 돌리기 ${rgLeft()}번`,`Stage ${lv}. ${k} of ${rg.B.n} rings left. ${rgLeft()} turns left`));};
  LANGCB.push(()=>{if(rg.B)rgPaint();});
  /* ---- 소리: 고리가 빠질 때마다 오르골 한 음씩 올라간다 ---- */
  const RGNOTE=[523.25,587.33,659.25,783.99,880];
  const rgDing=i=>{if(!cAudio())return;const t=cAC.currentTime,f=RGNOTE[i%5]*(i%10>4?2:1);for(const [m,a,d] of [[1,.2,.3],[3,.032,.1],[5.4,.01,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  /* ---- 그리기. 고리 반지름 .6칸, 두께 .15칸, 틈 절반 RGG. 이웃 고리와 만나는 두 점은 이웃 방향에서 ±RGAL ---- */
  const RGDPR=()=>Math.min(3,window.devicePixelRatio||1),RGG=.86,RGAL=Math.acos(1/1.2);
  const rgFit=()=>{const r=rgCv.getBoundingClientRect();if(!r.width)return;const d=RGDPR();rgCv.width=Math.round(r.width*d);rgCv.height=Math.round(r.height*d);rgX.setTransform(rgCv.width/RGW,0,0,rgCv.height/RGH,0,0);};
  window.addEventListener('resize',rgFit);
  const rgTint=(c,k)=>{const v=parseInt(c.slice(1),16);return `rgb(${[v>>16,v>>8&255,v&255].map(a=>Math.round(a+(255-a)*k)).join()})`;};const RGLT=RGCOL.map(c=>rgTint(c,.55));
  const rgArc=(x,X,Y,r,w,c,l,a,b,cap)=>{x.lineCap=cap;const e=cap==='butt'?.03:0,s=(k,q,R,m)=>{x.strokeStyle=k;x.lineWidth=q;x.beginPath();x.arc(X,Y,R,a-m,b+m);x.stroke();};s(RGINK,w,r,0);s(c,w-Math.min(9,w*.4),r,e);s(l,w*.16,r+w*.12,e);};
  const rgCol=i=>rgCold(rg.B,rg.vs,i)?['#a9dcf7','#f4fcff']:[RGCOL[rg.B.col[i]],RGLT[rg.B.col[i]]];
  const rgAng=i=>RGA[rg.s.g[i]]-rg.tn[i];
  const rgHas=(i,a)=>{if(rg.B.g0[i]<0)return true;const d=a-rgAng(i);return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>RGG;};
  const rgRing=(x,i,X,Y,k)=>{const r=rg.B.P*.6*k,w=rg.B.P*.15*k,[c,l]=rgCol(i);if(rg.B.g0[i]<0)rgArc(x,X,Y,r,w,c,l,0,Math.PI*2,'round');else{const a=rgAng(i);rgArc(x,X,Y,r,w,c,l,a+RGG,a+Math.PI*2-RGG,'round');}};
  const rgStar=(x,cx,cy,r,fill)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.48:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=4;x.lineJoin='round';x.strokeStyle=RGINK;x.stroke();};
  const rgHeart=(x,cx,cy,r,fill)=>{x.beginPath();x.moveTo(cx,cy+r*.9);x.bezierCurveTo(cx-r*1.7,cy-r*.3,cx-r*.7,cy-r*1.3,cx,cy-r*.4);x.bezierCurveTo(cx+r*.7,cy-r*1.3,cx+r*1.7,cy-r*.3,cx,cy+r*.9);x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=4;x.lineJoin='round';x.strokeStyle=RGINK;x.stroke();};
  const rgFlake=(x,cx,cy,r)=>{for(const [w,c] of [[10,'#fff'],[5,'#3f92c9']]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();for(let k=0;k<3;k++){const a=k*Math.PI/3+Math.PI/6,u=Math.cos(a)*r,v=Math.sin(a)*r;x.moveTo(cx-u,cy-v);x.lineTo(cx+u,cy+v);}x.stroke();}};
  /* 자물쇠: 틈이 없어 못 돌리는 고리 */
  const rgLock=(x,cx,cy,r)=>{x.strokeStyle=RGINK;x.lineCap='butt';x.lineJoin='round';x.lineWidth=6;x.beginPath();x.arc(cx,cy-r*.25,r*.55,Math.PI,0);x.lineTo(cx+r*.55,cy);x.moveTo(cx-r*.55,cy-r*.25);x.lineTo(cx-r*.55,cy);x.stroke();x.fillStyle='#c9cfd6';x.lineWidth=4;x.beginPath();x.roundRect(cx-r*.9,cy-r*.1,r*1.8,r*1.2,r*.25);x.fill();x.stroke();x.fillStyle=RGINK;x.beginPath();x.arc(cx,cy+r*.45,r*.2,0,7);x.fill();};
  /* 꼬리: 0(몸)~1(끝) */
  const rgTail=u=>[150+u*455,98-Math.sin(u*2.6)*16+Math.sin(rg.clock*2+u*4)*(rg.lost?0:4)*u];
  const rgSlot=k=>rgTail((k+1)/(rg.B.n+1));
  const rgTailRing=(x,X,Y,i,front)=>{for(const [c,w] of [[RGINK,15],[RGCOL[rg.B.col[i]],7]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='butt';x.beginPath();x.ellipse(X,Y+5,10,27,.12,front?-Math.PI/2:Math.PI/2,front?Math.PI/2:Math.PI*1.5);x.stroke();}};
  const rgCat=x=>{const low=rgLeft()<=3&&!rg.won,zz=rg.lost,hop=rg.won?Math.abs(Math.sin(rg.clock*7))*10:0,o='#ffb347';x.lineJoin='round';
    rg.tail.forEach((i,k)=>rgTailRing(x,...rgSlot(k),i,false));
    for(const [c,w] of [[RGINK,28],[o,19]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(120,112);for(let u=0;u<=1.001;u+=.05)x.lineTo(...rgTail(u));x.stroke();}
    rg.tail.forEach((i,k)=>rgTailRing(x,...rgSlot(k),i,true));
    x.strokeStyle=RGINK;x.lineWidth=5;x.fillStyle=o;x.beginPath();x.ellipse(104,114,64,28,0,0,7);x.fill();x.stroke();x.strokeStyle='#e07b1a';for(const a of [118,134,150]){x.beginPath();x.moveTo(a,92);x.quadraticCurveTo(a+5,100,a+1,108);x.stroke();}x.strokeStyle=RGINK;
    x.save();x.translate(70,64-hop+(zz?22:0));for(const k of [-1,1]){x.beginPath();x.moveTo(k*34,-14);x.lineTo(k*37,-48);x.lineTo(k*9,-34);x.closePath();x.fill();x.stroke();}x.beginPath();x.ellipse(0,0,43,37,0,0,7);x.fill();x.stroke();
    x.fillStyle=RGINK;if(low||zz){for(const k of [-1,1]){x.beginPath();x.moveTo(k*16-7,-3);x.quadraticCurveTo(k*16,4,k*16+7,-3);x.stroke();}}else for(const k of [-1,1]){x.beginPath();x.arc(k*16,-3,5,0,7);x.fill();}
    x.fillStyle='#ff8f8f';for(const k of [-1,1]){x.beginPath();x.arc(k*29,9,6,0,7);x.fill();}x.lineWidth=4;
    if(low&&!zz){x.fillStyle='#b8433f';x.beginPath();x.ellipse(0,15,8,7+Math.sin(rg.clock*2.5)*4,0,0,7);x.fill();x.stroke();}else{x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(-4,15,0,10);x.quadraticCurveTo(4,15,8,10);x.stroke();}x.restore();};
  const rgDraw=()=>{const x=rgX,B=rg.B,P=B.P;x.globalAlpha=1;x.fillStyle='#d3ece4';x.fillRect(0,0,RGW,RGH);x.fillStyle='#c6e4da';for(let r=0;r<10;r++)for(let c=r%2;c<8;c+=2)x.fillRect(c*100,RGTOP+r*100,100,100);
    x.fillStyle='#fff6e0';x.fillRect(0,0,RGW,RGTOP-4);x.fillStyle=RGINK;x.fillRect(0,RGTOP-6,RGW,5);rgCat(x);
    /* 남은 횟수 */
    const left=rgLeft(),hot=left<=3&&!rg.won&&rg.s.on;x.fillStyle=hot?'#ffb9a3':'#fff';x.strokeStyle=RGINK;x.lineWidth=5;x.beginPath();x.roundRect(638,14,148,118,22);x.fill();x.stroke();x.fillStyle=RGINK;x.textAlign='center';x.textBaseline='middle';x.font='28px Jua,sans-serif';x.fillText(LT('남은 횟수','Turns left'),712,42);x.font='62px Jua,sans-serif';x.fillText(left,712,96);
    /* 고리 가운데 표시 */
    const at=i=>{const [X,Y]=B.pos[i];return [X+(i===rg.shake&&rg.sh>0?Math.sin(rg.sh*60)*14:0),Y];},vis=i=>rg.vs>>i&1;
    B.ps.forEach((q,z)=>q.forEach(i=>{if(vis(i)&&q.every(vis)){const [X,Y]=at(i);(z?rgHeart:rgStar)(x,X,Y,P*(z?.13:.17),z?'#ff6f9f':'#ffd23f');}}));
    for(let i=0;i<B.n;i++)if(vis(i)){if(rgCold(B,rg.vs,i))rgFlake(x,...at(i),P*.15);else if(B.g0[i]<0)rgLock(x,...at(i),P*.16);}
    /* 고리: 번호 순으로 그리고, 만나는 두 점 가운데 하나는 앞 번호를 다시 위에 그려 서로 얽히게 */
    for(let i=0;i<B.n;i++)if(vis(i))rgRing(x,i,...at(i),1);
    for(let i=0;i<B.n;i++)if(vis(i))for(let d=0;d<4;d++){const j=B.nb[i][d];if(j<i||!vis(j))continue;const a=RGA[d]-RGAL,b=RGA[(d+2)%4]+RGAL;if(!rgHas(i,a)||!rgHas(j,b))continue;const [c,l]=rgCol(i);let u=a-.2,v=a+.2;
        if(B.g0[i]>=0){const n=rgAng(i),e=q=>Math.atan2(Math.sin(q),Math.cos(q)),m=e(a-n);if(m>0)u=Math.max(u,a-(m-RGG));else v=Math.min(v,a+(-m-RGG));}rgArc(x,...at(i),P*.6,P*.15,c,l,u,v,'butt');}
    if(rg.cur>=0&&vis(rg.cur)){const [X,Y]=at(rg.cur);x.lineCap='butt';for(const [c,w] of [['#fff',13],['#e63946',7]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.arc(X,Y,P*.36,0,7);x.stroke();}}
    /* 꼬리로 날아가는 고리 */
    rg.fly.forEach((f,k)=>{if(f.t<0)return;const t=Math.min(1,f.t/RGFLY),u=t*t*(3-2*t),[X,Y]=B.pos[f.i],[a,b]=rgSlot(Math.min(B.n-1,rg.tail.length+k)),z=(1+(27/(P*.6)-1)*u)*(1+Math.sin(Math.min(1,t*3)*Math.PI)*.12);rgRing(x,f.i,X+(a-X)*u,Y+(b-Y)*u-Math.sin(t*Math.PI)*50,z);});
    /* 못 돌리는 고리를 눌렀을 때 그 고리 위에 까닭을 잠깐 보여 준다 (안내 글은 휴대폰에서 화면 밖일 수 있다) */
    if(rg.nt>0&&rg.note&&vis(rg.shake)){const [X,Y]=B.pos[rg.shake],t=rg.note==='round'?LT('틈이 없어서 못 돌려요','No gap, so it can’t turn'):LT('얼어서 못 돌려요','Frozen, so it can’t turn');x.globalAlpha=Math.min(1,rg.nt/.3);x.font='34px Jua,sans-serif';const w=x.measureText(t).width+44,cx=Math.max(w/2+12,Math.min(RGW-w/2-12,X)),y=Math.max(RGTOP+8,Y-P*.3-62);x.fillStyle='#fff';x.strokeStyle=RGINK;x.lineWidth=5;x.beginPath();x.roundRect(cx-w/2,y,w,58,18);x.fill();x.stroke();x.fillStyle=RGINK;x.fillText(t,cx,y+31);x.globalAlpha=1;}
    const card=(a,h)=>{x.globalAlpha=a;x.fillStyle='rgba(25,45,50,.88)';x.beginPath();x.roundRect(130,440,540,h,28);x.fill();x.strokeStyle='#ffe45c';x.lineWidth=5;x.stroke();x.font='36px Jua,sans-serif';x.fillStyle='#fff';};
    if(rg.won&&rg.wt>RGWAIT){const w=rg.wt-RGWAIT;card(Math.min(1,w/.4),210);for(let i=0;i<3;i++)rgStar(x,290+i*110,520,44,i<rg.stars&&w>.3+i*.25?'#ffd23f':'#54706f');x.fillStyle='#fff';x.fillText(LT('누르면 다음 단계로 가요','Tap for the next stage'),400,612);}
    else if(rg.lost){card(Math.min(1,rg.wt/.3),170);x.font='50px Jua,sans-serif';x.fillText(LT('쿨쿨… 잠들었어요','Zzz… fast asleep'),400,496);x.font='32px Jua,sans-serif';x.fillText(LT('누르면 같은 판을 다시 해요','Tap to try the same rings again'),400,562);}
    x.globalAlpha=1;};
  /* ---- 한 프레임 ---- */
  let rgPrevT=0;
  const rgStep=dt=>{rg.clock+=dt;rg.sh=Math.max(0,rg.sh-dt);rg.nt=Math.max(0,rg.nt-dt);rg.tn=rg.tn.map(a=>{const m=dt*Math.max(Math.PI/2/RGTURN,Math.abs(a)*8);return Math.abs(a)<=m?0:a-Math.sign(a)*m;});if(rg.won){rg.wt+=dt;return;}
    for(const f of [...rg.fly]){const b=f.t;f.t+=dt;if(b<0&&f.t>=0){rg.vs&=~(1<<f.i);rgDing(rg.B.n-rgCount(rg.vs)-1);}if(f.t>=RGFLY){rg.fly.splice(rg.fly.indexOf(f),1);rg.tail.push(f.i);}}
    if(rg.fly.length||rg.tn.some(a=>a))return;if(rg.dead){if(!rg.lost){rg.lost=true;rg.wt=0;sfx('end');rgPaint();}rg.wt+=dt;}else if(!rg.s.on)rgWin();};
  const rgLoop=ts=>{requestAnimationFrame(rgLoop);if($('#v-ring').hidden||!rg.B){rgPrevT=0;return;}
    if(Math.abs(rgCv.getBoundingClientRect().width*RGDPR()-rgCv.width)>2)rgFit();
    const dt=Math.max(0,Math.min(.04,rgPrevT?(ts-rgPrevT)/1000:0));rgPrevT=ts;rgStep(dt);rgDraw();};
  requestAnimationFrame(rgLoop);
  /* ---- 입력 ---- */
  const rgNextNew=()=>{rgNew();rgPaint();};
  const rgEnd=()=>{if(rg.won){if(rg.wt>RGWAIT+.4)rgNextNew();return true;}if(rg.dead){if(rg.lost&&rg.wt>.6){rgReset();rgPaint();}return true;}return false;};
  /* 누른 고리. 화면에 보이는 고리(vs)만 본다: 가운데 근처면 그 고리, 색 테두리 위면 그 테두리의 고리, 그 밖에는 가장 가까운 고리.
     테두리는 옆 칸 안까지 들어가므로(반지름 .6칸) 중심 거리만 보면 옆 고리가 눌린다. 고리가 빠진 빈칸 가운데는 아무것도 안 눌린다(.7칸) */
  const rgAt=(px,py)=>{const P=rg.B.P;let b=-1,bd=P*.7,e=-1,ed=P*.11;rg.B.pos.forEach(([X,Y],i)=>{if(!(rg.vs>>i&1))return;const d=Math.hypot(px-X,py-Y),k=Math.abs(d-P*.6);if(d<bd){bd=d;b=i;}if(k<ed&&rgHas(i,Math.atan2(py-Y,px-X))){ed=k;e=i;}});return bd<P*.3||e<0?b:e;};
  rgCv.addEventListener('pointerdown',e=>{e.preventDefault();cAudio();if(rgEnd())return;const b=rgCv.getBoundingClientRect(),i=rgAt((e.clientX-b.left-rgCv.clientLeft)/rgCv.clientWidth*RGW,(e.clientY-b.top-rgCv.clientTop)/rgCv.clientHeight*RGH);rg.cur=-1;if(i>=0)rgTap(i);});
  rgCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 키보드: 누른 쪽에서 가장 가까운 남은 고리로 */
  window.addEventListener('keydown',e=>{if($('#v-ring').hidden||!rg.B||e.target.tagName==='INPUT')return;const k={ArrowDown:[0,1],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowLeft:[-1,0]}[e.key];
    if(k){e.preventDefault();if(rg.won||rg.dead)return;const L=[...rg.B.pos.keys()].filter(i=>rg.s.on>>i&1);if(rg.cur<0){rg.cur=L[0];return;}const c=rg.B.pos[rg.cur];let b=-1,bs=1e9;for(const i of L){const dx=rg.B.pos[i][0]-c[0],dy=rg.B.pos[i][1]-c[1],m=dx*k[0]+dy*k[1];if(m<4)continue;const s=m+Math.abs(dx*k[1]+dy*k[0])*2;if(s<bs){bs=s;b=i;}}if(b>=0)rg.cur=b;}
    else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();if(e.repeat||rgEnd()||rg.cur<0)return;rgTap(rg.cur);}});
  $('#rgUndo').onclick=()=>{rgUndo();$('#rgUndo').blur();};
  $('#rgRetry').onclick=()=>{if(rg.won)rgNextNew();else{rgReset();rgPaint();}$('#rgRetry').blur();};
  $('#rgFresh').onclick=()=>{if(rg.won)S.ring.lv--;rgNew();rgPaint();$('#rgFresh').blur();};
  $('#rgReset').onclick=()=>{rgGo(1);$('#rgReset').blur();};
  $('#rgPrev').onclick=()=>{if(S.ring.lv>1)rgGo(S.ring.lv-1);$('#rgPrev').blur();};
  $('#rgNext').onclick=()=>{if(S.ring.lv<=S.ring.best)rgGo(S.ring.lv+1);$('#rgNext').blur();};
  ENTER.ring=()=>{if(!rg.B||rg.won)rgNew();rgFit();rgPaint();};
