  /* ---------- 급식 규칙 지키기 ---------- */
  const LC={빨강:'#ff8a7a',초록:'#8fd18a',노랑:'#ffe27a',갈색:'#d6a06a',하양:'#ffffff',주황:'#ffb35c'};
  const LF=[['rice','흰쌀밥','하양',1],['rice','잡곡밥','갈색',3],['rice','카레라이스','노랑',2],
    ['soup','미역국','초록',2],['soup','김치찌개','빨강',2],['soup','된장국','갈색',3],['soup','계란국','노랑',1,'egg'],
    ['side','배추김치','빨강',2,'kimchi'],['side','깍두기','빨강',1,'kimchi'],['side','시금치나물','초록',3],['side','브로콜리','초록',3],['side','콩나물무침','노랑',2],['side','불고기','갈색',2,'meat'],['side','돈가스','갈색',1,'meat'],['side','소시지볶음','빨강',1,'meat'],['side','계란말이','노랑',2,'egg'],['side','멸치볶음','갈색',3],['side','감자조림','노랑',1],
    ['des','우유','하양',2],['des','요구르트','하양',1],['des','사과','빨강',2],['des','귤','주황',2]].map(([cat,n,col,star,tag],id)=>({id,cat,n,col,star,tag}));
  /*LUNCH-RULES*/
  const cntF=(a,p)=>a.filter(p).length,colN=(t,c)=>cntF(t.all,f=>f.col===c);
  const RL={
    kimchi:['김치 반찬(배추김치나 깍두기)을 꼭 담아요.',t=>t.sides.some(f=>f.tag==='kimchi')],
    noKimchi:['오늘은 김치 반찬을 담지 않아요.',t=>!t.sides.some(f=>f.tag==='kimchi')],
    green:['초록색 반찬이 하나 이상 있어야 해요.',t=>t.sides.some(f=>f.col==='초록')],
    green2:['초록색 음식이 식판 전체에 2개 이상이어야 해요.',t=>colN(t,'초록')>=2],
    meat1:['고기 반찬은 딱 하나만 담아요.',t=>cntF(t.sides,f=>f.tag==='meat')===1],
    noMeat:['채식의 날! 고기 반찬은 담지 않아요.',t=>!t.sides.some(f=>f.tag==='meat')],
    nodup:['같은 반찬을 두 번 담으면 안 돼요.',t=>new Set(t.sides.map(f=>f.id)).size===t.sides.length],
    rsCol:['밥과 국은 색깔이 달라야 해요.',t=>!!(t.rice&&t.soup)&&t.rice.col!==t.soup.col],
    red2:['빨간 음식은 식판 전체에 2개까지만 돼요.',t=>colN(t,'빨강')<=2],
    red1:['빨간 음식이 하나 이상 있어야 해요.',t=>colN(t,'빨강')>=1],
    desWhite:['후식은 하얀색만 먹을 수 있어요.',t=>!!t.des&&t.des.col==='하양'],
    desFruit:['후식은 과일(사과나 귤)로 먹어요.',t=>!!t.des&&(t.des.n==='사과'||t.des.n==='귤')],
    egg1:['계란 음식이 식판에 딱 하나 있어야 해요.',t=>cntF(t.all,f=>f.tag==='egg')===1],
    egg0:['계란 알레르기! 계란 음식은 담지 않아요.',t=>!t.all.some(f=>f.tag==='egg')],
    len10:['반찬 이름 글자 수를 모두 더하면 10 이상이어야 해요.',t=>t.sides.reduce((a,f)=>a+f.n.length,0)>=10],
    soupNotRed:['국은 빨간색이 아니어야 해요.',t=>!!t.soup&&t.soup.col!=='빨강'],
    riceNotWhite:['흰쌀밥 말고 다른 밥을 먹어요.',t=>!!t.rice&&t.rice.n!=='흰쌀밥'],
    curry:['카레의 날! 밥은 카레라이스예요.',t=>!!t.rice&&t.rice.n==='카레라이스'],
    yellow2:['노란 음식을 2개 이상 담아요.',t=>colN(t,'노랑')>=2],
    brown1:['갈색 음식은 식판 전체에 1개까지만 돼요.',t=>colN(t,'갈색')<=1],
    white1:['하얀 음식은 식판 전체에 1개까지만 돼요.',t=>colN(t,'하양')<=1],
    sideCol:['반찬 3개는 색깔이 모두 달라야 해요.',t=>new Set(t.sides.map(f=>f.col)).size===t.sides.length],
    star3x2:['별 3개짜리 음식을 2개 이상 담아요.',t=>cntF(t.all,f=>f.star===3)>=2],
    noStar1:['별 1개짜리 음식은 담지 않아요.',t=>t.all.every(f=>f.star>1)],
    soup3:['국 이름은 세 글자여야 해요.',t=>!!t.soup&&t.soup.n.length===3],
    rsLen:['밥 이름과 국 이름의 글자 수가 같아야 해요.',t=>!!(t.rice&&t.soup)&&t.rice.n.length===t.soup.n.length],
    color3:['같은 색 음식이 3개 이상이면 안 돼요.',t=>['빨강','초록','노랑','갈색','하양','주황'].every(c=>colN(t,c)<3)],
    first:['반찬 이름의 첫 글자가 모두 달라야 해요.',t=>new Set(t.sides.map(f=>f.n[0])).size===t.sides.length],
    short:['반찬 이름은 모두 네 글자 이하여야 해요.',t=>t.sides.every(f=>f.n.length<=4)],
    noRed:['빨간 음식은 하나도 담지 않아요.',t=>colN(t,'빨강')===0],
    noBrown:['갈색 음식은 하나도 담지 않아요.',t=>colN(t,'갈색')===0],
    desMilk:['후식은 우유를 마셔요.',t=>!!t.des&&t.des.n==='우유'],
    orange:['주황색 음식을 꼭 담아요.',t=>colN(t,'주황')>=1],
    meat2:['고기 반찬을 2개 이상 담아요.',t=>cntF(t.sides,f=>f.tag==='meat')>=2],
    white2:['하얀 음식을 2개 이상 담아요.',t=>colN(t,'하양')>=2],
    riceWhite:['밥은 흰쌀밥으로 해요.',t=>!!t.rice&&t.rice.n==='흰쌀밥'],
    kimchi2:['김치 반찬을 2개 담아요.',t=>cntF(t.sides,f=>f.tag==='kimchi')===2],
    long1:['이름이 다섯 글자인 반찬을 하나 이상 담아요.',t=>t.sides.some(f=>f.n.length>=5)],
    rdCol:['밥과 후식은 색깔이 같아야 해요.',t=>!!(t.rice&&t.des)&&t.rice.col===t.des.col],
    sideStar6:['반찬 3개의 별을 더하면 6개 이상이어야 해요.',t=>t.sides.reduce((a,f)=>a+f.star,0)>=6],
    sideStar5:['반찬 3개의 별을 더하면 5개 이하여야 해요.',t=>t.sides.reduce((a,f)=>a+f.star,0)<=5],
    soupGreen:['국은 초록색이어야 해요.',t=>!!t.soup&&t.soup.col==='초록'],
    noGreen:['초록색 반찬은 담지 않아요.',t=>!t.sides.some(f=>f.col==='초록')],
    color4:['식판에 서로 다른 색이 4가지 이상이어야 해요.',t=>new Set(t.all.map(f=>f.col)).size>=4]};
  for(let n=8;n<=17;n++)RL['s'+n]=[`영양 별(★)을 모두 더하면 딱 ${n}개여야 해요.`,t=>t.all.reduce((a,f)=>a+f.star,0)===n];
  const LP=[
    ['기본 식단',['kimchi','green','meat1','nodup','rsCol','red2','desWhite','egg1','len10','s12']],
    ['채식의 날',['noMeat','nodup','green2','desFruit','soupNotRed','yellow2','sideCol','star3x2','noStar1','s14']],
    ['카레의 날',['curry','nodup','kimchi','soupNotRed','sideCol','white1','egg1','first','meat1','s12']],
    ['계란 알레르기',['egg0','nodup','noKimchi','meat1','riceNotWhite','brown1','desFruit','soup3','color3','s11']],
    ['튼튼 식단',['nodup','star3x2','noStar1','green','meat1','rsCol','desWhite','short','red2','s15']],
    ['알록달록 식단',['sideCol','nodup','red1','yellow2','green','rsCol','color3','desFruit','first','s11']],
    ['가벼운 식단',['nodup','white1','brown1','noMeat','egg1','soupNotRed','short','rsLen','kimchi','s10']],
    ['김치 사랑',['kimchi','nodup','red1','meat1','riceNotWhite','soup3','desWhite','yellow2','len10','s13']],
    ['글자 놀이',['nodup','rsLen','first','short','len10','soup3','meat1','green','desFruit','s12']],
    ['영양사 시험',['nodup','noKimchi','egg1','sideCol','star3x2','rsCol','desWhite','red2','brown1','s13']],
    ['고기 파티',['meat2','nodup','green','riceWhite','soupNotRed','desFruit','red2','first','egg0','s12']],
    ['매운 거 싫어',['noRed','nodup','noKimchi','yellow2','meat1','desMilk','sideCol','long1','rsCol','s11']],
    ['귤 먹는 날',['orange','nodup','kimchi','noMeat','soupGreen','sideCol','color4','riceNotWhite','first','s13']],
    ['하얀 식단',['white2','riceWhite','nodup','noBrown','egg1','kimchi','green','soupNotRed','short','s11']],
    ['김치 두 개',['kimchi2','nodup','noMeat','rsCol','desWhite','egg0','red2','soup3','s10','riceNotWhite']],
    ['가벼운 반찬',['sideStar5','nodup','meat1','yellow2','desFruit','rsLen','soupNotRed','noGreen','first','s9']],
    ['힘센 반찬',['sideStar6','nodup','noStar1','sideCol','kimchi','desMilk','meat1','soup3','brown1','s13']],
    ['밥과 후식 짝꿍',['rdCol','nodup','green','meat1','sideCol','soupNotRed','egg1','color3','long1','s12']],
    ['갈색 금지',['noBrown','nodup','meat1','kimchi','green','desFruit','riceNotWhite','soupGreen','color4','s11']],
    ['급식왕 결승',['color4','sideCol','first','meat1','egg1','rsCol','noKimchi','desFruit','short','s14']]];
  /*LUNCH-RULES-END*/
  const LF_EN=['White Rice','Multigrain Rice','Curry Rice','Seaweed Soup','Kimchi Stew','Doenjang Soup','Egg Soup',
    'Cabbage Kimchi','Kkakdugi','Spinach Namul','Broccoli','Bean Sprouts','Bulgogi','Pork Cutlet','Fried Sausage','Egg Roll','Fried Anchovies','Braised Potato',
    'Milk','Yogurt','Apple','Tangerine'];
  const lN=f=>LT(f.n,LF_EN[f.id]),lSub=f=>(LANG==='en'?f.n+' ':'')+'★'.repeat(f.star);/* 영어일 때는 한글 이름을 작게 같이 보여 줌(글자 수 규칙용) */
  const RL_EN={
    kimchi:'You must take a kimchi side dish (Cabbage Kimchi or Kkakdugi).',
    noKimchi:'No kimchi side dishes today.',
    green:'You need at least one green side dish.',
    green2:'You need 2 or more green foods on the whole tray.',
    meat1:'Take exactly one meat side dish.',
    noMeat:'Veggie day! No meat side dishes.',
    nodup:"You can't take the same side dish twice.",
    rsCol:'Rice and soup must be different colors.',
    red2:'Only up to 2 red foods on the whole tray.',
    red1:'You need at least one red food.',
    desWhite:'Dessert must be white.',
    desFruit:'Dessert must be fruit (Apple or Tangerine).',
    egg1:'Exactly one egg food on the tray.',
    egg0:'Egg allergy! No egg foods.',
    len10:'Count the Korean letters (like 김) in the 3 side dish names: 10 or more in total.',
    soupNotRed:'The soup must not be red.',
    riceNotWhite:'Any rice except White Rice.',
    curry:'Curry day! The rice must be Curry Rice.',
    yellow2:'Take 2 or more yellow foods.',
    brown1:'Only up to 1 brown food on the whole tray.',
    white1:'Only up to 1 white food on the whole tray.',
    sideCol:'The 3 side dishes must all be different colors.',
    star3x2:'Take 2 or more 3-star foods.',
    noStar1:'No 1-star foods.',
    soup3:"The soup's Korean name must have exactly 3 letters.",
    rsLen:'The Korean names of the rice and the soup must have the same number of letters.',
    color3:"You can't have 3 or more foods of the same color.",
    first:'The Korean names of the side dishes must all start with different letters.',
    short:"Every side dish's Korean name must have 4 letters or fewer.",
    noRed:'No red foods at all.',
    noBrown:'No brown foods at all.',
    desMilk:'Drink Milk for dessert.',
    orange:'You must take an orange food.',
    meat2:'Take 2 or more meat side dishes.',
    white2:'Take 2 or more white foods.',
    riceWhite:'The rice must be White Rice.',
    kimchi2:'Take 2 kimchi side dishes.',
    long1:'Take at least one side dish whose Korean name has 5 letters.',
    rdCol:'Rice and dessert must be the same color.',
    sideStar6:'The stars of the 3 side dishes must add up to 6 or more.',
    sideStar5:'The stars of the 3 side dishes must add up to 5 or fewer.',
    soupGreen:'The soup must be green.',
    noGreen:'No green side dishes.',
    color4:'Your tray needs 4 or more different colors.'};
  for(const k in RL)RL[k][2]=RL_EN[k]||(/^s\d+$/.test(k)?`Add up all the nutrition stars (★): exactly ${k.slice(1)}.`:RL[k][0]);
  const LP_EN=['Basic Menu','Veggie Day','Curry Day','Egg Allergy','Strong & Healthy','Rainbow Menu','Light Menu','Kimchi Lover','Letter Game','Nutritionist Test',
    'Meat Party','No Spicy, Please','Tangerine Day','White Menu','Double Kimchi','Light Sides','Power Sides','Rice & Dessert Buddies','No Brown','Lunch King Final'];
  const lPN=()=>LT(LP[LRp][0],LP_EN[LRp]);
  S.lunchBestP=S.lunchBestP||(S.lunchBest?{0:S.lunchBest}:{});
  let LRp=S.lunchP|0;if(!LP[LRp])LRp=0;
  let LR=LP[LRp][1].map(k=>RL[k]);
  const LCAT={rice:'밥',soup:'국',side:'반찬',des:'후식'},LCAT_EN={rice:'Rice',soup:'Soup',side:'Side dish',des:'Dessert'},lCat=c=>LT(LCAT[c],LCAT_EN[c]);
  const L={rice:null,soup:null,sides:[null,null,null],des:null,lv:1,t0:0,t1:0,newRule:false};
  const lTray=()=>{const sides=L.sides.filter(Boolean),all=[L.rice,L.soup,...sides,L.des].filter(Boolean);return {rice:L.rice,soup:L.soup,des:L.des,sides,all};};
  const lFull=()=>L.rice&&L.soup&&L.des&&L.sides.every(Boolean);
  const stars=n=>'★'.repeat(n);
  const slotHTML=(f,key,lab,cls)=>`<button class="slot ${cls}${f?' full':''}" data-slot="${key}" style="${f?'background:'+LC[f.col]:''}" aria-label="${LT(`${lab} 칸${f?': '+f.n+', 눌러서 빼기':', 비어 있음'}`,`${lab} spot${f?': '+lN(f)+', tap to remove':', empty'}`)}">${f?`${lN(f)}<small>${lSub(f)}</small>`:`<span class="lab">${lab}</span>`}</button>`;
  const lFoodsPaint=()=>{$('#lFoods').innerHTML=['rice','soup','side','des'].map(c=>`<h4>${lCat(c)}</h4><div class="lChips">${LF.filter(f=>f.cat===c).map(f=>`<button class="fchip" data-food="${f.id}" style="background:${LC[f.col]}">${lN(f)}<small>${lSub(f)}</small></button>`).join('')}</div>`).join('');};
  lFoodsPaint();
  const lTime=()=>{const s=L.t0?((L.t1||performance.now())-L.t0)/1000:0;$('#lTime').textContent=s.toFixed(1)+LT('초','s');};
  setInterval(()=>{if(!$('#v-lunch').hidden&&L.t0&&!L.t1)lTime();},100);
  const lPaint=()=>{
    $('#lTray').innerHTML=L.sides.map((f,i)=>slotHTML(f,'s'+i,lCat('side'),'')).join('')+slotHTML(L.rice,'rice',lCat('rice'),'low')+slotHTML(L.soup,'soup',lCat('soup'),'low')+slotHTML(L.des,'des',lCat('des'),'low');
    const t=lTray(),full=lFull();let okAll=full,okN=full?1:0;
    $('#lRules').innerHTML=`<li class="${full?'ok':'no'}"><span class="mk">${full?'✔':'✘'}</span><span>${LT('식판의 모든 칸을 채워요.','Fill every spot on the tray.')}</span></li>`+LR.slice(0,L.lv).map(([txt,ck,en],i)=>{const ok=ck(t);if(!ok)okAll=false;else okN++;
      return `<li class="${ok?'ok':'no'}${L.newRule&&i===L.lv-1?' new':''}"><span class="mk">${ok?'✔':'✘'}</span><span>${LT(txt,en)}</span></li>`;}).join('');
    L.newRule=false;
    $('#lLv').textContent=`${L.lv} / ${LR.length}`;
    const last=L.lv===LR.length;
    /* 모바일 식판 아래 요약 줄 */
    $('#lMiniTxt').textContent=L.t1?LT('🎉 급식 완성!','🎉 Lunch complete!'):!L.t0?LT('▲ 위의 시작 버튼을 누르세요','▲ Press the Start button above'):okAll?LT('✔ 규칙을 다 지켰어요!','✔ All rules kept!'):LT(`규칙 ${okN} / ${L.lv+1}개 지킴`,`Rules kept: ${okN} / ${L.lv+1}`);
    if(L.t1)return;
    if(!L.t0){$('#lMsg').textContent=LT('시작 버튼을 누르면 스톱워치가 돌아가요.','Press Start and the stopwatch begins.');return;}
    /* 지금까지의 규칙을 다 지킨 순간: 성공 토스트 → 다음 규칙 자동 추가 (마지막이면 급식 완성) */
    if(okAll){toast(LT('✔ 규칙 성공! '+LR[L.lv-1][0],'✔ Rule cleared! '+LR[L.lv-1][2]));if(last){lFinish();return;}L.lv++;L.newRule=true;sfx('good');lPaint();return;}
    $('#lMsg').textContent=full?LT('✘ 표시된 규칙을 확인하세요.','✘ Check the rules marked ✘.'):LT('먼저 식판을 모두 채우세요.','First, fill up the whole tray.');};
  $('#lFoods').addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(!b||L.t1)return;const f=LF[+b.dataset.food];
    if(!L.t0){$('#lMsg').textContent=LT('먼저 시작 버튼을 누르세요.','Press the Start button first.');sfx('bad');return;}
    if(f.cat==='side'){const i=L.sides.indexOf(null);if(i<0){$('#lMsg').textContent=LT('반찬 칸이 꽉 찼어요. 식판의 반찬을 눌러 빼세요.','The side dish spots are full. Tap a side dish on the tray to take it off.');sfx('bad');return;}L.sides[i]=f;}
    else L[f.cat]=f;
    sfx('place');lPaint();});
  $('#lTray').addEventListener('click',e=>{const b=e.target.closest('[data-slot]');if(!b||L.t1)return;const k=b.dataset.slot;
    if(k[0]==='s'&&k!=='soup')L.sides[+k[1]]=null;else L[k]=null;sfx('flip');lPaint();});
  function lFinish(){if(L.t1)return;
    L.t1=performance.now();lTime();const sec=Math.round((L.t1-L.t0)/100)/10;$('#lReset').textContent=LT('다시 시작','Restart');
    const bp=S.lunchBestP;if(bp[LRp]==null||sec<bp[LRp])bp[LRp]=sec;save();
    L.sec=sec;lDone();$('#lMiniTxt').textContent=LT('🎉 급식 완성!','🎉 Lunch complete!');toast(LT(`🎉 급식 완성! ${sec}초`,`🎉 Lunch complete! ${sec}s`));sfx('perfect');lBestShow();}
  const lBestShow=()=>{const b=S.lunchBestP[LRp],done=Object.keys(S.lunchBestP).length;
    $('#lPat').textContent=LT(`${LRp+1}번 식단표: ${LP[LRp][0]}`,`Menu ${LRp+1}: ${lPN()}`);
    $('#lBest').textContent=(b!=null?LT(`이 식단표 최고 기록 ${b}초 · `,`Best for this menu: ${b}s · `):'')+LT(`완성한 식단표 ${done} / ${LP.length}`,`Menus completed: ${done} / ${LP.length}`);};
  const lRestart=go=>{Object.assign(L,{rice:null,soup:null,sides:[null,null,null],des:null,lv:1,t0:go?performance.now():0,t1:0});
    $('#lReset').textContent=go?LT('다시 시작','Restart'):LT('시작','Start');lTime();lBestShow();lPaint();if(go)sfx('good');};
  $('#lReset').onclick=()=>lRestart(true);
  $('#lMiniTxt').onclick=()=>$('#lRules').scrollIntoView({block:'center'});/* 요약 줄을 누르면 규칙 목록으로 */
  $('#lPatNext').onclick=()=>{LRp=(LRp+1)%LP.length;S.lunchP=LRp;save();LR=LP[LRp][1].map(k=>RL[k]);lRestart(false);};
  const lDone=()=>{const sec=L.sec;$('#lMsg').textContent=LT(`급식 완성! "${LP[LRp][0]}" 열 가지 규칙을 ${sec}초 만에 지켰어요. 영양사 선생님이 박수를 쳐요.`,`Lunch complete! You kept all ten "${LP_EN[LRp]}" rules in ${sec}s. The lunch lady is clapping for you!`);};
  const lLang=()=>{lFoodsPaint();$('#lReset').textContent=L.t0?LT('다시 시작','Restart'):LT('시작','Start');$('#lTime').setAttribute('aria-label',LT('걸린 시간','Time taken'));lTime();lBestShow();lPaint();
    if(L.t1)lDone();};
  lBestShow();lPaint();LANGCB.push(lLang);lLang();

