/* 젤리 쌓기 봇: 조작(판·버튼·키보드), 줄 먹기·연쇄·냠냠 찬스 규칙, 잘하는 봇과 아무렇게나 놓는 봇의 한 판 */
async T => {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); }, ev = T.ev;
  const until = (f, s = 8) => { for (let i = 0; i < s * 60 && !f(); i++) T.frame(); return f(); };
  const play = () => until(() => ['play', 'over'].includes(ev('jl.ph')));
  const put = (rows, piece, col, x) => ev(`(()=>{const r=${JSON.stringify(rows)};jl.g.fill(0);r.forEach((s,i)=>[...s].forEach((c,j)=>{jl.g[(14-r.length+i)*10+j]=+c;}));
    Object.assign(jl.p,{c:${JSON.stringify(piece)},col:${col},x:${x},y:-2});jl.lock=0;jl.low=-2;return 1;})()`);
  const cv = (type, x, y) => ev(`(()=>{const r=jlCv.getBoundingClientRect();jlCv.dispatchEvent(new PointerEvent('${type}',{bubbles:true,cancelable:true,pointerId:5,pointerType:'touch',clientX:r.left+r.width*${x},clientY:r.top+r.height*${y}}));return 1;})()`);
  T.step(1.2); T.tap('#jlGo'); T.frame(); ok('시작', ev('jl.ph') === 'play');

  /* 조작 */
  const X = () => ev('jl.p.x'), C = () => ev('JSON.stringify(jl.p.c)');
  ev('Object.assign(jl.p,{c:[[0,0],[0,1],[1,1]],x:4,y:0}),1');
  let a = X(); T.tap('#jlL'); ok('왼쪽 버튼', X() === a - 1); T.tap('#jlR'); ok('오른쪽 버튼', X() === a);
  T.key('ArrowLeft'); ok('왼쪽 키', X() === a - 1); T.key('ArrowRight'); ok('오른쪽 키', X() === a);
  let c = C(); T.tap('#jlT'); ok('돌리기 버튼', C() !== c); c = C(); T.key('ArrowUp'); ok('돌리기 키', C() !== c); c = C(); T.tap('#jlCv', .5, .5); ok('톡 눌러 돌리기', C() !== c);
  /* ㄴ 모양(왼쪽 위·왼쪽 아래·오른쪽 아래)을 시계 반대로 돌리면 모서리가 왼쪽 아래에서 오른쪽 아래로 간다 */
  ev('Object.assign(jl.p,{c:[[0,0],[0,1],[1,1]],x:4,y:0}),1'); T.tap('#jlT'); ok('시계 반대 방향', ev('[...jl.p.c].map(String).sort().join(" ")') === '0,1 1,0 1,1');
  a = X(); cv('pointerdown', .5, .5); cv('pointermove', .6, .5); cv('pointermove', .7, .5); cv('pointerup', .7, .5); ok('끌어 옮기기', X() > a); c = C(); ok('끌 때 안 돌아감', C() === c);
  a = ev('jl.p.y'); T.key('ArrowDown'); ok('아래 키', ev('jl.p.y') === a + 1);
  let n = ev('jl.num'); cv('pointerdown', .5, .4); T.frame(); cv('pointermove', .5, .6); cv('pointerup', .5, .6); play(); ok('휙 내리기', ev('jl.num') === n + 1);
  /* 내리기 버튼: 한 번 = 한 칸, 꾹 = 바닥까지 쭉, 다음 젤리는 안 밀어 내림 */
  const btn = t => ev(`(()=>{jlD_=document.querySelector('#jlD');jlD_.dispatchEvent(new PointerEvent('${t}',{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch'}));return 1;})()`.replaceAll('jlD_=', 'const jlD_='));
  ev('jl.g.fill(0),Object.assign(jl.p,{c:[[0,0],[1,0]],x:4,y:0}),jl.low=0,jl.tick=0,1'); T.tap('#jlD'); ok('내리기 한 칸', ev('jl.p.y') === 1); T.step(.3); ok('떼면 멈춤', ev('jl.p.y') === 1);
  n = ev('jl.num'); btn('pointerdown'); T.step(.85); ok('꾹 누르면 바닥까지', ev('jl.num') === n && ev('jl.p.y') === 13);
  until(() => ev('jl.num') > n && ev('jl.ph') === 'play'); T.step(.5); ok('다음 젤리는 그대로', ev('jl.num') === n + 1 && ev('jl.p.y') <= 1); btn('pointerup'); n = ev('jl.num'); T.key(' '); play(); ok('스페이스', ev('jl.num') === n + 1);
  n = ev('jl.num'); ok('가만두면 저절로 쌓임', until(() => ev('jl.num') > n, 15));

  /* 규칙: 한 줄 = 100점 */
  ev('jl.score=jl.lines=jl.yum=0,1'); put(['1111111100'], [[0, 0], [1, 0]], 2, 8); T.key(' '); ok('먹는 중', ev('jl.ph') === 'eat'); play();
  ok('한 줄 100점', ev('jl.score') === 100 && ev('jl.lines') === 1 && ev('jl.g.every(v=>!v)'));
  /* 연쇄: 줄이 사라지면 오른쪽에 걸려 있던 덩어리가 떨어져 아랫줄 빈칸을 채운다 */
  ev('jl.score=jl.lines=0,1'); put(['0000000030', '1111111100', '2222222202'], [[0, 0], [1, 0]], 4, 8);
  ev('jl.g[118]=0;jl.g[119]=0;1'); put(['0000000003', '4444444403', '2222222220'], [[0, 0]], 1, 8); T.key(' ');
  T.step(.2); await T.shot('먹는중'); play();
  const ch = [ev('jl.score'), ev('jl.lines'), ev('jl.chain')]; ok('연쇄 100+200점 ' + ch, ch[0] === 300 && ch[1] === 2 && ch[2] === 2);
  /* 냠냠 찬스: 8줄째에 생기고 아래 두 줄을 먹는다. 내려오던 젤리는 그대로 */
  ev('jl.lines=7;jl.yum=0;1'); put(['1111111100'], [[0, 0], [1, 0]], 2, 8); T.key(' '); play(); ok('8줄째 찬스', ev('jl.yum') === 1);
  put(['1000000000', '1200000000', '2210000000'], [[0, 0], [1, 0]], 3, 4); n = ev('jl.num'); T.tap('#jlYum'); play();
  ok('찬스가 두 줄 먹음', ev('jl.yum') === 0 && ev('jl.g.filter(v=>v).length') === 1 && ev('jl.g[130]') === 1 && ev('jl.num') === n);

  /* 한 판. smart: 놓을 자리를 모두 견주어 본다 / 아니면 아무렇게나. 실제 떨어지는 시간 안에 놓을 수 있는지 보려고 한 번에 한 칸씩 움직인다 */
  const pick = smart => ev(`(()=>{const p=jl.p;let best=null,c=p.c;for(let r=0;r<4;r++){const [w]=jlSize(c);for(let x=0;x<=10-w;x++){let y=-3;if(!jlFits(jl.g,c,x,y))continue;while(jlFits(jl.g,c,x,y+1))y++;
      if(!${smart}){const s=Math.random();if(!best||s>best.s)best={s,r,x};continue;}
      const g=[...jl.g];let s=0;for(const [a,b] of c)if(y+b<0)s-=500;else g[(y+b)*10+x+a]=p.col;
      for(let f;(f=jlFullRows(g)).length;){s+=f.length*12;for(const q of f)for(let i=0;i<10;i++)g[q*10+i]=0;const ids=jlLumps(g);while(jlFallStep(g,ids));}
      let pv=0;for(let i=0;i<10;i++){let top=14;for(let j=0;j<14;j++){if(g[j*10+i]){if(top===14)top=j;}else if(top<14)s-=7;}const h=14-top;s-=h*1.1+(h>9?h*3:0);if(i)s-=Math.abs(h-pv)*.9;pv=h;}
      if(!best||s>best.s)best={s,r,x};}c=jlRot(c);}return best;})()`);
  const game = async (smart, secs, maxLines, slow = 0) => { /* slow: 젤리마다 생각하는 초. 이때는 일곱에 하나를 아무 데나 놓는다 */
    T.step(1); T.tap('#jlGo'); let f = 0, float = false, chain = 0, shot = false;
    while (f < secs * 60 && ev('jl.ph') !== 'over' && ev('jl.lines') < maxLines) {
      if (ev('jl.ph') !== 'play') { chain = Math.max(chain, ev('jl.chain')); T.frame(); f++; continue; }
      if (ev('(()=>{const g=[...jl.g];return !!jlFallStep(g,jlLumps(g));})()')) float = true;
      if (smart && ev('jl.yum') && ev('jl.g.slice(0,80).some(v=>v)')) { T.tap('#jlYum'); continue; }
      const b = pick(smart && !(slow && Math.random() < 1 / 7)), now = ev('jl.num'); if (!b) { T.key(' '); continue; }
      for (let k = 0; k < slow * 60 && ev('jl.num') === now && ev('jl.ph') === 'play'; k++) { T.frame(); f++; }
      const num = ev('jl.num'); if (num !== now || ev('jl.ph') !== 'play') continue;
      for (let i = 0; i < b.r; i++) { T.key('ArrowUp'); for (let k = 0; k < 8; k++) T.frame(); f += 8; }
      for (let i = 0; i < 12 && ev('jl.num') === num && ev('jl.ph') === 'play' && X() !== b.x; i++) { T.key(X() < b.x ? 'ArrowRight' : 'ArrowLeft'); for (let k = 0; k < 6; k++) T.frame(); f += 6; }
      if (ev('jl.num') === num) T.key(' ');
      if (smart && !shot && ev('jl.lines') >= 22) { shot = true; await T.shot('22줄'); }
      T.frame(); f++;
    }
    return {줄: ev('jl.lines'), 점수: ev('jl.score'), 초당: ev('Math.round(jl.score/jl.all)'), 초: Math.round(f / 60), 연쇄: chain, 끝: ev('jl.ph') === 'over', float};
  };
  const good = []; for (let i = 0; i < 3; i++) good.push(await game(true, 600, 100));
  const mid = []; for (let i = 0; i < 4; i++) mid.push(await game(true, 600, 200, 1));
  const rnd = []; for (let i = 0; i < 5; i++) rnd.push(await game(false, 120, 999));
  T.step(.6); await T.shot('끝');
  ok('잘하는 봇 30줄', good.every(g => g.줄 >= 30)); ok('아무렇게나 2분 안에 끝', rnd.every(g => g.끝)); ok('떠 있는 덩어리', ![...good, ...rnd].some(g => g.float));
  ok('최고 기록 저장', ev('S.jelly.best') >= Math.max(...rnd.map(g => g.점수)) && JSON.parse(localStorage.getItem('ttanjit-lab')).jelly.best === ev('S.jelly.best'));
  ok('초당 점수가 서버 한도(200)의 절반 아래', good.every(g => g.초당 > 0 && g.초당 < 100));
  bad.push(...await T.rank('jelly', async () => { T.step(1); T.tap('#jlGo'); T.frame(); put(['1111111100'], [[0, 0], [1, 0]], 2, 8); T.key(' '); for (let i = 0; i < 9000 && ev('jl.ph') !== 'over'; i++) { if (i % 20 === 0) T.key(' '); T.frame(); } }, 'jl.score', 'jl.all'));
  return {ok: !bad.length, 안됨: bad.join(', ') || '없음', 잘하는봇: JSON.stringify(good), 보통봇: JSON.stringify(mid), 아무렇게나: JSON.stringify(rnd)};
}
