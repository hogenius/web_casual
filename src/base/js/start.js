function start(data){
  let st=null;try{st=JSON.parse(localStorage.getItem('ttanjit-lab')||'null')}catch(e){}
  S=Object.assign(fresh(),data&&data.acorn?data:(st||{}));
  window.claude?.hot?.snapshot?.(()=>S);

  /* routing */

  /* 크리스마스 시즌: 전구 줄과 눈송이를 만든다(시즌이 아니면 CSS가 숨김) */
  if(document.documentElement.classList.contains('xmas')){
    const C=['#ff3b5c','#2f9e5b','#ffd23f','#3f7cf2'],seg=70;let d='M0 6',b='';
    for(let x=0;x<560;x+=seg)d+=` Q${x+seg/2} 34 ${x+seg} 6`;
    let k=0;for(let x=0;x<560;x+=seg)for(const t of [.25,.5,.75]){const px=x+seg*t,py=6+2*t*(1-t)*28;
      b+=`<rect x="${px-3}" y="${py-1}" width="6" height="5" rx="1" fill="#6b665c"/><ellipse class="b" cx="${px}" cy="${py+10}" rx="5" ry="7.5" fill="${C[k++%4]}"/>`;}
    $('#xmLights').innerHTML=`<path d="${d}"/>${b}`;
    const sn=$('#xmSnow'),n=innerWidth<600?18:30;let h='';
    for(let i=0;i<n;i++){const z=10+Math.random()*16,dur=9+Math.random()*10;
      h+=`<i style="left:${(Math.random()*100).toFixed(1)}%;font-size:${z.toFixed(0)}px;opacity:${(.5+Math.random()*.45).toFixed(2)};--sw:${(Math.random()*60-30).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(Math.random()*dur).toFixed(1)}s">${Math.random()<.6?'❄':'•'}</i>`;}
    sn.innerHTML=h;}
  const views=['ramen','acorn','kitchen','battle','grill','bungeo','money','rope','lunch','pizza','time','fart','gugu','clock','word','chop','pack','poop','run','stack','block','find','kick','plane','gate','burger','paint','road','juice','idiom','proverb','riddle','elevator','bus','hammer','rocket','snow','horn','fishing','firefly','camp','basket','piano','tree','room','ring','yarn','legs'];
  const ENTER={};/* 화면에 들어올 때 할 일 (아래 각 게임에서 등록) */
  /* ===== 언어 (한국어/영어) =====
     data-en 이 붙은 요소는 영어일 때 그 값(HTML)으로, 한국어일 때 원래 내용으로 바꾼다.
     JS 문구는 LT(한국어, 영어). 처음 방문은 브라우저 언어가 한국어가 아니면 영어. 고른 언어는 solcat-lang 에 저장.
     아직 영어가 없는 게임 화면은 한국어 그대로 */
  let LANG='ko';try{LANG=localStorage.getItem('solcat-lang')||((navigator.language||'ko').toLowerCase().startsWith('ko')?'ko':'en');}catch(e){}
  const LT=(ko,en)=>LANG==='en'?en:ko;
  const LANGCB=[];/* 언어가 바뀔 때 다시 그릴 함수들 (각 게임에서 LANGCB.push) */
  const langApply=()=>{document.documentElement.lang=LANG;document.title=LT('솔캣 놀이터','Solcat Playground');
    document.querySelectorAll('[data-en]').forEach(el=>{if(el.dataset.ko==null)el.dataset.ko=el.innerHTML;el.innerHTML=LANG==='en'?el.dataset.en:el.dataset.ko;});
    document.querySelectorAll('.langBtn').forEach(b=>b.textContent=LT('EN','한국어'));const n=$('#ftCnt');if(n)n.textContent=document.querySelectorAll('#v-home .card').length;
    LANGCB.forEach(f=>{try{f();}catch(e){console.error(e);}});};
  document.querySelectorAll('.langBtn').forEach(b=>b.onclick=()=>{LANG=LANG==='en'?'ko':'en';try{localStorage.setItem('solcat-lang',LANG);}catch(e){}langApply();});
  /* 홈 고정 바: 큰 로고가 화면 위로 사라지면 작은 로고+언어 버튼 바가 내려오고,
     맨 아래 푸터가 보이기 전까지는 후원 버튼과 저작권 두 줄이 아래에 붙어 있다 */
  {const hb=$('#hbar'),fb=$('#fbar'),bar=(el,on)=>{el.classList.toggle('on',on);el.inert=!on;};
   new IntersectionObserver(([e])=>bar(hb,!e.isIntersecting&&e.boundingClientRect.top<0)).observe($('#v-home .logo'));
   new IntersectionObserver(([e])=>bar(fb,!e.isIntersecting&&e.boundingClientRect.top>0)).observe($('#v-home .foot'));}
  langApply();
  $('#ftCnt').textContent=document.querySelectorAll('#v-home .card').length;
  /* 카드 정렬과 표시
     - 각 카드 data-date = 출시일(YYYY-MM-DD). 그림 오른쪽 아래에 출시일, 오늘(이 기기 날짜) 나온 게임은 왼쪽 위에 NEW.
     - 순서: 오늘 나온 게임(NEW) → 인기 게임 3개(🔥) → 나머지는 출시일 최신순. 출시일이 같으면 나중에 만든 것 먼저.
     - 🔥: 오늘 나온 게임을 뺀 조회 수 상위 3개(GoatCounter 공개 카운터 /#게임), 조회 수 순. 조회 합계 30 미만이면 🔥 없이 모두 출시일순.
       조회 수는 6시간 저장, 새로 받은 숫자는 다음 방문부터 적용(보는 중에 카드가 움직이지 않게, 처음 받을 때만 바로). */
  {const RK='solcat-rank',grid=$('#v-home .grid'),cards=[...grid.querySelectorAll('.card')],
     key=a=>a.getAttribute('href').slice(1),orig=new Map(cards.map((a,i)=>[key(a),i]));
   const d0=new Date(),today=`${d0.getFullYear()}-${String(d0.getMonth()+1).padStart(2,'0')}-${String(d0.getDate()).padStart(2,'0')}`;
   const isNew=a=>a.dataset.date===today;
   const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
   const badges=()=>cards.forEach(a=>{const art=a.querySelector('.art'),[y,m,d]=(a.dataset.date||'').split('-').map(Number);
     art.querySelector('.rel')?.remove();a.querySelector('.newb')?.remove();if(!m)return;
     art.insertAdjacentHTML('beforeend',`<span class="rel">${LT(`${m}월 ${d}일 출시`,`Out ${MON[m-1]} ${d}`)}</span>`);
     if(isNew(a))a.querySelector('.cap').insertAdjacentHTML('afterbegin','<span class="newb">NEW</span>');});
   let cnt=null;
   const apply=()=>{const sum=cnt?Object.values(cnt).reduce((a,b)=>a+b,0):0,pop=sum>=30;
     const late=(a,b)=>(b.dataset.date||'').localeCompare(a.dataset.date||'')||orig.get(key(b))-orig.get(key(a)),n=a=>cnt[key(a)]||0;
     const fresh=cards.filter(isNew).sort(late),old=cards.filter(a=>!isNew(a)).sort(late);
     const hot=pop?old.filter(n).sort((a,b)=>n(b)-n(a)||late(a,b)).slice(0,3):[];
     [...fresh,...hot,...old.filter(a=>!hot.includes(a))].forEach(a=>{grid.appendChild(a);a.querySelector('.hot')?.remove();});
     hot.forEach(a=>a.querySelector('.cap').insertAdjacentHTML('afterbegin',`<span class="hot" title="${LT('인기 게임','Popular')}">🔥</span>`));
     cards.forEach(a=>a.classList.toggle('tagged',!!a.querySelector('.newb,.hot')));};
   let saved=null;try{saved=JSON.parse(localStorage.getItem(RK));}catch(e){}
   if(saved?.c)cnt=saved.c;
   badges();apply();LANGCB.push(()=>{badges();apply();});
   if(!saved||Date.now()-saved.t>6*36e5){
     Promise.all(cards.map(a=>fetch('https://hogenius.goatcounter.com/counter/'+encodeURIComponent('/#'+key(a))+'.json')
       .then(r=>r.ok?r.json():{count:'0'}).then(j=>[key(a),+String(j.count).replace(/\D/g,'')||0]).catch(()=>null)))
     .then(list=>{if(list.some(x=>!x))return;const c=Object.fromEntries(list);
       try{localStorage.setItem(RK,JSON.stringify({t:Date.now(),c}));}catch(e){}if(!saved?.c){cnt=c;apply();}});}}
  let ftClrT=0;/* 두 번 눌러야 지운다: 첫 번째는 경고, 4초 안에 다시 누르면 삭제 */
  $('#ftClr').onclick=e=>{const b=e.currentTarget;
    if(!b.classList.contains('warn')){b.classList.add('warn');b.textContent=LT('정말 지울까요? 도토리와 최고 기록이 모두 사라집니다. 한 번 더 누르면 지워집니다','Really clear? All acorns and best scores will be gone. Press again to clear');
      clearTimeout(ftClrT);ftClrT=setTimeout(()=>{b.classList.remove('warn');b.textContent=LT('기록 지우기','Clear records');},4000);return;}
    rankForget();try{localStorage.removeItem('ttanjit-lab')}catch(err){}S=fresh();location.reload();};
  const route=()=>{let h=location.hash.slice(1);if(h==='drum'){h='piano';history.replaceState(null,'','#piano');}/* 드럼 놀이는 피아노 놀이로 바뀜(12-21) */const v=views.includes(h)?h:'home';
    for(const id of ['home',...views])$('#v-'+id).hidden=id!==v;
    document.body.classList.toggle('bfull',v==='battle');
    window.scrollTo(0,0);if(v==='ramen')drawPot();if(v==='battle')openBattle();ENTER[v]?.();gcCount(v);};
  /* 돈·거리용 한글 숫자: 1234567890 → 12억 3,456만 7,890 */
  const won=n=>{n=Math.floor(n);if(!n)return '0';if(LANG==='en')return n.toLocaleString('en-US');const U=['','만','억','조'],s=[];
    for(let i=3;i>=0;i--){const g=Math.floor(n/10**(4*i))%1e4;if(g)s.push(g.toLocaleString('ko-KR')+U[i]);}return s.join(' ');};
  window.addEventListener('hashchange',route);

