-- 랭킹 저장소 (Cloudflare D1). uid는 폰이 만든 무작위 번호표로, 응답에 절대 넣지 않는다
CREATE TABLE IF NOT EXISTS player(
  uid TEXT PRIMARY KEY, nick TEXT NOT NULL,
  school INTEGER, lv TEXT,        -- 고른 학교 번호, e 초등 / m 중등
  moved TEXT,                     -- 학교를 바꾸거나 뺀 주
  seen TEXT NOT NULL              -- 마지막으로 온 주
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS score(
  week TEXT NOT NULL, game TEXT NOT NULL, uid TEXT NOT NULL,
  score INTEGER NOT NULL, at INTEGER NOT NULL,
  PRIMARY KEY(week, game, uid)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS top ON score(week, game, score DESC, at);
CREATE INDEX IF NOT EXISTS mine ON score(uid);
