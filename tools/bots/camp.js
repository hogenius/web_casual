/* 솔캣 캠핑장 봇: 기획서(tools/specs/camp.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#cmCv');
  const ev = (k, c, id = 1) => { const r = cv.getBoundingClientRect(), n = g('cm.n'), s = 720 / n, x = 40 + (c % n + .5) * s, y = 140 + (Math.floor(c / n) + .5) * s;
    cv.dispatchEvent(new PointerEvent(k, {bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.left + x / 800 * r.width, clientY: r.top + y / 880 * r.height})); };
  const tap = c => { ev('pointerdown', c); ev('pointerup', c); T.frame(); };
  const solve = () => g('cm.sol.map((x,y)=>y*cm.n+x)').forEach(c => { if (g(`cm.st[${c}]`) !== 1) { while (g(`cm.st[${c}]`) !== 1) tap(c); } });
  T.step(.2);

  /* 판 300개씩: 구역 수, 답 하나, 쉬운 생각만으로 풀림, 쉬운 구역 수, 만드는 시간 */
  res.판 = g(`(()=>{const o={};for(const [n,e] of [[5,2],[6,2],[7,1],[8,0]]){let bad=0,max=0;for(let i=0;i<300;i++){const t=performance.now(),p=cmGen(n,e);max=Math.max(max,performance.now()-t);
    const sz=[...Array(n).keys()].map(r=>p.reg.filter(v=>v===r).length);if(sz.some(v=>!v)||sz.reduce((a,b)=>a+b)!==n*n||sz.filter(v=>v<=3).length<e||cmCount(n,p.reg)!==1||!cmLogic(n,p.reg))bad++;
    const q=p.sol;if(new Set(q).size!==n||q.some((x,y)=>y&&Math.abs(x-q[y-1])<2)||new Set(q.map((x,y)=>p.reg[y*n+x])).size!==n)bad++;}o[n+'x'+n]={틀림:bad,최대ms:Math.round(max)};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림 && v.최대ms < 200);

  /* 처음 상태 */
  g('S.camp.lv=1,S.camp.best=0,S.camp.help=true,0'); location.hash = '#camp'; T.step(.3); g('cmNew(),0'); T.frame(); await T.shot('처음');
  res.첫판5 = g('cm.n') === 5;
  /* 누르기 순서, 끌어서 ✕, 끌어서 지우기 */
  tap(0); const a = g('cm.st[0]'); tap(0); const b = g('cm.st[0]'); tap(0); res.누르기순서 = a === 1 && b === 2 && g('cm.st[0]') === 0;
  ev('pointerdown', 5); ev('pointermove', 6); ev('pointermove', 7); ev('pointermove', 8); ev('pointerup', 8); T.frame(); res.끌어서X = [5, 6, 7, 8].every(c => g(`cm.st[${c}]`) === 2);
  ev('pointerdown', 5); ev('pointermove', 6); ev('pointerup', 6); T.frame(); res.끌어서지움 = g('cm.st[5]') === 0 && g('cm.st[6]') === 0 && g('cm.st[7]') === 2;
  g('cm.st.fill(0),cmCheck(),0');
  /* 빨강: 같은 줄, 같은 열, 같은 구역, 붙음. 규칙에 맞는 텐트는 빨갛지 않음 */
  const red = (p, q) => { g('cm.st.fill(0),0'); g(`cm.st[${p}]=1,cm.st[${q}]=1,cmCheck(),0`); const r = g('cm.bad.length'); g('cm.st.fill(0),cmCheck(),0'); return r; };
  const n = 5, rg = g('cm.reg'), far = (p, q) => Math.abs(Math.floor(p / n) - Math.floor(q / n)) > 1 || Math.abs(p % n - q % n) > 1;
  let same = -1; for (let p = 0; p < 25 && same < 0; p++) for (let q = p + 1; q < 25; q++) if (rg[p] === rg[q] && far(p, q) && Math.floor(p / n) !== Math.floor(q / n) && p % n !== q % n) { same = [p, q]; break; }
  let ok2 = -1; for (let q = 1; q < 25 && ok2 < 0; q++) if (rg[q] !== rg[0] && far(0, q) && Math.floor(q / n) && q % n) ok2 = q;
  res.빨강 = {줄: red(0, 4), 열: red(0, 20), 붙음: red(0, 6), 구역: same === -1 ? 'x' : red(...same), 괜찮음: ok2 < 0 ? 'x' : red(0, ok2)};
  const redOk = res.빨강.줄 === 2 && res.빨강.열 === 2 && res.빨강.붙음 === 2 && res.빨강.괜찮음 === 0 && (res.빨강.구역 === 2 || res.빨강.구역 === 'x');
  g('cm.st[0]=1,cm.st[6]=1,cmCheck(),0'); T.step(.2); await T.shot('빨강'); g('cm.st.fill(0),cmCheck(),0');
  /* 도와주기 */
  tap(12); const hOn = g('cmBlocked().filter(Boolean).length'); T.tap('#cmHelp'); T.frame(); const hOff = g('cmBlocked().filter(Boolean).length'); T.tap('#cmHelp'); T.frame(); await T.shot('도와주기');
  res.도와주기 = hOn > 8 && hOff === 0 && g('S.camp.help') === true; tap(12); tap(12);
  /* 힌트: 한 번, 답 자리, 틀린 텐트는 치움 */
  const wrongC = g('(()=>{for(let k=0;k<25;k++)if(cm.sol[Math.floor(k/5)]!==k%5)return k;})()'); tap(wrongC); T.tap('#cmHint'); T.frame();
  const hk = g('cm.st.map((s,k)=>s===1?k:-1).filter(k=>k>=0)'); res.힌트 = hk.length === 1 && g(`cm.sol[Math.floor(${hk[0]}/5)]===${hk[0]}%5`) && g('cm.hint') === 0 && document.querySelector('#cmHint').disabled; T.step(.3); await T.shot('힌트');
  /* 답대로 놓으면 깨짐, 저장 */
  solve(); res.깸 = g('cm.won'); T.step(1.6); await T.shot('깸'); const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).camp; res.저장 = sv.best === 1 && sv.lv === 2;
  tap(12); res.다음단계 = !g('cm.won') && g('S.camp.lv') === 2 && g('cm.st.every(s=>!s)');
  /* 키보드로 한 판 */
  g('S.camp.lv=1,cmNew(),0'); T.frame(); let key = 0; const goal = g('cm.sol.map((x,y)=>y*5+x)');
  for (const c of goal) { while (g('cm.cur') !== c && key < 200) { const cur = Math.max(0, g('cm.cur')); key++; if (g('cm.cur') < 0) { T.key('ArrowRight'); continue; } T.key(Math.floor(cur / 5) < Math.floor(c / 5) ? 'ArrowDown' : Math.floor(cur / 5) > Math.floor(c / 5) ? 'ArrowUp' : cur % 5 < c % 5 ? 'ArrowRight' : 'ArrowLeft'); } if (c === goal[2]) { T.key('x'); T.key('x'); await T.shot('키보드'); } T.key(' '); T.frame(); }
  res.키보드 = g('cm.won');
  /* 큰 판들 그림과 한 화면 */
  for (const lv of [4, 8, 13]) { g(`S.camp.lv=${lv},cmNew(),0`); T.frame(); g('cm.sol.slice(0,3).forEach((x,y)=>cm.st[y*cm.n+x]=1),cm.st[cm.n*cm.n-1]=2,cmCheck(),0'); T.step(.2); await T.shot(lv + '단계'); }
  res.판8 = g('cm.n') === 8; const r = cv.getBoundingClientRect(), hb = document.querySelector('#cmHint').getBoundingClientRect();
  res.칸px = Math.round(r.width * 720 / 800 / 8); res.한화면 = hb.bottom - r.top <= innerHeight && hb.height >= 48 && res.칸px >= 38;
  g('S.camp.lv=1,S.camp.best=1,save(),cmNew(),0');

  res.ok = genOk && redOk && ['첫판5', '누르기순서', '끌어서X', '끌어서지움', '도와주기', '힌트', '깸', '저장', '다음단계', '키보드', '판8', '한화면'].every(k => res[k]);
  return res;
}
