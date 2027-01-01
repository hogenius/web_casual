/* 솔캣 비행대 봇: 조작, 기분 풀기·강화·맞기·야옹 규칙, 대장 셋, 피하는 봇과 가만히 있는 봇의 한 판 */
async T => {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); }, ev = T.ev;
  const cv = (type, x, y, kind = 'touch') => ev(`(()=>{const r=sqCv.getBoundingClientRect();sqCv.dispatchEvent(new PointerEvent('${type}',{bubbles:true,cancelable:true,pointerId:5,pointerType:'${kind}',clientX:r.left+r.width*${x}/360,clientY:r.top+r.height*${y}/540}));return 1;})()`);
  const calm = 'sq.foes=[],sq.rain=[],sq.item=[],sq.star=[],sq.gap=sq.ball=99,sq.t=5,sq.inv=0,sq.fire=9,1';
  T.step(1.2); T.tap('#sqGo'); T.frame(); ok('시작', ev('sq.ph') === 'play'); ev(calm);

  /* 조작 */
  const X = () => ev('sq.x'), Y = () => ev('sq.y');
  let a = X(), b = Y(); cv('pointerdown', 100, 300); cv('pointermove', 140, 270); cv('pointerup', 140, 270); T.step(.5); ok('끈 만큼 움직임', Math.abs(X() - a - 50) < 2 && Math.abs(Y() - b + 37.5) < 2);
  cv('pointerdown', 100, 300); cv('pointermove', 340, 300); cv('pointermove', 900, 300); cv('pointermove', 860, 300); cv('pointerup', 860, 300); T.step(.5); ok('가장자리에서 되돌리면 바로 따라옴', Math.abs(X() - (342 - 50)) < 2);
  cv('pointermove', 90, 400, 'mouse'); T.step(.5); ok('마우스', Math.abs(X() - 90) < 2 && Math.abs(Y() - 400) < 2);
  a = X(); ev("window.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',cancelable:true})),1"); T.step(.4); ev("window.dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowRight'})),1"); T.step(.4); ok('방향키', X() > a + 60 && X() < a + 150);

  /* 규칙 */
  ev(calm); ev("sqAdd('kid',{x:200,x0:200,y:200,mv:'go',vx:0,vy:0,ft:99}),sqDrop(215,215,0,0),sqDrop(320,200,0,0),sqHurt(sq.foes[0],99),1"); T.frame();
  ok('기분 풀림', ev('sq.foes.length') === 0 && ev('sq.happy.length') === 1 && ev('sq.score') >= 10); ok('둘레 비만 사라짐', ev('sq.rain.length') === 1 && ev('sq.rain[0].x') === 320);
  ev(calm); ev("sq.lv=1,sqAdd('ball',{x:180,x0:180,y:300,mv:'go',vx:0,vy:0}),sqHurt(sq.foes[0],99),sq.tx=180,sq.ty=340,1"); T.step(1.5); ok('봉지로 강화', ev('sq.lv') === 2);
  ev(calm); let h = ev('sq.hp'); ev('sqDrop(sq.x+40,sq.y,0,0),sqDrop(sq.x+16,sq.y+8,0,0),1'); let s = ev('sq.score'); T.step(.1); ok('아슬아슬은 안 맞고 점수', ev('sq.hp') === h && ev('sq.score') === s + 5);
  ev('sqDrop(sq.x,sq.y,0,0),1'); T.frame(); ok('맞으면 하트·강화 하나씩', ev('sq.hp') === h - 1 && ev('sq.lv') === 1 && ev('sq.inv') > 1.5);
  ev(calm); ev('for(let i=0;i<60;i++)sqDrop(20+i*5,100,0,0);1'); const y0 = ev('sq.yaw'); T.key(' '); ok('야옹', ev('sq.rain.length') === 0 && ev('sq.yaw') === y0 - 1); T.frame(); T.step(.1); await T.shot('야옹'); T.step(1);
  ev(calm); T.tap('#sqYaw'); ok('야옹 버튼', ev('sq.yaw') === y0 - 2);
  ev('for(let i=0;i<300;i++)sqDrop(180,100,0,0);1'); ok('빗방울 상한', ev('sq.rain.length') === 120);

  /* 피하는 봇: 아홉 방향을 견주어 비에서 먼 쪽, 그다음 맞힐 것 아래로. 손 빠르기 260/초 */
  ev(`window.__sqb=(v=260)=>{let best=-1e9,bx=0,by=0;const f=sq.item[0]||sq.foes.filter(f=>f.y>10&&f.y<sq.y-60).sort((p,q)=>(q.k==='ball')-(p.k==='ball')||q.y-p.y)[0];
    for(let i=-1;i<16;i++){const q=i<0?0:i%2?1:.45,dx=i<0?0:Math.cos(i*Math.PI/8)*v*q,dy=i<0?0:Math.sin(i*Math.PI/8)*v*q;let s=0;
      for(const d of sq.rain){const rx=d.x-sq.x,ry=d.y-sq.y;if(rx*rx+ry*ry>40000)continue;for(let t=.05;t<.65;t+=.06){const m=Math.min(t,.3),x=Math.max(18,Math.min(342,sq.x+dx*m)),y=Math.max(60,Math.min(514,sq.y+dy*m)),e=Math.hypot(d.x+d.vx*t-x,d.y+d.vy*t-y);if(e<15)s-=900*(1-t);else if(e<26)s-=(26-e)*3*(1-t);}}
      for(const g of sq.foes){const e=Math.hypot(g.x+(g.vx||0)*.25-sq.x-dx*.25,g.y+(g.vy||0)*.25-sq.y-dy*.25);if(e<g.r+26)s-=600;}
      const x=sq.x+dx*.25,y=sq.y+dy*.25;s-=Math.abs(y-430)*.12+Math.abs(x-(f?f.x:180))*.16;if(x<30||x>330)s-=8;if(s>best){best=s;bx=dx;by=dy;}}
    sq.tx=sq.x+bx/60*3;sq.ty=sq.y+by/60*3;if(best<-700&&sq.yaw&&sq.inv<=0)sqYaw();return 1;},1`);
  /* 사람 흉내: 0.28초마다 한 번만 정하고, 정한 쪽으로 손을 움직인다. 열에 하나는 잘못 본다 */
  ev(`window.__sqh=()=>{const h=window.__h||(window.__h={t:0,vx:0,vy:0});if(--h.t<=0){h.t=17;const x=sq.tx,y=sq.ty,yaw=sq.yaw;if(Math.random()<.5)sq.yaw=0;__sqb(200);sq.yaw=sq.yaw<yaw&&sq.ring?sq.yaw:yaw;h.vx=(sq.tx-sq.x)/3*60;h.vy=(sq.ty-sq.y)/3*60;if(Math.random()<.1){h.vx=Math.random()*240-120;h.vy=0;}sq.tx=x;sq.ty=y;}sq.tx+=h.vx/60;sq.ty+=h.vy/60;},1`);
  const game = async (bot, secs, shots = {}) => {
    ev('sq.ph="idle",sqStart(),1'); let f = 0, max = 0; const boss = {}, seen = new Set();
    /* 그림 없이 규칙만 돌려서 빠르게. 사진 찍을 때만 그린다 */
    while (f < secs * 60 && ev('sq.ph') === 'play') {
      const r = ev(`(()=>{let m=0;for(let i=0;i<6&&sq.ph==='play';i++){${bot === 2 ? '__sqh();' : bot ? '__sqb();' : ''}sqStep(1/60);m=Math.max(m,sq.rain.length);}return [m,sq.sky,sq.boss?Math.round(sq.boss.t*10)/10:-1,sq.boss?sq.boss.kind:-1];})()`); f += 6; max = Math.max(max, r[0]);
      if (r[2] > 0) boss[r[1]] = r[2];
      const key = r[2] > 7 ? '대장' + r[3] : f > 30 * 60 && r[1] === 1 ? '무리' : ''; if (key && shots[key] && !seen.has(key)) { seen.add(key); T.frame(); await T.shot(key); }
    }
    return {초당: ev('Math.round(sq.score/sq.all)'), 하늘: ev('sq.sky'), 점수: ev('sq.score'), 초: Math.round(f / 60), 하트: ev('sq.hp'), 세기: ev('sq.lv'), 비: max, 대장초: boss};
  };
  const good = []; for (let i = 0; i < 4; i++) good.push(await game(true, 420, i ? {} : {무리: 1, 대장0: 1, 대장1: 1, 대장2: 1}));
  const human = []; for (let i = 0; i < 12; i++) human.push(await game(2, 420));
  const still = []; for (let i = 0; i < 4; i++) still.push(await game(false, 120));
  ok('가만히 있으면 첫 대장 전에 끝', still.filter(g => g.초 < 60).length >= 3); ok('피하는 봇은 첫 대장을 넘김', good.filter(g => g.하늘 >= 2).length >= 3);
  ok('초당 점수가 서버 한도(200)의 절반 아래', good.every(g => g.초당 > 0 && g.초당 < 100));
  T.step(1); await T.shot('끝'); ok('최고 기록 저장', JSON.parse(localStorage.getItem('ttanjit-lab')).squad.best === ev('S.squad.best') && ev('S.squad.best') > 0);

  /* 여섯째 하늘에서도 대장의 비 사이에 길이 있나: 맞는 점 하나가 비를 피해 계속 갈 수 있는지 칸으로 나눠 찾는다(손 빠르기 260/초) */
  const way = ev(`(()=>{const out=[];for(const sky of [4,5,6]){Object.assign(sq,{ph:'play',sky,foes:[],rain:[],star:[],item:[],hp:3,inv:99,fire:1e9,t:46,rest:0,ball:1e9,tx:180,ty:430,x:180,y:430,ring:null,boss:null});sqBossIn();
    const G=10,W=33,H=28,ix=(a,b)=>b*W+a;let can=new Uint8Array(W*H).fill(1),low=1e9;
    for(let s=0;s<20*60;s++){sq.inv=99;sqStep(1/60);if(s%2)continue;const nx=new Uint8Array(W*H);/* 1/30초에 8.7 → 한 칸 */
      for(let b=0;b<H;b++)for(let a=0;a<W;a++)if(can[ix(a,b)])for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if((!p||!q)&&a+p>=0&&a+p<W&&b+q>=0&&b+q<H)nx[ix(a+p,b+q)]=1;
      for(const d of sq.rain){const ca=(d.x-20)/G,cb=(d.y-235)/G;for(let b=Math.floor(cb)-1;b<=cb+2;b++)for(let a=Math.floor(ca)-1;a<=ca+2;a++)if(a>=0&&a<W&&b>=0&&b<H&&((20+a*G-d.x)**2+(235+b*G-d.y)**2)<121)nx[ix(a,b)]=0;}
      can=nx;if(s>240)low=Math.min(low,can.reduce((p,c)=>p+c,0));}
    out.push(low);}sq.ph='over';return out;})()`);
  ok('여섯째 하늘까지 길이 있음 ' + way, way.every(n => n > 20));
  /* 빗방울 120개일 때 한 장면 그리는 시간. 가짜 시계라서 진짜 시각은 이벤트에서 얻는다 */
  const ms = ev(`(()=>{const now=()=>new Event('x').timeStamp;sq.rain=[];for(let i=0;i<120;i++)sqDrop(Math.random()*360,Math.random()*540,1,0);sqDraw();const a=now();for(let i=0;i<100;i++)sqDraw();sqX.getImageData(0,0,1,1);return Math.round((now()-a))/100;})()`);
  ok('그리기 8ms 이하 ' + ms, ms > 0 && ms <= 8);
  /* 랭킹: 한 판이 끝나면 저절로 올라가고, 보낸 시간이 실제로 논 시간과 같나 */
  ev("RANK.url='/__rank',S.rankOff=false,sq.ph='idle',sqStart(),1"); for (let i = 0; i < 60 * 60 && ev('sq.ph') === 'play'; i++) { ev('__sqb(),1'); T.frame(); if (i === 60 * 40) ev('sq.hp=1,sq.inv=0,sqHit(),1'); }
  const e = ev('wrDone.squad&&wrDone.squad.e'); for (let i = 0; i < 300 && (i < 4 || ev('wrDone.squad.busy')); i++) await fetch('/__rank/count').then(r => r.text());
  ok('랭킹에 저절로 올라감', e && ev('wrDone.squad.rank') === 1 && e.score === ev('sq.score') && Math.abs(e.ms / 1000 - ev('sq.all')) < .01 && e.ms > 5000);
  T.step(1.2); await T.shot('랭킹버튼'); T.tap('#wrOver-squad button'); for (let i = 0; i < 300 && (i < 4 || ev('wrw.busy')); i++) await fetch('/__rank/count').then(r => r.text()); T.frame(); await T.shot('순위표');
  ok('순위표에 내 줄', document.querySelectorAll('.wrList .mine').length === 1); ev('wrDlg.close(),1');
  return {ok: !bad.length, 안됨: bad.join(', ') || '없음', 피하는봇: JSON.stringify(good), 사람흉내: human.map(g => `하늘${g.하늘} ${g.초}초 ${g.점수}`).join(' / '), 가만히: JSON.stringify(still), 그리기ms: ms, 남은길: way.join(',')};
}
