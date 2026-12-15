# -*- coding: utf-8 -*-
"""src/ 조각을 합쳐 index.html을 만든다.

    python tools/build.py            합치기
    python tools/build.py --check    index.html이 src/와 같은지만 확인 (다르면 종료 코드 1)

src/index.html이 틀이다. "@@ 경로"만 있는 줄이 그 조각 파일 내용으로 바뀐다 (경로는 src/ 기준, 적힌 순서대로).
index.html은 만들어지는 파일이니 직접 고치지 않는다. 직접 고친 흔적이 있으면 덮어쓰지 않고 멈춘다 (버려도 되면 --force).
"""
import hashlib
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
OUT = os.path.join(ROOT, 'index.html')
STAMP = os.path.join(ROOT, '.git', 'solcat-build')  # 마지막으로 만든 index.html의 해시


def read(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read().replace('\r\n', '\n')


def build():
    used, out = [], []
    for n, line in enumerate(read(os.path.join(SRC, 'index.html')).splitlines(keepends=True), 1):
        m = re.match(r'@@ (\S+)\s*$', line)
        if not m:
            out.append(line)
            continue
        p = os.path.join(SRC, *m.group(1).split('/'))
        if not os.path.isfile(p):
            sys.exit(f'[멈춤] src/index.html:{n} 조각 파일이 없음: {m.group(1)}')
        if m.group(1) in used:
            sys.exit(f'[멈춤] src/index.html:{n} 조각을 두 번 넣음: {m.group(1)}')
        used.append(m.group(1))
        part = read(p)
        out.append(part if part.endswith('\n') else part + '\n')
    have = {os.path.relpath(os.path.join(d, f), SRC).replace('\\', '/') for d, _, fs in os.walk(SRC) for f in fs} - {'index.html', 'desktop.ini'}
    left = sorted(have - set(used))
    if left:
        sys.exit('[멈춤] src/index.html에 안 넣은 조각: ' + ', '.join(left))
    return ''.join(out)


def sha(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def hand_edited():
    """지금 index.html이 build.py가 만든 것도, 마지막 커밋의 것도 아니면 누가 직접 고친 것."""
    now = read(OUT)
    if os.path.exists(STAMP) and read(STAMP) == sha(now):
        return False
    r = subprocess.run(['git', 'show', 'HEAD:index.html'], cwd=ROOT, capture_output=True)
    return r.returncode == 0 and r.stdout.decode('utf-8').replace('\r\n', '\n') != now


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    new = build()
    same = os.path.exists(OUT) and read(OUT) == new
    if '--check' in sys.argv[1:]:
        print('index.html = src' if same else '[오류] index.html이 src/와 다름')
        return 0 if same else 1
    if not same:
        if os.path.exists(OUT) and '--force' not in sys.argv[1:] and hand_edited():
            print('[멈춤] index.html을 직접 고친 흔적이 있음. 그 변경을 src/ 조각에 옮긴 뒤 python tools/build.py --force')
            return 1
        with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
            f.write(new)
    with open(STAMP, 'w', encoding='utf-8') as f:
        f.write(sha(new))
    print('index.html ' + ('그대로' if same else '새로 만듦'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
