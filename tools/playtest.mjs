/* 자동 플레이 테스트. 화면 없는 크롬으로 게임을 열어 본다. index.html은 고치지 않는다
   (테스트용 통로 __ev는 이 서버가 내보내는 사본에만 끼워 넣음). 광고·방문 통계는 막아 둔다.

   node tools/playtest.mjs rocket           기본 점검(휴대폰·PC·영어) + tools/bots/rocket.js가 있으면 봇 플레이
   node tools/playtest.mjs all              모든 게임 기본 점검
   --shots 폴더   스크린샷 저장 폴더 (기본: 임시 폴더, 끝나면 경로를 알려 줌)
   --no-bot       봇은 건너뜀

   봇 파일 = `async T => { ...; return {ok: true, 적고 싶은 숫자: 1}; }` 하나.
     T.ev('rk.sp')     게임 안 변수 읽기·식 실행 (모든 게임이 한 스코프라 무엇이든 보임)
     T.step(초)        가짜 시계를 그만큼 돌림 (1/60초 프레임, 실제보다 훨씬 빠름. setTimeout도 이 시계를 씀)
     T.frame()         한 프레임만
     T.tap('#id', fx, fy)  누르기 (fx, fy는 0~1 위치, 기본 가운데)
     T.key('ArrowLeft')    키 누르기
     await T.shot('이름')  그 순간 스크린샷
     await T.rank('게임', 한 판을 끝까지 하는 함수, '점수 식', '플레이 초 식')  랭킹에 올라가는지. 안 된 것의 이름 배열 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const shots = opt('--shots') || fs.mkdtempSync(path.join(os.tmpdir(), 'solcat-shots-'));
const noBot = args.includes('--no-bot');
const names = args.filter(a => !a.startsWith('--'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const die = m => { console.error('[멈춤] ' + m); process.exit(2); };

/* src/를 고치고 합치는 걸 잊어도 최신으로 테스트하도록 먼저 합친다 */
const made = spawnSync('python', [path.join(ROOT, 'tools', 'build.py')], {encoding: 'utf8'});
if (made.status) die((made.stdout + made.stderr).trim());

/* --- 사본 서버 --- */
const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const VIEWS = [...src.match(/const views=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const END = /(\n {2}route\(\);\r?\n\}\r?\nwindow\.claude\?\.hot)/;
if (!END.test(src)) die('index.html 끝의 route(); 자리를 못 찾음 (playtest.mjs의 END 확인)');
const served = src.replace(END, '\n  window.__ev=s=>eval(s);$1');
/* /__rank: 진짜 랭킹 서버 코드(server/worker.js)를 메모리 저장소로 돌린다. 요청마다 시계가 10분씩 간다. /__rank/down 은 고장 난 서버 */
const rank = async (q, r, p) => {
  if (p === '/__rank/down') { r.statusCode = 500; return r.end('x'); }
  if (!rank.env) {
    const [{default: w}, {fakeD1}] = [await import('../server/worker.js'), await import('./fake_d1.mjs')];
    let now = Date.UTC(2026, 11, 30, 3); rank.w = w; rank.n = 0; rank.env = {DB: fakeD1(), SCHOOL: '1', TEST: 1, now: () => now += 6e5};
  }
  rank.n++; let body = ''; for await (const c of q) body += c; try { (rank.log ??= []).push(JSON.parse(body)); } catch { }
  const a = await rank.w.fetch(new Request('http://x/', {method: 'POST', headers: {origin: 'http://127.0.0.1'}, body}), rank.env);
  r.statusCode = a.status; r.end(await a.text());
};
const server = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (p === '/__rank/count') return r.end(String(rank.n || 0));
  if (p === '/__rank/log') return r.end(JSON.stringify(rank.log || []));
  if (p.startsWith('/__rank')) return void rank(q, r, p);
  if (p === '/' || p === '/index.html') { r.setHeader('content-type', 'text/html; charset=utf-8'); return r.end(served); }
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404; return r.end(); }
  fs.createReadStream(f).pipe(r);
});

/* --- 크롬 연결 (CDP) --- */
async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'solcat-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run',
    '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], {stdio: 'ignore'});
  const pf = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !(fs.existsSync(pf) && fs.readFileSync(pf, 'utf8').includes('\n')); i++) await sleep(100);
  if (!fs.existsSync(pf)) { proc.kill(); die('크롬이 안 열림: ' + CHROME); }
  const [port, p] = fs.readFileSync(pf, 'utf8').trim().split('\n');
  const ws = new WebSocket(`ws://127.0.0.1:${port}${p}`);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let id = 0; const wait = new Map(), subs = new Map();
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); }
    else subs.get(m.sessionId)?.(m.method, m.params);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({id, method, params, sessionId})); });
  const close = async () => {
    const gone = new Promise(r => proc.once('exit', r));
    await send('Browser.close').catch(() => {}); await Promise.race([gone, sleep(5000)]);
    for (let i = 0; i < 10; i++) { try { fs.rmSync(dir, {recursive: true, force: true}); return; } catch { await sleep(300); } }
  };
  return {send, subs, close};
}

const SIZE = {phone: [375, 812, 2, true], pc: [1280, 768, 1, false]};

/* 페이지 안에서 도는 가짜 시계와 봇 도구 */
const CLOCK = `(()=>{let now=1000,id=1,q=[];const tm=new Map(),base=Date.now();
  window.requestAnimationFrame=f=>(q.push([id,f]),id++);window.cancelAnimationFrame=i=>{q=q.filter(x=>x[0]!==i);};
  performance.now=()=>now;Date.now=()=>base+now;
  window.setTimeout=(f,d=0,...a)=>(tm.set(id,{f,a,at:now+Math.max(0,+d||0)}),id++);
  window.setInterval=(f,d=0,...a)=>{const e=Math.max(4,+d||0);tm.set(id,{f,a,at:now+e,e});return id++;};
  window.clearTimeout=window.clearInterval=i=>tm.delete(i);
  const frame=()=>{now+=1000/60;for(const [i,t] of [...tm])if(tm.has(i)&&t.at<=now){t.e?t.at+=t.e:tm.delete(i);t.f(...t.a);}
    const r=q;q=[];for(const [,f] of r)f(now);};
  let done;window.__shotDone=()=>done();
  window.T={frame,step:s=>{for(let n=Math.round(s*60);n>0;n--)frame();},ev:s=>window.__ev(s),
    tap:(sel,fx=.5,fy=.5)=>{const el=document.querySelector(sel);if(!el)throw new Error('없음: '+sel);const r=el.getBoundingClientRect(),
      o={bubbles:true,cancelable:true,clientX:r.left+r.width*fx,clientY:r.top+r.height*fy,pointerId:1,pointerType:'touch',isPrimary:true,button:0,buttons:1};
      el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new PointerEvent('pointerup',{...o,buttons:0}));el.dispatchEvent(new MouseEvent('click',o));},
    key:k=>{for(const t of ['keydown','keyup'])(document.activeElement||document.body).dispatchEvent(new KeyboardEvent(t,{key:k,code:k===' '?'Space':k,bubbles:true,cancelable:true}));},
    shot:n=>new Promise(r=>{done=r;window.__shot(String(n));}),
    /* 랭킹: play()로 한 판을 끝까지 하면 점수가 저절로 올라가고 순위표에 내 줄이 생기나. 안 된 것의 이름을 돌려준다(없으면 빈 배열) */
    rank:async(g,play,score,sec)=>{const ev=window.__ev,bad=[],ok=(n,v)=>{if(!v)bad.push(n);},net=async f=>{for(let i=0;i<300&&(i<4||f());i++)await fetch('/__rank/count').then(r=>r.text());};
      ev("RANK.url='/__rank',S.rankOff=false,1");await play();const e=ev('wrDone.'+g+'&&wrDone.'+g+'.e');ok('랭킹에 보냄',!!e);if(!e)return bad;
      ok('랭킹 점수',e.score===ev(score)&&e.score>0);ok('랭킹 시간 '+e.ms,Math.abs(e.ms/1000-ev(sec))<.01&&e.ms>1000);await net(()=>ev('wrDone.'+g+'.busy'));ok('랭킹 1위',ev('wrDone.'+g+'.rank')===1);
      T.step(1.2);await T.shot('랭킹버튼');T.tap('#wrOver-'+g+' button');await net(()=>ev('wrw.busy'));T.frame();await T.shot('순위표');ok('순위표에 내 줄',document.querySelectorAll('.wrList .mine').length===1);ev('wrDlg.close(),1');return bad;}};})();`;

async function withPage(b, {game, size, lang, clock}, fn) {
  /* 동시에 도는 점검끼리 localStorage(언어·기록)가 섞이지 않게 저장소를 따로 쓴다 */
  const {browserContextId} = await b.send('Target.createBrowserContext');
  const {targetId} = await b.send('Target.createTarget', {url: 'about:blank', browserContextId});
  const {sessionId} = await b.send('Target.attachToTarget', {targetId, flatten: true});
  const c = (m, p) => b.send(m, p, sessionId), errs = [];
  const tag = `${game}-${size}-${lang}${clock ? '-bot' : ''}`;
  const snap = async n => {
    const {data} = await c('Page.captureScreenshot', {format: 'png'});
    fs.writeFileSync(path.join(shots, `${tag}${n ? '-' + n.replace(/[\\/:*?"<>|\s]+/g, '_') : ''}.png`), Buffer.from(data, 'base64'));
  };
  const js = async (expression, limit = 30000) => {
    const r = await Promise.race([c('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true}),
      sleep(limit).then(() => { throw new Error(`${limit / 1000}초 안에 안 끝남`); })]);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  let loaded; const load = new Promise(r => { loaded = r; });
  b.subs.set(sessionId, (m, p) => {
    if (m === 'Page.loadEventFired') loaded();
    else if (m === 'Runtime.exceptionThrown') errs.push((p.exceptionDetails.exception?.description || p.exceptionDetails.text).split('\n').slice(0, 2).join(' '));
    else if (m === 'Runtime.consoleAPICalled' && p.type === 'error') errs.push('console.error: ' + p.args.map(a => a.description || a.value).join(' ').slice(0, 200));
    else if (m === 'Runtime.bindingCalled') snap(p.payload).catch(e => errs.push('스크린샷 실패: ' + e.message)).then(() => js('__shotDone()')).catch(() => {});
  });
  try {
    const [width, height, deviceScaleFactor, mobile] = SIZE[size];
    await c('Page.enable'); await c('Runtime.enable'); await c('Network.enable');
    await c('Network.setBlockedURLs', {urls: ['*googlesyndication*', '*doubleclick*', '*goatcounter*', '*gc.zgo.at*']});
    await c('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor, mobile});
    await c('Emulation.setTouchEmulationEnabled', {enabled: mobile});
    await c('Runtime.addBinding', {name: '__shot'});
    await c('Page.addScriptToEvaluateOnNewDocument', {source: `try{localStorage.clear();localStorage.setItem('solcat-lang','${lang}');}catch(e){}${clock ? CLOCK : ''}`});
    await c('Page.navigate', {url: `http://127.0.0.1:${server.address().port}/#${game}`});
    await Promise.race([load, sleep(15000)]);
    return await fn({js, snap, errs});
  } finally {
    b.subs.delete(sessionId); await b.send('Target.disposeBrowserContext', {browserContextId}).catch(() => {});
  }
}

/* 기본 점검: 오류 없이 열리나, 옆으로 안 넘치나, 영어가 다 있나, 버튼을 막 눌러도 안 죽나 */
async function smoke(b, game, size, lang) {
  const bad = [], note = [];
  await withPage(b, {game, size, lang}, async ({js, snap, errs}) => {
    await js('document.fonts.ready.then(()=>1)').catch(() => {}); await sleep(500);
    const look = () => js(`(()=>{const s=document.querySelector('#v-${game}');return {open:!!s&&!s.hidden,over:Math.max(innerWidth,document.documentElement.scrollWidth)-${SIZE[size][0]},
      ko:s?[...new Set(s.innerText.split('\\n').filter(x=>/[가-힣]/.test(x)&&x.trim()!=='한국어').map(x=>x.trim()))]:[]};})()`);
    const i = await look();
    if (!i.open) bad.push('화면이 안 열림');
    if (lang === 'ko' && !i.ko.length) bad.push('한국어 화면에 한글이 없음');
    if (i.over > 1) bad.push(`옆으로 ${i.over}px 넘침`);
    if (lang === 'en' && i.ko.length) note.push(`영어 화면에 한글 ${i.ko.length}줄, 예: "${i.ko[0].slice(0, 30)}"`);
    await snap();
    /* 막 누르기: 보이는 버튼을 차례로 + 캔버스 여기저기 */
    await js(`(async()=>{const s=document.querySelector('#v-${game}'),w=ms=>new Promise(r=>setTimeout(r,ms));
      const hit=(el,x,y)=>{const o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true,buttons:1};
        for(const t of ['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(t,o));el.dispatchEvent(new MouseEvent('click',o));};
      for(let n=0;n<25;n++){if(s.hidden)break;
        const bs=[...s.querySelectorAll('button:not(.shareBtn):not(:disabled),canvas')].filter(e=>e.offsetWidth);if(!bs.length)break;
        const el=bs[n%bs.length],r=el.getBoundingClientRect();hit(el,r.left+r.width*(.2+.6*Math.random()),r.top+r.height*(.2+.6*Math.random()));await w(60);}
      await w(600);})()`);
    await snap('after');
    for (const e of new Set(errs)) bad.push(e);
  }).catch(e => bad.push(e.message));
  return {name: `${game} ${size} ${lang}`, bad, note};
}

async function bot(b, game) {
  const f = path.join(ROOT, 'tools', 'bots', game + '.js'), bad = []; let note = [];
  const t0 = Date.now();
  await withPage(b, {game, size: 'phone', lang: 'ko', clock: true}, async ({js, errs}) => {
    const r = await js(`(${fs.readFileSync(f, 'utf8').trim().replace(/;$/, '')})(T)`, 180000);
    if (!r || typeof r.ok !== 'boolean') bad.push('봇이 {ok: true/false}를 돌려주지 않음');
    else { if (!r.ok) bad.push('봇 판정 실패'); note = [JSON.stringify(r)]; }
    for (const e of new Set(errs)) bad.push(e);
  }).catch(e => bad.push(e.message));
  return {name: `${game} 봇 (${((Date.now() - t0) / 1000).toFixed(0)}초)`, bad, note};
}

if (!names.length) die('게임 이름이 필요해요: node tools/playtest.mjs rocket');
const games = names.includes('all') ? VIEWS : names;
for (const g of games) if (!VIEWS.includes(g)) die(`없는 게임: ${g}`);
fs.mkdirSync(shots, {recursive: true});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await launch();
const jobs = games.flatMap(g => [() => smoke(b, g, 'phone', 'ko'), () => smoke(b, g, 'pc', 'ko'), () => smoke(b, g, 'phone', 'en'),
  ...(!noBot && fs.existsSync(path.join(ROOT, 'tools', 'bots', g + '.js')) ? [() => bot(b, g)] : [])]);
let fails = 0; const total = jobs.length;
await Promise.all(Array.from({length: 4}, async () => {
  for (let j; (j = jobs.shift());) {
    const r = await j(); if (r.bad.length) fails++;
    console.log(`${r.bad.length ? '[실패]' : '[통과]'} ${r.name}${[...r.bad, ...r.note].map(x => '\n    ' + x).join('')}`);
  }
}));
await b.close(); server.close();
console.log(`점검 ${total}개 중 실패 ${fails}개. 스크린샷: ${shots}`);
process.exit(fails ? 1 : 0);
