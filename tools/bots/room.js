/* 솔캣 방 정리 봇: 기획서(tools/specs/room.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#tdCv');
  const tapXY = (x, y) => { T.tap('#tdCv', x / 800, y / 1060); T.frame(); };
  const tap = i => { const [x, y] = g(`[td.it[${i}].x,td.it[${i}].y]`); tapXY(x, y); };
  const pet = () => { const [x, y] = g('[td.cat.x,td.cat.y]'); tapXY(x, y); T.step(.6); };
  const set = (lv, best) => { g(`S.room.lv=${lv},S.room.best=${best},tdNew(),tdPaint(),0`); T.step(.3); };
  const clear = i => { let n = 0; while (g(`tdUnderCat(td.it[${i}])||tdAt(td.it[${i}].x,td.it[${i}].y)==='cat'`) && n++ < 40) pet(); return n; };
  /* 답 순서대로 진짜로 눌러서 치운다. 눌린 물건이 그 물건이 맞는지도 센다 */
  const solve = (stop = 1e9) => { let miss = 0, k = 0; for (const i of g('td.ord')) { if (k++ >= stop) break; clear(i); const b = g('td.gone.size'); tap(i); if (!g(`td.gone.has(${i})`) || g('td.gone.size') !== b + 1) { miss++; if (!g(`td.gone.has(${i})`)) g(`tdPick(${i}),0`); } } return miss; };
  T.step(.2);

  /* 표의 줄마다 100판. 답 순서를 게임 코드와 따로 짠 규칙으로 다시 해 본다 */
  res.판 = g(`(()=>{const o={};for(const [lv,gr,kn,,D] of TDLV){let bad=0,ms=0,need=0,cov=0;for(let z=0;z<100;z++){const t=new Date().getTime(),p=tdGen(lv);ms=Math.max(ms,new Date().getTime()-t);need+=p.need;
    const gone=new Set(),B=p.q.slice(0,3).map(k=>[k,0]);let nx=3,arm=[],mx=0,ok=true;
    const put=k=>{const j=B.findIndex(b=>b&&b[0]===k);if(j<0)return false;if(++B[j][1]===3){B[j]=nx<p.q.length?[p.q[nx++],0]:null;for(let a=0;a<arm.length;a++)if(put(arm[a])){arm.splice(a,1);a=-1;}}return true;};
    for(const i of p.ord){const a=p.it[i];for(let j=i+1;j<p.it.length;j++)if(!gone.has(j)&&Math.hypot(a.x-p.it[j].x,a.y-p.it[j].y)<D*.66)ok=false;gone.add(i);if(!put(a.k)){arm.push(a.k);mx=Math.max(mx,arm.length);}}
    const cnt={};p.it.forEach(a=>cnt[a.k]=(cnt[a.k]||0)+1);cov+=p.it.filter(a=>a.up.length).length/p.it.length;
    if(!ok||gone.size!==gr*3||arm.length||mx>3||Object.keys(cnt).length!==Math.min(kn,gr)&&Object.keys(cnt).length!==kn||Object.values(cnt).some(n=>n%3)||p.it.some(a=>a.x<50||a.x>750||a.y<370||a.y>1010))bad++;}
    o[lv]={틀림:bad,최대ms:ms,평균팔:need/100,덮인비율:cov/100};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림 && v.최대ms < 400);

  /* 1단계: 덮인 것·솔캣 밑은 못 집는다 */
  set(1, 0); cv.scrollIntoView({ block: 'start' }); await T.shot('처음');
  const cov = g('td.it.findIndex((a,i)=>a.up.length&&!tdUnderCat(a))'); g(`tdPick(${cov}),0`); res.덮인것 = !g(`td.gone.has(${cov})`) && g('td.note') === 'under';
  const uc = g('td.it.findIndex(a=>tdUnderCat(a))'), c0 = g('[td.cat.x,td.cat.y]'); g(`tdPick(${uc}),0`); const blocked = uc >= 0 && g('td.gone.size') === 0 && g('td.note') === 'cat'; pet(); const c1 = g('[td.cat.x,td.cat.y]'); res.솔캣 = blocked && Math.hypot(c0[0] - c1[0], c0[1] - c1[1]) > 60 && g('td.gone.size') === 0;

  /* 답대로: 연출이 끝난 뒤에만 성공, 저장 */
  res.잘못눌림 = solve(20); await T.shot('치우는중'); g('0'); const o = g('td.ord'); for (const i of o.slice(20)) { clear(i); tap(i); if (!g(`td.gone.has(${i})`)) { res.잘못눌림++; g(`tdPick(${i}),0`); } }
  res.연출뒤에깸 = g('td.gone.size===td.it.length') && !g('td.won'); T.step(2); await T.shot('치운방'); T.step(3); res.깸 = g('td.won') && g('td.peak') <= 3; await T.shot('깸');
  const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).room; res.저장 = sv.best === 1 && sv.lv === 2 && sv.stars[1] === g('td.stars');
  tapXY(400, 600); res.다음단계 = !g('td.won') && g('S.room.lv') === 2 && g('td.it.length') === 60; await T.shot('부엌');

  /* 이전·다음 */
  T.tap('#tdPrev'); const p1 = g('S.room.lv') === 1 && document.querySelector('#tdPrev').disabled; T.tap('#tdNext'); res.이전다음 = p1 && g('S.room.lv') === 2 && document.querySelector('#tdNext').disabled;

  /* 일부러 안 맞는 것만 집어 팔 5칸 채우기 → 와르르 → 되돌리기 → 다시 채우기 → 같은 방 다시 */
  const wrong = () => { let n = 0; while (!g('td.dead') && n++ < 60) { const i = g('td.it.findIndex((a,i)=>tdFree(i)&&!td.s.B.some(b=>b&&b.k===a.k))'); if (i < 0) { pet(); continue; } g(`tdPick(${i}),0`); T.step(.5); } };
  set(4, 4); const key = g('JSON.stringify(td.it)'); wrong(); T.step(1); await T.shot('와르르'); const d1 = g('td.lost') && g('td.s.tr.length') === 5; T.tap('#tdUndo'); T.step(.3);
  res.되돌리기 = d1 && !g('td.dead') && g('td.s.tr.length') === 4 && document.querySelector('#tdUndo').disabled; await T.shot('팔4칸'); wrong(); T.step(1.5); const d2 = g('td.lost'); tapXY(400, 600); res.와르르 = d2 && !g('td.dead') && g('td.gone.size') === 0 && g('JSON.stringify(td.it)') === key && g('td.undo') === 1;
  T.tap('#tdFresh'); res.새방 = g('JSON.stringify(td.it)') !== key && g('S.room.lv') === 4;

  /* 빨리 눌러도 숫자가 맞나: 쉬지 않고 누른 뒤 확인 */
  set(12, 12); g('td.ord.forEach(i=>{let n=0;while(tdUnderCat(td.it[i])&&n++<50)tdHop();tdPick(i)}),0'); let w = 0; while (!g('td.won') && w++ < 80) T.step(.5); res.빨리눌러도 = g('td.won') && g('td.tv.length') === 0 && g('td.fly.length') === 0;

  /* 키보드 */
  set(1, 12); let picked = 0; for (let n = 0; n < 60 && picked < 5; n++) { T.key(['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'][n % 4]); if (n % 3 === 2) { if (picked === 2) await T.shot('키보드'); const b = g('td.gone.size'); T.key(' '); T.step(.5); if (g('td.gone.size') > b) picked++; if (g('td.dead')) break; } } res.키보드 = picked >= 4;

  for (const lv of [3, 4, 12]) { set(lv, 12); cv.scrollIntoView({ block: 'start' }); await T.shot('방' + lv); }
  const r = cv.getBoundingClientRect(), h = document.querySelector('#tdUndo').getBoundingClientRect(); res.물건px = +(r.width * g('TDLV[4][4]') / 800).toFixed(1); res.한화면 = h.bottom - r.top <= innerHeight && h.height >= 48 && res.물건px >= 36; res.높이 = [r.height, h.bottom - r.top, innerHeight];
  res.퍼짐 = g(`(()=>{let m=9;for(const [lv] of TDLV)for(let z=0;z<20;z++){const it=tdGen(lv).it,c=[0,0,0,0];it.forEach(a=>c[(a.x>400?1:0)+(a.y>690?2:0)]++);m=Math.min(m,Math.min(...c)/it.length);}return m;})()`);
  const cs = getComputedStyle(cv); res.번쩍없음 = /rgba\(0, 0, 0, 0\)|transparent/.test(cs.webkitTapHighlightColor) && cs.userSelect === 'none' && getComputedStyle(cv.parentNode).userSelect === 'none';
  res.ok = genOk && res.번쩍없음 && res.퍼짐 >= .1 && res.잘못눌림 === 0 && ['덮인것', '솔캣', '연출뒤에깸', '깸', '저장', '다음단계', '이전다음', '되돌리기', '와르르', '새방', '빨리눌러도', '키보드', '한화면'].every(k => res[k]);
  return res;
}
