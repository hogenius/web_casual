/* 솔캣 놀이터 이번 주 랭킹 서버 (Cloudflare Worker + D1). 규칙은 tools/specs/ranking.md
   POST / 하나로 받는다. 본문은 JSON, 종류 t:
     board {game, uid?}                          순위표 보기
     score {game, uid, nick, school, score, ms}  점수 올리고 순위표 받기
     me    {uid, nick, school}                   별명·학교 바꾸기
     del   {uid}                                 내 기록 모두 지우기
   별명은 글자가 아니라 낱말 번호 [꾸밈말, 동물, 숫자]로만 받는다. 그래서 나쁜 말이나 이름이 올라올 수 없다.
   지난 주 기록은 지우지 않고 계속 보관한다. 지우는 길은 del(본인이 누름)뿐 */
import SCHOOLS from './schools.js';

const NICK = [40, 40, 99], TEAM = 5, MIN = 3, TOP = 10;
/* 게임별 1초에 얻을 수 있는 가장 큰 점수 (넉넉하게). 로켓 195m + 물고기, 달리기 22.5m + 물고기, 뿅망치 */
const GAMES = {rocket: 280, run: 40, hammer: 8};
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

async function profile(db, q, week, on) {
  need(typeof q.uid === 'string' && /^[0-9a-f]{32}$/.test(q.uid), 'uid');
  need(Array.isArray(q.nick) && q.nick.length === 3 && q.nick.every((v, i) => int(v, i === 2 ? 1 : 0, i === 2 ? NICK[2] : NICK[i] - 1)), 'nick');
  const nick = q.nick.join('.'), want = on && q.school != null ? q.school : null, s = want === null ? null : school(want);
  need(want === null || s, 'school');
  const old = await db.prepare('SELECT nick,school,moved,seen FROM player WHERE uid=?').bind(q.uid).first();
  let id = want, moved = old?.moved ?? null, held = false;
  if (old && old.school !== want) {
    /* 처음 고르기는 자유. 그 뒤로 바꾸기는 한 주에 한 번, 빼기는 언제나 */
    if (want !== null && moved === week) { id = old.school; held = true; }
    else if (old.school !== null) moved = week;
  }
  if (!old || old.nick !== nick || old.school !== id || old.moved !== moved || old.seen !== week)
    await db.prepare('INSERT INTO player(uid,nick,school,lv,moved,seen) VALUES(?1,?2,?3,?4,?5,?6) ON CONFLICT(uid) DO UPDATE SET nick=?2,school=?3,lv=?4,moved=?5,seen=?6')
      .bind(q.uid, nick, id, id === null ? null : school(id).lv, moved, week).run();
  return {school: id, held};
}

async function board(db, game, week, uid, on) {
  const jobs = [db.prepare('SELECT s.uid,s.score,p.nick FROM score s JOIN player p ON p.uid=s.uid WHERE s.week=? AND s.game=? ORDER BY s.score DESC,s.at LIMIT ?').bind(week, game, TOP)];
  /* 학교 점수 = 그 학교에서 잘한 5명의 합. 3명이 안 되는 학교는 순위에 넣지 않는다 */
  if (on) jobs.push(db.prepare(`WITH r AS (SELECT p.school,p.lv,s.score,ROW_NUMBER() OVER w n,COUNT(*) OVER (PARTITION BY p.school) c
      FROM score s JOIN player p ON p.uid=s.uid WHERE s.week=?1 AND s.game=?2 AND p.school IS NOT NULL
      WINDOW w AS (PARTITION BY p.school ORDER BY s.score DESC,s.at)),
    t AS (SELECT school,lv,SUM(score) score,MAX(c) c FROM r WHERE n<=?3 GROUP BY school,lv)
    SELECT school,lv,score,c,CASE WHEN c>=?4 THEN RANK() OVER (PARTITION BY lv,c>=?4 ORDER BY score DESC) END rk FROM t ORDER BY rk IS NULL,rk,school`).bind(week, game, TEAM, MIN));
  const [top, sch] = (await db.batch(jobs)).map(r => r.results);
  const out = {week, me: null, top: top.map((r, i) => ({rank: i + 1, nick: r.nick.split('.').map(Number), score: r.score, me: r.uid === uid || undefined})), school: null};
  const mine = uid && await db.prepare('SELECT s.score,s.at,p.school FROM score s JOIN player p ON p.uid=s.uid WHERE s.week=? AND s.game=? AND s.uid=?').bind(week, game, uid).first();
  if (mine) {
    const i = out.top.findIndex(r => r.me);
    const up = i >= 0 ? i : (await db.prepare('SELECT COUNT(*) n FROM score WHERE week=?1 AND game=?2 AND (score>?3 OR (score=?3 AND at<?4))').bind(week, game, mine.score, mine.at).first()).n;
    out.me = {rank: up + 1, score: mine.score};
  }
  if (on) {
    const my = mine?.school ?? (uid ? (await db.prepare('SELECT school FROM player WHERE uid=?').bind(uid).first())?.school : null);
    const row = r => ({rank: r.rk, score: r.score, name: school(r.school)?.name ?? '', area: school(r.school)?.area ?? '', me: r.school === my || undefined});
    out.school = {e: [], m: [], my: null};
    for (const r of sch) {
      if (r.rk && out.school[r.lv].length < TOP) out.school[r.lv].push(row(r));
      if (r.school === my) out.school.my = r.rk ? {...row(r), lv: r.lv} : {lv: r.lv, wait: MIN - r.c};
    }
    if (my && !out.school.my) out.school.my = {lv: school(my)?.lv, wait: MIN};
  }
  return out;
}

async function handle(q, env, now) {
  const db = env.DB, week = weekOf(now), on = env.SCHOOL === '1';
  if (q.t === 'del') {
    need(typeof q.uid === 'string' && /^[0-9a-f]{32}$/.test(q.uid), 'uid');
    await db.batch(['score', 'player'].map(t => db.prepare(`DELETE FROM ${t} WHERE uid=?`).bind(q.uid)));
    return {ok: true};
  }
  if (q.t === 'me') return {ok: true, ...await profile(db, q, week, on)};
  need(Object.hasOwn(GAMES, q.game), 'game');
  if (q.t === 'board') return {ok: true, ...await board(db, q.game, week, typeof q.uid === 'string' ? q.uid : null, on)};
  need(q.t === 'score', 'type');
  need(int(q.score, 1, 1e7) && int(q.ms, 1, 36e5) && q.score <= GAMES[q.game] * q.ms / 1000 + 40, 'score');
  const old = await db.prepare('SELECT score,at FROM score WHERE week=? AND game=? AND uid=?').bind(week, q.game, q.uid ?? '').first();
  /* 앞에 올린 뒤로 흐른 시간보다 오래 놀았다고 하면 가짜 */
  if (old && q.score > old.score) need(now - old.at >= q.ms - 5000, 'time');
  const p = await profile(db, q, week, on);
  if (!old || q.score > old.score)
    await db.prepare('INSERT INTO score(week,game,uid,score,at) VALUES(?1,?2,?3,?4,?5) ON CONFLICT(week,game,uid) DO UPDATE SET score=?4,at=?5 WHERE excluded.score>score.score')
      .bind(week, q.game, q.uid, q.score, now).run();
  return {ok: true, mine: p, ...await board(db, q.game, week, q.uid, on)};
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
      if (q.t !== 'board') { await limit(env.LIM_WRITE, ip); await limit(env.LIM_ME, String(q.uid).slice(0, 32)); }
      return send(await handle(q, env, env.now?.() ?? Date.now()));
    } catch (e) {
      if (e instanceof Busy) return send({ok: false, why: 'busy'}, 429);
      if (e instanceof Bad) return send({ok: false, why: e.message}, 400);
      console.error(e);
      return send({ok: false, why: 'server'}, 500);
    }
  }
};
