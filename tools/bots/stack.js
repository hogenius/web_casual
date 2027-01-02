/* 상자 탑 봇: 시작, 딱 맞추면 높이 쌓임, 빗나가면 끝, 기록 저장, 초당 층수, 랭킹 */
async T => {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); }, ev = T.ev;
  /* err 안으로 들어오면 내려놓는다(0 = 딱 맞추기) */
  const game = (err, max) => { T.step(1); T.tap('#skGo'); let f = 0, want = Math.random() * err;
    while (ev('sk.on') && ev('skN()') < max && f++ < 60 * 400) { T.frame(); if (ev('sk.on') && ev('Math.abs(sk.mv.x-sk.boxes[sk.boxes.length-1].x)') <= Math.max(5, want)) { T.key(' '); want = Math.random() * err; } }
    return {층: ev('skN()'), 초: Math.round(ev('sk.t')), 초당: +ev('skN()/sk.t').toFixed(2)}; };
  const miss = () => { for (let i = 0; i < 600 && ev('sk.on'); i++) { T.frame(); if (ev('Math.abs(sk.mv.x-sk.boxes[sk.boxes.length-1].x)>sk.boxes[sk.boxes.length-1].w')) T.key(' '); if (i % 50 === 49) ev('sk.boxes[sk.boxes.length-1].w=40,sk.mv.w=40,1'); } };
  T.step(.3); const good = game(0, 80); await T.shot('높이'); ok('딱 맞추는 봇 80층', good.층 === 80); miss(); ok('빗나가면 끝', ev('sk.over')); ok('기록 저장', JSON.parse(localStorage.getItem('ttanjit-lab')).stack.best === ev('S.stack.best') && ev('S.stack.best') >= 80);
  const mid = []; for (let i = 0; i < 6; i++) mid.push(game(25, 200)); ok('어긋나면 언젠가 끝', mid.some(g => g.층 < 200)); if (ev('sk.on')) miss();
  ok('초당 층수가 서버 한도(3)의 절반 아래', [good, ...mid].every(g => g.초당 > 0 && g.초당 < 1.5));
  bad.push(...await T.rank('stack', () => { game(0, 8); miss(); }, 'skN()', 'sk.t'));
  return {ok: !bad.length, 안됨: bad.join(', ') || '없음', 딱봇: JSON.stringify(good), 보통: JSON.stringify(mid)};
}
