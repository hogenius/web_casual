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
const score = (i, s, o = {}) => call({t: 'score', game: 'hammer', uid: uid(i), nick: nick(i), school: null, score: s, ms: 60000, ...o});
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
now += 1000; await score(40, 114); r = await call({t: 'board', game: 'hammer', uid: uid(40)}); is('같은 점수는 먼저 올린 사람이 위', r.me.rank, 2);

for (const [w, o] of Object.entries({불가능한점수: {score: 5000}, 음수: {score: -1}, 소수: {score: 1.5}, 글자: {score: '9'}, 없는게임: {game: 'constructor'}, 별명글자: {nick: '바보'}, 별명범위: {nick: [40, 0, 1]}, 없는학교: {school: 1}, 번호표: {uid: "' OR 1=1"}, 시간: {ms: 0}}))
  is('막기 ' + w, (await call({t: 'score', game: 'hammer', uid: uid(99), nick: nick(1), school: null, score: 10, ms: 60000, ...o})).ok, false);
is('막기 다른 사이트', (await raw('{}', 'https://evil.example')).status, 403); is('막기 주소 없음', (await raw('{}', null)).status, 403);
is('막기 깨진 글', (await raw('{{')).status, 400); is('막기 긴 글', (await raw('x'.repeat(601))).status, 400); is('막기 GET', (await raw('', 'https://solcat.my', 'GET')).status, 405);
is('막힌 것은 저장 안 됨', env.DB.raw.prepare('SELECT COUNT(*) n FROM player WHERE uid=?').get(uid(99)).n, 0);

const run = (i, s, sc) => score(i, s, {game: 'run', school: sc});
await run(101, 100, E[0]); r = await run(102, 90, E[0]); is('2명 학교는 숨김', [r.school.e, r.school.my], [[], {lv: 'e', wait: 1}]);
r = await run(103, 80, E[0]); is('3명이면 나옴', [r.school.e.length, r.school.e[0].score, r.school.my.rank], [1, 270, 1]);
for (let i = 104; i <= 108; i++) r = await run(i, 10, E[0]); is('5명까지만 더함', r.school.e[0].score, 290);
for (let i = 111; i <= 113; i++) r = await run(i, 200, E[1]); is('다른 학교가 1등', r.school.e.map(x => x.score), [600, 290]);
for (let i = 121; i <= 123; i++) r = await run(i, 5, M[0]); is('중학교는 따로', [r.school.m.length, r.school.m[0].rank, r.school.e.length], [1, 1, 2]);
is('개인 순위에 학교가 없음', Object.keys(r.top[0]).sort(), ['nick', 'rank', 'score']); is('학교 순위에 별명이 없음', Object.keys(r.school.e[0]).sort(), ['area', 'name', 'rank', 'score']);
const me = (i, sc) => call({t: 'me', uid: uid(i), nick: nick(i), school: sc});
r = await me(108, E[2]); is('학교 한 번 바꾸기', [r.school, r.held], [E[2], false]); r = await me(108, E[3]); is('같은 주에 또 바꾸기는 막힘', [r.school, r.held], [E[2], true]);
r = await me(108, null); is('빼기는 언제나', [r.school, r.held], [null, false]); r = await me(108, E[0]); is('뺀 주에 다시 고르기는 막힘', [r.school, r.held], [null, true]);

env.SCHOOL = '0'; r = await run(130, 50, E[0]); is('학교 랭킹이 꺼지면 저장도 안 함', [r.school, env.DB.raw.prepare('SELECT school FROM player WHERE uid=?').get(uid(130)).school], [null, null]); env.SCHOOL = '1';
await call({t: 'del', uid: uid(1)}); is('내 기록 지우기', ['player', 'score'].map(t => env.DB.raw.prepare(`SELECT COUNT(*) n FROM ${t} WHERE uid=?`).get(uid(1)).n), [0, 0]);
now += 7 * 864e5; r = await call({t: 'board', game: 'hammer', uid: uid(2)}); is('다음 주는 새로 시작', [r.top, r.me, r.week], [[], null, '2027-01-04']);
r = await me(108, E[0]); is('다음 주에는 학교를 다시 고름', [r.school, r.held], [E[0], false]);
const rows = () => ['score', 'player'].map(t => env.DB.raw.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n), had = rows();
now += 3 * 364 * 864e5; await call({t: 'board', game: 'hammer'}); is('3년이 지나도 기록이 그대로 남음', [rows(), had[0] > 0], [had, true]); is('자동으로 지우는 일이 없음', worker.scheduled === undefined);
r = await call({t: 'del', uid: uid(2)}); is('오래된 내 기록도 지우기', env.DB.raw.prepare('SELECT COUNT(*) n FROM score WHERE uid=?').get(uid(2)).n, 0);

/* 마구 보내기: 가짜 제한기로 한도와 열쇠를 본다 */
const lim = max => { const c = {}; return {c, limit: async ({key}) => ({success: (c[key] = (c[key] || 0) + 1) <= max})}; };
Object.assign(env, {LIM_ALL: lim(60), LIM_WRITE: lim(30), LIM_ME: lim(15)}); let codes = [];
for (let i = 0; i < 16; i++) codes.push((await raw(JSON.stringify({t: 'me', uid: uid(900), nick: nick(1), school: null}))).status); is('한 사람이 1분에 15번까지', [codes.filter(c => c === 200).length, codes[15]], [15, 429]);
is('다른 사람은 그대로 됨', (await score(901, 5)).ok); is('막혀도 순위표는 봄', (await call({t: 'board', game: 'hammer', uid: uid(900)})).ok);
for (let i = 0; i < 20; i++) r = await score(910 + i, 5); is('한곳에서 너무 많이 올리면 막힘', [r.ok, r.why], [false, 'busy']);
for (let i = 0; i < 40; i++) r = await call({t: 'board', game: 'hammer'}); is('한곳에서 너무 많이 보면 막힘', r.why, 'busy');
env.LIM_ALL = env.LIM_WRITE = env.LIM_ME = {limit: async () => { throw new Error('시험용 고장'); }}; const ce = console.error; console.error = () => {}; is('제한 기능이 고장 나도 랭킹은 됨', (await score(990, 5)).ok); console.error = ce;
for (const k of ['LIM_ALL', 'LIM_WRITE', 'LIM_ME']) delete env[k];

/* 빠르기: 한 게임에 3,000명 */
const ins = env.DB.raw; ins.exec('BEGIN'); for (let i = 0; i < 3000; i++) { const s = S[i % 700], w = weekOf(now); ins.prepare('INSERT INTO player VALUES(?,?,?,?,?,?)').run('f' + uid(i).slice(1), '1.1.1', +s[0], s[1], null, w); ins.prepare('INSERT INTO score VALUES(?,?,?,?,?)').run(w, 'rocket', 'f' + uid(i).slice(1), i + 1, now); } ins.exec('COMMIT');
const t0 = performance.now(); r = await call({t: 'board', game: 'rocket', uid: 'f' + uid(5).slice(1)}); console.log(`3,000명일 때 순위표 ${(performance.now() - t0).toFixed(1)}ms`); is('3,000명 순위', [r.me.rank, r.school.e.length], [2995, 10]);
console.log(`랭킹 서버 시험 ${n}개 중 실패 ${bad}개`); process.exit(bad ? 1 : 0);
