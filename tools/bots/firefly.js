/* 솔캣 반딧불 길 봇: 기획서(tools/specs/firefly.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#ffCv');
  const ev = (k, p, id = 1) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(k, {bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.left + p.x / 800 * r.width, clientY: r.top + p.y / 840 * r.height})); };
  const fl = i => g(`({x:ff.fl[${i}].x,y:ff.fl[${i}].y})`), next = () => fl(g('ff.path[ff.pos]')), wrong = () => fl(g('ff.fl.findIndex((f,i)=>!ff.path.includes(i))'));
  const until = (f, max = 12) => { let t = 0; while (!f() && t < max) { T.frame(); t += 1 / 60; } return t < max; };
  const playing = () => until(() => g('ff.mode') === 'play');
  const start = () => { g("ff.mode='idle',0"); T.tap('#ffGo'); T.frame(); };
  const tap = p => { ev('pointerdown', p); ev('pointerup', p); T.frame(); };
  /* 등불(또는 마지막 꽃)에서 곧게 긋기. 손이 떨려 옆으로 jit만큼 벗어난다 */
  const drag = (jit, stop = 99) => { let a = g('ff.pos?{x:ff.fl[ff.path[ff.pos-1]].x,y:ff.fl[ff.path[ff.pos-1]].y}:{x:FFS.x,y:FFS.y}'); ev('pointerdown', a); let n = 0;
    while (g('ff.mode') === 'play' && n++ < stop) { const b = next(), L = Math.hypot(b.x - a.x, b.y - a.y), s = Math.random() < .5 ? -1 : 1;
      for (let k = 1; k <= 8; k++) { const u = k / 8, w = Math.sin(u * Math.PI) * jit * s; ev('pointermove', {x: a.x + (b.x - a.x) * u - (b.y - a.y) / L * w, y: a.y + (b.y - a.y) * u + (b.x - a.x) / L * w}); T.frame(); if (g('ff.mode') !== 'play') break; } a = b; }
    ev('pointerup', a); };
  T.step(.2);

  /* 판 1000개: 꽃 수, 꽃 사이 거리, 길 위의 다른 꽃, 엇갈림 */
  const bad = g(`(()=>{const o={수:0,거리:0,선위:0,엇갈림:0};for(let k=0;k<1000;k++){const l=FFLV[k%7],{p,r}=ffField(l[1],l[2]);if(p.length!==l[1]||r.length!==l[2]||new Set(r).size!==l[2])o.수++;
    for(let i=0;i<p.length;i++)for(let j=0;j<i;j++)if(ffD(p[i],p[j])<130)o.거리++;const Q=[FFS,...r.map(i=>p[i]),FFHM];for(let i=1;i<Q.length;i++){if(p.some(f=>f!==Q[i]&&f!==Q[i-1]&&ffSeg(f,Q[i-1],Q[i])<80))o.선위++;for(let j=1;j<i-1;j++)if(ffCross(Q[j-1],Q[j],Q[i-1],Q[i]))o.엇갈림++;}}return o;})()`);
  res.판1000 = JSON.stringify(bad); const fieldOk = !bad.수 && !bad.거리 && !bad.선위 && !bad.엇갈림;

  /* 보여 주는 동안 눌러도 그대로 */
  start(); res.시작됨 = g('ff.mode') === 'show'; T.step(1.5); await T.shot('보여주기'); tap(wrong()); tap(next()); res.보는중안전 = g('ff.life') === 3 && g('ff.pos') === 0;
  /* 틀리면 하나만 줄고 이어서 하기. 틀린 뒤 손을 안 떼고 다른 꽃을 지나도 더 안 준다 */
  playing(); await T.shot('따라하기'); tap(next()); ev('pointerdown', g('({x:ff.fl[ff.path[0]].x,y:ff.fl[ff.path[0]].y})')); const w = fl(g('ff.fl.findIndex((f,i)=>!ff.path.includes(i)&&ffSeg(ff.fl[ff.path[1]],ff.fl[ff.path[0]],f)>60)')); ev('pointermove', w); T.frame(); const l1 = g('ff.life'), p1 = g('ff.pos'); T.step(.15); await T.shot('틀림');
  /* 맞는 꽃을 지나면 보호가 풀리는 게 규칙이라, 거기는 피해서 다른 꽃들을 훑는다 */
  let swept = 0; T.step(1); for (const i of [0, 1, 2, 3, 4, 5, 6]) if (g(`!ff.path.includes(${i})&&ffSeg(ff.fl[ff.path[ff.pos]],ff.drag,ff.fl[${i}])>60`)) { swept++; ev('pointermove', fl(i)); T.frame(); } res.훑은꽃 = swept; res.하나만줄음 = g('ff.life') === 2 && l1 === 2;
  const wasPos = g('ff.pos'); res.이어서하기 = p1 === 1 && wasPos >= 1; ev('pointerup', w);
  if (g('ff.mode') === 'play') { drag(0, 1); ev('pointerdown', {x: 400, y: 20}); ev('pointerup', {x: 400, y: 20}); T.step(.3); await T.shot('잇는중'); drag(0); } res.떼고이어하기 = g('ff.mode') === 'win' && g('ff.st') === 1; T.step(.9); await T.shot('도착');
  /* 다시 보기 3번 */
  playing(); tap(next()); let peeks = 0; for (let i = 0; i < 5; i++) { if (document.querySelector('#ffPeek').disabled) break; T.tap('#ffPeek'); T.frame(); if (g('ff.mode') === 'show') peeks++; playing(); } res.다시보기 = peeks; res.다시봐도그대로 = g('ff.pos') === 1;
  /* 하트 3개면 끝, 기록 저장 */
  for (let i = 0; i < 2; i++) { tap(wrong()); T.step(.8); } res.세번이면끝 = g('ff.mode') === 'over' && g('ff.life') === 0; T.step(.4); await T.shot('끝'); res.저장 = JSON.parse(localStorage.getItem('ttanjit-lab')).firefly.best;
  T.step(1); tap({x: 400, y: 400}); res.다시시작 = g('ff.mode') === 'show' && g('ff.life') === 3;

  /* 바르게 그으면(옆으로 30 흔들려도) 25단계까지 하트 그대로 */
  const marks = {};
  while (g('ff.st') < 25 && g('ff.mode') !== 'over') { playing(); const st = g('ff.st') + 1; if (st === 12 || st === 25) { drag(30, 4); T.step(.3); await T.shot(st + '단계'); } drag(30); if (g('ff.mode') !== 'win') break; if (st === 5 || st === 20) marks[st] = g('ff.life'); until(() => g('ff.mode') === 'show'); }
  res.스물다섯단계 = g('ff.st'); res.하트그대로 = g('ff.life') === 3;
  /* 5단계마다 하트 하나 */
  start(); playing(); tap(wrong()); T.step(.8); while (g('ff.st') < 5) { playing(); drag(0); if (g('ff.st') === 4 && g('ff.life') !== 2) break; T.frame(); } res.하트돌아옴 = g('ff.st') === 5 && g('ff.life') === 3;
  /* 키보드만으로 한 단계 */
  start(); playing(); let n = 0; while (g('ff.mode') === 'play' && n++ < 80) { const to = g('ff.path[ff.pos]'); if (g('ff.cur') === to) { T.key(' '); T.frame(); continue; }
    const c = g('(()=>{const c=ff.cur>=0?ff.fl[ff.cur]:FFS;return {x:c.x,y:c.y};})()'), b = fl(to), dx = b.x - c.x, dy = b.y - c.y; const r = n % 5 === 4; T.key((Math.abs(dx) > Math.abs(dy)) !== r ? dx > 0 ? 'ArrowRight' : 'ArrowLeft' : dy > 0 ? 'ArrowDown' : 'ArrowUp'); T.frame(); if (n === 1) await T.shot('키보드'); }
  res.키보드 = g('ff.st') === 1 && g('ff.life') === 3; res.키보드누름 = n;
  const a = cv.getBoundingClientRect(), b = document.querySelector('#ffPeek').getBoundingClientRect(); res.한화면 = b.bottom - a.top <= innerHeight && b.height >= 48;

  res.ok = fieldOk && ['시작됨', '보는중안전', '하나만줄음', '이어서하기', '떼고이어하기', '다시봐도그대로', '세번이면끝', '다시시작', '하트그대로', '하트돌아옴', '키보드', '한화면'].every(k => res[k]) && res.다시보기 === 3 && res.스물다섯단계 === 25 && res.저장 >= 1;
  return res;
}
