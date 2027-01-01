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
  return {ok: !bad.length, 안됨: bad.join(', ') || '없음', 놓은횟수: n, 점수: ev('bk.score')};
}
