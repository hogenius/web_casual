/* 솔캣 드럼 놀이 봇: 기획서(tools/specs/drum.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {};
  const hit = l => T.tap('#dmB' + l, .5, .5);
  T.step(.2);

  /* 곡 데이터: 마디 길이 8·16, 같은 북 간격 ≥0.2초, 동시 ≤2, 북 4개 모두, 길이 */
  res.곡 = g(`DMSONG.map(s=>{const m=dmMake(s),last={},at={};let gap=9,two=0,bad=0;for(const n of m.notes){if(last[n.l]!==undefined)gap=Math.min(gap,n.t-last[n.l]);last[n.l]=n.t;at[n.t]=(at[n.t]||0)+1;}
    for(const k in at)if(at[k]>2)two++;for(const b of s.bars)if(b.length!==8&&b.length!==16)bad++;
    return {곡:s.id,음표:m.notes.length,초:+m.end.toFixed(1),최소간격:+gap.toFixed(3),셋이상:two,마디틀림:bad,북:new Set(m.notes.map(n=>n.l)).size,동시:Object.values(at).filter(v=>v===2).length};})`);
  const songOk = res.곡.every(s => s.최소간격 >= .2 - 1e-9 && !s.셋이상 && !s.마디틀림 && s.북 === 4 && s.동시 > 0 && s.초 > 30);

  /* 처음: 보정값이 없으면 노래를 골라도 박자 맞추기부터 */
  g('delete S.drum.ofs,dm.mode="menu",0'); T.frame(); await T.shot('노래고르기');
  hit(0); T.frame(); res.처음은박자맞추기 = g('dm.mode') === 'cal' && g('dm.next') === 0;
  /* 딸깍마다 0.1초 늦게 누른다 → 보정 ≈ 0.1, 끝나면 고른 곡이 시작 */
  let shot = false;
  for (let k = 0; k < 8; k++) { while (g('dm.t') < k * .6 + .1) T.frame(); if (g('dm.mode') !== 'cal') break; hit(k % 4); if (k === 4 && !shot) { await T.shot('박자맞추기'); shot = true; } }
  for (let i = 0; i < 120 && g('dm.mode') === 'cal'; i++) T.frame();
  res.보정 = g('S.drum.ofs'); res.보정맞음 = Math.abs(res.보정 - .1) < .025 && g('dm.mode') === 'play' && g('dm.song') === 0;

  /* 판정 경계(보정 0.1초): 음표 시각 + 보정 + d 에 누른다 */
  const judge = d => { g('dmStart(0),0'); const [t, l] = g('[dm.notes[0].t,dm.notes[0].l]'); g(`dm.t=${t}+dm.ofs+${d},0`); const b = g('dm.got'); g(`dmHit(${l}),0`); return g('dm.got') - b; };
  res.판정 = [judge(.07), judge(-.07), judge(.14), judge(-.14), judge(.18), judge(-.18)];
  res.판정맞음 = JSON.stringify(res.판정) === '[2,2,1,1,0,0]';
  /* 음표 없는 데를 눌러도 벌 없음 */
  g('dmStart(0),0'); g('dm.t=-1,0'); hit(2); res.빈곳벌없음 = g('dm.got') === 0 && g('dm.miss') === 0 && g('dm.mode') === 'play';

  /* 완벽 봇: 음표가 선에 닿는 프레임에 그 북을 누른다(보이는 위치 기준). 곡마다 100%, 별 3개 */
  const perfect = async (i, shots) => {
    g(`dmStart(${i}),0`); let f = 0, sh = shots;
    while (g('dm.mode') === 'play' && f < 6000) {
      const L = g('dm.notes.filter(n=>!n.s&&dmY(n)>=DMLINE).map(n=>n.l)'); for (const l of new Set(L)) hit(l);
      T.frame(); f++;
      if (sh && g('dm.t') > 6 && g('dm.notes.some(n=>n.mate&&!n.s&&dmY(n)>200&&dmY(n)<DMLINE-60)')) { await T.shot('연주중'); sh = false; }
    }
    return {p: g('dm.res&&dm.res.p'), st: g('dm.res&&dm.res.st'), mode: g('dm.mode'), great: g('dm.great'), good: g('dm.good'), miss: g('dm.miss')}; };
  res.완벽봇 = [];
  for (let i = 0; i < 3; i++) res.완벽봇.push(await perfect(i, i === 2));
  await T.shot('끝');
  res.완벽맞음 = res.완벽봇.every(r => r.p === 100 && r.st === 3 && r.mode === 'end' && r.miss === 0);
  res.저장 = g('JSON.stringify(JSON.parse(localStorage.getItem("ttanjit-lab")).drum.best)');
  const saved = JSON.parse(res.저장);

  /* 아무것도 안 치면: 0%, 곡이 끝까지 가서 끝 화면, 최고 기록은 그대로 */
  g('dmStart(1),0'); let f = 0; while (g('dm.mode') === 'play' && f < 6000) { T.frame(); f++; }
  res.안치면 = {p: g('dm.res.p'), mode: g('dm.mode'), 초: +(f / 60).toFixed(1)};
  res.안치면맞음 = res.안치면.p === 0 && res.안치면.mode === 'end' && g('S.drum.best.market') === saved.market && saved.market === 100;
  /* 끝 화면에서 바로 누르면 무시, 0.8초 뒤 누르면 노래 고르기 */
  hit(0); const stay = g('dm.mode') === 'end'; T.step(1); hit(0); T.frame(); res.끝에서고르기로 = stay && g('dm.mode') === 'menu';

  /* 사람처럼 ±0.06초 흔들리는 봇: 별 2개 이상은 나와야 한다 */
  g('dmStart(0),0'); const plan = new Map(); f = 0;
  while (g('dm.mode') === 'play' && f < 6000) {
    const L = g('dm.notes.map((n,i)=>[i,n.s,n.l,n.t+dm.ofs-dm.t])');
    for (const [i, s, l, d] of L) { if (s) continue; if (!plan.has(i)) plan.set(i, (Math.random() * 2 - 1) * .06); if (d <= -plan.get(i)) { g(`dmHit(${l}),0`); plan.set(i, 99); } }
    T.frame(); f++; }
  res.사람봇 = g('dm.res.p');

  /* 화면을 떠나면 멈춘다 */
  g('dmStart(2),0'); T.step(2); g('location.hash="#",route(),0'); T.step(.3); const off = g('dm.mode'); g('location.hash="#drum",route(),0'); T.step(.3); res.떠나면멈춤 = off === 'menu' && g('dm.mode') === 'menu';

  /* 휴대폰 한 화면: 판 위 ~ 북 아래가 화면 안, 북 높이 80px 이상 */
  const a = document.querySelector('#dmCv').getBoundingClientRect(), b = document.querySelector('#dmB0').getBoundingClientRect();
  res.한화면 = b.bottom - a.top <= innerHeight && b.height >= 80; res.북px = Math.round(b.height);

  res.ok = songOk && res.처음은박자맞추기 && res.보정맞음 && res.판정맞음 && res.빈곳벌없음 && res.완벽맞음 && res.안치면맞음 && res.끝에서고르기로 && res.사람봇 >= 85 && res.떠나면멈춤 && res.한화면;
  return res;
}
