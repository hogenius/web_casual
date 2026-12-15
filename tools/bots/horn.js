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
  /* 긴 묶음을 통째로 놓쳐도 하트는 1개이고 펭귄은 조용하다 */
  const only = () => { start(); g('hn.made=100,hn.ice=[],hn.bars=[],hn.end=hn.song+2.5,hnSpawn(),0'); while (g('hn.ice.length') < 4) g('hn.ice=[],hn.bars=[],hn.end=hn.song+2.5,hnSpawn(),0'); g('hn.pk=hn.ice[0].pack,hn.ln=hn.pk.seq.length,0'); };
  only(); wait(() => g('hn.pk.left') === 0); res.묶음하트하나 = g('hn.hp') === 2 && g('hn.echo.length') === 0;
  /* 다 맞히면 펭귄이 같은 가락을 부르고, 다음 묶음의 첫 빙하가 닿기 전에 끝난다 */
  only(); wait(() => { if (inT() >= 0 && g('hn.pk.left') > 0) hit(inT()); return g('hn.pk.left') === 0; }); res.펭귄같은가락 = g('JSON.stringify(hn.echo.map(e=>e.nt))===JSON.stringify(hn.pk.seq)') && g('hn.hp') === 3;
  res.다음전에끝남 = g('hn.song+hn.echo[hn.echo.length-1].t<hn.bars[0].t+hn.bars[0].beat*hn.bars[0].tot-.05'); wait(() => g('hn.sing>.1')); await T.shot('펭귄');
  /* 묶음 크기와 간격: 1~5개, 한 박에 하나씩, 다음 묶음 전에 쉬는 박이 있다 */
  start(); const kinds = [0, 0, 0, 0], sizes = [], mel = []; let off = 0, gap = 999, end = null; g('hn.bars=[],0');
  for (let i = 0; i < 150; i++) { g('hn.n=Math.min(170,hn.made),hn.ice=[],hnSpawn(),0'); const [ts, b, v] = g('[hn.ice.map(b=>[b.t,b.nt]),hn.bars[hn.bars.length-1],hn.goal]'); sizes.push(ts.length); mel.push(ts.map(x => '도미솔파'[x[1]]).join('')); gap = Math.min(gap, b.beat * v);
    ts.forEach(([t, k], i) => { kinds[k]++; if (Math.abs(t - b.t - i * b.beat) > 1e-6) off++; }); if (end !== null && ts[0][0] - end < b.beat * 1.5) off++; end = ts[ts.length - 1][0]; }
  const sum = kinds[0] + kinds[1] + kinds[2], five = mel.filter(m => m.length === 5), fa = five.filter(m => m === '솔솔파미도').length; res.도미솔파 = kinds; res.가락 = mel.slice(0, 30).join(' '); res.솔솔파미도비율 = +(fa / five.length).toFixed(2);
  res.가락규칙 = mel.every(m => !m.includes('파') || m === '솔솔파미도') && five[0] === '솔솔파미도' && mel.find(m => m.length === 3) === '도미솔' && fa / five.length > .2 && fa / five.length < .45 && [1, 2, 3, 4, 5].every(k => mel.filter(m => m.length === k).every((m, i, a) => !i || m !== a[i - 1]));
  res.묶음크기 = sizes.slice(0, 24).join(''); res.최소간격px = Math.round(gap);
  res.박자맞음 = off === 0 && gap >= 141 && Math.min(...kinds.slice(0, 3)) > sum * .2 && [1, 2, 3, 4, 5].every(k => sizes.includes(k)) && Math.max(...sizes) === 5;

  /* 솔솔파미도를 눌러 본다: 오른쪽 3번, 왼쪽 2번 */
  start(); g('hn.made=100,hn.ice=[],hn.bars=[],hn.end=hn.song+2.5,0'); while (!g('hn.ice.some(b=>b.nt===3)')) g('hn.ice=[],hn.bars=[],hn.mel=[],hn.end=hn.song+2.5,hnSpawn(),0');
  g('hn.pk=hn.ice[0].pack,0'); const keys = []; let shot = false; const faIn = () => g('hn.ice.some(b=>b.nt===3&&Math.abs(b.x-HNT)<=20)'); const step = () => wait(() => { const k = inT(); if (k >= 0 && g('hn.pk.left') > 0) { keys.push(k); hit(k); } if (!shot && keys.length === 3 && faIn()) return shot = true; return g('hn.pk.left') === 0; }); step(); if (shot) { await T.shot('파'); step(); }
  res.솔솔파미도누르기 = keys.join('') === '11100' && g('hn.hp') === 3 && g('hn.echo.map(e=>e.nt).join("")') === '22310';

  /* 펭귄: 실수하면 한 마리만 말풍선을 띄우고 떠난다. 끝날 때는 모두 남는다 */
  only(); g('hn.pg=5,hn.fw=5,0'); wait(() => g('hn.hp') === 2); const left = g('hn.pg') === 4 && g('hn.bye.length') === 1; T.step(.6); await T.shot('펭귄떠남1'); T.step(.6); await T.shot('펭귄떠남2'); T.step(.6);
  res.펭귄떠남 = left && g('hn.bye.length') === 0 && g('hn.pg') <= 4;
  only(); g('hn.pg=5,hn.fw=5,hn.hp=1,0'); wait(() => g('hn.over')); T.step(1.2); res.끝에모두남음 = g('hn.over') && g('hn.pg') === 5 && g('hn.bye.length') === 0; await T.shot('펭귄끝');
  only(); g('hn.pg=4,hn.hp=1,hn.bye=[{i:4,k:.3}],0'); g('hnEnd(),0'); res.떠나려다남음 = g('hn.pg') === 5; T.step(1);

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
  res.ok = res.시작됨 && res.빈과녁_하트그대로 && res.맞으면점수 && res.반대면하트 && res.한화면 && res.놓치면끝 && res.다시시작 && res.묶음하트하나 && res.펭귄같은가락 && res.다음전에끝남 && res.박자맞음 && res.가락규칙 && res.솔솔파미도누르기 && res.펭귄떠남 && res.끝에모두남음 && res.떠나려다남음 && good.back === 0 && good.n >= 150 && good.two === 0 && Math.max(...one) < 30 && saved >= good.n;
  return res;
}
