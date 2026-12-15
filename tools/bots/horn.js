/* 솔캣 빙하 나팔 봇: 기획서(tools/specs/horn.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, hit = big => T.tap(big ? '#hnR' : '#hnL', .5, .5);
  const start = () => { g('hn.on=false,hn.over=false,0'); T.tap('#hnGo'); T.frame(); };
  const inT = () => g('(()=>{const b=hn.ice.find(b=>!b.s&&Math.abs(b.x-HNT)<=20);return b?b.big:-1})()');
  const wait = f => { let t = 0; while (!f() && t < 12) { T.frame(); t += 1 / 60; } return t < 12; };
  T.step(.2);

  /* 규칙 하나씩 */
  start(); res.시작됨 = g('hn.on');
  hit(0); res.빈과녁_하트그대로 = g('hn.hp') === 3 && g('hn.n') === 0;
  wait(() => inT() >= 0); hit(inT()); res.맞으면점수 = g('hn.n') === 1 && g('hn.hp') === 3; await T.shot('첫나팔');
  wait(() => inT() >= 0); hit(1 - inT()); res.반대면하트 = g('hn.n') === 1 && g('hn.hp') === 2;
  const a = document.querySelector('#hnCv').getBoundingClientRect(), b = document.querySelector('#hnL').getBoundingClientRect(); res.한화면 = b.bottom - a.top <= innerHeight && b.height >= 90;
  let t = 0; while (g('hn.on') && t < 30) { T.frame(); t += 1 / 60; } res.놓치면끝 = g('hn.over') && t < 12; T.step(1);
  T.tap('#hnL'); res.다시시작 = g('hn.on') && g('hn.hp') === 3;
  /* 연달아 놓쳐도 1.6초에 하트는 1개. 빠른 단계에서 첫 하트가 준 뒤를 본다 */
  start(); g('hn.n=100,0'); wait(() => g('hn.hp') < 3); let miss = 0; for (let i = 0; i < 90; i++) { T.frame(); } miss = g('hn.ice.filter(b=>b.s===2).length'); res.하트보호 = g('hn.hp') === 2 && miss >= 1;
  /* 세 종류가 고루 나오고, 쉬는 박·엇박 없이 한 박에 하나씩 이어지며, 갈수록 간격이 줄기만 한다 */
  start(); const kinds = [0, 0, 0]; let off = 0, gap = 999, lastT = null, lastB = 9; g('hn.bars=[],0'); const beats = [];
  for (let n = 0; n <= 170; n += 2) { g('hn.n=' + n + ',hn.ice=[],hnSpawn(),0'); const [ts, b0, v] = g('[hn.ice.map(b=>[b.t,b.nt]),hn.bars[hn.bars.length-1],hn.goal]');
    if (b0.beat > lastB + 1e-9) off++; ts.forEach(([t, k], i) => { kinds[k]++; if (lastT !== null && Math.abs(t - lastT - (i ? b0.beat : lastB)) > 1e-6) off++; lastT = t; gap = Math.min(gap, b0.beat * v); }); lastB = b0.beat; if (n % 34 === 0) beats.push(+b0.beat.toFixed(2)); }
  const sum = kinds[0] + kinds[1] + kinds[2]; res.도미솔 = kinds; res.간격 = beats; res.최소간격px = Math.round(gap); res.박자맞음 = off === 0 && gap >= 141 && Math.min(...kinds) > sum * .2;

  /* 사람처럼: 가운데 오는 때를 노리되 ±err초 흔들림 */
  const play = async (err, pick, max, shots) => { start(); let t = 0, two = 0, back = 0; const lastX = new Map(), plan = new Map(), want = {20: '묶음2', 45: '묶음3', 120: '가장빠름'}; let id = 0;
    while (g('hn.on') && t < 400 && g('hn.n') < max) {
      const L = g('hn.ice.filter(b=>!b.s).map(b=>[b.id=b.id||(hn.ids=(hn.ids||0)+1),b.x,b.big,hn.v])');
      if (g('hn.ice.filter(b=>Math.abs(b.x-HNT)<=HNR).length') > 1) two++;
      for (const [k, x, big, v] of L) { if (x > (lastX.get(k) ?? 1e9) + .01) back++; lastX.set(k, x); if (!plan.has(k)) plan.set(k, (Math.random() * 2 - 1) * err); if ((x - 330) / v <= plan.get(k)) { hit(pick(big)); plan.set(k, -99); } }
      T.frame(); t += 1 / 60; const n = g('hn.n'); if (shots && want[n] && g('hn.toot>.1')) { const s = want[n]; delete want[n]; await T.shot(s); } }
    return {n: g('hn.n'), hp: g('hn.hp'), t: Math.round(t), two, back, pg: g('hn.pg')}; };
  const good = await play(.09, b => b, 260, true); res.사람같은봇 = good;
  g('hn.hp=1,0'); T.step(6); await T.shot('끝'); T.step(1);
  const one = []; for (let i = 0; i < 5; i++) one.push((await play(.05, () => 0, 300)).n); res.한버튼만 = one;
  res.흔들림큰봇 = []; for (let i = 0; i < 3; i++) res.흔들림큰봇.push((await play(.15, b => b, 400)).n);
  const saved = JSON.parse(localStorage.getItem('ttanjit-lab')).horn.best; res.저장 = saved;
  res.ok = res.시작됨 && res.빈과녁_하트그대로 && res.맞으면점수 && res.반대면하트 && res.한화면 && res.놓치면끝 && res.다시시작 && res.하트보호 && res.박자맞음 && good.back === 0 && good.n >= 150 && good.two === 0 && Math.max(...one) < 30 && saved >= good.n;
  return res;
}
