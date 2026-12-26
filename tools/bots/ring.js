/* 솔캣 고리 풀기 봇: 기획서(tools/specs/ring.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#rgCv');
  const tapXY = (x, y) => { T.tap('#rgCv', x / 800, y / 1074); T.frame(); };
  const tap = i => { const [x, y] = g(`rg.B.pos[${i}]`); tapXY(x, y); };
  const set = (lv, best) => { g(`S.ring.lv=${lv},S.ring.best=${best},rgNew(),rgPaint(),0`); T.step(.1); };
  const top = () => cv.scrollIntoView({ block: 'start' });
  /* 답대로 진짜로 누른다. 눌린 고리가 그 고리가 맞는지 틈으로 확인 */
  const solve = (a, b) => { let miss = 0; for (const i of g('rg.B.path').slice(a, b)) { const o = g(`rg.s.g[${i}]`), c = g('rg.s.c'); tap(i); if (g('rg.s.c') !== c + 1 || g(`rg.s.g[${i}]`) !== (o + 1) % 4) miss++; T.step(.2); } return miss; };
  T.step(.2);

  /* 표의 줄마다 100판. 답을 게임 코드와 따로 짠 규칙(칸 좌표로 계산)으로 다시 해 본다 */
  res.판 = g(`(()=>{const o={};for(const [lv,n,W,H,nc,np,ni] of RGLV){let bad=0,ms=0,par=0;for(let z=0;z<100;z++){const t=new Date().getTime(),B=rgGen(lv);ms=Math.max(ms,new Date().getTime()-t);par+=B.par;
    const R=B.cells.map(([r,c],i)=>({r,c,g:B.g0[i],on:true})),near=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1,face=(a,b)=>a.g===0?b.r<a.r:a.g===1?b.c>a.c:a.g===2?b.r>a.r:a.g===3?b.c<a.c:false;
    const held=a=>R.some(b=>b!==a&&b.on&&near(a,b)&&!face(a,b)&&!face(b,a)),drop=()=>{for(let k=true;k;){k=false;for(const a of R)if(a.on&&!held(a)){a.on=false;k=true;}}};
    let ok=R.every(held)&&R.length===n&&new Set(B.cells.map(String)).size===n&&B.path.length===B.par;
    for(const i of B.path){const a=R[i];if(!a.on||a.g<0||(B.ice[i]&&!R.some(b=>!b.on&&near(a,b))))ok=false;a.g=(a.g+1)%4;const p=B.pair[i];if(p>=0&&R[p].on)R[p].g=(R[p].g+1)%4;drop();}
    if(!ok||R.some(a=>a.on)||B.g0.filter(a=>a<0).length!==nc||B.pair.filter(a=>a>=0).length!==np*2||B.ice.filter(Boolean).length!==ni||B.pos.some(([x,y])=>x-B.P*.69<0||x+B.P*.69>800||y-B.P*.69<150||y+B.P*.69>1074))bad++;}
    o[lv]={틀림:bad,최대ms:ms,기준평균:par/100};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림 && v.최대ms < 400);

  /* 1단계: 답대로. 고리가 다 날아간 뒤에만 성공, 저장 */
  set(1, 0); top(); await T.shot('처음'); const par = g('rg.B.par'), half = par >> 1; res.잘못눌림 = solve(0, half); T.step(.2); top(); await T.shot('푸는중'); res.잘못눌림 += solve(half, 99);
  res.연출뒤에깸 = g('rg.s.on') === 0 && !g('rg.won'); T.step(1.5); res.깸 = g('rg.won') && g('rg.stars') === 3 && g('rg.tail.length') === 10; T.step(2.5); top(); await T.shot('깸');
  const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).ring; res.저장 = sv.best === 1 && sv.lv === 2 && sv.stars[1] === 3;
  tapXY(400, 600); res.다음단계 = !g('rg.won') && g('S.ring.lv') === 2 && g('rg.B.n') === 12;
  T.tap('#rgPrev'); const p1 = g('S.ring.lv') === 1 && document.querySelector('#rgPrev').disabled; T.tap('#rgNext'); res.이전다음 = p1 && g('S.ring.lv') === 2 && document.querySelector('#rgNext').disabled;

  /* 동그란 고리·언 고리는 안 돌고 횟수도 그대로. 이웃이 빠지면 녹음. 짝은 같이 돎 */
  set(12, 12); top(); await T.shot('12단계'); const ro = g('rg.B.g0.indexOf(-1)'), ic = g('rg.B.ice.indexOf(1)');
  tap(ro); const r1 = g('rg.s.c') === 0 && g('rg.note') === 'round'; tap(ic); res.안돎 = r1 && g('rg.s.c') === 0 && g('rg.note') === 'ice'; T.step(.5);
  const pr = g('rg.B.ps[0]'), g0 = g('rg.s.g'); tap(pr[0]); const g1 = g('rg.s.g'), on1 = g('rg.s.on'); res.짝 = pr.every(i => g1[i] === (g0[i] + 1) % 4) && g1.every((v, i) => pr.includes(i) || v === g0[i]); T.tap('#rgUndo'); T.step(.5); res.짝 = res.짝 && g('rg.s.g').join() === g0.join() && g('rg.s.c') === 0;
  let thaw = false; for (const i of g('rg.B.path')) { tap(i); T.step(.8); if (!thaw && !g(`rgCold(rg.B,rg.s.on,${ic})`)) thaw = g(`rg.B.nb[${ic}].some(j=>j>=0&&!(rg.s.on>>j&1))`); if (i === g('rg.B.path')[12]) { top(); await T.shot('12단계중간'); } } T.step(2); res.녹음 = thaw && g('rg.won');

  /* 횟수를 다 쓰면 잠듦 → 되돌리기로 이어 하기 → 다시 잠듦 → 같은 판 다시 */
  set(4, 4); const key = g('JSON.stringify([rg.B.cells,rg.B.g0])'), waste = () => { let n = 0; while (!g('rg.dead') && n++ < 80) { const i = g('[...Array(rg.B.n).keys()].find(i=>rgCan(rg.B,rg.s.on,i)&&rgTurn(rg.B,rg.s,i).on===rg.s.on)??[...Array(rg.B.n).keys()].find(i=>rgCan(rg.B,rg.s.on,i))'); tap(i); T.step(.2); if (g('rgLeft()') === 2) { T.step(.3); top(); g('0'); } } };
  waste(); const lim = g('rg.s.c') === g('rg.B.par') + 6; T.step(1.5); top(); await T.shot('잠듦'); const d1 = g('rg.lost'); T.tap('#rgUndo'); T.step(.3); await T.shot('되돌림'); const c1 = g('rgLeft()'); T.tap('#rgUndo'); T.tap('#rgUndo'); T.tap('#rgUndo');
  res.되돌리기 = d1 && c1 === 1 && !g('rg.dead') && g('rgLeft()') === 3 && g('rg.undo') === 0 && document.querySelector('#rgUndo').disabled; waste(); T.step(2); const d2 = g('rg.lost'); tapXY(400, 600);
  res.잠들면다시 = lim && d2 && !g('rg.dead') && g('rg.s.c') === 0 && g('rg.undo') === 3 && g('JSON.stringify([rg.B.cells,rg.B.g0])') === key;
  tap(g('rg.B.path')[0]); T.tap('#rgRetry'); res.처음부터 = g('rg.s.c') === 0 && g('JSON.stringify([rg.B.cells,rg.B.g0])') === key; T.tap('#rgFresh'); res.새판 = g('JSON.stringify([rg.B.cells,rg.B.g0])') !== key && g('S.ring.lv') === 4;

  /* 날아가는 중에 되돌려도 화면과 규칙이 맞나, 쉬지 않고 눌러도 끝나나 */
  let bad = 0; for (let z = 0; z < 12; z++) { set(8, 8); for (const i of g('rg.B.path')) { const b = g('rg.s.on'); tap(i); if (g('rg.s.on') !== b && g('rg.undo')) { T.step(.1 + (z % 6) * .12); T.tap('#rgUndo'); T.step(1.6); if (g('rg.vs') !== g('rg.s.on') || g('rg.tail.length') !== g('rg.B.n-rgCount(rg.s.on)') || g('new Set(rg.tail).size') !== g('rg.tail.length')) bad++; tap(i); } } let w = 0; while (!g('rg.won') && w++ < 10) T.step(.5); if (!g('rg.won') || g('rg.tail.length') !== 18) bad++; }
  res.날다가되돌리기 = bad === 0;

  /* 중간에 아무렇게나 돌려도 막히지 않나 (횟수 제한 없이 답이 있나) */
  res.막힘 = g(`(()=>{let bad=0;for(const [lv] of RGLV)for(let z=0;z<25;z++){const B=rgGen(lv);let s={g:B.g0.slice(),on:2**B.n-1,c:0,p:null};for(let k=0;k<15&&s.on;k++){const a=[...Array(B.n).keys()].filter(i=>rgCan(B,s.on,i));if(!a.length){bad++;break;}s=rgTurn(B,s,a[rgRnd(a.length)]);}if(s.on&&!rgSolve(B,s))bad++;}return bad;})()`);

  /* 보이는 대로 눌리나. 푸는 내내 .1초마다 화면에 보이는 고리마다: 가운데와 그 둘레(.28칸)는 그 고리, 색 테두리는 그 고리(두 테두리가 겹친 자리는 둘 중 하나).
     고리가 빠진 빈칸 가운데는 아무것도 안 눌림 */
  const hit = { 가운데: 0, 가운데틀림: 0, 테두리: 0, 테두리틀림: 0, 빈칸틀림: 0 };
  for (const [lv] of g('RGLV')) for (let z = 0; z < 3; z++) { set(lv, 12); for (const m of g('rg.B.path')) { g(`rgTap(${m}),0`); for (let q = 0; q < 4; q++) { T.step(.1);
    const r = g(`(()=>{const o=[0,0,0,0,0],P=rg.B.P,on=(i,x,y)=>{const [X,Y]=rg.B.pos[i];return rg.vs>>i&1&&Math.abs(Math.hypot(x-X,y-Y)-P*.6)<P*.11&&rgHas(i,Math.atan2(y-Y,x-X));};
      for(let i=0;i<rg.B.n;i++){const [X,Y]=rg.B.pos[i];if(!(rg.vs>>i&1)){if(rgAt(X,Y)>=0)o[4]++;continue;}
        for(let k=0;k<9;k++){const a=k*Math.PI/4+.2,d=k<8?P*.28:0;o[0]++;if(rgAt(X+Math.cos(a)*d,Y+Math.sin(a)*d)!==i)o[1]++;}
        for(let k=0;k<24;k++){const a=k*Math.PI/12,x=X+Math.cos(a)*P*.6,y=Y+Math.sin(a)*P*.6;if(!rgHas(i,a))continue;const h=rgAt(x,y);o[2]++;if(h!==i&&!(h>=0&&on(h,x,y)))o[3]++;}}return o;})()`);
    Object.keys(hit).forEach((k, j) => hit[k] += r[j]); } } }
  res.누르기 = hit; res.보이는대로 = hit.가운데 > 1000 && hit.테두리 > 1000 && !hit.가운데틀림 && !hit.테두리틀림 && !hit.빈칸틀림;
  /* 풀렸지만 아직 보이는 고리를 누르면 옆 고리는 안 돌고 바로 빠짐 */
  let early = 0, wrong = 0; for (let z = 0; z < 10; z++) { set(4, 12); for (const m of g('rg.B.path')) { tap(m); const f = g('(rg.fly.filter(f=>f.t<0&&rg.vs>>f.i&1).pop()||{i:-1}).i'); if (f >= 0) { const c = g('rg.s.c'); tap(f); T.frame(); early++; if (g('rg.s.c') !== c || g(`rg.vs>>${f}&1`)) wrong++; } T.step(.9); } }
  res.빠지는고리 = [early, wrong]; res.바로빠짐 = early > 20 && wrong === 0;
  set(12, 12); tap(g('rg.B.g0.indexOf(-1)')); T.step(.2); top(); await T.shot('못도는고리'); tap(g('rg.B.ice.indexOf(1)')); T.step(.2); await T.shot('언고리'); T.step(2); res.까닭사라짐 = g('rg.nt') === 0;

  /* 키보드 */
  set(1, 12); let turned = 0; for (let n = 0; n < 24; n++) { T.key(['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][n % 4]); if (n % 3 === 2) { if (n === 5) { top(); await T.shot('키보드'); } const c = g('rg.s.c'); T.key(' '); T.step(.3); if (g('rg.s.c') === c + 1) turned++; } } res.키보드 = turned >= 6;

  for (const lv of [2, 5, 9]) { set(lv, 12); top(); await T.shot('단계' + lv); }
  const r = cv.getBoundingClientRect(), h = document.querySelector('#rgUndo').getBoundingClientRect(); res.칸px = +(r.width * g('Math.min(...[...Array(20)].map(()=>rgGen(12).P))') / 800).toFixed(1); res.한화면 = h.bottom - r.top <= innerHeight && h.height >= 48 && res.칸px >= 60; res.높이 = [r.height, h.bottom - r.top, innerHeight];
  const cs = getComputedStyle(cv); res.번쩍없음 = /rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTapHighlightColor) && cs.userSelect === 'none' && getComputedStyle(cv.parentNode).userSelect === 'none';
  res.ok = genOk && res.잘못눌림 === 0 && res.막힘 === 0 && ['연출뒤에깸', '깸', '저장', '다음단계', '이전다음', '안돎', '짝', '녹음', '되돌리기', '잠들면다시', '처음부터', '새판', '날다가되돌리기', '키보드', '한화면', '번쩍없음', '보이는대로', '바로빠짐', '까닭사라짐'].every(k => res[k]);
  return res;
}
