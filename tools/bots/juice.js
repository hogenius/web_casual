/* 솔캣 주스 가게 봇: 컵을 골라 따르면 새 소리가 불리는지, 소리 모양(띵 = 또렷한 음, 쪼르륵 = 음 없이 이어지는 물소리)이 맞는지 본다 */
async T => {
  const g = s => T.ev(s), res = {}, cv = document.querySelector('#jcCv');
  const tapCup = i => { const L = g('jcLay()')[i], r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, cancelable: true, pointerId: 1, clientX: r.left + L.x / 480 * r.width, clientY: r.top + (L.yb - L.h / 2) / 560 * r.height})); };
  /* 소리를 파일처럼 그려서 잰다: 최고 크기, 솟은 횟수, 또렷함(20ms 조각의 자기상관, 1 = 피리처럼 음이 또렷) */
  const render = async call => {
    const old = g('cAC'), oc = new OfflineAudioContext(1, 44100 * 1.2, 44100); window.__oc = {get currentTime() { return 0; }, state: 'running'};
    for (const k of ['createOscillator', 'createGain', 'createBufferSource', 'createBiquadFilter', 'createBuffer']) window.__oc[k] = (...a) => oc[k](...a);
    Object.assign(window.__oc, {destination: oc.destination, sampleRate: 44100}); window.__old = old;
    g('noiseBuf=null,cAC=window.__oc,0'); g(call); g('cAC=window.__old,noiseBuf=null,0');
    const d = (await oc.startRendering()).getChannelData(0), e = []; let top = 0;
    for (let i = 0; i + 441 <= d.length; i += 441) { let m = 0; for (let j = 0; j < 441; j++) m = Math.max(m, Math.abs(d[i + j])); e.push(m); top = Math.max(top, m); }
    let n = 0, up = false; for (const v of e) { if (!up && v > top * .55) { up = true; n++; } else if (up && v < top * .35) up = false; }
    let ton = 0, m = 0; for (let i = 0; i + 1764 < d.length; i += 882) { if (e[i / 441] < top * .2) continue; let best = 0;
      for (let l = 29; l < 176; l++) { let x = 0, y = 0, z = 0; for (let j = 0; j < 882; j++) { const p = d[i + j], q = d[i + j + l]; x += p * q; y += p * p; z += q * q; } best = Math.max(best, x / Math.sqrt(y * z + 1e-12)); } ton += best; m++; }
    return {또렷함: +(ton / m).toFixed(2), 크기: +top.toFixed(2), 횟수: n, 길이: +((e.length - [...e].reverse().findIndex(v => v > .004)) / 100).toFixed(2)}; };
  T.step(.2); T.tap('#jcGo'); T.frame();
  const a = await render('jcTing(4)'), b = await render('jcPourSnd(1,0)'), c = await render('jcPourSnd(3,1)'), f = await render("sfx('flip')"), p = await render("sfx('pour')");
  res.고르기 = a; res.따르기1칸 = b; res.따르기3칸 = c; res.예전고르기 = f; res.예전따르기 = p;
  res.띵한번 = a.횟수 === 1 && a.길이 > .3; res.물소리 = b.또렷함 < .75 && c.또렷함 < .75 && a.또렷함 > .9 && b.길이 > .35 && c.길이 > b.길이; res.안깨짐 = [a, b, c].every(v => v.크기 < .6 && v.크기 > .1);
  /* 실제로 따르기 */
  g('jc.cups=[[0,0],[1,1,1,1],[0,0],[]],jc.sel=-1,0'); tapCup(0); res.골라짐 = g('jc.sel') === 0; tapCup(2); T.frame();
  res.따라짐 = g('jc.cups[2].length') === 4 && g('jc.ph') === 'win'; T.step(2.2); res.다음단계 = g('jc.stage') === 2 && g('jc.ph') === 'play';
  g('S.cookSnd=false,0'); g('jc.cups=[[0,1],[1],[]],jc.sel=-1,0'); tapCup(0); tapCup(1); res.소리꺼도됨 = g('jc.cups[1].length') === 2; g('S.cookSnd=true,0');
  return {ok: Object.values(res).every(v => v !== false), ...res};
}
