  /* ===== 솔캣 엘리베이터 =====
     30층에서 1층 놀이터까지 한 층씩 내려간다. 층마다 문이 열리면 손님이 서 있다.
     res 주민: 기다리면 스스로 탄다(태우면 +1). rac 변장 너구리: 타기 전에 닫아야 한다(타면 ❤️-1).
     run 꿀벌에 쫓기는 주민: 0.8초 뒤 타고, 꿀벌이 문에 닿기 전에 닫아야 한다(닿으면 ❤️-1). none 빈 층.
     탑승·꿀벌 도착은 setTimeout으로 판정(rAF가 느려져도 정확), rAF는 꿀벌 그림 위치만 옮긴다.
     손님은 복도 끝에서 ap 동안 일정한 속도로 뒤뚱뒤뚱 걸어와, 문 앞에 닿는 순간 탄다(⏱ 표시가 0이 되는 순간). 말풍선은 걸어오는 도중에.
     너구리 티: 줄무늬 꼬리 / 가짜 수염 / 너구리 귀 / 눈가 무늬 / 그림자 꼬리. 아래층일수록 작고 흐리고 시간도 짧다.
     29개 층 = 주민 6 + 급한 주민 4 + 둘(주민+주민) 3 + 둘(주민+너구리) 2 + 너구리 11 + 빈 층 3. 최대 18명. ❤️ 3개. */
  S.elev=S.elev||{best:0};
  const LV_ANI=['🐶','🐰','🐧','🐻','🐼','🐨','🐷','🐸','🐯','🦊','🐹','🐮','🐵','🐔'];
  const LV_ACC=[['🎀','top'],['🎩','top'],['🌼','top'],['🧢','top'],['👓','eye'],['🎈','side'],['👜','side']];
  const LV_TAIL='<path d="M4 42Q30 48 46 28T64 8" fill="none" stroke="#8d8a85" stroke-width="15" stroke-linecap="round"/><path d="M4 42Q30 48 46 28T64 8" fill="none" stroke="#3b3835" stroke-width="15" stroke-dasharray="7 8" stroke-dashoffset="-4"/>';
  const LV_SVG={
    tail:['0 0 70 52','lvTail',LV_TAIL],
    stache:['0 0 56 20','lvStache','<path d="M28 7C21 0 9 1 3 12c7-4 15-2 25 1 10-3 18-5 25-1C47 1 35 0 28 7z" fill="#2b2826"/>'],
    ears:['0 0 110 40','lvEars','<path d="M8 40 22 2l20 34z" fill="#8d8a85" stroke="#3b3835" stroke-width="3" stroke-linejoin="round"/><path d="m18 34 5-18 9 16z" fill="#3b3835"/><path d="M102 40 88 2 68 36z" fill="#8d8a85" stroke="#3b3835" stroke-width="3" stroke-linejoin="round"/><path d="m92 34-5-18-9 16z" fill="#3b3835"/>'],
    mask:['0 0 92 30','lvMask','<path fill-rule="evenodd" fill="#2b2826" fill-opacity=".8" d="M3 15Q3 3 22 3h48q19 0 19 12T70 27H22Q3 27 3 15zM17 15a7 7 0 1 0 14 0a7 7 0 1 0-14 0zM61 15a7 7 0 1 0 14 0a7 7 0 1 0-14 0z"/>']
  };
  /* 문 앞에 서면 하는 말. 너구리도 같은 말을 하지만, 가끔(30%) 수상한 말이 새어 나온다. */
  const LV_HI=[['안녕하세요!','Hello!'],['1층 가요~','Going down, please!'],['놀이터 가요!','To the playground!'],['좋은 아침이에요!','Good morning!'],['같이 타도 돼요?','Room for one more?'],['오늘 날씨 좋네요!','Lovely day, isn\'t it?'],['오래 기다렸어요!','I\'ve been waiting!'],['솔캣 기사님 안녕!','Hi, Driver Solcat!'],['저 진짜 주민이에요!','I really live here!'],['엘리베이터 최고!','Elevators are the best!'],['간식 사러 가요~','Off to buy snacks!']];
  const LV_SUS=[['히히… 아니, 안녕하세요!','Hee hee… I mean, hello!'],['저 하나도 안 수상해요~','Nothing suspicious here~'],['크흠, 평범한 주민입니다.','Ahem. Just a normal neighbor.'],['장난 안 칠게요… 아마도?','No pranks… probably?'],['비눗방울 없어요! 진짜로!','No bubbles! Really!']];
  const LV_START=['출발을 누르면 엘리베이터가 30층에서 출발해요.','Press Start and the elevator leaves from floor 30.'];
  const lv={party:0,on:false,stop:0,floor:30,hearts:3,saved:0,blocked:0,ph:'idle',t0:0,g:null,raf:0,tm:[],plan:[],ride:[],res:null,last:null,msg:LV_START};
  const lvRand=a=>a[Math.floor(Math.random()*a.length)];
  const lvSay=(ko,en)=>{lv.msg=[ko,en];$('#lvMsg').textContent=LT(ko,en);};
  const lvLater=(f,ms)=>lv.tm.push(setTimeout(f,ms));
  const lvClr=()=>{lv.tm.forEach(clearTimeout);lv.tm=[];cancelAnimationFrame(lv.raf);$('#lvTime').hidden=true;};
  const lvDoors=o=>$('#lvScene').classList.toggle('open',o);
  const lvRide=()=>{$('#lvRideL').textContent=lv.ride.join('');};
  const lvPaint=()=>{const h=Math.max(0,lv.hearts);
    $('#lvFl').textContent=LT(`${lv.floor}층`,`Floor ${lv.floor}`);$('#lvSv').textContent=LT(`🐾 ${lv.saved}명`,`🐾 ${lv.saved}`);
    $('#lvHt').textContent='❤️'.repeat(h)+'🤍'.repeat(3-h);
    $('#lvBest').textContent=S.elev.best?LT(`최고 기록: 손님 ${S.elev.best}명 / 18명`,`Best: ${S.elev.best} / 18 riders`):'';
    $('#lvClose').disabled=!(lv.on&&lv.ph==='open');
    $('#lvGo').textContent=lv.on?LT('운행 중…','Running…'):lv.res?LT('다시 타기','Ride again'):LT('출발','Start');$('#lvGo').disabled=lv.on;};
  const lvMk=(kind,p,ap)=>{let emo;do emo=lvRand(LV_ANI);while(emo===lv.last);lv.last=emo;
    const g={kind,emo,done:false,ap,bee:3400-1000*p,k:(1-.35*p).toFixed(2),o:(1-.4*p).toFixed(2)};
    if(Math.random()<(kind==='rac'?.15+.4*p:.25+.45*p))g.acc=lvRand(LV_ACC);
    g.line=kind==='rac'&&Math.random()<.3?lvRand(LV_SUS):lvRand(LV_HI);
    if(kind==='rac')g.tell=lvRand(p<.25?['tail','stache']:p<.55?['tail','stache','ears','mask']:['tail','stache','ears','mask','shadow']);
    if(g.acc&&(g.tell==='mask'&&g.acc[1]==='eye'||g.tell==='ears'&&g.acc[1]==='top'))g.acc=null;
    return g;};
  /* 층 하나의 손님. 둘이 오는 층(prr 주민+주민, prx 주민+너구리)은 앞 손님(왼쪽 줄)이 g, 뒤 손님(오른쪽 줄)이 g.pair.
     뒤 손님은 앞 손님보다 늦게 도착한다. ⏱ 표시는 뒤 손님 기준. */
  const lvGuest=i=>{const kind=lv.plan[i],p=i/28,T=3300-1300*p;if(kind==='none')return {kind,done:true,gs:[]};
    if(kind==='prr'||kind==='prx'){const f=lvMk('res',p,T*.7),bk=lvMk(kind==='prx'?'rac':'res',p,T*.7+1300-400*p);f.lane=1;bk.lane=2;f.pair=bk;f.gs=[f,bk];return f;}
    const g=lvMk(kind,p,kind==='run'?600:T);g.gs=[g];return g;};
  const lvBubble=gg=>{if(lv.ph==='open'&&!gg.done&&gg.node&&!gg.node.querySelector('.lvSay'))gg.node.insertAdjacentHTML('beforeend',`<span class="lvSay">${LT(gg.line[0],gg.line[1])}</span>`);};
  const lvGHtml=g=>{let h='<div class="lvShadow">'+(g.tell==='shadow'?`<svg class="lvShT" viewBox="0 0 70 52" preserveAspectRatio="none" style="opacity:${(.45*g.o).toFixed(2)}">${LV_TAIL}</svg>`:'')+'</div>';
    const T=LV_SVG[g.tell];
    if(T)h+=`<svg class="lvT ${T[1]}" viewBox="${T[0]}" style="opacity:${g.o};transform:${g.tell==='stache'?'rotate(-8deg) ':''}scale(${g.k})" aria-hidden="true">${T[2]}</svg>`;
    h+=`<span class="lvEmo">${g.emo}</span>`;
    if(g.acc)h+=`<span class="lvAcc ${g.acc[1]}">${g.acc[0]}</span>`;
    if(g.kind==='run')h+=`<span class="lvSweat">💦</span><span class="lvSay">${LT('도와줘요!','Help!')}</span>`;
    return h;};
  const lvBeePos=b=>{const e=$('#lvBees');e.style.top=(36+28*b)+'%';e.style.transform=`translate(-50%,-50%) scale(${(.25+1.6*b).toFixed(3)})`;};
  const lvSign=f=>{$('#lvSign').textContent=f+'F';$('#lvLobby').style.display=f===1?'':'none';};
  const lvOpen=()=>{const g=lv.g=lvGuest(lv.stop),box=$('#lvG'),bees=$('#lvBees');box.innerHTML='';bees.hidden=true;bees.className='lvBees';
    const ok=()=>lv.on&&lv.ph==='open'&&lv.g===g;
    g.gs.forEach(gg=>{const d=gg.node=document.createElement('div');d.className='lvGuest far walk'+(gg.lane?' lane'+gg.lane:'');d.innerHTML=lvGHtml(gg);box.append(d);
      const ez=gg.kind==='run'?'ease-out':'linear';d.style.transition=`translate ${gg.ap}ms ${ez},scale ${gg.ap}ms ${ez},transform .35s,opacity .35s`;
      lvLater(()=>d.classList.remove('far'),450);lvLater(()=>d.classList.remove('walk'),450+gg.ap);
      lvLater(()=>{if(ok()&&!gg.done)lvBoard(gg);},450+(gg.kind==='run'?800:gg.ap));});
    if(g.kind!=='none'&&g.kind!=='run')lvLater(()=>{if(ok())lvBubble(g);},450+g.ap*.3);
    if(g.kind==='run'){bees.hidden=false;lvBeePos(0);lvLater(()=>{if(ok()&&!g.hit){lvBeePos(1);lvBeeHit();}},450+g.bee);}
    lvSign(lv.floor);lvDoors(true);sfx('flip');lv.ph='open';lv.t0=performance.now()+450;
    if(g.kind==='none')lvSay('아무도 없어요. 닫힘을 눌러 출발해요.','Nobody here. Press Close to go on.');
    else if(g.kind==='run')lvSay('꿀벌이 쫓아와요! 손님이 타면 얼른 닫아요!','Bees are coming! Close the doors once the rider is in!');
    else if(g.pair)lvSay('손님 둘이 와요! 뒤따라오는 손님도 잘 살펴봐요.','Two guests are coming! Check the one behind, too.');
    else lvSay('손님을 잘 살펴봐요. 변장한 너구리는 아닐까요?','Look closely. Could it be a raccoon in disguise?');
    if(g.kind!=='none')lv.raf=requestAnimationFrame(lvTick);
    lvPaint();};
  /* 남은 시간 표시: 보통 손님은 '⏱ 타기까지'(둘이면 뒤 손님 기준), 급한 손님은 '🐝 꿀벌 도착까지'. 꿀벌 그림 위치도 여기서 옮긴다. */
  const lvTimeOff=()=>{$('#lvTime').hidden=true;};
  const lvTick=now=>{const g=lv.g,el=now-lv.t0,t=$('#lvTime'),tg=g&&(g.pair||g);
    if(!lv.on||lv.ph!=='open'||!g||g.kind==='none'||(g.kind==='run'?g.hit:tg.done)){lvTimeOff();return;}
    let left;if(g.kind==='run'){lvBeePos(Math.max(0,Math.min(1,el/g.bee)));left=g.bee-Math.max(0,el);}else left=tg.ap-Math.max(0,el);
    const sec=(Math.max(0,left)/1000).toFixed(1),bee=g.kind==='run';t.hidden=false;t.classList.toggle('bee',bee);
    t.textContent=bee?LT(`🐝 ${sec}초`,`🐝 ${sec}s`):LT(`⏱ ${sec}초`,`⏱ ${sec}s`);lv.raf=requestAnimationFrame(lvTick);};
  const lvHurt=()=>{lv.hearts--;const sc=$('#lvScene');sc.classList.remove('bad');void sc.offsetWidth;sc.classList.add('bad');sfx('bad');
    if(lv.hearts<=0){lv.ph='over';lvLater(()=>lvEnd(false),1700);}lvPaint();};
  const lvBoard=(gg=lv.g)=>{const n=gg.node;gg.done=true;if(n){n.classList.add('in');lvLater(()=>n.remove(),400);}
    if(gg.kind==='rac'){const fx=$('#lvFx');
      fx.innerHTML=`<span class="lvPop">🦝<b>${LT('히히, 장난 성공!','Hee hee, gotcha!')}</b></span>`+Array.from({length:12},(_,i)=>`<i style="left:${(Math.random()*88).toFixed(1)}%;animation-delay:${(i*.07).toFixed(2)}s;font-size:${22+Math.random()*22|0}px">🫧</i>`).join('');
      lvLater(()=>{fx.innerHTML='';},1900);
      lvSay(gg.lane?'앗, 뒤따라온 손님은 변장한 너구리였어요! 비눗방울 장난을 치고 쏙 도망갔어요. 🫧':'앗, 변장한 너구리였어요! 비눗방울 장난을 치고 쏙 도망갔어요. 🫧',
        gg.lane?'Oops, the one behind was a raccoon in disguise! It blew bubbles everywhere and ran off. 🫧':'Oops, a raccoon in disguise! It blew bubbles everywhere and ran off. 🫧');lvHurt();return;}
    lv.saved++;lv.ride.push(gg.emo);lvRide();sfx('pop');
    if(gg.kind==='run')lvSay(`${gg.emo} 손님이 탔어요! 이제 얼른 닫아요!`,`${gg.emo} is in! Close the doors now!`);
    else if(gg.lane===1){lvSay(`${gg.emo} 손님이 탔어요. 뒤따라오는 손님은 태울까요, 막을까요?`,`${gg.emo} is in. Let the next one in, or close the doors?`);
      const bk=lv.g.pair;lvLater(()=>{if(lv.g.pair===bk)lvBubble(bk);},150);}
    else lvSay(`어서 오세요! ${gg.emo} 손님이 탔어요. 닫힘을 눌러 출발해요.`,`Welcome! ${gg.emo} is on board. Press Close to go.`);
    lvPaint();};
  const lvBeeHit=()=>{lv.g.hit=true;const b=$('#lvBees');b.classList.add('hit');lvLater(()=>{b.hidden=true;},600);
    lvSay('윙윙~ 꿀벌이 들어왔다 나갔어요! 다음엔 더 빨리 닫아요.','Bzzz! The bees flew in and out. Close faster next time!');lvHurt();};
  const lvClose=()=>{if(!lv.on||lv.ph!=='open')return;const g=lv.g;lv.ph='closing';cancelAnimationFrame(lv.raf);lvTimeOff();
    const ko=[],en=[];let blk=0,miss=0;
    g.gs.forEach(gg=>{if(gg.done)return;const n=gg.node;
      if(gg.kind==='rac'){blk++;lv.blocked++;if(n)n.innerHTML=`<div class="lvShadow"></div><span class="lvEmo">🦝</span><span class="lvSay">${LT('들켰다!','Busted!')}</span>`;
        ko.push(gg.lane?'잘 막았어요! 뒤따라오던 손님은 변장한 너구리였어요. 🦝':'잘 막았어요! 변장한 너구리였어요. 🦝');en.push(gg.lane?'Nice block! The one behind was a raccoon in disguise. 🦝':'Nice block! That was a raccoon in disguise. 🦝');}
      else{miss++;if(n){n.querySelector('.lvSay')?.remove();n.insertAdjacentHTML('beforeend',`<span class="lvSay">${LT('다음 거 탈게요…','I\'ll wait…')}</span>`);}
        ko.push(`${gg.emo} 손님은 진짜 주민이었어요. 😢`);en.push(`${gg.emo} was a real neighbor. 😢`);}});
    if(blk||miss){sfx(blk&&!miss?'bonus':'bad');if(miss)ko.push('다음 엘리베이터를 탈게요.'),en.push('They\'ll wait for the next one.');lvSay(ko.join(' '),en.join(' '));}
    else if(g.kind==='run'&&!g.hit){sfx('good');lvSay('휴~ 꿀벌을 따돌렸어요!','Phew! You lost the bees!');}
    else lvSay('출발!','Going down!');
    lvDoors(false);lvPaint();lvLater(lvMove,500);};
  const lvMove=()=>{lv.stop++;lv.floor--;$('#lvNum').textContent=lv.floor===1?'1':`▼ ${lv.floor}`;lvPaint();
    if(lv.floor===1)lvLater(lvArrive,700);else lvLater(lvOpen,650);};
  /* 1층 도착 축하: 태운 손님들이 바닥 여기저기서 방방 뛰고, 돌아가며 말풍선으로 인사한다. 위에서 색종이. 25초 뒤 멈춘다. */
  const LV_THX=[['고마워!','Thank you!'],['고마워요, 솔캣!','Thanks, Solcat!'],['놀이터다!','Playground!'],['야호!','Yahoo!'],['신난다!','Hooray!'],['또 태워 줘!','Ride again soon!'],['최고의 운전사!','Best driver ever!'],['덕분에 왔어!','We made it thanks to you!']];
  const lvPartyStop=()=>{clearInterval(lv.party);lv.party=0;};
  const lvParty=()=>{const kids=[...$('#lvG').querySelectorAll('.lvKid')];if(!kids.length)return;let n=0;
    lv.party=setInterval(()=>{if(++n>36||$('#v-elevator').hidden){lvPartyStop();return;}
      const k=lvRand(kids);if(k.querySelector('.lvTalk'))return;const t=document.createElement('span');t.className='lvTalk';const m=lvRand(LV_THX);t.textContent=LT(m[0],m[1]);
      k.append(t);k.style.zIndex=5;setTimeout(()=>{t.remove();k.style.zIndex='';},1500);if(n%3===1)sfx('pop');},700);};
  const lvKids=()=>{const slots=rqShuffle([...Array(15).keys()]);
    return lv.ride.map((e,i)=>{const sl=slots[i],row=Math.floor(sl/5),col=sl%5,size=[30,36,44][row];
      const x=6+col*18+(Math.random()*6-3),y=[30,17,4][row]+Math.random()*3;
      return `<span class="lvKid" style="left:${x.toFixed(1)}%;bottom:${y.toFixed(1)}%;font-size:clamp(${size*.7|0}px,${(size/4).toFixed(1)}vw,${size}px);animation-delay:${(i*.06).toFixed(2)}s"><span style="--d:${(.45+Math.random()*.4).toFixed(2)}s;--dl:${(Math.random()*.5).toFixed(2)}s;--r:${(Math.random()*24-12)|0}deg">${e}</span></span>`;}).join('')
      +['🎉','🎊','✨','🎈','⭐','🎉','✨','🎊'].map((c,i)=>`<i class="lvConf" style="left:${(4+i*12+Math.random()*6).toFixed(1)}%;font-size:${18+Math.random()*10|0}px;--d:${(2.2+Math.random()*1.5).toFixed(2)}s;--dl:${(Math.random()*2).toFixed(2)}s">${c}</i>`).join('');};
  const lvArrive=()=>{$('#lvG').innerHTML=lv.ride.length?lvKids():'';lvParty();$('#lvBees').hidden=true;
    lvSign(1);lvDoors(true);sfx('flip');lv.ride=[];lvRide();lvLater(()=>lvEnd(true),600);};
  const lvEnd=ok=>{lvClr();lv.on=false;lv.ph='idle';const nb=lv.saved>(S.elev.best||0);if(nb){S.elev.best=lv.saved;save();}
    lv.res={ok,nb};if(!ok)lvDoors(false);const s=lv.saved,b=lv.blocked,perfect=ok&&s===18;
    if(ok)lvSay(`1층 놀이터 도착! 손님 ${s}명을 태워다 줬고, 너구리 ${b}마리를 막았어요.${nb?' 새 최고 기록!':''}`,`Arrived at the playground! You carried ${s} riders and blocked ${b} raccoons.${nb?' New best record!':''}`);
    else lvSay(`장난에 지친 엘리베이터가 쉬어 가요. 그래도 손님 ${s}명을 태웠어요. 다시 해 봐요!${nb?' 새 최고 기록!':''}`,`The elevator needs a rest after all those pranks. You still carried ${s} riders. Try again!${nb?' New best record!':''}`);
    sfx(nb||perfect?'perfect':'end');if(perfect)toast(LT('🎉 완벽한 운전사! 손님 18명을 모두 태웠어요','🎉 Perfect driver! All 18 riders made it'));lvPaint();};
  $('#lvGo').onclick=()=>{if(lv.on)return;lvClr();lvPartyStop();
    const rest=rqShuffle([...Array(4).fill('res'),...Array(4).fill('run'),...Array(3).fill('prr'),...Array(2).fill('prx'),...Array(10).fill('rac'),...Array(3).fill('none')]);
    Object.assign(lv,{on:true,stop:0,floor:30,hearts:3,saved:0,blocked:0,ph:'move',plan:['res','res','rac',...rest],ride:[],res:null,last:null});
    lvRide();$('#lvG').innerHTML='';$('#lvFx').innerHTML='';$('#lvBees').hidden=true;lvDoors(false);$('#lvNum').textContent='▼ 30';
    sfx('start');lvSay('출발 준비! 30층이에요.','Ready! This is floor 30.');lvPaint();lvLater(lvOpen,500);
    if(innerWidth<=720)$('.lvBox').scrollIntoView({block:'start',behavior:'smooth'});};
  $('#lvClose').onclick=lvClose;
  window.addEventListener('keydown',e=>{if(e.code!=='Space'||$('#v-elevator').hidden||!lv.on)return;e.preventDefault();if(!e.repeat)lvClose();});
  window.addEventListener('hashchange',()=>{if(location.hash!=='#elevator')lvPartyStop();if(!lv.on||location.hash==='#elevator')return;
    lvClr();Object.assign(lv,{on:false,ph:'idle',floor:30,res:null});lvDoors(false);$('#lvG').innerHTML='';$('#lvFx').innerHTML='';$('#lvBees').hidden=true;
    $('#lvNum').textContent='▼ 30';lvSay(...LV_START);lvPaint();});
  LANGCB.push(()=>{$('#lvMsg').textContent=LT(...lv.msg);lvPaint();});$('#lvMsg').textContent=LT(...lv.msg);lvPaint();

