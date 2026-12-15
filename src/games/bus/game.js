  /* ===== 솔캣 버스 정류장 =====
     (사용자 제공 bus.html '컬러 픽업'을 놀이터 형식으로 옮김. 판 생성·탑승 규칙은 원본과 같다.)
     주차장 차를 누르면 화살표 방향이 끝까지 비어 있을 때만 정류장(4칸 + 막혔을 때 한 번 열리는 도움 칸 1칸)으로 나간다.
     줄 맨 앞 손님은 같은 색 차(이미 많이 탄 차 우선)에 자동으로 타고, 꽉 찬 차는 출발한다.
     정류장이 꽉 찼는데 맨 앞 손님 색 차가 없으면 실패. 📣 탈 손님 부르기(2번): 정류장 차 색 손님을 앞으로.
     판은 레벨 번호로 시드를 정해 늘 같다. 나중에 탈출할 차부터 거꾸로 놓아 꼭 풀리게 만든다. */
  S.bus=S.bus||{lv:1,max:0};
  const BS_COL={red:['#ef4444','#b91c1c','♥','#fff'],blue:['#3b82f6','#1d4ed8','◆','#fff'],green:['#22c55e','#15803d','♣','#fff'],yellow:['#eab308','#a16207','★','#422006'],
    purple:['#a855f7','#7e22ce','●','#fff'],orange:['#f97316','#c2410c','▲','#fff'],cyan:['#06b6d4','#0e7490','✦','#fff']};
  const BS_CAR={small:{cap:4,len:2},medium:{cap:6,len:3},large:{cap:10,len:4}};
  const BS_DIR={up:[0,-1,'▲',0],down:[0,1,'▼',0],left:[-1,0,'◀',1],right:[1,0,'▶',1]};
  const bsRng=seed=>{let a=(seed*2654435761)>>>0;return()=>{a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};};
  const bsSpecs=(n,cc,lr,mr,rng)=>{const ks=Object.keys(BS_COL).slice(0,cc);return Array.from({length:n},(_,i)=>{const r=rng();return {type:r<lr?'large':r<lr+mr?'medium':'small',color:ks[i%ks.length]};});};
  /* 레벨 설정: 초등학생 눈높이로 작은 주차장에서 시작해 점점 넓고 차가 많아진다. */
  const bsConfig=(lv,rng)=>{const T=[[8,8,3,8],[10,8,4,12],[10,10,4,16],[12,10,5,20],[12,12,5,24]];
    if(lv<=5){const [c,r,cc,n]=T[lv-1];return {cols:c,rows:r,cc,specs:bsSpecs(n,cc,.2,.35,rng)};}
    const cols=lv>=12?14:12,rows=lv>=20?14:12,cc=Math.min(7,5+Math.floor((lv-5)/5)),n=Math.min(44,24+(lv-5)*2),lr=Math.min(.38,.22+(lv-5)*.006);
    return {cols,rows,cc,specs:bsSpecs(n,cc,lr,.36,rng)};};
  const bsCells=c=>{const L=BS_CAR[c.type].len,h=BS_DIR[c.dir][3];return Array.from({length:L},(_,i)=>({x:c.x+(h?i:0),y:c.y+(h?0:i)}));};
  const bsClear=(car,cars,cols,rows)=>{const occ=new Set();cars.forEach(o=>{if(o!==car&&o.id!==car.id)bsCells(o).forEach(p=>occ.add(p.x+','+p.y));});
    const L=BS_CAR[car.type].len,[dx,dy]=BS_DIR[car.dir];let x=car.dir==='right'?car.x+L:car.dir==='left'?car.x-1:car.x,y=car.dir==='down'?car.y+L:car.dir==='up'?car.y-1:car.y;
    while(x>=0&&x<cols&&y>=0&&y<rows){if(occ.has(x+','+y))return false;x+=dx;y+=dy;}return true;};
  const bsLayout=(cfg,rng)=>{const {cols,rows,specs}=cfg,D=['up','down','left','right'];let best=null;
    for(let at=0;at<25;at++){const ord=specs.map(sp=>({...sp,k:BS_CAR[sp.type].len*.6+rng()*2.5})).sort((a,b)=>b.k-a.k);const placed=[],occ=new Set();
      const fits=c=>bsCells(c).every(p=>!occ.has(p.x+','+p.y))&&bsClear(c,placed,cols,rows);
      ord.forEach((sp,i)=>{const L=BS_CAR[sp.type].len;let f=null;
        for(let t=0;t<80&&!f;t++){const dir=D[Math.floor(rng()*4)],h=BS_DIR[dir][3],mx=h?cols-L:cols-1,my=h?rows-1:rows-L;if(mx<0||my<0)continue;
          const c={id:'c'+i,type:sp.type,color:sp.color,dir,x:Math.floor(rng()*(mx+1)),y:Math.floor(rng()*(my+1)),n:0};if(fits(c))f=c;}
        if(!f)out:for(const dir of [...D].sort(()=>rng()-.5)){const h=BS_DIR[dir][3],mx=h?cols-L:cols-1,my=h?rows-1:rows-L;if(mx<0||my<0)continue;
          const ox=Math.floor(rng()*(mx+1)),oy=Math.floor(rng()*(my+1));
          for(let yi=0;yi<=my;yi++)for(let xi=0;xi<=mx;xi++){const c={id:'c'+i,type:sp.type,color:sp.color,dir,x:(xi+ox)%(mx+1),y:(yi+oy)%(my+1),n:0};if(fits(c)){f=c;break out;}}}
        if(f){bsCells(f).forEach(p=>occ.add(p.x+','+p.y));placed.push(f);}});
      if(!best||placed.length>best.length)best=placed;if(placed.length===ord.length)break;}
    return best;};
  const bsQueue=(esc,rng)=>{const q=[];for(let i=0;i<esc.length;i+=2){const ps=[];esc.slice(i,i+2).forEach(c=>{for(let k=0;k<BS_CAR[c.type].cap;k++)ps.push(c.color);});
      const ch=[];let j=0;while(j<ps.length){const L=Math.min(ps.length-j,2+Math.floor(rng()*2));ch.push(ps.slice(j,j+L));j+=L;}
      for(let a=ch.length-1;a>0;a--){const b=Math.floor(rng()*(a+1));[ch[a],ch[b]]=[ch[b],ch[a]];}ch.forEach(c=>q.push(...c));}return q;};
  const bs={lv:1,cols:8,rows:8,cell:30,cars:[],slots:[null,null,null,null,null],vip:false,queue:[],sort:2,busy:false,ended:false,tok:0,combo:0,msg:['',''],act:''};
  const bsSay=(ko,en)=>{bs.msg=[ko,en];$('#bsMsg').textContent=LT(ko,en);};
  const bsFit=()=>{const w=$('#bsWrap').clientWidth-22;bs.cell=Math.max(18,Math.min(40,Math.floor(w/bs.cols)));bsLot();};
  const bsPaint=()=>{$('#bsLvT').textContent=LT(`레벨 ${bs.lv}`,`Level ${bs.lv}`);$('#bsPrev').disabled=bs.lv<=1;$('#bsNext').disabled=bs.lv>(S.bus.max||0);
    $('#bsLeft').textContent=LT(`🧍 ${bs.queue.length}명`,`🧍 ${bs.queue.length}`);$('#bsCars').textContent=LT(`🚗 ${bs.cars.length}대`,`🚗 ${bs.cars.length}`);
    $('#bsSort').textContent=LT(`📣 탈 손님 부르기 (${bs.sort}번 남음)`,`📣 Call riders (${bs.sort} left)`);$('#bsSort').disabled=bs.sort<=0||!bs.queue.length||bs.busy;
    $('#bsBest').textContent=S.bus.max?LT(`깬 레벨: ${S.bus.max}까지`,`Cleared up to level ${S.bus.max}`):LT('깬 레벨: 아직 없어요','No level cleared yet');};
  const bsQ=()=>{const n=innerWidth<480?8:12,v=bs.queue.slice(0,n);
    $('#bsQ').innerHTML=v.map((k,i)=>{const c=BS_COL[k];return `<span class="bsP${i?'':' first'}" style="--c:${c[0]};--t:${c[3]}"><s></s><i>${c[2]}</i></span>`;}).join('');
    const r=bs.queue.length-v.length;$('#bsMore').textContent=r>0?'+'+r:'';};
  const bsSlots=()=>{$('#bsSlots').innerHTML=bs.slots.map((car,i)=>{
      if(i===4&&!bs.vip)return `<div class="bsSlot vip">🔒<br>${LT('도움 칸','Help<br>space')}</div>`;
      if(!car||car.drive)return `<div class="bsSlot">${car?'':i===4?LT('도움 칸','help'):LT('빈칸','empty')}</div>`;
      const c=BS_COL[car.color],cap=BS_CAR[car.type].cap,cols=cap===10?5:cap===6?3:2;
      return `<div class="bsSlot has"><div class="bsBus" id="bsBus${i}" style="background:${c[0]};color:${c[3]};border-bottom:4px solid ${c[1]}"><span>${c[2]} ${car.n}/${cap}</span><span class="bsSeats" style="grid-template-columns:repeat(${cols},8px)">${'<i class="on"></i>'.repeat(car.n)+'<i></i>'.repeat(cap-car.n)}</span><span>🐱</span></div></div>`;}).join('');};
  const bsLot=()=>{const C=bs.cell,lot=$('#bsLot');lot.style.width=bs.cols*C+'px';lot.style.height=bs.rows*C+'px';lot.style.backgroundSize=`${C}px ${C}px`;
    const pad=bsPad(C),fs=Math.max(9,Math.round(C*.36));
    lot.innerHTML=bs.cars.map(car=>{const c=BS_COL[car.color],L=BS_CAR[car.type].len,d=BS_DIR[car.dir],h=d[3];
      return `<div class="bsCar${h?'':' v'}" data-id="${car.id}" style="left:${car.x*C+pad}px;top:${car.y*C+pad}px;width:${(h?L:1)*C-pad*2}px;height:${(h?1:L)*C-pad*2}px;background:${c[0]};color:${c[3]};border-bottom:${C<28?2:4}px solid ${c[1]};font-size:${fs}px">${d[2]}<b>${BS_CAR[car.type].cap}</b></div>`;}).join('');};
  /* 화면 위에 복제본을 띄워 움직이는 연출용(로직은 setTimeout으로 진행) */
  const bsGhost=(el,r)=>{const g=el.cloneNode(true);g.removeAttribute('id');Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',zIndex:60,pointerEvents:'none',transition:'none'});document.body.appendChild(g);return g;};
  /* 부웅: 화살표 방향으로 주차장 밖까지 나간 뒤 정류장 칸으로 쇽 들어간다 */
  const bsDrive=(car,el,ei)=>{const tok=bs.tok,r=el.getBoundingClientRect(),lr=$('#bsLot').getBoundingClientRect(),sr=$('#bsSlots').children[ei].getBoundingClientRect(),m=16,d=car.dir,h=BS_DIR[d][3];
    const ex=d==='right'?lr.right-r.left+m:d==='left'?lr.left-r.right-m:0,ey=d==='down'?lr.bottom-r.top+m:d==='up'?lr.top-r.bottom-m:0;
    const fx=sr.left+sr.width/2-r.left-r.width/2,fy=sr.top+sr.height/2-r.top-r.height/2,sc=h?Math.min(sr.width/r.height,sr.height/r.width):Math.min(sr.width/r.width,sr.height/r.height);
    const g=bsGhost(el,r);g.animate([{transform:'none',easing:'ease-in'},{transform:`translate(${ex}px,${ey}px)`,offset:.5,easing:'ease-out'},{transform:`translate(${fx}px,${fy}px) rotate(${h?90:0}deg) scale(${sc*.9})`}],{duration:720,fill:'forwards'});
    setTimeout(()=>{g.remove();if(tok!==bs.tok)return;car.drive=false;bsSlots();$('#bsBus'+ei)?.classList.add('bsHit');bsBoard();},740);};
  const bsPad=C=>C<=22?1.5:C<=30?2:3;
  /* 화살표 방향으로 가다 처음 만나는 차와, 그 앞까지 빈 칸 수. 끝까지 비었으면 null */
  const bsBlock=car=>{const occ=new Map();bs.cars.forEach(o=>{if(o!==car)bsCells(o).forEach(p=>occ.set(p.x+','+p.y,o));});
    const L=BS_CAR[car.type].len,[dx,dy]=BS_DIR[car.dir];let x=car.dir==='right'?car.x+L:car.dir==='left'?car.x-1:car.x,y=car.dir==='down'?car.y+L:car.dir==='up'?car.y-1:car.y,n=0;
    while(x>=0&&x<bs.cols&&y>=0&&y<bs.rows){const o=occ.get(x+','+y);if(o)return {n,by:o};n++;x+=dx;y+=dy;}return null;};
  let bsTipT=0;
  const bsTipShow=(ko,en)=>{const t=$('#bsTip');t.textContent=LT(ko,en);t.classList.add('on');clearTimeout(bsTipT);bsTipT=setTimeout(()=>t.classList.remove('on'),1600);};
  /* 콩: 막힌 차 앞까지 갔다가 부딪히고 제자리로 */
  const bsBump=(car,el,bl)=>{if(car.bump)return;car.bump=true;const [dx,dy]=BS_DIR[car.dir],D=bl.n*bs.cell+bsPad(bs.cell)*2,dur=380+bl.n*45,hit=dur*.45;
    el.animate([{transform:'none',easing:'ease-in'},{transform:`translate(${dx*D}px,${dy*D}px)`,offset:.45,easing:'ease-out'},{transform:`translate(${dx*(D-6)}px,${dy*(D-6)}px)`,offset:.58,easing:'ease-in-out'},{transform:'none'}],{duration:dur});
    setTimeout(()=>{sfx('bad');bsTipShow('💥 콩! 앞에 다른 차가 막고 있어요','💥 Bonk! Another car is in the way');
      $(`#bsLot [data-id="${bl.by.id}"]`)?.animate([{transform:'none'},{transform:`translate(${dx*4}px,${dy*4}px)`},{transform:'none'}],{duration:220});},hit);
    setTimeout(()=>{car.bump=false;},dur);};
  const bsAll=()=>{bsQ();bsSlots();bsLot();bsPaint();};
  const bsBtns=list=>{const a=$('#bsAct');a.innerHTML=list.length?`<div class="bsRes"><p>${LT(...bs.msg)}</p><div class="bsResB">${list.map(([id,ko,en,ghost])=>`<button class="btn${ghost?' ghost':''}" type="button" data-bs="${id}">${LT(ko,en)}</button>`).join('')}</div></div>`:'';a.classList.toggle('on',!!list.length);bs.act=list;};
  const bsStart=lv=>{lv=Math.max(1,Math.min(999,lv|0));const rng=bsRng(lv*7919+17),cfg=bsConfig(lv,rng),cars=bsLayout(cfg,rng);
    Object.assign(bs,{lv,cols:cfg.cols,rows:cfg.rows,cars,queue:bsQueue([...cars].reverse(),rng),slots:[null,null,null,null,null],vip:false,sort:2,busy:false,ended:false,combo:0});bs.tok++;
    S.bus.lv=lv;save();bsBtns([]);bsSay(`레벨 ${lv}: 차 ${cars.length}대, ${cfg.cc}색이에요. 화살표 앞이 빈 차부터 눌러요!`,`Level ${lv}: ${cars.length} cars in ${cfg.cc} colors. Tap a car with a clear way out!`);
    bsFit();bsAll();};
  const bsCheck=()=>{if(bs.ended)return;
    if(!bs.queue.length){bs.ended=true;const nb=bs.lv>(S.bus.max||0);if(nb){S.bus.max=bs.lv;save();}sfx('perfect');
      bsSay(`🎉 레벨 ${bs.lv} 클리어! 손님이 모두 버스를 타고 떠났어요.`,`🎉 Level ${bs.lv} cleared! Every passenger is on their way.`);
      bsBtns([['next','다음 레벨 ▶','Next level ▶']]);bsPaint();return;}
    if(bs.slots.some(c=>c&&c.drive))return;const mx=bs.vip?5:4,sl=bs.slots.slice(0,mx);
    if(sl.every(Boolean)&&!sl.some(c=>c.color===bs.queue[0])){
      if(!bs.vip){bs.vip=true;sfx('bonus');bsSlots();bsTipShow('🆘 도움 칸이 열렸어요! 한 번만 열려요','🆘 A help space opened! Only once');
        bsSay('🆘 정류장이 꽉 차서 도움 칸이 열렸어요. 이제 5칸이에요!','🆘 The stop was full, so a help space opened. Now there are 5 spaces!');return;}
      bs.ended=true;sfx('end');bsSay('정류장이 꽉 찼어요! 맨 앞 손님과 같은 색 차가 없어요.','The stop is full and no car matches the front passenger.');
      bsBtns([...(bs.sort>0?[['sort','📣 탈 손님 부르기','📣 Call riders']]:[]),['retry','🔄 다시 하기','🔄 Try again',1]]);bsPaint();}};
  const bsBoard=()=>{if(bs.busy||bs.ended)return;bs.busy=true;bs.combo=0;const tok=bs.tok;
    const step=()=>{if(tok!==bs.tok)return;if(bs.ended){bs.busy=false;return;}
      if(!bs.queue.length){bs.busy=false;bsCheck();return;}
      const f=bs.queue[0];let ti=-1,bn=-1;bs.slots.forEach((c,i)=>{if(c&&!c.drive&&c.color===f&&c.n<BS_CAR[c.type].cap&&c.n>bn){bn=c.n;ti=i;}});
      if(ti<0){bs.busy=false;bsPaint();bsCheck();return;}
      const car=bs.slots[ti],pe=$('#bsQ .bsP'),pr=pe&&pe.getBoundingClientRect();bs.queue.shift();car.n++;bs.combo++;if(bs.combo%3===1)sfx('pop');bsQ();bsSlots();bsPaint();const be=$('#bsBus'+ti);be?.classList.add('bsHit');
      if(pe&&be){const g=bsGhost(pe,pr),br=be.getBoundingClientRect();g.animate([{transform:'none',opacity:1},{transform:`translate(${(br.left+br.width/2-pr.left-pr.width/2)*.5}px,${(br.top-pr.top)*.5-26}px) scale(1.2)`,opacity:1,offset:.45},{transform:`translate(${br.left+br.width/2-pr.left-pr.width/2}px,${br.top+br.height/2-pr.top-pr.height/2}px) scale(.4)`,opacity:.2}],{duration:300,easing:'ease-in',fill:'forwards'});setTimeout(()=>g.remove(),320);}
      if(car.n>=BS_CAR[car.type].cap)setTimeout(()=>{if(tok!==bs.tok)return;sfx('good');$('#bsBus'+ti)?.classList.add('bsGo');
        setTimeout(()=>{if(tok!==bs.tok)return;bs.slots[ti]=null;bsSlots();step();},430);},140);
      else setTimeout(step,150);};
    step();};
  $('#bsLot').addEventListener('click',e=>{const el=e.target.closest('.bsCar');if(!el||bs.ended)return;const car=bs.cars.find(c=>c.id===el.dataset.id);if(!car)return;
    const bl=bsBlock(car);if(bl){bsBump(car,el,bl);return;}
    const mx=bs.vip?5:4,ei=bs.slots.findIndex((c,i)=>i<mx&&!c);
    if(ei<0){sfx('bad');bsTipShow('🚏 정류장이 꽉 찼어요! 버스가 떠날 때까지 기다려요','🚏 The stop is full! Wait for a bus to leave');return;}
    sfx('place');bs.cars=bs.cars.filter(c=>c!==car);car.drive=true;bs.slots[ei]=car;bsDrive(car,el,ei);bsLot();bsSlots();bsPaint();bsSay('','');});
  const bsSortUse=()=>{if(bs.sort<=0||!bs.queue.length)return;const act=bs.slots.filter(Boolean).map(c=>c.color);
    if(!act.length){bsSay('정류장에 차가 있을 때 써야 효과가 있어요!','Use it when there are cars at the stop!');return;}
    bs.sort--;bs.ended=false;bsBtns([]);sfx('bonus');const pr=bs.queue.filter(k=>act.includes(k)).sort((a,b)=>act.indexOf(a)-act.indexOf(b)),ot=bs.queue.filter(k=>!act.includes(k));
    bs.queue=[...pr,...ot];bsQ();bsPaint();bsSay('📣 정류장 버스에 탈 손님이 앞으로 왔어요!','📣 Passengers matching the cars at the stop moved to the front!');bsBoard();};
  $('#bsSort').onclick=bsSortUse;
  $('#bsAct').addEventListener('click',e=>{const b=e.target.closest('[data-bs]');if(!b)return;const k=b.dataset.bs;
    if(k==='next')bsStart(bs.lv+1);else if(k==='retry')bsStart(bs.lv);else if(k==='sort')bsSortUse();});
  $('#bsRe').onclick=()=>bsStart(bs.lv);
  $('#bsPrev').onclick=()=>{if(bs.lv>1)bsStart(bs.lv-1);};
  $('#bsNext').onclick=()=>{if(bs.lv<=(S.bus.max||0))bsStart(bs.lv+1);};
