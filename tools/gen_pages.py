# -*- coding: utf-8 -*-
"""게임별 소개 페이지 생성기.

index.html의 홈 카드(제목·그림·소개)와 아래 PAGES 글을 합쳐
/<게임>/index.html 과 tools/og_src/<게임>.html(미리보기 그림 원본)을 만든다.
새 게임을 넣으면 PAGES에 글을 추가하고 다시 실행한다:
    python tools/gen_pages.py
og/*.png 는 bash tools/render_og.sh 로 크롬 헤드리스로 찍는다.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from page_extra import EXTRA, THEMES  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
LASTMOD = '2026-12-19'

# 새 게임이 아닌 큰 변경만 적는다(새 게임은 홈 카드 data-date로 자동). 최신이 위.
NOTES = [
    ('2026-12-19', '게임마다 부모님·선생님 안내와 놀고 나서 나눌 이야기를 덧붙이고, 주제별 놀이 모음과 사이트 소개 페이지를 만들었어요.'),
    ('2026-12-19', '솔캣 블록 바구니: 모형이 천천히 저절로 돌고, 화면에 보이는 블록만 바구니에 담기도록 바뀌었어요. 단계가 오르면 모형 속 블록과 함정 바구니가 나와요.'),
    ('2026-12-16', '솔캣 채소 썰기에 10초 타임어택 모드가 생겼어요.'),
    ('2026-12-11', '놀이마다 설명서 페이지가 생겼어요.'),
]

# 게임별 글: how(놀이 방법), good(이런 점이 좋아요), tip(꿀팁)
PAGES = {
 'ramen': dict(
  desc='버튼을 꾹 누르고 있다가 눈금에 딱 맞춰 떼는 라면 물 붓기 게임. 손을 뗀 뒤에도 물이 조금 더 흘러요.',
  how=['버튼(컴퓨터는 스페이스바)을 누르고 있는 동안 냄비에 물이 나와요.',
       '냄비에 그려진 눈금에 물이 딱 닿을 때 손을 떼요.',
       '라면마다 물 나오는 세기가 달라서 매번 감을 새로 잡아야 해요.',
       '손을 뗀 뒤에도 물이 조금 더 흐르니 살짝 일찍 떼는 게 비결이에요. 5번 부어서 합계 점수로 등급이 나와요.'],
  good=['"조금 더", "조금 덜" 같은 양 감각과 타이밍을 몸으로 익혀요.',
        '한 판이 몇 초라서 잠깐 쉬는 시간에 하기 좋아요.'],
  tip='처음 한두 판은 물이 얼마나 더 흐르는지 관찰하는 판이라고 생각하세요.'),
 'acorn': dict(
  desc='도토리를 하나씩 줍다가 다람쥐를 고용하고, 결국 로켓까지 쏘는 방치형 클릭 게임.',
  how=['큰 도토리를 눌러 하나씩 주워요.',
       '모은 도토리로 다람쥐, 도토리나무, 컨베이어 벨트 같은 일꾼과 설비를 사요. 산 것들은 가만히 있어도 도토리를 모아 줘요.',
       '물건을 살수록 값이 조금씩 비싸지니 무엇을 먼저 살지 골라요.',
       '도토리를 충분히 모으면 "환생"으로 처음부터 다시 시작하는 대신 생산량이 두 배, 세 배로 늘어나요.'],
  good=['천, 만, 억처럼 숫자가 커지는 걸 눈으로 보며 큰 수에 익숙해져요.',
        '"지금 살까, 모았다가 더 좋은 걸 살까" 같은 계획 세우기를 해 봐요.'],
  tip='기록은 자동으로 저장돼요. 창을 닫았다가 다시 와도 이어서 할 수 있어요.'),
 'kitchen': dict(
  desc='재료 두 개를 섞어 한식을 하나씩 발견하는 조합 게임. 김치볶음밥까지 갈 수 있을까요?',
  how=['물, 불, 쌀, 밀가루, 계란, 배추, 고춧가루, 소금 같은 기본 재료로 시작해요.',
       '재료 두 개를 고르면 섞여서 새 재료나 요리가 나와요. 예를 들어 물과 불을 섞으면 끓는 물이 돼요.',
       '새로 만든 요리는 다시 재료가 되니, 발견할수록 만들 수 있는 게 늘어나요.',
       '지금까지 발견한 개수가 "10 / 35"처럼 표시돼요. 모두 35가지예요.'],
  good=['"이거랑 이거를 합치면 뭐가 될까?" 하고 추리하는 힘을 길러요.',
        '김치, 떡, 국수처럼 우리 음식이 무엇으로 만들어지는지 알게 돼요.'],
  tip='막히면 최근에 발견한 노란 칩을 다른 재료와 하나씩 섞어 보세요.'),
 'battle': dict(
  desc='문구 병사를 공책 위에 그어서 소환하면 알아서 싸우는 전략 게임. 파랑 볼펜 대 빨강 볼펜!',
  how=['아래 목록에서 지우개 방패병, 연필 창병, 30cm 자 기사 같은 문구 병사를 골라요.',
       '공책 위를 드래그하면 그은 자리에 병사들이 줄지어 나타나요.',
       '파랑 팀과 빨강 팀을 모두 놓은 뒤 전투를 시작하면 병사들이 알아서 싸워요.',
       '병사마다 체력, 공격력, 사거리, 특수 능력(밀치기, 둘레 공격, 치료 등)이 달라요.'],
  good=['어떤 병사를 어디에 얼마나 둘지 생각하며 전략을 세워 봐요.',
        '같은 조건에서 배치만 바꿔 다시 싸우면 결과가 어떻게 달라지는지 실험할 수 있어요.'],
  tip='같은 병사만 잔뜩 놓기보다 앞에는 튼튼한 병사, 뒤에는 멀리 쏘는 병사를 두면 잘 버텨요.'),
 'grill': dict(
  desc='불 위 고기와 채소는 아래쪽만 익어요. 언제 뒤집을지가 전부인 굽기 게임.',
  how=['빈 자리를 누르면 재료가 올라가고, 재료를 누르면 뒤집혀요.',
       '불에 닿은 아래쪽만 익어요. 재료 아래 막대는 윗면과 아랫면이 익은 정도예요.',
       '아랫면 막대가 초록 칸에 들어오면 뒤집고, 두 막대가 다 초록 칸이면 반짝이는 "꺼내요"를 눌러요.',
       '연기가 나면 이미 타기 시작한 거예요. 제한 시간 안에 얼마나 잘 구웠는지 점수가 나와요.'],
  good=['여러 개를 동시에 지켜보며 순서를 정하는 연습이 돼요.',
        '"아직", "지금", "늦었다"를 눈으로 판단하는 타이밍 감각을 길러요.'],
  tip='한꺼번에 많이 올리기보다 서너 개만 돌려 가며 구우면 덜 태워요.'),
 'bungeo': dict(
  desc='반죽, 팥, 뒤집기, 꺼내기. 손님 주문대로 붕어빵을 구워 파는 게임.',
  how=['틀을 누를 때마다 반죽 붓기(속까지 한 번에) → 뒤집기 → 꺼내기 순서로 진행돼요.',
       '넣을 속(팥, 슈크림)은 손님 주문에 맞춰 저절로 골라져요. 버튼으로 직접 바꿀 수도 있어요.',
       '틀 아래 막대는 앞면과 뒷면이 익은 정도예요. 막대가 초록 칸에 들어오고 안내 글자가 초록으로 반짝이면 뒤집거나 꺼낼 때예요.',
       '손님이 주문한 맛을 다 채우면 보너스 점수! 90초 동안 얼마나 팔 수 있을까요?'],
  good=['정해진 순서를 지키며 여러 틀을 번갈아 돌보는 연습이 돼요.',
        '주문을 보고 맞추는 집중력을 길러요.'],
  tip='한꺼번에 여섯 틀을 다 채우기보다 두세 틀씩 차례로 구우면 타지 않게 돌보기 쉬워요.'),
 'money': dict(
  desc='어느 날 생긴 100억 원. 떡볶이부터 전용 비행기까지 마음껏 써 보는 게임.',
  how=['용돈으로 100억 원을 받았다고 상상해요.',
       '먹을 것, 탈 것, 집, 무인도, 착한 일까지 67가지 물건 중에서 사고 싶은 걸 골라 담아요.',
       '위쪽 버튼으로 종류를 골라 볼 수 있고, 남은 돈이 바로바로 줄어들어요.',
       '100억 원을 다 쓰려면 생각보다 오래 걸려요. 가격은 대략이에요.'],
  good=['만, 억 같은 큰 돈의 단위와 물건값의 차이를 실감해요.',
        '"이 돈이면 떡볶이를 몇 그릇 살까?" 같은 셈을 자연스럽게 해 봐요.'],
  tip='착한 일 칸에는 나무 한 그루 심기, 먼 나라에 학교 짓기처럼 남을 돕는 데 쓰는 항목도 있어요.'),
 'rope': dict(
  desc='줄넘기 줄을 계속 늘리면 기린, 남산타워, 에베레스트를 지나 달까지 닿을까요?',
  how=['화면을 아래로 내리면 줄넘기 줄이 점점 길어져요.',
       '줄이 개미 키, 연필 길이, 고양이 몸길이처럼 익숙한 것들과 차례로 같아져요.',
       '더 내려가면 기린, 건물, 산, 그리고 우주까지 이어져요.',
       '각 단계마다 그 길이에 대한 짧은 설명이 나와요.'],
  good=['센티미터, 미터, 킬로미터 같은 길이 단위를 비교하며 크기 감각을 키워요.',
        '세상에서 높고 긴 것들이 얼마나 큰지 한눈에 비교해 봐요.'],
  tip='끝까지 가면 정말 멀리 가요. 천천히 내리면서 설명을 읽어 보세요.'),
 'lunch': dict(
  desc='식판이 찰수록 규칙이 늘어나는 급식 퍼즐. 김치는 꼭, 고기는 하나만!',
  how=['음식을 눌러 식판에 담고, 식판의 칸을 누르면 다시 빠져요.',
       '화면에 나온 규칙을 모두 지키면 새 규칙이 하나 더 생겨요.',
       '규칙 열 가지를 한꺼번에 지키는 게 목표예요.',
       '식단표가 스무 가지라 고를 때마다 규칙이 달라요.'],
  good=['여러 조건을 동시에 만족시키는 논리 퍼즐이라 생각하는 힘을 길러요.',
        '"이걸 넣으면 저 규칙이 깨지네" 하고 고쳐 가는 과정이 재밌어요.'],
  tip='새 규칙이 생기면 이미 담은 음식부터 하나씩 다시 확인해 보세요.'),
 'pizza': dict(
  desc='손가락으로 피자 도우를 한 바퀴! 얼마나 동그란지 손님이 점수를 매겨요.',
  how=['도마 위에 손가락(또는 마우스)으로 원을 한 바퀴 그리고 손을 떼요.',
       '얼마나 완벽한 동그라미인지 점수가 바로 나와요.',
       '손님이 점수에 따라 다른 반응을 보여요.',
       '최고 기록이 저장되니 기록 깨기에 도전해 보세요.'],
  good=['손을 천천히, 고르게 움직이는 손 조절력을 길러요.',
        '원이 어떤 모양인지, 찌그러지면 어디가 문제인지 눈으로 확인해요.'],
  tip='크게 그릴수록 작은 흔들림이 덜 티 나서 점수가 잘 나와요.'),
 'time': dict(
  desc='빅뱅에서 출발해 공룡, 한글, 거북선을 지나 지금 우리 교실까지 가는 시간 여행.',
  how=['연표를 옆으로 밀면서 지나가요.',
       '사건 사이의 줄이 길수록 그 사이에 오랜 시간이 걸렸다는 뜻이에요.',
       '아래 시대 버튼을 누르면 그 시대로 바로 가요.',
       '76가지 사건에 짧은 설명이 붙어 있어요.'],
  good=['우주, 지구, 사람의 역사가 얼마나 긴지 비교하며 시간의 크기를 느껴요.',
        '한글 창제, 거북선처럼 교과서에 나오는 사건을 순서대로 이어 볼 수 있어요.'],
  tip='처음엔 빅뱅부터 천천히 밀어 보세요. 공룡이 나오기까지 얼마나 먼지 놀라워요.'),
 'fart': dict(
  desc='누를 때마다 다른 방구! 숨은 방구 13가지를 모두 찾아보는 소리 장난감.',
  how=['큰 버튼을 누르면 방구 소리가 나요. 누를 때마다 소리가 달라요.',
       '꾹 오래 누르거나 빠르게 여러 번 누르면 숨은 방구가 나오기도 해요.',
       '찾은 방구는 도감에 모여요. 모두 13가지예요.',
       '소리를 켜고 해야 더 재밌어요.'],
  good=['누르는 방법을 바꿔 가며 숨은 규칙을 찾아내는 탐험 놀이예요.',
        '친구나 가족과 같이 웃기 좋은 장난감이에요.'],
  tip='도감에 물음표로 남은 방구는 누르는 길이나 빠르기를 바꿔 보세요.'),
 'gugu': dict(
  desc='손님이 외친 구구단 층으로 엘리베이터를 운전하는 구구단 연습 게임.',
  how=['손님이 "6×7층!" 하고 외쳐요.',
       '숫자 버튼으로 답을 누르고 확인을 누르면 그 층으로 손님을 데려다줘요.',
       '늦거나 틀리면 하트가 하나 줄고, 하트 3개가 다 없어지면 영업 끝이에요.',
       '연습할 단을 골라 원하는 단만 집중해서 할 수 있어요.'],
  good=['구구단을 시간 안에 떠올리는 연습으로 외운 걸 빨리 꺼내 쓰게 돼요.',
        '자주 틀린 문제가 기록돼서 약한 단을 알 수 있어요.'],
  tip='처음에는 2단, 5단처럼 쉬운 단만 골라 손님을 많이 태워 보세요.'),
 'clock': dict(
  desc='바늘을 보고 몇 시인지 맞히고, 말한 시각으로 바늘을 돌리는 시계 보기 연습.',
  how=['문제는 10개예요. 시계를 보고 몇 시인지 고르거나, 말한 시각이 되도록 바늘을 돌려요.',
       '긴바늘을 손가락으로 돌리면 짧은바늘도 진짜 시계처럼 같이 움직여요.',
       '쉬움(정각·30분), 보통(15분), 어려움(5분) 단계가 있어요.',
       '모르겠으면 포기를 눌러 정답을 보고 넘어가요.'],
  good=['아날로그 시계 읽기를 직접 바늘을 돌리며 익혀요.',
        '긴바늘과 짧은바늘이 어떻게 같이 움직이는지 눈으로 이해해요.'],
  tip='짧은바늘이 숫자 사이에 있으면 "몇 시 반쯤"인지 먼저 생각해 보세요.'),
 'word': dict(
  desc='그림을 보고 글자 조각을 골라 낱말을 완성하는 받아쓰기 퍼즐. 헷갈리는 받침을 조심!',
  how=['문제는 10개예요. 그림과 설명을 보고 글자 조각을 차례대로 눌러 낱말을 만들어요.',
       '스피커 버튼을 누르면 낱말을 소리 내어 읽어 줘요.',
       '쉬움(그림 낱말), 보통(헷갈리는 받침), 어려움(소리와 다른 글자) 단계가 있어요.',
       '모르겠으면 포기를 눌러 정답을 보고 넘어가요.'],
  good=['소리 나는 대로가 아니라 바르게 쓰는 맞춤법을 놀이로 익혀요.',
        '비슷한 글자 조각이 섞여 있어서 받침을 꼼꼼히 보는 습관이 생겨요.'],
  tip='읽어 주기를 듣고, 받침이 무엇인지 소리 내어 한 번 더 말해 보세요. (한국어 낱말 퍼즐이에요.)'),
 'rocket': dict(
  desc='발사 전에 연료 버튼을 연타해 채우고, 왼쪽·가운데·오른쪽 세 줄을 오가며 떨어지는 운석을 피해 높이 날아가는 게임.',
  how=['시작을 누르면 3·2·1 카운트다운이 나와요. 그동안 ⛽ 연료 버튼을 마구 눌러 연료를 채워요. 연료를 많이 넣을수록 처음부터 빠른 속도로 날아요. 더 어렵지만 그만큼 빨리 높이 올라가요.',
       '🚀 발사를 누르거나 카운트가 끝나면 날아올라요. 하늘에서는 왼쪽·가운데·오른쪽 세 줄 중 한 줄을 날아요.',
       '위에서 내려오는 운석을 줄을 옮겨 피해요. 로켓이 길어서 너무 일찍 옮기면 옆으로 지나가는 운석에, 너무 늦으면 앞 운석에 부딪혀요.',
       '❤️는 3개예요. 다 잃으면 끝나요. 높이 올라갈수록 구름 바다, 별밭, 달 근처처럼 하늘이 바뀌어요. 휴대폰은 판의 왼쪽·오른쪽이나 아래 큰 버튼, 컴퓨터는 마우스 왼쪽·오른쪽 클릭이나 ← → 키를 써요.'],
  good=['떨어지는 물체의 속도와 거리를 보고 "언제 움직일지" 판단하는 타이밍 감각을 길러요.',
        '연타로 연료를 채우는 짧은 순간에 손가락 순발력도 쓸 수 있어요.'],
  tip='처음엔 연료를 조금만 넣고 천천히 감을 익혀 보세요. 운석이 로켓 바로 옆을 다 지나간 다음에 줄을 옮기세요. 다음 줄을 미리 보고 어느 칸이 비는지 생각해 두면 훨씬 오래 날 수 있어요.'),
 'tree': dict(
  desc='트리 꼭대기 별에서 내려오는 빛을 거울로 꺾어, 전구를 한꺼번에 모두 켜는 빛 반사 퍼즐.',
  how=['트리 꼭대기 별에서 빛 한 줄기가 아래로 내려와요. 빛은 곧게 가다가 거울을 만나면 옆으로 꺾이고, 트리 밖으로 나가면 끝나요.',
       '거울을 누르면 기울기가 바뀌어요. 기울기는 두 가지뿐이라 한 번 더 누르면 원래대로 돌아와요. 전구는 빛을 막지 않고, 빛이 지나가는 동안 켜져 있어요. 전구가 한꺼번에 모두 켜지면 성공이에요.',
       '1단계는 전구 4개로 시작하고 12단계부터는 8개가 돼요. 빛이 가지 않아도 되는 가짜 거울도 섞여 있어요. 4단계부터는 꽁꽁 언 거울이 나오는데, 돌릴 수는 없지만 처음부터 알맞은 쪽으로 놓여 있어요.',
       '가장 적은 횟수보다 2번까지 더 뒤집으면 별 3개, 2배까지는 2개, 그보다 많으면 1개예요. 힌트는 한 판에 1번 쓸 수 있고, 하트와 시간 제한은 없어요. 모든 판은 풀 수 있어요. 컴퓨터는 방향키로 칸을 고르고 스페이스로 뒤집어요.'],
  good=['빛이 거울에 닿아 꺾이는 방향을 미리 그려 보며 공간 감각과 반사의 원리를 익혀요.',
        '거울 하나가 뒤쪽 길을 통째로 바꾸므로 여러 걸음 앞을 생각하는 힘을 길러요.'],
  tip='아직 안 켜진 전구에서 거꾸로 따라가 보세요. 그 전구로 빛을 보내 줄 수 있는 거울이 어느 것인지 찾으면 길이 보여요.'),
 'piano': dict(
  desc='위에서 네 줄로 내려오는 발바닥 음표가 선에 닿을 때 같은 색 건반을 눌러, 새로 지은 노래 세 곡의 가락을 직접 연주하는 리듬 게임.',
  how=['판에서 노래를 골라요. 아침 산책(쉬움, 100 BPM), 생선 시장(보통, 115 BPM), 별빛 퍼레이드(어려움, 130 BPM) 세 곡 모두 이 게임을 위해 새로 지었어요.',
       '딸깍 소리 4번 뒤에 반주가 시작되고, 발바닥 음표가 네 줄로 내려와요. 음표가 선에 닿을 때 같은 색 건반을 누르면 노래의 그 음이 전자 피아노 소리로 나요. 낮은 음은 왼쪽, 높은 음은 오른쪽 건반으로 내려와서 가락이 올라가면 손도 오른쪽으로 가요. 막대로 이어진 두 음표는 두 건반을 같이 눌러 화음을 내요.',
       '휴대폰은 판 아래 건반 네 개를 두 엄지로 나눠 눌러요. 컴퓨터는 D F J K 키나 방향키 ← ↓ ↑ →, 또는 판의 줄을 눌러요. 선에 딱 맞으면 2점, 조금 빠르거나 늦으면 1점이에요.',
       '놓친 음은 비어서 들리지만 노래는 끝까지 가고 하트는 없어요. 곡이 끝나면 점수가 %로 나오고 70%면 별 1개, 85%면 2개, 95%면 3개예요. 처음 한 번은 딸깍 소리 8번에 맞춰 눌러서 기기마다 다른 소리 늦음을 맞춰요. "박자 맞추기" 버튼으로 언제든 다시 할 수 있어요.'],
  good=['반주를 들으며 박자를 세고, 눈으로 본 것을 손으로 바로 옮기는 협응력을 길러요.',
        '음이 높아지면 오른쪽, 낮아지면 왼쪽으로 가는 건반 배치로 음 높이 감각을 익히고, 두 건반을 같이 누르며 양손 조절을 연습해요.'],
  tip='한 번 칠 때 가락을 귀로 익혀 두면 다음에는 음표보다 노래가 먼저 떠올라 훨씬 잘 맞아요. 두 엄지를 건반 위에 올려 두고 기다리면 늦지 않아요.'),
 'basket': dict(
  desc='작은 블록으로 만든 3D 모형을 돌려 보며, 색 바구니로 화면에 보이는 블록을 모아 모형을 다 치우는 퍼즐.',
  how=['위에는 작은 블록으로 만든 3D 모형이, 아래에는 숫자가 적힌 색 바구니가 네 줄로 서 있어요. 줄마다 맨 앞 바구니만 누를 수 있어요.',
       '바구니를 누르면 가운데 받침으로 올라가요. 받침에 있는 바구니는 지금 화면에 보이는 같은 색 블록을 하나씩 모아요. 뒤에 숨은 블록은 모형을 돌려서 보여 줘야 해요. 모형 속에는 겉에 없는 보라색과 청록색 블록이 한 겹씩 숨어 있어서, 바깥 블록이 빠져 드러나야 가져갈 수 있어요. 숫자는 더 담을 블록 수이고, 다 채운 바구니는 사라져서 칸이 비어요.',
       '받침은 1~2단계는 5칸, 3단계부터는 4칸이에요. 줄 앞쪽에는 속 색 바구니가 함정처럼 섞여 있어서, 너무 일찍 올리면 받침 자리만 차지해요. 꽉 찼는데 어느 바구니도 담을 블록이 없으면 막혀요. "한 칸 더"는 한 판에 1번 받침을 1칸 늘려 주고, "다시 하기"는 같은 판을 처음부터 해요. 하트와 시간 제한은 없어요.',
       '모형을 손가락으로 끌면 빙글 돌아가서 뒤쪽도 볼 수 있어요. 손을 떼고 가만히 두면 천천히 저절로 돌아요. 컴퓨터는 1~4 키로 바구니를 고르고 방향키로 모형을 돌려요. 모형은 버섯, 나무, 당근, 펭귄, 물고기, 오리, 솔캣, 집, 로켓, 케이크 차례로 나오고, 블록은 1000개쯤에서 시작해 15단계부터 1400개쯤이 돼요. 모든 판은 풀 수 있는 순서가 있어요.'],
  good=['어떤 바구니를 먼저 올려야 막히지 않을지 미리 생각하는 계획력을 길러요.',
        '모형을 돌려 보며 앞, 뒤, 안쪽을 떠올리는 공간 감각을 써요.'],
  tip='지금 화면에 많이 보이는 색의 바구니부터 올려 보세요. 보라색과 청록색 바구니는 겉이 꽤 벗겨진 뒤에 올려요. 받침이 거의 찼으면 담을 블록이 바로 있는 바구니를 골라요.'),
 'camp': dict(
  desc='색깔 구역마다, 가로줄과 세로줄마다 텐트를 하나씩 놓는 생각 퍼즐. 텐트끼리는 붙이면 안 돼요.',
  how=['캠핑장이 색깔 구역으로 나뉘어 있어요. 색깔 구역마다 텐트를 딱 1개, 가로줄마다 1개, 세로줄마다 1개 놓아요.',
       '텐트끼리는 붙으면 안 돼요. 코 고는 소리에 잠을 못 자니까 위아래, 옆, 대각선으로도 붙이지 않아요. 규칙에 어긋난 텐트는 바로 빨갛게 보여요.',
       '칸을 한 번 누르면 텐트, 두 번 누르면 ✕(여기는 아님), 세 번 누르면 빈칸이에요. 손가락으로 죽 끌면 ✕가 한꺼번에 칠해져요. 컴퓨터는 방향키로 칸을 고르고 스페이스는 텐트, X 키는 ✕예요.',
       '도와주기를 켜 두면 텐트 때문에 못 오는 칸이 흐려져요. 힌트는 한 판에 1번 쓸 수 있어요. 판은 5×5에서 시작해 13단계부터 8×8이 되고, 모든 판은 답이 하나라 찍지 않고 풀 수 있어요. 시간 제한은 없고, 다음에 와도 그 단계부터 이어서 해요.'],
  good=['"여기 아니면 저기"처럼 차근차근 따져 보는 논리력을 길러요.',
        '가로, 세로, 구역을 한꺼번에 살피며 끈기 있게 푸는 힘을 키워요.'],
  tip='칸이 가장 적은 색깔 구역부터 보세요. 한 칸짜리 구역이 있으면 거기는 무조건 텐트예요. 텐트를 놓으면 같은 줄과 주변 칸에 ✕를 쳐 두면 남은 자리가 잘 보여요.'),
 'firefly': dict(
  desc='반딧불이가 밝힌 꽃길을 기억했다가 똑같은 차례로 이어, 아기 반딧불이들을 집까지 데려다주는 기억력 게임.',
  how=['시작을 누르면 대장 반딧불이가 솔캣의 등불에서 나와 꽃을 하나씩 밝히며 나뭇잎 집까지 날아가요. 어느 꽃을 어떤 차례로 지나는지 잘 보세요.',
       '불이 꺼지면 같은 차례로 꽃을 이어요. 손가락으로 죽 그어도 되고 하나씩 눌러도 돼요. 중간에 손을 떼도 괜찮아요. 컴퓨터는 마우스나 방향키와 스페이스를 써요.',
       '맞으면 꽃이 활짝 피고 아기 반딧불이들이 줄줄이 따라와요. 틀리면 하트가 하나 줄고 맞는 꽃이 반짝여요. 처음부터 다시 하지 않고 거기부터 이어 가요.',
       '길 다시 보기는 한 판에 3번 쓸 수 있어요. 하트 3개를 다 쓰면 끝이고, 5단계를 깰 때마다 하트가 하나 돌아와요. 이을 꽃은 3송이에서 시작해 20단계부터는 9송이가 돼요. 시간 제한은 없어요.'],
  good=['본 것을 차례대로 기억하는 힘과 집중력을 길러요.',
        '자리와 방향을 머릿속에 그려 보는 공간 감각을 써요.'],
  tip='꽃을 하나씩 외우지 말고 길 전체의 모양을 그림처럼 기억해 보세요. "위로, 오른쪽, 다시 위로"처럼 입으로 말하면서 보면 더 잘 기억나요.'),
 'fishing': dict(
  desc='누르면 낚싯줄이 내려가고 떼면 올라와요. 물고기를 줄줄이 꿰어 한 번에 올리는 60초 얼음낚시 게임.',
  how=['판이나 아래 큰 버튼을 누르고 있으면 낚싯줄이 내려가고, 손을 떼면 올라와요. 컴퓨터는 마우스나 스페이스, ↓ 키를 써요.',
       '줄에 닿은 물고기는 바늘 밑에 줄줄이 매달려요. 최대 5마리까지 꿸 수 있고, 매달린 물고기에 닿아도 꿰여요. 노란 물고기는 1점, 줄무늬는 2점, 통통한 보라색은 3점, 맨 밑에 가끔 나오는 별 물고기는 5점이에요.',
       '얼음 구멍까지 올리면 물고기 점수를 더한 다음 마릿수만큼 곱해요. 1점짜리 3마리를 한 번에 올리면 3 × 3 = 9점, 한 마리씩 따로 올리면 3점이에요.',
       '헌 장화나 장난꾸러기 물범에 닿으면 매달린 물고기가 모두 도망가고 잠깐 쉬어야 해요. 이미 얻은 점수는 그대로예요. 물범은 나오기 전에 그쪽 끝에서 공기 방울이 올라와요. 60초가 지나면 끝이고, 그때 줄에 남은 물고기는 점수가 되지 않아요.'],
  good=['더 꿸지 지금 올릴지 스스로 판단하는 연습을 해요.',
        '더하기와 곱하기가 점수에 바로 쓰여서 "한 번에 많이"가 왜 좋은지 느껴요.'],
  tip='처음부터 5마리를 노리지 말고 2~3마리씩 올려 보세요. 톡톡 눌렀다 떼면 한 깊이에 머무를 수 있어요.'),
 'horn': dict(
  desc='쿵짝쿵짝 반주에 맞춰 떠내려오는 크고 작은 빙하를 보고 도, 미, 파, 솔 나팔을 부는 리듬 게임.',
  how=['시작을 누르면 반주가 흐르고 오른쪽에서 빙하가 떠내려와요. 빙하 가운데가 등대 불빛이 비추는 네모 과녁 안에 들어오면 나팔을 불어요.',
       '작은 빙하는 두 가지예요. 하늘색은 도, 연두색은 미 소리가 나고 둘 다 왼쪽 버튼이에요. 점선보다 높은 큰 빙하도 두 가지예요. 분홍색은 파, 보라색은 솔 소리가 나고 둘 다 오른쪽 버튼이에요. 컴퓨터는 마우스 왼쪽·오른쪽 클릭이나 ← → 키를 써요.',
       '빙하는 반주 박자에 맞춰 묶음으로 와요. 처음에는 1개, 2개씩, 갈수록 5개까지 길어지고 빨라져요. "도미솔", "솔솔파미도"처럼 노래하듯 연달아 눌러요. 한 묶음을 다 맞히면 쉬는 동안 펭귄들이 그 가락을 따라 불러요.',
       '반대로 누르거나 놓치면 하트가 줄어요. 한 묶음에서는 1개만 줄고, 하트 3개를 다 잃으면 끝이에요. 10번 연속으로 맞히면 펭귄이 한 마리씩 모여들고 반주 소리도 풍성해져요.'],
  good=['반주를 듣고 박자에 맞춰 누르며 리듬감과 집중력을 길러요.',
        '도, 미, 파, 솔의 높낮이를 귀로 익혀요.'],
  tip='눈으로만 보지 말고 쿵짝 소리를 들어 보세요. 네모 테두리가 박자마다 굵어지니, 고개를 끄덕이며 누르면 쉬워요.'),
 'snow': dict(
  desc='솔캣과 함께 눈덩이를 굴려 키우고, 몸통과 머리를 쌓아 시간 안에 눈사람을 많이 만드는 게임.',
  how=['휴대폰은 게임 화면 밑의 스틱을 밀면 솔캣이 그쪽으로 눈덩이를 굴려요. 컴퓨터는 마우스로 끌거나 화살표 키를 써요.',
       '눈 위를 굴리면 눈덩이가 커져요. 지나간 자리는 눈이 없어져 풀밭이 되고, 시간이 지나면 다시 쌓여요.',
       '점선 동그라미만큼 커지면 위쪽 눈사람 자리로 가져가요. 첫 번째 눈덩이는 몸통, 두 번째는 머리가 돼요.',
       '60초로 시작하고, 눈사람을 완성할 때마다 시간이 늘어나요. 2번째 눈사람부터는 모닥불, 4번째부터는 움직이는 햇볕이 눈덩이를 녹이니 피해서 굴려요.'],
  good=['눈이 남은 길을 미리 살펴보고 어디로 갈지 정하는 계획 세우기를 연습해요.',
        '커질수록 무거워지는 눈덩이를 원하는 곳으로 옮기며 손 조절 감각을 길러요.'],
  tip='왔던 길로 되돌아가지 말고 크게 한 바퀴 돌아 눈사람 자리 쪽으로 오세요. 다 컸을 때 바로 올릴 수 있어요.'),
 'hammer': dict(
  desc='양쪽에서 달려오는 장난꾸러기 너구리를 타이밍에 맞춰 왼쪽, 오른쪽으로 뿅망치를 휘둘러 막는 반응 속도 게임.',
  how=['시작을 누르면 너구리들이 마당 양쪽 끝에서 가운데 솔캣에게 달려와요.',
       '너구리가 솔캣 둘레의 밝은 칸 안에 들어오면 그쪽으로 뿅망치를 휘둘러요. 휴대폰은 판의 왼쪽·오른쪽을 톡 누르거나 아래 큰 버튼을, 컴퓨터는 마우스 왼쪽·오른쪽 클릭이나 ← → 키를 써요.',
       '아무도 없는 쪽으로 휘두르면(헛방망이) 바로 끝나요. 너구리가 솔캣에게 닿아도 끝이에요. 겹쳐서 오는 너구리는 한 번에 같이 맞힐 수 있어요.',
       '너구리 25마리마다 냄비 뚜껑을 든 대장 너구리가 와요. 처음엔 뚜껑으로 막으니 한 번 더 때려야 해요. 갈수록 너구리가 빨라져요.'],
  good=['"지금이야!" 하는 순간을 기다렸다가 누르는 타이밍 감각과 집중력을 길러요.',
        '서두르지 않고 한 번만 정확히 누르는 침착함을 연습해요.'],
  tip='너구리가 보이자마자 누르지 말고, 밝은 칸에 발을 들일 때까지 기다리세요. 두 마리가 붙어서 오면 앞 녀석이 조금 더 가까이 올 때 누르면 둘 다 맞아요.'),
 'bus': dict(
  desc='꽉 막힌 주차장에서 차를 빼내 정류장으로 보내고, 줄 선 손님을 같은 색 차에 태워 보내는 퍼즐 게임.',
  how=['주차장의 차에는 나가는 방향 화살표가 있어요. 화살표 앞이 끝까지 비어 있는 차를 누르면 정류장으로 나가요.',
       '줄 맨 앞 손님은 정류장에 있는 같은 색 차에 알아서 타요. 자리가 꽉 찬 차(4·6·10명)는 출발해요.',
       '정류장은 4칸이에요. 칸이 다 차서 막히면 🆘 도움 칸이 한 번 열려 5칸이 돼요. 칸이 다 찼는데 맨 앞 손님과 같은 색 차가 없으면 실패예요.',
       '막히면 📣 탈 손님 부르기(2번)로 정류장 버스와 같은 색 손님을 줄 앞으로 불러올 수 있어요. 레벨을 깨면 다음 레벨이 열려요.'],
  good=['어떤 차를 먼저 빼야 길이 열리는지 순서를 생각하는 힘을 길러요.',
        '줄 선 손님 색깔을 미리 보고 계획을 세우는 연습이 돼요.'],
  tip='줄 앞쪽 손님 몇 명의 색깔을 먼저 보고, 그 색 차를 빼기 쉬운 순서로 꺼내 보세요. 정류장을 한 색으로 가득 채우지 않는 게 요령이에요.'),
 'elevator': dict(
  desc='엘리베이터를 운전하며 동물 손님은 태우고, 주민으로 변장한 장난꾸러기 너구리는 문을 닫아 막는 관찰력 게임.',
  how=['출발을 누르면 엘리베이터가 30층에 서고 문이 열려요. 1층 놀이터까지 한 층씩 내려가요.',
       '문 앞의 손님을 잘 살펴봐요. 동물 주민은 기다리면 알아서 타요. 주민으로 변장한 너구리는 타기 전에 닫힘 버튼(PC는 스페이스바)을 눌러 막아요.',
       '너구리는 줄무늬 꼬리, 가짜 수염, 너구리 귀, 눈가 무늬, 꼬리 달린 그림자 중 하나가 티가 나요. 아래층으로 갈수록 티가 작아지고 손님도 빨리 타요.',
       '손님 둘이 같이 오면 뒤따라오는 손님도 살펴봐요. 뒤 손님이 너구리라면 앞 손님이 탄 뒤, 너구리가 닿기 전에 닫아요.',
       '꿀벌에 쫓기는 손님은 타자마자 얼른 닫아요. 너구리가 타거나 꿀벌이 들어오면 ❤️가 하나 줄고, 3개를 다 잃으면 끝나요. 손님은 최대 18명까지 태울 수 있어요.'],
  good=['그림 속 작은 차이를 찾아내는 관찰력과 집중력을 길러요.',
        '기다릴지 바로 닫을지 짧은 시간 안에 판단하는 연습이 돼요.'],
  tip='모자, 리본, 안경은 멋을 낸 진짜 주민일 수도 있어요. 얼굴만 보지 말고 꼬리 쪽과 발밑 그림자까지 살펴보세요. 급한 손님은 타는 순간을 기다렸다가 바로 닫으면 돼요.'),
 'riddle': dict(
  desc='솔캣이 내는 말장난 수수께끼를 보기 4개 중에서 골라 맞히는 퀴즈 게임.',
  how=['시작을 누르면 솔캣이 수수께끼를 하나 내요. 아래 보기 4개 중에서 답을 골라요.',
       '틀린 보기는 줄이 그어지고 솔캣이 고개를 저어요. 남은 보기 중에서 다시 골라요.',
       '모르겠으면 💡 힌트를 눌러요. 답의 첫 자음이 나와요(예: ㅎㄷㄷ).',
       '맞히면 왜 그게 답인지 풀이가 나와요. 한 번에 맞히면 ⭐3개, 틀리거나 힌트를 쓸 때마다 하나씩 줄어요. 10문제, 30점 만점이에요.'],
  good=['\'오리가 얼면 언덕\'처럼 소리가 같은 말로 노는 말장난을 즐기면서 낱말 감각을 키워요.',
        '문제를 곧이곧대로만 읽지 않고 다르게 생각해 보는 힘을 길러요.'],
  tip='수수께끼 대부분은 말장난이에요. 문제에 나온 낱말(닭, 개, 코…)이 숨어 있는 보기를 찾아보세요. 풀이를 읽고 친구나 가족에게 내 보면 더 재밌어요!'),
 'proverb': dict(
  desc='속담의 앞부분과 뒷부분을 줄로 이어 완성하는 줄긋기 게임.',
  how=['시작을 누르면 왼쪽에 속담 앞부분 5개, 오른쪽에 뒷부분 5개가 섞여서 나와요.',
       '왼쪽 칸을 누르고 오른쪽 칸을 누르면 줄이 이어져요. 손가락으로 누른 채 반대쪽 칸까지 쭉 끌어도 돼요.',
       '맞으면 색깔 줄이 남고 아래에 속담 뜻이 나와요. 틀리면 내가 이은 엉뚱한 문장을 보여 주니 웃고 다시 이어요.',
       '5개를 다 이으면 한 판 끝! 안 틀리면 ⭐3개, 2번까지 틀리면 ⭐2개, 더 틀리면 ⭐1개예요. 모두 5판, 15점 만점이에요.'],
  good=['티끌 모아 태산, 소 잃고 외양간 고친다처럼 교과서에 자주 나오는 속담 60개를 뜻과 함께 익혀요.',
        '앞뒤 말의 흐름을 따져 보면서 문장을 끝까지 읽고 이해하는 힘을 길러요.'],
  tip='확실히 아는 속담부터 먼저 이으세요. 남은 칸이 줄어들수록 헷갈리는 것도 쉽게 맞힐 수 있어요. 엉뚱한 문장이 나오면 소리 내어 읽어 보세요. 더 잘 기억나요!'),
 'idiom': dict(
  desc='뜻을 읽고 글자 카드 4장을 골라 사자성어를 완성하는 낱말 퍼즐.',
  how=['시작을 누르면 ? 네모 칸 4개와 그 아래 사자성어의 뜻, 글자 카드 12장이 나와요.',
       '뜻을 잘 읽고 글자 카드를 차례로 누르면 왼쪽 칸부터 채워져요. 채운 칸을 누르면 그 카드가 다시 돌아가요.',
       '4칸을 다 채우면 채점해요. 틀리면 자리가 맞은 글자는 초록색으로 남고 나머지 카드는 돌아가니 다시 골라요.',
       '맞히면 한자도 함께 보여 줘요. 한 번에 맞히면 ⭐3개, 틀리거나 💡 힌트를 쓸 때마다 하나씩 줄어요(최소 1개). 10문제, 30점 만점이에요.'],
  good=['일석이조, 작심삼일처럼 교과서와 책에 자주 나오는 사자성어 70여 개를 뜻과 함께 익혀요.',
        '뜻풀이 속 낱말(돌, 새, 사흘…)에서 글자를 떠올리며 한자어의 짜임을 자연스럽게 알게 돼요.'],
  tip='뜻풀이에 숫자나 동물이 나오면 그 글자부터 찾아보세요. \'새 두 마리\'면 이(二)와 조(鳥)처럼요. 모르겠으면 💡 힌트를 눌러 칸에 뜨는 첫 자음을 보세요. ㅅ이면 사, 새, 석…처럼 카드 중에서 골라 봐요.'),
 'juice': dict(
  desc='층층이 섞인 과일 주스를 이 컵 저 컵에 따라서 컵마다 한 가지 맛만 남기는 정리 퍼즐.',
  how=['시작을 누르면 여러 맛 주스가 층층이 섞인 컵들과 빈 컵 2개가 나와요.',
       '컵을 누르면 살짝 들려요. 그다음 부을 컵을 누르면 맨 위 주스가 따라져요. 같은 맛이 여러 칸 이어져 있으면 들어갈 수 있는 만큼 한꺼번에 부어요.',
       '빈 컵이나 맨 위가 같은 맛인 컵에만 부을 수 있고, 컵 하나에는 4칸까지 들어가요.',
       '모든 컵이 한 가지 맛으로 꽉 차면 단계 성공! 단계가 오를수록 맛과 컵이 늘어나요. 되돌리기는 몇 번이든 되고, 막히면 단계마다 빈 컵을 하나 더 받을 수 있어요.'],
  good=['몇 수 앞을 내다보고 순서를 정하는 계획하는 힘을 길러요.',
        '빈 컵을 잠깐 맡겨 두는 곳으로 쓰는 것처럼, 한정된 공간을 잘 쓰는 방법을 익혀요.'],
  tip='빈 컵은 아껴 두세요. 먼저 같은 맛끼리 위에 쌓을 수 있는 걸 다 붓고, 정말 필요할 때 빈 컵을 써요. 막히면 되돌리기로 몇 수 전으로 돌아가 보세요.'),
 'road': dict(
  desc='길 조각을 돌려서 솔캣부터 생선까지 길을 이어 주는 퍼즐 게임.',
  how=['시작을 누르면 길 조각이 깔린 판이 나와요. 왼쪽에는 솔캣, 오른쪽에는 생선이 있어요.',
       '조각을 누르면 시계 방향으로 90도씩 돌아가요. 솔캣과 이어진 길은 노랗게 바뀌어요.',
       '솔캣부터 생선까지 길이 이어지면 솔캣이 걸어가서 단계 성공! 다음 단계는 판이 더 커져요(4×4부터 7×7까지).',
       '화면에 나오는 기준 횟수 안에 이으면 별 3개, 조금 넘으면 별 2개를 받아요. 막히면 \'새 길로 바꾸기\'로 다른 길을 받을 수 있어요.'],
  good=['조각을 돌렸을 때 모양이 어떻게 바뀌는지 머릿속으로 그려 보는 공간 감각을 길러요.',
        '도착점에서 거꾸로 길을 따라가 보는 등 여러 방법으로 문제를 푸는 힘을 키워요.'],
  tip='솔캣 바로 옆 조각부터 차례로 노랗게 이어 나가면 길을 잃지 않아요. 생선 쪽에서 거꾸로 맞춰 보는 것도 좋아요.'),
 'paint': dict(
  desc='빨강·노랑·파랑 물감을 한 방울씩 섞어서 주어진 색을 똑같이 만드는 색 놀이.',
  how=['시작을 누르면 왼쪽에 만들 색이 나와요.',
       '아래 물감 튜브를 누르면 오른쪽 그릇에 한 방울씩 들어가고, 섞인 색이 바로 보여요. 잘못 넣었으면 \'한 방울 빼기\'나 \'비우기\'를 눌러요.',
       '똑같아졌다 싶으면 \'완성!\'을 눌러요. 얼마나 비슷한지에 따라 100점까지 받고, 정답 비율도 알려 줘요.',
       '한 판에 10가지 색을 만들어요. 4번째 색부터 하양, 7번째 색부터 검정 물감이 생겨요.'],
  good=['빨강+노랑=주황, 노랑+파랑=초록처럼 색이 섞이는 원리를 직접 해 보며 배워요.',
        '방울 수의 비율(2:1, 1:1)을 바꿔 보며 비율 감각을 길러요.'],
  tip='방울 수보다 비율이 중요해요. 빨강 2방울+노랑 1방울과 빨강 4방울+노랑 2방울은 같은 색이에요. 하양을 넣으면 연해지고, 검정을 넣으면 어두워져요.'),
 'burger': dict(
  desc='하늘에서 떨어지는 햄버거 재료를 접시로 받아, 주문서 순서대로 쌓아 햄버거를 완성하는 게임.',
  how=['시작을 누르면 가게 문이 열리고 왼쪽 위에 주문서가 나와요. 주문서는 아래부터 위로 쌓을 순서예요.',
       '판 아무 데나 손가락을 대고 좌우로 끌면(컴퓨터는 마우스나 ← → 키) 접시가 움직여요. 접시를 직접 누르지 않아도 되니 손가락이 햄버거를 가리지 않아요. 떨어지는 재료를 받아요. 지금 받아야 할 재료는 주문서에 노랗게 표시돼요.',
       '순서에 맞는 재료는 차곡차곡 쌓이고 10점! 마지막에 위쪽 빵을 받으면 햄버거 완성으로 보너스 점수와 3초를 더 받아요.',
       '주문에 없거나 아직 순서가 아닌 재료는 튕겨 나가고 5점이 줄어요. 양말, 뼈다귀, 돌멩이를 받으면 3초가 줄어요. 60초가 지나면 영업 끝!'],
  good=['정해진 순서를 기억하며 움직이는 순서 기억력과 집중력을 길러요.',
        '떨어지는 물체를 보고 미리 움직이는 눈과 손의 협응을 키워요.'],
  tip='필요 없는 재료는 접시를 옆으로 비켜서 그냥 떨어뜨리면 돼요. 바닥에 떨어진 재료는 점수가 깎이지 않아요.'),
 'gate': dict(
  desc='솔캣 무리를 좌우로 움직여 +, −, ×, ÷ 숫자 문을 골라 지나가고, 길 끝의 강아지 무리와 수를 겨루는 게임.',
  how=['시작을 누르면 솔캣 5마리가 앞으로 달려요. 손가락으로 좌우로 끌거나(컴퓨터는 마우스나 ← → 키) 무리를 움직여요.',
       '줄마다 문이 두 개 있어요. 지나간 쪽 문의 계산대로 고양이 수가 바뀌어요. 파란 문은 더하거나(+) 곱하고(×), 빨간 문은 빼거나(−) 나눠요(÷).',
       '길에 있는 강아지 떼를 지나가면 그 수만큼 고양이가 줄어요. 0마리가 되면 실패!',
       '길 끝 강아지 무리보다 고양이가 많으면 이기고 다음 단계로 가요. 단계가 오를수록 문이 많아지고 숫자가 커져요.'],
  good=['+10과 ×2 중 무엇이 더 큰지처럼, 지금 수에 따라 달라지는 계산을 재빨리 비교하는 연습이 돼요.',
        '덧셈, 뺄셈, 곱셈, 나눗셈을 놀이로 자연스럽게 익혀요.'],
  tip='고양이가 적을 때는 더하기(+)가, 많을 때는 곱하기(×)가 유리해요. 지나가기 전에 두 문을 모두 계산해 보세요.'),
 'plane': dict(
  desc='솔캣이 지붕에서 던진 종이비행기를 조종해 멀리 있는 착륙장에 사뿐히 내려앉히는 게임.',
  how=['시작을 누르고 게임판을 톡 누르면 솔캣이 지붕에서 종이비행기를 던져요.',
       '꾹 누르고 있으면(컴퓨터는 스페이스·↑) 앞머리가 들려 천천히 날고, 떼면 숙여서 빠르게 내려가요. 너무 오래 들면 속도가 떨어져 휘청 떨어지니 손을 떼서 다시 속도를 내요.',
       '🚩 옆 줄무늬 착륙장에 내려앉으면 성공이에요. 땅에 닿기 직전에 살짝 들어 올리면 사뿐 착지로 점수를 더 받아요. 가운데에 가까울수록, ⭐를 모을수록 점수가 올라가요.',
       '착륙장을 놓치거나 나무에 걸리거나 너무 세게 떨어지면 하트가 하나 줄고 같은 곳에서 다시 날려요. 단계가 오를수록 착륙장이 멀어지고 바람, 나무, 따뜻한 바람 기둥이 나와요.'],
  good=['누르고 떼는 정도를 조절하며 높이와 속도의 관계를 몸으로 익혀요.',
        '착륙장까지 남은 거리를 보고 미리 계획하는 연습이 돼요.'],
  tip='처음엔 손을 떼고 그냥 날려 보며 비행기가 어디쯤 떨어지는지 봐 두세요. 착륙장이 멀면 짧게 톡톡 눌러 오래 날고, 따뜻한 바람 기둥(⬆)을 지나가면 높이 떠요.'),
 'kick': dict(
  desc='솔캣 팀과 동물 팀이 번갈아 공을 차는 승부차기 게임. 찰 때는 방향과 높이를 정하고, 막을 때는 공이 올 곳을 골라요.',
  how=['시작을 누르면 솔캣이 먼저 차요. 골대 위를 좌우로 오가는 화살표를 톡 눌러 방향을 정하고, 위아래로 오가는 조준점을 한 번 더 눌러 높이를 정해요.',
       '골대 위쪽 구석은 골키퍼 손이 닿지 않아요. 하지만 너무 높으면 크로스바를 넘어가고, 너무 옆이면 골대 밖으로 나가요.',
       '상대가 찰 때는 공이 오기 전에 골대 왼쪽·가운데·오른쪽 중 한 곳을 톡 눌러 몸을 날려요. 상대 머리 위 👀 화살표가 힌트지만 가끔 속임수예요.',
       '5번씩 차서 많이 넣은 팀이 이겨요. 같으면 한 번씩 더 차요. 이기면 다음엔 더 센 팀이 나와요.'],
  good=['움직이는 표시를 보고 딱 맞는 순간에 누르는 타이밍 감각을 길러요.',
        '상대의 힌트를 믿을지 말지 고르면서 눈치와 판단력을 키워요.'],
  tip='높이는 크로스바 바로 아래를 노려 보세요. 방향은 골대 기둥 안쪽 끝이 골키퍼가 가장 못 막는 곳이에요.'),
 'find': dict(
  desc='공원, 부엌, 장난감 상자, 바닷속, 밤하늘 그림 속에 숨은 솔캣을 시간 안에 찾아내는 숨은그림찾기 게임.',
  how=['시작을 누르면 그림이 나와요. 그림 속 물건과 동물 친구들 사이에 숨은 솔캣 🐱을 찾아 톡 눌러요.',
       '솔캣을 모두 찾으면 다음 단계로 가요. 단계가 오를수록 물건이 많아지고 그림이 작아지며, 찾을 솔캣도 1마리에서 3마리까지 늘어요.',
       '엉뚱한 곳을 누르면 3초가 줄어요. 위쪽 막대가 남은 시간이에요.',
       '💡 힌트를 누르면 솔캣 근처에 노란 동그라미가 생겨요. 단계마다 한 번이고 5초가 줄어요.'],
  good=['비슷한 그림 사이에서 차이를 알아보는 관찰력과 집중력을 길러요.',
        '글을 몰라도 그림만 보고 할 수 있어서 어린아이도 함께 놀 수 있어요.'],
  tip='눈을 이리저리 굴리기보다 그림을 위에서 아래로 한 줄씩 훑어보세요. 강아지와 곰이 솔캣처럼 보일 수 있어요!'),
 'block': dict(
  desc='블록 3개를 끌어다 8×8 판에 놓고, 가로나 세로 한 줄을 꽉 채워 지우는 퍼즐 게임.',
  how=['판 아래에 블록 3개가 나와요. 하나를 손가락(또는 마우스)으로 끌어서 판 위 빈 곳에 놓아요.',
       '가로 한 줄이나 세로 한 줄이 꽉 차면 그 줄이 사라지고 점수를 받아요. 가로와 세로를 한 번에 지울 수도 있어요.',
       '놓을 때마다 줄을 지우면 연속 점수가 붙어요. 판을 몽땅 비우면 보너스 300점!',
       '블록 3개를 다 놓으면 새 블록 3개가 나와요. 남은 블록을 놓을 자리가 하나도 없으면 끝나요.'],
  good=['모양을 머릿속으로 돌려 보고 빈자리에 맞춰 보는 공간 감각을 길러요.',
        '시간 제한이 없어서 천천히 생각하며 놀 수 있어요.'],
  tip='큰 블록(3×3, 5칸 막대)이 나올 때를 대비해 판 가운데를 넓게 비워 두세요.'),
 'stack': dict(
  desc='좌우로 움직이는 상자를 톡 눌러 내려놓아 높이 쌓는 게임. 어긋난 만큼 잘려 나가서 점점 좁아져요.',
  how=['시작을 누르면 상자가 좌우로 오가요. 판이나 아래 큰 버튼을 누르면(컴퓨터는 스페이스) 그 자리에 내려놓아요.',
       '아래 상자에서 삐져나간 부분은 잘려 떨어지고, 겹친 만큼만 남아요.',
       '거의 딱 맞추면 하나도 안 잘려요. 세 번 연속 딱 맞추면 상자가 조금 넓어져요.',
       '하나도 안 겹치게 놓으면 와르르 끝! 높이 올라갈수록 상자가 빨라지고 하늘이 노을, 밤, 우주로 바뀌어요.'],
  good=['움직이는 물체의 위치를 보고 딱 맞는 순간을 고르는 타이밍 감각을 길러요.',
        '버튼 하나로 하는 놀이라 어린아이도 바로 할 수 있어요.'],
  tip='상자가 끝에서 방향을 바꿀 때 잠깐 느려 보이니, 아래 상자 쪽으로 돌아오는 순간을 노려 보세요.'),
 'run': dict(
  desc='솔캣이 동네 길을 끝없이 달려요. 화분, 자전거, 비둘기를 점프로 뛰어넘는 달리기 게임.',
  how=['시작을 누르거나 게임판을 톡 누르면 솔캣이 달리기 시작해요.',
       '게임판 아래 큰 ⬆ 점프 버튼(또는 판을 톡)을 누르면 점프해요. 짧게 누르면 낮게, 꾹 누르면 높이 뛰어요. 컴퓨터에서는 스페이스바나 ↑ 키예요.',
       '가끔 2배 높이의 📦 상자 더미가 나와요. 점프를 꾹 눌러 높이 뛰어야 넘을 수 있어요. 8초가 지나면 머리 높이로 비둘기도 날아와요.',
       '화분, 공사 표지판, 자전거, 물웅덩이에 부딪히면 끝나요. 달린 거리 1m가 1점, 🐟 생선은 10점이에요.'],
  good=['장애물이 다가오는 걸 보고 알맞은 때에 뛰는 타이밍 감각을 길러요.',
        '빨라지는 속도에 맞춰 짧게 뛸지 높이 뛸지 고르는 판단력과 집중력이 필요해요.'],
  tip='달릴수록 빨라지니 점프를 조금 일찍 시작하세요. 500m마다 낮에서 저녁, 밤으로 바뀌어요.'),
 'poop': dict(
  desc='비둘기가 떨어뜨리는 똥을 솔캣이 좌우로 달려 피하는 게임. 생선은 먹고, 우산으로 똥을 막아요.',
  how=['시작을 누르면 하늘에 비둘기가 날아다니며 똥을 떨어뜨려요.',
       '게임판을 누르거나 끌면 솔캣이 그쪽으로 달려가요. 컴퓨터에서는 ← → 키(또는 A, D)로 움직여요.',
       '똥이 땅에 떨어질 때마다 1점, 🐟 생선을 받으면 5점이에요. ☂️ 우산을 받으면 6초 동안 똥을 튕겨 내요.',
       '똥에 맞으면 하트가 하나 줄고, 하트 3개가 다 없어지면 끝나요. 10초마다 비둘기와 똥이 많아져요.'],
  good=['떨어지는 위치를 미리 보고 피하는 판단력과 순발력을 길러요.',
        '피할지, 생선을 받으러 갈지 순간순간 고르는 재미가 있어요.'],
  tip='화면 가운데에 있으면 양쪽 어디로든 피하기 쉬워요. 똥을 피하고 나면 다시 가운데로 돌아오세요.'),
 'pack': dict(
  desc='모양이 제각각인 택배 상자를 트럭 짐칸에 빈틈없이 채우는 퍼즐. 꽉 차면 트럭이 부릉 출발해요.',
  how=['아래 칸에 있는 택배 상자를 손가락이나 마우스로 끌어서 트럭 짐칸에 놓아요.',
       '상자를 톡 누르면 90도씩 돌아가요. 짐칸에 놓은 상자도 돌릴 수 있어요.',
       '짐칸을 빈틈없이 꽉 채우면 트럭이 출발하고, 다음 트럭은 짐칸이 더 커지고 상자도 많아져요.',
       '막히면 힌트를 눌러요. 상자 하나를 정답 자리에 놓아 줘요. 3×3칸부터 8×8칸까지 있어요.'],
  good=['모양을 돌려 보고 맞춰 보며 공간 감각과 도형 감각을 길러요.',
        '"이 자리엔 어떤 모양이 들어갈까?" 하고 미리 생각하는 문제 해결력을 키워요.'],
  tip='구석과 가장자리부터 채우세요. 가운데부터 놓으면 나중에 애매한 빈칸이 남기 쉬워요.'),
 'chop': dict(
  desc='솔캣이 던져 올린 채소와 과일을 손가락으로 쓱 써는 게임. 축구공은 자르면 안 돼요!',
  how=['시작을 누르면 솔캣이 냄비에서 당근, 오이, 수박, 파인애플 같은 재료를 던져 올려요.',
       '손가락이나 마우스로 쓱 그으면 닿은 재료가 반으로 썰려요.',
       '한 번 그어서 3개 이상 썰면 콤보 보너스, 반짝이는 황금 고구마는 10점이에요.',
       '재료를 떨어뜨리거나 ⚽ 축구공을 자르면 하트가 줄어요. 10초마다 더 빨라져요.',
       '10초 타임어택을 누르면 10초 동안 과일만 잔뜩 쏟아져요. 축구공도 하트도 없으니 마음껏 썰고, 몇 개나 썰었는지 겨뤄 봐요.'],
  good=['날아오는 것을 보고 바로 반응하는 순발력과 눈-손 협응을 길러요.',
        '"자를 것"과 "피할 것"을 순간적으로 구분하는 집중력이 필요해요.'],
  tip='여러 개가 한 줄로 날아올 때 길게 한 번에 그으면 콤보 점수를 노릴 수 있어요.'),
}

ORDER = ['tree', 'piano', 'basket', 'camp', 'firefly', 'fishing', 'horn', 'snow', 'rocket', 'hammer', 'bus', 'elevator', 'riddle', 'proverb', 'idiom', 'juice', 'road', 'paint', 'burger', 'gate', 'plane', 'kick', 'find', 'block', 'stack', 'run', 'poop', 'pack', 'chop', 'word', 'clock', 'gugu', 'ramen', 'acorn', 'kitchen', 'battle', 'grill',
         'bungeo', 'money', 'rope', 'lunch', 'pizza', 'time', 'fart']


def card(v):
    m = re.search(r'<a class="card" href="#' + v + r'"[^>]*>\s*<span class="art" style="background:([^"]+)">(.*?)</span>\s*'
                  r'<span class="cap"><h2><span data-en="([^"]*)">(.*?)</span></h2><p data-en="([^"]*)">(.*?)</p>', SRC, re.S)
    assert m, v
    return dict(bg=m.group(1), svg=m.group(2), en=html.unescape(m.group(3)), ko=m.group(4),
                blurb_en=html.unescape(m.group(5)), blurb=m.group(6))


LOGO = re.search(r'<symbol id="logo".*?</symbol>', SRC, re.S).group(0)
HEAD_COMMON = '''<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/icon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap" rel="stylesheet">
<script>(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2525134721400281" crossorigin="anonymous"></script>
<script>if(location.hostname==='solcat.my'){var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.dataset.goatcounter='https://hogenius.goatcounter.com/count';document.head.appendChild(s);}</script>'''

CSS = '''
:root{color-scheme:light dark;--bg:light-dark(#fff6e0,#16140f);--ink:light-dark(#1b1a17,#f4f0e6);--mute:light-dark(#6b665c,#b3ac9c);--panel:light-dark(#fff,#22201a);--line:light-dark(#1b1a17,#f4f0e6)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.75 "Gowun Dodum",system-ui,sans-serif}
a{color:inherit}main{max-width:860px;margin:0 auto;padding:20px 18px 56px}
.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.home{display:flex;align-items:center;gap:.15em;font-family:Jua,sans-serif;font-size:24px;text-decoration:none}.home svg{width:.9em;height:.9em}
.hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);border:3px solid #1b1a17;border-radius:20px;overflow:hidden;box-shadow:5px 5px 0 #1b1a17;background:var(--panel)}
.hero .art svg{display:block;width:100%;height:100%;min-height:220px}
.hero .txt{padding:22px;display:flex;flex-direction:column;justify-content:center;gap:10px}
h1{font-family:Jua,sans-serif;font-size:clamp(30px,6vw,44px);line-height:1.2;margin:0}
.lede{margin:0;word-break:keep-all}
.play{display:inline-flex;align-items:center;justify-content:center;gap:8px;align-self:flex-start;min-height:56px;padding:0 28px;border:3px solid #1b1a17;border-radius:16px;background:#ffd23f;color:#1b1a17;font-family:Jua,sans-serif;font-size:24px;text-decoration:none;box-shadow:4px 4px 0 #1b1a17}
.play:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #1b1a17}
h2{font-family:Jua,sans-serif;font-size:26px;margin:34px 0 8px}
ol,ul{padding-left:1.4em}li{margin:4px 0;word-break:keep-all}
.tip{background:var(--panel);border:2px dashed var(--line);border-radius:14px;padding:12px 16px;word-break:keep-all}
.en{color:var(--mute);font-size:15px;border-top:2px solid var(--line);margin-top:34px;padding-top:12px}
.more{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;padding:0;list-style:none}
.more a{display:block;padding:10px 14px;border:2px solid var(--line);border-radius:12px;text-decoration:none;background:var(--panel);font-family:Jua,sans-serif}
h3{font-family:Jua,sans-serif;font-size:21px;margin:22px 0 4px}p{word-break:keep-all}
.facts{list-style:none;padding:0}.facts b{display:inline-block;min-width:6.5em}
.glist{list-style:none;padding:0;display:grid;gap:12px}.glist li{border:2px solid var(--line);border-radius:14px;padding:12px 16px;background:var(--panel)}.glist a.t{font-family:Jua,sans-serif;font-size:21px}
footer{text-align:center;color:var(--mute);font-size:14px;margin-top:40px}
@media(max-width:640px){.hero{grid-template-columns:1fr}.hero .art{order:-1}.hero .art svg{min-height:180px;max-height:220px}}
'''


FOOTNAV = ('<a href="/about/">사이트 소개</a> · <a href="/news/">업데이트 기록</a> · 주제별 놀이: '
           + ' · '.join(f'<a href="/theme/{k}/">{t["name"]}</a>' for k, t in THEMES.items()))


def shell(title, desc, url, body, lang_en=''):
    esc = html.escape
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="솔캣 놀이터">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://solcat.my/og.png">
<meta property="og:locale" content="ko_KR">
{HEAD_COMMON}
<style>{CSS}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">{LOGO}</svg>
<main>
<div class="top"><a class="home" href="/">솔캣<svg aria-hidden="true"><use href="#logo"/></svg>놀이터</a><a href="/">모든 놀이 보기 →</a></div>
{body}
{lang_en}
<footer>{FOOTNAV}<br>로그인 없이 바로 노는 웹 장난감 · <a href="/privacy.html">개인정보처리방침</a><br>© 2026 솔캣 놀이터 · solcat.my</footer>
</main>
</body>
</html>
'''


def glist(vs):
    return '<ul class="glist">' + ''.join(
        f'<li><a class="t" href="/{v}/">{card(v)["ko"]}</a> <small>· {EXTRA[v]["age"]} · {EXTRA[v]["mins"]}</small><br>'
        f'{html.escape(PAGES[v]["desc"])} <a href="/#{v}">바로 놀기 →</a></li>' for v in vs) + '</ul>'


def theme_page(k):
    t = THEMES[k]
    vs = [v for v in ORDER if k in EXTRA[v]['tags']]
    others = ' · '.join(f'<a href="/theme/{o}/">{THEMES[o]["name"]}</a>' for o in THEMES if o != k)
    body = (f'<h1>{t["name"]}</h1><p class="lede">{html.escape(t["intro"])}</p>'
            f'<p>이 주제의 놀이 {len(vs)}개예요. 이름을 누르면 놀이 설명서로, "바로 놀기"를 누르면 게임으로 가요.</p>'
            f'{glist(vs)}<h2>다른 주제</h2><p>{others}</p>')
    en = f'<section class="en" lang="en"><b>{t["en"]}</b> — {len(vs)} free browser games for kids. No login needed.</section>'
    return shell(f'{t["name"]} - 솔캣 놀이터', t['intro'], f'https://solcat.my/theme/{k}/', body, en)


def about_page():
    n = len(ORDER)
    themes = ''.join(f'<li><a href="/theme/{k}/">{t["name"]}</a> ({sum(k in EXTRA[v]["tags"] for v in ORDER)}개)</li>' for k, t in THEMES.items())
    body = f'''<h1>솔캣 놀이터 소개</h1>
<p class="lede">솔캣 놀이터는 아빠가 아이와 함께 놀려고 하나씩 직접 만든 작은 웹 게임 모음이에요. 지금 {n}개의 놀이가 있고, 아이가 재미있어하는 것과 어려워하는 것을 보며 계속 고치고 늘려 가고 있어요.</p>
<h2>이런 마음으로 만들어요</h2>
<ul>
<li><b>초등학생 눈높이</b>: 무섭거나 폭력적인 장면, 뽑기·결제처럼 도박을 닮은 요소는 넣지 않아요.</li>
<li><b>로그인 없이 바로</b>: 가입도, 앱 설치도 필요 없어요. 휴대폰, 태블릿, 컴퓨터 브라우저에서 모두 돌아가요.</li>
<li><b>개인정보를 받지 않아요</b>: 점수 같은 기록은 이 기기의 브라우저에만 저장돼요. 자세한 내용은 <a href="/privacy.html">개인정보처리방침</a>에 있어요.</li>
<li><b>직접 만든 게임만</b>: 그림, 소리, 이름, 규칙을 모두 새로 만들어요. 다른 게임의 캐릭터나 그림을 가져오지 않아요.</li>
<li><b>놀면서 배우기</b>: 구구단, 시계 보기, 맞춤법, 속담처럼 학교에서 배우는 것과 이어지는 놀이가 많아요. 그래도 공부보다 놀이가 먼저예요.</li>
<li><b>한국어와 영어</b>: 모든 놀이를 한국어와 영어로 할 수 있어요.</li>
</ul>
<h2>어떻게 만들어요?</h2>
<p>새 놀이는 먼저 규칙과 숫자(속도, 시간, 난이도)를 기획서로 정하고, 자동으로 수십 번 플레이해 보는 테스트 프로그램으로 "이길 수 있는지, 너무 어렵지 않은지, 휴대폰 화면에 다 들어가는지"를 확인한 뒤에 올려요. 그다음 아이가 직접 해 보고 말해 준 것을 반영해 고쳐요.</p>
<h2>주제별로 골라 보세요</h2>
<ul>{themes}</ul>
<h2>소식과 문의</h2>
<p>무엇이 새로 생기고 바뀌었는지는 <a href="/news/">업데이트 기록</a>에 날짜별로 적어 둬요. 고쳤으면 하는 점이나 궁금한 점은 <a href="https://github.com/hogenius/web_casual/issues">GitHub 이슈</a>로 남겨 주세요.</p>'''
    en = '<section class="en" lang="en"><b>About Solcat Playground</b> — a small collection of original web games a dad makes for his kid. No login, no personal data, playable in Korean and English.</section>'
    return shell('솔캣 놀이터 소개', f'아빠가 아이와 함께 놀려고 직접 만든 웹 게임 {n}개. 로그인 없이, 개인정보 없이, 놀면서 배우는 초등학생 놀이터예요.',
                 'https://solcat.my/about/', body, en)


def news_page():
    dates = {}
    for v in ORDER:
        d = re.search(r'<a class="card" href="#' + v + r'" data-date="([0-9-]+)"', SRC).group(1)
        dates.setdefault(d, []).append(v)
    items = {}
    for d, vs in dates.items():
        items.setdefault(d, []).append('새 놀이: ' + ', '.join(f'<a href="/{v}/">{card(v)["ko"]}</a>' for v in vs))
    for d, t in NOTES:
        items.setdefault(d, []).append(html.escape(t))
    def kd(d):
        y, m, dd = d.split('-')
        return f'{y}년 {int(m)}월 {int(dd)}일'
    body = '<h1>업데이트 기록</h1><p class="lede">솔캣 놀이터에 새로 생긴 놀이와 바뀐 점을 날짜별로 적어요.</p>' + ''.join(
        f'<h2>{kd(d)}</h2><ul>' + ''.join(f'<li>{t}</li>' for t in items[d]) + '</ul>' for d in sorted(items, reverse=True))
    en = '<section class="en" lang="en"><b>Updates</b> — new games and changes on Solcat Playground, newest first.</section>'
    return shell('업데이트 기록 - 솔캣 놀이터', '솔캣 놀이터에 새로 생긴 놀이와 바뀐 점을 날짜별로 정리한 기록이에요.',
                 'https://solcat.my/news/', body, en)


def page(v):
    c, p = card(v), PAGES[v]
    title = f'{c["ko"]} - 솔캣 놀이터'
    url = f'https://solcat.my/{v}/'
    more = ''.join(f'<li><a href="/{o}/">{card(o)["ko"]}</a></li>' for o in ORDER if o != v)
    x = EXTRA[v]
    themes = ' · '.join(f'<a href="/theme/{t}/">{THEMES[t]["name"]}</a>' for t in x['tags'])
    how = ''.join(f'<li>{x}</li>' for x in p['how'])
    good = ''.join(f'<li>{x}</li>' for x in p['good'])
    esc = html.escape
    ld = json.dumps({"@context": "https://schema.org", "@type": "VideoGame", "name": c['ko'], "alternateName": c['en'],
                     "url": url, "description": p['desc'], "genre": "Casual", "gamePlatform": "Web browser",
                     "applicationCategory": "Game", "operatingSystem": "Any", "inLanguage": ["ko", "en"],
                     "isAccessibleForFree": True, "isPartOf": {"@type": "WebSite", "name": "솔캣 놀이터", "url": "https://solcat.my/"}},
                    ensure_ascii=False)
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<meta name="description" content="{esc(p['desc'])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="솔캣 놀이터">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(p['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://solcat.my/og/{v}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
{HEAD_COMMON}
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">{LOGO}</svg>
<main>
<div class="top"><a class="home" href="/">솔캣<svg aria-hidden="true"><use href="#logo"/></svg>놀이터</a><a href="/">모든 놀이 보기 →</a></div>
<section class="hero">
<div class="txt">
<h1>{c['ko']}</h1>
<p class="lede">{esc(p['desc'])}</p>
<a class="play" href="/#{v}">▶ 지금 놀기</a>
</div>
<div class="art" style="background:{c['bg']}">{c['svg']}</div>
</section>
<h2>어떻게 놀아요?</h2>
<ol>{how}</ol>
<h2>이런 점이 좋아요</h2>
<ul>{good}</ul>
<h2>꿀팁</h2>
<p class="tip">💡 {esc(p['tip'])}</p>
<h2>부모님·선생님께</h2>
<ul class="facts"><li><b>권장 나이</b> {x['age']} (참고용이에요)</li><li><b>한 판 시간</b> {x['mins']}</li><li><b>주제</b> {themes}</li><li><b>준비물</b> 없음 · 로그인 없음 · 개인정보를 받지 않아요</li></ul>
<h3>놀고 나서 이야기해 봐요</h3>
<p>{esc(x['talk'])}</p>
<h3>이렇게 같이 해 보세요</h3>
<p>{esc(x['use'])}</p>
<p><a class="play" href="/#{v}">▶ {c['ko']} 하러 가기</a></p>
<section class="en" lang="en"><b>{esc(c['en'])}</b> — {esc(c['blurb_en'])} Free to play in your browser, no login needed. <a href="/#{v}">Play now →</a></section>
<h2>다른 놀이</h2>
<ul class="more">{more}</ul>
<footer>{FOOTNAV}<br>로그인 없이 바로 노는 웹 장난감 · <a href="/privacy.html">개인정보처리방침</a><br>© 2026 솔캣 놀이터 · solcat.my</footer>
</main>
</body>
</html>
'''


def og(v):
    c = card(v)
    return f'''<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Jua&family=Gowun+Dodum&display=swap" rel="stylesheet">
<style>html,body{{margin:0;width:1200px;height:630px;overflow:hidden;background:#ffd23f}}
.c{{position:absolute;inset:32px;display:grid;grid-template-columns:1fr 1fr;background:#fff6e0;border:6px solid #1b1a17;border-radius:34px;box-shadow:12px 12px 0 #1b1a17;overflow:hidden}}
.t{{padding:40px 36px;display:flex;flex-direction:column;justify-content:center;gap:18px;font-family:'Gowun Dodum',sans-serif;color:#1b1a17}}
.brand{{display:flex;align-items:center;gap:6px;font-family:Jua,sans-serif;font-size:34px}}.brand svg{{width:38px;height:38px}}
h1{{font-family:Jua,sans-serif;font-size:{64 if len(c["ko"])<=8 else 52}px;line-height:1.15;margin:0;word-break:keep-all}}
p{{margin:0;font-size:28px;font-weight:700;line-height:1.45;word-break:keep-all}}
.go{{align-self:flex-start;font-family:Jua,sans-serif;font-size:30px;background:#ffd23f;border:4px solid #1b1a17;border-radius:16px;padding:6px 22px;box-shadow:4px 4px 0 #1b1a17}}
.a{{border-left:6px solid #1b1a17}}.a svg{{display:block;width:100%;height:100%}}</style></head>
<body><svg width="0" height="0" style="position:absolute">{LOGO}</svg>
<div class="c"><div class="t"><div class="brand">솔캣<svg><use href="#logo"/></svg>놀이터</div><h1>{c['ko']}</h1><p>{c['blurb']}</p><div class="go">▶ solcat.my</div></div>
<div class="a" style="background:{c['bg']}">{c['svg']}</div></div></body></html>'''


def main():
    assert sorted(PAGES) == sorted(ORDER), set(PAGES) ^ set(ORDER)
    assert sorted(EXTRA) == sorted(ORDER), set(EXTRA) ^ set(ORDER)
    assert all(t in THEMES for v in ORDER for t in EXTRA[v]['tags'])
    extra = [('about', about_page()), ('news', news_page())] + [('theme/' + k, theme_page(k)) for k in THEMES]
    for d, h in extra:
        os.makedirs(os.path.join(ROOT, d), exist_ok=True)
        open(os.path.join(ROOT, d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(h)
    os.makedirs(os.path.join(ROOT, 'og'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'tools', 'og_src'), exist_ok=True)
    for v in ORDER:
        d = os.path.join(ROOT, v)
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page(v))
        open(os.path.join(ROOT, 'tools', 'og_src', v + '.html'), 'w', encoding='utf-8', newline='\n').write(og(v))
    urls = [('https://solcat.my/', 'weekly', '1.0')] + [(f'https://solcat.my/{v}/', 'monthly', '0.8') for v in ORDER] \
        + [(f'https://solcat.my/{d}/', 'weekly' if d == 'news' else 'monthly', '0.6') for d, _ in extra] \
        + [('https://solcat.my/privacy.html', 'yearly', '0.2')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{LASTMOD}</lastmod>\n    <changefreq>{f}</changefreq>\n    <priority>{pr}</priority>\n  </url>\n'
        for u, f, pr in urls) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write(sm)
    print('pages', len(ORDER))


if __name__ == '__main__':
    main()
