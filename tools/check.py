# -*- coding: utf-8 -*-
"""배포 전 검사. 사이트 파일은 고치지 않고 읽기만 한다.

    python tools/check.py

[오류]가 하나라도 있으면 종료 코드 1 (deploy.py가 배포를 멈춘다). [주의]는 알려만 준다.
"""
import collections
import datetime
import html.parser
import os
import re
import subprocess
import sys
import tempfile

import build
import gen_pages as gp

sys.stdout.reconfigure(encoding='utf-8')
ROOT, SRC = gp.ROOT, gp.SRC
errors, warns = [], []
HANGUL = re.compile('[가-힣]')
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


def read(*p):
    with open(os.path.join(ROOT, *p), encoding='utf-8') as f:
        return f.read()


def has(*p):
    return os.path.exists(os.path.join(ROOT, *p))


class Doc(html.parser.HTMLParser):
    """id 목록, 화면(section)별 영어 없는 한글, 인라인 스크립트를 모은다."""

    def __init__(self):
        super().__init__()
        self.stack, self.ids, self.views, self.scripts, self.noen = [], [], [], [], collections.defaultdict(list)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.append(a['id'])
        if tag == 'section' and (a.get('id') or '').startswith('v-'):
            self.views.append(a['id'][2:])
        if tag == 'script':
            self.scripts.append([a, ''])
        if tag not in VOID:
            self.stack.append((tag, a))

    def handle_startendtag(self, tag, attrs):
        if dict(attrs).get('id'):
            self.ids.append(dict(attrs)['id'])

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        tags = [t for t, _ in self.stack]
        if tags and tags[-1] == 'script':
            self.scripts[-1][1] += data
            return
        if 'style' in tags or 'svg' in tags or not HANGUL.search(data):
            return
        view = next((a['id'][2:] for t, a in self.stack if t == 'section' and (a.get('id') or '').startswith('v-')), None)
        # id나 data-snd가 붙은 칸의 글은 JS가 LT()로 다시 채우는 자리라 뺀다
        if view and not {'id', 'data-snd'} & set(self.stack[-1][1]) and not any('data-en' in a for _, a in self.stack):
            self.noen[view].append(data.strip())


def check_register(doc):
    """새 게임을 넣을 때 빠뜨리기 쉬운 등록 지점."""
    m = re.search(r'const views=\[([^\]]*)\]', SRC)
    if not m:
        errors.append('index.html에서 views 목록을 못 찾음')
        return []
    views = re.findall(r"'([^']+)'", m.group(1))
    cards = re.findall(r'<a class="card" href="#([^"]+)"', SRC)
    dates = dict(re.findall(r'<a class="card" href="#([^"]+)" data-date="([^"]*)"', SRC))
    guide = re.search(r'<p class="ftGuide">.*?</p>', SRC, re.S)
    guide = {v: (en, ko) for v, en, ko in re.findall(r'<a href="/([^/"]+)/" data-en="([^"]*)">(.*?)</a>', guide.group(0))} if guide else {}
    brag = set(re.findall(r'^\s+(?:const BRAG=\{)?(\w+):\(\)=>', SRC.split('const BRAG={', 1)[-1].split('const shareGame', 1)[0], re.M))
    sitemap = read('sitemap.xml')
    places = {'views 목록': views, '홈 카드': cards, '화면 <section id="v-…">': [v for v in doc.views if v not in ('home', 'ranking')],
              '푸터 놀이 설명서': list(guide), 'gen_pages.py PAGES': list(gp.PAGES), 'gen_pages.py ORDER': gp.ORDER}
    every = list(dict.fromkeys(v for p in places.values() for v in p))
    for name, p in places.items():
        for v in every:
            if v not in p:
                errors.append(f'{v}: {name}에 없음')
        for v, n in collections.Counter(p).items():
            if n > 1:
                errors.append(f'{v}: {name}에 {n}번 있음')
    old = []
    for v in every:
        if v in cards:
            try:
                datetime.date.fromisoformat(dates.get(v, ''))
            except ValueError:
                errors.append(f'{v}: 홈 카드 data-date가 YYYY-MM-DD 아님')
            try:
                c = gp.card(v)
            except AssertionError:
                errors.append(f'{v}: 홈 카드 모양이 달라 gen_pages.py가 못 읽음 (그림/제목/소개/data-en 확인)')
            else:
                if not (c['en'] and c['blurb_en']):
                    errors.append(f'{v}: 홈 카드 영어 제목이나 소개가 비어 있음')
                if v in guide and guide[v][1] != c['ko']:
                    warns.append(f'{v}: 푸터 이름 "{guide[v][1]}"이 카드 이름 "{c["ko"]}"과 다름')
                if v in gp.PAGES and v in gp.ORDER and all(o in cards for o in gp.ORDER):
                    if not has(v, 'index.html') or read(v, 'index.html') != gp.page(v):
                        old.append(v)
        if not has('og', v + '.png'):
            errors.append(f'{v}: 미리보기 그림 og/{v}.png 없음')
        if f'https://solcat.my/{v}/<' not in sitemap:
            errors.append(f'{v}: sitemap.xml에 없음')
    if old:
        errors.append(f'소개 페이지 {len(old)}개가 옛것 (python tools/gen_pages.py 실행): ' + ', '.join(old[:5]) + (' …' if len(old) > 5 else ''))
    nobrag = [v for v in every if v not in brag]
    if nobrag:
        warns.append('친구에게 보내기 자랑 문구(BRAG)가 없어 기본 문구로 나감: ' + ', '.join(nobrag))
    return every


def check_code(doc):
    for m in re.finditer(r'TESTHOOK|window\.__(?!gcQ\b)\w+', SRC):
        errors.append(f'테스트 코드가 남음: {m.group(0)} (index.html:{SRC.count(chr(10), 0, m.start()) + 1})')
    for i, n in collections.Counter(doc.ids).items():
        if n > 1:
            errors.append(f'id="{i}"가 {n}번 쓰임')
    for k, (a, code) in enumerate(doc.scripts):
        if a.get('src') or not code.strip() or a.get('type', 'text/javascript') not in ('text/javascript', 'module'):
            continue
        with tempfile.TemporaryDirectory() as d:
            f = os.path.join(d, 's.mjs' if a.get('type') == 'module' else 's.js')
            with open(f, 'w', encoding='utf-8') as w:
                w.write(code)
            r = subprocess.run(['node', '--check', f], capture_output=True, text=True, encoding='utf-8')
        if r.returncode:
            msg = [x for x in r.stderr.splitlines() if x.strip()]
            errors.append(f'{k + 1}번째 <script> 문법 오류: ' + ' / '.join(x.strip()[:160] for x in msg[1:5]))


def check_english(doc):
    for v, t in doc.noen.items():
        warns.append(f'{v}: 영어(data-en) 없는 글 {len(t)}곳, 예: "{t[0][:30]}"')


def check_keep():
    """지우면 안 되는 것들."""
    for what, s in {'기록 저장 키 ttanjit-lab': 'ttanjit-lab', '네이버 사이트 확인': 'naver-site-verification',
                    '구글 사이트 확인': 'google-site-verification', 'AdSense 코드': 'ca-pub-2525134721400281',
                    '비맞춤 광고 설정': 'requestNonPersonalizedAds=1'}.items():
        if s not in SRC:
            errors.append(f'{what}이(가) index.html에서 사라짐')
    for f, s in {'CNAME': 'solcat.my', 'ads.txt': 'pub-2525134721400281', 'robots.txt': 'sitemap.xml', 'privacy.html': '개인정보'}.items():
        if not has(f) or s not in read(f):
            errors.append(f'{f}가 없거나 내용이 다름')
    files = subprocess.run(['git', '-c', 'core.quotepath=off', 'ls-files', '-co', '--exclude-standard'], cwd=ROOT,
                           capture_output=True, text=True, encoding='utf-8', check=True).stdout.splitlines()
    for f in files:
        if re.search(r'(^|/)(\.env|credentials|id_rsa)|\.(pem|key|pfx)$', f, re.I):
            errors.append(f'공개 저장소에 올리면 안 되는 파일: {f}')
        if f.endswith(('.html', '.md', '.py', '.txt', '.sh', '.xml')) and has(f):
            for mail in set(re.findall(r'[\w.+-]+@[\w-]+\.[a-z]{2,}(?:\.[a-z]{2,})*', read(f), re.I)):
                if 'noreply' not in mail:
                    warns.append(f'{f}: 이메일 주소처럼 보이는 글이 있음')


def check_build():
    if build.build() != SRC.replace('\r\n', '\n'):
        errors.append('index.html이 src/와 다름 (src/를 고치고 python tools/build.py 실행)')


def main():
    check_build()
    doc = Doc()
    doc.feed(SRC)
    games = check_register(doc)
    check_code(doc)
    check_english(doc)
    check_keep()
    for w in warns:
        print('[주의]', w)
    for e in errors:
        print('[오류]', e)
    print(f'게임 {len(games)}개 검사: 오류 {len(errors)}, 주의 {len(warns)}')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
