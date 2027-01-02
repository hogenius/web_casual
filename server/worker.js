/* 솔캣 놀이터 이번 주 랭킹 서버 (Cloudflare Worker + D1). 규칙은 tools/specs/ranking.md
   POST / 하나로 받는다. 본문은 JSON, 종류 t:
     first  {}                            게임마다 이번 주 개인 1위와 학교 1위 (메인 카드용)
     board  {game, uid?}                  개인 순위표 보기
     score  {game, uid, nick, score, ms}  점수 올리고 개인 순위표 받기
     me     {uid, nick}                   별명 바꾸기
     del    {uid}                         내 기록 모두 지우기
     school {game, school?}               학교 순위표 보기
     cheer  {game, school, score, ms}     학교 합계에 한 판 점수를 더하고 학교 순위표 받기
   누가 어느 학교인지 남기지 않는다: 학교는 합계만 쌓고, 학교 요청에는 번호표와 별명을 받지 않으며 개인 요청에는 학교를 받지 않는다.
   별명은 글자가 아니라 낱말 번호 [꾸밈말, 동물, 숫자]로만 받는다. 그래서 나쁜 말이나 이름이 올라올 수 없다.
   별명은 한 사람만 쓴다: 먼저 올린 사람이 주인이고, 남이 쓰는 별명이면 아무것도 저장하지 않고 taken으로 거절한다. 별명을 바꾸거나 del 하면 풀린다.
   지난 주 기록은 지우지 않고 계속 보관한다. 지우는 길은 del(본인이 누름)뿐 */
import SCHOOLS from './schools.js';

const NICK = [40, 40, 99], MIN = 10, TOP = 10, CAP = 300;/* 학교 순위에 나오는 데 필요한 판 수 MIN, 한 판에 학교에 더하는 점수는 CAP초 분량까지 */
/* 게임별 1초에 얻을 수 있는 가장 큰 점수 (넉넉하게). 로켓 195m + 물고기, 달리기 22.5m + 물고기, 뿅망치, 비행대(대장 점수가 하늘마다 커져서 오래 버틸수록 초당 점수도 오른다), 젤리 쌓기, 블록 채우기, 똥 피하기, 상자 탑(층), 얼음낚시.
   메인의 1위 묶음(firsts)이 게임마다 3번 물어보고 D1 무료 요금제는 요청 하나에 50번까지라, 16개까지만 넣을 수 있다 */
const GAMES = {rocket: 280, run: 40, hammer: 8, squad: 200, jelly: 200, block: 80, poop: 30, stack: 3, fishing: 20};
const ORIGIN = ['https://solcat.my', 'https://www.solcat.my'];

let map = null;
const school = id => {
  map ??= new Map(SCHOOLS.split('\n').map(l => { const [i, lv, name, area] = l.split(','); return [+i, {lv, name, area}]; }));
  return map.get(id);
};
/* 한국 시간으로 그 주 월요일 날짜. ago = 몇 주 전 */
export const weekOf = (now, ago = 0) => {
  const d = new Date(now + 9 * 36e5);
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7 - 7 * ago);
  return d.toISOString().slice(0, 10);
};
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
class Bad extends Error {}
class Busy extends Error {}
const need = (ok, why) => { if (!ok) throw new Bad(why); };

/* 마구 보내기 막기 (한도는 wrangler.toml). 학교는 여럿이 한 IP를 같이 쓰므로 IP 한도는 아주 넉넉하게, 번호표 한도는 좁게 둔다.
   IP는 세는 데만 쓰고 저장하지 않는다. 제한 기능이 고장 나면 막지 않고 그냥 통과시킨다 */
const limit = async (lim, key) => {
  let r; try { r = await lim?.limit({key}); } catch (e) { console.error(e); }
  if (r && !r.success) throw new Busy();
};

const okUid = u => need(typeof u === 'string' && /^[0-9a-f]{32}$/.test(u), 'uid');
async function profile(db, q, week) {
  okUid(q.uid);
  need(Array.isArray(q.nick) && q.nick.length === 3 && q.nick.every((v, i) => int(v, i === 2 ? 1 : 0, i === 2 ? NICK[2] : NICK[i] - 1)), 'nick');
  const nick = q.nick.join('.');
  /* 겹침은 저장소의 유일 규칙(onenick)이 막는다. 먼저 찾아보고 쓰면 둘이 한꺼번에 올릴 때 뚫린다 */
  try {
    await db.prepare('INSERT INTO player(uid,nick,seen) VALUES(?1,?2,?3) ON CONFLICT(uid) DO UPDATE SET nick=?2,seen=?3 WHERE nick<>?2 OR seen<>?3').bind(q.uid, nick, week).run();
  } catch (e) { need(!/UNIQUE constraint failed: player\.nick/.test(e.message), 'taken'); throw e; }
}

async function board(db, game, week, uid) {
  const top = (await db.prepare('SELECT s.uid,s.score,p.nick FROM score s JOIN player p ON p.uid=s.uid WHERE s.week=? AND s.game=? ORDER BY s.score DESC,s.at LIMIT ?').bind(week, game, TOP).all()).results;
  const out = {week, me: null, top: top.map((r, i) => ({rank: i + 1, nick: r.nick.split('.').map(Number), score: r.score, me: r.uid === uid || undefined}))};
  const mine = uid && await db.prepare('SELECT score,at FROM score WHERE week=? AND game=? AND uid=?').bind(week, game, uid).first();
  if (mine) {
    const i = out.top.findIndex(r => r.me);
    const up = i >= 0 ? i : (await db.prepare('SELECT COUNT(*) n FROM score WHERE week=?1 AND game=?2 AND (score>?3 OR (score=?3 AND at<?4))').bind(week, game, mine.score, mine.at).first()).n;
    out.me = {rank: up + 1, score: mine.score};
  }
  return out;
}

/* 학교 순위 = 이번 주에 쌓인 점수의 합. MIN판이 안 모인 학교는 순위에 넣지 않는다(한 판뿐이면 개인 순위의 점수와 견줘 누구인지 짐작할 수 있다) */
async function schools(db, game, week, id) {
  const q = lv => db.prepare('SELECT school,total FROM school WHERE week=? AND game=? AND lv=? AND plays>=? ORDER BY total DESC,school LIMIT ?').bind(week, game, lv, MIN, TOP);
  const [e, m, my] = (await db.batch([q('e'), q('m'), db.prepare('SELECT school,lv,total,plays FROM school WHERE week=? AND game=? AND school=?').bind(week, game, id ?? 0)])).map(r => r.results);
  const row = (r, rank) => ({rank, score: r.total, name: school(r.school)?.name ?? '', area: school(r.school)?.area ?? '', me: r.school === id || undefined});
  const out = {week, e: e.map((r, i) => row(r, i + 1)), m: m.map((r, i) => row(r, i + 1)), my: null}, s = my[0];
  if (id != null) {
    const lv = school(id).lv;
    if (!s || s.plays < MIN) out.my = {lv, wait: MIN - (s?.plays ?? 0)};
    else out.my = {lv, ...(out[lv].find(r => r.me) ?? row(s, 1 + (await db.prepare('SELECT COUNT(*) n FROM school WHERE week=?1 AND game=?2 AND lv=?3 AND plays>=?4 AND (total>?5 OR (total=?5 AND school<?6))').bind(week, game, lv, MIN, s.total, id).first()).n))};
  }
  return out;
}

/* 게임마다 1위 한 줄씩. 학교는 초등·중학교 가운데 합계가 더 큰 곳, 순위표와 같이 MIN판이 모인 곳만 */
async function firsts(db, week, sch) {
  const out = {}, ks = Object.keys(GAMES);
  const rs = await db.batch(ks.flatMap(g => [
    db.prepare('SELECT s.score,p.nick FROM score s JOIN player p ON p.uid=s.uid WHERE s.week=? AND s.game=? ORDER BY s.score DESC,s.at LIMIT 1').bind(week, g),
    ...['e', 'm'].map(lv => db.prepare('SELECT school,total FROM school WHERE week=? AND game=? AND lv=? AND plays>=? ORDER BY total DESC,school LIMIT 1').bind(week, g, lv, MIN))]));
  ks.forEach((g, i) => {
    const [p, e, m] = rs.slice(i * 3, i * 3 + 3).map(r => r.results[0]), s = sch ? (m && (!e || m.total > e.total) ? m : e) : null;
    out[g] = {p: p ? {nick: p.nick.split('.').map(Number), score: p.score} : null, s: s ? {name: school(s.school)?.name ?? '', area: school(s.school)?.area ?? '', score: s.total} : null};
  });
  return {week, first: out};
}

async function handle(q, env, now) {
  const db = env.DB, week = weekOf(now);
  if (q.t === 'del') {
    okUid(q.uid);
    await db.batch(['score', 'player'].map(t => db.prepare(`DELETE FROM ${t} WHERE uid=?`).bind(q.uid)));
    return {ok: true};
  }
  if (q.t === 'me') { await profile(db, q, week); return {ok: true}; }
  if (q.t === 'first') return {ok: true, ...await firsts(db, week, env.SCHOOL === '1')};
  need(Object.hasOwn(GAMES, q.game), 'game');
  if (q.t === 'board') return {ok: true, ...await board(db, q.game, week, typeof q.uid === 'string' ? q.uid : null)};
  const real = () => need(int(q.score, 1, 1e7) && int(q.ms, 1, 36e5) && q.score <= GAMES[q.game] * q.ms / 1000 + 40, 'score');
  if (q.t === 'school' || q.t === 'cheer') {
    need(env.SCHOOL === '1', 'off');
    need(q.uid === undefined && q.nick === undefined, 'mixed');
    const id = q.school ?? null, s = id === null ? null : school(id);
    need(id === null ? q.t === 'school' : s, 'school');
    if (q.t === 'cheer') {
      real();
      await db.prepare('INSERT INTO school(week,game,school,lv,total,plays) VALUES(?1,?2,?3,?4,?5,1) ON CONFLICT(week,game,school) DO UPDATE SET total=total+?5,plays=plays+1')
        .bind(week, q.game, id, s.lv, Math.min(q.score, GAMES[q.game] * CAP)).run();
    }
    return {ok: true, ...await schools(db, q.game, week, id)};
  }
  need(q.t === 'score', 'type');
  real();
  const old = await db.prepare('SELECT score,at FROM score WHERE week=? AND game=? AND uid=?').bind(week, q.game, q.uid ?? '').first();
  /* 앞에 올린 뒤로 흐른 시간보다 오래 놀았다고 하면 가짜 */
  if (old && q.score > old.score) need(now - old.at >= q.ms - 5000, 'time');
  await profile(db, q, week);
  if (!old || q.score > old.score)
    await db.prepare('INSERT INTO score(week,game,uid,score,at) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(week,game,uid) DO UPDATE SET score=?4,at=?5 WHERE excluded.score>score.score')
      .bind(week, q.game, q.uid, q.score, now).run();
  return {ok: true, ...await board(db, q.game, week, q.uid)};
}

export default {
  async fetch(req, env) {
    const from = req.headers.get('origin'), ok = ORIGIN.includes(from) || env.TEST;
    const send = (body, status = 200) => new Response(JSON.stringify(body), {status, headers: {
      'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'origin', ...(ok && from ? {'access-control-allow-origin': from} : {})}});
    if (!ok) return send({ok: false, why: 'origin'}, 403);
    if (req.method !== 'POST') return send({ok: false, why: 'method'}, 405);
    try {
      const ip = req.headers.get('cf-connecting-ip') ?? '-';
      await limit(env.LIM_ALL, ip);
      const text = await req.text();
      need(text.length <= 600, 'size');
      let q; try { q = JSON.parse(text); } catch { throw new Bad('json'); }
      need(q && typeof q === 'object', 'json');
      if (!['board', 'school', 'first'].includes(q.t)) {
        await limit(env.LIM_WRITE, ip);
        /* 학교에 더하기는 번호표가 없으니 한곳에서 한 학교로 보내는 수를 센다 */
        if (q.t === 'cheer') await limit(env.LIM_SCH, ip + ' ' + String(q.school).slice(0, 8)); else await limit(env.LIM_ME, String(q.uid).slice(0, 32));
      }
      return send(await handle(q, env, env.now?.() ?? Date.now()));
    } catch (e) {
      if (e instanceof Busy) return send({ok: false, why: 'busy'}, 429);
      if (e instanceof Bad) return send({ok: false, why: e.message}, 400);
      console.error(e);
      return send({ok: false, why: 'server'}, 500);
    }
  }
};
