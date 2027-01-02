/* 똥 피하기 봇: 시작, 피하는 봇이 가만히 있는 것보다 오래 버팀, 기록 저장, 초당 점수, 랭킹 */
async T => {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); }, ev = T.ev;
  /* 떨어질 똥마다 솔캣 높이에 오는 때와 자리를 셈해, 갈 수 있는 자리 가운데 가장 안전한 곳으로 */
  ev(`window.__pdb=()=>{const cy=PDG()-30,L=[];for(const o of pd.obj){if(o.gone||o.bounced)continue;const d=cy-25-o.y;const t=d<=0?0:(-o.vy+Math.sqrt(o.vy*o.vy+2*o.g*d))/o.g;if(t<1.6){let x=o.x+o.vx*t;if(x<16)x=32-x;if(x>PW-16)x=2*PW-32-x;L.push([x,t,o.k]);}}
    let b=-1e9,bx=pd.cat;for(let x=40;x<=PW-40;x+=20){let s=-Math.abs(x-pd.cat)*.02-Math.abs(x-PW/2)*.01;for(const [ox,t,k] of L){const m=pd.cat+Math.sign(x-pd.cat)*Math.min(Math.abs(x-pd.cat),PDSPD*1.1*t),d=Math.abs(m-ox);if(k==='poop')s-=d<58?400/(t+.2):d<90?20:0;else if(d<40)s+=k==='fish'?60:90;}if(s>b){b=s;bx=x;}}pd.tx=bx;return 1;},1`);
  const game = async (bot, secs, shot) => { T.step(1); T.tap('#pdGo'); let f = 0; while (f++ < secs * 60 && ev('pd.on')) { if (bot) ev('__pdb()'); else ev('pd.tx=null,1'); T.frame(); if (shot && f === 1800) await T.shot('30초'); }
    return {점수: ev('pd.score'), 초: Math.round(ev('pd.t')), 초당: +ev('pd.score/pd.t').toFixed(1), 끝: ev('pd.over')}; };
  const end = () => { for (let i = 0; i < 60 * 120 && ev('pd.on'); i++) { ev('pd.hearts=Math.min(pd.hearts,1),pd.tx=null,1'); T.frame(); } };
  T.step(.3); const good = []; for (let i = 0; i < 4; i++) { good.push(await game(true, 200, !i)); end(); }
  const still = []; for (let i = 0; i < 4; i++) still.push(await game(false, 120));
  const avg = a => a.reduce((p, g) => p + g.초, 0) / a.length;
  ok('가만히 있으면 끝', still.every(g => g.끝)); ok('피하면 더 오래', avg(good) > avg(still) * 2); ok('기록 저장', JSON.parse(localStorage.getItem('ttanjit-lab')).poop.best === ev('S.poop.best') && ev('S.poop.best') > 0);
  ok('초당 점수가 서버 한도(30)의 절반 아래', good.every(g => g.초당 > 0 && g.초당 < 15));
  bad.push(...await T.rank('poop', async () => { await game(true, 12); end(); }, 'pd.score', 'pd.t'));
  return {ok: !bad.length, 안됨: bad.join(', ') || '없음', 피하는봇: JSON.stringify(good), 가만히: JSON.stringify(still)};
}
