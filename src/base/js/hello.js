  /* ===== 메인 인사말 =====
     처음 온 날에 이름을 뽑아 이 기기에만 적어 둔다(S.nick, 낱말 번호). 랭킹 별명도 이 이름을 그대로 쓴다.
     S.met = 처음 온 날. 그날은 "어서와!", 다른 날 다시 오면 "또왔구나!" */
  if(!Array.isArray(S.nick))S.nick=S.rank?.nick||wrRoll();
  const hiDay=new Date().toLocaleDateString('sv-SE');
  let hiBack=!!S.met&&S.met!==hiDay;
  S.met=S.met||hiDay;save();
  const hiShow=()=>{const n=`<b>"${wrNick(S.nick)}"</b>`;
    $('#hiMsg').innerHTML=hiBack?LT(`또왔구나! ${n} <span>오랜만이야.</span>`,`You're back! ${n}, <span>long time no see.</span>`):LT(`어서와! ${n} <span>재밌게 놀다가~</span>`,`Welcome! ${n}, <span>have fun!</span>`);
    $('#hiBtn').textContent=LT('🎲 이름 바꾸기','🎲 New name');};
  let hiT=0;
  const setNick=n=>{S.nick=n;if(S.rank)S.rank.nick=n;save();hiShow();};
  $('#hiBtn').onclick=()=>{setNick(wrRoll());sfx('pop');
    const m=$('#hiMsg');m.classList.remove('hiPop');void m.offsetWidth;m.classList.add('hiPop');
    /* 이미 랭킹에 올린 사람이면 순위표의 이름도 바꾼다. 연달아 누르면 마지막 것만 보낸다 */
    clearTimeout(hiT);if(rankOn()&&S.rank)hiT=setTimeout(()=>{if(S.rank)wrCall({t:'me',...wrMe()}).catch(()=>{});},1500);};
  hiShow();LANGCB.push(hiShow);
