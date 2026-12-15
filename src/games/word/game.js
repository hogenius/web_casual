  /* ===== 받아쓰기 낱말 퍼즐 =====
     그림·설명(어려움은 소리 [가치]도)을 보고 글자 조각을 차례로 눌러 낱말 완성. 10문제.
     조각 = 정답 글자 + 헷갈리는 글자(받침·모음이 비슷하거나 소리 나는 대로 쓴 것) + 같은 난이도 다른 낱말의 글자로 8개 채움.
     낱말: [낱말, 그림, 설명, 헷갈리는 글자, 소리(어려움)] */
  S.word=S.word||{lv:'easy',best:{}};
  const WDLV={easy:'쉬움 (그림 낱말)',mid:'보통 (헷갈리는 받침)',hard:'어려움 (소리와 다른 글자)'};
  const WDLV_EN={"easy":"Easy (picture words)","mid":"Medium (tricky final consonants)","hard":"Hard (spelled differently than said)"};const wdLvName=k=>LT(WDLV[k],WDLV_EN[k]);
  /* 영어 설명 (WD와 같은 순서) */
  const WD_EN={"easy":["A red, crunchy fruit","It flutters over flowers","Choo-choo! It runs long and fast","A long, yellow fruit","A white, creamy drink","Long ears, hop hop hop","A water animal with a huge mouth","A bird that quacks and swims","Purple fruit that grows in bunches","You wear it on your head","It spins a web for its home","A tiny insect that walks in a line","Press the keys to play music","Wash your hands with it and get bubbles","The biggest animal in the sea","An animal with dark patches around its eyes","Snip snip! It cuts paper","Tick tock, it tells the time","Two wheels, zoom zoom"],"mid":["Where meals are cooked (kitchen)","A bird that crows \"cock-a-doodle-doo!\"","A pretty thing that blooms in spring","A place with lots of trees","When the sun is up (the opposite of night)","The part in the middle of your leg that bends","The teeth at the front of your mouth","Cube-shaped kimchi made from radish","You hang clothes on it","The hard part at the tips of your fingers","You scoop rice with it (spoon)","Two sticks to pick up food","Bright light from the sun","Catching fish with a rod","What you put in a flower pot (soil)","A field where vegetables grow","A bird that hoots at night (owl)","A red, spicy rice cake dish","A sea animal that walks sideways (crab)"],"hard":["Together with a friend","The sun coming up in the morning","The soup part of a stew or ramen","The name of an old Korean kingdom","It puts roots in the ground and grows","The year before this one","Where you study with friends","Starting school for the first time","I like it!","The opposite of \"a little\"","Sit on a chair and rest (\"sit\")","Without a speck of dust (cleanly)","What you do on a birthday (congratulate)","Doing something you don’t really have to","The oldest child among brothers and sisters","Reading a book out loud (\"reading\")","Put the basket down on the floor (\"put down\")"]};
  const WD={
    easy:[['사과','🍎','빨갛고 아삭한 과일','샤구'],['나비','🦋','꽃 위를 팔랑팔랑 날아요','너베'],['기차','🚂','칙칙폭폭 길게 달려요','지챠'],['바나나','🍌','노랗고 길쭉한 과일','버너'],
      ['우유','🥛','하얗고 고소한 마실 거리','오요'],['토끼','🐰','귀가 길고 깡충깡충 뛰어요','도키'],['하마','🦛','입이 아주 큰 물속 동물','허머'],['오리','🦆','꽥꽥 헤엄치는 새','어이'],
      ['포도','🍇','송이송이 보라색 과일','보토'],['모자','🧢','머리에 써요','무쟈'],['거미','🕷️','줄을 쳐서 집을 지어요','가매'],['개미','🐜','줄지어 가는 작은 곤충','게메'],
      ['피아노','🎹','건반을 눌러 연주해요','비야'],['비누','🧼','손을 씻으면 거품이 보글보글','피노'],['고래','🐋','바다에서 가장 큰 동물','구레'],['너구리','🦝','눈가가 까만 동물','노두'],
      ['가위','✂️','종이를 싹둑 잘라요','거의'],['시계','🕰️','째깍째깍 시간을 알려요','세개'],['자전거','🚲','두 바퀴로 씽씽','저잔']],
    mid:[['부엌','🍳','밥을 짓는 곳','억업'],['닭','🐔','꼬끼오! 하고 우는 새','닥달'],['꽃','🌷','봄에 피는 예쁜 것','꼳꼿'],['숲','🌲','나무가 많이 모인 곳','숩숫'],
      ['낮','☀️','해가 떠 있는 때 (밤의 반대)','낟낫'],['무릎','🦵','다리 가운데 접히는 곳','릅룹'],['앞니','🦷','입 앞쪽에 난 이','압암'],['깍두기','🥢','무로 만든 네모 김치','깎꺽'],
      ['옷걸이','👕','옷을 걸어 두는 것','옫거리'],['손톱','💅','손가락 끝의 단단한 것','똡솜'],['숟가락','🥄','밥을 떠먹어요','숫까'],['젓가락','🥢','두 개로 반찬을 집어요','젇까'],
      ['햇빛','🌞','해에서 오는 밝은 빛','핻빗'],['낚시','🎣','물고기를 잡아요','낙씨'],['흙','🪴','화분에 담는 것','흑흘'],['밭','🥕','채소를 기르는 곳','받밧'],
      ['부엉이','🦉','밤에 부엉부엉 우는 새','붱엉어'],['떡볶이','🌶️','빨갛고 매콤한 떡 요리','뽁복기'],['꽃게','🦀','옆으로 걷는 바다 동물','꼳께']],
    hard:[['같이','👫','친구랑 함께','갇가치','가치'],['해돋이','🌅','아침에 해가 떠오르는 것','돗도지','해도지'],['국물','🍲','찌개나 라면의 물','궁굼','궁물'],
      ['신라','👑','옛날 나라 이름','실날','실라'],['식물','🌱','땅에 뿌리를 내리고 자라요','싱싴','싱물'],['작년','📅','올해의 바로 전 해','장잔','장년'],
      ['학교','🏫','친구들과 공부하는 곳','꾜하','학꾜'],['입학','🎒','학교에 처음 들어가요','이팍','이팍'],['좋아요','👍','마음에 들어요','조좃','조아요'],
      ['많이','🍙','적게의 반대','마니만','마니'],['앉아','🪑','의자에 ○○ 쉬어요','안자','안자'],['깨끗이','🧽','먼지 하나 없이','끄시끗','깨끄시'],
      ['축하','🎂','생일을 ○○해요','추카','추카'],['굳이','🙅','꼭 그렇게 하지 않아도 될 일을','구지','구지'],['맏이','👦','형제 중 첫째','마지','마지'],
      ['읽기','📖','책을 소리 내어 ○○','익일끼','일끼'],['놓아','🧺','바구니를 바닥에 내려 ○○','노나','노아']]
  };
  const wd={on:false,n:0,ok:0,w:null,pick:[],t0:0,t1:0,busy:false,list:[],res:null};
  const wdHintOf=w=>LT(w[2],WD_EN[S.word.lv][WD[S.word.lv].indexOf(w)]),wdSndOf=w=>w[4]?LT(`소리: [${w[4]}]`,`Sounds like: [${w[4]}]`):'';
  const wdJ=(s,a,b)=>{const c=s.charCodeAt(s.length-1)-0xAC00;return s+(c>=0&&c<11172&&c%28?a:b);};
  const wdShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const wdCan='speechSynthesis' in window&&typeof SpeechSynthesisUtterance==='function';
  if(!wdCan)$('#wdSay').hidden=true;
  const wdSay=w=>{if(!wdCan||!w)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(w);u.lang='ko-KR';u.rate=.8;speechSynthesis.speak(u);}catch(e){}};
  const wdPaint=()=>{$('#wdNo').textContent=LT(`문제 ${Math.min(wd.n,10)} / 10`,`Question ${Math.min(wd.n,10)} / 10`);$('#wdScore').textContent=`⭐ ${wd.ok}`;
    const b=S.word.best[S.word.lv];$('#wdBest').textContent=b?LT(`${WDLV[S.word.lv]} 최고 기록: ⭐ ${b.ok} · ${b.t}초`,`Best (${WDLV_EN[S.word.lv]}): ⭐ ${b.ok} · ${b.t}s`):'';};
  const wdTime=()=>{$('#wdTime').textContent=(wd.t0?((wd.t1||performance.now())-wd.t0)/1000:0).toFixed(1)+LT('초','s');};
  setInterval(()=>{if(wd.on&&!$('#v-word').hidden)wdTime();},100);
  const wdLvPaint=()=>{$('#wdLv').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===S.word.lv));};
  for(const k in WDLV){const b=document.createElement('button');b.type='button';b.dataset.lv=k;b.textContent=wdLvName(k);
    b.onclick=()=>{if(wd.on)return;S.word.lv=k;save();wdLvPaint();wdPaint();};$('#wdLv').appendChild(b);}
  const wdSlots=()=>{const w=wd.w[0];$('#wdSlots').className='wdSlots';
    $('#wdSlots').innerHTML=[...w].map((_,i)=>{const p=wd.pick[i];return `<span class="wdSlot${p!=null?' on':''}">${p!=null?wd.tiles[p]:''}</span>`;}).join('');
    $('#wdTiles').querySelectorAll('button').forEach((b,i)=>b.disabled=wd.pick.includes(i)||wd.busy);};
  const wdNext=()=>{wd.busy=false;wd.n++;if(wd.n>10){wdEnd();return;}
    const pool=WD[S.word.lv],w=wd.list[wd.n-1];wd.w=w;wd.pick=[];
    const ans=[...w[0]],tiles=[...ans];
    for(const c of w[3])if(!tiles.includes(c)&&tiles.length<8)tiles.push(c);
    const more=wdShuffle(pool.flatMap(x=>[...x[0]]));for(const c of more){if(tiles.length>=8)break;if(!tiles.includes(c))tiles.push(c);}
    wd.tiles=wdShuffle(tiles);
    $('#wdPic').textContent=w[1];$('#wdHint').textContent=wdHintOf(w);$('#wdSnd').textContent=wdSndOf(w);
    $('#wdTiles').innerHTML=wd.tiles.map((c,i)=>`<button type="button" data-i="${i}">${c}</button>`).join('');
    $('#wdMsg').textContent=LT(`${ans.length}글자 낱말이에요.`,`It's a ${ans.length}-letter word.`);wdSlots();wdPaint();};
  const wdJudge=()=>{const w=wd.w[0],got=wd.pick.map(i=>wd.tiles[i]).join(''),good=got===w;wd.busy=true;
    if(good){wd.ok++;sfx('good');$('#wdMsg').textContent=LT(`딩동! '${w}' 맞아요.`,`Ding dong! '${w}' is right.`);wdSlots();$('#wdSlots').classList.add('ok');}
    else{sfx('bad');$('#wdMsg').textContent=LT(`앗, '${got}'${wdJ(got,'이','가').slice(got.length)} 아니라 '${w}'${wdJ(w,'이에요','예요').slice(w.length)}.`,`Oops, not '${got}'. It's '${w}'.`);wdSlots();$('#wdSlots').classList.add('bad');
      setTimeout(()=>{$('#wdSlots').className='wdSlots ok';$('#wdSlots').innerHTML=[...w].map(c=>`<span class="wdSlot">${c}</span>`).join('');},900);}
    wdPaint();setTimeout(wdNext,good?1000:2600);};
  $('#wdTiles').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||!wd.on||wd.busy)return;const i=+b.dataset.i;if(wd.pick.includes(i))return;
    wd.pick.push(i);sfx('place');wdSlots();if(wd.pick.length===wd.w[0].length)wdJudge();});
  $('#wdDel').onclick=()=>{if(!wd.on||wd.busy||!wd.pick.length)return;wd.pick.pop();sfx('pop');wdSlots();};
  $('#wdSlots').addEventListener('click',e=>{const s=e.target.closest('.wdSlot');if(!s||!wd.on||wd.busy)return;const k=[...$('#wdSlots').children].indexOf(s);
    if(k<wd.pick.length){wd.pick.length=k;sfx('pop');wdSlots();}});
  $('#wdSay').onclick=()=>wdSay(wd.w?.[0]);
  /* 포기: 이 문제는 틀린 것으로 치고 정답을 보여 준 뒤 다음 문제로 */
  $('#wdGive').onclick=()=>{if(!wd.on||wd.busy)return;const w=wd.w[0];wd.busy=true;sfx('pop');
    $('#wdSlots').className='wdSlots ok';$('#wdSlots').innerHTML=[...w].map(c=>`<span class="wdSlot">${c}</span>`).join('');
    $('#wdTiles').querySelectorAll('button').forEach(b=>b.disabled=true);
    $('#wdMsg').textContent=LT(`정답은 '${w}'${wdJ(w,'이에요','예요').slice(w.length)}. 다음 문제로 가요.`,`The answer is '${w}'. On to the next one!`);wdPaint();setTimeout(wdNext,2200);};
  const wdEndSay=()=>{const {t,nb}=wd.res;
    $('#wdHint').textContent=wd.ok===10?LT('🎉 10문제 다 맞혔어요!','🎉 You got all 10 right!'):LT(`⭐ ${wd.ok}개 맞혔어요`,`⭐ You got ${wd.ok} right`);
    $('#wdMsg').textContent=LT((wd.ok>=9?'받아쓰기 왕이에요! ':wd.ok>=6?'잘했어요! ':'조금만 더 연습해요. ')+`${t}초 걸렸어요.`+(nb?' 새 최고 기록!':''),
      (wd.ok>=9?'Spelling champ! ':wd.ok>=6?'Great job! ':'Keep practicing! ')+`It took ${t}s.`+(nb?' New best record!':''));};
  const wdEnd=()=>{wd.on=false;wd.t1=performance.now();wdTime();const t=Math.round((wd.t1-wd.t0)/100)/10,lv=S.word.lv,b=S.word.best[lv];
    const nb=!b||wd.ok>b.ok||(wd.ok===b.ok&&t<b.t);if(nb)S.word.best[lv]={ok:wd.ok,t};save();
    $('#wdPic').textContent=wd.ok===10?'🏆':'📝';$('#wdSnd').textContent='';
    $('#wdSlots').innerHTML='';$('#wdTiles').innerHTML='';
    wd.res={t,nb};wdEndSay();
    if(nb||wd.ok===10)sfx('perfect');if(wd.ok===10)toast(LT('🎉 받아쓰기 왕! 10문제 다 맞혔어요','🎉 Spelling champ! You got all 10 right'));
    $('#wdGo').textContent=LT('다시 시작','Play again');$('#wdGo').disabled=false;wd.n=10;wdPaint();};
  $('#wdGo').onclick=()=>{Object.assign(wd,{on:true,n:0,ok:0,t0:performance.now(),t1:0,list:wdShuffle([...WD[S.word.lv]]).slice(0,10),res:null});
    $('#wdGo').disabled=true;$('#wdGo').textContent=LT('푸는 중…','Solving…');wdNext();
    if(innerWidth<=720)$('.wdBox').scrollIntoView({block:'start',behavior:'smooth'});};
  const wdLang=()=>{$('#wdLv').querySelectorAll('button').forEach(b=>{b.textContent=wdLvName(b.dataset.lv);});
    $('#wdGo').textContent=wd.on?LT('푸는 중…','Solving…'):wd.res?LT('다시 시작','Play again'):LT('시작','Start');
    if(wd.on&&wd.w){$('#wdHint').textContent=wdHintOf(wd.w);$('#wdSnd').textContent=wdSndOf(wd.w);}
    else if(wd.res)wdEndSay();else $('#wdHint').textContent=LT('시작을 누르세요','Press Start');
    wdPaint();wdTime();};
  wdLvPaint();wdPaint();LANGCB.push(wdLang);wdLang();


