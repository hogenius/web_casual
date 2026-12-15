  /* ===== 속담 줄긋기 =====
     한 판에 속담 5개: 왼쪽 앞부분, 오른쪽 뒷부분을 섞어 놓고 탭-탭 또는 끌어서 줄을 잇는다. 5판.
     틀리면 만든 문장을 그대로 보여 준다(웃음 포인트). 판마다 틀림 0 → ⭐3, 2번까지 ⭐2, 그 이상 ⭐1. 15점 만점.
     한 판에서 한 뒷부분이 다른 속담 글귀 안에 들어 있으면(떡 / 떡 먹기 등) 헷갈리므로 같은 판에 내지 않는다.
     속담: [앞, 뒤, 뜻, 영어 뜻] */
  S.proverb=S.proverb||{best:0};
  const PV=[
    ['가는 말이 고와야','오는 말이 곱다','내가 남에게 좋게 말하고 행동해야 남도 나에게 잘해 줘요.','Speak kindly to others and they will speak kindly to you.'],
    ['티끌 모아','태산','아주 작은 것도 모으고 모으면 큰 산처럼 커져요.','Specks of dust add up to a mountain: small things grow big when gathered.'],
    ['고래 싸움에','새우 등 터진다','힘센 이들끼리 다투는 바람에 약한 쪽이 애꿎게 피해를 봐요.','When whales fight, the shrimp gets hurt: the weak suffer from the fights of the strong.'],
    ['소 잃고','외양간 고친다','일을 그르친 뒤에야 뒤늦게 손을 써요.','Fixing the barn after losing the cow: acting only when it is too late.'],
    ['누워서','떡 먹기','누워서 떡 먹듯 아주 쉬운 일이에요.','Like eating rice cake lying down: very, very easy.'],
    ['낮말은 새가 듣고','밤말은 쥐가 듣는다','아무도 안 듣는 것 같아도 말은 새어 나가니 말조심해요.','Birds hear the day talk and mice hear the night talk: someone is always listening.'],
    ['원숭이도','나무에서 떨어진다','아무리 잘하는 사람도 실수할 때가 있어요.','Even monkeys fall from trees: even experts make mistakes.'],
    ['세 살 버릇','여든까지 간다','어릴 때 든 버릇은 나이가 들어도 고치기 어려워요.','Habits from age three last until eighty.'],
    ['백지장도','맞들면 낫다','쉬운 일이라도 함께 하면 더 쉬워요.','Even a sheet of paper is easier to lift together.'],
    ['발 없는 말이','천 리 간다','말은 발이 없어도 순식간에 멀리 퍼지니 조심해요.','Words have no feet but travel a thousand miles.'],
    ['우물 안','개구리','넓은 세상을 모르고 자기가 아는 것만 전부라고 여겨요.','A frog in a well thinks its little sky is the whole world.'],
    ['콩 심은 데 콩 나고','팥 심은 데 팥 난다','한 일에 따라 그에 맞는 결과가 나와요.','Plant beans, get beans; plant red beans, get red beans.'],
    ['등잔 밑이','어둡다','가까이 있는 것을 오히려 잘 몰라요.','It is darkest right under the lamp: we miss what is close by.'],
    ['하늘이 무너져도','솟아날 구멍이 있다','아무리 어려워도 헤쳐 나갈 길은 있어요.','Even if the sky falls, there is a hole to climb out of.'],
    ['호랑이도 제 말 하면','온다','누군가의 이야기를 하고 있을 때 마침 그 사람이 나타나요.','Talk of the tiger and it shows up.'],
    ['꿩 먹고','알 먹는다','한 가지 일로 두 가지 이득을 봐요.','Eat the pheasant and its eggs too: two gains from one thing.'],
    ['빈 수레가','요란하다','아는 것이 적은 사람이 더 떠들어요.','Empty carts rattle the loudest.'],
    ['벼는 익을수록','고개를 숙인다','훌륭한 사람일수록 겸손해요.','The riper the rice, the lower it bows: great people are humble.'],
    ['공든 탑이','무너지랴','정성을 다해 한 일은 헛되지 않아요.','A tower built with care won\'t fall: hard work is never wasted.'],
    ['아니 땐 굴뚝에','연기 날까','원인이 없으면 결과도 없어요.','No smoke from a chimney with no fire.'],
    ['개구리','올챙이 적 생각 못 한다','형편이 나아지면 어려웠던 옛날을 잊어요.','The frog forgets it was once a tadpole.'],
    ['열 번 찍어','안 넘어가는 나무 없다','여러 번 꾸준히 애쓰면 결국 이뤄요.','No tree stands after ten chops: keep trying and you will succeed.'],
    ['미운 아이','떡 하나 더 준다','미운 사람일수록 더 잘해 줘서 사이를 좋게 만들어요.','Give the child you dislike an extra rice cake: be extra kind to win them over.'],
    ['바늘 도둑이','소도둑 된다','작은 나쁜 짓도 버릇이 되면 큰 잘못이 돼요.','A needle thief becomes a cow thief: small bad habits grow.'],
    ['믿는 도끼에','발등 찍힌다','믿었던 사람에게 오히려 배신을 당해요.','Your trusted axe chops your own foot: betrayed by someone you trusted.'],
    ['사공이 많으면','배가 산으로 간다','저마다 자기 말만 우기면 일이 엉뚱하게 흘러가요.','Too many boatmen steer the boat up a mountain.'],
    ['서당 개 삼 년이면','풍월을 읊는다','오래 보고 들으면 저절로 할 줄 알게 돼요.','A dog at a village school for three years recites poems.'],
    ['소귀에','경 읽기','아무리 말해 줘도 알아듣지 못해요.','Reading scripture into a cow\'s ear.'],
    ['쇠뿔도','단김에 빼라','할 일은 마음먹었을 때 바로 해요.','Pull the ox horn while it is hot: do it while you are fired up.'],
    ['될성부른 나무는','떡잎부터 알아본다','잘될 사람은 어릴 때부터 남달라요.','A tree that will grow great shows it from its first leaves.'],
    ['지렁이도 밟으면','꿈틀한다','아무리 약한 사람도 너무 괴롭히면 화를 내요.','Even a worm wriggles when stepped on.'],
    ['천 리 길도','한 걸음부터','아무리 큰일도 작은 시작부터 해요.','A thousand-mile road starts with one step.'],
    ['윗물이 맑아야','아랫물이 맑다','윗사람이 바르게 해야 아랫사람도 바르게 해요.','The water downstream is clear only if the water upstream is clear.'],
    ['비 온 뒤에','땅이 굳어진다','어려움을 겪고 나면 더 단단해져요.','The ground hardens after the rain: hard times make you stronger.'],
    ['금강산도','식후경','아무리 멋진 구경도 배가 불러야 즐길 수 있어요.','Even Mount Geumgang is best seen after a meal.'],
    ['그림의','떡','마음에 들어도 가질 수 없거나 쓸 수 없어요.','A rice cake in a picture: nice to look at but you can\'t have it.'],
    ['다 된 죽에','코 빠뜨리기','거의 다 된 일을 마지막에 망쳐요.','Dropping your snot into the finished porridge: spoiling it at the very end.'],
    ['돌다리도','두들겨 보고 건너라','잘 아는 일이라도 한 번 더 살피고 조심해요.','Tap even a stone bridge before you cross it.'],
    ['뛰는 놈 위에','나는 놈 있다','잘하는 사람 위에 더 잘하는 사람이 있어요.','Above the one who runs is one who flies.'],
    ['말 한마디로','천 냥 빚을 갚는다','말만 잘해도 어려운 일을 풀 수 있어요.','One good word can pay off a huge debt.'],
    ['낫 놓고','기역 자도 모른다','아주 쉬운 것도 몰라요.','Not knowing the letter ㄱ even with a ㄱ-shaped sickle in front of you.'],
    ['작은 고추가','맵다','몸집이 작아도 재주와 힘이 대단해요.','Small peppers are the hottest.'],
    ['친구 따라','강남 간다','친구가 하니까 덩달아 따라 해요.','Following a friend all the way to Gangnam.'],
    ['하룻강아지','범 무서운 줄 모른다','세상을 잘 몰라서 겁 없이 덤벼요.','A day-old puppy doesn\'t know to fear the tiger.'],
    ['똥 묻은 개가','겨 묻은 개 나무란다','자기 잘못이 더 크면서 남의 작은 잘못을 탓해요.','A dog with poop on it scolds a dog with chaff on it.'],
    ['마른하늘에','날벼락','갑자기 뜻밖의 큰일을 당해요.','A thunderbolt from a clear sky.'],
    ['가재는','게 편','비슷한 처지끼리 서로 편을 들어요.','The crayfish sides with the crab.'],
    ['개천에서','용 난다','어려운 형편에서 훌륭한 사람이 나와요.','A dragon rises from a small stream.'],
    ['구슬이 서 말이라도','꿰어야 보배','좋은 것도 잘 다듬어 써야 값어치가 있어요.','Even piles of beads become treasure only when strung.'],
    ['무소식이','희소식','소식이 없는 건 별일 없이 잘 있다는 뜻이에요.','No news is good news.'],
    ['남의 떡이','더 커 보인다','남의 것이 괜히 더 좋아 보여요.','The other person\'s rice cake looks bigger.'],
    ['가랑비에','옷 젖는 줄 모른다','작은 것도 자꾸 쌓이면 크게 돼요.','You don\'t notice drizzle soaking your clothes: little things add up.'],
    ['고생 끝에','낙이 온다','힘든 일을 견디면 즐거운 날이 와요.','After hardship comes joy.'],
    ['아는 길도','물어 가라','잘 아는 일이라도 확인하고 조심해요.','Ask the way even on a road you know.'],
    ['도토리','키 재기','비슷비슷한 것끼리 서로 잘났다고 다퉈요.','Acorns comparing heights: arguing over tiny differences.'],
    ['시작이','반이다','시작하기만 하면 벌써 절반은 한 셈이에요.','Starting is half the job.'],
    ['업은 아이','삼 년 찾는다','가까이 있는 것을 모르고 엉뚱한 데서 찾아요.','Searching three years for the baby on your back.'],
    ['뚝배기보다','장맛','겉모양보다 속이 훨씬 좋아요.','The soup is better than the pot looks.'],
    ['꼬리가 길면','밟힌다','나쁜 짓을 자꾸 하면 결국 들켜요.','A long tail gets stepped on: keep doing wrong and you\'ll be caught.'],
    ['오르지 못할 나무는','쳐다보지도 마라','안 될 일은 처음부터 욕심내지 마요.','Don\'t even look up at a tree you can\'t climb.']
  ];
  const PV_COL=['#ff7a1a','#2f9e5b','#3f7cf2','#c2255c','#7048e8'];
  const pv={on:false,round:0,pts:0,miss:0,rounds:[],cur:[],lines:[],sel:null,bad:null,badT:0,drag:null,last:-1,clear:false,res:null};
  const pvShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const pvClash=(a,b)=>a[0].includes(b[1])||a[1].includes(b[1])||b[0].includes(a[1])||b[1].includes(a[1]);
  const pvDeal=()=>{const pool=pvShuffle([...PV]),out=[];
    for(let r=0;r<5;r++){const g=[];for(let i=0;i<pool.length&&g.length<5;){const x=pool[i];if(g.every(y=>!pvClash(x,y))){g.push(x);pool.splice(i,1);}else i++;}out.push(g);}
    return out;};
  const pvBoard=$('#pvBoard');
  const pvEl=(sd,i)=>$(`#pv${sd} [data-i="${i}"]`);
  const pvDot=el=>{const b=pvBoard.getBoundingClientRect(),r=el.getBoundingClientRect();
    return {x:el.dataset.s==='L'?r.right-b.left+3:r.left-b.left-3,y:r.top-b.top+r.height/2};};
  const pvCurve=(a,b)=>{const dx=(b.x-a.x)/2;return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}C${(a.x+dx).toFixed(1)} ${a.y.toFixed(1)} ${(b.x-dx).toFixed(1)} ${b.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;};
  const pvPath=(a,b,c,ex='')=>`<path d="${pvCurve(a,b)}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"${ex}/>`;
  const pvDraw=()=>{let h='';if(pv.cur.length&&!$('#v-proverb').hidden){
      for(const [i,c] of pv.lines)h+=pvPath(pvDot(pvEl('L',i)),pvDot(pvEl('R',i)),c);
      if(pv.bad)h+=pvPath(pvDot(pv.bad[0]),pvDot(pv.bad[1]),'#e03131',' stroke-dasharray="2 11"');
      const d=pv.drag;if(d&&d.moved)h+=pvPath(pvDot(d.el),{x:d.x,y:d.y},'#6b665c',' stroke-dasharray="1 10" opacity=".8"');}
    $('#pvSvg').innerHTML=h;};
  const pvSel=el=>{pv.sel=el;pvBoard.querySelectorAll('.pvItem').forEach(x=>x.classList.toggle('sel',x===el));};
  const pvStars=()=>pv.miss===0?3:pv.miss<=2?2:1;
  const pvPaint=()=>{$('#pvNo').textContent=pv.round?LT(`판 ${pv.round} / 5 · 틀림 ${pv.miss}`,`Round ${pv.round} / 5 · Misses ${pv.miss}`):LT('판 0 / 5','Round 0 / 5');
    $('#pvScore').textContent=`⭐ ${pv.pts}`;
    $('#pvBest').textContent=S.proverb.best?LT(`최고 기록: ⭐ ${S.proverb.best} / 15`,`Best: ⭐ ${S.proverb.best} / 15`):'';
    const g=$('#pvGo');g.disabled=pv.on&&!pv.clear;
    g.textContent=!pv.on?(pv.res?LT('다시 시작','Play again'):LT('시작','Start')):pv.clear?LT('다음 판 →','Next round →'):LT('잇는 중…','Matching…');};
  const pvMeanSay=()=>{const m=$('#pvMean');
    if(pv.last>=0&&pv.cur[pv.last]){const p=pv.cur[pv.last];m.innerHTML='';const sp=document.createElement('span'),b=document.createElement('b');
      b.textContent=`${p[0]} ${p[1]}`;sp.append(b,document.createElement('br'),LT(p[2],p[3]));m.append(sp);}
    else m.textContent=pv.res?(pv.pts===15?LT('🎉 15점 만점! 속담 박사예요!','🎉 A perfect 15! You\'re a proverb expert!'):LT(`⭐ ${pv.pts}점 / 15점`,`⭐ ${pv.pts} / 15`))
      :pv.on?LT('왼쪽 앞부분과 오른쪽 뒷부분을 줄로 이어 속담을 완성해요.','Join each beginning on the left to its ending on the right.'):LT('시작을 누르세요','Press Start');};
  const pvRound=()=>{pv.round++;Object.assign(pv,{miss:0,lines:[],sel:null,bad:null,drag:null,last:-1,clear:false});clearTimeout(pv.badT);
    pv.cur=pv.rounds[pv.round-1];const lo=pvShuffle([0,1,2,3,4]),ro=pvShuffle([0,1,2,3,4]);
    $('#pvL').innerHTML=lo.map(i=>`<button type="button" class="pvItem" data-s="L" data-i="${i}">${pv.cur[i][0]}</button>`).join('');
    $('#pvR').innerHTML=ro.map(i=>`<button type="button" class="pvItem" data-s="R" data-i="${i}">${pv.cur[i][1]}</button>`).join('');
    $('#pvMsg').textContent=LT(`${pv.round}판 시작! 속담 5개를 이어요.`,`Round ${pv.round}! Join 5 proverbs.`);
    pvMeanSay();pvPaint();pvDraw();};
  const pvEnd=()=>{pv.on=false;const nb=pv.pts>(S.proverb.best||0);if(nb){S.proverb.best=pv.pts;save();}
    pv.res={nb};setTimeout(()=>sfx('perfect'),300);if(pv.pts===15)toast(LT('🎉 속담 박사! 15점 만점이에요','🎉 Proverb expert! A perfect 15'));
    $('#pvMsg').textContent+=' '+LT(`모두 끝! 총 ⭐ ${pv.pts}점이에요.`+(nb?' 새 최고 기록!':''),`All done! ⭐ ${pv.pts} in total.`+(nb?' New best record!':''));pvPaint();};
  const pvTry=(a,b)=>{const L=a.dataset.s==='L'?a:b,R=L===a?b:a;pvSel(null);
    if(L.dataset.i===R.dataset.i){const i=+L.dataset.i,c=PV_COL[pv.lines.length%5];pv.lines.push([i,c]);
      for(const el of [L,R]){el.classList.add('done');el.style.setProperty('--c',c);}
      pv.last=i;pvMeanSay();pvDraw();
      if(pv.lines.length===5){const st=pvStars();pv.pts+=st;pv.clear=true;
        $('#pvMsg').textContent=LT(`🎉 ${pv.round}판 완성! ⭐ +${st}`+(pv.miss?'':' 한 번도 안 틀렸어요!'),`🎉 Round ${pv.round} done! ⭐ +${st}`+(pv.miss?'':' No mistakes!'));
        if(pv.round>=5)pvEnd();else{sfx('perfect');pvPaint();}}
      else{sfx('good');$('#pvMsg').textContent=LT(`딩동! ${5-pv.lines.length}개 남았어요.`,`Ding dong! ${5-pv.lines.length} to go.`);pvPaint();}
      return;}
    pv.miss++;sfx('bad');pv.bad=[L,R];
    for(const el of [L,R]){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');}
    $('#pvMsg').textContent=LT(`"${L.textContent} ${R.textContent}"?! 😹 다시 이어 봐요.`,`"${L.textContent} ${R.textContent}"?! 😹 Not quite. Try again!`);
    clearTimeout(pv.badT);pv.badT=setTimeout(()=>{pv.bad=null;for(const el of [L,R])el.classList.remove('bad');pvDraw();},1100);pvDraw();pvPaint();};
  /* 탭-탭: 한쪽을 고르고 반대쪽을 누르면 잇기. 끌기: 누른 채 반대쪽 칸까지 끌어 놓으면 잇기 */
  pvBoard.addEventListener('pointerdown',e=>{const it=e.target.closest('.pvItem');if(!it||!pv.on||pv.clear||it.classList.contains('done'))return;
    e.preventDefault();try{pvBoard.setPointerCapture(e.pointerId);}catch(_){}
    const prev=pv.sel;pv.drag={el:it,prev,id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0,moved:false};
    if(!prev||prev.dataset.s===it.dataset.s)pvSel(it);});
  pvBoard.addEventListener('pointermove',e=>{const d=pv.drag;if(!d||e.pointerId!==d.id)return;
    if(!d.moved&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>8){d.moved=true;pvSel(d.el);}
    if(d.moved){const b=pvBoard.getBoundingClientRect();d.x=e.clientX-b.left;d.y=e.clientY-b.top;pvDraw();}});
  pvBoard.addEventListener('pointerup',e=>{const d=pv.drag;if(!d||e.pointerId!==d.id)return;pv.drag=null;
    if(d.moved){const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pvItem');
      if(t&&t.dataset.s!==d.el.dataset.s&&!t.classList.contains('done'))pvTry(d.el,t);else pvDraw();return;}
    if(d.prev&&d.prev!==d.el&&d.prev.dataset.s!==d.el.dataset.s){pvTry(d.prev,d.el);return;}
    if(d.prev===d.el){pvSel(null);sfx('pop');}else sfx('place');});
  pvBoard.addEventListener('pointercancel',()=>{pv.drag=null;pvDraw();});
  pvBoard.addEventListener('click',e=>e.preventDefault());
  $('#pvGo').onclick=()=>{if(pv.on&&pv.clear){pvRound();return;}if(pv.on)return;
    Object.assign(pv,{on:true,round:0,pts:0,rounds:pvDeal(),res:null});sfx('start');pvRound();
    if(innerWidth<=720)$('.pvBox').scrollIntoView({block:'start',behavior:'smooth'});};
  addEventListener('resize',()=>{if(!$('#v-proverb').hidden)pvDraw();});
  document.fonts?.ready?.then(pvDraw);
  ENTER.proverb=()=>{requestAnimationFrame(pvDraw);};
  LANGCB.push(()=>{pvMeanSay();pvPaint();});pvMeanSay();pvPaint();

