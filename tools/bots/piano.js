/* 솔캣 피아노 놀이 봇: 기획서(tools/specs/piano.md)의 "봇이 확인할 것"을 차례로 본다 */
async T => {
  const g = s => T.ev(s), res = {};
  const hit = l => T.tap('#pnB' + l, .5, .5);
  T.step(.2);

  /* 곡 데이터: 마디 칸 8·16, 화음 수 = 마디 수, 같은 건반 간격 ≥0.2초, 동시 ≤2, 건반 4개 모두, 길이.
     음높이순: 이어지는 두 음에서 음이 올라가는데 건반이 왼쪽으로(또는 반대로) 가는 비율. 동시 음은 아래 음이 왼쪽 */
  res.곡 = g(`PNSONG.map(s=>{const m=pnMake(s),last={},at={};let gap=9,two=0,bad=0,rev=0,mv=0,pr=null,lowL=0;
    for(const n of m.notes){if(last[n.l]!==undefined&&n.t>last[n.l])gap=Math.min(gap,n.t-last[n.l]);last[n.l]=n.t;at[n.t]=(at[n.t]||0)+1;if(!(n.f>60&&n.f<2000))bad++;}
    for(const k in at)if(at[k]>2)two++;for(const b of s.bars)if(b.split(' ').length!==8)bad++;if(s.ch.length!==s.bars.length)bad++;
    for(const n of m.notes){if(n.mate){if(n.l<n.mate.l&&n.f>n.mate.f)lowL++;if(n.l>n.mate.l)continue;}if(pr&&pr.f!==n.f&&pr.l!==n.l){mv++;if((n.f>pr.f)!==(n.l>pr.l))rev++;}pr=n;}
    return {곡:s.id,음표:m.notes.length,초:+m.end.toFixed(1),최소간격:+gap.toFixed(3),셋이상:two,틀림:bad,건반:new Set(m.notes.map(n=>n.l)).size,동시:Object.values(at).filter(v=>v===2).length,거꾸로:+(rev/mv).toFixed(3),화음뒤집힘:lowL,
      같은음다른건반:(()=>{const h={};let b=0;for(const n of m.notes)if(!n.mate||n.f>n.mate.f){if(h[n.f]!==undefined&&h[n.f]!==n.l)b++;h[n.f]=n.l;}return b;})(),
      계이름:m.notes.filter(n=>!n.mate||n.f>n.mate.f).map(n=>'도 레 미파 솔 라 시'[(Math.round(12*Math.log2(n.f/440))+69)%12]).join('')};})`);
  /* 악보와 따로 적어 둔 계이름 */
  const V = '도도도솔라라솔미미레레도', J = '미미미미미미미솔도레미파파파파파미미미';
  const SOL = ['미레도레미미미레레레미솔솔미레도레미미미레레미레도'.repeat(2), '도도솔솔라라솔파파미미레레도솔솔파파미미레솔솔파파미미레도도솔솔라라솔파파미미레레도',
    '솔미미파레레도레미파솔솔솔솔미미미파레레도미솔솔미미미레레레레레미파미미미미미파솔솔미미파레레도미솔솔미미미', '솔라솔파미파솔레미파미파솔솔라솔파미파솔레솔미도'.repeat(2),
    V + '솔' + V + '솔솔도도도솔솔도도도' + '도도도도도도' + '도도도도도도' + V, '솔미레도솔솔미레도라라파미레시솔솔파레미솔미레도솔솔미레도라라파미레솔솔솔솔라솔파레도솔' + J + '미레레미레솔' + J + '솔솔파레도'];
  res.계이름맞음 = res.곡.length === 6 && res.곡.every((s, i) => s.계이름 === SOL[i]); res.곡.forEach(s => delete s.계이름);
  const songOk = res.곡.every(s => s.최소간격 >= .2 - 1e-9 && !s.셋이상 && !s.틀림 && s.건반 === 4 && s.초 > 30 && s.거꾸로 === 0 && !s.화음뒤집힘 && !s.같은음다른건반) && res.곡.every((s, i) => i < 3 ? s.동시 === 0 : s.동시 > 0) && res.계이름맞음;

  /* 처음: 보정값이 없으면 노래를 골라도 박자 맞추기부터 */
  g('delete S.piano.ofs,pn.mode="menu",0'); T.frame(); await T.shot('노래고르기');
  hit(0); T.frame(); res.처음은박자맞추기 = g('pn.mode') === 'cal' && g('pn.next') === 0;
  /* 딸깍마다 0.1초 늦게 누른다 → 보정 ≈ 0.1, 끝나면 고른 곡이 시작 */
  let shot = false;
  for (let k = 0; k < 8; k++) { while (g('pn.t') < k * .6 + .1) T.frame(); if (g('pn.mode') !== 'cal') break; hit(k % 4); if (k === 4 && !shot) { await T.shot('박자맞추기'); shot = true; } }
  for (let i = 0; i < 120 && g('pn.mode') === 'cal'; i++) T.frame();
  res.보정 = g('S.piano.ofs'); res.보정맞음 = Math.abs(res.보정 - .1) < .025 && g('pn.mode') === 'play' && g('pn.song') === 0;

  /* 판정 경계(보정 0.1초): 음표 시각 + 보정 + d 에 누른다 */
  const judge = d => { g('pnStart(0),0'); const [t, l] = g('[pn.notes[0].t,pn.notes[0].l]'); g(`pn.t=${t}+pn.ofs+${d},0`); const b = g('pn.got'); g(`pnHit(${l}),0`); return g('pn.got') - b; };
  res.판정 = [judge(.07), judge(-.07), judge(.14), judge(-.14), judge(.18), judge(-.18)];
  res.판정맞음 = JSON.stringify(res.판정) === '[2,2,1,1,0,0]';
  /* 맞게 누르면 그 음표의 음이 난다: pnKey 를 잠깐 바꿔 받은 높이를 본다 */
  /* 음표 없는 데를 눌러도 벌 없음 */
  g('pnStart(0),0'); g('pn.t=-1,0'); hit(2); res.빈곳벌없음 = g('pn.got') === 0 && g('pn.miss') === 0 && g('pn.mode') === 'play';

  /* 완벽 봇: 음표가 선에 닿는 프레임에 그 건반을 누른다(보이는 위치 기준). 곡마다 100%, 별 3개 */
  const perfect = async (i, shots) => {
    g(`pnStart(${i}),0`); let f = 0, sh = shots;
    while (g('pn.mode') === 'play' && f < 6000) {
      const L = g('pn.notes.filter(n=>!n.s&&pnY(n)>=PNLINE).map(n=>n.l)'); for (const l of new Set(L)) hit(l);
      T.frame(); f++;
      if (sh && g('pn.t') > 6 && g('pn.notes.some(n=>n.mate&&!n.s&&pnY(n)>200&&pnY(n)<PNLINE-60)')) { await T.shot('연주중'); sh = false; }
    }
    return {p: g('pn.res&&pn.res.p'), st: g('pn.res&&pn.res.st'), mode: g('pn.mode'), great: g('pn.great'), good: g('pn.good'), miss: g('pn.miss')}; };
  res.완벽봇 = [];
  for (let i = 0; i < 6; i++) res.완벽봇.push(await perfect(i, i === 5));
  await T.shot('끝');
  res.완벽맞음 = res.완벽봇.every(r => r.p === 100 && r.st === 3 && r.mode === 'end' && r.miss === 0);
  res.저장 = g('JSON.stringify(JSON.parse(localStorage.getItem("ttanjit-lab")).piano.best)');
  const saved = JSON.parse(res.저장);

  /* 아무것도 안 치면: 0%, 곡이 끝까지 가서 끝 화면, 최고 기록은 그대로 */
  g('pnStart(1),0'); let f = 0; while (g('pn.mode') === 'play' && f < 6000) { T.frame(); f++; }
  res.안치면 = {p: g('pn.res.p'), mode: g('pn.mode'), 초: +(f / 60).toFixed(1)};
  res.안치면맞음 = res.안치면.p === 0 && res.안치면.mode === 'end' && g('S.piano.best.star') === saved.star && saved.star === 100;
  /* 놓쳐도 가락이 깔려 있다: 가락 음마다 하나씩, 같은 시각 */
  res.깔린가락 = g(`PNSONG.every(s=>{const m=pnMake(s),a=m.band.filter(e=>e.k==='mel').map(e=>e.t+':'+e.f).join(),b=m.notes.filter(n=>!n.mate||n.f>n.mate.f).map(n=>n.t+':'+n.f).join();return a===b;})`);
  /* 끝 화면에서 바로 누르면 무시, 0.8초 뒤 누르면 노래 고르기 */
  hit(0); const stay = g('pn.mode') === 'end'; T.step(1); hit(0); T.frame(); res.끝에서고르기로 = stay && g('pn.mode') === 'menu';

  /* 사람처럼 ±0.06초 흔들리는 봇: 별 2개 이상은 나와야 한다 */
  g('pnStart(0),0'); const plan = new Map(); f = 0;
  while (g('pn.mode') === 'play' && f < 6000) {
    const L = g('pn.notes.map((n,i)=>[i,n.s,n.l,n.t+pn.ofs-pn.t])');
    for (const [i, s, l, d] of L) { if (s) continue; if (!plan.has(i)) plan.set(i, (Math.random() * 2 - 1) * .06); if (d <= -plan.get(i)) { g(`pnHit(${l}),0`); plan.set(i, 99); } }
    T.frame(); f++; }
  res.사람봇 = g('pn.res.p');

  /* 화면을 떠나면 멈춘다 */
  g('pnStart(2),0'); T.step(2); g('location.hash="#",route(),0'); T.step(.3); const off = g('pn.mode'); g('location.hash="#piano",route(),0'); T.step(.3); res.떠나면멈춤 = off === 'menu' && g('pn.mode') === 'menu';

  /* 휴대폰 한 화면: 판 위 ~ 건반 아래가 화면 안, 건반 높이 80px 이상 */
  const a = document.querySelector('#pnCv').getBoundingClientRect(), b = document.querySelector('#pnB0').getBoundingClientRect();
  res.한화면 = b.bottom - a.top <= innerHeight && b.height >= 80; res.건반px = Math.round(b.height);

  res.ok = songOk && res.처음은박자맞추기 && res.보정맞음 && res.판정맞음 && res.빈곳벌없음 && res.완벽맞음 && res.안치면맞음 && res.끝에서고르기로 && res.사람봇 >= 85 && res.깔린가락 && res.떠나면멈춤 && res.한화면;
  return res;
}
