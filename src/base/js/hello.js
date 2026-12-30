  /* ===== 메인 인사말 =====
     처음 온 날에 이름을 뽑아 이 기기에만 적어 둔다(S.nick, 낱말 번호). 랭킹 별명도 이 이름을 그대로 쓴다.
     말은 hello-lines.js에 있고, 메인에 들어올 때마다 새로 고른다. 최근 30개는 다시 나오지 않는다(S.hiOld).
     S.met = 처음 온 날, S.last = 마지막으로 온 날. 맨 처음에는 언제나 first의 첫 줄 */
  if(!Array.isArray(S.nick))S.nick=S.rank?.nick||wrRoll();
  const HI=Object.fromEntries(Object.entries(HILINES).map(([k,v])=>[k,v.split('\n').map(l=>l.split('|'))]));
  const hiKey=d=>d.toLocaleDateString('sv-SE'),hiDay=hiKey(new Date());
  let hiNow=S.met?null:['first',0],hiBase=!S.met||S.met===hiDay?'first':Date.parse(hiDay)-Date.parse(S.last||hiDay)>=14*864e5?'long':'back';
  S.met=S.met||hiDay;S.last=hiDay;
  const HISPEC={'01-01':'newyear','01-02':'newyear','03-02':'school','03-03':'school','04-05':'tree','05-05':'kids','10-09':'hangul','12-24':'xmas','12-25':'xmas','12-31':'yearend'};
  /* 지금 쓸 수 있는 말 묶음. 두 번 적은 것은 두 배로 자주 나온다 */
  const hiSets=d=>{const h=d.getHours(),m=d.getMonth(),s=HISPEC[hiKey(d).slice(5)];
    return [hiBase,hiBase,'any','any',h<5||h>20?'night':h<11?'morning':h<14?'noon':h<18?'afternoon':'evening','d'+d.getDay(),['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][m],...s?[s,s,s,s,s]:[]];};
  const hiPick=sets=>{const old=S.hiOld=Array.isArray(S.hiOld)?S.hiOld:[],left=k=>HI[k].map((_,i)=>i).filter(i=>!old.includes(k+i));
    const ok=sets.filter(k=>left(k).length),k=(ok.length?ok:sets)[Math.floor(Math.random()*(ok.length||sets.length))],l=ok.length?left(k):HI[k].map((_,i)=>i);
    hiNow=[k,l[Math.floor(Math.random()*l.length)]];};
  const hiShow=()=>{const [a,b]=HI[hiNow[0]][hiNow[1]][LANG==='en'?1:0].split('@'),part=s=>s.trim()?`<span>${s.trim()}</span>`:'',tail=/^[,.!?:]/.exec(b)?.[0]||'';
    /* 이름 바로 뒤의 쉼표나 느낌표는 이름에 붙여 줄 첫머리로 떨어지지 않게 한다 */
    $('#hiMsg').innerHTML=`<span class="hiIn">${[part(a),`<b><i>"${wrNick(S.nick)}"</i>${tail}</b>`,part(b.slice(tail.length))].filter(Boolean).join(' ')}</span>`;
    $('#hiBtn').textContent=LT('🎲 이름 바꾸기','🎲 New name');};
  const hiSaw=()=>{S.hiOld=[...(S.hiOld||[]),hiNow.join('')].slice(-30);save();};
  let hiT=0,hiFirst=!!hiNow;
  ENTER.home=()=>{if(hiFirst)hiFirst=false;else hiPick(hiSets(new Date()));hiSaw();hiShow();wrFirst();};
  const setNick=n=>{S.nick=n;if(S.rank)S.rank.nick=n;save();hiShow();};
  /* 남이 먼저 쓰는 이름이면 다시 뽑아 보낸다. 그사이 또 눌렀으면 그쪽에 맡긴다 */
  const hiSend=async(left=5)=>{if(!S.rank)return;const n=S.nick;try{await wrCall({t:'me',...wrMe()});wrf.at=0;wrFirst();}catch(e){if(e.message==='taken'&&left>0&&S.rank&&S.nick===n){setNick(wrRoll());return hiSend(left-1);}}};
  $('#hiBtn').onclick=()=>{hiPick(['name']);hiSaw();setNick(wrRoll());sfx('pop');
    const m=$('#hiMsg');m.classList.remove('hiPop');void m.offsetWidth;m.classList.add('hiPop');
    /* 이미 랭킹에 올린 사람이면 순위표의 이름도 바꾼다. 연달아 누르면 마지막 것만 보낸다 */
    clearTimeout(hiT);if(rankOn()&&S.rank)hiT=setTimeout(hiSend,1500);};
  if(!hiNow)hiPick(hiSets(new Date()));
  hiShow();LANGCB.push(hiShow);
