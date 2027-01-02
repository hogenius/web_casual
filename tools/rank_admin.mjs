/* 랭킹 관리 (Cloudflare에 연결된 PC에서만 된다: 먼저 npx wrangler login)
   node tools/rank_admin.mjs list <게임> [주 월요일 날짜]   상위 30명과 번호표 앞 8자리 보기
   node tools/rank_admin.mjs show <앞 8자리>                그 사람의 기록 모두 보기
   node tools/rank_admin.mjs del  <앞 8자리> --yes          그 사람의 기록 모두 지우기 (되돌릴 수 없음)
   node tools/rank_admin.mjs school <게임> [주]             학교 합계 상위 30곳 보기
   node tools/rank_admin.mjs schooldel <게임> <학교 번호> --yes  그 학교의 이번 주 합계 지우기 (되돌릴 수 없음) */
import {execSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {weekOf} from '../server/worker.js';
import SCHOOLS from '../server/schools.js';
const root = fileURLToPath(new URL('..', import.meta.url)), src = readFileSync(root + 'src/base/js/rank.js', 'utf8');
const words = (name, cut) => src.match(new RegExp(name + "='([^']+)'"))[1].split(',').map(s => s.slice(0, cut(s)));
const A = words('WRADJ', s => s.lastIndexOf(' ')), B = words('WRANI', s => s.indexOf(' '));
const nick = s => { const [a, b, n] = s.split('.'); return `${A[a]} ${B[b]} ${n}`; };
/* 명령 줄에 그대로 넣으므로 sql에는 아래에서 모양을 확인한 값만 쓴다 */
const sql = q => JSON.parse(execSync(`npx --yes wrangler@4.177.0 d1 execute solcat-rank --remote --yes --json --config "${root}server/wrangler.toml" --command "${q}"`,
  {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], env: {...process.env, WRANGLER_HIDE_BANNER: 'true', WRANGLER_SEND_METRICS: 'false'}}))[0].results;
const [cmd, a, b] = process.argv.slice(2), stop = m => { console.log(m); process.exit(1); };
const when = at => new Date(at + 9 * 36e5).toISOString().slice(0, 16).replace('T', ' ');
if (['list', 'school', 'schooldel'].includes(cmd) && !['rocket', 'run', 'hammer', 'squad', 'jelly', 'block', 'poop', 'stack', 'fishing'].includes(a)) stop('게임은 rocket, run, hammer, squad, jelly, block, poop, stack, fishing 중 하나');
if (cmd === 'list') {
  const w = b ?? weekOf(Date.now()); if (!/^\d{4}-\d\d-\d\d$/.test(w)) stop('날짜는 2026-12-28 모양');
  const L = sql(`SELECT substr(s.uid,1,8) id,p.nick,s.score,s.at FROM score s JOIN player p ON p.uid=s.uid WHERE s.week='${w}' AND s.game='${a}' ORDER BY s.score DESC,s.at LIMIT 30`);
  console.log(`${a} ${w} 주, ${L.length}명`); L.forEach((r, i) => console.log(`${String(i + 1).padStart(2)}위  ${r.id}  ${r.score}  ${when(r.at)}  ${nick(r.nick)}`));
} else if (cmd === 'school' || cmd === 'schooldel') {
  const del = cmd === 'schooldel', w = !del && b ? b : weekOf(Date.now()); if (!/^\d{4}-\d\d-\d\d$/.test(w)) stop('날짜는 2026-12-28 모양');
  if (del && !/^\d{1,6}$/.test(b ?? '')) stop('학교 번호가 필요해요 (school로 보기)');
  const name = Object.fromEntries(SCHOOLS.split('\n').map(l => l.split(',')).map(x => [x[0], `${x[2]} (${x[3]})`]));
  const L = sql(`SELECT school,lv,total,plays FROM school WHERE week='${w}' AND game='${a}'${del ? ` AND school=${b}` : ''} ORDER BY total DESC LIMIT 30`);
  console.log(`${a} ${w} 주, 학교 ${L.length}곳`); L.forEach(r => console.log(`  ${r.school}  ${r.lv === 'e' ? '초' : '중'}  ${r.total}  ${r.plays}판  ${name[r.school]}`));
  if (del && L.length) { if (process.argv[5] !== '--yes') stop('정말 지우려면 끝에 --yes를 붙이세요'); sql(`DELETE FROM school WHERE week='${w}' AND game='${a}' AND school=${b}`); console.log('지웠어요'); }
} else if (cmd === 'show' || cmd === 'del') {
  if (!/^[0-9a-f]{8}$/.test(a ?? '')) stop('번호표 앞 8자리가 필요해요 (list로 보기)');
  const P = sql(`SELECT uid,nick FROM player WHERE uid LIKE '${a}%'`); if (P.length !== 1) stop(P.length ? '같은 번호가 둘 이상이라 멈춤' : '그런 사람이 없어요');
  const L = sql(`SELECT week,game,score,at FROM score WHERE uid='${P[0].uid}' ORDER BY at DESC LIMIT 50`);
  console.log(`${nick(P[0].nick)}, 기록 ${L.length}개`); L.forEach(r => console.log(`  ${r.week} 주  ${r.game}  ${r.score}  ${when(r.at)}`));
  if (cmd === 'del') { if (b !== '--yes') stop('정말 지우려면 끝에 --yes를 붙이세요'); sql(`DELETE FROM score WHERE uid='${P[0].uid}'`); sql(`DELETE FROM player WHERE uid='${P[0].uid}'`); console.log('모두 지웠어요'); }
} else stop('쓰는 법: list <게임> [주] | show <앞 8자리> | del <앞 8자리> --yes | school <게임> [주] | schooldel <게임> <학교 번호> --yes');
