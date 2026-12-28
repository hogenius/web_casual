/* 솔캣 털실 풀기 봇: 기획서(tools/specs/yarn.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#ynCv');
  const tapXY = (x, y) => { const b = cv.getBoundingClientRect(), L = cv.clientLeft; T.tap('#ynCv', (x / 800 * cv.clientWidth + L) / b.width, (y / 1074 * cv.clientHeight + L) / b.height); T.frame(); };
  const ball = k => tapXY(g(`ynBx(${k})`), 1008), cell = a => tapXY(16 + (a % 24 + .5) * 32, 104 + (Math.floor(a / 24) + .5) * 32);
  const set = (lv, best) => { g(`S.yarn.lv=${lv},S.yarn.best=${best},ynNew(),ynPaint(),0`); T.step(.1); }, top = () => cv.scrollIntoView({ block: 'start' });
  T.step(.2);

  /* 표의 줄마다 판을 만들어, 답을 게임 코드와 따로 짠 규칙(코 하나하나로 번져 나감)으로 다시 해 본다. 아무 색이나 고르는 봇과 많이 풀리는 색만 고르는 봇도 */
  res.판 = g(`(()=>{const o={};
    const pull=(B,L,k)=>{const top=a=>L[a]===2?B.col[B.own[a]]:B.und[B.own[a]]>=0?B.und[B.own[a]]:B.col[B.own[a]],nb=a=>[a>23?a-24:-1,a%24<23?a+1:-1,a<600?a+24:-1,a%24?a-1:-1].filter(b=>b>=0),got=new Set(),q=[];
      for(let a=0;a<624;a++)if(L[a]&&top(a)===k&&(a===623||nb(a).some(b=>!L[b]))){got.add(a);q.push(a);}
      while(q.length){const a=q.pop(),full=L[a]===1;for(const b of nb(a))if(!got.has(b)&&L[b]&&top(b)===k&&(full||B.own[b]===B.own[a])){got.add(b);q.push(b);}}
      const N=L.slice();got.forEach(a=>N[a]--);return N;};
    for(const [lv,n,nc,nd,more,min] of YNLV){let bad=0,ms=0,par=0,lo=99,hi=0,gr=0,rn=0,M=50;for(let z=0;z<M;z++){const t=new Date().getTime(),B=ynGen(lv);ms=Math.max(ms,new Date().getTime()-t);par+=B.par;lo=Math.min(lo,B.par);hi=Math.max(hi,B.par);
      let L=B.own.map(i=>B.und[i]>=0?2:1),s=ynFull(B),ok=B.n===n&&B.cs.length===n&&new Set(B.col).size===nc&&B.und.filter(u=>u>=0).length===nd&&B.cs.every(c=>c.length>0)&&B.path.length===B.par&&B.par>=min&&B.und.every((u,i)=>u!==B.col[i]);
      for(const k of B.path){L=pull(B,L,k);s=ynPull(B,s,k).s;if(L.some((v,a)=>v!==s[B.own[a]]))ok=false;}if(L.some(v=>v))ok=false;if(!ok)bad++;
      const play=m=>{let s=ynFull(B),c=0;while(s.some(v=>v)){const a=[];for(let k=0;k<B.nc;k++){const r=ynPull(B,s,k);if(r.hit.length)a.push(r);}if(!a.length)return 999;s=(m?a.sort((x,y)=>y.hit.length-x.hit.length)[0]:a[ynRnd(a.length)]).s;c++;}return c;};
      if(play(1)<=B.par+more)gr++;for(let w=0;w<8;w++)if(play(0)<=B.par+more)rn++;}
      o[lv]={틀림:bad,최대ms:ms,기준:[par/M,lo,hi],아무거나:Math.round(rn/M/8*100),많은색만:Math.round(gr/M*100)};}return o;})()`);
  const P = Object.values(res.판), genOk = P.every(v => !v.틀림 && v.최대ms < 500), lvOk = P[0].아무거나 <= 45 && P[0].많은색만 >= 60 && P.slice(2).every(v => v.아무거나 <= 15 && v.많은색만 >= 15);

  /* 1단계: 답대로 공을 눌러서. 코가 다 풀린 뒤에만 성공, 저장 */
  set(1, 0); top(); await T.shot('처음'); const path = g('yn.B.path'); let miss = 0;
  path.forEach((k, i) => { const c = g('yn.c'); ball(k); if (g('yn.c') !== c + 1 || g('yn.an.length') < 1) miss++; if (i < path.length - 1) T.step(.25); }); res.잘못눌림 = miss;
  res.연출뒤에깸 = g('ynDone()') && !g('yn.won'); T.step(1.4); res.깸 = g('yn.won') && g('yn.stars') === 3; res.다비움 = g('(()=>{const d=ynG.getImageData(0,0,ynB.width,ynB.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n;})()') === 0 && g('yn.got.join()===yn.B.tot.join()');
  T.step(2.2); top(); await T.shot('깸'); const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).yarn; res.저장 = sv.best === 1 && sv.lv === 2 && sv.stars[1] === 3;
  tapXY(400, 500); res.다음단계 = !g('yn.won') && g('S.yarn.lv') === 2 && g('yn.B.n') === g('YNLV[1][1]');
  T.tap('#ynPrev'); const p1 = g('S.yarn.lv') === 1 && document.querySelector('#ynPrev').disabled; T.tap('#ynNext'); res.이전다음 = p1 && g('S.yarn.lv') === 2 && document.querySelector('#ynNext').disabled;

  /* 안 닿은 색은 횟수가 그대로, 안 닿은 조각도 그대로 */
  set(12, 12); top(); const no = g('[...Array(yn.B.nc).keys()].find(k=>!ynCan(k))'); ball(no); const n1 = g('yn.c') === 0 && g('yn.nt') > 1; T.step(.1); await T.shot('안닿은색'); T.step(2);
  cell(g('yn.B.cs[yn.s.findIndex((v,i)=>!ynOpen(yn.B,yn.s,i)&&yn.B.cs[i][0]<300)][0]')); const n2 = g('yn.c') === 0 && g('yn.nt') > 1; T.step(.1); await T.shot('안닿은조각'); T.step(2); res.안닿음 = n1 && n2 && g('yn.nt') === 0;

  /* 조각을 바로 눌러 끝까지. 두 겹 조각은 한 번에 겉만 풀리고 속 색이 나옴. 화면의 담요가 규칙과 같나(코마다 비었나) */
  let two = 0, twoBad = 0, seeBad = 0, tapBad = 0, step = 0;
  const see = () => g(`(()=>{let b=0;const d=ynG.getImageData(0,0,ynB.width,ynB.height).data;for(let a=0;a<624;a++){const x=Math.floor((a%24+.5)*ynZ),y=Math.floor((Math.floor(a/24)+.5)*ynZ);if((d[(y*ynB.width+x)*4+3]>0)!==(yn.s[yn.B.own[a]]>0))b++;}yn.bt.forEach((v,i)=>{if(v!==(yn.s[i]===2))b++;});return b;})()`);
  for (const k of g('yn.B.path')) { const b = g('[...yn.s]'), a = g(`yn.B.cs[yn.s.findIndex((v,i)=>ynOpen(yn.B,yn.s,i)&&ynTop(yn.B,yn.s,i)===${k})][0]`), c = g('yn.c'); cell(a); if (g('yn.c') !== c + 1) tapBad++; const s = g('[...yn.s]'); b.forEach((v, i) => { if (v === 2 && s[i] !== 2) { two++; if (s[i] !== 1) twoBad++; } });
    if (++step === 8) { T.step(.3); top(); await T.shot('푸는중'); } T.step(1.3); seeBad += see(); if (step === 10) await T.shot('중간'); }
  T.step(1); res.두겹 = two === 18 && !twoBad; res.조각누르기 = !tapBad && g('yn.won'); res.화면이규칙과같음 = seeBad === 0;

  /* 횟수를 다 쓰면 잠듦 → 되돌리기로 이어 하기 → 같은 판 다시 */
  set(4, 4); const key = g('JSON.stringify([yn.B.own,yn.B.col])'), waste = () => { let n = 0; while (!g('yn.dead') && n++ < 60) { ball(g('(()=>{let b=-1,m=1e9;for(let k=0;k<yn.B.nc;k++){const h=ynPull(yn.B,yn.s,k).hit.length;if(h&&h<m){m=h;b=k;}}return b;})()')); T.step(.2); } };
  waste(); const lim = g('yn.c') === g('yn.B.par+yn.B.more') && g('ynLeft()') === 0; T.step(1.8); top(); await T.shot('잠듦'); const d1 = g('yn.lost'); T.tap('#ynUndo'); T.step(.2); const c1 = g('ynLeft()') === 1 && !g('yn.dead') && see() === 0; T.tap('#ynUndo'); T.tap('#ynUndo'); T.tap('#ynUndo');
  res.되돌리기 = d1 && c1 && g('ynLeft()') === 3 && g('yn.undo') === 0 && document.querySelector('#ynUndo').disabled && see() === 0; waste(); T.step(2.5); const d2 = g('yn.lost'); tapXY(400, 500);
  res.잠들면다시 = lim && d2 && !g('yn.dead') && g('yn.c') === 0 && g('yn.undo') === 3 && g('JSON.stringify([yn.B.own,yn.B.col])') === key && see() === 0;
  ball(g('yn.B.path')[0]); T.tap('#ynRetry'); res.처음부터 = g('yn.c') === 0 && g('JSON.stringify([yn.B.own,yn.B.col])') === key; T.tap('#ynFresh'); res.새판 = g('JSON.stringify([yn.B.own,yn.B.col])') !== key && g('S.yarn.lv') === 4;

  /* 풀리는 중에 되돌려도, 쉬지 않고 눌러도 화면과 규칙이 맞나 */
  let bad = 0; for (let z = 0; z < 8; z++) { set(8 + z, 20); g('yn.B.path').forEach((k, i) => { ball(k); if (i % 4 === 2 && g('yn.undo')) { T.step(.05 + z * .1); T.tap('#ynUndo'); if (see()) bad++; ball(k); } }); T.step(2.5); if (!g('yn.won') || g('yn.got.join()!==yn.B.tot.join()')) bad++; }
  res.빨리눌러도 = bad === 0;

  /* 별: 남긴 횟수에 따라 */
  set(8, 20); res.별 = g('ynStars(2)===3&&ynStars(1)===2&&ynStars(0)===1&&(S.yarn.lv=4,ynNew(),ynStars(2)===3&&ynStars(1)===2&&ynStars(0)===1)');
  /* 키보드 */
  set(1, 20); for (const k of g('yn.B.path')) { T.key(String(k + 1)); T.step(.3); } T.step(2.5); const kw = g('yn.won'); T.key(' '); res.키보드 = kw && g('S.yarn.lv') === 2 && !g('yn.won');

  for (let lv = 2; lv <= 8; lv++) { set(lv, 20); top(); await T.shot('단계' + lv); }
  set(12, 20); top(); await T.shot('12단계'); const r = cv.getBoundingClientRect(), h = document.querySelector('#ynUndo').getBoundingClientRect(); res.공px = +(cv.clientWidth * Math.min(g('ynBx(1)-ynBx(0)'), 138) / 800).toFixed(1); res.한화면 = h.bottom - r.top <= innerHeight && h.height >= 48 && res.공px >= 48; res.높이 = [r.height, h.bottom - r.top, innerHeight];
  res.ok = genOk && lvOk && res.잘못눌림 === 0 && ['연출뒤에깸', '깸', '다비움', '저장', '다음단계', '이전다음', '안닿음', '두겹', '조각누르기', '화면이규칙과같음', '되돌리기', '잠들면다시', '처음부터', '새판', '빨리눌러도', '별', '키보드', '한화면'].every(k => res[k]);
  return res;
}
