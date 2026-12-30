  /* ===== 택배 차곡차곡 =====
     트럭 짐칸(W×H 칸)을 택배 상자로 빈틈없이 채우는 퍼즐. 상자는 짐칸을 무작위로 쪼개서 만들기 때문에 항상 답이 있다.
     상자를 끌어 짐칸에 놓고, 톡 누르면 90도 돈다(짐칸 안에서 돌릴 자리가 없으면 아래 칸으로 돌아감).
     꽉 차면 트럭이 출발하고 다음 트럭은 더 크다. 2번 트럭부터 상자가 돌아간 채로 나온다.
     힌트: 아직 제자리가 아닌 상자 하나를 정답 자리에 놓아 준다(그 자리를 막던 상자는 아래 칸으로) */
  S.pack=S.pack||{lv:1,best:0};
  const PKSZ=[[3,3],[4,3],[4,4],[5,4],[5,5],[6,5],[6,6],[7,6],[7,7],[8,7],[8,8]];
  const pkSize=lv=>PKSZ[Math.min(lv,PKSZ.length)-1],pkMaxN=lv=>lv<=2?3:lv<=5?4:5;
  const PKCOL=['#f6c26b','#9ad0ff','#ff9eb5','#b8e986','#c9a7ff','#ffb35c','#7fd8c8','#ffe066','#f4a3a3','#a0c4ff','#d9b38c','#e3f59a'];
  const PKEM=['📦','🧸','📚','🍎','🎁','👟','🧦','🎮','🪀','🍪','🖍️','⚽','🎨','🧃','🥕','🐟'];
  const pk={lv:1,W:3,H:3,pieces:[],order:[],done:false,hints:0,c:48,t:30};
  const pkRot=(cells,r)=>{let c=cells;for(let k=0;k<r;k++)c=c.map(([x,y])=>[-y,x]);
    const mx=Math.min(...c.map(q=>q[0])),my=Math.min(...c.map(q=>q[1]));return c.map(([x,y])=>[x-mx,y-my]);};
  const pkCells=p=>pkRot(p.base,p.r);
  const pkWH=p=>{const c=pkCells(p);return [Math.max(...c.map(q=>q[0]))+1,Math.max(...c.map(q=>q[1]))+1];};
  const pkShuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  /* 짐칸 쪼개기: 빈 칸에서 시작해 이웃 빈 칸을 무작위로 붙여 2~최대 칸짜리 상자를 만든다. 혼자 남은 1칸은 옆 상자에 붙인다 */
  const pkGen=lv=>{const [W,H]=pkSize(lv),mx=pkMaxN(lv),own=Array(W*H).fill(-1),parts=[];
    const nb=i=>{const x=i%W,y=Math.floor(i/W),r=[];if(x>0)r.push(i-1);if(x<W-1)r.push(i+1);if(y>0)r.push(i-W);if(y<H-1)r.push(i+W);return r;};
    for(let i=0;i<W*H;i++){if(own[i]>=0)continue;const id=parts.length,cells=[i];own[i]=id;const goal=2+Math.floor(Math.random()*(mx-1));
      while(cells.length<goal){const fr=[];for(const c of cells)for(const n of nb(c))if(own[n]<0)fr.push(n);if(!fr.length)break;
        const n=fr[Math.floor(Math.random()*fr.length)];own[n]=id;cells.push(n);}
      parts.push(cells);}
    for(let id=0;id<parts.length;id++){if(parts[id].length!==1)continue;const c=parts[id][0];
      const ns=nb(c).map(n=>own[n]).filter(o=>o!==id).sort((a,b)=>parts[a].length-parts[b].length);
      if(ns.length&&parts[ns[0]].length<=mx){parts[ns[0]].push(c);own[c]=ns[0];parts[id]=[];}}
    const em=pkShuffle(PKEM.slice()),col=pkShuffle(PKCOL.slice());
    return {W,H,pieces:parts.filter(p=>p.length).map((cells,i)=>{const xs=cells.map(c=>c%W),ys=cells.map(c=>Math.floor(c/W)),sx=Math.min(...xs),sy=Math.min(...ys);
      return {i,base:cells.map(c=>[c%W-sx,Math.floor(c/W)-sy]),sx,sy,r:lv>=2?Math.floor(Math.random()*4):0,x:null,y:null,col:col[i%col.length],em:em[i%em.length]};})};};
  const pkOcc=skip=>{const o=Array(pk.W*pk.H).fill(-1);for(const q of pk.pieces)if(q!==skip&&q.x!=null)for(const [x,y] of pkCells(q))o[(q.y+y)*pk.W+q.x+x]=q.i;return o;};
  const pkFits=(p,x,y,occ)=>pkCells(p).every(([a,b])=>{const X=x+a,Y=y+b;return X>=0&&Y>=0&&X<pk.W&&Y<pk.H&&occ[Y*pk.W+X]<0;});
  const pkMake=(p,c)=>{const cells=pkCells(p),[w,h]=pkWH(p),set=new Set(cells.map(([x,y])=>x+','+y)),el=document.createElement('div');
    el.className='pkPc';el.dataset.i=p.i;el.style.width=w*c+'px';el.style.height=h*c+'px';
    el.setAttribute('aria-label',LT(`${p.em} 상자 ${cells.length}칸`,`${p.em} box, ${cells.length} squares`));
    const bw=Math.max(2,Math.round(c/14));
    el.innerHTML=cells.map(([x,y],k)=>{const b=(dx,dy)=>set.has((x+dx)+','+(y+dy))?0:bw;
      return `<i style="left:${x*c}px;top:${y*c}px;width:${c}px;height:${c}px;background:${p.col};border-width:${b(0,-1)}px ${b(1,0)}px ${b(0,1)}px ${b(-1,0)}px">${k===0?`<b style="font-size:${Math.round(c*.55)}px">${p.em}</b>`:''}</i>`;}).join('');
    return el;};
  const pkPaintInfo=()=>{$('#pkInfo').textContent=LT(`트럭 ${pk.lv}번 · ${pk.W}×${pk.H}칸 · 상자 ${pk.pieces.length}개`,`Truck ${pk.lv} · ${pk.W}×${pk.H} · ${pk.pieces.length} boxes`);
    $('#pkBest').textContent=S.pack.best?LT(`지금까지 트럭 ${S.pack.best}번까지 출발`,`Shipped up to truck ${S.pack.best}`):'';
    $('#pkPrev').disabled=pk.lv<=1;$('#pkFwd').disabled=pk.lv>=(S.pack.best||0)+1;
    $('#pkPrev').setAttribute('aria-label',LT('이전 트럭','Previous truck'));$('#pkFwd').setAttribute('aria-label',LT('다음 트럭','Next truck'));
    $('#pkNext').textContent=LT('다음 트럭 ▶','Next truck ▶');};
  const pkRender=()=>{const bed=$('#pkBed'),tray=$('#pkTray'),c=pk.c;
    $('#pkTruck').style.setProperty('--c',c+'px');bed.style.width=pk.W*c+'px';bed.style.height=pk.H*c+'px';
    bed.querySelectorAll('.pkPc').forEach(e=>e.remove());tray.innerHTML='';
    for(const p of pk.pieces)if(p.x!=null){const el=pkMake(p,c);el.style.left=p.x*c+'px';el.style.top=p.y*c+'px';bed.appendChild(el);}
    for(const p of pk.order)if(p.x==null)tray.appendChild(pkMake(p,pk.t));
    tray.hidden=pk.done;$('#pkNext').hidden=!pk.done;$('#pkHint').hidden=pk.done;$('#pkReset').hidden=pk.done;pkPaintInfo();};
  /* 칸 크기: 짐칸+운전석이 화면 너비에 들어가고, 짐칸 높이가 화면의 42%(휴대폰 34%)를 넘지 않게. 아래 상자 칸은 0.7배(휴대폰 0.62배) */
  const pkFit=()=>{const aw=$('#pkRoad').clientWidth-12;if(aw<=0)return;
    pk.c=Math.max(26,Math.min(58,Math.floor(aw/(pk.W+1.9)),Math.floor(innerHeight/pcFit.z*(innerWidth<=720?.34:.42)/pk.H)));pk.t=Math.max(20,Math.round(pk.c*(innerWidth<=720?.62:.7)));pkRender();};
  window.addEventListener('resize',()=>{if(!$('#v-pack').hidden)pkFit();});
  const pkHello=()=>{$('#pkMsg').textContent=pk.lv===1?LT('상자를 끌어서 짐칸에 넣어 보세요. 톡 누르면 돌아가요.','Drag a box into the truck. Tap it to turn it.')
    :LT(`트럭 ${pk.lv}번이 왔어요. 상자 ${pk.pieces.length}개를 실어요!`,`Truck ${pk.lv} is here. Load ${pk.pieces.length} boxes!`);};
  const pkNew=(lv,come)=>{const g=pkGen(lv);Object.assign(pk,{lv,W:g.W,H:g.H,pieces:g.pieces,order:pkShuffle(g.pieces.slice()),done:false,hints:0});
    const tr=$('#pkTruck');tr.classList.remove('go');if(come){tr.classList.remove('come');void tr.offsetWidth;tr.classList.add('come');}
    pkFit();pkRender();pkHello();};
  /* 출발 연출: 화면에 트럭이 보이게 스크롤 → 0.4초 뒤 시동(부르릉 소리, 배기 연기 💨) → 달려 나감 */
  const pkDepart=()=>{const tr=$('#pkTruck'),road=$('#pkRoad'),lv=pk.lv;road.scrollIntoView({block:'nearest',behavior:'smooth'});
    setTimeout(()=>{if(pk.lv!==lv||!pk.done)return;tr.classList.remove('come');tr.classList.add('go');
      if(cAudio()){const a=cAC.currentTime;tone(70,a,.6,'sawtooth',.05,90);tone(90,a+.6,1.6,'sawtooth',.045,240);}
      for(let i=0;i<7;i++)setTimeout(()=>{if(pk.lv!==lv||!pk.done)return;const rr=pcR(road),br=pcR(tr);
        if(br.left>rr.right)return;const s=document.createElement('span');s.className='pkPuff';s.textContent='💨';s.setAttribute('aria-hidden','true');
        s.style.left=(br.left-rr.left-30)+'px';s.style.top=(br.bottom-rr.top-pk.c*.9)+'px';road.appendChild(s);setTimeout(()=>s.remove(),1000);},i*230);},400);};
  const pkCheck=()=>{if(pk.done||pk.pieces.some(p=>p.x==null))return;/* 넓이 합 = 짐칸 넓이, 겹침 없음 → 다 실으면 꽉 찬 것 */
    pk.done=true;const lv=pk.lv,nb=lv>(S.pack.best||0);S.pack.best=Math.max(S.pack.best||0,lv);S.pack.lv=lv+1;save();sfx('perfect');
    $('#pkMsg').textContent=LT(`🚚 부릉! 트럭 ${lv}번 꽉 채워서 출발!`,`🚚 Vroom! Truck ${lv} is full and on its way!`)+(pk.hints?LT(` (힌트 ${pk.hints}번)`,` (${pk.hints} hint${pk.hints>1?'s':''})`):'');
    if(nb&&lv>=5)toast(LT(`🚚 트럭 ${lv}번까지 출발! 택배 달인이에요`,`🚚 Up to truck ${lv}! Packing pro!`));
    pkRender();pkDepart();};
  const pkTap=p=>{if(pk.done)return;sfx('flip');
    if(p.x==null){p.r=(p.r+1)%4;pkRender();return;}
    p.r=(p.r+1)%4;if(!pkFits(p,p.x,p.y,pkOcc(p))){p.x=p.y=null;$('#pkMsg').textContent=LT('돌릴 자리가 없어서 아래로 뺐어요.','No room to turn it, so it went back down.');}
    pkRender();pkCheck();};
  /* 끌기: 6px 넘게 움직이면 끌기 시작. 잡은 칸이 손가락 밑에 오도록 실제 크기 상자를 띄우고, 손가락이면 조금 위로 띄워 가리지 않게.
     놓을 때 상자 왼쪽 위가 가장 가까운 칸에 맞는다 */
  let pkD=null;const pkPv=$('#pkPrevw');
  const pkSpot=d=>{const bed=$('#pkBed'),r=bed.getBoundingClientRect(),c=pk.c*pcFit.z;
    return [Math.round((d.left-r.left-bed.clientLeft*pcFit.z)/c),Math.round((d.top-r.top-bed.clientTop*pcFit.z)/c)];};
  const pkPlace=(d,e)=>{const px=pk.c*pcFit.z;d.left=e.clientX-d.gx*px;d.top=e.clientY-d.gy*px-d.lift;d.ghost.style.left=d.left+'px';d.ghost.style.top=d.top+'px';
    const [x,y]=pkSpot(d),cells=pkCells(d.p),occ=pkOcc(d.p),inBed=cells.some(([a,b])=>x+a>=0&&y+b>=0&&x+a<pk.W&&y+b<pk.H);
    if(!inBed){pkPv.hidden=true;return;}const c=pk.c;pkPv.hidden=false;pkPv.classList.toggle('no',!pkFits(d.p,x,y,occ));
    pkPv.innerHTML=cells.map(([a,b])=>`<i style="left:${(x+a)*c}px;top:${(y+b)*c}px;width:${c}px;height:${c}px"></i>`).join('');};
  $('#v-pack').addEventListener('pointerdown',e=>{const el=e.target.closest('.pkPc');if(!el||pk.done||pkD||e.button>0)return;e.preventDefault();
    const p=pk.pieces[+el.dataset.i],r=el.getBoundingClientRect(),[w,h]=pkWH(p);
    pkD={p,el,x0:e.clientX,y0:e.clientY,gx:(e.clientX-r.left)/r.width*w,gy:(e.clientY-r.top)/r.height*h,drag:false,lift:e.pointerType==='touch'?pk.c*.8:0,id:e.pointerId};});
  window.addEventListener('pointermove',e=>{const d=pkD;if(!d||e.pointerId!==d.id)return;
    if(!d.drag){if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6)return;d.drag=true;d.el.classList.add('lift');
      d.ghost=pkMake(d.p,pk.c*pcFit.z);d.ghost.classList.add('pkGhost');document.body.appendChild(d.ghost);sfx('pop');}
    e.preventDefault();pkPlace(d,e);},{passive:false});
  const pkEnd=(e,cancel)=>{const d=pkD;if(!d||e.pointerId!==d.id)return;pkD=null;pkPv.hidden=true;
    if(!d.drag){if(!cancel)pkTap(d.p);return;}d.ghost.remove();d.el.classList.remove('lift');if(cancel){pkRender();return;}
    const [x,y]=pkSpot(d),p=d.p;
    if(pkFits(p,x,y,pkOcc(p))){p.x=x;p.y=y;sfx('place');pkRender();pkCheck();return;}
    const wasIn=p.x!=null,over=pkCells(p).some(([a,b])=>x+a>=0&&y+b>=0&&x+a<pk.W&&y+b<pk.H);
    if(over){sfx('bad');$('#pkMsg').textContent=LT('거기는 자리가 모자라요. 돌려 보거나 다른 곳에 놓아 봐요.','Not enough room there. Try turning it or another spot.');}
    if(wasIn&&!over){p.x=p.y=null;}
    pkRender();};
  window.addEventListener('pointerup',e=>pkEnd(e,false));window.addEventListener('pointercancel',e=>pkEnd(e,true));
  $('#pkReset').onclick=()=>{if(pk.done)return;for(const p of pk.pieces)p.x=p.y=null;sfx('pop');pkRender();pkHello();};
  $('#pkHint').onclick=()=>{if(pk.done)return;const key=(p,x,y,cs)=>cs.map(([a,b])=>(y+b)*pk.W+x+a).sort((m,n)=>m-n).join();
    const left=pk.pieces.filter(p=>p.x==null||key(p,p.x,p.y,pkCells(p))!==key(p,p.sx,p.sy,p.base));
    const p=left.find(q=>q.x==null)||left[0];if(!p)return;p.x=p.y=null;p.r=0;
    const mine=new Set(pkCells(p).map(([a,b])=>(p.sy+b)*pk.W+p.sx+a)),occ=pkOcc(p);
    for(const q of pk.pieces)if(q.x!=null&&[...mine].some(k=>occ[k]===q.i))q.x=q.y=null;
    p.x=p.sx;p.y=p.sy;pk.hints++;sfx('bonus');$('#pkMsg').textContent=LT(`💡 ${p.em} 상자는 여기예요!`,`💡 The ${p.em} box goes here!`);pkRender();pkCheck();};
  $('#pkNext').onclick=()=>pkNew(S.pack.lv,true);
  $('#pkPrev').onclick=()=>{if(pk.lv>1){sfx('flip');pkNew(pk.lv-1,true);}};
  $('#pkFwd').onclick=()=>{if(pk.lv<(S.pack.best||0)+1){sfx('flip');pkNew(pk.lv+1,true);}};
  ENTER.pack=()=>{if(!pk.pieces.length)pkNew(S.pack.lv||1);else pkFit();};
  LANGCB.push(()=>{pkPaintInfo();if(pk.pieces.length){pkRender();if(!pk.done)pkHello();}});

