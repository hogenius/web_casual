-- 랭킹 저장소 (Cloudflare D1). uid는 폰이 만든 무작위 번호표로, 응답에 절대 넣지 않는다
CREATE TABLE IF NOT EXISTS player(
  uid TEXT PRIMARY KEY, nick TEXT NOT NULL,
  seen TEXT NOT NULL              -- 마지막으로 온 주
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS score(
  week TEXT NOT NULL, game TEXT NOT NULL, uid TEXT NOT NULL,
  score INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY(week, game, uid)
) WITHOUT ROWID;
-- 학교는 한 주 합계만 쌓는다. 누가 더했는지, 언제 더했는지는 적지 않는다
CREATE TABLE IF NOT EXISTS school(
  week TEXT NOT NULL, game TEXT NOT NULL, school INTEGER NOT NULL,
  lv TEXT NOT NULL,               -- e 초등 / m 중등
  total INTEGER NOT NULL, plays INTEGER NOT NULL,
  PRIMARY KEY(week, game, school)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS topschool ON school(week, game, lv, total DESC, school);
CREATE INDEX IF NOT EXISTS top ON score(week, game, score DESC, at);
CREATE INDEX IF NOT EXISTS mine ON score(uid);
-- 랭킹 별명은 한 사람만 쓴다 (먼저 올린 사람이 주인)
CREATE UNIQUE INDEX IF NOT EXISTS onenick ON player(nick);
