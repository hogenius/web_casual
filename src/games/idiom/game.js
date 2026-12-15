  /* ===== 사자성어 퍼즐 =====
     ? 칸 4개 아래에 뜻이 나오고, 글자 카드 12장(정답 4 + 다른 사자성어 글자 8) 중 4장을 차례로 골라 완성. 10문제.
     틀리면 자리가 맞은 글자는 고정(초록)하고 나머지는 카드로 돌려보낸다. 💡 힌트는 다음 빈 칸에 맞는 글자를 고정.
     점수: 한 번에 맞히면 3, 틀림·힌트마다 -1(최소 1), 포기 0. 30점 만점.
     낱말: [한글, 한자, 뜻, 영어 뜻] */
  S.idiom=S.idiom||{best:0};
  const SJ=[
    ['일석이조','一石二鳥','돌 하나를 던져 새 두 마리를 잡듯, 한 가지 일로 두 가지 이득을 얻어요.','Throw one stone, catch two birds: one action brings two benefits.'],
    ['동문서답','東問西答','동쪽을 물었는데 서쪽을 답하듯, 묻는 말에 엉뚱한 대답을 해요.','Asked about the east, answers about the west: a reply that has nothing to do with the question.'],
    ['작심삼일','作心三日','굳게 먹은 마음이 사흘을 가지 못해요.','A firm promise to yourself that doesn\'t even last three days.'],
    ['유비무환','有備無患','미리 준비해 두면 걱정할 일이 없어요.','If you prepare ahead, there\'s nothing to worry about.'],
    ['다다익선','多多益善','많으면 많을수록 더 좋아요.','The more, the better.'],
    ['십중팔구','十中八九','열 가운데 여덟이나 아홉, 거의 틀림없이 그래요.','Eight or nine out of ten: almost certainly.'],
    ['이심전심','以心傳心','말하지 않아도 마음과 마음이 서로 통해요.','Hearts understand each other without a single word.'],
    ['우왕좌왕','右往左往','이리 갔다 저리 갔다 하며 어쩔 줄 몰라요.','Running this way and that, not knowing what to do.'],
    ['각양각색','各樣各色','저마다 모양과 색깔이 다르고 여러 가지예요.','Each one has a different shape and color: all sorts.'],
    ['자업자득','自業自得','자기가 한 일의 결과를 자기가 돌려받아요.','You get back the result of what you yourself did.'],
    ['대기만성','大器晩成','큰 그릇은 늦게 완성되듯, 크게 될 사람은 늦게 이루어져요.','A great bowl takes long to make: great people bloom late.'],
    ['금시초문','今時初聞','바로 지금 처음 들어요.','Hearing it for the very first time right now.'],
    ['고진감래','苦盡甘來','쓴 것이 다하면 단 것이 오듯, 고생 끝에 즐거움이 와요.','When the bitter ends, the sweet comes: joy after hard work.'],
    ['동고동락','同苦同樂','괴로움도 즐거움도 함께해요.','Sharing both the hard times and the happy times.'],
    ['막상막하','莫上莫下','누가 더 낫고 못한지 가리기 어려울 만큼 비슷해요.','So evenly matched you can\'t tell who is better.'],
    ['백발백중','百發百中','백 번 쏘아 백 번 다 맞혀요.','Shoot a hundred times, hit a hundred times.'],
    ['비일비재','非一非再','한두 번이 아니라 아주 많아요.','Not once or twice, but many, many times.'],
    ['사필귀정','事必歸正','모든 일은 결국 바른 길로 돌아가요.','In the end, everything returns to what is right.'],
    ['설상가상','雪上加霜','눈 위에 서리까지 내리듯, 나쁜 일이 겹쳐요.','Frost on top of snow: one bad thing after another.'],
    ['십시일반','十匙一飯','열 숟가락이 모이면 밥 한 그릇이 되듯, 여럿이 조금씩 도우면 큰 힘이 돼요.','Ten spoonfuls make a bowl of rice: many small helps add up.'],
    ['어부지리','漁夫之利','둘이 다투는 사이에 엉뚱한 사람이 이득을 봐요.','While two quarrel, a third person takes the prize.'],
    ['오리무중','五里霧中','짙은 안개 속에 있는 것처럼 어떻게 된 일인지 알 수가 없어요.','Lost in thick fog: no way to tell what is going on.'],
    ['용두사미','龍頭蛇尾','시작은 용 머리처럼 거창한데 끝은 뱀 꼬리처럼 흐지부지해요.','A dragon\'s head but a snake\'s tail: a grand start with a weak finish.'],
    ['우이독경','牛耳讀經','소 귀에 경 읽기, 아무리 말해 줘도 알아듣지 못해요.','Reading scripture into a cow\'s ear: telling someone who never gets it.'],
    ['이구동성','異口同聲','여러 사람이 입을 모아 같은 말을 해요.','Many mouths, one voice: everyone says the same thing.'],
    ['일거양득','一擧兩得','한 번 움직여 두 가지를 얻어요.','One move, two gains.'],
    ['일취월장','日就月將','날마다 달마다 쑥쑥 발전해요.','Getting better day by day, month by month.'],
    ['자화자찬','自畫自讚','자기가 한 일을 스스로 칭찬해요.','Praising your own work yourself.'],
    ['전화위복','轉禍爲福','나쁜 일이 오히려 좋은 일로 바뀌어요.','A bad thing turns into a good thing.'],
    ['죽마고우','竹馬故友','어릴 때 대나무 말을 타고 함께 놀던 오랜 친구예요.','An old friend you rode bamboo horses with as a kid.'],
    ['천하무적','天下無敵','세상에 맞설 상대가 없을 만큼 강해요.','So strong that no one in the world can match you.'],
    ['청출어람','靑出於藍','쪽풀에서 나온 파랑이 더 파랗듯, 제자가 스승보다 더 나아요.','Blue dye is bluer than the plant it comes from: the student surpasses the teacher.'],
    ['칠전팔기','七顚八起','일곱 번 넘어져도 여덟 번 일어나요.','Fall down seven times, get up eight.'],
    ['팔방미인','八方美人','여러 가지 일을 두루 잘하는 사람이에요.','Someone who is good at all kinds of things.'],
    ['학수고대','鶴首苦待','학처럼 목을 길게 빼고 몹시 기다려요.','Stretching your neck like a crane, waiting eagerly.'],
    ['호시탐탐','虎視眈眈','호랑이가 먹이를 노려보듯 기회를 엿봐요.','Watching for a chance like a tiger eyeing its prey.'],
    ['형설지공','螢雪之功','반딧불과 눈빛에 책을 비춰 읽듯, 어려움 속에서 열심히 공부한 보람이에요.','Studying by firefly light and snow glow: success from studying hard in tough times.'],
    ['감언이설','甘言利說','듣기 좋은 달콤한 말로 남을 꾀어요.','Sweet talk used to trick someone.'],
    ['견물생심','見物生心','물건을 보면 갖고 싶은 마음이 생겨요.','Seeing a thing makes you want it.'],
    ['결초보은','結草報恩','풀을 묶어서라도 은혜를 갚듯, 죽어서도 은혜를 잊지 않아요.','Tying grass to repay a kindness: never forgetting someone\'s help.'],
    ['다사다난','多事多難','일도 많고 어려움도 많아요.','Lots of events and lots of troubles.'],
    ['대동소이','大同小異','크게 보면 같고 조금만 달라요.','Mostly the same, only a little different.'],
    ['마이동풍','馬耳東風','말 귀에 봄바람이 스치듯, 남의 말을 귀담아듣지 않아요.','Spring wind past a horse\'s ear: not listening to what others say.'],
    ['박장대소','拍掌大笑','손뼉을 치며 크게 웃어요.','Clapping your hands and laughing out loud.'],
    ['반신반의','半信半疑','반은 믿고 반은 의심해요.','Half believing, half doubting.'],
    ['부전자전','父傳子傳','아버지가 아들에게 전하듯, 자식이 부모를 꼭 닮아요.','Passed from father to son: children take after their parents.'],
    ['산전수전','山戰水戰','산에서도 물에서도 싸워 봤듯, 세상의 온갖 일을 다 겪어 봤어요.','Fought on mountains and on water: having been through everything.'],
    ['새옹지마','塞翁之馬','좋은 일과 나쁜 일은 자꾸 바뀌어서 미리 알 수 없어요.','Good luck and bad luck keep changing places, so you never know.'],
    ['소탐대실','小貪大失','작은 것을 욕심내다가 큰 것을 잃어요.','Greedy for something small, you lose something big.'],
    ['속수무책','束手無策','손이 묶인 것처럼 어찌할 방법이 없어요.','As if your hands were tied: nothing you can do.'],
    ['애지중지','愛之重之','무척 사랑하고 소중하게 여겨요.','Loving something and treasuring it dearly.'],
    ['오매불망','寤寐不忘','자나 깨나 잊지 못해요.','Can\'t forget it, awake or asleep.'],
    ['온고지신','溫故知新','옛것을 익혀서 새것을 알아요.','Learn the old to understand the new.'],
    ['외유내강','外柔內剛','겉은 부드럽지만 속은 굳세요.','Gentle on the outside, strong on the inside.'],
    ['우공이산','愚公移山','꾸준히 노력하면 산도 옮길 수 있어요.','Keep at it and you can even move a mountain.'],
    ['이열치열','以熱治熱','열은 열로 다스려요. 더운 날 뜨거운 음식을 먹는 것처럼요.','Fight heat with heat, like eating hot soup on a hot day.'],
    ['인과응보','因果應報','한 일에 따라 꼭 그만한 결과가 돌아와요.','What you do always comes back to you.'],
    ['일편단심','一片丹心','한 조각 붉은 마음, 끝까지 변하지 않는 참된 마음이에요.','A single red heart: a true heart that never changes.'],
    ['임기응변','臨機應變','그때그때 상황에 맞게 재빨리 대처해요.','Quickly handling things to fit each situation.'],
    ['적반하장','賊反荷杖','잘못한 사람이 오히려 큰소리를 쳐요.','The one who did wrong is the one shouting.'],
    ['주경야독','晝耕夜讀','낮에는 밭을 갈고 밤에는 책을 읽듯, 바쁜 중에도 열심히 공부해요.','Farm by day, read by night: studying hard even when busy.'],
    ['조삼모사','朝三暮四','아침에 셋 저녁에 넷이나 아침에 넷 저녁에 셋이나 같은데, 눈앞의 차이에만 속아요.','Three in the morning and four at night, or the other way round: fooled by a difference that isn\'t real.'],
    ['천고마비','天高馬肥','하늘은 높고 말은 살찌는 계절, 가을을 말해요.','The sky is high and horses grow fat: a word for autumn.'],
    ['표리부동','表裏不同','겉과 속이 달라요.','What\'s on the outside is different from the inside.'],
    ['동분서주','東奔西走','동쪽으로 서쪽으로 바쁘게 뛰어다녀요.','Rushing east and west: running around busily.'],
    ['일장일단','一長一短','좋은 점도 하나 있고 나쁜 점도 하나 있어요.','Every thing has a good point and a bad point.'],
    ['문전성시','門前成市','문 앞이 시장처럼 사람들로 북적여요.','So many visitors the front gate looks like a market.'],
    ['이실직고','以實直告','사실을 있는 그대로 바르게 말해요.','Telling the truth exactly as it is.'],
    ['과유불급','過猶不及','지나친 것은 모자란 것과 같아요.','Too much is just as bad as too little.'],
    ['금상첨화','錦上添花','비단 위에 꽃을 더하듯, 좋은 일에 좋은 일이 더해져요.','Flowers on top of silk: something good on top of something good.'],
    ['독불장군','獨不將軍','남의 말을 듣지 않고 무슨 일이든 혼자 제멋대로 해요.','Someone who ignores everyone and does everything their own way.'],
    ['안하무인','眼下無人','눈 아래 아무도 없는 듯 남을 업신여겨요.','Acting as if no one else matters.']
  ];
  const sj={on:false,n:0,pts:0,w:null,tiles:[],pick:[null,null,null,null],lock:[],hint:[],tries:0,busy:false,list:[],res:null};
  const sjShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const sjMean=w=>LT(w[2],w[3]);
  const sjCho=c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)]:c;};
  const sjYe=t=>{const c=t.charCodeAt(t.length-1)-0xAC00;return t+(c>=0&&c<11172&&c%28?'이에요':'예요');};
  const sjGot=()=>sj.pick.map(i=>i==null?'':sj.tiles[i]).join('');
  const sjEarn=()=>Math.max(1,3-sj.tries);
  const sjPaint=()=>{$('#sjNo').textContent=LT(`문제 ${Math.min(sj.n,10)} / 10`,`Question ${Math.min(sj.n,10)} / 10`);$('#sjScore').textContent=`⭐ ${sj.pts}`;
    $('#sjBest').textContent=S.idiom.best?LT(`최고 기록: ⭐ ${S.idiom.best} / 30`,`Best: ⭐ ${S.idiom.best} / 30`):'';
    const off=!sj.on||sj.busy;$('#sjHint').disabled=off||!sj.w||[...sj.w[0]].every((c,k)=>sj.lock[k]||sj.hint[k]);$('#sjGive').disabled=off;$('#sjClr').disabled=off||sj.pick.every((p,k)=>p==null||sj.lock[k]);};
  const sjSlots=(cls='')=>{const el=$('#sjSlots');el.className='sjSlots'+(cls?' '+cls:'');
    el.innerHTML=sj.pick.map((p,k)=>{const lk=sj.lock[k];return `<button type="button" class="sjSlot${p==null?' q'+(sj.hint[k]?' hn':''):lk?' lock':' on'}" data-k="${k}" aria-label="${LT(`${k+1}번째 칸`,`Square ${k+1}`)}">${p==null?(sj.hint[k]?sjCho(sj.w[0][k]):'?'):sj.tiles[p]}</button>`;}).join('');
    $('#sjTiles').querySelectorAll('button').forEach((b,i)=>b.disabled=sj.pick.includes(i)||sj.busy);sjPaint();};
  const sjShow=(cls)=>{const w=sj.w[0];$('#sjSlots').className='sjSlots '+cls;
    $('#sjSlots').innerHTML=[...w].map(c=>`<span class="sjSlot">${c}</span>`).join('');$('#sjHanja').textContent=sj.w[1];
    $('#sjTiles').querySelectorAll('button').forEach(b=>b.disabled=true);};
  const sjNext=()=>{sj.busy=false;sj.n++;if(sj.n>10){sjEnd();return;}
    const w=sj.list[sj.n-1];sj.w=w;sj.pick=[null,null,null,null];sj.lock=[false,false,false,false];sj.hint=[false,false,false,false];sj.tries=0;
    const ans=[...w[0]],tiles=[...ans];
    const more=sjShuffle(SJ.filter(x=>x!==w).flatMap(x=>[...x[0]]));
    for(const c of more){if(tiles.length>=12)break;if(!tiles.includes(c))tiles.push(c);}
    sj.tiles=sjShuffle(tiles);
    $('#sjHanja').textContent='';$('#sjMean').textContent=sjMean(w);
    $('#sjTiles').innerHTML=sj.tiles.map((c,i)=>`<button type="button" data-i="${i}">${c}</button>`).join('');
    $('#sjMsg').textContent=LT('뜻에 맞는 글자 4개를 골라요.','Pick the 4 letters that match the meaning.');sjSlots();};
  const sjWin=()=>{const w=sj.w[0],e=sjEarn();sj.pts+=e;sj.busy=true;sfx(sj.tries?'good':'perfect');sjShow('ok');
    $('#sjMsg').textContent=LT(`딩동! '${w}' 맞아요. ⭐ +${e}`,`Ding dong! '${w}' is right. ⭐ +${e}`);sjPaint();setTimeout(sjNext,2200);};
  /* 다 채우면 채점: 틀린 자리 카드는 돌려보내고 맞은 자리는 고정 */
  const sjJudge=()=>{const w=[...sj.w[0]];if(sjGot()===sj.w[0]){sjWin();return;}
    sj.tries++;sj.busy=true;sfx('bad');sjSlots('bad');let right=0;
    sj.pick.forEach((p,k)=>{if(sj.tiles[p]===w[k])right++;});
    $('#sjMsg').textContent=LT(right?`앗, 아니에요. ${right}글자는 자리가 맞아요!`:'앗, 아니에요. 다시 골라 봐요!',right?`Oops, not quite. ${right} letter${right>1?'s are':' is'} in the right place!`:'Oops, not quite. Try again!');
    setTimeout(()=>{sj.pick=sj.pick.map((p,k)=>sj.tiles[p]===w[k]?(sj.lock[k]=true,p):null);sj.busy=false;sjSlots();},800);};
  $('#sjTiles').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||!sj.on||sj.busy)return;const i=+b.dataset.i;if(sj.pick.includes(i))return;
    const k=sj.pick.indexOf(null);if(k<0)return;sj.pick[k]=i;sfx('place');sjSlots();if(!sj.pick.includes(null))sjJudge();});
  $('#sjSlots').addEventListener('click',e=>{const s=e.target.closest('[data-k]');if(!s||!sj.on||sj.busy)return;const k=+s.dataset.k;
    if(sj.pick[k]==null||sj.lock[k])return;sj.pick[k]=null;sfx('pop');sjSlots();});
  $('#sjClr').onclick=()=>{if(!sj.on||sj.busy)return;sj.pick=sj.pick.map((p,k)=>sj.lock[k]?p:null);sfx('pop');sjSlots();};
  /* 힌트: 비어 있고 아직 힌트가 안 나간 첫 칸에 그 글자의 첫 자음(초성)을 띄운다. 빈 칸이 없으면 카드를 빼 달라고만 안내(점수 그대로) */
  $('#sjHint').onclick=()=>{if(!sj.on||sj.busy)return;const w=[...sj.w[0]];
    const k=w.findIndex((c,k)=>sj.pick[k]==null&&!sj.lock[k]&&!sj.hint[k]);
    if(k<0){sfx('pop');$('#sjMsg').textContent=LT('힌트는 빈 칸에 떠요. 카드를 하나 빼고 다시 눌러 봐요.','Hints appear in empty squares. Take a card out and tap Hint again.');return;}
    sj.hint[k]=true;sj.tries++;sfx('bonus');const c=sjCho(w[k]);
    $('#sjMsg').textContent=LT(`💡 ${k+1}번째 글자 힌트: 첫 자음 ${c}`,`💡 Letter ${k+1} starts with ${c}.`);sjSlots();};
  $('#sjGive').onclick=()=>{if(!sj.on||sj.busy)return;const w=sj.w[0];sj.busy=true;sfx('pop');sjShow('ok');
    $('#sjMsg').textContent=LT(`정답은 '${w}'${sjYe(w).slice(w.length)}. 다음 문제로 가요.`,`The answer is '${w}'. On to the next one!`);sjPaint();setTimeout(sjNext,2600);};
  const sjEndSay=()=>{const p=sj.pts,nb=sj.res.nb;
    $('#sjMean').textContent=p===30?LT('🎉 30점 만점! 사자성어 박사예요!','🎉 A perfect 30! You\'re an idiom expert!'):LT(`⭐ ${p}점 / 30점`,`⭐ ${p} / 30`);
    $('#sjMsg').textContent=LT((p>=25?'대단해요! ':p>=15?'잘했어요! ':'다시 하면 더 잘할 거예요. ')+(nb?'새 최고 기록!':''),(p>=25?'Amazing! ':p>=15?'Great job! ':'You\'ll do even better next time. ')+(nb?'New best record!':''));};
  const sjEnd=()=>{sj.on=false;const nb=sj.pts>(S.idiom.best||0);if(nb){S.idiom.best=sj.pts;save();}
    sj.res={nb};$('#sjSlots').innerHTML='';$('#sjTiles').innerHTML='';$('#sjHanja').textContent='';sjEndSay();
    if(nb||sj.pts===30)sfx('perfect');if(sj.pts===30)toast(LT('🎉 사자성어 박사! 30점 만점이에요','🎉 Idiom expert! A perfect 30'));
    $('#sjGo').textContent=LT('다시 시작','Play again');$('#sjGo').disabled=false;sj.n=10;sjPaint();};
  $('#sjGo').onclick=()=>{Object.assign(sj,{on:true,n:0,pts:0,list:sjShuffle([...SJ]).slice(0,10),res:null});
    $('#sjGo').disabled=true;$('#sjGo').textContent=LT('푸는 중…','Solving…');sjNext();
    if(innerWidth<=720)$('.sjBox').scrollIntoView({block:'start',behavior:'smooth'});};
  const sjLang=()=>{$('#sjGo').textContent=sj.on?LT('푸는 중…','Solving…'):sj.res?LT('다시 시작','Play again'):LT('시작','Start');
    if(sj.on&&sj.w){$('#sjMean').textContent=sjMean(sj.w);if(!sj.busy)sjSlots();}else if(sj.res)sjEndSay();else $('#sjMean').textContent=LT('시작을 누르세요','Press Start');
    sjPaint();};
  LANGCB.push(sjLang);sjLang();

