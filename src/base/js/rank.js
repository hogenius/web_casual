  /* ===== 이번 주 랭킹 (개인·학교) =====
     게임이 끝나면 rankEnd(게임, 점수, 플레이 초), 새로 시작하면 rankStart(게임)만 부르면 된다. 버튼과 순위 창은 여기서 만든다.
     게임이 끝나면 점수가 저절로 올라간다(wrAuto, 2027-01-01 사용자 결정). 판 아래에 그렇다는 말과 스위치를 늘 보여 주고, 끄면(S.rankOff) 예전처럼 "랭킹에 올리기"를 눌러야만 보낸다.
     내 기록을 지우면 다시 올라가지 않게 같이 꺼진다. 별명은 낱말 번호 [꾸밈말, 동물, 숫자]로 보내므로 직접 쓸 수 없다.
     학교는 이 기기에만 기억하고, 점수를 올릴 때 번호표 없이 따로 보내 학교 합계에만 더한다(cheer). 그래서 서버는 누가 어느 학교인지 모른다. 번호표와 학교를 한 요청에 같이 넣지 않는다.
     서버는 server/worker.js, 학교 목록은 schools/<번호>.json, 규칙은 tools/specs/ranking.md.
     별명은 메인 인사말의 이름과 같다(S.nick, hello.js의 setNick으로만 바꾼다). 랭킹에서는 한 사람만 쓸 수 있어, 남이 쓰는 별명이면 서버가 taken으로 거절하고 wrTaken이 새로 뽑아 다시 묻는다.
     기록 S.rank={uid 번호표, nick, school:{id,lv,name,area}|null, asked 학교를 물어봤나} */
  const RANK={url:'https://solcat-rank.solcat.workers.dev/',school:true};/* url이 비어 있으면 랭킹 버튼이 아예 안 보인다. school = 학교 랭킹 열기(서버의 SCHOOL도 같이) */
  const wrU=(ko,en='')=>n=>LT(n.toLocaleString('ko-KR')+ko,n.toLocaleString('en-US')+en);
  const WRGAME={rocket:wrU('m',' m'),run:wrU('점'),hammer:wrU('마리'),squad:wrU('점'),jelly:wrU('점'),block:wrU('점'),poop:wrU('점'),stack:wrU('층',' fl'),fishing:wrU('점')};
  const WRNAME={rocket:['🚀 로켓','🚀 Rocket'],run:['🏃 달리기','🏃 Dash'],hammer:['🔨 뿅망치','🔨 Hammer'],squad:['🛩️ 비행대','🛩️ Patrol'],jelly:['🍮 젤리','🍮 Jelly'],block:['🧩 블록','🧩 Blocks'],poop:['💩 똥피하기','💩 Dodge'],stack:['📦 상자 탑','📦 Tower'],fishing:['🎣 얼음낚시','🎣 Fishing']};
  const WRADJ='용감한 Brave,씩씩한 Sturdy,반짝이는 Sparkly,신나는 Merry,느긋한 Easygoing,재빠른 Quick,졸린 Sleepy,배고픈 Hungry,웃는 Smiling,노래하는 Singing,춤추는 Dancing,폴짝 뛰는 Hopping,포근한 Cozy,말랑한 Squishy,동글동글 Roly-poly,상냥한 Kind,똑똑한 Clever,궁금한 Curious,든든한 Trusty,튼튼한 Strong,조용한 Quiet,수줍은 Shy,멋진 Cool,귀여운 Cute,산뜻한 Fresh,달콤한 Sweet,새콤한 Zesty,시원한 Breezy,따뜻한 Warm,부지런한 Busy,행복한 Happy,즐거운 Cheerful,커다란 Big,조그만 Tiny,하늘색 Sky-blue,초록색 Green,노란색 Yellow,보라색 Purple,꿈꾸는 Dreamy,여행하는 Traveling'
    .split(',').map(s=>{const i=s.lastIndexOf(' ');return [s.slice(0,i),s.slice(i+1)];});
  const WRANI='고양이 Cat,강아지 Puppy,토끼 Rabbit,펭귄 Penguin,여우 Fox,너구리 Raccoon,다람쥐 Squirrel,햄스터 Hamster,고슴도치 Hedgehog,수달 Otter,해달 Sea Otter,물개 Seal,돌고래 Dolphin,고래 Whale,거북이 Turtle,개구리 Frog,오리 Duck,병아리 Chick,부엉이 Owl,참새 Sparrow,앵무새 Parrot,독수리 Eagle,사자 Lion,호랑이 Tiger,판다 Panda,코알라 Koala,캥거루 Kangaroo,기린 Giraffe,코끼리 Elephant,하마 Hippo,얼룩말 Zebra,사슴 Deer,알파카 Alpaca,양 Sheep,카피바라 Capybara,나무늘보 Sloth,문어 Octopus,꽃게 Crab,나비 Butterfly,무당벌레 Ladybug'
    .split(',').map(s=>{const i=s.indexOf(' ');return [s.slice(0,i),s.slice(i+1)];});
  /* 순서는 tools/make_schools.py의 REGION과 같아야 한다 */
  const WRREG=[['서울','Seoul'],['부산','Busan'],['대구','Daegu'],['인천','Incheon'],['대전','Daejeon'],['울산','Ulsan'],['세종','Sejong'],['경기','Gyeonggi'],['강원','Gangwon'],['충북','Chungbuk'],['충남','Chungnam'],['전북','Jeonbuk'],['전남·광주','Jeonnam·Gwangju'],['경북','Gyeongbuk'],['경남','Gyeongnam'],['제주','Jeju']];
  /* 시험(127.0.0.1)에서는 가짜 서버(/__rank)일 때만 켜서 진짜 서버로 보내지 않는다 */
  const rankOn=()=>!!RANK.url&&(location.hostname==='solcat.my'||location.hostname==='127.0.0.1'&&RANK.url[0]==='/');
  const wrNick=([a,b,n])=>LT(`${WRADJ[a]?.[0]} ${WRANI[b]?.[0]} ${n}`,`${WRADJ[a]?.[1]} ${WRANI[b]?.[1]} ${n}`);
  const wrRoll=()=>{const r=n=>Math.floor(Math.random()*n);return [r(WRADJ.length),r(WRANI.length),1+r(99)];};
  const wrEsc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
  /* wrw: 순위 창의 상태. step = nick 별명 뽑기, level 초·중, region 시·도, school 학교 이름, board 순위표, del 지우기 확인 */
  const wrw={game:'',step:'board',tab:'me',nick:null,lv:'e',reg:0,list:null,find:'',data:null,sch:null,err:'',busy:false,note:'',seq:0,send:false,took:null};
  const wrEndOf={};/* 게임별로 아직 안 올린 마지막 점수 {score, ms} */
  const wrDone={};/* 저절로 올린 결과 {e 점수, on 버튼을 보일 때, busy, err, rank} */
  let wrLast=null;/* 학교에는 아직 안 더한, 방금 저절로 올린 점수 {g, e}. 학교를 고르면 그때 한 번 더한다 */
  const wrDlg=document.createElement('dialog');wrDlg.id='rankDlg';wrDlg.setAttribute('aria-labelledby','rankTit');document.body.appendChild(wrDlg);
  /* 창이 열려 있을 때 누른 키가 뒤의 게임을 움직이지 않게 막는다 */
  wrDlg.addEventListener('keydown',e=>e.stopPropagation());wrDlg.addEventListener('click',e=>{if(e.target===wrDlg&&wrDlg.matches(':modal'))wrDlg.close();});
  const wrCall=async(q,keep)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);
    try{const r=await fetch(RANK.url,{method:'POST',body:JSON.stringify(q),signal:c.signal,keepalive:!!keep}),j=await r.json();if(!j.ok)throw new Error(j.why||'server');return j;}finally{clearTimeout(t);}};
  const wrId=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const wrMe=()=>({uid:S.rank.uid,nick:S.rank.nick});
  /* 순위 불러오기. send면 마지막 점수를 올리면서 같이 받는다 */
  const wrLoad=async send=>{const g=wrw.game,e=wrEndOf[g],seq=++wrw.seq;wrw.step='board';wrw.busy=true;wrw.err='';wrw.send=!!(send&&e);wrw.data=wrw.sch=null;wrShow();
    try{const j=await wrCall(wrw.send?{t:'score',game:g,...wrMe(),score:e.score,ms:e.ms}:{t:'board',game:g,uid:S.rank?.uid});
      if(send&&e){if(wrEndOf[g]===e){delete wrEndOf[g];delete wrDone[g];}wrf.at=0;sfx('perfect');if(RANK.school&&S.rank?.school)wrSchool(g,e,seq);}
      if(seq!==wrw.seq)return;wrw.data=j;}
    catch(x){if(seq!==wrw.seq)return;if(x.message==='taken'){wrw.edit=false;wrw.want=true;wrTaken(S.rank.nick);return;}wrw.err=x.message==='score'||x.message==='time'?'score':x.message==='busy'?'busy':'net';if(wrw.err==='score')delete wrEndOf[g];}
    wrw.busy=false;if(RANK.school&&wrw.tab!=='me'&&!wrw.err&&!wrw.sch)wrSchool(g);wrShow();wrBtns();};
  /* 학교 순위 불러오기. e가 있으면 그 판의 점수를 우리 학교에 더하면서 받는다. 두 번 더해질 수 있으니 실패해도 다시 보내지 않는다 */
  const wrSchool=async(g,e,seq=wrw.seq)=>{const id=S.rank?.school?.id,sch={busy:true,name:S.rank?.school?.name};if(seq===wrw.seq)wrw.sch=sch;
    try{const j=await wrCall(e?{t:'cheer',game:g,school:id,score:e.score,ms:e.ms}:{t:'school',game:g,school:id});Object.assign(sch,j,{busy:false,plus:e?e.score:0});}
    catch(x){Object.assign(sch,{busy:false,err:x.message==='busy'?'busy':'net',lost:!!e});}
    if(seq===wrw.seq&&wrw.sch===sch&&wrw.step==='board')wrShow();};
  const wrOpen=(g,send)=>{wrw.game=g;wrw.note='';wrw.tab='me';wrw.want=!!send;wrw.took=null;
    if(!wrDlg.open)wrDlg.showModal();
    if(send&&!S.rank){wrw.nick=S.nick;wrw.step='nick';wrw.edit=false;wrShow();}
    else if(send&&RANK.school&&!S.rank.asked){wrw.step='level';wrw.edit=false;wrShow();}
    else wrLoad(send);};
  /* 남이 먼저 쓰는 별명이면 새로 뽑아 다시 묻는다 */
  const wrTaken=n=>{wrw.busy=false;wrw.took=n;wrw.nick=wrRoll();wrw.step='nick';wrShow();};
  /* 별명을 정한 뒤: 처음이면 다음 단계로, 고치는 중이면 서버가 받아 준 다음에 바꾸고 순위표로 */
  const wrSaved=async()=>{const n=wrw.nick;wrw.took=null;if(!wrw.edit){setNick(n);if(RANK.school&&!S.rank.asked){wrw.step='level';wrShow();}else wrLoad(wrw.want);return;}
    wrw.step='board';wrw.busy=true;wrw.data=null;wrw.err='';wrShow();
    try{await wrCall({t:'me',uid:S.rank.uid,nick:n});wrf.at=0;}catch(e){if(e.message==='taken')return wrTaken(n);wrw.note=LT('지금은 서버에 알리지 못했어요. 다음에 점수를 올릴 때 바뀌어요.','Could not save it on the server now. It will change next time you send a score.');}
    setNick(n);wrLoad(false);};
  /* 학교는 이 기기에만 적는다 */
  const wrPick=s=>{S.rank.school=s;S.rank.asked=true;save();const l=wrLast,mine=!wrw.edit&&wrw.want;wrLoad(mine);
    if(s&&l&&!mine&&l.g===wrw.game){wrLast=null;wrSchool(l.g,l.e);}};
  const wrRegion=async i=>{wrw.reg=i;wrw.step='school';wrw.list=null;wrw.find='';wrw.err='';wrShow();
    try{const r=await fetch(`/schools/${i}.json`);if(!r.ok)throw 0;wrw.list=(await r.json())[wrw.lv];}catch(e){wrw.err='net';}
    if(wrw.step==='school'&&wrw.reg===i)wrShow();};
  const wrFound=()=>{const q=wrw.find.replace(/\s/g,'');const hit=q?wrw.list.filter(s=>s[1].includes(q)):[];
    /* 이름이 그 글자로 시작하는 학교 먼저 */hit.sort((a,b)=>b[1].startsWith(q)-a[1].startsWith(q));
    return !q?`<p class="wrEmpty">${LT('학교 이름을 써 보세요. 예: 솔빛','Type part of the school name in Korean.')}</p>`
      :!hit.length?`<p class="wrEmpty">${LT('찾는 학교가 없어요. 이름이나 시·도를 다시 봐 주세요.','No school found. Check the name or region.')}</p>`
      :hit.slice(0,30).map(s=>`<button type="button" class="wrSch" data-id="${s[0]}"><b>${wrEsc(s[1])}</b><span>${wrEsc(s[2])}</span></button>`).join('')+(hit.length>30?`<p class="wrEmpty">${LT(`${hit.length}곳이나 있어요. 이름을 더 써 보세요.`,`${hit.length} schools. Type more of the name.`)}</p>`:'');};
  const wrWeek=w=>{const [y,m,d]=w.split('-').map(Number),e=new Date(Date.UTC(y,m-1,d+6));return LT(`${m}월 ${d}일 ~ ${e.getUTCMonth()+1}월 ${e.getUTCDate()}일`,`${m}/${d} – ${e.getUTCMonth()+1}/${e.getUTCDate()}`);};
  const wrRow=(r,name,sub,unit)=>`<li class="${r.me?'mine':''}"><span class="wrNo n${r.rank}">${r.rank}</span><span class="wrNm"><b>${name}</b>${sub?`<small>${sub}</small>`:''}</span><span class="wrSc">${unit(r.score)}</span></li>`;
  const wrFail=(k,d)=>`<p class="wrEmpty">${k==='busy'?LT('지금 랭킹에 사람이 몰렸어요. 1분 뒤에 다시 해 주세요.','The ranking is busy right now. Try again in a minute.'):LT('랭킹에 연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.','Could not reach the ranking. Check your internet and try again.')}</p><button type="button" class="btn" data-do="${d}">${LT('다시 하기','Try again')}</button>`;
  const wrSchBoard=()=>{const d=wrw.sch,u=WRGAME[wrw.game];
    if(!d||d.busy)return `<p class="wrEmpty">${LT('학교 순위를 불러오고 있어요…','Loading the school ranking…')}</p>`;
    if(d.err)return wrFail(d.err,'schagain');
    const l=d[wrw.tab],my=d.my?.lv===wrw.tab?d.my:null;
    return (l.length?`<ol class="wrList">${l.map(r=>wrRow(r,wrEsc(r.name),wrEsc(r.area),u)).join('')}</ol>`:`<p class="wrEmpty">${LT('아직 순위에 나온 학교가 없어요.','No schools in the ranking yet.')}</p>`)
      +(my&&my.wait?`<p class="wrHint">${LT(`우리 학교는 ${my.wait}판이 더 모이면 순위에 나와요.`,`Your school appears after ${my.wait} more ${my.wait===1?'game':'games'}.`)}</p>`:my&&!l.some(r=>r.me)?`<ol class="wrList">${wrRow({...my,me:true},wrEsc(my.name),wrEsc(my.area),u)}</ol>`:'')
      +`<p class="wrHint">${LT('이번 주에 올린 점수를 학교마다 모두 더해요. 10판이 모이면 순위에 나와요.','Each school adds up every score sent this week. Schools appear after 10 games.')}</p>`;};
  const wrBoard=()=>{const d=wrw.data,u=WRGAME[wrw.game];
    if(wrw.tab!=='me'&&!wrw.busy&&!wrw.err)return wrSchBoard();
    if(wrw.busy)return `<p class="wrEmpty">${wrw.send?LT('점수를 올리고 있어요…','Sending your score…'):LT('순위를 불러오고 있어요…','Loading the ranking…')}</p>`;
    if(wrw.err==='score')return `<p class="wrEmpty">${LT('이 점수는 올릴 수 없어요. 한 판 더 하고 올려 주세요.','This score could not be sent. Play again and try once more.')}</p><button type="button" class="btn" data-do="again">${LT('순위 보기','See ranking')}</button>`;
    if(wrw.err)return wrFail(wrw.err,'again');
    if(!d)return '';
    const none=LT('아직 아무도 없어요. 첫 번째가 되어 봐요!','Nobody yet. Be the first!');let me='';
    const rows=d.top.map(r=>wrRow(r,wrNick(r.nick),r.me?LT('나','You'):'',u)).join('');
    if(d.me&&!d.top.some(r=>r.me))me=`<ol class="wrList">${wrRow({...d.me,me:true},wrNick(S.rank.nick),LT('나','You'),u)}</ol>`;
    return (rows?`<ol class="wrList">${rows}</ol>`:`<p class="wrEmpty">${none}</p>`)+me;};
  const wrShow=()=>{if(!wrDlg.open)return;const {step}=wrw,name=$('#v-'+wrw.game+' h2').textContent,b=(d,t,c='btn')=>`<button type="button" class="${c}" data-do="${d}">${t}</button>`;
    let tit='',body='';
    if(step==='nick'){tit=LT('랭킹에 쓸 별명','Your ranking nickname');
      body=`${wrw.took?`<p class="wrNote">${LT(`"${wrNick(wrw.took)}" 별명은 다른 친구가 먼저 쓰고 있어요. 새로 뽑았어요!`,`"${wrNick(wrw.took)}" is already taken. Here is a new one!`)}</p>`:''}<p class="wrNick" aria-live="polite">${wrNick(wrw.nick)}</p><p class="wrHint">${LT('별명은 뽑기로만 정해요. 진짜 이름은 쓰지 않아요.','Nicknames are picked at random. We never ask for your real name.')}</p><div class="wrGrid two">${b('roll',LT('🎲 다시 뽑기','🎲 Pick again'),'btn ghost')}${b('nickok',LT('이걸로 할래요','Use this one'))}</div>
        ${wrw.edit?'':`<p class="wrHint">${LT('별명과 점수는 솔캣 놀이터 서버에 저장되고 순위표에 보여요. 순위표에서 언제든 지울 수 있어요.','Your nickname and score are stored on the Solcat server and shown in the ranking. You can delete them anytime in the ranking.')}</p>`}`;}
    else if(step==='level'){tit=LT('학교 고르기','Pick your school');
      body=`<p class="wrHint">${LT('랭킹에 올린 점수가 우리 학교 점수에도 더해져요. 서버에는 학교마다 더한 점수만 남고, 누가 어느 학교인지는 남지 않아요.','Scores you send are also added to your school. The server keeps only each school’s total, not who plays for which school.')}</p><div class="wrGrid two">${b('e',LT('초등학교','Elementary'))}${b('m',LT('중학교','Middle'))}</div>${b('noschool',LT('학교 안 고르기','No school'),'btn wrWide')}`;}
    else if(step==='region'){tit=LT('어디에 있는 학교예요?','Where is your school?');body=`<div class="wrGrid">${WRREG.map((r,i)=>`<button type="button" class="wrReg" data-reg="${i}">${LT(r[0],r[1])}</button>`).join('')}</div>${b('level',LT('← 뒤로','← Back'),'btn ghost')}`;}
    else if(step==='school'){tit=LT(`${WRREG[wrw.reg][0]} ${wrw.lv==='e'?'초등학교':'중학교'}`,`${WRREG[wrw.reg][1]} schools`);
      body=wrw.err?`<p class="wrEmpty">${LT('학교 목록을 못 불러왔어요.','Could not load the school list.')}</p>${b('reload',LT('다시 하기','Try again'))}`:!wrw.list?`<p class="wrEmpty">${LT('학교 목록을 불러오고 있어요…','Loading schools…')}</p>`
        :`<input id="wrFind" type="search" autocomplete="off" enterkeyhint="search" maxlength="20" aria-label="${LT('학교 이름','School name')}" placeholder="${LT('학교 이름','School name')}" value="${wrEsc(wrw.find)}"><div id="wrHits" class="wrHits">${wrFound()}</div>`;
      body+=b('region',LT('← 뒤로','← Back'),'btn ghost');}
    else if(step==='del'){tit=LT('내 랭킹 기록 지우기','Delete my ranking data');body=`<p class="wrHint">${LT(`서버에 있는 내 별명과 랭킹 점수를 모두 지워요. 게임의 최고 기록은 그대로 있어요.${RANK.school?' 학교 점수에 이미 더한 것은 누가 더했는지 적어 두지 않아서 뺄 수 없어요.':''}`,`This deletes your nickname and ranking scores from the server. Your best scores in the games stay.${RANK.school?' Points already added to a school cannot be taken out, because we do not record who added them.':''}`)}</p><div class="row">${b('board',LT('그만두기','Cancel'),'btn ghost')}${b('delok',LT('지우기','Delete'))}</div>`;}
    else{tit=LT('이번 주 랭킹','This Week');const sc=S.rank?.school,e=wrEndOf[wrw.game];
      body=`<div class="wrTabs wrGames" role="group" aria-label="${LT('게임 고르기','Pick a game')}">${Object.keys(WRGAME).map(k=>`<button type="button" aria-pressed="${wrw.game===k}" data-game="${k}">${LT(...WRNAME[k])}</button>`).join('')}</div>${wrw.data?`<p class="wrHint">${name} · ${wrWeek(wrw.data.week)}</p>`:''}
        ${RANK.school?`<div class="wrTabs" role="tablist">${[['me',LT('개인','Players')],['e',LT('초등학교','Elementary')],['m',LT('중학교','Middle')]].map(([k,t])=>`<button type="button" role="tab" aria-selected="${wrw.tab===k}" data-tab="${k}">${t}</button>`).join('')}</div>`:''}
        ${wrw.note?`<p class="wrNote">${wrw.note}</p>`:''}${wrw.sch?.plus?`<p class="wrNote">${LT(`${wrEsc(wrw.sch.name)}에 ${WRGAME[wrw.game](wrw.sch.plus)} 더했어요!`,`Added ${WRGAME[wrw.game](wrw.sch.plus)} to ${wrEsc(wrw.sch.name)}!`)}</p>`:wrw.sch?.lost?`<p class="wrNote">${LT('이번 판 점수는 학교에 더하지 못했을 수 있어요.','This score may not have been added to your school.')}</p>`:''}<div aria-live="polite">${wrBoard()}</div>
        ${e&&!wrw.busy&&!wrw.err?b('send',LT(`방금 기록 ${WRGAME[wrw.game](e.score)} 올리기`,`Send ${WRGAME[wrw.game](e.score)}`),'btn wrWide'):''}
        ${RANK.school&&S.rank&&!S.rank.asked&&!wrw.busy&&!wrw.err?b('reschool',LT('🏫 학교를 골라 학교 점수도 쌓기','🏫 Pick a school and add points'),'btn wrWide'):''}
        ${$('#v-'+wrw.game).hidden?b('play',LT('▶ 이 게임 하러 가기','▶ Play this game'),'btn wrWide'):''}
        ${S.rank&&!wrw.busy?`<div class="wrMine"><p>${LT('내 별명','My nickname')}: <b>${wrNick(S.rank.nick)}</b>${RANK.school?`<br>${LT('내 학교','My school')}: <b>${sc?wrEsc(sc.name):LT('안 골랐어요','Not picked')}</b>`:''}</p>
          ${b('renick',LT('별명 바꾸기','Change nickname'),'wrLink')}${RANK.school?b('reschool',LT('학교 바꾸기','Change school'),'wrLink'):''}${b('del',LT('내 기록 지우기','Delete my data'),'wrLink')}</div>`:''}`;}
    wrDlg.innerHTML=`<div class="wrHead"><h3 id="rankTit" tabindex="-1">${tit}</h3><button type="button" class="wrX" data-do="close" aria-label="${LT('닫기','Close')}">✕</button></div>${body}`;
    wrDlg.scrollTop=0;const f=$('#wrFind');if(f)f.oninput=()=>{wrw.find=f.value;$('#wrHits').innerHTML=wrFound();};(f||$('#rankTit')).focus();};
  const WRDO={close:()=>wrDlg.close(),play:()=>{if(wrDlg.matches(':modal'))wrDlg.close();location.hash=wrw.game;},roll:()=>{wrw.nick=wrRoll();$('.wrNick').textContent=wrNick(wrw.nick);sfx('pop');},
    nickok:()=>{S.rank=S.rank||{uid:wrId(),school:null,asked:false};wrSaved();},
    e:()=>{wrw.lv='e';wrw.step='region';wrShow();},m:()=>{wrw.lv='m';wrw.step='region';wrShow();},noschool:()=>wrPick(null),
    level:()=>{wrw.step='level';wrShow();},region:()=>{wrw.step='region';wrw.err='';wrShow();},reload:()=>wrRegion(wrw.reg),
    schagain:()=>{wrSchool(wrw.game);wrShow();},again:()=>wrLoad(wrw.err!=='score'&&wrw.send),send:()=>wrOpen(wrw.game,true),board:()=>wrLoad(false),
    renick:()=>{wrw.edit=true;wrw.note='';wrw.took=null;wrw.nick=S.rank.nick;wrw.step='nick';wrShow();},reschool:()=>{wrw.edit=true;wrw.note='';wrw.step='level';wrShow();},
    del:()=>{wrw.step='del';wrw.note='';wrShow();},
    delok:async()=>{const uid=S.rank.uid;wrw.step='board';wrw.busy=true;wrw.data=null;wrShow();
      try{await wrCall({t:'del',uid});wrf.at=0;wrLast=null;delete S.rank;S.rankOff=true;save();wrw.note=LT('모두 지웠어요. 이제 점수가 저절로 올라가지 않아요.','All deleted. Scores will no longer be sent automatically.');}catch(e){wrw.note=LT('지우지 못했어요. 인터넷을 확인하고 다시 해 주세요.','Could not delete. Check your internet and try again.');}
      wrLoad(false);}};
  wrDlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.do)WRDO[d.do]();else if(d.game){if(d.game!==wrw.game){wrw.game=d.game;wrw.note='';wrLoad(false);}}else if(d.tab){wrw.tab=d.tab;if(d.tab!=='me'&&!wrw.busy&&!wrw.err&&(!wrw.sch||wrw.sch.err))wrSchool(wrw.game);wrShow();}else if(d.reg)wrRegion(+d.reg);
    else if(d.id){const s=wrw.list.find(x=>x[0]===+d.id);if(s)wrPick({id:s[0],lv:wrw.lv,name:s[1],area:s[2]});}});
  /* 게임 화면: 끝난 뒤 판 위에 뜨는 버튼(내 순위, 못 올렸으면 다시 올리기, 꺼 두었으면 랭킹에 올리기), 판 아래 "이번 주 랭킹"과 저절로 올리기 안내 */
  const wrBtns=()=>{$('#hiRank').hidden=!rankOn();$('#hiRank').textContent=LT('🏆 랭킹 보기','🏆 Ranking');for(const g in WRGAME){$('#wrRow-'+g).hidden=!rankOn();const d=wrDone[g];$('#wrOver-'+g).hidden=d?!d.on:!wrEndOf[g];
    $('#wrOver-'+g+' button').textContent=!d?LT('🏆 랭킹에 올리기','🏆 Send to ranking'):d.busy?LT('🏆 올리고 있어요…','🏆 Sending…'):d.err?LT('🏆 다시 올리기','🏆 Try again'):d.rank?LT(`🏆 이번 주 ${d.rank}위!`,`🏆 #${d.rank} this week!`):LT('🏆 순위 보기','🏆 See ranking');
    $('#wrRow-'+g+' .wrTxt').textContent=S.rankOff?LT('점수가 저절로 올라가지 않아요.','Scores are not sent automatically.'):LT(`점수가 "${S.nick?wrNick(S.nick):''}" 이름으로 랭킹에 저절로 올라가요.`,`Scores go to the ranking automatically as "${S.nick?wrNick(S.nick):''}".`);
    swSet($('#wrRow-'+g+' .wrSw'),LT('점수 저절로 올리기','Send scores automatically'),!S.rankOff);$('#wrRow-'+g+' button').textContent=LT('🏆 이번 주 랭킹','🏆 This week’s ranking');}};
  for(const g in WRGAME){const v=$('#v-'+g),o=document.createElement('div'),r=document.createElement('div');
    o.className='wrOver';o.id='wrOver-'+g;o.innerHTML='<button class="btn" type="button"></button>';o.firstChild.onclick=()=>{const d=wrDone[g];if(!d)wrOpen(g,true);else if(d.err)wrAuto(g,d);else wrOpen(g,false);};v.querySelector('canvas').after(o);
    r.className='wrRow';r.id='wrRow-'+g;r.innerHTML='<button class="btn ghost" type="button"></button><div class="wrAuto"><button class="wrSw" type="button"></button><p class="wrTxt"></p></div>';r.firstChild.onclick=()=>wrOpen(g,false);
    r.querySelector('.wrSw').onclick=()=>{S.rankOff=!S.rankOff;save();wrBtns();};v.querySelector('.stage').after(r);}
  /* 메인 카드 왼쪽 아래에 이번 주 개인 1위와 학교 1위. 메인에 들어올 때 부르되 1분 안에는 다시 부르지 않는다(점수를 올렸으면 바로). 못 받으면 아무것도 안 보인다. 보내는 정보는 없다 */
  const wrf={at:0,d:null};/* at 0 = 다시 받아야 함 */
  const wrTop=()=>{for(const g in WRGAME){const a=$(`#v-home .card[href="#${g}"]`),d=rankOn()&&wrf.d?.[g],me=S.rank,sc=me?.school;a.querySelector('.top1')?.remove();
    const row=(ic,lab,name,n,mine)=>`<span class="t1${mine?' mine':''}"><span role="img" aria-label="${lab}" title="${lab}">${ic}</span><b>${name}</b><i>${WRGAME[g](n)}</i></span>`;
    const h=d?(d.p?row('👑',LT('이번 주 개인 1위','Top player this week'),wrNick(d.p.nick),d.p.score,me&&d.p.nick.join()===me.nick.join()):'')
      +(RANK.school&&d.s?row('🏫',LT('이번 주 학교 1위','Top school this week'),wrEsc(d.s.name.replace(/등학교$|학교$/,'')),d.s.score,sc&&d.s.name===sc.name&&d.s.area===sc.area):''):'';
    a.classList.toggle('ranked',!!h);a.classList.toggle('two',!!(d&&d.p&&d.s&&RANK.school));if(h)a.querySelector('.cap').insertAdjacentHTML('beforeend',`<span class="top1">${h}</span>`);}};
  const wrFirst=async()=>{if(!rankOn()||Date.now()-wrf.at<6e4)return;wrf.at=Date.now();try{wrf.d=(await wrCall({t:'first'})).first;}catch(e){wrf.at=0;}wrTop();};
  /* 순위 창에서 점수·별명·기록이 바뀌었으면 닫을 때 메인 카드도 새로 받는다 */
  wrDlg.addEventListener('close',()=>{if(!wrf.at&&!$('#v-home').hidden)wrFirst();});
  let wrT=0;
  /* 저절로 올리기: 별명은 메인 이름 그대로, 남이 쓰는 이름이면 새로 뽑아 다시 보낸다. 학교는 골라 둔 사람만 따로 보낸다 */
  const wrAuto=async(g,d,left=5)=>{d.busy=true;d.err=false;wrBtns();const now=()=>wrDone[g]===d;
    if(!S.rank){S.rank={uid:wrId(),school:null,asked:false};setNick(S.nick);}
    try{const j=await wrCall({t:'score',game:g,...wrMe(),score:d.e.score,ms:d.e.ms});d.rank=j.me?.rank;wrf.at=0;if(wrEndOf[g]===d.e)delete wrEndOf[g];
      if(RANK.school&&S.rank){const s=S.rank.school;if(s){wrLast=null;wrCall({t:'cheer',game:g,school:s.id,score:d.e.score,ms:d.e.ms}).catch(()=>{});}else wrLast={g,e:d.e};}}
    catch(x){if(x.message==='taken'&&left>0&&S.rank){setNick(wrRoll());return wrAuto(g,d,left-1);}
      if(x.message!=='score'&&x.message!=='time'){d.err=true;if(now())wrEndOf[g]=d.e;}}
    d.busy=false;wrBtns();};
  const rankStart=g=>{clearTimeout(wrT);delete wrEndOf[g];delete wrDone[g];wrBtns();};
  /* 서버는 한 시간까지만 받으므로 더 오래 논 판은 한 시간으로 보낸다 */
  /* 끝나는 순간 연달아 누르던 손가락이 버튼을 잘못 누르지 않게 1초 뒤에 보여 준다 */
  const rankEnd=(g,score,sec)=>{if(!rankOn()||score<1)return;const e={score:Math.floor(score),ms:Math.max(1,Math.min(36e5,Math.ceil(sec*1000)))};clearTimeout(wrT);
    if(S.rankOff){wrT=setTimeout(()=>{wrEndOf[g]=e;wrBtns();},1000);return;}
    const d=wrDone[g]={e,on:false};wrAuto(g,d);wrT=setTimeout(()=>{d.on=true;wrBtns();},1000);};
  /* 맨 아래 "기록 지우기"를 누르면 번호표가 사라져 나중에 지울 수 없으니 서버 기록도 같이 지운다 */
  const rankForget=()=>{if(rankOn()&&S.rank)wrCall({t:'del',uid:S.rank.uid},true).catch(()=>{});};
  $('#hiRank').onclick=()=>{location.hash='ranking';};
  /* 랭킹 탭: 게임에서 뜨는 순위 창을 #v-ranking 안에 넣어 화면처럼 쓴다. 다른 화면으로 가면 닫고 제자리로 돌려놓는다 */
  const wrTabs=v=>{$('#tabs').hidden=!rankOn()||v!=='home'&&v!=='ranking';for(const [q,k] of [['#tabHome','home'],['#tabRank','ranking']])v===k?$(q).setAttribute('aria-current','page'):$(q).removeAttribute('aria-current');};
  const wrPage=v=>{wrTabs(v);wrBtns();const box=$('#v-ranking .band'),in_=wrDlg.parentNode===box;if(v==='ranking'){if(wrDlg.open)wrDlg.close();box.append(wrDlg);wrDlg.show();wrOpen(wrw.game||'rocket',false);}else if(in_){wrDlg.close();document.body.append(wrDlg);}};
  wrBtns();LANGCB.push(()=>{wrBtns();wrShow();wrTop();});
