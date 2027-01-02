/* 솔캣 얼음낚시 봇: 기획서(tools/specs/fishing.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, hold = on => document.querySelector('#fsBtn').dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', {bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch'}));
  const start = () => { g('fs.on=false,fs.over=false,0'); T.tap('#fsGo'); T.frame(); };
  const clear = () => g('fs.fish=[],fs.boots=[],fs.wait=[],fs.seal=null,fs.stars=9,0');
  const put = (k, y) => g(`fs.fish.push({k:${k},x:FSHX,y:${y},v:.001,ph:0}),0`);
  const until = (f, max = 8) => { let t = 0; while (!f() && t < max) { T.frame(); t += 1 / 60; } return t < max; };
  const noBoot = () => g('fs.boots=[],0');
  const run = s => { for (let i = 0; i < s * 60; i++) { noBoot(); T.frame(); } };
  T.step(.2);

  /* 조작과 점수 */
  start(); res.시작됨 = g('fs.on'); clear(); hold(true); run(.5); const d = g('fs.y'); hold(false); run(.2); res.내려갔다올라옴 = d > 300 && g('fs.y') < d - 40;
  start(); clear(); put(0, 300); put(0, 360); put(1, 450); hold(true); until(() => { noBoot(); return g('fs.got.length') === 3; }); await T.shot('세마리'); hold(false); until(() => { noBoot(); return g('fs.got.length') === 0; });
  res.곱하기점수 = g('fs.sc') === (1 + 1 + 2) * 3; run(.25); await T.shot('올림');
  start(); clear(); for (let i = 0; i < 7; i++) put(i % 3, 290 + i * 55); hold(true); run(2.5); res.다섯까지 = g('fs.got.length') === 5 && g('fs.fish.filter(f=>f.v===.001).length') === 2; res.바닥안넘음 = g('fsAt(fs.got.length-1)') < 820; await T.shot('다섯마리'); hold(false);
  /* 장화: 꿴 것만 잃고 점수는 그대로 */
  start(); clear(); g('fs.sc=50,0'); put(0, 300); put(0, 350); hold(true); until(() => { noBoot(); return g('fs.got.length') === 2; }); g('fs.boots=[{x:FSHX,y:560,dir:0,ph:0}],0'); until(() => g('fs.snag') === 1); T.step(.12); await T.shot('장화'); hold(false);
  res.장화 = g('fs.got.length') === 0 && g('fs.sc') === 50; T.step(1.3); await T.shot('떼는중'); res.되감김 = g('fs.snag') === 2 && until(() => g('fs.snag') === 0, 1.3);
  /* 물범: 방울로 1초 알리고 나온다 */
  start(); clear(); g('fs.t=29.9,0'); until(() => g('!!fs.seal')); const w = g('fs.seal.w') > .9; T.step(.7); await T.shot('물범방울'); res.물범예고 = w && g('fs.seal.w') > 0;
  g('fs.seal.w=0,fs.seal.x=FSHX-fs.seal.dir*200,fs.got=[0,1,0],fs.y=fs.seal.y-40,fs.sc=7,fs.fish=[],fs.wait=[],0');
  until(() => { noBoot(); hold(g('fs.y<fs.seal.y-40')); return g('fs.snag') === 1; }, 2); T.step(.1); await T.shot('물범냠'); hold(false); res.물범 = g('fs.got.length') === 0 && g('fs.sc') === 7 && g('fs.seal.yum') > 0;
  /* 구멍에 가만히 있으면 안전, 60초에 끝, 매달린 것은 점수 아님 */
  start(); let hurt = 0; const t0 = g('fs.clock'); until(() => { if (g('fs.snag')) hurt++; if (g('fs.t') > 59.9 && g('fs.on')) g('fs.got=[2,2],fs.y=600,fs.boots=[],fs.seal=null,0'); return !g('fs.on'); }, 70);
  res.가만히안전 = hurt === 0; res.육십초 = Math.abs(g('fs.clock') - t0 - 60) < .3; res.끝점수없음 = g('fs.over') && g('fs.sc') === 0; T.step(1); hold(true); hold(false); res.다시시작 = g('fs.on');
  const a = document.querySelector('#fsCv').getBoundingClientRect(), b = document.querySelector('#fsBtn').getBoundingClientRect(); res.한화면 = b.bottom - a.top <= innerHeight && b.height >= 48;

  /* 사람처럼: want마리 꿰면 올린다(8, 9 = 무조건 바닥까지). 조심하는 봇은 줄 앞의 방해물을 보고 멈칫한다. 0.15초 늦게 반응 */
  let near = 0;
  const play = (want, careful) => { start(); const q = []; let down = false, snags = 0, was = 0, bottom = false;
    while (g('fs.on')) {
      const s = g('({n:fs.got.length,y:fs.y,e:fs.y+fs.got.length*34,t:fs.t,sn:fs.snag,h:[...fs.boots.map(b=>[b.x,b.y,b.dir*fsLv()[2],34]),...(fs.seal&&fs.seal.w<=0?[[fs.seal.x,fs.seal.y,fs.seal.dir*230,80]]:[])],b:fs.boots.map(b=>b.y)})');
      for (let i = 0; i < s.b.length; i++) for (let j = 0; j < i; j++) if (Math.abs(s.b[i] - s.b[j]) < 120) near++;
      if (s.y <= 216) bottom = false; if (s.e > 770) bottom = true;
      let go = want > 7 ? !bottom : s.n < want && !bottom && s.t < 57;
      if (careful && !s.sn) for (const [x, y, v, r] of s.h) { const soon = Math.abs(x - 400) < r + 45 || (400 - x) * v > 0 && Math.abs(x - 400) < r + 45 + Math.abs(v) * .7; if (soon && y > s.e - 10 && y - s.e < 110) go = false; }
      q.push(go); const act = q.length > 9 ? q.shift() : false; if (act !== down) hold(down = act);
      if (s.sn && !was) snags++; was = s.sn; T.frame(); }
    hold(false); T.step(1); return {점수: g('fs.sc'), 걸림: snags}; };
  const avg = (w, c) => { const r = []; for (let i = 0; i < 20; i++) r.push(play(w, c)); return {점수: Math.round(r.reduce((a, b) => a + b.점수, 0) / r.length), 걸림: +(r.reduce((a, b) => a + b.걸림, 0) / r.length).toFixed(1)}; };
  /* 여러 판을 빨리 돌리려고 그리기를 잠깐 끈다 */
  const PEN = ['fill', 'stroke', 'arc', 'ellipse', 'fillText', 'strokeText', 'fillRect', 'strokeRect', 'clip', 'save', 'restore', 'lineTo', 'moveTo', 'quadraticCurveTo', 'roundRect', 'beginPath', 'translate', 'rotate', 'scale'];
  for (const k of PEN) g(`fsX.${k}=()=>{},0`);
  for (const n of [1, 2, 3, 4, 5]) res[`${n}마리씩`] = avg(n, true);
  res.조심안함3 = avg(3, false); res.조심바닥 = avg(8, true); res.무조건바닥 = avg(9, false); for (const k of PEN) g(`delete fsX.${k},0`); g('fsFit(),0'); T.frame(); res.장화높이겹침 = near;
  await T.shot('끝'); const saved = JSON.parse(localStorage.getItem('ttanjit-lab')).fishing.best; res.저장 = saved;
  start(); g('fs.t=46,0'); T.step(2.2); await T.shot('막판');
 
  res.랭킹안됨 = (await T.rank('fishing', () => { start(); clear(); g('fs.sc=9,fs.t=57,0'); T.step(3.5); }, 'fs.sc', 'fs.t')).join(', ') || '없음';
  res.초당 = +(Math.max(...[1, 2, 3, 4, 5].map(n => res[`${n}마리씩`].점수)) / 60).toFixed(1);
  const mid = Math.min(res['3마리씩'].점수, res['5마리씩'].점수);
  res.ok = ['시작됨', '내려갔다올라옴', '곱하기점수', '다섯까지', '바닥안넘음', '장화', '되감김', '물범예고', '물범', '가만히안전', '육십초', '끝점수없음', '다시시작', '한화면'].every(k => res[k]) && near === 0 && mid > res['1마리씩'].점수 && mid > res.무조건바닥.점수 && saved > 0 && res.랭킹안됨 === '없음' && res.초당 < 10;
  return res;
}
