/* 솔캣 트리 불 켜기 봇: 기획서(tools/specs/tree.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#xtCv');
  const tap = q => { const [px, py] = g(`xtPos(Math.floor(${q}/xt.C),${q}%xt.C)`); T.tap('#xtCv', px / 800, py / 920); T.frame(); };
  const set = (lv, best) => { g(`S.tree.lv=${lv},S.tree.best=${best},xtNew(),xtPaint(),0`); T.step(3.2); };
  const flips = () => g('xtSolve(xt.C,xt.M,xt.fz,xt.bulbs).flips');
  T.step(.2);

  /* 표의 줄마다 100판. 답은 푸는 코드와 따로, 뒤집어 놓고 빛길을 다시 따라가서 확인 */
  res.판 = g(`(()=>{const o={};for(const [lv,C,k,dec,nb,nf,mf] of XTLV){let bad=0,ms=0,par=0;for(let i=0;i<100;i++){const t=new Date().getTime(),p=xtGen(lv);ms=Math.max(ms,new Date().getTime()-t);par+=p.par;
    const s=xtSolve(p.C,p.M,p.fz,p.bulbs),M=new Map(p.M);s.flips.forEach(q=>M.set(q,1-M.get(q)));const hit=new Set(xtTrace(p.C,M).cells.map(c=>c.q)),now=new Set(xtTrace(p.C,p.M).cells.map(c=>c.q));
    if(p.C!==C||p.M.size!==k+dec||p.bulbs.length!==nb||p.fz.size!==nf||s.min<mf||s.sols>3||s.flips.some(q=>p.fz.has(q))||p.bulbs.some(q=>p.M.has(q)||!hit.has(q))||p.bulbs.every(q=>now.has(q)))bad++;}
    o[lv]={틀림:bad,최대ms:ms,평균최소:par/100};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림 && v.최대ms < 300);

  /* 1단계: 답대로 누르면 빛이 끝까지 간 뒤에 깨지고 저장 */
  set(1, 0); await T.shot('처음'); const par = g('xt.par'), F = flips(); res.최소맞음 = F.length === par && par >= 3;
  F.forEach((q, i) => { tap(q); if (i < F.length - 1) T.step(2); });
  res.연출뒤에깸 = !g('xt.won'); T.step(1.5); cv.scrollIntoView({block:'start'}); await T.shot('불켜짐'); T.step(3); res.깸 = g('xt.won') && g('xt.stars') === 3 && g('xt.lit') === g('xt.bulbs.length'); cv.scrollIntoView({block:'start'}); await T.shot('깸');
  const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).tree; res.저장 = sv.best === 1 && sv.lv === 2 && sv.stars[1] === 3;
  tap(3); res.다음단계 = !g('xt.won') && g('S.tree.lv') === 2 && g('xt.bulbs.length') === 5;

  /* 이전·다음 단계 버튼 */
  T.tap('#xtPrev'); const p1 = g('S.tree.lv') === 1 && document.querySelector('#xtPrev').disabled; T.tap('#xtNext'); res.이전다음 = p1 && g('S.tree.lv') === 2 && document.querySelector('#xtNext').disabled;

  /* 언 거울: 안 돌고 횟수도 그대로 */
  set(12, 11); await T.shot('12단계'); const ice = g('[...xt.fz][0]'), m0 = g(`xt.M.get(${ice})`); tap(ice); res.언거울 = g(`xt.M.get(${ice})`) === m0 && g('xt.n') === 0 && g('xt.note') === 'ice';
  /* 힌트: 가리킨 거울을 뒤집으면 남은 최소가 1 줄고, 한 판에 한 번 */
  const a = flips().length; T.tap('#xtHint'); T.frame(); await T.shot('힌트'); const hq = g('xt.hq'); tap(hq); T.step(3); res.힌트 = hq >= 0 && flips().length === a - 1 && document.querySelector('#xtHint').disabled;
  /* 두 번 누르면 원래대로, 처음부터 */
  const free = g('[...xt.M.keys()].find(q=>!xt.fz.has(q))'), b0 = g(`xt.M.get(${free})`); tap(free); tap(free); const same = g(`xt.M.get(${free})`) === b0;
  T.tap('#xtRetry'); res.처음부터 = same && g('xt.n') === 0 && g('[...xt.M].every(([q,m])=>xt.init.get(q)===m)') && g('xt.hint') === 0;

  /* 많이 뒤집으면 별 1개 */
  set(1, 1); const q0 = flips()[0]; for (let i = 0; i < 12; i++) { tap(q0); T.step(.1); } for (const q of flips()) { tap(q); T.step(2); } T.step(3); res.별하나 = g('xt.won') && g('xt.stars') === 1;

  /* 키보드로 한 판 */
  set(1, 1); let n = 0; T.key('ArrowDown');
  for (const q of flips()) { while (g('xt.cur') !== q && n++ < 200) { const c = g('xt.cur'), C = 7, r = Math.floor(c / C), R = Math.floor(q / C); T.key(r < R ? 'ArrowDown' : r > R ? 'ArrowUp' : c % C < q % C ? 'ArrowRight' : 'ArrowLeft'); } if (n < 30) await T.shot('키보드'); T.key(' '); T.step(2); }
  T.step(3); res.키보드 = g('xt.won');

  /* 휴대폰 한 화면 */
  set(12, 12); cv.scrollIntoView({block:'start'}); await T.shot('큰트리'); const r = cv.getBoundingClientRect(), h = document.querySelector('#xtHint').getBoundingClientRect(); res.칸px = +(r.width * 86 / 800).toFixed(1);
  res.한화면 = h.bottom - r.top <= innerHeight && h.height >= 48 && res.칸px >= 36;
  res.ok = genOk && ['최소맞음', '연출뒤에깸', '깸', '저장', '다음단계', '이전다음', '언거울', '힌트', '처음부터', '별하나', '키보드', '한화면'].every(k => res[k]);
  return res;
}
