# 생뚱놀이터 (web_casual)

맥락 없이 재밌는 웹 장난감. 직접 만든 웹 미니게임 포털.
이름 변천: 딴짓 연구소 → 오분놀이터 → 생뚱놀이터

- 공개 주소(GitHub Pages): https://hogenius.github.io/web_casual/
- 저장소: https://github.com/hogenius/web_casual
- 배포(Claude 아티팩트): https://claude.ai/artifact/U1EMaFb7gYXjo4EL5cQo2B
- 아티팩트 slug: `daaef955-03aa-4f02-b182-2fb4b2130c44`
- 현재는 본인만 열람 가능. 공유는 아티팩트 페이지의 공유 버튼으로.

## 구성

단일 파일 `index.html` (HTML + CSS + JS, 외부 의존성은 Google Fonts뿐).
해시 라우팅으로 화면 전환.

| 주소 | 게임 | 장르 | 핵심 |
|---|---|---|---|
| `#` | 포털 홈 | - | 카드 그리드 (4열 → 2열 → 1열) |
| `#ramen` | 라면 물 맞추기 | 타이밍 | 누르는 동안 물 붓기, 냄비마다 수압·잔류 물(lag) 다름, 5판 합계 등급 |
| `#acorn` | 도토리 공장 | 클리커 | 클릭 + 일꾼/설비 구매(가격 ×1.15), 자동 저장 |
| `#kitchen` | 부엌 연금술 | 조합 | 기본 재료 8 + 레시피 27, `RECIPES` 배열에 추가하면 확장 |
| `#battle` | 공책 대전 | 전투 샌드박스 | 드래그로 유닛 소환, Canvas 2D, 공간 격자 + 자동 타겟팅 |

## 저장

`localStorage` 키 `ttanjit-lab` (구 이름 시절 키, 기존 기록 호환을 위해 유지).
도토리 공장 진행, 부엌 발견 목록, 라면 최고 점수 저장. 전투는 저장 안 함.

## 수정 → 재배포

1. `index.html` 수정
2. Claude Code에게 "생뚱놀이터 재발행" 요청 (위 slug로 publish, 절차는 `CLAUDE.md`)
3. 로컬 확인: 이 폴더에서 `python -m http.server 8765` → http://127.0.0.1:8765/

## 도메인 (미구매)

후보 stplay / stpg. `.com`은 둘 다 등록됨. 추천: **stplay.kr** (가비아 17,600원 첫해 / 24,200원 갱신).
조사 상세는 `CLAUDE.md`의 "이름·도메인 결정 현황".

## 아이디어 메모

- 공책 대전 밸런스: 예시 전투에서 파랑이 일방적으로 이김
- 새 게임 후보 추가 시 카드 + `<section id="v-이름">` + `views` 배열에 등록
