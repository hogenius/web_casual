/* 솔캣 눈덩이 굴리기 봇: 기획서(tools/specs/snow.md)의 "봇이 확인할 것"을 차례로 본다.
   손가락처럼 포인터를 끌어 조종하고, 0.15초마다 한 번만 방향을 다시 정한다(사람 반응 속도 흉내) */
async T => {
  const cv = document.querySelector('#sbCv'), g = s => T.ev(s), res = {};
  const send = (type, x, y) => { const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent(type, {bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
      clientX: r.left + x / 600 * r.width, clientY: r.top + (y + 56) / 720 * r.height})); };
  const down = (x, y) => send('pointerdown', x, y), move = (x, y) => send('pointermove', x, y), up = () => send('pointerup', 0, 0);
  const pad = document.querySelector('#sbPad');
  const stick = (type, x, y) => { const r = pad.getBoundingClientRect();
    pad.dispatchEvent(new PointerEvent(type, {bubbles: true, cancelable: true, pointerId: 8, pointerType: 'touch', isPrimary: true,
      clientX: r.left + r.width / 2 + x, clientY: r.top + r.height / 2 + y})); };
  T.step(.3);

  /* 1. 시작, 눈 위에서 커지고, 지나간 자리에서는 안 커짐 */
  T.tap('#sbGo'); T.frame(); res.시작됨 = g('sb.on');
  down(300, 430); T.step(.2); move(500, 430); T.step(1); const r1 = g('sb.r'); res.커짐 = r1 > 20;
  move(320, 430); T.step(.9); const r2 = g('sb.r'); res.지나간자리 = +(r2 - r1).toFixed(1);
  /* 2. 덜 컸을 때는 자리에 닿아도 안 올라감 */
  g('sb.r=30,sb.x=300,sb.y=280,0'); g('sb.g.fill(0),0'); move(300, 220); T.step(.6); res.덜큼_안올라감 = g('sb.part') === 0 && g('sb.n') === 0;
  /* 3. 모닥불: 작아지지만 처음 크기 밑으로는 안 감 */
  g('sb.r=40,sb.x=150,sb.y=500,sb.fires=[{x:150,y:500,p:0}],0'); move(150, 500); T.step(.5); const m1 = g('sb.r'); T.step(4); const m2 = g('sb.r');
  res.불에녹음 = m1 < 40 && m2 >= 16 && m2 < 18; up();
  /* 4. 가만히 있으면 60초에 끝남 */
  g('sb.on=false,sb.over=false,0'); T.tap('#sbGo'); let s = 0; while (g('sb.on') && s < 90) { T.step(.1); s += .1; } res.가만히끝 = +s.toFixed(1);
  T.step(1.2);

  /* 스틱: 게임 화면 밑에 보이고, 밀면 그쪽으로 가고, 떼면 멈춤 */
  const pr = pad.getBoundingClientRect(), cr = cv.getBoundingClientRect(); res.스틱보임 = pr.height > 100 && pr.top >= cr.bottom && pr.bottom - cr.top <= innerHeight;
  stick('pointerdown', -90, 20); T.step(.2); const x0 = g('sb.x'), y0 = g('sb.y'); stick('pointermove', -40, 20); T.step(.5); const x1 = g('sb.x');
  res.스틱오른쪽 = x1 - x0 > 80 && Math.abs(g('sb.y') - y0) < 3; stick('pointerup', -40, 20); T.step(.6); const x2 = g('sb.x'); T.step(.5); res.스틱떼면멈춤 = Math.abs(g('sb.x') - x2) < 1;
  /* 시간 게이지와 5초 경보 */
  const red = () => +getComputedStyle(document.querySelector('#sbAlarm')).opacity;
  g('sb.t=30,0'); T.frame(); await T.shot('시간30초'); g('sb.t=5.3,0'); T.frame(); const a0 = red(); T.step(.8); const a1 = red(); await T.shot('경보');
  g('sb.t=40,0'); T.frame(); const a2 = red(); g('sb.t=.01,0'); T.step(1.2); res.경보 = a0 === 0 && a1 > .8 && a2 === 0 && red() === 0;

  /* 5. 잘하는 봇(스틱으로): 눈이 많이 남은 쪽으로, 불·햇볕은 피해서. 다 크면 자리로 */
  const play = async shots => {
    stick('pointerdown', 0, 0); T.frame(); let t = 0, next = 0; const log = [];
    while (g('sb.on') && t < 400) {
      if (t >= next) { next = t + .15;
        const p = g(`(()=>{const R=sb.r,G=sbGoal(),snow=(x,y)=>{const i=x/SBC|0,j=y/SBC|0;return x<0||y<SBTOP||x>=SBW||y>=SBH?-.5:sb.g[j*SBGW+i];};
          const risk=(x,y)=>{let k=0;for(const f of sb.fires){const d=Math.hypot(f.x-x,f.y-y);if(d<R+34)k+=14;}const u=sb.sun;if(u&&Math.hypot(u.x-x,u.y-y)<u.r+10)k+=4;return k;};
          let best=null,bs=-1e9;for(let a=0;a<24;a++){const c=Math.cos(a*.2618),s=Math.sin(a*.2618);let v=0;
            if(sb.ready){const d0=Math.hypot(SBX-sb.x,SBY-sb.y)||1;v=((SBX-sb.x)*c+(SBY-sb.y)*s)/d0*12;for(let d=20;d<=100;d+=20)v-=risk(sb.x+c*d,sb.y+s*d)*.6;}
            else{for(let d=R+8;d<=R+150;d+=12)for(const w of [-.7,0,.7])v+=snow(sb.x+c*d-s*w*R,sb.y+s*d+c*w*R)*(d<R+70?1.4:.8);
              for(let d=15;d<=105;d+=15)v-=risk(sb.x+c*d,sb.y+s*d)*.7;v+=(c*sb.dx+s*sb.dy)*2;}
            if(v>bs){bs=v;best=[c,s];}}
          return [best[0]*46,best[1]*46];})()`);
        stick('pointerup', 0, 0); stick('pointerdown', 0, 0); stick('pointermove', p[0], p[1]); }
      const n = g('sb.n'); T.frame(); t += 1 / 60; if (g('sb.n') > n) log.push(+t.toFixed(1));
      if (shots) for (const [at, name] of [[2.5, '굴리기'], [6, '머리']]) if (Math.abs(t - at) < .0084) await T.shot(name);
      if (shots && !shots.d && g('sb.done&&!sb.up&&sb.done.k>.2')) { shots.d = 1; await T.shot('완성'); }
      if (shots && !shots.s && g('sb.n') >= 4 && g('sb.r') > 34) { shots.s = 1; await T.shot('햇볕'); }
    }
    return {n: g('sb.n'), t: +t.toFixed(0), log};
  };
  const runs = []; runs.push(await play({})); await T.shot('끝');
  for (let i = 0; i < 4; i++) { T.step(1.2); runs.push(await play()); }
  res.봇눈사람 = runs.map(r => r.n); res.봇시간 = runs.map(r => r.t); res.완성시각 = runs[0].log.slice(0, 12);
  const top = Math.max(...res.봇눈사람), saved = JSON.parse(localStorage.getItem('ttanjit-lab')).snow.best; res.저장 = saved;
  res.ok = res.시작됨 && res.커짐 && res.지나간자리 < 1.5 && res.덜큼_안올라감 && res.불에녹음 && Math.abs(res.가만히끝 - 60) < .2 && res.경보 && res.스틱보임 && res.스틱오른쪽 && res.스틱떼면멈춤 && Math.min(...res.봇눈사람) >= 5 && top < 60 && saved === top;
  return res;
}
