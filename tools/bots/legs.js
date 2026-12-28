/* 솔캣 다리 저려 봇: 기획서(tools/specs/legs.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#lgCv');
  const pe = (t, x) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, buttons: t === 'pointerup' ? 0 : 1, clientX: b.left + b.width * x, clientY: b.top + b.height * .8 })); };
  const set = (lv, best) => { g(`S.legs.lv=${lv},S.legs.best=${best},lgStart(),0`); T.step(.1); }, top = () => cv.closest('.lgWrap').scrollIntoView({ block: 'start' });
  const N = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(6.283 * Math.random());
  /* 사람 흉내: 늦게 보고(lag초) .1초마다 손을 옮긴다. 손은 진짜 pointermove로 움직인다. who = 보통 | 잘함 | 가만히 | 흔들기 */
  const play = async (who, on = () => {}) => {
    const [lag, ns, kp, kd] = who === '보통' ? [.27, .2, 2, .75] : who === '서툰' ? [.32, .25, 2, .65] : [.2, .1, 2.2, 1], h = []; let x = .5, want = 0, k = 0, bad = 0, warn = 0, w = 0;
    pe('pointerdown', .5);
    for (let i = 0; i < 60 * 150; i++) {
      const s = g('({a:lg.a,v:lg.v,x:lg.x,ph:lg.ph,ok:lg.ok,w:lg.warn,leg:lg.leg,g:lgRow()[2],ox:lg.ox/800})'); h.push(s);
      if (s.ph === 'won' || s.ph === 'lost') break;
      if (s.ph === 'go' || s.ph === 'back') {
        if (who !== '가만히' && who !== '흔들기') { if (++k % 6 === 0) { const p = h[Math.max(0, h.length - 1 - Math.round(lag * 60))]; want = Math.max(-1, Math.min(1, -(kp * p.a + kd * p.v) * s.g / 2.4 + N() * ns)); } const t = s.ox + want * .2; x += Math.max(-.022, Math.min(.022, t - x)); pe('pointermove', x); }
        else if (who === '흔들기') pe('pointermove', .5 + Math.sin(i / 60 * 7) * .2);
      } else { pe('pointermove', x = .5); }
      const b = g('[lg.x,lg.ph]'); T.frame(); const c = g('({x:lg.x,ph:lg.ph,ok:lg.ok,w:lg.warn,v:lg.v})');
      if (c.ph === b[1] && c.x > b[0] && !c.ok) bad++;
      if (c.w > 0) w += 1 / 60; else if (w) { if (c.ph === b[1] && w < .55) warn++; w = 0; }
      await on(i, s);
    }
    pe('pointerup', .5); return { ph: g('lg.ph'), 식혜: Math.round(g('lg.juice')), 넘어짐: g('lg.falls'), 초: Math.round(h.length / 60), bad, warn };
  };
  T.step(2.4); { const b = cv.getBoundingClientRect(); res.폰높이 = Math.round(b.height); res.화면에들어옴 = b.height > 560 && b.height <= innerHeight - 60; }
  res.삼디 = g('!!lgG&&!lgBad&&lgG.getError()===0'); top(); await T.shot('처음');

  /* 1단계를 진짜 손가락 움직임으로. 장면마다 그림을 남긴다 */
  const got = {}, cry = {}; let st = 0, same = 0, pc = ''; const r1 = await play('보통', async (i, s) => { const n0 = g('lg.step'); if (n0 !== st) { st = n0; const c = g('lg.cry'); cry[c] = (cry[c] || 0) + 1; if (c === pc) same++; pc = c; } for (const [n, ok] of [['연습', s.ph === 'go' && i > 80], ['가는길', s.ph === 'go' && s.x > .45], ['찌릿', s.w > .1 && s.w < .4], ['부엌', s.ph === 'kitchen' && g('lg.t') > 1.3], ['오는길', s.ph === 'back' && s.x > .5], ['대답', s.ph === 'rise' && g('lg.t') > .6], ['앉기', s.ph === 'sit' && g('lg.t') > 1]]) if (ok && !got[n]) { got[n] = 1; await T.shot(n); } });
  res.첫판 = r1; res.울음 = cry; res.소리됨 = g('!!cAC'); T.step(2); await T.shot('성공'); const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).legs;
  res.저장 = r1.ph === 'won' && sv.best === 1 && sv.lv === 2 && sv.stars[1] === (r1.식혜 >= 80 ? 3 : r1.식혜 >= 50 ? 2 : 1);
  T.tap('#lgCv'); res.다음단계 = g('lg.ph') === 'ready' && g('S.legs.lv') === 2; T.tap('#lgPrev'); const p1 = g('S.legs.lv') === 1 && document.querySelector('#lgPrev').disabled; T.tap('#lgNext'); res.이전다음 = p1 && g('S.legs.lv') === 2 && document.querySelector('#lgNext').disabled;

  /* 첫 판 연습: 손을 안 대도 초록 칸에 1초 들기 전에는 넘어지지 않는다 */
  set(1, 0); g('lgPress(),0'); T.step(1.2); let minOk = 0; for (let i = 0; i < 600; i++) { T.frame(); if (g('lg.ease') && g('lg.falls') > 0) minOk++; } res.연습중안넘어짐 = minOk === 0;

  /* 넘어지기: 그 자리에서 다시 일어나고, 세 번째면 끝. 물건은 제자리로 돌아온다 */
  set(3, 5); g('lgPress(),0'); T.step(1.2); g('lg.x=.4,lg.a=.99,lg.v=2,0'); T.frame(); T.step(.5); await T.shot('와장창1'); T.step(.5); await T.shot('와장창2'); T.step(1.1);
  res.다넘어짐 = g('lg.loose.length>30&&lg.loose.every(o=>o.v&&o.hit)'); res.바닥뚫음 = g('lg.loose.filter(o=>o.y+o.o[1]<-.02||Math.abs(o.x+o.o[0])>4).length'); T.step(.6);
  res.다시일어남 = g('lg.ph') === 'go' && Math.abs(g('lg.x') - .4) < .08 && g('lg.falls') === 1; for (let i = 0; i < 2; i++) { g('lg.a=.99,lg.v=2,0'); T.frame(); T.step(2.6); if (!i) { T.step(1.5); res.제자리 = g('lg.loose.every(o=>Math.hypot(...o.o)<.05)'); } }
  res.세번이면끝 = g('lg.ph') === 'lost'; T.step(.8); await T.shot('끝'); T.tap('#lgCv'); res.같은단계다시 = g('lg.ph') === 'ready' && g('S.legs.lv') === 3 && g('lg.falls') === 0;

  /* 키보드만으로: 화살표로 시작하고, 기운 쪽 반대로 누르면 버틴다 */
  set(1, 5); const kd = (t, k) => document.body.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true, cancelable: true })); kd('keydown', 'ArrowLeft'); kd('keyup', 'ArrowLeft'); T.step(1.2); let cur = 0;
  for (let i = 0; i < 60 * 90 && !['won', 'lost'].includes(g('lg.ph')); i++) { if (i % 6 === 0) { const q = g('lg.a*2+lg.v*1.1'), d = q > .35 ? -1 : q < -.35 ? 1 : 0; if (d !== cur) { if (cur) kd('keyup', cur < 0 ? 'ArrowLeft' : 'ArrowRight'); if (d) kd('keydown', d < 0 ? 'ArrowLeft' : 'ArrowRight'); cur = d; } } T.frame(); }
  if (cur) kd('keyup', cur < 0 ? 'ArrowLeft' : 'ArrowRight'); res.키보드 = g('lg.ph') === 'won';

  /* 솜씨마다 이기는 비율: 3D 그리기를 잠깐 쉬고 규칙만 빨리 돌린다 */
  const rate = {}, bad = { 걷기: r1.bad, 예고: r1.warn }; g('lgKeep=lgG,lgG=null,0');
  for (const [who, lv, n] of [['서툰', 1, 20], ['서툰', 3, 20], ['서툰', 6, 12], ['잘함', 15, 12], ['보통', 1, 12], ['보통', 3, 12], ['보통', 6, 12], ['보통', 10, 20], ['보통', 15, 20], ['가만히', 1, 40], ['흔들기', 1, 12]]) { let w = 0, j = 0, t = 0; for (let i = 0; i < n; i++) { set(lv, 20); const r = await play(who); if (r.ph === 'won') { w++; j += r.식혜; t += r.초; } bad.걷기 += r.bad; bad.예고 += r.warn; } rate[who + lv] = `${Math.round(w / n * 100)}% 식혜${w ? Math.round(j / w) : '-'} ${w ? Math.round(t / w) : '-'}초`; rate['_' + who + lv] = w / n; }
  g('lgG=lgKeep,0'); res.비율 = Object.fromEntries(Object.entries(rate).filter(([k]) => k[0] !== '_')); res.초록밖에서걸음 = bad.걷기; res.예고짧음 = bad.예고;
  const lvOk = rate._보통1 >= .9 && rate._보통3 >= .8 && rate._보통6 >= .75 && rate._보통15 >= .2 && rate._잘함15 >= .8 && rate._가만히1 <= .1 && rate._흔들기1 <= .05;

  /* 그리기: 한 장 시간과 삼각형 수. 화면을 나가면 멈춘다 */
  set(15, 20); g('lgPress(),0'); T.step(1.3); const t0 = new Date().getTime(); for (let i = 0; i < 60; i++) g('lgRender(),0'); g('lgG.finish(),0'); res.한장ms = (new Date().getTime() - t0) / 60; res.삼각형 = g('lgQ.reduce((a,q)=>a+q[0].n/3*(q[3]?2:1),0)'); res.부품 = g('lgQ.length');
  g("$('#v-legs').hidden=true,0"); const c0 = g('lg.clock'); T.step(.5); res.나가면멈춤 = g('lg.clock') === c0; g("$('#v-legs').hidden=false,0");
  set(15, 20); g('lgPress(),0'); T.step(1.2); g("lg.leg='back',lg.ph='back',lg.turn=1,lg.x=.35,lg.a=-.55,lg.v=0,lg.juice=62,lgOranges(),lgPaint(),0"); T.frame(); T.frame(); top(); await T.shot('기운채오는길');
  const B = [res.삼디, Object.keys(cry).length === 4 && !same, res.다넘어짐, !res.바닥뚫음, res.제자리, res.화면에들어옴, res.저장, res.다음단계, res.이전다음, res.연습중안넘어짐, res.다시일어남, res.세번이면끝, res.같은단계다시, res.키보드, res.나가면멈춤, lvOk, !res.초록밖에서걸음, !res.예고짧음, res.삼각형 < 60000];
  res.ok = B.every(Boolean); return res;
}
