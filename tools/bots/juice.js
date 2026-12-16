/* 솔캣 주스 가게 봇: 컵을 골라 따르면 새 소리가 불리는지, 소리 모양(띵 = 한 번, 꼴꼴꼴 = 여러 번)이 맞는지 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#jcCv');
  const tapCup = i => { const L = g('jcLay()')[i], r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, cancelable: true, pointerId: 1, clientX: r.left + L.x / 480 * r.width, clientY: r.top + (L.yb - L.h / 2) / 560 * r.height})); };
  /* 소리를 파일처럼 그려서 잰다: 최고 크기, 10ms마다 크기, 솟은 횟수 */
  const render = async call => {
    const old = g('cAC'), oc = new OfflineAudioContext(1, 44100 * 1.2, 44100); window.__oc = {get currentTime() { return 0; }, state: 'running'};
    for (const k of ['createOscillator', 'createGain', 'createBufferSource', 'createBiquadFilter', 'createBuffer']) window.__oc[k] = (...a) => oc[k](...a);
    Object.assign(window.__oc, {destination: oc.destination, sampleRate: 44100}); window.__old = old;
    g('noiseBuf=null,cAC=window.__oc,0'); g(call); g('cAC=window.__old,noiseBuf=null,0');
    const d = (await oc.startRendering()).getChannelData(0), e = []; let top = 0;
    for (let i = 0; i + 441 <= d.length; i += 441) { let m = 0; for (let j = 0; j < 441; j++) m = Math.max(m, Math.abs(d[i + j])); e.push(m); top = Math.max(top, m); }
    let n = 0, up = false; for (const v of e) { if (!up && v > top * .55) { up = true; n++; } else if (up && v < top * .35) up = false; }
    return {크기: +top.toFixed(2), 횟수: n, 길이: +((e.length - [...e].reverse().findIndex(v => v > .004)) / 100).toFixed(2)}; };
  T.step(.2); T.tap('#jcGo'); T.frame();
  const a = await render('jcTing(4)'), b = await render('jcGlug(1,0)'), c = await render('jcGlug(3,1)'), f = await render("sfx('flip')"), p = await render("sfx('pour')");
  res.고르기 = a; res.따르기1칸 = b; res.따르기3칸 = c; res.예전고르기 = f; res.예전따르기 = p;
  res.띵한번 = a.횟수 === 1 && a.길이 > .3; res.꼴꼴꼴 = b.횟수 === 3 && c.횟수 === 5; res.안깨짐 = [a, b, c].every(v => v.크기 < .6 && v.크기 > .1);
  /* 실제로 따르기 */
  g('jc.cups=[[0,0],[1,1,1,1],[0,0],[]],jc.sel=-1,0'); tapCup(0); res.골라짐 = g('jc.sel') === 0; tapCup(2); T.frame();
  res.따라짐 = g('jc.cups[2].length') === 4 && g('jc.ph') === 'win'; T.step(2.2); res.다음단계 = g('jc.stage') === 2 && g('jc.ph') === 'play';
  g('S.cookSnd=false,0'); g('jc.cups=[[0,1],[1],[]],jc.sel=-1,0'); tapCup(0); tapCup(1); res.소리꺼도됨 = g('jc.cups[1].length') === 2; g('S.cookSnd=true,0');
  return {ok: Object.values(res).every(v => v !== false), ...res};
}
