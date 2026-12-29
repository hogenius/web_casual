# -*- coding: utf-8 -*-
"""랭킹에서 고를 학교 목록을 만든다. 새 학교가 생기는 3월 무렵에 한 번 돌리면 된다.

    python tools/make_schools.py            공공데이터포털에서 받아 만들기
    python tools/make_schools.py 파일.json   이미 받은 자료로 만들기

자료: 전국초중등학교위치표준데이터 (한국교육시설안전원, https://www.data.go.kr/data/15021148/standard.do)
만드는 것: schools/<번호>.json (화면이 시·도를 고를 때 불러옴), server/schools.js (서버가 학교를 확인할 때 씀)
"""
import json
import os
import sys
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 번호는 src/base/js/rank.js의 RKREG 순서와 같아야 한다
REGION = ['서울', '부산', '대구', '인천', '대전', '울산', '세종', '경기', '강원', '충청북', '충청남', '전북', '전남광주', '경상북', '경상남', '제주']
LEVEL = {'초등학교': 'e', '중학교': 'm'}


def load():
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding='utf-8') as f:
            return json.load(f)
    base = 'https://www.data.go.kr/download/'

    def get(url):
        with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r:
            return json.load(r)
    h = get(base + 'columList.json?pk=15021148&ext=CSV')
    v, rows = h['tableVO'], []
    for page in range(1, -(-h['totalCount'] // 10000) + 1):
        q = [('colNmList', c) for c in v['colNmList']] + [('totalCount', h['totalCount']), ('svcTableNm', v['svcTableNm']), ('perPage', 10000), ('page', page)]
        rows += get(base + 'standard.json?publicDataPk=15021148&' + urllib.parse.urlencode(q))
    return rows


def area(r):
    """같은 이름의 학교를 구별할 시·군·구 (세종은 읍·면·도로)."""
    t = (r['RDNMADR'] or r['LNMADR'] or '').split()
    a = t[1] if len(t) > 1 else ''
    return a + (' ' + t[2] if a.endswith('시') and len(t) > 2 and t[2].endswith('구') else '')


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def main():
    out, lines = [{'e': [], 'm': []} for _ in REGION], []
    for r in load():
        lv = LEVEL.get(r['SCHOOL_SE'])
        if not lv or r['OPER_STTUS'] != '운영':
            continue
        k = [i for i, n in enumerate(REGION) if r['CDDC_NM'].startswith(n)]
        if len(k) != 1:
            sys.exit(f"[멈춤] 모르는 교육청: {r['CDDC_NM']} (REGION과 rank.js의 RKREG를 고칠 것)")
        sid, name, ar = int(r['SCHOOL_ID'][1:]), r['SCHOOL_NM'].strip(), area(r)
        if any(c in name + ar for c in ',\n`\\$<>'):
            sys.exit(f'[멈춤] 못 쓰는 글자: {name}')
        out[k[0]][lv].append([sid, name, ar])
        lines.append((sid, f'{sid},{lv},{name},{ar}'))
    if len({s for s, _ in lines}) != len(lines) or len(lines) < 9000:
        sys.exit(f'[멈춤] 자료가 이상함: {len(lines)}곳')
    for i, d in enumerate(out):
        for lv in d:
            d[lv].sort(key=lambda x: (x[1], x[2], x[0]))
        write(os.path.join(ROOT, 'schools', f'{i}.json'), json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    write(os.path.join(ROOT, 'server', 'schools.js'),
          '/* tools/make_schools.py가 만든 파일. 번호,초중(e/m),이름,지역 */\nexport default `' + '\n'.join(x for _, x in sorted(lines)) + '`;\n')
    print(f'{len(lines)}곳: 초등학교 {sum(len(d["e"]) for d in out)}, 중학교 {sum(len(d["m"]) for d in out)}')


if __name__ == '__main__':
    main()
