# -*- coding: utf-8 -*-
"""solcat.my 배포: src/ 합치기 -> 페이지 생성 -> 미리보기 그림 -> 검사 -> 커밋·푸시 -> 사이트 반영 확인.

    python tools/deploy.py --dry                 커밋 직전까지만 (무엇이 올라갈지 확인)
    python tools/deploy.py "Rocket: new sound"   배포
    --stage 폴더                                  Claude 아티팩트용으로 index.html을 그 폴더에 복사

검사에서 [오류]가 나오면 아무것도 올리지 않고 멈춘다.
"""
import argparse
import os
import shutil
import subprocess
import sys
import time
import urllib.request

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
SITE = 'https://solcat.my/'


def git(*a):
    r = subprocess.run(['git', '-c', 'core.quotepath=off', *a], cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    if r.returncode:
        sys.exit(f'[멈춤] git {a[0]} 실패: {r.stderr.strip()}')
    return r.stdout.rstrip('\n')


def step(s):
    print(f'== {s}', flush=True)


def tool(name):
    return subprocess.run([sys.executable, os.path.join(ROOT, 'tools', name)], cwd=ROOT).returncode


def render_og():
    """카드 그림이나 제목이 바뀐 게임과 그림이 없는 게임만 다시 찍는다 (찍는 설정은 render_og.sh와 같음)."""
    changed = {os.path.basename(x)[:-5] for x in (git('diff', '--name-only', 'HEAD', '--', 'tools/og_src') + '\n' + git('ls-files', '--others', '--exclude-standard', '--', 'tools/og_src')).split()}
    src = os.path.join(ROOT, 'tools', 'og_src')
    for f in sorted(os.listdir(src)):
        v, png = f[:-5], os.path.join(ROOT, 'og', f[:-5] + '.png')
        if v not in changed and os.path.exists(png):
            continue
        before = os.path.getmtime(png) if os.path.exists(png) else 0
        subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--virtual-time-budget=5000',
                        '--window-size=1200,630', f'--screenshot={png}', 'file:///' + os.path.join(src, f).replace('\\', '/')],
                       capture_output=True, timeout=60)
        if not os.path.exists(png) or os.path.getmtime(png) == before:
            sys.exit(f'[멈춤] 미리보기 그림을 못 찍음: {v}')
        print('  그림', v)


def live_same(path):
    """사이트 파일이 방금 커밋한 파일과 같은가 (줄바꿈 차이는 무시)."""
    want = subprocess.run(['git', 'show', 'HEAD:' + path], cwd=ROOT, capture_output=True, check=True).stdout
    url = SITE + (path[:-len('index.html')] if path.endswith('index.html') else path)
    try:
        req = urllib.request.Request(f'{url}?t={time.time_ns()}', headers={'Cache-Control': 'no-cache'})
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.read().replace(b'\r\n', b'\n') == want.replace(b'\r\n', b'\n')
    except OSError:
        return False


def wait_live(paths, limit=300):
    left, t0 = list(paths), time.time()
    while True:
        left = [p for p in left if not live_same(p)]
        if not left:
            print(f'  사이트 반영 확인 ({len(paths)}개 파일, {time.time() - t0:.0f}초)')
            return True
        if time.time() - t0 > limit:
            print(f'[주의] {limit // 60}분 안에 반영을 확인하지 못함: ' + ', '.join(left[:5]))
            return False
        time.sleep(10)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('message', nargs='?')
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('--stage')
    a = ap.parse_args()
    if not a.message and not a.dry:
        ap.error('커밋 메시지가 필요해요 (확인만 하려면 --dry)')

    step('저장소 확인')
    if git('rev-parse', '--abbrev-ref', 'HEAD') != 'main':
        sys.exit('[멈춤] main 브랜치가 아님')
    git('fetch', '-q', 'origin', 'main')
    if git('rev-list', '--count', 'HEAD..origin/main') != '0':
        sys.exit('[멈춤] 다른 PC에서 올린 변경이 있음. git pull 먼저')
    step('src/ 합치기')
    if tool('build.py'):
        sys.exit('[멈춤] index.html을 못 만듦')
    step('소개 페이지 생성')
    if tool('gen_pages.py'):
        sys.exit('[멈춤] gen_pages.py 실패')
    step('미리보기 그림')
    render_og()
    step('검사')
    if tool('check.py'):
        sys.exit('[멈춤] 검사 오류. 아무것도 올리지 않음')

    step('올라갈 변경')
    # git status는 줄바꿈만 다른 파일도 M으로 보여서 실제 내용 차이로 본다
    changes = git('diff', '--name-status', 'HEAD').splitlines() \
        + ['새 파일\t' + f for f in git('ls-files', '-o', '--exclude-standard').splitlines()]
    print('\n'.join('  ' + c for c in changes) or '  (없음)')
    if a.dry:
        return
    if changes:
        git('add', '-A')
        git('commit', '-q', '-m', a.message)
    if git('rev-list', '--count', 'origin/main..HEAD') == '0':
        print('올릴 것이 없어요.')
    else:
        old = git('rev-parse', 'origin/main')
        files = [f for f in git('diff', '--name-only', '--diff-filter=d', old, 'HEAD').splitlines()
                 if f.endswith(('.html', '.txt', '.xml', '.png', '.ico'))]
        step('푸시')
        git('push', '-q', 'origin', 'main')
        print('  ' + git('log', '--oneline', '-1'))
        if files:
            step('사이트 반영 대기')
            if not wait_live(files):
                sys.exit(1)
    if a.stage:
        os.makedirs(a.stage, exist_ok=True)
        shutil.copy(os.path.join(ROOT, 'index.html'), a.stage)
        step(f'아티팩트용 복사: {os.path.join(a.stage, "index.html")}')


if __name__ == '__main__':
    main()
