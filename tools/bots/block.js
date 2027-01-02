/* 블록 채우기 봇: 톡 누르면 시계 반대로 한 번 돌기, 끌면 안 돌고 놓이기, 돌려서만 놓을 수 있을 때 안 끝나기, 한 판 끝까지 */
async T => {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); }, ev = T.ev, J = s => JSON.parse(ev(`JSON.stringify(${s})`));
  const P = (type, x, y) => ev(`(()=>{const r=bkCv.getBoundingClientRect();bkCv.dispatchEvent(new PointerEvent('${type}',{bubbles:true,cancelable:true,pointerId:5,pointerType:'touch',clientX:r.left+r.width*${x}/BW,clientY:r.top+r.height*${y}/BH}));return 1;})()`);
  const slot = i => J(`bkSlot(${i})`);
  const tap = (i, dx = 0) => { const [x, y] = slot(i); P('pointerdown', x, y); T.frame(); P('pointermove', x + dx, y); P('pointerup', x + dx, y); T.frame(); };
  const drag = (i, gx, gy) => { const [x, y] = slot(i), [w, h] = J(`bkDim(bk.tray[${i}].c)`), tx = 24 + gx * 54 + w * 27, ty = 16 + gy * 54 + h * 54 + 64;
    P('pointerdown', x, y); P('pointermove', (x + tx) / 2, (y + ty) / 2); T.frame(); P('pointermove', tx, ty); T.frame(); P('pointerup', tx, ty); T.frame(); };
  const key = s => J(`${s}.map(String).sort()`).join(' ');
  T.step(.3);
  /* ㄴ(왼쪽 위·왼쪽 아래·오른쪽 아래) → 시계 반대로 한 번 = 모서리가 오른쪽 아래 */
  ev('bk.tray[1]={c:[[0,0],[0,1],[1,1]],col:BKCOL[0]},1'); await T.shot('돌리기전'); tap(1); ok('한 번 돌기', key('bk.tray[1].c') === '0,1 1,0 1,1'); await T.shot('돌린뒤');
  tap(1, 6); tap(1); tap(1); ok('네 번 누르면 제자리', key('bk.tray[1].c') === '0,0 0,1 1,1'); ok('눌러도 판에 안 놓임', ev('bk.g.every(v=>!v)') && ev('bk.score') === 0);
  drag(1, 3, 5); ok('끌면 안 돌고 놓임', ev('bk.tray[1]') === null && ev('!!(bk.g[5*8+3]&&bk.g[6*8+3]&&bk.g[6*8+4])') && ev('bk.score') === 3);
  /* 세로 두 칸만 빈 판 + 가로 두 칸 블록: 돌리면 놓을 수 있으니 끝나지 않는다 */
  ev(`bk.g=bk.g.map((_,k)=>{const x=k%8,y=k>>3;return (x+y)%7===3||(x===0&&y<2)?null:BKCOL[1];}),bk.g[5]=null,bk.tray=[{c:[[0,0]],col:BKCOL[0]},{c:[[0,0],[1,0]],col:BKCOL[2]},null],1`);
  ok('시험판 준비', ev('!bkAny(bk.tray[1].c)&&bkAnyT(bk.tray[1].c)')); drag(0, 5, 0);
  ok('돌리면 되니 안 끝남', !ev('bk.over') && ev('!!bk.tray[1]')); tap(1); ok('돌린 뒤 놓을 수 있음', ev('bkAny(bk.tray[1].c)'));
  /* 사진: 여러 젤리가 놓인 판에서 한 줄이 꽉 차기 직전 */
  ev(`bkNewGame(),[[[[0,0],[1,0],[2,0]],0,7,0],[[[0,0],[0,1],[1,1]],0,5,1],[[[0,0],[1,0],[0,1],[1,1]],3,6,2],[[[1,0],[0,1],[1,1],[2,1]],5,6,3],[[[0,0],[1,0],[2,0],[3,0]],2,5,4],[[[0,0],[0,1],[0,2]],7,3,5],[[[0,0],[1,0]],3,2,6]].forEach(([c,x,y,col])=>{bk.tray=[{c,col:BKCOL[col]},{c:[[0,0]],col:BKCOL[0]},null];bkPlace(0,x,y);}),bk.tray=[{c:[[0,0],[0,1],[1,1]],col:BKCOL[4]},{c:[[0,0],[1,0]],col:BKCOL[2]},{c:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],col:BKCOL[5]}],bk.g[39]=null,bk.g[38]=null,1`);
  ev(`[0,1,2,3,4,5].forEach(i=>{bk.g[32+i]=BKCOL[i%2];bk.id[32+i]=90+i%2;}),scrollTo(0,bkCv.getBoundingClientRect().top+scrollY-90),1`); T.step(2);
  { const [x, y] = slot(1); P('pointerdown', x, y); P('pointermove', 24 + 7 * 54, 16 + 5 * 54 + 64); T.step(.1); await T.shot('놓기직전'); P('pointerup', 24 + 7 * 54, 16 + 5 * 54 + 64); T.step(.12); ok('꽉 찬 줄 지움', ev('bk.lines') >= 1); await T.shot('지우는중'); }
  /* 끝까지: 돌리기까지 써서 아무 데나 놓는다 */
  ev('bkNewGame(),1'); let n = 0;
  while (!ev('bk.over') && n++ < 400) {
    const m = J(`(()=>{const o=[];bk.tray.forEach((p,i)=>{if(!p)return;let c=p.c;for(let r=0;r<4;r++){for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(bkFits(c,x,y))o.push([i,r,x,y]);c=bkTurn(c);}});return o.length?o[Math.floor(Math.random()*o.length)]:null;})()`);
    if (!m) break; for (let r = 0; r < m[1]; r++) tap(m[0]); const s = ev('bk.score'); drag(m[0], m[2], m[3]); if (ev('bk.score') === s) { ok('놓기 실패 ' + m, false); break; }
  }
  ok('놓을 자리가 없으면 끝', ev('bk.over') && !ev('bk.tray.some(q=>q&&bkAnyT(q.c))')); await T.shot('끝');
  /* 점수를 가장 많이 얻는 자리에 놓는 봇: 블록 하나에 1초씩 쓴다고 보고 초당 점수를 잰다 */
  const rich = ev(`(()=>{const o=[];for(let k=0;k<3;k++){bkNewGame();let n=0;while(!bk.over&&n<300){let best=null;bk.tray.forEach((p,i)=>{if(!p)return;let c=p.c;for(let r=0;r<4;r++,c=bkTurn(c))for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(!bkFits(c,x,y))continue;
      const g=bk.g.map(v=>v?1:0);for(const [a,b] of c)g[(y+b)*8+x+a]=1;const R=[],C=[];for(let q=0;q<8;q++){let u=1,v=1;for(let j=0;j<8;j++){u&=g[q*8+j];v&=g[j*8+q];}if(u)R.push(q);if(v)C.push(q);}
      for(let j=0;j<8;j++){for(const q of R)g[q*8+j]=0;for(const q of C)g[j*8+q]=0;}const ln=R.length+C.length;let s=ln*40;for(let q=0;q<64;q++){const X=q%8,Y=q>>3;if(g[q]){s-=2;continue;}let w=0;if(!X||g[q-1])w++;if(X===7||g[q+1])w++;if(!Y||g[q-8])w++;if(Y===7||g[q+8])w++;s-=w>3?25:w>2?6:w;}
      if(!best||s>best.s)best={s,i,c,x,y};}});if(!best)break;bk.tray[best.i].c=best.c;bkPlace(best.i,best.x,best.y);n++;}o.push([n,bk.score,Math.round(bk.score/n)]);}return o;})()`);
  ok('초당 점수가 서버 한도(80)의 절반 아래', rich.every(g => g[2] > 0 && g[2] < 40));
  bad.push(...await T.rank('block', () => { ev('bk.over=true,bk.endT=-9999,1'); T.tap('#bkCv', .5, .3); T.step(3); ev('bk.tray=[{c:[[0,0]],col:BKCOL[0]},{c:[[0,0]],col:BKCOL[1]},{c:[[0,0]],col:BKCOL[2]}],bkPlace(0,0,0),bk.g.fill(BKCOL[1]),bk.g[9]=null,bk.g[27]=null,bk.tray[1].c=[[0,0]],bk.tray[2].c=[[0,0],[1,0]],1'); ev('bk.g[1]=bk.g[10]=bk.g[19]=bk.g[36]=bk.g[45]=bk.g[54]=bk.g[56]=null,bk.g[63-4*8]=null,1'); ev('bkPlace(1,1,1),bk.over||bkEnd(),1'); }, 'bk.score', 'bk.all'));
  return {ok: !bad.length, 점수봇: rich.map(r => r.join('/')).join(' '), 안됨: bad.join(', ') || '없음', 놓은횟수: n, 점수: ev('bk.score')};
}
