/* 솔캣 블록 바구니 봇: 기획서(tools/specs/basket.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#vbCv');
  const ev = (k, x, y, id = 1) => { const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent(k, {bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.left + x / 800 * r.width, clientY: r.top + y / 980 * r.height})); };
  const tapAt = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); T.frame(); };
  const front = (ci, row = 0) => g(`(()=>{const r=vbColR(${ci},${row});return [r.x+r.w/2,r.y+r.h/2];})()`);
  const trayN = () => g('vb.tray.filter(Boolean).length');
  T.step(.2);

  /* 판: 단계마다 모형 10개 × 30판. 블록 수, 색 수, 바구니 크기, 한 바구니씩 올리면 다 풀리는지 */
  res.판 = g(`(()=>{const o={};for(const lv of VBLV){let bad=0,mn=1e9,mx=0,maxB=0;for(let mi=0;mi<VBM.length;mi++)for(let r=0;r<30;r++){const p=vbGen(mi,lv),n=p.B.C.length;mn=Math.min(mn,n);mx=Math.max(mx,n);
    if(n>lv[1]*1.1||n<lv[1]*.6||new Set(p.B.C).size<3)bad++;const on=new Uint8Array(n).fill(1);for(const q of p.seq){if(q.n>lv[3])bad++;const t=[{c:q.c,need:q.n}];vbSettle(p.B,on,t);if(t[0])bad++;}
    if(on.some(v=>v))bad++;if(p.cols.flat().length!==p.seq.length)bad++;for(const c of p.cols)for(let i=1;i<c.length;i++)if(c[i].k<c[i-1].k)bad++;maxB=Math.max(maxB,p.seq.length);}
    o[lv[1]]={틀림:bad,블록:mn+'~'+mx,바구니최대:maxB};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림);
  /* 겉 블록 규칙: 여러 상태에서 vbTake가 고른 블록은 남아 있고 겉에 있고 그 색이다. 못 고르면 그런 블록이 없다 */
  res.겉블록 = g(`(()=>{let bad=0;for(let t=0;t<40;t++){const p=vbGen(t%VBM.length,VBLV[t%5]),B=p.B,n=B.C.length,on=new Uint8Array(n).fill(1);for(let i=0;i<n;i++)if(Math.random()<.3)on[i]=0;
    for(const c of new Set(B.C)){const i=vbTake(B,on,c),any=B.C.some((v,j)=>v===c&&on[j]&&vbOpen(B,on,j));if(i<0?any:!(on[i]&&B.C[i]===c&&vbOpen(B,on,i)))bad++;}
    const inner=[...B.C.keys()].filter(i=>B.nb[i].every(j=>j>=0));if(inner.length&&vbOpen(B,new Uint8Array(n).fill(1),inner[0]))bad++;}return bad;})()`) === 0;

  /* 처음 */
  g('S.basket.lv=1,S.basket.best=0,0'); location.hash = '#basket'; T.step(.3); g('vbNew(),0'); T.step(.5); cv.scrollIntoView({block: 'start'}); await T.shot('처음');
  res.첫판 = g('vb.g.B.mi') === 0 && g('vb.cap') === 5 && g('vb.extra') === 1;
  /* 뒤 바구니는 안 눌림, 맨 앞은 받침으로 */
  const q0 = g('vb.cols[0].length'); tapAt(...front(0, 1)); res.뒤는안눌림 = trayN() === 0 && g('vb.cols[0].length') === q0 && g('vb.fly.length') === 0;
  /* 정한 순서대로 맨 앞을 눌러 풀기: 바구니마다 바로 다 차야 함 */
  let solveOk = true;
  for (let k = 0; k < g('vb.g.seq.length'); k++) {
    const ci = g(`vb.cols.findIndex(q=>q[0]&&q[0].k===${k})`); if (ci < 0) { solveOk = false; break; }
    tapAt(...front(ci)); if (trayN() !== 0) { solveOk = false; break; }
    if (k === 2) { T.step(.15); await T.shot('모으는중'); }
    T.step(.05);
  }
  res.순서대로풀림 = solveOk && g('vb.won') && g('vb.left') === 0;
  T.step(3); res.다날아감 = g('vb.fly.length') === 0 && g('[...vb.vis].every(v=>!v)') && g('vb.done.length') === 0; await T.shot('깸');
  const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).basket; res.저장 = sv.best === 1 && sv.lv === 2;
  tapAt(400, 300); T.frame(); res.다음단계 = !g('vb.won') && g('S.basket.lv') === 2 && g('vb.g.B.mi') === 1;

  /* 막힘: 담을 수 없는 바구니 5개로 받침을 채움 */
  g('vbNew(),0'); T.frame();
  g('for(let s=0;s<5;s++)vb.tray[s]={c:99,n:5,need:5,got:0,q:0,t:1,slot:s,from:vbColR(0,0)};vbRun(),0'); T.step(.3);
  const before = g('vb.cols.map(q=>q.length).join()');
  res.막힘 = g('vb.stuck') && !g('vbPick(1)') && g('vb.cols.map(q=>q.length).join()') === before; await T.shot('막힘');
  T.tap('#vbMore'); T.frame(); res.한칸더 = g('vb.cap') === 6 && g('vb.extra') === 0 && !g('vb.stuck') && document.querySelector('#vbMore').disabled;
  res.여섯째칸 = g('vbPick(1)') && g('vb.cols[1].length') === g('vb.g.cols[1].length') - 1 && g('vb.tray.slice(0,5).every(b=>b&&b.c===99)'); T.step(.4); await T.shot('한칸더');
  T.tap('#vbRetry'); T.frame(); res.다시하기 = trayN() === 0 && g('vb.cap') === 5 && g('vb.extra') === 1 && g('[...vb.on].every(v=>v)') && !g('vb.stuck');

  /* 끌어서 돌리기: 바구니는 안 눌림 */
  const y0 = g('vb.yaw'); ev('pointerdown', 400, 300); ev('pointermove', 450, 310); ev('pointermove', 500, 320); ev('pointerup', 500, 320); T.frame();
  res.돌리기 = Math.abs(g('vb.yaw') - y0 - 100 * .0105) < .02 && !g('vb.spin') && trayN() === 0;
  /* 바구니 위에서 시작해 끌어도 안 올라감 */
  const [fx, fy] = front(2); ev('pointerdown', fx, fy); ev('pointermove', fx + 60, fy); ev('pointerup', fx + 60, fy); T.frame(); res.끌면안올라감 = trayN() === 0;
  /* 키보드 */
  const y1 = g('vb.yaw'); T.key('ArrowLeft'); const k1 = Math.abs(g('vb.yaw') - y1 + .26) < .01; T.key('1'); T.frame();
  res.키보드 = k1 && g('vb.cols[0].length') === g('vb.g.cols[0].length') - 1;

  /* 큰 모형: 몇 개 올리고 그림, 그리는 면 수 */
  res.면수 = {};
  for (const lv of [6, 10, 15, 20]) { g(`S.basket.lv=${lv},vbNew(),0`); T.frame(); for (const ci of [0, 1, 2]) tapAt(...front(ci)); T.step(.35); await T.shot(lv + '단계');
    res.면수[lv] = g('vb.faces'); }
  /* 가장 큰 판 그리기 시간(실제 시계 new Date): 모형 400개쯤을 한 바퀴 돌리며 60번 */
  res.그리기ms = g(`(()=>{let mx=0,i0=0;for(const mi of [0,3,5,9]){S.basket.lv=15+mi;vbNew();const t0=new Date().getTime();for(let i=0;i<60;i++){vb.yaw+=.1;vbDraw();}mx=Math.max(mx,(new Date().getTime()-t0)/60);}return +mx.toFixed(2);})()`);
  const r = cv.getBoundingClientRect(), mb = document.querySelector('#vbMore').getBoundingClientRect();
  res.한화면 = mb.bottom - r.top <= innerHeight && mb.height >= 48;
  res.바구니px = Math.round(r.width * 150 / 800);
  g('S.basket.lv=1,S.basket.best=1,save(),vbNew(),0');

  res.ok = genOk && ['겉블록', '첫판', '뒤는안눌림', '순서대로풀림', '다날아감', '저장', '다음단계', '막힘', '한칸더', '여섯째칸', '다시하기', '돌리기', '끌면안올라감', '키보드', '한화면'].every(k => res[k]) && res.그리기ms < 6;
  return res;
}
