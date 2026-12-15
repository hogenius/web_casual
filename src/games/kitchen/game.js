  /* ---------- kitchen ---------- */
  let pick=[],kRes=null;/* kRes: 결과칸 상태 [종류,요리] (언어 바꿀 때 다시 그리기용) */
  const KEN={"물": "Water", "불": "Fire", "쌀": "Rice", "밀가루": "Flour", "계란": "Egg", "배추": "Napa cabbage", "고춧가루": "Chili powder", "소금": "Salt", "끓는 물": "Boiling water", "불린 쌀": "Soaked rice", "밥": "Bap (cooked rice)", "누룽지": "Nurungji (crispy rice)", "숭늉": "Sungnyung (rice tea)", "반죽": "Dough", "수제비": "Sujebi (dough soup)", "빵": "Bread", "면": "Noodles", "국수": "Guksu (noodle soup)", "비빔국수": "Bibim guksu (spicy noodles)", "절인 배추": "Salted cabbage", "김치": "Kimchi", "양념": "Yangnyeom (spicy sauce)", "겉절이": "Geotjeori (fresh kimchi)", "김치찌개": "Kimchi jjigae (stew)", "김치밥": "Kimchi rice", "김치볶음밥": "Kimchi fried rice", "완벽한 김치볶음밥": "Perfect kimchi fried rice", "계란 프라이": "Fried egg", "삶은 계란": "Boiled egg", "찜질방 세트": "Jjimjilbang set (sauna snack)", "계란밥": "Egg rice", "주먹밥": "Jumeokbap (rice ball)", "김치주먹밥": "Kimchi rice ball", "토스트": "Toast", "김치찌개 라면": "Kimchi stew ramen"};/* 요리 영어 이름 (표시용, 저장 값은 한글 그대로) */
  const kN=f=>LANG==='en'?(KEN[f]||f):f;
  const kSlots=()=>{$('#kA').textContent=pick[0]?kN(pick[0]):LT('재료 1','Ingredient 1');$('#kB').textContent=pick[1]?kN(pick[1]):LT('재료 2','Ingredient 2');
    $('#kR').textContent=!kRes?'?':kRes[0]==='none'?LT('아무 일도 없어요','Nothing happened'):kRes[0]==='known'?kN(kRes[1])+LT(' (이미 앎)',' (already found)'):kRes[0]==='new'?kN(kRes[1])+'!':LT('모든 요리를 발견했어요!','You found every dish!');};
  const kRstTxt=b=>{b.textContent=b.dataset.c?LT('정말 비울까요?','Really empty it?'):LT('냉장고 비우기','Empty the fridge');};
  const drawPantry=()=>{$('#pantry').innerHTML=S.found.map(f=>`<button class="chip${S.fresh.includes(f)?' new':''}${pick.includes(f)?' sel':''}" data-f="${f}">${kN(f)}</button>`).join('');
    $('#kCount').textContent=S.found.length+' / '+TOTAL;$('#kBar').style.width=(S.found.length/TOTAL*100)+'%';};
  $('#pantry').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const f=b.dataset.f;
    if(pick.length===2)pick=[];pick.push(f);kRes=null;
    if(pick.length===2){const res=BOOK[KEY(pick[0],pick[1])];
      if(!res){kRes=['none'];}
      else if(S.found.includes(res)){kRes=['known',res];}
      else{S.found.push(res);S.fresh=[res,...S.fresh].slice(0,3);kRes=['new',res];save();
        if(S.found.length===TOTAL)kRes=['all'];}}
    kSlots();drawPantry();});
  $('#kReset').onclick=function(){if(this.dataset.c){const f=fresh();S.found=f.found;S.fresh=f.fresh;pick=[];kRes=null;kSlots();delete this.dataset.c;kRstTxt(this);drawPantry();save();}
    else{this.dataset.c=1;kRstTxt(this);setTimeout(()=>{delete this.dataset.c;kRstTxt(this);},3000);}};
  const kLang=()=>{kSlots();kRstTxt($('#kReset'));drawPantry();};
  kLang();LANGCB.push(kLang);

