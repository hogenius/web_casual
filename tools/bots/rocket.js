/* 솔캣 로켓 봇: 연료 5번 넣고 출발해, 가장 가까운 줄의 빈 칸으로 옮겨 다니며 가짜 시간 150초를 버틴다 */
async T => {
  T.step(.2); T.tap('#rkGo');
  for (let i = 0; i < 5; i++) { T.tap('#rkL'); T.frame(); }
  T.tap('#rkR'); T.frame();
  const start = T.ev('rkKmh(rk.sp)');
  const row = () => T.ev(`(()=>{const Y=QRY(),a=rk.obs.filter(o=>o.y<Y+90).sort((p,q)=>q.y-p.y);if(!a.length)return null;
    const y=a[0].y,r=a.filter(o=>Math.abs(o.y-y)<5).map(o=>o.lane);return {free:[0,1,2].find(l=>!r.includes(l)),n:r.length};})()`);
  let rows2 = true, frames = 0, shot3d = false;
  while (frames++ < 150 * 60 && T.ev('rk.ph') === 'fly') {
    const r = row();
    if (r) { if (r.n !== 2) rows2 = false; const d = r.free - T.ev('rk.lane'); if (d) T.tap(d < 0 ? '#rkL' : '#rkR'); }
    T.frame();
    if (!shot3d && T.ev('rkKmh(rk.sp)') >= 400) { shot3d = true; await T.shot('400km'); }
  }
  await T.shot('끝');
  const hp = T.ev('rk.hp'), top = T.ev('rkKmh(rk.top)');
  return {ok: T.ev('rk.ph') === 'fly' && hp === 3 && rows2 && start === 385 && top === 700, 출발시속: start, 최고시속: top, 하트: hp, 높이: T.ev('Math.floor(rk.m)'), 줄마다2개: rows2};
}
