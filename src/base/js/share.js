  /* 친구에게 보내기: 게임마다 제목 줄 오른쪽에 버튼. solcat.my/#게임 링크와 (기록이 있으면) 자랑 문구를 보낸다.
     휴대폰은 기본 공유 창(카톡 등), 공유 창이 없으면 클립보드에 복사. 보낸 횟수는 GoatCounter 이벤트 share-게임 */
  const BRAG={
    squad:()=>S.squad.best&&LT(`솔캣 비행대에서 ${S.squad.best}점을 받았어요!`,`I scored ${S.squad.best} in Solcat Sky Patrol!`),
    jelly:()=>S.jelly.best&&LT(`솔캣 젤리 쌓기에서 ${S.jelly.best}점을 받았어요!`,`I scored ${S.jelly.best} in Solcat Jelly Stack!`),
    legs:()=>S.legs.best&&LT(`솔캣 다리 저려에서 ${S.legs.best}단계까지 식혜를 날랐어요!`,`I carried the drink home through stage ${S.legs.best} in Solcat Sleepy Legs!`),
    yarn:()=>S.yarn.best&&LT(`솔캣 털실 풀기에서 ${S.yarn.best}단계까지 풀었어요!`,`I unraveled ${S.yarn.best} ${S.yarn.best===1?'blanket':'blankets'} in Solcat Yarn Unravel!`),
    ring:()=>S.ring.best&&LT(`솔캣 고리 풀기에서 ${S.ring.best}단계까지 풀었어요!`,`I untangled ${S.ring.best} ${S.ring.best===1?'stage':'stages'} in Solcat Ring Untangle!`),
    room:()=>S.room.best&&LT(`솔캣 방 정리에서 ${S.room.best}번째 방까지 치웠어요!`,`I tidied up ${S.room.best} ${S.room.best===1?'room':'rooms'} in Solcat Room Tidy!`),
    tree:()=>S.tree.best&&LT(`솔캣 트리 불 켜기에서 ${S.tree.best}단계까지 트리를 밝혔어요!`,`I lit up ${S.tree.best} ${S.tree.best===1?'tree':'trees'} in Solcat Tree Lights!`),
    piano:()=>{const b=Object.values(S.piano.best||{});if(!b.length||!Math.max(...b))return 0;const p=Math.max(...b);return LT(`솔캣 피아노 놀이에서 ${p}%로 연주했어요!`,`I played Solcat Piano Fun with a ${p}% score!`);},
    basket:()=>S.basket.best&&LT(`솔캣 블록 바구니에서 ${S.basket.best}단계까지 모형을 다 모았어요!`,`I collected every block up to stage ${S.basket.best} in Solcat Block Baskets!`),
    camp:()=>S.camp.best&&LT(`솔캣 캠핑장 퍼즐을 ${S.camp.best}단계까지 풀었어요!`,`I solved ${S.camp.best} ${S.camp.best===1?'stage':'stages'} of Solcat Campsite!`),
    firefly:()=>S.firefly.best&&LT(`솔캣 반딧불 길에서 ${S.firefly.best}단계를 깼어요!`,`I cleared ${S.firefly.best} ${S.firefly.best===1?'stage':'stages'} in Solcat Firefly Path!`),
    fishing:()=>S.fishing.best&&LT(`솔캣 얼음낚시에서 ${S.fishing.best}점을 모았어요!`,`I scored ${S.fishing.best} in Solcat Ice Fishing!`),
    horn:()=>S.horn.best&&LT(`솔캣 빙하 나팔에서 나팔 ${S.horn.best}번 성공!`,`I played ${S.horn.best} ${S.horn.best===1?'toot':'toots'} in Solcat Iceberg Horn!`),
    snow:()=>S.snow.best&&LT(`솔캣 눈덩이 굴리기에서 눈사람 ${S.snow.best}개 완성!`,`I built ${S.snow.best} ${S.snow.best===1?'snowman':'snowmen'} in Solcat Snow Roll!`),
    rocket:()=>S.rocket.best&&LT(`솔캣 로켓으로 ${S.rocket.best.toLocaleString('ko-KR')}m까지 날았어요!`,`My Solcat Rocket flew ${S.rocket.best.toLocaleString('en-US')} m high!`),
    hammer:()=>S.hammer.best&&LT(`솔캣 뿅망치에서 너구리 ${S.hammer.best}마리 뿅!`,`I bonked ${S.hammer.best} raccoons in Solcat Squeaky Hammer!`),
    bus:()=>S.bus.max&&LT(`솔캣 버스 정류장 레벨 ${S.bus.max} 클리어!`,`I cleared level ${S.bus.max} of Solcat Bus Stop!`),
    elevator:()=>S.elev.best&&LT(`솔캣 엘리베이터 손님 ${S.elev.best}명 태우기!`,`I carried ${S.elev.best} riders in Solcat Elevator!`),
    riddle:()=>S.riddle.best&&LT(`솔캣 수수께끼 ⭐${S.riddle.best}점!`,`I scored ⭐${S.riddle.best} in Solcat Riddles!`),
    proverb:()=>S.proverb.best&&LT(`속담 줄긋기 ⭐${S.proverb.best}점!`,`I scored ⭐${S.proverb.best} in Proverb Line Match!`),
    idiom:()=>S.idiom.best&&LT(`사자성어 퍼즐 ⭐${S.idiom.best}점!`,`I scored ⭐${S.idiom.best} in the Four-Character Idiom Puzzle!`),
    juice:()=>S.juice.best&&LT(`솔캣 주스 가게 ${S.juice.best}단계까지 정리했어요!`,`I sorted up to stage ${S.juice.best} at the Solcat Juice Shop!`),
    paint:()=>S.paint.best&&LT(`색깔 섞기 물감 ${S.paint.best}점!`,`I scored ${S.paint.best} in Paint Mixing!`),
    road:()=>S.road.best&&LT(`솔캣 길 잇기 ${S.road.best}단계까지 깼어요!`,`I cleared ${S.road.best} stages of Solcat Road Link!`),
    burger:()=>S.burger.best&&LT(`솔캣 버거 가게 ${S.burger.best}점!`,`I scored ${S.burger.best} at the Solcat Burger Shop!`),
    gate:()=>S.gate.best&&LT(`숫자 문 통과 ${S.gate.best}단계 깼어!`,`I cleared stage ${S.gate.best} of Number Gates!`),
    plane:()=>S.plane.best&&LT(`종이비행기 ${S.plane.best}점!`,`I scored ${S.plane.best} in Paper Plane Landing!`),
    kick:()=>S.kick.best&&LT(`승부차기 ${S.kick.best}연승!`,`I won ${S.kick.best} shootouts in a row!`),
    find:()=>S.find.best&&LT(`숨은 솔캣 ${S.find.best}단계까지 찾았어!`,`I found Solcat up to stage ${S.find.best}!`),
    block:()=>S.block.best&&LT(`블록 채우기 ${S.block.best.toLocaleString('ko-KR')}점!`,`I scored ${S.block.best.toLocaleString('en-US')} in Block Fill!`),
    stack:()=>S.stack.best&&LT(`상자 탑 ${S.stack.best}층!`,`I stacked ${S.stack.best} boxes high!`),
    ramen:()=>S.best!=null&&LT(`최고 ${S.best}점!`,`My best is ${S.best} pts!`),
    pizza:()=>S.pizzaBest&&LT(`동그라미 ${S.pizzaBest.toFixed(1)}점!`,`My circle scored ${S.pizzaBest.toFixed(1)}!`),
    gugu:()=>S.gugu.best&&LT(`손님 ${S.gugu.best}명 태웠어!`,`I carried ${S.gugu.best} riders!`),
    chop:()=>S.chop.ta?LT(`솔캣 채소 썰기에서 10초 동안 과일 ${S.chop.ta}개를 썰었어요!`,`I sliced ${S.chop.ta} fruits in 10 seconds in Solcat Chop Chop!`):S.chop.best&&LT(`${S.chop.best.toLocaleString('ko-KR')}점!`,`I scored ${S.chop.best.toLocaleString('en-US')}!`),
    kitchen:()=>{const n=S.found.length-fresh().found.length;return n>0&&LT(`한식 ${n}개 발견!`,`I discovered ${n} dishes!`);},
    fart:()=>S.fart.found.length&&LT(`방구 ${S.fart.found.length}가지 모았어!`,`I collected ${S.fart.found.length} farts!`),
    clock:()=>{const b=S.clock.best[S.clock.lv];return b&&LT(`${ckLvName(S.clock.lv)} ⭐${b.ok}개!`,`${ckLvName(S.clock.lv)}: ⭐${b.ok}!`);},
    run:()=>S.run.best&&LT(`달리기 ${S.run.best.toLocaleString('ko-KR')}점!`,`I scored ${S.run.best.toLocaleString('en-US')} in Solcat Dash!`),
    poop:()=>S.poop.best&&LT(`똥 피하기 ${S.poop.best.toLocaleString('ko-KR')}점!`,`I scored ${S.poop.best.toLocaleString('en-US')} dodging poop!`),
    pack:()=>S.pack.best&&LT(`트럭 ${S.pack.best}번까지 꽉 채웠어!`,`I packed trucks up to #${S.pack.best}!`),
    word:()=>{const b=S.word.best[S.word.lv];return b&&LT(`${WDLV[S.word.lv].split(' ')[0]} ⭐${b.ok}개!`,`⭐${b.ok} on ${WDLV_EN[S.word.lv].split(' ')[0]}!`);}};
  const shareGame=async v=>{const name=$('#v-'+v+' h2').textContent.trim(),url='https://solcat.my/'+v+'/';let brag=null;
    try{brag=BRAG[v]?.()||null;}catch(e){}
    const text=brag?LT(`솔캣 놀이터 '${name}' ${brag} 이겨 봐!`,`Solcat Playground '${name}': ${brag} Can you beat me?`)
                   :LT(`솔캣 놀이터 '${name}' 같이 해 보자!`,`Let's play '${name}' on Solcat Playground!`);
    if(location.hostname==='solcat.my')gcSend({path:'share-'+v,title:'share '+v,event:true});
    if(navigator.share){try{await navigator.share({text,url});/* title을 넣으면 카톡이 '제목 - 문구'로 붙여 보낸다 */}catch(e){}return;}
    try{await navigator.clipboard.writeText(text+'\n'+url);toast(LT('📋 링크를 복사했어요. 친구에게 붙여 넣어 보내요!','📋 Link copied. Paste it to a friend!'));}
    catch(e){toast(url);}};
  const shareLbl=()=>document.querySelectorAll('.shareBtn').forEach(b=>b.textContent=LT('📤 친구에게 보내기','📤 Send to a friend'));
  for(const v of views){const top=$('#v-'+v+' .top')||$('#v-'+v+' .btl');if(!top)continue;
    const b=document.createElement('button');b.type='button';b.className='shareBtn';b.onclick=()=>shareGame(v);top.appendChild(b);}
  shareLbl();LANGCB.push(shareLbl);
  route();
