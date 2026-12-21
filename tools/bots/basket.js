/* 솔캣 블록 바구니 봇: 기획서(tools/specs/basket.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#vbCv');
  const ev = (k, x, y, id = 1) => { const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent(k, {bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', clientX: r.left + x / 800 * r.width, clientY: r.top + y / 980 * r.height})); };
  const tapAt = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); T.frame(); };
  const front = (ci, row = 0) => g(`(()=>{const r=vbColR(${ci},${row});return [r.x+r.w/2,r.y+r.h/2];})()`);
  const trayN = () => g('vb.tray.filter(Boolean).length');
  T.step(.2);
  /* 가장 큰 판 그리기 시간(실제 시계 new Date). 맨 처음에 잰다: 헤드리스 크롬은 앞에서 많이 그린 뒤엔 밀린 그림을 그리느라 숫자가 크게 튄다. 모형 400개쯤을 한 바퀴 돌리며 60번 */
  res.그리기ms = g(`(()=>{let mx=0,i0=0;for(const mi of [0,3,5,9]){S.basket.lv=15+mi;vbNew();const t0=new Date().getTime();for(let i=0;i<60;i++){vb.yaw+=.1;vbDraw();}mx=Math.max(mx,(new Date().getTime()-t0)/60);}return +mx.toFixed(2);})()`);

  /* 판: 단계마다 모형 10개 × 30판. 블록 수, 색 수, 바구니 크기, 한 바구니씩 올리면 다 풀리는지 */
  /* 보이는 블록 고르기 한 번(vbRun 안의 vbSettle) 시간: 가장 큰 단계, 받침 칸마다 다른 색 바구니. 모형을 돌릴 때마다 다시 한다 */
  res.고르기ms = g(`(()=>{let mx=0;for(const mi of [0,3,5,9]){S.basket.lv=15+mi;vbNew();const B=vb.g.B,cols=Object.keys(B.byC).map(Number);for(let r=0;r<6;r++){vb.yaw+=1;const cam=vbCam(),on=vb.on.slice(),tray=cols.slice(0,vb.cap).map(c=>({c,need:60})),memo=new Map(),t0=new Date().getTime();
    vbSettle(B,on,tray,[],i=>{let v=memo.get(i);if(v===undefined){v=vbSeen(B,on,i,cam);memo.set(i,v);}return v;},true);mx=Math.max(mx,new Date().getTime()-t0);}}return +mx.toFixed(1);})()`);
  res.판 = g(`(()=>{const o={};for(const lv of VBLV){let bad=0,mn=1e9,mx=0,maxB=0,trap=0;for(let mi=0;mi<VBM.length;mi++)for(let r=0;r<30;r++){const p=vbGen(mi,lv),n=p.B.C.length;mn=Math.min(mn,n);mx=Math.max(mx,n);
    if(n>lv[1]*1.1||n<lv[1]*.6||new Set(p.B.C).size<3)bad++;const on=new Uint8Array(n).fill(1);for(const q of p.seq){if(q.n>lv[3])bad++;const t=[{c:q.c,need:q.n}];vbSettle(p.B,on,t);if(t[0])bad++;}
    if(on.some(v=>v))bad++;if(p.cols.flat().length!==p.seq.length||p.cap!==lv[4]||!vbCheck(p.B,p.seq,p.cols,p.cap))bad++;maxB=Math.max(maxB,p.seq.length);
    const nc=VBM[mi].c.length,full=new Uint8Array(n).fill(1);for(let i=0;i<n;i++)if(vbOpen(p.B,full,i)!==(p.B.C[i]<nc))bad++;
    trap+=p.cols.reduce((a,c)=>a+c.slice(0,3).filter(b=>b.c>=nc&&b.k>=p.seq.length/2).length,0);}
    o[lv[1]]={틀림:bad,블록:mn+'~'+mx,바구니최대:maxB,받침:lv[4],앞함정:+(trap/VBM.length/30).toFixed(1)};}return o;})()`);
  const genOk = Object.values(res.판).every(v => !v.틀림);
  /* 겉 블록 규칙: 여러 상태에서 vbTake가 고른 블록은 남아 있고 겉에 있고 그 색이다. 못 고르면 그런 블록이 없다 */
  res.겉블록 = g(`(()=>{let bad=0;for(let t=0;t<40;t++){const p=vbGen(t%VBM.length,VBLV[t%5]),B=p.B,n=B.C.length,on=new Uint8Array(n).fill(1);for(let i=0;i<n;i++)if(Math.random()<.3)on[i]=0;
    for(const c of new Set(B.C)){const i=vbTake(B,on,c),any=B.C.some((v,j)=>v===c&&on[j]&&vbOpen(B,on,j));if(i<0?any:!(on[i]&&B.C[i]===c&&vbOpen(B,on,i)))bad++;}
    const inner=[...B.C.keys()].filter(i=>B.nb[i].every(j=>j>=0));if(inner.length&&vbOpen(B,new Uint8Array(n).fill(1),inner[0]))bad++;}return bad;})()`) === 0;

  /* 처음 */
  g('S.basket.lv=1,S.basket.best=0,0'); location.hash = '#basket'; T.step(.3); g('vbNew(),0'); T.step(.5); cv.scrollIntoView({block: 'start'}); await T.shot('처음');
  res.첫판 = g('vb.g.B.mi') === 0 && g('vb.cap') === 5 && g('vb.extra') === 1;
  /* 뒤 바구니는 안 눌림, 맨 앞은 받침으로 */
  const q0 = g('vb.cols[0].length'); tapAt(...front(0, 1)); res.뒤는안눌림 = trayN() === 0 && g('vb.cols[0].length') === q0 && g('vb.fly.length') === 0;
  /* 정한 순서대로 풀기: 그 바구니 앞을 막은 바구니(함정)는 먼저 올려 둔다(vbCheck와 같은 길).
     겉에 있는데 안 보여서 못 채우면 돌려서(손 떼면 저절로 돎) 채워질 때까지 기다림 */
  let solveOk = true, turned = 0, hideMsg = true;
  /* 받침이 꽉 찼는데 다 찬 바구니가 블록을 받는 중이면 연출이 끝나 칸이 빌 때까지 기다림 */
  const waitSlot = () => { for (let w = 0; w < 60 && g('vb.tray.slice(0,vb.cap).every(Boolean)&&vb.tray.some(b=>b&&b.need<=0)'); w++) T.step(.1); };
  const tapK = k => { for (;;) { const ci = g(`vb.cols.findIndex(q=>q.some(b=>b.k===${k}))`); if (ci < 0) return true; waitSlot();
    const fk = g(`vb.cols[${ci}][0].k`); tapAt(...front(ci)); if (g('vb.stuck')) return false;
    if (g('vb.hide')) { turned++; if (!/돌려/.test(document.querySelector('#vbMsg').textContent)) hideMsg = false; for (let w = 0; w < 30 && g('vb.hide'); w++) T.step(1); }
    if (fk === k) return true; } };
  for (let k = 0; k < g('vb.g.seq.length'); k++) {
    if (!tapK(k)) { solveOk = false; break; }
    /* 첫 바구니: 규칙상 다 찼어도 블록이 다 날아올 때까지 받침 칸을 차지하고, 다 오면 칸이 빔 */
    if (k === 0) { const s0 = g('vb.tray.findIndex(b=>b&&b.k===0)'); const held = s0 >= 0 && g(`vb.tray[${s0}].need`) === 0 && g('vb.fly.length') > 0;
      for (let w = 0; w < 60 && g('vb.fly.length'); w++) T.step(.1); T.frame(); res.연출끝나야비움 = held && g(`!vb.tray[${s0}]`) && !g('vb.stuck'); }
    if (k === 2) { T.step(.15); await T.shot('모으는중'); }
    T.step(.05);
  }
  res.순서대로풀림 = solveOk && g('vb.won') && g('vb.left') === 0; res.돌려서채움 = turned; res.숨음알림 = hideMsg;
  T.step(3); res.다날아감 = g('vb.fly.length') === 0 && g('[...vb.vis].every(v=>!v)') && g('vb.done.length') === 0; await T.shot('깸');
  const sv = JSON.parse(localStorage.getItem('ttanjit-lab')).basket; res.저장 = sv.best === 1 && sv.lv === 2;
  tapAt(400, 300); T.frame(); res.다음단계 = !g('vb.won') && g('S.basket.lv') === 2 && g('vb.g.B.mi') === 1;

  /* 막힘: 담을 수 없는 바구니 5개로 받침을 채움 */
  g('vbNew(),0'); T.frame();
  g('for(let s=0;s<vb.cap;s++)vb.tray[s]={c:99,n:5,need:5,got:0,q:0,t:1,slot:s,from:vbColR(0,0)};vbRun(),0'); T.step(.3);
  const before = g('vb.cols.map(q=>q.length).join()');
  res.막힘 = g('vb.stuck') && !g('vbPick(1)') && g('vb.cols.map(q=>q.length).join()') === before; await T.shot('막힘');
  T.tap('#vbMore'); T.frame(); res.한칸더 = g('vb.cap') === g('vb.g.cap') + 1 && g('vb.extra') === 0 && !g('vb.stuck') && document.querySelector('#vbMore').disabled;
  res.여섯째칸 = g('vbPick(1)') && g('vb.cols[1].length') === g('vb.g.cols[1].length') - 1 && g('vb.tray.slice(0,vb.g.cap).every(b=>b&&b.c===99)'); T.step(.4); await T.shot('한칸더');
  /* 이전 단계: 3단계에서 누르면 2단계(2번째 모형), 깬 직후(won, lv는 이미 다음)면 방금 깬 단계, 1단계면 꺼짐 */
  { const keep = g('S.basket.lv'), keepBest = g('S.basket.best||0'); g('S.basket.lv=3;vbNew();vbPaint()'); T.frame(); T.tap('#vbPrev'); T.frame();
    const a = g('S.basket.lv') === 2 && !g('vb.won') && JSON.parse(localStorage.getItem('ttanjit-lab')).basket.lv === 2;
    g('S.basket.lv=5;vb.won=true;vbPaint()'); T.tap('#vbPrev'); T.frame(); const b = g('S.basket.lv') === 4 && !g('vb.won');
    g('S.basket.lv=1;vbNew();vbPaint()'); T.frame(); const c = g("$('#vbPrev').disabled");
    g('S.basket.best=4;S.basket.lv=2;vbNew();vbPaint()'); T.frame(); T.tap('#vbNext'); T.frame(); const d = g('S.basket.lv') === 3;
    T.tap('#vbNext'); T.frame(); const e = g('S.basket.lv') === 4; T.tap('#vbNext'); T.frame(); const f = g('S.basket.lv') === 5 && g("$('#vbNext').disabled");
    T.tap('#vbNext'); T.frame(); res.다음단계버튼 = d && e && f && g('S.basket.lv') === 5;
    res.이전단계 = a && b && c; g(`S.basket.best=${keepBest};S.basket.lv=${keep};save();vbNew();vbPaint()`); T.frame(); }
  T.tap('#vbRetry'); T.frame(); res.다시하기 = trayN() === 0 && g('vb.cap') === g('vb.g.cap') && g('vb.extra') === 1 && g('[...vb.on].every(v=>v)') && !g('vb.stuck');

  /* 끌어서 돌리기: 바구니는 안 눌림 */
  const y0 = g('vb.yaw'); ev('pointerdown', 400, 300); ev('pointermove', 450, 310); ev('pointermove', 500, 320); ev('pointerup', 500, 320); T.frame();
  res.돌리기 = Math.abs(g('vb.yaw') - y0 - 100 * .0105) < .02 && g('vb.idle') < .1 && trayN() === 0;
  /* 손 떼면 바로 천천히 돎: 0.3초 안에 움직이기 시작, 3초에 0.3~0.5라디안 */
  const y2 = g('vb.yaw'); T.step(.3); const moving = g('vb.yaw') - y2 > .005; T.step(2.7);
  const sp = g('vb.yaw') - y2; res.저절로돌기 = moving && sp > .3 && sp < .5;
  /* 바구니 위에서 시작해 끌어도 안 올라감 */
  const [fx, fy] = front(2); ev('pointerdown', fx, fy); ev('pointermove', fx + 60, fy); ev('pointerup', fx + 60, fy); T.frame(); res.끌면안올라감 = trayN() === 0;
  /* 키보드 */
  const y1 = g('vb.yaw'); T.key('ArrowLeft'); const k1 = Math.abs(g('vb.yaw') - y1 + .26) < .01; T.key('1'); T.frame();
  res.키보드 = k1 && g('vb.cols[0].length') === g('vb.g.cols[0].length') - 1;

  /* 큰 모형: 몇 개 올리고 그림, 그리는 면 수 */
  res.면수 = {};
  for (const lv of [6, 10, 15, 20]) { g(`S.basket.lv=${lv},vbNew(),0`); T.frame(); for (const ci of [0, 1, 2]) tapAt(...front(ci)); T.step(.35); await T.shot(lv + '단계');
    res.면수[lv] = g('vb.faces'); }
  const r = cv.getBoundingClientRect(), mb = document.querySelector('#vbMore').getBoundingClientRect();
  res.한화면 = mb.bottom - r.top <= innerHeight && mb.height >= 48;
  res.바구니px = Math.round(r.width * 150 / 800);
  /* (그리기 시간을 잰 뒤에: 픽셀 읽기가 뒤 그리기를 느리게 함) 보이는 블록만: 블록마다 다른 색(채널마다 16칸 간격, 경계에서 섞인 색은 버림)으로 실제 그림을 그려 화면에 보이는 블록을 센다.
     넓게(40px 이상) 보이는 블록은 vbSeen도 보임, vbSeen이 보인다는 블록은 그림에 조금이라도 보임 */
  res.보이는것만 = g(`(()=>{const c2=document.createElement('canvas');c2.width=800;c2.height=980;const x=c2.getContext('2d',{willReadFrequently:true});let miss=0,extra=0,tot=0,big=0;
    const keep=[vb.g,vb.on,vb.vis,vb.yaw,vb.pitch];
    for(let t=0;t<20;t++){const p=vbGen(t%VBM.length,VBLV[t%5]),B=p.B,n=B.C.length,on=new Uint8Array(n).fill(1);for(let i=0;i<n;i++)if(Math.random()<.25&&!B.nb[i].every(j=>j>=0))on[i]=0;
      vb.g=p;vb.on=on;vb.vis=on;vb.yaw=Math.random()*7;vb.pitch=-.17+Math.random()*.78;const V=vbView(),cam=vbCam();
      x.fillStyle='#000';x.fillRect(0,0,800,980);const ids=[];for(let i=0;i<n;i++)if(on[i])ids.push([i,V.pt(i)]);ids.sort((a,b)=>a[1][2]-b[1][2]);
      const off=vbFaceSet.map(fs=>fs.map(o=>{const r=V.rot(...o);return [r[0]*V.k,-r[1]*V.k];})),fw=VBDIR.map(q=>V.rot(...q)[2]>1e-6);
      for(const [i,[sx,sy]] of ids)for(let d=0;d<6;d++){if(!fw[d])continue;const j=B.nb[i][d];if(j>=0&&on[j])continue;const o=off[d];
        x.beginPath();x.moveTo(sx+o[0][0],sy+o[0][1]);for(let q=1;q<4;q++)x.lineTo(sx+o[q][0],sy+o[q][1]);x.closePath();x.fillStyle='rgb('+[0,4,8].map(h=>((i+1)>>h&15)*16+8).join()+')';x.fill();}
      const px=x.getImageData(0,0,800,980).data,cnt=new Map();for(let q=0;q<px.length;q+=4){if(px[q]%16!==8||px[q+1]%16!==8||px[q+2]%16!==8)continue;const id=(px[q]>>4)+(px[q+1]>>4<<4)+(px[q+2]>>4<<8)-1;if(id>=0)cnt.set(id,(cnt.get(id)||0)+1);}
      for(let i=0;i<n;i++){if(!on[i])continue;const c=cnt.get(i)||0,sn=vbSeen(B,on,i,cam);tot++;if(c>=40){big++;if(!sn)miss++;}if(sn&&!c)extra++;}}
    [vb.g,vb.on,vb.vis,vb.yaw,vb.pitch]=keep;return {넓게보임:big,놓침:miss,안보이는데봄:extra,블록:tot};})()`);
  const vs = res.보이는것만; res.보이는것만ok = vs.넓게보임 > 300 && vs.놓침 <= vs.넓게보임 * .02 && vs.안보이는데봄 <= vs.블록 * .03;
  g('S.basket.lv=1,S.basket.best=1,save(),vbNew(),0');

  res.ok = genOk && ['겉블록', '보이는것만ok', '연출끝나야비움', '숨음알림', '저절로돌기', '첫판', '뒤는안눌림', '순서대로풀림', '다날아감', '저장', '다음단계', '막힘', '한칸더', '여섯째칸', '다시하기', '이전단계', '다음단계버튼', '돌리기', '끌면안올라감', '키보드', '한화면'].every(k => res[k]) && res.그리기ms < 6;
  return res;
}
