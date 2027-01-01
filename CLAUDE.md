# CLAUDE.md — 솔캣 놀이터 (web_casual)

이 폴더만 열고 바로 이어서 작업할 수 있게 정리한 문서. 회사 PC·집 PC 공용 (Google Drive `내 드라이브\02_workspace\web_casual`).
사람용 요약은 `README.md`, 작업 규칙·맥락은 이 파일.

## 규칙
- 응답은 한글.
- 대상: **초등학생**. 쉬운 말, 폭력·개인정보 수집 없음 (만 14세 미만 개인정보 규정 고려).
- 광고: 2026-12-11 사용자 결정으로 Google AdSense 도입. 비맞춤 광고만, 홈 화면에만(게임 화면·조작 버튼 근처 금지). 방침은 `privacy.html` (광고·통계 바뀌면 같이 고칠 것).
- neal.fun 스타일 참고 사이트지만 **그대로 베끼기 금지**. 장르·메커닉만 빌리고 이름·그림·레벨은 직접 창작.
- **고치는 곳은 `src/`**. `index.html`은 `python tools/build.py`가 `src/` 조각을 합쳐 만드는 파일이라 직접 고치지 않는다(사이트에는 지금도 이 파일 하나가 올라감). 게임별 소개 페이지 `/<게임>/index.html`, `og/<게임>.png`, `sitemap.xml`은 `python tools/gen_pages.py` + `bash tools/render_og.sh`로 생성 (새 게임 추가 시 PAGES·ORDER, `tools/page_extra.py`의 EXTRA(권장 나이·시간·주제·이야기)에 글 추가 후 재생성. 주제별 모음 `/theme/*`, `/about/`, `/news/`도 같이 생성되며 큰 변경은 gen_pages.py의 NOTES에 한 줄). 외부 의존성은 Google Fonts(Jua 제목, Gowun Dodum 본문)만.
- `localStorage` 키 `ttanjit-lab` 바꾸지 말 것 (기존 기록 호환).
- 결제(도메인 구매 등)는 사용자가 직접. Claude는 결제 정보 입력 안 함.

## 파일 구조 (2026-12-15 게임별로 분리)
```
src/index.html              틀. "@@ 경로" 줄 자리에 조각이 들어감. 머리말·아이콘 <symbol>·홈 로고·푸터는 여기에 직접
src/base/css, src/base/js   공통(여러 게임이 같이 쓰는 모양·함수). start.js = 화면 목록 views, 언어, 라우팅 / save.js = 저장 / cook.js = 소리 sfx, 요리 엔진 / share.js = 자랑 문구 BRAG
src/games/<게임>/           card.html 홈 카드, view.html 화면, style.css 모양, game.js 코드
```
- 조각 순서가 곧 실행·CSS 우선순위라 순서를 함부로 바꾸지 않는다. `style-2.css`, `game-2.js`처럼 번호가 붙은 것은 원래 파일에서 떨어져 있던 부분.
- 합친 뒤에는 모든 게임이 한 스코프라 변수 접두사 규칙은 그대로다. 두 게임 이상이 쓰는 함수·모양은 `src/base/`에 둔다.
- 한 게임만 되돌리기: `git log --oneline -- src/games/<게임>`으로 찾아 `git checkout <커밋> -- src/games/<게임>` 후 배포. 분리 전(커밋 `7f5d62c`까지) 상태는 `git show <커밋>:index.html`에서 그 게임 부분을 옮긴다.
- `index.html`을 직접 고치면 build가 덮어쓰지 않고 멈춘다. 변경을 `src/`로 옮기고 `python tools/build.py --force`.

## 코드 지도
아래 표의 위치는 합친 `index.html` 기준. 찾을 때는 `src/`에서 grep.
| 위치 | 내용 |
|---|---|
| `<svg>` 안 `<symbol id=…>` | 아이콘. `#logo` = 미끄럼틀+고양이 얼굴 로고 (og.png 미리보기 그림에도 들어감) |
| `<section id="v-home">` 등 | 화면. `v-home`, `v-ramen`, `v-acorn`, `v-kitchen`, `v-battle`, `v-grill`, `v-bungeo`, `v-money`, `v-rope`, `v-lunch`, `v-pizza`, `v-time`, `v-fart` |
| `MI` / `RP` / `LF`·`LR` / `PZSAY` / `TL` / `FR` | 용돈 100억 품목(`S.money`) / 줄넘기 단계(m) / 급식 음식 `LF`, 규칙 모음 `RL`(키→[문구, 검사]), 식단표 20가지 `LP`(이름, 규칙 키 10개). 현재 식단표 `S.lunchP`, 식단표별 최고 기록 `S.lunchBestP`(옛 `S.lunchBest`는 1번으로 옮김). 식단표를 바꾸면 반드시 모든 조합을 돌려 답이 있는지 확인할 것(`/*LUNCH-RULES*/` 블록을 떼어 node로 전수 검사) / 피자 손님 반응(`S.pizzaBest`) / 연표 `TL`(연도, 그림, 표시, 제목, 설명, 시대 키) 76개, 시대 바로가기 `TLERA` 7개 / 방구 13종(`S.fart`) |
| `won(n)` | 돈·거리용 한글 숫자 `12억 3,456만 7,890`. 도토리용 `fmt`(1억4천7백만)와 별개 |
| `ENTER[v]` | 화면에 들어올 때 실행 (피자 캔버스 크기, 연표 현재 위치) |
| `cookGame(id,cfg)` | 요리 게임 3종 공통 엔진(타이머·점수·칸 렌더·최고 기록 `S.cook[id]`). cfg: n, secs, empty, tap, cook, draw, hint/takeOut, panel, ranks |
| `MEAT` / `FISH`·`WHO` / `TAKO`·`drawBoat` | 고기 굽기 재료 / 붕어빵 색·손님 / 타코야끼 색·포장 배 |
| `shadeOf`, `gradeOf`, `smokeSVG` | 익힘 정도 d(0 날것, 1 딱 좋음, 1.4↑ 탐) → 색 / 면당 점수(최대 50) / 연기 |
| `const BASE`, `const RECIPES` | 부엌 연금술: 기본 재료 8 + 레시피 27 |
| `const ITEMS` | 도토리 공장 구매 항목 10종 (sq/tree/belt/owl/rocket/moonfarm/timem/fleet/bhole/multi, 가격 ×1.12). id = 아이콘 `<symbol id>` (sq만 squirrel). `NEWS`는 누적 단계별 소식 |
| `mult`, `needTotal` | 도토리 환생: `A.rebirths`(유지) 1번마다 생산·클릭 +100%(배율 1+횟수). 환생 조건 이번 판 누적 `A.total` ≥ 3,000×(횟수+1). 시장 버튼 게이지는 CSS 변수 `--p`. 초등학생 대상이라 밸런스는 후하게 |
| `const views` | 해시 라우팅 대상 화면 목록 |
| `vb` (`src/games/basket/`) | 3D 블록 바구니: 단계 표 `VBLV`, 모형 `VBM`(f(x,y,z)+dots), 블록 만들기 `vbBuild`, 겉 블록 `vbOpen`/`vbTake`, 가져가기 `vbSettle`, 판 만들기 `vbGen`(한 바구니씩 푸는 순서 `seq` → 4줄), 3D 그리기 `vbView`/`vbModel`. 단계는 `S.basket.lv`. 숫자는 `tools/specs/basket.md` |
| `hi` (`src/base/js/hello.js`) | 메인 인사말 `hiShow`(말 모음은 `hello-lines.js`: 한 줄에 `한국어|영어`, `@`=이름, 줄만 더하면 됨), 왼쪽 위 이름 바꾸기 `#hiBtn`. 이름 `S.nick`(낱말 번호)은 `setNick`으로만 바꾼다(랭킹 별명과 같이 바뀜). 처음 온 날 `S.met` |
| `pcFit` (`src/base/js/pc-fit.js`) | PC(마우스, 가로 1000px 이상)에서 게임 화면을 창에 맞게 통째로 확대(CSS zoom)하고 설명을 옆 칸으로 옮김. 새 게임도 저절로 된다. 누른 자리는 `getBoundingClientRect` 비율로 셈하고, style px에 넣을 값은 `pcR(요소)`와 `/pcFit.z`를 쓴다. 뺄 화면은 `PCSKIP`, 세로로 긴 판의 너비 제한은 `responsive.css` |
| `wr` (`src/base/js/rank.js`) | 이번 주 랭킹: 켜기 `RANK={url,school}`(url이 비면 안 보임), 메인 카드 1위 `wrFirst`·`wrTop`, 아래 탭과 랭킹 화면(`#ranking`) `wrPage`, 게임에서 `rankStart(게임)`·`rankEnd(게임, 점수, 초)`만 부름, 순위 창 `wrShow`, 보내기 `wrLoad`. 서버는 `server/`(Cloudflare Worker + D1), 시험 `node --no-warnings tools/ranktest.mjs`, 학교 목록 `tools/make_schools.py`. 기록 `S.rank`. 학교는 합계만 쌓는다: 번호표(uid)와 학교를 한 요청이나 한 표에 같이 넣지 말 것. 규칙은 `tools/specs/ranking.md`. **점수가 나오는 새 게임에는 처음부터 넣는다**(그 문서의 "새 게임에 랭킹 넣기") |
| `swSet` (`src/base/js/dom.js`, `toggle.css`의 `.sw`) | 켜고 끄는 버튼은 모두 이 스위치(이름 + 초록/회색 알약). "켜짐/꺼짐" 글자 버튼은 만들지 않는다 |
| `jy` (`src/base/js/jelly-art.js`) | 젤리 그림: 덩어리 `jyBlob`(색, 속 무늬, 얼굴), 모양만 `jyShape`. 젤리 쌓기와 블록 채우기가 같이 씀 |
| `sq` (`src/games/squad/`) | 솔캣 비행대(세로로 나는 피하기·쏘기): 심술쟁이 표 `SQF`, 무리 `sqGroup`, 대장 `sqBossStep`(kind 0 부채꼴, 1 빙글, 2 줄무늬), 빗방울 `sqDrop`(최대 `SQMAX`), 기분 풀기 `sqCheer`(둘레 비 지우기 `sqDry`), 야옹 `sqYaw`, 한 프레임 `sqStep`, 그림은 한 번 그려 두고 찍음(`sqSpr`). 기록 `S.squad={best}`. 총·폭발 없이 달래 주는 이야기로 둔다 |
| `jl` (`src/games/jelly/`) | 젤리 쌓기(떨어지는 젤리로 줄 채우기): 모양 표 `JLSH`, 빠르기 `jlTick`, 덩어리 찾기 `jlLumps`, 떨어뜨리기 `jlFallStep`, 굳기 `jlLock`, 줄 확인과 점수 `jlCheck`, 냠냠 찬스 `jlYumUse`, 한 프레임 `jlStep`(`jl.ph`), 젤리 그림 `jlBlob`(→`jyBlob`). 기록 `S.jelly={best}`. 테트리스라는 이름, 모양마다 정해진 색, 세로 판, 칸이 나뉜 블록 그림은 쓰지 않음(까닭과 숫자는 `tools/specs/jelly.md`) |
| `lg` (`src/games/legs/`) | 다리 저려(3D 균형 잡기, WebGL 직접 사용): 단계 표 `LGLV`, 균형 규칙 `lgPhys`, 장면 순서 `lgStep`(`lg.ph`), 넘어짐 `lgFall`, 3D 준비 `lgInit`, 그릴 것 모으기 `lgPut`·`lgAt`, 방 `lgRoom`, 솔캣 `lgCat`, 할머니 `lgGran`, 쟁반 `lgTray`, 3D 그리기 `lgRender`, 글과 기울기 판 `lgHud`·`lgDial`. 기록 `S.legs={lv,best,stars}`. 숫자는 `tools/specs/legs.md` |
| `yn` (`src/games/yarn/`) | 털실 풀기(색 골라 풀기): 단계 표 `YNLV`, 그림 `YNPIC`, 한 색 풀기 `ynPull`, 답 찾기 `ynSolve`(기준 횟수), 판 만들기 `ynGen`, 색 고르기 `ynPick`, 되돌리기 `ynUndo`, 담요 그림 `ynBake`·`ynCell`·`ynShow`, 한 프레임 `ynStep`(풀리는 실 `yn.an`이 끝난 뒤 `ynWin`). 기록 `S.yarn={lv,best,stars}`. 숫자는 `tools/specs/yarn.md` |
| `rg` (`src/games/ring/`) | 고리 풀기(틈 맞추기): 단계 표 `RGLV`, 걸림 규칙 `rgLink`·`rgSettle`, 돌리기 `rgTurn`, 답 찾기 `rgSolve`(기준 횟수), 판 만들기 `rgGen`, 누르기 `rgTap`, 되돌리기 `rgUndo`, 그리기 `rgArc`·`rgDraw`(얽힌 모습), 한 프레임 `rgStep`(날아가는 고리 `rg.fly`가 끝난 뒤 `rgWin`). 기록 `S.ring={lv,best,stars}`. 숫자는 `tools/specs/ring.md` |
| `td` (`src/games/room/`) | 방 정리(겹친 물건 담기): 단계 표 `TDLV`, 물건 그림 `TDK`(Path2D 문자열), 판 만들기 `tdGen`(치우는 순서 먼저), 담기 규칙 `tdPut`, 집기 `tdPick`, 솔캣 옮기기 `tdHop`, 방 배경 `tdRoom`, 한 프레임 `tdStep`(날아가는 물건 `td.fly`가 끝난 뒤 `tdWin`). 기록 `S.room={lv,best,stars}`. 숫자는 `tools/specs/room.md` |
| `xt` (`src/games/tree/`) | 트리 불 켜기(거울 퍼즐): 단계 표 `XTLV`, 트리 모양 `XTSH`, 빛길 `xtTrace`, 최소 뒤집기 찾기 `xtSolve`, 판 만들기 `xtGen`, 뒤집기 `xtFlip`, 한 프레임 `xtStep`(빛이 끝까지 닿은 뒤 `xtWin`). 기록 `S.tree={lv,best,stars}`. 숫자는 `tools/specs/tree.md` |
| `pn` (`src/games/piano/`) | 피아노 놀이(12-21 드럼 놀이에서 바뀜, `#drum`은 `route`가 `#piano`로 넘김): 곡 표 `PNSONG`(저작권이 끝난 동요만. 가락 악보 `bars`, 마디별 화음 `ch`), 음표·반주 만들기 `pnMake`(같은 음 = 같은 건반), 전자 피아노 소리 `pnKey`, 누르기 `pnHit`, 박자 맞추기 `pnCalStart`/`pnCalEnd`(보정 `S.piano.ofs`), 한 프레임 `pnStep`. 곡별 최고 % `S.piano.best`. 숫자는 `tools/specs/piano.md` |
| `cm` (`src/games/camp/`) | 캠핑장 퍼즐: 단계 표 `CMLV`, 판 만들기 `cmGen`(답 `cmQueens`, 구역 `cmGrow`, 답 세기 `cmCount`, 쉬운 생각 풀이 `cmLogic`), 규칙 검사 `cmCheck`, 도와주기 `cmBlocked`, 힌트 `cmHint`. 단계는 `S.camp.lv`에 저장. 숫자는 `tools/specs/camp.md` |
| `ff` (`src/games/firefly/`) | 반딧불 길: 단계 표 `FFLV`, 들판 만들기 `ffField`(꽃 자리 `ffPlace`, 길 `ffRoute`), 꽃 고르기 `ffPick`, 긋기 판정 `ffMove`, 한 프레임 `ffStep`. 숫자는 `tools/specs/firefly.md` |
| `fs` (`src/games/fishing/`) | 얼음낚시: 물고기 표 `FSK`, 단계 표 `FSLV`, 한 프레임 `fsStep`, 닿음 `fsTouch`, 올리기 `fsLand`(점수 합 × 마릿수), 걸림 `fsSnag`. 숫자는 `tools/specs/fishing.md` |
| `hn` (`src/games/horn/`) | 빙하 나팔: 빠르기 표 `HNLV`, 묶음 크기 `HNSZ`, 가락 목록 `HNMEL`(파는 솔솔파미도에만), 묶음 만들기 `hnSpawn`, 펭귄 따라 부르기 `hnDone`, 반주 `hnBand`, 누르기 `hnPress`, 하트 `hnBad`. 숫자는 `tools/specs/horn.md` |
| `sb` (`src/games/snow/`) | 눈덩이 굴리기: 눈밭 칸 `sb.g`(12px, 0 풀밭~1 눈), `sbClear`가 먹은 양을 돌려줌, `sbGoal` 목표 크기, `sbStack` 몸통·머리 올리기. 숫자는 `tools/specs/snow.md` |
| `const UT`, `const TEAM` | 공책 대전 유닛 15종 스탯·팀(파랑/빨강 볼펜). 특수 필드: `kb`(밀치기), `aoe`(둘레 공격), `kami`(자폭 반경), `heal`(치료량, 아군 대상), `split`(죽으면 갈라질 유닛), `fly`(겹침 무시), `hide`(팔레트에 안 보임: clipS), `shot`(band/glue/staple/tape/beam) |
| `window.claude?.hot` | 아티팩트 핫리로드 snapshot/ready |

공책 대전 구현: Canvas 2D, 공간 격자(Map, 셀 40), 0.25초마다 최근접 적 재탐색, 겹침 밀어내기, 투사체(band/glue/staple/tape, tape는 `u.st` 묶기), 형광펜 광선(`B.bm`), 배경 캔버스에 얼룩, Web Audio 합성음. 캔버스 아래 `#bCnt`에 편·종류별 병사 수.
모드: `B.mode` 0=자유(종류마다 한 편, 색은 `KC`, 반창고는 중립 치료사), 1=팀 대전(캔버스 왼쪽 반=파랑, 오른쪽=빨강, `#bStart` 누르기 전엔 `step` 안 돌림). 편 판정은 `fac`/`foe`/`neut`, 색은 `colOf`.
팀 대전 기록: 시작 때 `B.st`(시작 병력, 0.25초마다 `hist`, 쓰러진 시각 `deaths`, 처치 수 최고 `mvp`) 생성, `hurt(o,n,공격자)`가 처치를 셈. 끝나면 `showEnd`(큰 승리 문구+새 전투/결과 보기), `openStats`가 SVG 그래프·편별 표·카드 3장(최고의 병사, 가장 치열했던 3초, 역전승/살아남은 병사).
화면: `#bbox`가 `position:fixed` 전체 화면, 도구는 `.bhud`로 위에 띄움(왼쪽 위 제목, 오른쪽 위 버튼, 아래 가운데 `.bpal` 병사/지형 탭). 전투 화면일 때 `body.bfull`로 스크롤 막음.
지형: `TR`(wall/milk/crumb/tack/erase), 격자 `T.g`(셀 `TC`=10px, 1벽 2우유 3가루 4압정), 별도 캔버스 `#btr`에 `T.dirty`일 때만 다시 그림. 벽은 막힘(비행 유닛·포탄은 통과, 고무줄·테이프는 막힘). 길찾기: 0.3초마다 편별로 적 위치에서 BFS 거리 지도(`FL`, `buildFlow`), 목표까지 직선이 벽에 막히면(`los`) `flowDir`로 거리가 줄어드는 칸을 따라감. 근접·고무줄·테이프는 직선이 막히면 공격 대신 이동. 그래도 못 가면 축 미끄러짐→`u.side` 방향 옆걸음. 그리기는 `brush(k,x,y)`가 유닛/지형 공통 처리.
창이 가려지면 rAF가 멈춰 전투가 안 움직임: 테스트는 rAF를 가로채 수동으로 프레임을 돌리는 식으로.

새 게임은 `/new-game` 스킬(`.claude/skills/new-game/SKILL.md`) 순서로: 기획서(`tools/specs/<게임>.md`) → 확인 → 제작 → 플레이 테스트 → 배포. 등록할 곳: `src/index.html`의 `@@` 줄(card·style·view·game), 홈 카드(`data-date`) + `<section id="v-이름">` + `views` 배열 등록 + 해시 `#이름` + 푸터 놀이 설명서 링크 + `gen_pages.py`의 PAGES·ORDER + `page_extra.py`의 EXTRA + 자랑 문구 `BRAG`. 빠뜨리면 `python tools/check.py`가 알려 준다. neal.fun 등 남의 게임을 그대로 베끼지 않는다(재미 요소만 참고, 내용·이름·그림은 새로).

## 로컬 테스트
```powershell
cd "G:\내 드라이브\02_workspace\web_casual"; python tools/build.py; python -m http.server 8765
```
→ http://127.0.0.1:8765/ (`python3` 아님, `python`).
주의: 창이 가려진(비활성) 브라우저에서는 requestAnimationFrame이 멈춰 전투가 정지한 것처럼 보임. 버그 아님, 창을 앞으로.

자동 플레이 테스트: `node tools/playtest.mjs <게임>`(또는 `all`, 약 2분). 화면 없는 크롬으로 휴대폰·PC·영어 화면을 열어 오류·넘침을 보고 `tools/bots/<게임>.js` 봇을 돌린 뒤 스크린샷을 남김. 테스트용 코드는 사본에만 들어가므로 `index.html`에 넣었다 지울 필요 없음.
새 PC에서 다른 폴더에서도 `/new-game`을 쓰려면 `~/.claude/skills/new-game`을 이 폴더의 스킬로 링크.

## GitHub (원본 저장소 + 공개 서비스)
- 저장소: https://github.com/hogenius/web_casual (공개, 브랜치 `main`)
- GitHub Pages: https://solcat.my/ (도메인 가비아 구매, DNS는 가비아 DNS 관리에 A 4개 + www CNAME, 저장소 루트 `CNAME` 파일. 옛 주소 hogenius.github.io/web_casual/ 은 자동 이동. main 브랜치 루트, push하면 1~2분 뒤 반영)
- 커밋 작성자: 저장소 로컬 설정 `hogenius` / `756226+hogenius@users.noreply.github.com` (개인 이메일 노출 방지)
- 이 폴더는 프로젝트 규칙상 git 사용 OK (ds_trunk의 SVN 규칙과 무관).
- 수정 후 올리기 (직접 `git push` 하지 말고 이걸로):
  ```powershell
  cd "G:\내 드라이브\02_workspace\web_casual"; python tools/deploy.py "변경 내용"
  ```
  `src/` 합치기 → 소개 페이지 생성 → 바뀐 게임의 미리보기 그림만 다시 찍기 → `tools/check.py` 검사 → 커밋·푸시 → solcat.my 내용이 커밋과 같아질 때까지 확인. 검사 오류면 아무것도 안 올림. `--dry`는 커밋 직전까지만, `--stage 폴더`는 아티팩트용 `index.html` 복사.
  `git add -A`로 올리므로 올리기 전 `--dry`로 변경 목록 확인.
- 새 PC 준비: `winget install Git.Git GitHub.cli` → `gh auth login --web` → `gh auth setup-git`.
  (터미널에서 `gh auth login` 실행 시 `Authenticate Git…? (Y/n)` 질문에서 Enter 필요)
- `.git`도 Google Drive로 동기화됨 → **두 PC에서 동시에 수정 금지**. 작업 시작 전 `git status`/`git pull`로 확인.
- 도메인 구매 후: 저장소 Settings → Pages → Custom domain 에 입력 + DNS 설정.

## 배포 (Claude 아티팩트)
- slug: `daaef955-03aa-4f02-b182-2fb4b2130c44`
- URL: https://claude.ai/artifact/U1EMaFb7gYXjo4EL5cQo2B (현재 본인만 열람, read=owner)
- 말투: 화면에 보이는 설명·안내·게임 메시지는 모두 존댓말 해요체("~해요", "~하세요"). 푸터만 합니다체. 손님·캐릭터 대사도 존댓말. 연표 제목("~가 세워지다")은 제목형 유지
- 방문 통계: GoatCounter(쿠키 없음) https://hogenius.goatcounter.com — 첫 `<script>`의 `gcCount(v)`가 route()마다 `/#게임` 경로로 1회 집계, solcat.my 호스트에서만 동작
- 제목: 솔캣 놀이터 (로고는 "솔캣" + 미끄럼틀 아이콘 + "놀이터")
- 푸터(`<footer class="foot">`, id는 `ft*` 접두사 — 방구 정거장이 `fCnt`·`fNew` 사용 중): 새 소식 `#ftUpd`(게임 추가·큰 업데이트 때 날짜와 문구를 손으로 갱신), 장난감 수 `#ftCnt`(홈 카드 수 자동), 기록 지우기 `#ftClr`(두 번 눌러야 삭제, localStorage 키 제거 후 새로고침)
- 절차:
  1. `get_artifact`로 현재 version 확인 → `base_version`
  2. G: 경로는 publish_files가 거부함 → **세션 scratchpad에 `index.html` 복사**(`deploy.py --stage 폴더`) 후 그 경로로 `publish_files` (`as: index.html`, slug, base_version)
  3. `edit_version`으로 아티팩트만 따로 고치지 말 것 — `src/`가 기준

## 이름·도메인 결정 현황 (2026-12-09)
- 이름 변천: 딴짓 연구소 → 오분놀이터 → 생뚱놀이터 → **솔캣 놀이터** (2026-12-09, 도메인 solcat.my에 맞춤. 부제 "맥락 없이 재밌는 웹 장난감")
- 도메인: **solcat.my** (2026-12-09 사용자가 가비아에서 구매, 만료 2027-12-09). GitHub Pages 연결 완료, Enforce HTTPS 켬.
- DNS: 가비아 "DNS 관리" 툴(도메인 상세의 "DNS 호스트"는 글루 레코드용이라 아님)에 A @ 185.199.108~111.153 4개 + CNAME www → hogenius.github.io.

## 남은 아이디어
- 공책 대전 밸런스: 예시 전투에서 파랑이 일방적으로 이김
- 요리 게임 등급 점수 기준(ranks)은 감으로 정함, 실제 플레이로 조정 필요
- 요리 게임 효과음: `sfx(k)`(Web Audio 합성) + `sizzleSet`(지글지글 반복 노이즈, 불 위 재료 수 비례). 켜고 끄기 `S.cookSnd`. 공책 대전 소리(`snd`)는 별도.
- 선생님용 안내 섹션 / QR 코드
- 도메인 구매 후 정적 호스팅 배포
