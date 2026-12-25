  /* ===== 솔캣 방 정리 =====
     캔버스 논리 크기 800×1060 (위부터 바구니, 솔캣 팔 5칸, 방). 기획과 숫자: tools/specs/room.md
     물건 it[i]={x,y,a,k,up}. 뒤 번호가 위에 놓이고, up = 나를 덮은 물건 번호들. up이 모두 치워져야 집을 수 있다.
     판 만들기(tdGen): 치우는 순서(ord)를 먼저 정하고 그 순서에 맞춰 종류를 나눠 주므로 팔에 3개 이하만 들고 끝내는 방법이 늘 있다.
     규칙(tdPut)은 누르는 순간 끝나고, 화면은 fly(날아가는 물건)와 V(바구니 줄)가 뒤따라간다. 연출이 다 끝난 뒤에 성공으로 친다 */
  S.room=Object.assign({lv:1,best:0,stars:{}},S.room||{});
  const tdCv=$('#tdCv'),tdX=tdCv.getContext('2d'),TDW=800,TDH=1060,TDY=330,TDINK='#1b1a17',TDCAP=5,TDWAIT=1.4,TDCATR=64,TDR=190;
  /* [시작 단계, 바구니 수(물건은 3배), 종류, 뭉치는 곳, 물건 지름, 답에서 팔에 드는 최소 개수, 간이 봇이 10번 중 이겨도 되는 횟수] */
  const TDLV=[[1,15,10,4,88,1,10],[2,20,14,6,88,1,9],[4,25,18,6,86,2,8],[8,28,22,6,86,2,7],[12,30,24,6,86,2,6]];
  /* ---- 물건 24가지: [이름, 영어 이름, [칠, 경로]…]. 가운데가 0, 반지름 44 안. 칠이 ''면 선만, '-'로 시작하면 테두리 없음 ---- */
  const tdO=(x,y,r,q=r)=>`M${x-r} ${y}a${r} ${q} 0 1 0 ${2*r} 0a${r} ${q} 0 1 0 ${-2*r} 0z`;
  const TDK=[
    ['양말','sock',['#f25f5c','M-16-42H14V-4C14 4 34 8 36 22 37 36 22 40 10 38-6 36-18 28-18 10z'],['#fff','M-18-42H16V-28H-18z'],['-#fff','M-15-16H12V-7H-15z']],
    ['책','book',['#3f7fd9','M-34-38H28a6 6 0 0 1 6 6V38H-28a6 6 0 0 1-6-6z'],['#fff','M-27 26H34V38H-27a6 6 0 0 1 0-12z'],['#ffd23f','M-14-24H18V-6H-14z']],
    ['공','ball',['#ff9f43',tdO(0,0,40)],['','M-40 0H40M0-40V40M-29-28Q-6 0-29 28M29-28Q6 0 29 28']],
    ['털실','yarn ball',['#ff8fc0',tdO(-2,-2,36)],['','M-30-20Q0-34 26-22M-37-4Q-4-20 33-8M-34 14Q0 0 32 8M-20 28Q4 16 24 22M28 20Q44 24 38 40']],
    ['컵','mug',['#eafaf6','M20-16h8a14 14 0 0 1 0 30h-8v-9h7a5 5 0 0 0 0-12h-7z'],['#38c6b4','M-32-30H22V26a10 10 0 0 1-10 10H-22a10 10 0 0 1-10-10z'],['-#fff','M-24-6H14V6H-24z']],
    ['장난감 블록','toy block',['#66bb5a','M-34-22L-12-38H38L20-22z'],['#4c9a43','M20-22L38-38V16L20 36z'],['#8adb7d','M-34-22H20V36H-34z'],['#fff','M-7-12L-2 2H12L1 11 5 26-7 17-19 26-15 11-26 2H-12z']],
    ['연필','pencil',['#ffcf33','M-10-28H12V22H-10z'],['#ffe3bd','M-10 22H12L1 44z'],['#1b1a17','M-3 36H5L1 44z'],['#ff8fa3','M-10-42H12V-28H-10z'],['','M1-28V22']],
    ['모자','cap',['#8b5cf6','M-34 12C-34-22-18-32 0-32S34-22 34 12z'],['#6d3fe0','M-10 12H34C44 14 46 26 38 26H-4z'],['#c9b3ff',tdO(0,-33,5)],['','M0-28V10']],
    ['물고기 인형','fish toy',['#5bc6f2','M22 0L42-22V22z'],['#5bc6f2','M-42 0C-32-28 10-32 28 0 10 32-32 28-42 0z'],['#fff',tdO(-22,-6,7)],['-#1b1a17',tdO(-23,-6,3.5)],['','M-6-16Q4 0-6 16M8-14Q16 0 8 14']],
    ['장갑','mitten',['#2fa36b','M-20 18V-14C-20-46 22-46 22-14L24-8C40-24 48-6 38 4L22 20z'],['#fff','M-24 18H26V36H-24z'],['-#c8f5dc',tdO(1,-10,8)]],
    ['칫솔','toothbrush',['#fff','M-38-24H-6V-6H-38z'],['','M-30-24V-8M-22-24V-8M-14-24V-8'],['#29d0c4','M-42-10H-2L38 6a8 8 0 0 1-4 15L-8 8H-42z']],
    ['숟가락','spoon',['#b8c2cc',tdO(0,-22,17,21)],['#b8c2cc','M-5-3H5L8 36a8 8 0 0 1-16 0z'],['-#eef3f7',tdO(-4,-26,6,9)]],
    ['바나나','banana',['#ffe14d','M-30-36C-34 10 0 34 38 24 42 22 42 16 38 14 12 14-10-6-18-38z'],['#7a5a2a','M-31-43H-17V-34H-31z'],['','M-25-30C-22 4 2 22 34 19']],
    ['사과','apple',['#d8303a','M0-22C-14-34-38-26-38 2-38 28-16 42 0 34 16 42 38 28 38 2 38-26 14-34 0-22z'],['#5fbf4a','M4-28C8-44 24-46 28-42 26-30 16-24 4-28z'],['','M0-20Q-2-32-8-38'],['-#ffb3b3',tdO(-19,-5,6,9)]],
    ['곰 인형','teddy bear',['#a8703c',tdO(-24,-26,13)],['#a8703c',tdO(24,-26,13)],['#a8703c',tdO(0,2,36,34)],['#f0cf9e',tdO(0,14,16,13)],['-#1b1a17',tdO(-14,-5,4.5)],['-#1b1a17',tdO(14,-5,4.5)],['-#1b1a17',tdO(0,9,6,4.5)]],
    ['자동차','toy car',['#e8413c','M-42 18V0C-42-8-30-8-26-8L-16-28H14L26-8C40-8 42 0 42 6V18z'],['#cfeeff','M-14-22H-2V-8H-20zM4-22H11L19-8H4z'],['#444',tdO(-22,19,11)],['#444',tdO(22,19,11)],['-#ddd',tdO(-22,19,4)],['-#ddd',tdO(22,19,4)]],
    ['우산','umbrella',['#d94fb0','M-42 4C-38-50 38-50 42 4 34-6 22-6 14 4 8-6-8-6-14 4-22-6-34-6-42 4z'],['','M-14 4Q-10-24 0-37Q10-24 14 4M0 0V30Q0 42 12 40Q19 38 18 30']],
    ['열쇠','key',['#f0b429','M-4 0H4V6H14V14H4V22H18V32H4V42H-4z'],['#f0b429',tdO(0,-18,23)],['#fff6dc',tdO(0,-20,9)]],
    ['자명종','alarm clock',['#e85d75',tdO(-22,-28,13)],['#e85d75',tdO(22,-28,13)],['','M-22 28L-32 40M22 28L32 40'],['#e85d75',tdO(0,4,34)],['#fff',tdO(0,4,25)],['','M0-12V5L12 12']],
    ['화분','flower pot',['#3da35d','M0 8C-10-12-38-14-40-28-20-34-4-20 0-6 2-30 14-44 30-42 38-24 16-6 0 8z'],['#d9723a','M-22 12H22L16 42H-16z'],['#ee8a4e','M-28 4H28V16H-28z']],
    ['운동화','sneaker',['#2e4a8f','M-40-20H-16C-8-6 6-2 26 2 40 6 42 14 42 22H-40z'],['#fff','M-42 18H43V32H-42z'],['','M-10-12L-18-2M2-5L-6 6M14 0L6 11']],
    ['오리 인형','rubber duck',['#ffe95c','M-40 6C-30 2-20 6-10 4-22-8-18-38 6-38S34-8 20 4C40 8 38 38 4 38H-14C-34 38-42 22-40 6z'],['#ff8a2a','M26-22L44-16 28-8z'],['-#1b1a17',tdO(12,-20,4.5)],['','M-22 16Q-6 30 10 16']],
    ['선물','gift box',['#ff7bac','M-34-10H34V38H-34z'],['#ff9cc3','M-40-24H40V-6H-40z'],['#fff','M-8-24H8V38H-8z'],['#fff','M0-24C-26-20-28-46-12-42-4-40 0-30 0-24 0-30 4-40 12-42 28-46 26-20 0-24z']],
    ['별 쿠션','star cushion',['#b9a4f5','M0-42Q6-42 12-16 40-18 42-10 42-4 20 10 30 36 24 40 18 42 0 26-18 42-24 40-30 36-20 10-42-4-42-10-40-18-12-16-6-42 0-42z'],['','M-12 0Q-8-6-4 0M4 0Q8-6 12 0M-6 9Q0 14 6 9']]];
  /* ---- 판 만들기 ---- */
  const tdRnd=n=>Math.floor(Math.random()*n),tdShuf=a=>{for(let i=a.length-1;i>0;i--){const j=tdRnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const tdLv=lv=>TDLV.filter(r=>r[0]<=lv).pop();
  const tdPile=(n,p,D)=>{const W=800,H=720,cs=[...Array(p)].map((_,i)=>[(i%2*2+1)*W/4+(Math.random()-.5)*130,((i>>1)*2+1)*H/p+(Math.random()-.5)*70]),it=[];
    for(let i=0;i<n;i++){let b,bs=-1e18;for(let k=0;k<12;k++){const q=cs[i%p],a=Math.random()*6.283,r=Math.sqrt(Math.random())*TDR,x=Math.min(W-50,Math.max(50,q[0]+Math.cos(a)*r)),y=Math.min(H-50,Math.max(50,q[1]+Math.sin(a)*r));
        let d=1e9;for(const t of it)d=Math.min(d,Math.hypot(t.x-x,t.y-y));const s=d>D*.42?1000-Math.abs(d-D*.5):d;if(s>bs){bs=s;b={x,y};}}it.push(b);}
    it.forEach((a,i)=>{a.up=[];a.a=(Math.random()-.5)*.9;for(let j=i+1;j<n;j++)if(Math.hypot(a.x-it[j].x,a.y-it[j].y)<D*.66)a.up.push(j);});it.forEach(a=>a.y+=TDY);return it;};
  /* 바구니에 담기: s={q 바구니 차례, nx, B 지금 바구니 셋, tr 팔}. 맞는 바구니가 없으면 false. 새 바구니가 오면 팔에 든 것도 옮긴다 */
  const tdStart=q=>({q,nx:3,B:q.slice(0,3).map(k=>({k,c:0,n:0,t:0})),tr:[]});
  const tdPut=(s,k,src,ev)=>{const j=s.B.findIndex(b=>b&&b.k===k);if(j<0)return false;const b=s.B[j];b.c++;if(ev)ev(src,b,j);
    if(b.c===3){const nb=s.B[j]=s.nx<s.q.length?{k:s.q[s.nx++],c:0,n:0,t:0}:null;if(nb&&s.V)s.V[j].push(nb);
      while(nb&&s.B[j]===nb){const e=s.tr.findIndex(o=>o.k===nb.k);if(e<0)break;tdPut(s,nb.k,s.tr.splice(e,1)[0],ev);}}return true;};
  /* 간이 봇: 바구니에 맞는 것이 보이면 그것부터, 없으면 아무거나. 끝까지 치우면 true */
  const tdEasy=(it,q)=>{const s=tdStart(q),gone=new Uint8Array(it.length),cov=it.map(a=>a.up.length),dn=it.map(()=>[]);it.forEach((a,i)=>a.up.forEach(j=>dn[j].push(i)));const f=[];cov.forEach((c,i)=>{if(!c)f.push(i);});
    while(f.length){const m=[];f.forEach((i,z)=>{if(s.B.some(b=>b&&b.k===it[i].k))m.push(z);});const z=m.length?m[tdRnd(m.length)]:tdRnd(f.length),i=f[z];f.splice(z,1);gone[i]=1;for(const j of dn[i])if(!--cov[j])f.push(j);
      if(!tdPut(s,it[i].k)){s.tr.push({k:it[i].k});if(s.tr.length>=TDCAP)return false;}}return true;};
  const tdGen=lv=>{const [,g,kn,p,D,lo,ez]=tdLv(lv),n=g*3;let best=null,bw=99,tr=0;
    for(;;){const it=tdPile(n,p,D),gone=new Set(),ord=[];while(ord.length<n){const f=[];it.forEach((a,i)=>{if(!gone.has(i)&&a.up.every(j=>gone.has(j)))f.push(i);});const i=f[tdRnd(f.length)];gone.add(i);ord.push(i);}
      const ks=tdShuf([...TDK.keys()]).slice(0,kn),q=[];for(let i=0;i<g;i++){let k;do k=i<kn?ks[i]:ks[tdRnd(kn)];while(q.slice(-3).includes(k)&&i>=kn);q.push(k);}
      const act=[];let nx=0;for(const i of ord){while(act.length<4&&nx<g)act.push({k:q[nx++],c:3});const a=act[tdRnd(act.length)];it[i].k=a.k;if(!--a.c)act.splice(act.indexOf(a),1);}
      const s=tdStart(q);let m=0;for(const i of ord){if(!tdPut(s,it[i].k))s.tr.push({k:it[i].k});m=Math.max(m,s.tr.length);}
      if(m<lo||m>3||s.tr.length)continue;
      let w=0;if(ez<10)for(let z=0;z<10;z++)if(tdEasy(it,q))w++;if(w<bw){bw=w;best={it,q,ord,D,need:m,easy:w};}if(bw<=ez||++tr>=16)return best;}};
  /* ---- 상태 ---- */
  const td={it:null,q:[],ord:[],D:88,need:0,gone:new Set(),s:null,tv:[],fly:[],undo:1,peak:0,dead:false,lost:false,won:false,stars:0,cat:{on:true,x:0,y:0,fx:0,fy:0,t:1},clock:0,wt:0,shake:-1,sh:0,cur:null,note:''};
  const tdLeft=()=>td.it.length-td.gone.size;
  const tdUnderCat=a=>td.cat.on&&Math.hypot(a.x-td.cat.x,a.y-td.cat.y)<TDCATR;
  const tdFree=i=>!td.gone.has(i)&&!tdUnderCat(td.it[i])&&td.it[i].up.every(j=>td.gone.has(j));
  /* 솔캣이 옮겨 갈 곳: 남은 물건 위, 지금 자리에서 먼 곳. 거의 다 치우면 창턱으로 간다 */
  const tdHop=()=>{const c=td.cat;c.fx=c.x;c.fy=c.y;c.t=0;const r=td.it.filter((_,i)=>!td.gone.has(i));if(r.length<=6){c.on=false;c.x=700;c.y=316;return;}
    const far=r.filter(a=>Math.hypot(a.x-c.x,a.y-c.y)>200),a=(far.length?far:r)[tdRnd((far.length?far:r).length)];c.on=true;c.x=Math.max(90,Math.min(TDW-90,a.x));c.y=a.y;};
  const tdReset=()=>{td.gone.clear();td.s=tdStart(td.q);td.s.V=td.s.B.map(b=>[b]);td.tv=[];td.fly=[];td.undo=1;td.peak=0;td.dead=td.lost=td.won=false;td.stars=0;td.wt=0;td.cur=null;td.note='';td.shake=-1;td.cat.on=true;td.cat.x=400;td.cat.y=TDY+360;tdHop();td.cat.t=1;};
  const tdNew=()=>{Object.assign(td,tdGen(S.room.lv));tdBg=null;tdReset();};
  const tdBusy=()=>td.fly.length>0||td.s.V.some(v=>v.length&&v[0].n>=3);
  const tdPick=i=>{if(td.won||td.dead||td.gone.has(i))return;const a=td.it[i];
    if(!tdFree(i)){td.shake=i;td.sh=.35;td.note=tdUnderCat(a)?'cat':'under';if(cAudio())tone(240,cAC.currentTime,.12,'sine',.14,190);tdPaint();return;}
    td.gone.add(i);td.note='';sfx('flip');const src={k:a.k,i,x:a.x,y:a.y,a:a.a};
    const ev=(o,b,j)=>td.fly.push({o,b,j,t:-1});
    if(!tdPut(td.s,a.k,src,ev)){td.s.tr.push(src);td.tv.push(src);td.fly.push({o:src,b:null,t:-1});td.peak=Math.max(td.peak,td.s.tr.length);if(td.s.tr.length>=TDCAP)td.dead=true;}
    if(td.cat.on&&tdLeft()<=6)tdHop();tdPaint();};
  const tdPet=()=>{if(td.won||td.dead||!td.cat.on||td.cat.t<1)return;td.note='';if(cAudio()){tone(620,cAC.currentTime,.12,'sine',.12,880);}tdHop();tdPaint();};
  const tdUndo=()=>{if(td.won||!td.undo||!td.s.tr.length)return;const e=td.s.tr.pop();td.tv=td.tv.filter(o=>o!==e);td.fly=td.fly.filter(f=>f.o!==e);td.gone.delete(e.i);td.undo=0;td.dead=td.lost=false;td.note='';sfx('place');tdPaint();};
  const tdWin=()=>{const lv=S.room.lv;td.won=true;td.wt=0;td.stars=td.peak<=1?3:td.peak<=3?2:1;S.room.stars[lv]=Math.max(S.room.stars[lv]||0,td.stars);
    if(lv>S.room.best){S.room.best=lv;toast(LT(`🧺 ${lv}단계 방을 다 치웠어요!`,`🧺 Room ${lv} is all tidy!`));}S.room.lv=lv+1;save();sfx('perfect');tdPaint();};
  const tdGo=lv=>{S.room.lv=lv;save();tdNew();tdPaint();};
  const tdName=k=>LT(TDK[k][0],TDK[k][1]);
  const tdPaint=()=>{const T=S.room,lv=td.won?T.lv-1:T.lv;$('#tdScore').textContent=lv;$('#tdBestLine').textContent=T.best?LT(`최고 ${T.best}단계까지 치웠어요`,`Best: ${T.best} cleared`):'';
    const want=td.s.B.filter(Boolean).map(b=>tdName(b.k)).join(', ');
    $('#tdMsg').textContent=td.won?LT(`방이 깨끗해졌어요! 팔에 가장 많이 든 게 ${td.peak}개라서 별 ${td.stars}개예요.`,`All tidy! You held ${td.peak} at most, so ${td.stars} ${td.stars===1?'star':'stars'}.`)
      :td.dead?(td.undo?LT('팔이 꽉 차서 와르르! 되돌리기를 쓰면 이어서 할 수 있어요.','Arms full, crash! Undo lets you keep going.'):LT('팔이 꽉 차서 와르르! 같은 방을 다시 치워 봐요.','Arms full, crash! Try the same room again.'))
      :td.note==='under'?LT('다른 물건에 덮여 있어요. 위에 있는 것부터 치워요.','Something is on top of it. Clear that first.')
      :td.note==='cat'?LT('솔캣이 누워 있어요. 쓰다듬으면 비켜 줘요.','Solcat is lying on it. Pet Solcat to move.')
      :LT(`남은 물건 ${tdLeft()}개 · 찾는 물건: ${want}`,`${tdLeft()} left · Looking for: ${want}`);
    $('#tdUndoT').textContent=td.undo?LT('되돌리기 1번','1 undo'):LT('되돌리기 끝','No undo left');$('#tdUndo').disabled=!td.undo||td.won||!td.s.tr.length;
    $('#tdRetry').textContent=td.won?LT('다음 단계','Next stage'):LT('처음부터','Start over');$('#tdRetry').classList.toggle('go',td.won||td.dead);
    $('#tdPrev').disabled=T.lv<=1;$('#tdNext').disabled=T.lv>T.best;
    tdCv.setAttribute('aria-label',LT(`${lv}단계 방. 물건 ${td.it.length}개 중 ${tdLeft()}개 남음. 찾는 물건: ${want}`,`Room ${lv}. ${tdLeft()} of ${td.it.length} things left. Looking for: ${want}`));};
  LANGCB.push(()=>{if(td.it)tdPaint();});
  /* ---- 소리: 바구니가 찰 때 오르골 한 음씩 올라간다 ---- */
  const TDNOTE=[523.25,587.33,659.25,783.99,880];
  const tdDing=i=>{if(!cAudio())return;const t=cAC.currentTime,f=TDNOTE[i%5]*(i%10>4?2:1);for(const [m,a,d] of [[1,.2,.3],[3,.032,.1],[5.4,.01,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  /* ---- 그리기 ---- */
  const TDDPR=()=>Math.min(3,window.devicePixelRatio||1);let tdBg=null,tdSp=null,tdSpK='';
  const tdFit=()=>{const r=tdCv.getBoundingClientRect();if(!r.width)return;const d=TDDPR();tdCv.width=Math.round(r.width*d);tdCv.height=Math.round(r.height*d);tdX.setTransform(tdCv.width/TDW,0,0,tdCv.height/TDH,0,0);tdBg=null;};
  window.addEventListener('resize',tdFit);
  /* 물건 그림을 밝은 것·덮인 것(어둡게) 두 벌 미리 그려 둔다 */
  const tdSprites=()=>{const sc=tdCv.width/TDW*td.D/92,key=sc.toFixed(3);if(tdSp&&tdSpK===key)return;tdSpK=key;tdSp=TDK.map(k=>{const ps=k.slice(2).map(([f,d])=>[f,new Path2D(d)]);return [0,1].map(dim=>{const c=document.createElement('canvas'),n=c.width=c.height=Math.max(8,Math.ceil(112*sc)),x=c.getContext('2d');
      x.setTransform(sc,0,0,sc,n/2,n/2);x.lineJoin=x.lineCap='round';x.lineWidth=5;x.save();x.translate(2,5);x.strokeStyle=x.fillStyle='rgba(30,15,40,.26)';for(const [f,p] of ps.slice(0,3))if(f&&f[0]!=='-')x.fill(p);x.restore();
      x.strokeStyle=TDINK;for(const [f,p] of ps){if(f){x.fillStyle=f.replace('-','');x.fill(p);}if(f[0]!=='-')x.stroke(p);}
      if(dim){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(45,28,70,.36)';x.fillRect(-56,-56,112,112);}return c;});});};
  const tdItem=(x,k,px,py,a,s,dim)=>{const w=112*td.D/92*s;x.save();x.translate(px,py);x.rotate(a);x.drawImage(tdSp[k][dim?1:0],-w/2,-w/2,w,w);x.restore();};
  /* 방 4가지. 가구는 흐린 색과 옅은 선으로 그려서 집는 물건과 헷갈리지 않게 */
  const TDROOM=[{w:'#c7dcef',f:'#ecd8b4',l:'#dcc49a',r:'#f3c6d2',b:'#e9b9c6'},{w:'#fbe6c6',f:'#f3ede0',l:'#ddd2be',r:'#cfe5c8',b:'#c4dcbd'},{w:'#d8edc9',f:'#f1dcc0',l:'#e0c8a6',r:'#c9dcf5',b:'#b8cfec'},{w:'#cdeaf0',f:'#e4eef2',l:'#c9dbe2',r:'#f8e3a8',b:'#eed592'}];
  const tdRoom=(x,th)=>{const P=TDROOM[th],line='rgba(70,45,40,.38)';x.fillStyle=P.w;x.fillRect(0,262,TDW,180);x.fillStyle=P.f;x.fillRect(0,440,TDW,TDH-440);x.strokeStyle=P.l;x.lineWidth=3;
    if(th%2){for(let i=-8;i<18;i++){x.beginPath();x.moveTo(400+(i-5)*90,440);x.lineTo(400+(i-5)*150,TDH);x.stroke();}for(const y of [500,575,665,770,890,1020]){x.beginPath();x.moveTo(0,y);x.lineTo(TDW,y);x.stroke();}}
    else for(const [i,y] of [480,530,590,660,740,830,930,1040].entries()){x.beginPath();x.moveTo(0,y);x.lineTo(TDW,y);x.stroke();for(let k=0;k<3;k++){const a=(k*290+i*130)%800;x.beginPath();x.moveTo(a,y);x.lineTo(a,y+[50,60,70,80,90,100,110,20][i]);x.stroke();}}
    x.fillStyle='#fff';x.fillRect(0,432,TDW,14);x.strokeStyle=line;x.lineWidth=4;x.lineJoin='round';
    const pg=(c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill();x.stroke();};
    /* 비스듬한 상자: 앞면 (X,Y,w,h), 뒤로 d만큼 */
    const bx=(X,Y,w,h,d,c,t,s)=>{pg(t,[X,Y],[X+d*.5,Y-d],[X+w+d*.5,Y-d],[X+w,Y]);pg(s,[X+w,Y],[X+w+d*.5,Y-d],[X+w+d*.5,Y+h-d],[X+w,Y+h]);pg(c,[X,Y],[X+w,Y],[X+w,Y+h],[X,Y+h]);};
    const rr=(c,X,Y,w,h,r)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill();x.stroke();};
    const el=(c,X,Y,a,b)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,0,0,7);x.fill();x.stroke();};
    el(P.r,400,790,270,150);el(P.b,400,790,215,112);
    rr('#fff',610,276,170,112,8);rr('#a9d8f5',620,286,72,92,4);rr('#a9d8f5',698,286,72,92,4);rr('#fff',600,384,190,16,6);
    if(th===0){bx(30,560,250,90,170,'#d9b48c','#fbf4ea','#c49d74');pg('#a9c4e8',[30,560],[85,450],[335,450],[280,560]);rr('#fff',130,404,130,44,18);bx(570,560,190,110,70,'#d9b48c','#e9cba6','#c49d74');for(const a of [582,672]){rr('#e3c39b',a,574,78,82,6);el('#fff6e6',a+39,615,7,7);}rr('#e9cba6',360,290,170,18,4);rr('#e9cba6',360,360,170,18,4);}
    if(th===1){bx(20,450,520,90,60,'#e8c79e','#f7ead6','#cfa878');for(const a of [40,170,300,430])rr('#f1d8b4',a,466,100,62,6);rr('#dfe7ea',60,280,130,76,8);rr('#dfe7ea',210,280,130,76,8);el('#c9d3d8',400,418,60,14);bx(560,640,190,60,90,'#d9b48c','#f0d9b8','#c49d74');rr('#c49d74',574,700,18,80,4);rr('#c49d74',718,700,18,80,4);}
    if(th===2){pg('#f7c6a4',[60,620],[180,350],[300,620]);pg('#fff1df',[140,620],[180,430],[220,620]);bx(540,540,210,110,70,'#a9d3c3','#c6e6da','#8fbfae');rr('#c6e6da',580,570,130,20,8);for(const [i,c] of ['#f3b3b3','#f5dc9a','#b5d6f2','#c9e6b5'].entries())rr(c,340+i*56,300+(i%2)*14,46,46,8);rr('#e0c8a6',330,362,240,14,4);}
    if(th===3){bx(40,520,300,120,110,'#f7fbfc','#bfe6ef','#d9e6ea');el('#dff5fa',215,466,130,30);rr('#dff0f4',400,284,120,110,56);bx(390,450,150,80,50,'#e8c79e','#f7fbfc','#cfa878');el('#dff5fa',478,426,50,12);rr('#f3c6d2',606,430,120,60,8);}
  };
  const tdStar=(x,cx,cy,r,fill)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.46:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=4;x.lineJoin='round';x.strokeStyle=TDINK;x.stroke();};
  /* 엎드린 솔캣 */
  const tdCat=(x,cx,cy,s)=>{const c=td.clock,b=Math.sin(c*2.2)*2;x.save();x.translate(cx,cy);x.scale(s,s);x.lineWidth=5;x.lineJoin=x.lineCap='round';x.strokeStyle=TDINK;x.fillStyle='rgba(30,15,40,.25)';x.beginPath();x.ellipse(4,40,84,18,0,0,7);x.fill();
    x.lineWidth=20;x.beginPath();x.moveTo(62,26);x.quadraticCurveTo(100,20,88+Math.sin(c*2)*8,-18);x.stroke();x.strokeStyle='#ffb347';x.lineWidth=11;x.stroke();x.strokeStyle=TDINK;x.lineWidth=5;
    x.fillStyle='#ffb347';x.beginPath();x.ellipse(18,12-b/2,64,34+b/2,0,0,7);x.fill();x.stroke();x.strokeStyle='#e07b1a';for(const a of [18,36,54]){x.beginPath();x.moveTo(a,-16);x.quadraticCurveTo(a+5,-6,a+1,3);x.stroke();}x.strokeStyle=TDINK;
    for(const a of [-52,-10]){x.beginPath();x.ellipse(a,40,17,10,0,0,7);x.fill();x.stroke();}
    x.translate(-34,2+b);for(const k of [-1,1]){x.beginPath();x.moveTo(k*33,-14);x.lineTo(k*36,-46);x.lineTo(k*9,-33);x.closePath();x.fill();x.stroke();}x.beginPath();x.ellipse(0,0,41,35,0,0,7);x.fill();x.stroke();
    if(td.won||td.cat.t<1){x.fillStyle=TDINK;for(const k of [-1,1]){x.beginPath();x.arc(k*15,-3,4.5,0,7);x.fill();}}else for(const k of [-1,1]){x.beginPath();x.moveTo(k*15-7,-3);x.quadraticCurveTo(k*15,4,k*15+7,-3);x.stroke();}
    x.fillStyle='#ff8f8f';for(const k of [-1,1]){x.beginPath();x.arc(k*27,9,5.5,0,7);x.fill();}x.lineWidth=4;x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(-4,15,0,10);x.quadraticCurveTo(4,15,8,10);x.stroke();x.restore();};
  const TDBSK=new Path2D('M6 26H242L224 120Q222 130 210 130H38Q26 130 24 120z');
  const tdBX=j=>16+j*260,tdArm=i=>[222+i*89,206];
  const tdBasket=(x,j)=>{const v=td.s.V[j],b=v[0],X=tdBX(j),done=b&&b.n>=3?b.t:0,Y=14-done*done*900;if(!b){x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.roundRect(X,14,248,132,20);x.fill();return;}
    x.save();x.translate(X,Y);x.lineWidth=5;x.lineJoin='round';x.strokeStyle=TDINK;x.fillStyle='#e2a862';x.fill(TDBSK);x.save();x.clip(TDBSK);x.strokeStyle='rgba(120,70,20,.35)';x.lineWidth=4;for(const y of [58,84,110]){x.beginPath();x.moveTo(0,y);x.lineTo(248,y);x.stroke();}for(let i=0;i<9;i++){x.beginPath();x.moveTo(i*31,26);x.lineTo(i*29+8,130);x.stroke();}x.restore();x.stroke(TDBSK);
    x.fillStyle='#f0c184';x.beginPath();x.roundRect(0,8,248,26,12);x.fill();x.stroke();x.fillStyle='#fffaf0';x.beginPath();x.roundRect(28,20,98,98,18);x.fill();x.stroke();tdItem(x,b.k,77,69,0,.94);
    for(let i=0;i<3;i++){const on=i<b.n;x.fillStyle=on?'#7fd957':'#fff';x.beginPath();x.arc(149+i*30,78,on?13:11,0,7);x.fill();x.lineWidth=4;x.stroke();if(on){x.beginPath();x.moveTo(143+i*30,78);x.lineTo(148+i*30,83);x.lineTo(155+i*30,72);x.stroke();}}x.restore();};
  const tdDraw=()=>{const x=tdX;tdSprites();x.globalAlpha=1;
    if(!tdBg){tdBg=document.createElement('canvas');tdBg.width=tdCv.width;tdBg.height=tdCv.height;const c=tdBg.getContext('2d');c.setTransform(tdCv.width/TDW,0,0,tdCv.height/TDH,0,0);c.fillStyle='#8fc7b5';c.fillRect(0,0,TDW,TDH);tdRoom(c,((td.won?S.room.lv-1:S.room.lv)-1)%4);}
    x.drawImage(tdBg,0,0,TDW,TDH);
    /* 솔캣 팔 5칸 */
    x.lineWidth=5;x.strokeStyle=TDINK;x.lineJoin='round';const hot=td.s.tr.length>=4&&!td.won;x.fillStyle=hot&&Math.sin(td.clock*8)>0?'#ff9a7a':'#ffb347';x.beginPath();x.roundRect(120,158,560,96,44);x.fill();x.stroke();
    for(let i=0;i<5;i++){const [a,b]=tdArm(i);x.fillStyle='#fff3dc';x.beginPath();x.roundRect(a-40,b-38,80,76,18);x.fill();x.lineWidth=4;x.stroke();}
    x.fillStyle='#ff9eb5';for(const [a,b,r] of [[154,214,9],[143,197,5],[154,191,5],[165,197,5]]){x.beginPath();x.arc(a,b,r,0,7);x.fill();}
    for(let j=0;j<3;j++)tdBasket(x,j);
    /* 물건: 번호 순서 = 아래부터 */
    td.it.forEach((a,i)=>{if(td.gone.has(i))return;const cov=!a.up.every(j=>td.gone.has(j)),sx=i===td.shake&&td.sh>0?Math.sin(td.sh*60)*6:0;tdItem(x,a.k,a.x+sx,a.y,a.a,1,cov);});
    const c=td.cat,e=Math.min(1,c.t);if(td.won)tdCat(x,400,770,1.5);else{const u=e<1?e*e*(3-2*e):1;tdCat(x,c.fx+(c.x-c.fx)*u,c.fy+(c.y-c.fy)*u-Math.sin(u*Math.PI)*110,c.on?1:.8+.2*(1-u));}
    if(td.cur){const [px,py]=td.cur==='cat'?[c.x,c.y]:[td.it[td.cur-1].x,td.it[td.cur-1].y];x.strokeStyle='#fff';x.lineWidth=12;x.beginPath();x.arc(px,py,54,0,7);x.stroke();x.strokeStyle='#e63946';x.lineWidth=6;x.stroke();}
    /* 팔에 든 것과 날아가는 것 */
    td.tv.forEach((o,i)=>{if(!o.held)return;const [a,b]=tdArm(Math.min(4,i));tdItem(x,o.k,a,b,0,.74);});
    for(const f of td.fly){const t=Math.max(0,Math.min(1,f.t/.3)),o=f.o;if(f.t<0&&o.held)continue;const [a,b]=f.b?[tdBX(f.j)+77,83]:tdArm(Math.min(4,Math.max(0,td.tv.indexOf(o)))),u=t*(2-t),z=f.b?1:1-.26*u;tdItem(x,o.k,o.x+(a-o.x)*u,o.y+(b-o.y)*u-Math.sin(t*Math.PI)*40,o.a*(1-u),z*(1+Math.sin(t*Math.PI)*.2));}
    /* 치운 방을 먼저 보여 주고 TDWAIT 뒤에 별 */
    const card=(a,h)=>{x.globalAlpha=a;x.fillStyle='rgba(40,25,50,.86)';x.beginPath();x.roundRect(130,440,540,h,28);x.fill();x.strokeStyle='#ffe45c';x.lineWidth=5;x.stroke();x.font='36px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';};
    if(td.won&&td.wt>TDWAIT){const w=td.wt-TDWAIT;card(Math.min(1,w/.4),210);for(let i=0;i<3;i++)tdStar(x,290+i*110,520,44,i<td.stars&&w>.3+i*.25?'#ffd23f':'#6b5a78');x.fillStyle='#fff';x.fillText(LT('누르면 다음 단계로 가요','Tap for the next stage'),400,612);}
    else if(td.lost){card(Math.min(1,td.wt/.3),170);x.font='54px Jua,sans-serif';x.fillText(LT('와르르!','Crash!'),400,496);x.font='32px Jua,sans-serif';x.fillText(LT('누르면 같은 방을 다시 해요','Tap to try the same room again'),400,562);}
    x.globalAlpha=1;};
  /* ---- 한 프레임 ---- */
  let tdPrevT=0,tdFull=0;
  const tdStep=dt=>{td.clock+=dt;td.sh=Math.max(0,td.sh-dt);if(td.cat.t<1)td.cat.t=Math.min(1,td.cat.t+dt/.45);if(td.won){td.wt+=dt;return;}
    for(const v of td.s.V)if(v.length&&v[0].n>=3){v[0].t+=dt;if(v[0].t>.4)v.shift();}
    for(const f of [...td.fly]){const o=f.o;
      if(f.t<0){if(f.b){if(td.s.V[f.j][0]!==f.b||td.fly.some(g=>g!==f&&g.o===o&&!g.b))continue;const i=td.tv.indexOf(o);if(i>=0){[o.x,o.y]=tdArm(Math.min(4,i));o.a=0;td.tv.splice(i,1);o.held=false;}}f.t=0;}
      f.t+=dt;if(f.t<.3)continue;td.fly.splice(td.fly.indexOf(f),1);if(f.b){f.b.n++;if(f.b.n===3)tdDing(tdFull++);else sfx('place');}else{o.held=true;sfx('plop');}}
    if(tdBusy())return;if(td.dead){if(!td.lost){td.lost=true;td.wt=0;sfx('end');tdPaint();}td.wt+=dt;}else if(td.gone.size===td.it.length)tdWin();};
  const tdLoop=ts=>{requestAnimationFrame(tdLoop);if($('#v-room').hidden||!td.it){tdPrevT=0;return;}
    if(Math.abs(tdCv.getBoundingClientRect().width*TDDPR()-tdCv.width)>2)tdFit();
    const dt=Math.max(0,Math.min(.04,tdPrevT?(ts-tdPrevT)/1000:0));tdPrevT=ts;tdStep(dt);tdDraw();};
  requestAnimationFrame(tdLoop);
  /* ---- 입력 ---- */
  const tdNextNew=()=>{tdNew();tdPaint();};
  const tdEnd=()=>{if(td.won){if(td.wt>TDWAIT+.4)tdNextNew();return true;}if(td.dead){if(td.lost&&td.wt>.6){tdReset();tdPaint();}return true;}return false;};
  /* 누른 곳: 솔캣 → 손가락 바로 밑에서 맨 위 물건 → 조금 빗나갔으면 가장 가까운 집을 수 있는 물건 */
  const tdAt=(px,py)=>{const c=td.cat;if(c.on&&((px-c.x)/82)**2+((py-c.y-2)/50)**2<1)return 'cat';let top=-1,near=-1,nd=td.D*.62;td.it.forEach((a,i)=>{if(td.gone.has(i))return;const d=Math.hypot(px-a.x,py-a.y);if(d<td.D*.42)top=i;if(d<nd&&tdFree(i)){nd=d;near=i;}});return top>=0?top:near;};
  tdCv.addEventListener('pointerdown',e=>{e.preventDefault();cAudio();if(tdEnd())return;const b=tdCv.getBoundingClientRect(),h=tdAt((e.clientX-b.left)/b.width*TDW,(e.clientY-b.top)/b.height*TDH);td.cur=null;if(h==='cat')tdPet();else if(h>=0)tdPick(h);});
  tdCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 키보드: td.cur = 물건 번호+1 또는 'cat'. 누른 쪽에서 가장 가까운 것으로 */
  window.addEventListener('keydown',e=>{if($('#v-room').hidden||!td.it||e.target.tagName==='INPUT')return;const k={ArrowDown:[0,1],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowLeft:[-1,0]}[e.key];
    if(k){e.preventDefault();if(td.won||td.dead)return;const L=td.it.map((a,i)=>[a.x,a.y,i+1]).filter(a=>tdFree(a[2]-1));if(td.cat.on)L.push([td.cat.x,td.cat.y,'cat']);const c=td.cur&&L.find(a=>a[2]===td.cur)||td.lastCur||[400,700];let b=null,bs=1e9;
      for(const a of L){const dx=a[0]-c[0],dy=a[1]-c[1],m=dx*k[0]+dy*k[1];if(m<4)continue;const s=m+Math.abs(dx*k[1]+dy*k[0])*2;if(s<bs){bs=s;b=a;}}if(!b&&!td.cur)b=L[0];if(b){td.cur=b[2];td.lastCur=b;}}
    else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();if(e.repeat||tdEnd()||!td.cur)return;const c=td.cur;td.cur=null;if(c==='cat')tdPet();else tdPick(c-1);}});
  $('#tdUndo').onclick=()=>{tdUndo();$('#tdUndo').blur();};
  $('#tdRetry').onclick=()=>{if(td.won)tdNextNew();else{tdReset();tdPaint();}$('#tdRetry').blur();};
  $('#tdFresh').onclick=()=>{if(td.won)S.room.lv--;tdNew();tdPaint();$('#tdFresh').blur();};
  $('#tdReset').onclick=()=>{tdGo(1);$('#tdReset').blur();};
  $('#tdPrev').onclick=()=>{if(S.room.lv>1)tdGo(S.room.lv-1);$('#tdPrev').blur();};
  $('#tdNext').onclick=()=>{if(S.room.lv<=S.room.best)tdGo(S.room.lv+1);$('#tdNext').blur();};
  ENTER.room=()=>{if(!td.it||td.won)tdNew();tdFit();tdPaint();};
