/* 랭킹 서버 시험: node tools/ranktest.mjs  (server/worker.js를 가짜 D1으로 돌린다) */
import worker, {weekOf} from '../server/worker.js';
import SCHOOLS from '../server/schools.js';
import {fakeD1} from './fake_d1.mjs';
let now = Date.UTC(2026, 11, 30, 3), bad = 0, n = 0;/* 수요일 한국 시간 낮 12시 */
const env = {DB: fakeD1(), SCHOOL: '1', now: () => now};
const is = (what, a, b = true) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log(`[실패] ${what}: ${JSON.stringify(a)} (기대 ${JSON.stringify(b)})`); } };
const raw = (body, origin = 'https://solcat.my', method = 'POST') => worker.fetch(new Request('https://x/', {method, headers: origin ? {origin} : {}, body: method === 'POST' ? body : undefined}), env);
const call = async q => (await raw(JSON.stringify(q))).json();
const uid = i => i.toString(16).padStart(32, '0'), nick = i => [i % 40, i % 40, 1 + i % 99];
const score = (i, s, o = {}) => call({t: 'score', game: 'hammer', uid: uid(i), nick: nick(i), score: s, ms: 60000, ...o});
const S = SCHOOLS.split('\n').map(l => l.split(',')), E = S.filter(x => x[1] === 'e').map(x => +x[0]), M = S.filter(x => x[1] === 'm').map(x => +x[0]);

is('월요일 0시 직전', weekOf(Date.UTC(2026, 11, 27, 14, 59)), '2026-12-21'); is('월요일 0시', weekOf(Date.UTC(2026, 11, 27, 15)), '2026-12-28'); is('해가 바뀌어도', weekOf(Date.UTC(2027, 0, 3, 14, 59)), '2026-12-28');
let r = await score(1, 50); is('첫 점수', [r.ok, r.me, r.top.length, r.top[0].me], [true, {rank: 1, score: 50}, 1, true]);
r = await score(1, 30); is('낮은 점수는 그대로', r.me, {rank: 1, score: 50});
r = await score(1, 90); is('너무 빨리 또 올림', [r.ok, r.why], [false, 'time']);
now += 61000; r = await score(1, 90); is('높은 점수로 바뀜', r.me, {rank: 1, score: 90});
for (let i = 2; i <= 14; i++) await score(i, 100 + i);
r = await call({t: 'board', game: 'hammer', uid: uid(1)}); is('상위 10명과 내 순위', [r.top.length, r.top[0].score, r.me], [10, 114, {rank: 14, score: 90}]);
is('번호표가 새지 않음', !JSON.stringify(r).includes(uid(1).slice(-8)) && !JSON.stringify(r).includes('uid'));
r = await call({t: 'board', game: 'run', uid: uid(1)}); is('게임마다 따로', [r.top, r.me], [[], null]);
r = await score(1, 9000, {game: 'squad', ms: 2e5}); is('비행대 점수', [r.ok, r.me?.score], [true, 9000]); is('비행대 불가능한 점수', (await score(1, 90000, {game: 'squad', ms: 2e5})).why, 'score');
for (const [g, good, no] of [['jelly', 9000, 13000], ['block', 1500, 5000], ['poop', 400, 2000], ['stack', 80, 230], ['fishing', 330, 1300]]) {
  r = await score(1, good, {game: g}); is(g + ' 점수', [r.ok, r.me?.score], [true, good]); is(g + ' 불가능한 점수', (await score(1, no, {game: g})).why, 'score');
}
now += 1000; await score(40, 114); r = await call({t: 'board', game: 'hammer', uid: uid(40)}); is('같은 점수는 먼저 올린 사람이 위', r.me.rank, 2);

for (const [w, o] of Object.entries({불가능한점수: {score: 5000}, 음수: {score: -1}, 소수: {score: 1.5}, 글자: {score: '9'}, 없는게임: {game: 'constructor'}, 별명글자: {nick: '바보'}, 별명범위: {nick: [40, 0, 1]}, 번호표: {uid: "' OR 1=1"}, 시간: {ms: 0}}))
  is('막기 ' + w, (await call({t: 'score', game: 'hammer', uid: uid(99), nick: nick(1), score: 10, ms: 60000, ...o})).ok, false);
is('막기 다른 사이트', (await raw('{}', 'https://evil.example')).status, 403); is('막기 주소 없음', (await raw('{}', null)).status, 403);
is('막기 깨진 글', (await raw('{{')).status, 400); is('막기 긴 글', (await raw('x'.repeat(601))).status, 400); is('막기 GET', (await raw('', 'https://solcat.my', 'GET')).status, 405);
is('막힌 것은 저장 안 됨', env.DB.raw.prepare('SELECT COUNT(*) n FROM player WHERE uid=?').get(uid(99)).n, 0);

/* 별명은 한 사람만 */
const who = i => env.DB.raw.prepare('SELECT nick FROM player WHERE uid=?').get(uid(i))?.nick, me = (i, k) => call({t: 'me', uid: uid(i), nick: nick(k)});
r = await score(500, 70, {nick: nick(2)}); is('남이 쓰는 별명으로 못 올림', [r.ok, r.why], [false, 'taken']); is('거절하면 점수도 안 남음', [who(500), env.DB.raw.prepare('SELECT COUNT(*) n FROM score WHERE uid=?').get(uid(500)).n], [undefined, 0]);
r = await score(500, 70, {nick: nick(501)}); is('다른 별명이면 올라감', [r.ok, r.me.score], [true, 70]); now += 61000; is('내 별명은 계속 씀', [(await score(500, 71, {nick: nick(501)})).ok, (await me(500, 501)).ok], [true, true]);
r = await me(500, 2); is('남이 쓰는 별명으로 못 바꿈', [r.why, who(500)], ['taken', '21.21.7']); await me(500, 502); is('바꾸면 옛 별명이 풀림', [(await me(503, 501)).ok, who(503)], [true, '21.21.7']);
await call({t: 'del', uid: uid(500)}); is('지우면 별명이 풀림', (await me(504, 502)).ok); r = await Promise.all(Array.from({length: 20}, (_, i) => me(600 + i, 700))); is('한꺼번에 와도 한 명만', [r.filter(x => x.ok).length, r.filter(x => x.why === 'taken').length], [1, 19]);

/* 학교: 합계만 쌓는다 */
const cheer = (sc, s, o = {}) => call({t: 'cheer', game: 'run', school: sc, score: s, ms: 6e5, ...o}), look = (sc, game = 'run') => call({t: 'school', game, school: sc});
for (let i = 0; i < 9; i++) r = await cheer(E[0], 100); is('9판까지는 숨김', [r.e, r.my], [[], {lv: 'e', wait: 1}]);
r = await cheer(E[0], 50); is('10판이면 나옴', [r.e.length, r.e[0].score, r.e[0].me, r.my.rank], [1, 950, true, 1]);
for (let i = 0; i < 10; i++) r = await cheer(E[1], 200); is('다른 학교가 1등', [r.e.map(x => x.score), r.my.rank], [[2000, 950], 1]);
for (let i = 0; i < 10; i++) r = await cheer(M[0], 5); is('중학교는 따로', [r.m.length, r.m[0].rank, r.e.length, r.my.lv], [1, 1, 2, 'm']);
is('게임마다 따로 쌓임', (await look(E[0], 'hammer')).my, {lv: 'e', wait: 10}); is('안 고르면 우리 학교 없음', [(await look(null)).my, (await look(null)).e.length], [null, 2]);
is('보기는 더하지 않음', (await look(E[0])).my.score, 950); is('학교 순위에 별명이 없음', Object.keys(r.e[0]).sort(), ['area', 'name', 'rank', 'score']);
for (let k = 2; k < 14; k++) for (let i = 0; i < 10; i++) await cheer(E[k], 300 + k); r = await look(E[0]); is('상위 10곳과 우리 학교 순위', [r.e.length, r.my.rank, r.e.some(x => x.me)], [10, 14, false]);
await cheer(E[20], 100); for (let i = 0; i < 9; i++) r = await cheer(E[20], 200); is('새 학교 순위', r.my.rank, 14); for (let i = 0; i < 10; i++) await cheer(E[21], 95); is('같은 점수는 한 줄씩', [(await look(E[21])).my.rank, (await look(E[0])).my.rank].sort((a, b) => a - b), [15, 16]);
r = await cheer(M[1], 20000, {ms: 9e5}); is('한 판에 더하는 점수는 5분 분량까지', env.DB.raw.prepare('SELECT total FROM school WHERE school=?').get(M[1]).total, 12000);
await Promise.all(Array.from({length: 50}, () => cheer(M[2], 7))); is('한꺼번에 더해도 안 빠짐', (await look(M[2])).my.score, 350);
const sums = () => env.DB.raw.prepare('SELECT SUM(total) t,SUM(plays) p FROM school').get(), was = JSON.stringify(sums());
for (const [w, o] of Object.entries({없는학교: {school: 1}, 학교없음: {school: null}, 글자학교: {school: String(E[0])}, 불가능한점수: {score: 999999}, 음수: {score: -5}, 번호표를같이보냄: {uid: uid(1)}, 별명을같이보냄: {nick: nick(1)}, 없는게임: {game: 'x'}})) is('학교 막기 ' + w, (await cheer(E[0], 10, o)).ok, false);
await score(200, 60, {school: E[0]}); await call({t: 'me', uid: uid(200), nick: nick(203), school: E[0]}); is('막힌 것과 개인 요청은 학교에 안 더해짐', JSON.stringify(sums()), was);
const cols = t => env.DB.raw.prepare(`SELECT name FROM pragma_table_info('${t}')`).all().map(x => x.name);
is('사람 줄에 학교 칸이 없음', [cols('player'), cols('score')], [['uid', 'nick', 'seen'], ['week', 'game', 'uid', 'score', 'at']]); is('학교 줄에 사람이나 시각 칸이 없음', cols('school'), ['week', 'game', 'school', 'lv', 'total', 'plays']);
is('개인 순위표에 학교가 없음', Object.keys(await call({t: 'board', game: 'hammer'})).sort(), ['me', 'ok', 'top', 'week']);
r = await call({t: 'first'}); { const b = await call({t: 'board', game: 'hammer'}), s = await look(null); is('게임마다 개인 1위', [r.first.hammer.p, r.first.rocket], [{nick: b.top[0].nick, score: b.top[0].score}, {p: null, s: null}]);
  is('학교 1위는 초·중 가운데 큰 곳', r.first.run.s, (({name, area, score}) => ({name, area, score}))(s.m[0].score > s.e[0].score ? s.m[0] : s.e[0])); is('1위 응답에 번호표가 없음', !/uid|0{8}/.test(JSON.stringify(r))); }
for (let i = 0; i < 9; i++) await cheer(E[7], 10, {game: 'rocket'}); is('10판 전에는 학교 1위도 숨김', (await call({t: 'first'})).first.rocket.s, null);
env.SCHOOL = '0'; is('학교를 끄면 학교 1위도 없음', (await call({t: 'first'})).first.run.s, null); is('끄면 안 됨', [(await cheer(E[0], 10)).why, (await look(E[0])).why], ['off', 'off']); env.SCHOOL = '1';
await call({t: 'del', uid: uid(1)}); is('내 기록 지우기', ['player', 'score'].map(t => env.DB.raw.prepare(`SELECT COUNT(*) n FROM ${t} WHERE uid=?`).get(uid(1)).n), [0, 0]);
now += 7 * 864e5; r = await call({t: 'board', game: 'hammer', uid: uid(2)}); is('다음 주는 새로 시작', [r.top, r.me, r.week], [[], null, '2027-01-04']);
is('학교도 다음 주는 새로 시작', (await look(E[0])).my, {lv: 'e', wait: 10});
const rows = () => ['score', 'player', 'school'].map(t => env.DB.raw.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n), had = rows();
now += 3 * 364 * 864e5; await call({t: 'board', game: 'hammer'}); is('3년이 지나도 기록이 그대로 남음', [rows(), had[0] > 0], [had, true]); is('자동으로 지우는 일이 없음', worker.scheduled === undefined);
r = await call({t: 'del', uid: uid(2)}); is('오래된 내 기록도 지우기', env.DB.raw.prepare('SELECT COUNT(*) n FROM score WHERE uid=?').get(uid(2)).n, 0);

/* 마구 보내기: 가짜 제한기로 한도와 열쇠를 본다 */
const lim = max => { const c = {}; return {c, limit: async ({key}) => ({success: (c[key] = (c[key] || 0) + 1) <= max})}; };
Object.assign(env, {LIM_ALL: lim(60), LIM_WRITE: lim(30), LIM_ME: lim(15)}); let codes = [];
for (let i = 0; i < 16; i++) codes.push((await raw(JSON.stringify({t: 'me', uid: uid(900), nick: nick(1)}))).status); is('한 사람이 1분에 15번까지', [codes.filter(c => c === 200).length, codes[15]], [15, 429]);
is('다른 사람은 그대로 됨', (await score(901, 5)).ok); is('막혀도 순위표는 봄', (await call({t: 'board', game: 'hammer', uid: uid(900)})).ok);
for (let i = 0; i < 20; i++) r = await score(910 + i, 5); is('한곳에서 너무 많이 올리면 막힘', [r.ok, r.why], [false, 'busy']);
for (let i = 0; i < 40; i++) r = await call({t: 'board', game: 'hammer'}); is('한곳에서 너무 많이 보면 막힘', r.why, 'busy');
env.LIM_ALL = env.LIM_WRITE = env.LIM_ME = {limit: async () => { throw new Error('시험용 고장'); }}; const ce = console.error; console.error = () => {}; is('제한 기능이 고장 나도 랭킹은 됨', (await score(990, 5)).ok); console.error = ce;
for (const k of ['LIM_ALL', 'LIM_WRITE', 'LIM_ME']) delete env[k];
env.LIM_SCH = lim(60); for (let i = 0; i < 61; i++) r = await cheer(E[5], 5); is('한곳에서 한 학교에 1분 60번까지', [r.ok, r.why], [false, 'busy']); is('다른 학교는 그대로 됨', (await cheer(E[6], 5)).ok); delete env.LIM_SCH;

/* 빠르기: 한 게임에 3,000명 */
const ins = env.DB.raw; ins.exec('BEGIN'); for (let i = 0; i < 3000; i++) { const s = S[i % 700], w = weekOf(now); ins.prepare('INSERT INTO player VALUES(?,?,?)').run('f' + uid(i).slice(1), 'x' + i, w); ins.prepare('INSERT INTO school VALUES(?,?,?,?,?,?)').run(w, 'rocket', +S[i][0], S[i][1], i + 1, 20); ins.prepare('INSERT INTO score VALUES(?,?,?,?,?)').run(w, 'rocket', 'f' + uid(i).slice(1), i + 1, now); } ins.exec('COMMIT');
const t0 = performance.now(); r = await call({t: 'board', game: 'rocket', uid: 'f' + uid(5).slice(1)}); console.log(`3,000명일 때 순위표 ${(performance.now() - t0).toFixed(1)}ms`); is('3,000명 순위', r.me.rank, 2995);
const t1 = performance.now(); r = await look(+S[5][0], 'rocket'); console.log(`학교 3,000곳일 때 학교 순위표 ${(performance.now() - t1).toFixed(1)}ms`); is('학교 3,000곳 순위', r.e.length, 10);
console.log(`랭킹 서버 시험 ${n}개 중 실패 ${bad}개`); process.exit(bad ? 1 : 0);
