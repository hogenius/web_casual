/* 솔캣 채소 썰기 봇: 10초 타임어택(tools/specs/chop-timeattack.md)과 원래 놀이가 그대로인지 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#chCv');
  const pt = (type, x, y, id = 1) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, {bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.left + x / 800 * r.width, clientY: r.top + y / g('CH') * r.height})); };
  T.step(.2);
  g('S.chop={best:7},0');
  /* path(t) = 그 순간 손가락 자리. null이면 손을 안 댐 */
  const play = async (path, shot) => {
    T.tap('#chTa'); let most = 0, sum = 0, n = 0, bad = false, wait = 0, t0 = null, t1 = 0, down = false, done = false;
    while (g('ch.on')) {
      T.frame(); const t = g('ch.t'); if (t < 0) { wait++; if (shot && wait === 30) await T.shot('셋둘하나'); continue; }
      t1++; const live = g('ch.obj.filter(o=>!o.cut).length'); most = Math.max(most, live); if (t > 1.5) { sum += live; n++; }
      if (g('ch.obj.some(o=>!CHF.includes(o.k))')) bad = true;
      if (path && g('ch.on')) { const [x, y] = path(t); pt(down ? 'pointermove' : 'pointerdown', x, y); down = true; }
      if (shot && !done && t > 4) { done = true; await T.shot(shot); } }
    pt('pointerup', 400, 300); T.step(.5);
    return {개수: g('ch.score'), 떠있는수: Math.round(sum / n), 최대: most, 다른것: bad, 초: t1 / 60}; };
  const tri = u => { u = u % 2; return u < 1 ? u : 2 - u; }, H = g('CH');
  const none = await play(null); res.가만히 = none.개수 === 0 && g('ch.over') && g('ch.hearts') === 3;
  res.열초 = Math.abs(none.초 - 10) < .1; res.과일만 = !none.다른것;
  const avg = async (p, s) => { let a = 0; for (let i = 0; i < 4; i++) { const r = await play(p, i ? '' : s); a += r.개수; if (r.다른것) res.과일만 = false; } return a / 4; };
  res.떠있는수 = none.떠있는수; res.최대 = none.최대;
  res.천천히 = await avg(t => [80 + 640 * tri(t / .6), H * .45]);
  res.넓게 = await avg(t => [80 + 640 * tri(t / .25), H * (.3 + .4 * tri(t / 1.1))], '쏟아짐'); await T.shot('끝');
  res.한곳 = await avg(t => [330 + 140 * tri(t / .08), H * .85]);
  res.차례 = res.넓게 > res.천천히 && res.넓게 > res.한곳 && res.한곳 > 0;
  res.기록따로 = g('S.chop.best') === 7 && g('S.chop.ta') > 0 && JSON.parse(localStorage.getItem('ttanjit-lab')).chop.ta === g('S.chop.ta');
  /* 두 손가락: 두 번째 손가락을 대고 첫 손가락만 움직여도 사이가 안 잘린다 */
  T.tap('#chTa'); while (g('ch.t') < 1) T.frame(); g('ch.obj=[{k:CHF[0],x:400,y:300,vx:0,vy:0,rot:0,vr:0,born:0}],0');
  pt('pointerdown', 100, 300, 1); pt('pointerdown', 700, 300, 2); pt('pointermove', 101, 300, 1); pt('pointermove', 701, 300, 2); res.두손가락 = g('ch.score') === 0;
  pt('pointermove', 100, 300, 2); res.그으면잘림 = g('ch.score') === 1; pt('pointerup', 100, 300, 2); while (g('ch.on')) T.frame();
  /* 원래 놀이 그대로 */
  T.tap('#chGo'); let ball = false, veg = false, f = 0; while (g('ch.on') && f++ < 3600) { T.frame(); g('ch.t=Math.max(ch.t,60),ch.hearts=ch.t>66?ch.hearts:3,0'); if (g('ch.obj.some(o=>o.k.ball)')) ball = true; if (g('ch.obj.some(o=>CHK.indexOf(o.k)<3&&CHK.includes(o.k))')) veg = true; }
  res.원래놀이 = ball && veg && !g('ch.on') && g('ch.hearts') === 0; await T.shot('원래끝');
  const r = cv.getBoundingClientRect(), b = document.querySelector('#chTa').getBoundingClientRect(); res.버튼높이 = b.height >= 44;
  return {ok: Object.values(res).every(v => v !== false), ...res};
}
