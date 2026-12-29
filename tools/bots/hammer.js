/* 솔캣 뿅망치 봇: 밝은 칸에 들어온 너구리만 때려 40마리를 넘긴다. 이어서 랭킹 전체 흐름을 진짜 서버 코드로 확인한다(세 게임이 같은 코드를 쓴다) */
async T => {
  const g = s => T.ev(s), res = {}, B = [], ok = (n, v) => { res[n] = v; B.push(!!v); };
  const net = async () => { for (let i = 0; i < 3000; i++) { await fetch('/__rank/count').then(r => r.text()); if (i > 3 && !g("wrw.busy||wrw.sch?.busy||(wrw.step==='school'&&!wrw.list&&!wrw.err)")) return; } };
  const count = () => fetch('/__rank/count').then(r => r.text()).then(Number);
  const txt = () => document.querySelector('#rankDlg').innerText, on = s => { const e = document.querySelector(s); return !!e && e.offsetWidth > 0; };
  const go = d => T.tap(`#rankDlg [data-do="${d}"]`);
  const play = n => { T.tap('#hmGo'); let i = 0;
    while (i++ < 60 * 200 && g('hm.on') && g('hm.n') < n) { const s = g("(()=>{const f=hm.foes.filter(f=>Math.abs(f.x-HX)<HR-25).sort((a,b)=>Math.abs(a.x-HX)-Math.abs(b.x-HX))[0];return f?f.side:0;})()"); if (s && !g('hm.sw')) T.tap(s < 0 ? '#hmL' : '#hmR'); T.frame(); }
    const m = g('hm.n'); for (i = 0; i < 1200 && g('hm.on'); i++) T.frame(); return m; };

  /* 메인 인사말 */
  const hi = () => document.querySelector('#hiMsg').innerText, home = () => g("location.hash='',route(),0"), back = () => g("location.hash='hammer',route(),0");
  home(); ok('처음 온 날 인사', hi() === `어서와! "${g('wrNick(S.nick)')}" 재밌게 놀다가~`); await T.shot('메인');
  { const h = hi(); let d = false; for (let i = 0; i < 5; i++) { T.tap('#hiBtn'); d ||= hi() !== h; } ok('이름 바꾸기', d && JSON.stringify(JSON.parse(localStorage.getItem('ttanjit-lab')).nick) === JSON.stringify(g('S.nick'))); }
  g('hiBack=true,hiShow(),0'); ok('다시 온 날 인사', hi() === `또왔구나! "${g('wrNick(S.nick)')}" 오랜만이야.`); await T.shot('메인다시'); ok('인사말이 로고 아래에 있음', document.querySelector('#hiMsg').getBoundingClientRect().top >= document.querySelector('#v-home h1').getBoundingClientRect().bottom && getComputedStyle(document.querySelector('#hiMsg')).position === 'static'); g("hiBack=false,S.nick=[31,0,99],LANG='en',langApply(),0"); await T.shot('메인영어'); g("LANG='ko',langApply(),0"); back();
  ok('주소 없으면 버튼 없음', g("RANK.url") !== '' || !on('#wrRow-hammer button'));
  g("RANK.url='/__rank',RANK.school=true,wrBtns(),0");
  const n1 = play(40); ok('40마리', n1 >= 40); ok('바로는 안 뜸', !on('#wrOver-hammer button')); T.step(1.1); ok('올리기 버튼', on('#wrOver-hammer button')); await T.shot('끝');
  ok('안 누르면 보내지 않음', await count() === 0 && !g('!!S.rank'));

  T.tap('#wrOver-hammer button'); await T.shot('별명'); const a = document.querySelector('.wrNick').textContent; ok('메인 이름이 별명으로 이어짐', a === g('wrNick(S.nick)')); let diff = false; for (let i = 0; i < 5; i++) { go('roll'); diff ||= document.querySelector('.wrNick').textContent !== a; } ok('다시 뽑기', diff);
  go('nickok'); await T.shot('학교'); ok('별명만으로는 안 보냄', await count() === 0);
  go('e'); await T.shot('시도'); ok('시도 16곳', document.querySelectorAll('.wrReg').length === 16);
  T.tap('#rankDlg [data-reg="0"]'); await net(); const f = document.querySelector('#wrFind'); f.value = '서울'; f.dispatchEvent(new Event('input')); await T.shot('찾기'); ok('학교 찾음', document.querySelectorAll('.wrSch').length > 3);
  const hn = g('hm.on'); document.querySelector('#wrFind').dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true})); T.tap('#hmGo'); g("hm.on&&(hm.sw=null),0"); document.querySelector('#wrFind').dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true})); ok('글 쓰는 키가 게임에 안 감', !hn && !g('hm.sw')); g("hm.on&&hmDie('miss'),wrEndOf.hammer||(wrEndOf.hammer={score:" + n1 + ",ms:90000}),0");
  T.tap('#rankDlg .wrSch'); await net(); T.frame(); await T.shot('개인'); ok('1등', g('wrw.data&&wrw.data.me&&wrw.data.me.rank') === 1 && document.querySelectorAll('.wrList .mine').length === 1); ok('개인과 학교를 따로 한 번씩 보냄', await count() === 2); ok('학교에 더했다고 알림', txt().includes('더했어요')); { const L = JSON.parse(await fetch('/__rank/log').then(r => r.text())); ok('번호표와 학교를 같이 안 보냄', L.length > 0 && L.every(q => !(('uid' in q || 'nick' in q) && 'school' in q))); } ok('올린 뒤 버튼 사라짐', !g('!!wrEndOf.hammer'));

  /* 다른 친구들을 넣어 순위표를 채운다. 학교는 10판이 모여야 순위에 나온다 */
  const sc = g('S.rank.school.id'), ids = g("fetch('/schools/0.json').then(r=>r.json())"), sch = (await ids).e.map(x => x[0]).filter(x => x !== sc);
  const send = (i, s, k) => fetch('/__rank', {method: 'POST', body: JSON.stringify({t: 'score', game: 'hammer', uid: String(i).padStart(32, 'a'), nick: [i % 40, (i * 7) % 40, 1 + i], score: s, ms: 6e5})}).then(r => r.json());
  const cheer = (k, s) => fetch('/__rank', {method: 'POST', body: JSON.stringify({t: 'cheer', game: 'hammer', school: k, score: s, ms: 6e5})}).then(r => r.json());
  T.tap('#rankDlg [data-tab="e"]'); await net(); T.frame(); ok('10판 전에는 숨김', txt().includes('9판이 더')); await T.shot('혼자');
  for (let i = 1; i <= 12; i++) { await send(i, 200 + i * 9); await cheer(i < 10 ? sc : sch[0], 20); }
  for (let i = 0; i < 12; i++) for (let k = 0; k < 10; k++) await cheer(sch[i], 60 + i);
  go('close'); T.tap('#wrRow-hammer button'); await net(); T.frame(); await T.shot('밀려남'); ok('상위 10명 + 나', document.querySelectorAll('.wrList li').length === 11 && g('wrw.data.me.rank') === 13);
  T.tap('#rankDlg [data-tab="e"]'); await net(); T.frame(); await T.shot('학교순위'); ok('상위 10곳 + 우리 학교', document.querySelectorAll('.wrList li').length === 11 && document.querySelectorAll('.wrList .mine').length === 1 && !txt().includes('더 모이면')); T.tap('#rankDlg [data-tab="m"]'); ok('중학교는 비어 있음', txt().includes('아직 순위에 나온 학교가 없어요')); T.tap('#rankDlg [data-tab="me"]');

  go('renick'); go('roll'); const nn = document.querySelector('.wrNick').textContent; go('nickok'); await net(); T.frame(); ok('별명 바꾸기', txt().includes(nn)); go('close'); home(); ok('별명을 바꾸면 메인도 바뀜', hi().includes(nn)); { const n = await count(); for (let i = 0; i < 4; i++) T.tap('#hiBtn'); T.step(1.7); await net(); ok('메인에서 바꾸면 순위표도 바뀜(마지막 한 번만 보냄)', await count() === n + 1); } back(); T.tap('#wrRow-hammer button'); await net(); T.frame(); ok('순위표에 새 이름', document.querySelector('.wrList .mine').innerText.includes(g('wrNick(S.nick)')));
  go('reschool'); go('noschool'); await net(); ok('학교 빼기', !g('!!S.rank.school') && txt().includes('안 골랐어요'));
  go('reschool'); go('m'); T.tap('#rankDlg [data-reg="3"]'); await net(); { const f = document.querySelector('#wrFind'); f.value = '중'; f.dispatchEvent(new Event('input')); } T.tap('#rankDlg .wrSch'); await net(); T.frame(); ok('학교 다시 고르기', g('S.rank.school.lv') === 'm' && txt().includes(g('S.rank.school.name'))); await T.shot('바꿈');
  ok('저장됨', JSON.parse(localStorage.getItem('ttanjit-lab')).rank.uid.length === 32);

  go('close'); g("RANK.url='/__rank/down',0"); play(3); T.step(1.1); T.tap('#wrOver-hammer button'); await net(); T.frame(); ok('서버 고장', txt().includes('연결하지 못했어요') && g('!!wrEndOf.hammer')); await T.shot('고장'); g("RANK.url='/__rank',0"); go('again'); await net(); ok('다시 하기로 올라감', !g('!!wrEndOf.hammer') && g('!wrw.err'));
  go('del'); await T.shot('지우기'); go('delok'); await net(); ok('모두 지움', !g('!!S.rank') && !g('wrw.data.me')); go('close'); T.tap('#hmGo'); T.frame(); ok('게임은 계속됨', g('hm.on'));

  /* 다른 두 게임도 점수와 시간을 제대로 넘기나 */
  g("RANK.url='/__rank',S.rank={uid:'c'.repeat(32),nick:[1,2,3],school:null,asked:true},0");
  for (const [k, st] of [['run', "rnStart(),rn.t=30,rn.dist=30000,rnDie({k:'pot'}),0"], ['rocket', "rkStart(),rk.fuel=100,rkLaunch(),rk.t+=30,rk.m=3000,rkDie('met'),0"]]) { g(st); T.step(1.1); const e = g('wrEndOf.' + k); g(`wrOpen('${k}',true),0`); await net(); ok(k, e && Math.abs(e.ms - 30000) < 200 && g('wrw.data.me.score') === e.score); go('close'); }
  return {ok: B.every(Boolean), ...res, 못한것: Object.keys(res).filter(k => !res[k])};
}
