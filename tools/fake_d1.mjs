/* 시험용 D1: Cloudflare D1과 같은 모양의 함수를 이 PC의 SQLite(메모리)로 돌린다 */
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
export function fakeD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(fs.readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'));
  const prepare = (sql, args = []) => {
    const rows = () => { const s = db.prepare(sql); return /^\s*(SELECT|WITH)/i.test(sql) ? s.all(...args).map(r => ({...r})) : (s.run(...args), []); };
    return {bind: (...a) => prepare(sql, a), all: async () => ({results: rows()}), first: async () => rows()[0] ?? null, run: async () => ({results: rows()}), rows};
  };
  return {prepare, batch: async l => l.map(s => ({results: s.rows()})), raw: db};
}
