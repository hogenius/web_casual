/* 솔캣 뿅망치 봇: 밝은 칸에 들어온 너구리만 때려 40마리를 넘긴다. 이어서 랭킹 전체 흐름을 진짜 서버 코드로 확인한다(세 게임이 같은 코드를 쓴다) */
async T => {
  const g = s => T.ev(s), res = {}, B = [], ok = (n, v) => { res[n] = v; B.push(!!v); };
  const net = async () => { for (let i = 0; i < 3000; i++) { await fetch('/__rank/count').then(r => r.text()); if (i > 3 && !g("wrw.busy||wrw.sch?.busy||(wrw.step==='school'&&!wrw.list&&!wrw.err)")) return; } };
  /* 메인 카드의 1위 조회(first)는 아무 정보도 안 담으므로 빼고 센다. 정말 비었는지는 아래에서 따로 본다 */
  const count = () => fetch('/__rank/log').then(r => r.json()).then(l => l.filter(x => x.t !== 'first').length);
  const txt = () => document.querySelector('#rankDlg').innerText, on = s => { const e = document.querySelector(s); return !!e && e.offsetWidth > 0; };
  const go = d => T.tap(`#rankDlg [data-do="${d}"]`);
  const play = n => { T.tap('#hmGo'); let i = 0;
    while (i++ < 60 * 200 && g('hm.on') && g('hm.n') < n) { const s = g("(()=>{const f=hm.foes.filter(f=>Math.abs(f.x-HX)<HR-25).sort((a,b)=>Math.abs(a.x-HX)-Math.abs(b.x-HX))[0];return f?f.side:0;})()"); if (s && !g('hm.sw')) T.tap(s < 0 ? '#hmL' : '#hmR'); T.frame(); }
    const m = g('hm.n'); for (i = 0; i < 1200 && g('hm.on'); i++) T.frame(); return m; };

  /* 메인 인사말 */
  const hi = () => document.querySelector('#hiMsg').innerText, home = () => g("location.hash='',route(),0"), back = () => g("location.hash='hammer',route(),0");
  const one = s => s.replace(/\s+/g, ' ').trim(), said = () => { const [k, i] = g('hiNow'); return one(g(`HI['${k}'][${i}][0]`).replace('@', `"${g('wrNick(S.nick)')}"`)); };
  ok('맨 처음 인사', g("HI.first[0][0]") === '어서와! @ 재밌게 놀다가~' && g("HI.back[0][0]") === '또왔구나! @ 오랜만이야.');
  g("RANK.url='/__rank',wrBtns(),0"); home(); await T.shot('메인'); ok('메인 위 버튼이 한 줄에', (() => { const r = ['#hiBtn', '#hiRank', '#langBtn'].map(q => document.querySelector(q).getBoundingClientRect()); return r[1].width > 0 && r[0].right < r[1].left && r[1].right < r[2].left && Math.abs(r[0].top - r[2].top) < 3; })()); { const h = hi(), n0 = g('JSON.stringify(S.nick)'); T.tap('#hiBtn'); ok('이름 바꾸기', hi() !== h && g('JSON.stringify(S.nick)') !== n0 && g('hiNow[0]') === 'name' && one(hi()) === said() && JSON.stringify(JSON.parse(localStorage.getItem('ttanjit-lab')).nick) === g('JSON.stringify(S.nick)')); }
  ok('인사말이 로고 아래에 있음', document.querySelector('#hiMsg').getBoundingClientRect().top >= document.querySelector('#v-home h1').getBoundingClientRect().bottom); await T.shot('메인이름');
  /* 메인에 들어올 때마다 바뀌고 최근 30개는 안 나온다 */
  { const seen = []; let rep = 0; for (let i = 0; i < 60; i++) { home(); const k = g("hiNow.join('')"); if (seen.slice(-29).includes(k)) rep++; seen.push(k); } ok('가까이 겹치지 않음', rep === 0); res.본말 = new Set(seen).size; }
  /* 날짜와 시각에 맞는 묶음 */
  { const at = (...d) => g(`hiSets(new Date(${d.join(',')})).join(' ')`); ok('때에 맞는 말', at(2027, 0, 1, 8).includes('morning d5 winter newyear') && at(2027, 4, 5, 12).includes('noon d3 spring kids') && at(2027, 6, 4, 15).includes('afternoon d0 summer') && at(2026, 11, 25, 19).includes('evening d5 winter xmas') && at(2027, 9, 9, 23).includes('night d6 autumn hangul') && at(2027, 2, 10, 3).includes('night')); }
  /* 모든 말을 가장 긴 이름으로 그려 본다: 넘치지 않고 세 줄 안, @ 하나, 조사 없음 */
  { const H = g('HI'), was = g('S.nick'), bad = []; let n = 0, two = 0; const box = document.querySelector('#hiMsg'), uniq = new Set();
    for (const en of [0, 1]) { g(`LANG='${en ? 'en' : 'ko'}',S.nick=${en ? '[39,10,99]' : '[11,34,99]'},0`);
      for (const k in H) H[k].forEach((l, i) => { n++; g(`hiNow=['${k}',${i}],hiShow(),0`); const t = l[en] || '', inn = box.querySelector('.hiIn'), lines = Math.round(inn.getBoundingClientRect().height / parseFloat(getComputedStyle(box).lineHeight)); if (lines > 2) two++;
        if (l.length !== 2 || t.split('@').length !== 2 || uniq.has(t) || box.scrollWidth > box.clientWidth + 1 || lines > 3 || (!en && /@[가-힣]/.test(t)) || (en && /[가-힣]/.test(t))) bad.push(k + i + ':' + lines + ':' + t); uniq.add(t); }); }
    g(`LANG='ko',S.nick=${JSON.stringify(was)},langApply(),0`); ok('모든 인사말 모양', bad.length === 0); res.인사말 = n / 2; res.세줄 = two; res.나쁜말 = bad.slice(0, 12); }
  g("LANG='en',hiNow=['winter',2],langApply(),0"); await T.shot('메인영어'); g("LANG='ko',hiNow=['winter',2],S.nick=[11,34,99],langApply(),0"); await T.shot('메인긴말'); back();
  g("RANK.url='',wrBtns(),0"); ok('주소 없으면 메인 버튼 없음', !on('#hiRank'));
  ok('주소 없으면 버튼 없음', g("RANK.url") !== '' || !on('#wrRow-hammer button'));
  g("RANK.url='/__rank',RANK.school=true,wrBtns(),0");
  /* 켜고 끄는 버튼은 모두 스위치: 누르면 바뀌고 다시 누르면 돌아온다 */
  { const sw = [...document.querySelectorAll('[data-snd],#bMode,#bSnd,#cmHelp,.wrSw')], st = b => b.getAttribute('aria-checked'), bad = sw.filter(b => { const a = st(b); b.click(); const c = st(b); b.click(); return b.getAttribute('role') !== 'switch' || !['true', 'false'].includes(a) || a === c || st(b) !== a || /켜짐|꺼짐/.test(b.textContent); });
    res['스위치'] = sw.length; ok('스위치 모두 바뀜', sw.length > 40 && !bad.length); ok('켜짐·꺼짐 글자 버튼 없음', ![...document.querySelectorAll('button')].some(b => /(켜짐|꺼짐)$/.test(b.textContent.trim()))); }
  ok('안내와 끄기', document.querySelector('#wrRow-hammer .wrAuto').innerText.includes(g('wrNick(S.nick)'))); T.tap('#wrRow-hammer .wrSw'); ok('끔', g('S.rankOff===true') && document.querySelector('#wrRow-hammer .wrAuto').innerText.includes('않아요'));
  /* 꺼 둔 사람: 버튼을 눌러야만 올라간다 */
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

  go('renick'); go('roll'); const nn = document.querySelector('.wrNick').textContent; go('nickok'); await net(); T.frame(); ok('별명 바꾸기', txt().includes(nn)); go('close'); home(); ok('별명을 바꾸면 메인도 바뀜', hi().includes(nn)); { const mes = () => fetch('/__rank/log').then(r => r.json()).then(l => l.filter(x => x.t === 'me').length), n = await mes(); for (let i = 0; i < 4; i++) T.tap('#hiBtn'); T.step(1.7); await net(); ok('메인에서 바꾸면 순위표도 바뀜(마지막 한 번만 보냄)', await mes() === n + 1); } back(); T.tap('#wrRow-hammer button'); await net(); T.frame(); ok('순위표에 새 이름', document.querySelector('.wrList .mine').innerText.includes(g('wrNick(S.nick)')));
  /* 메인의 랭킹 보기: 게임을 바꿔 가며 보고, 그 게임으로 간다 */
  go('close');
  /* 메인 카드의 1위: 개인과 학교 한 줄씩, 응답 그대로, 보낼 때 아무 정보도 없음, 날짜 글자 없음 */
  const chips = q => [...document.querySelectorAll(`.card[href="#${q}"] .t1`)].map(e => e.innerText.replace(/\s+/g, ' '));
  g('wrf.at=0,0'); home(); await net(); T.frame(); { const f = g('wrf.d.hammer'), c = chips('hammer'); document.querySelector('.card[href="#hammer"]').scrollIntoView({block: 'center'}); await T.shot('메인1위');
    ok('카드에 개인·학교 1위', c.length === 2 && c[0].includes(g('wrNick(wrf.d.hammer.p.nick)')) && c[0].includes(g(`WRGAME.hammer(${f.p.score})`)) && c[1].includes(g(`WRGAME.hammer(${f.s.score})`)));
    ok('1위가 없는 게임은 그대로', chips('rocket').length === 0 && !document.querySelector('.card[href="#rocket"].ranked')); ok('출시일 글자 없음', !/출시/.test(document.querySelector('#v-home .grid').innerText) && document.querySelectorAll('#v-home .card[data-date]').length === document.querySelectorAll('#v-home .card').length);
    ok('1위를 부를 때 정보를 안 보냄', (await fetch('/__rank/log').then(r => r.json())).filter(x => x.t === 'first').every(x => Object.keys(x).length === 1)); }
  /* 아래 탭 */
  const cur = () => document.querySelector('.tabs [aria-current]')?.id; ok('메인에 탭', on('#tabs') && cur() === 'tabHome' && !document.querySelector('.ftCoffee'));
  T.tap('#hiRank'); g('route(),0'); await net(); T.frame(); await T.shot('메인랭킹'); ok('랭킹 탭 화면', cur() === 'tabRank' && !on('#v-home') && !document.querySelector('#rankDlg').matches(':modal') && !on('#rankDlg .wrX')); ok('메인에서 랭킹 보기', on('#rankDlg .wrGames') && document.querySelectorAll('.wrList .mine').length === 1);
  T.tap('#rankDlg [data-game="rocket"]'); await net(); T.frame(); ok('다른 게임 순위', txt().includes('솔캣 로켓') && g('wrw.data.top.length') === 0); await T.shot('메인랭킹로켓');
  T.tap('#rankDlg [data-game="hammer"]'); await net(); T.frame(); go('play'); g('route(),0'); ok('이 게임 하러 가기', location.hash === '#hammer' && !g('wrDlg.open') && on('#hmGo')); ok('게임에는 탭 없음', !on('#tabs')); await T.shot('메인버튼'); T.tap('#wrRow-hammer button'); await net(); T.frame(); ok('게임 안에서는 가기 버튼 없음', !on('#rankDlg [data-do="play"]') && document.querySelector('#rankDlg').matches(':modal')); go('close'); g("location.hash='ranking',route(),0"); await net(); home(); T.frame(); ok('메인으로 돌아오면 순위 창이 닫힘', !g('wrDlg.open') && cur() === 'tabHome'); back(); T.tap('#wrRow-hammer button'); await net(); T.frame();
  go('reschool'); go('noschool'); await net(); ok('학교 빼기', !g('!!S.rank.school') && txt().includes('안 골랐어요'));
  go('reschool'); go('m'); T.tap('#rankDlg [data-reg="3"]'); await net(); { const f = document.querySelector('#wrFind'); f.value = '중'; f.dispatchEvent(new Event('input')); } T.tap('#rankDlg .wrSch'); await net(); T.frame(); ok('학교 다시 고르기', g('S.rank.school.lv') === 'm' && txt().includes(g('S.rank.school.name'))); await T.shot('바꿈');
  ok('저장됨', JSON.parse(localStorage.getItem('ttanjit-lab')).rank.uid.length === 32);

  go('close'); g("RANK.url='/__rank/down',0"); play(3); T.step(1.1); T.tap('#wrOver-hammer button'); await net(); T.frame(); ok('서버 고장', txt().includes('연결하지 못했어요') && g('!!wrEndOf.hammer')); await T.shot('고장'); g("RANK.url='/__rank',0"); go('again'); await net(); ok('다시 하기로 올라감', !g('!!wrEndOf.hammer') && g('!wrw.err'));
  go('del'); await T.shot('지우기'); go('delok'); await net(); ok('모두 지움', !g('!!S.rank') && !g('wrw.data.me')); go('close'); T.tap('#hmGo'); T.frame(); ok('게임은 계속됨', g('hm.on'));

  /* 다른 두 게임도 점수와 시간을 제대로 넘기나 */
  g("RANK.url='/__rank',S.rank={uid:'c'.repeat(32),nick:[1,2,3],school:null,asked:true},0");
  for (const [k, st] of [['run', "rnStart(),rn.t=30,rn.dist=30000,rnDie({k:'pot'}),0"], ['rocket', "rkStart(),rk.fuel=100,rkLaunch(),rk.t+=30,rk.m=3000,rkDie('met'),0"]]) { g(st); T.step(1.1); const e = g('wrEndOf.' + k); g(`wrOpen('${k}',true),0`); await net(); ok(k, e && Math.abs(e.ms - 30000) < 200 && g('wrw.data.me.score') === e.score); go('close'); }

  /* 남이 먼저 쓰는 별명: 처음 올릴 때, 별명을 바꿀 때, 메인에서 바꿀 때 */
  const own = (c, k) => fetch('/__rank', {method: 'POST', body: JSON.stringify({t: 'me', uid: c.repeat(32), nick: k})}).then(r => r.json()), mine = () => document.querySelector('.wrNick').textContent;
  back(); g("delete S.rank,S.nick=[11,34,99],0"); await own('d', [11, 34, 99]); play(3); T.step(1.1); const sc0 = g('wrEndOf.hammer.score'); T.tap('#wrOver-hammer button'); go('nickok'); go('noschool'); await net(); T.frame(); await T.shot('별명겹침');
  ok('겹치면 다시 뽑아 물음', txt().includes('다른 친구가 먼저 쓰고') && mine() !== g('wrNick([11,34,99])') && g('wrEndOf.hammer.score') === sc0); const n2 = mine(); go('nickok'); await net(); T.frame(); ok('새 별명으로 올라감', g('wrw.data.me.score') === sc0 && document.querySelector('.wrList .mine').innerText.includes(n2) && g('wrNick(S.nick)') === n2 && !g('!!wrEndOf.hammer'));
  go('renick'); ok('새로 열면 겹침 안내 없음', !txt().includes('먼저 쓰고')); go('roll'); await own('e', g('wrw.nick')); go('nickok'); await net(); T.frame(); ok('바꿀 때 겹치면 옛 별명 그대로', txt().includes('다른 친구가 먼저 쓰고') && g('wrNick(S.nick)') === n2); g("LANG='en',langApply(),0"); await T.shot('별명겹침영어'); g("LANG='ko',langApply(),0"); go('close');
  home(); T.tap('#hiBtn'); const n3 = g('JSON.stringify(S.nick)'); await own('f', JSON.parse(n3)); T.step(1.7); await net(); ok('메인에서 겹치면 다시 뽑음', g('JSON.stringify(S.nick)') !== n3 && g('JSON.stringify(S.rank.nick)===JSON.stringify(S.nick)') && one(hi()) === said()); back(); T.tap('#wrRow-hammer button'); await net(); T.frame(); ok('순위표도 그 이름', document.querySelector('.wrList .mine').innerText.includes(g('wrNick(S.nick)'))); go('close');
  /* 저절로 올리기(기본값) */
  const log = () => fetch('/__rank/log').then(r => r.json()).then(l => l.filter(x => x.t !== 'first')), sent = async () => { for (let i = 0; i < 300 && (g('!!wrDone.hammer?.busy') || i < 4); i++) await fetch('/__rank/count').then(r => r.text()); T.frame(); }, over = () => document.querySelector('#wrOver-hammer button').innerText;
  g("delete S.rank,S.rankOff=false,S.nick=[21,22,33],wrLast=null,wrBtns(),0"); await own('b', [21, 22, 33]); let c0 = (await log()).length; play(4); const s1 = g('hm.n'); await sent();
  ok('끝나자마자 안 가림', !on('#wrOver-hammer button')); T.step(1.1); { const L = (await log()).slice(c0), rk = g('wrDone.hammer.rank'); ok('누르지 않아도 올라감', L.length === 2 && L[0].t === 'score' && L[1].score === s1 && L.every(q => !('school' in q)) && rk > 0 && over().includes(rk + '위')); ok('겹친 이름은 저절로 새로 뽑음', g('wrNick(S.nick)') !== g('wrNick([21,22,33])') && L[1].nick.join() === g('S.nick.join()')); } await T.shot('저절로');
  T.tap('#wrOver-hammer button'); await net(); T.frame(); ok('누르면 순위표', document.querySelectorAll('.wrList .mine').length === 1 && on('#rankDlg [data-do="reschool"]')); await T.shot('저절로순위');
  c0 = (await log()).length; go('reschool'); go('e'); T.tap('#rankDlg [data-reg="0"]'); await net(); { const f = document.querySelector('#wrFind'); f.value = '서울'; f.dispatchEvent(new Event('input')); } T.tap('#rankDlg .wrSch'); await net(); T.frame();
  { const L = (await log()).slice(c0).filter(x => x.t === 'cheer'); ok('학교를 고르면 방금 판을 한 번 더함', L.length === 1 && L[0].score === s1 && !('uid' in L[0]) && txt().includes('더했어요')); } go('close');
  c0 = (await log()).length; play(3); await sent(); await net(); { const L = (await log()).slice(c0); ok('다음 판부터 학교도 저절로', L.map(x => x.t).join() === 'score,cheer' && !('school' in L[0]) && !('uid' in L[1])); }
  g("RANK.url='/__rank/down',0"); play(3); await sent(); T.step(1.1); ok('못 올리면 다시 올리기', over().includes('다시 올리기')); g("RANK.url='/__rank',0"); T.tap('#wrOver-hammer button'); await sent(); ok('다시 올림', over().includes('위') && !g('!!wrEndOf.hammer'));
  T.tap('#wrRow-hammer button'); await net(); T.frame(); go('del'); go('delok'); await net(); go('close'); ok('지우면 같이 꺼짐', g('S.rankOff===true') && !g('!!S.rank')); c0 = (await log()).length; play(3); T.step(1.1); await net(); ok('끄면 안 올라감', (await log()).length === c0 && over().includes('랭킹에 올리기')); T.tap('#wrRow-hammer .wrSw'); ok('다시 켜기', g('S.rankOff===false') && JSON.parse(localStorage.getItem('ttanjit-lab')).rankOff === false);
  return {ok: B.every(Boolean), ...res, 못한것: Object.keys(res).filter(k => !res[k])};
}
