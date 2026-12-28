  /* ===== 솔캣 털실 풀기 =====
     캔버스 논리 크기 800×1074: 위 104는 솔캣과 남은 횟수, 가운데 담요(24×26코, 한 코 32), 아래는 색실 공. 기획과 숫자: tools/specs/yarn.md
     담요 = 조각들의 그래프. s[i] = 조각 i의 남은 겹(0이면 다 풀림). 두 겹 조각은 col[i]가 겉, und[i]가 속 색(단추 색).
     색 k를 고르면(ynPull) 풀린 자리에 닿은 k색 조각과, 거기서 이어진 k색 조각이 모두 한 겹씩 풀린다.
     판 만들기(ynGen): 그림(YNPIC)의 영역 안에서 조각을 나누고 색을 칠한 뒤 ynSolve가 찾은 답의 횟수를 기준(par)으로 쓴다.
     규칙은 누르는 순간 끝나고 화면(yn.an, 담요 그림 ynB)이 뒤따라간다. 코가 다 풀린 뒤에 성공으로 친다 */
  S.yarn=Object.assign({lv:1,best:0,stars:{}},S.yarn||{});
  const ynCv=$('#ynCv'),ynX=ynCv.getContext('2d'),YNW=800,YNH=1074,YNC=24,YNR=26,YNQ=32,YNL=16,YNTOP=104,YNBY=1008,YNINK='#1b1a17',YNWAIT=1,YNUNDO=3;
  /* [시작 단계, 조각, 색, 두 겹 조각, 여유 횟수, 기준 횟수 하한(이보다 짧게 끝나는 쉬운 판은 버림)] */
  const YNLV=[[1,70,4,0,2,9],[2,85,5,0,3,12],[4,95,5,8,3,13],[8,115,6,12,2,14],[12,130,6,18,4,17]];
  const YNCOL=['#ef4f55','#ffcf3a','#3f86e8','#3fae6b','#fff3dc','#8257c9'],YNDK=['#b52c38','#d99a10','#2459ad','#227a45','#d8bf95','#573391'];
  /* 그림: 24×26칸 좌표의 길. a = 영역 [길, 어울리는 색 자리들], d = 수놓은 선, f = 수놓은 점. c = 색 자리 → YNCOL 번호 */
  const ynE=(x,y,a,b=a)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`;
  const YNPIC=[
    {c:[1,0,4,2,3,5],a:[['M5 9L5 2.5L10 5.4Q12 5 14 5.4L19 2.5L19 9Q22 12 21 17Q19 23 12 23Q5 23 3 17Q2 12 5 9Z',[0,1]],[ynE(12,18,5,3.4),[2,0]]],d:['M12 17.6Q11.8 19.4 9.8 19.2M12 17.6Q12.2 19.4 14.2 19.2','M4.5 15L1.5 14.3M4.6 17L1.6 17.6M19.5 15L22.5 14.3M19.4 17L22.4 17.6','M10.2 6.5L10.4 8.6M12 6.2L12 8.8M13.8 6.5L13.6 8.6'],f:[ynE(8,13,.95,1.2),ynE(16,13,.95,1.2),ynE(12,17,.8,.55)]},
    {c:[0,1,4,2,3,5],a:[['M17 13L22.6 7.5Q21 13 22.6 18.5Z',[1,0]],['M7 8Q10 2.5 14.5 7.5L14 9L7 9Z',[1,2]],[ynE(10.2,13.3,8.6,6),[0,1,2]]],d:['M6.6 8.4Q9.4 13 6.6 18.2','M11 11Q12.4 12.4 11 13.8M14 11Q15.4 12.4 14 13.8M12.5 14.5Q13.9 15.9 12.5 17.3','M1.8 15.4Q3 16 4 15.2'],f:[ynE(4.7,11.6,.95)]},
    {c:[0,4,1,3,2,5],a:[['M8 15Q8.5 20 6.6 24Q12 25.4 17.4 24Q15.5 20 16 15Z',[1,2]],['M2 13.6Q2 2.6 12 2.6Q22 2.6 22 13.6Q17 16.4 12 16.4Q7 16.4 2 13.6Z',[0,2]],[ynE(6.8,9.8,1.9,2.1),[1]],[ynE(13,6.6,2.3,1.9),[1]],[ynE(17.8,11.3,1.7,1.9),[1]]],d:['M10.8 21.2Q12 22.4 13.2 21.2'],f:[ynE(10,19.4,.6,.8),ynE(14,19.4,.6,.8)]},
    {c:[4,2,0,3,5,1],a:[[ynE(12,18.6,7.6,6.3),[0,1]],[ynE(12,9,5.4,5.2),[0,1]],['M7.4 5.4L7.8 .8L16.2 .8L16.6 5.4Z',[2]],['M7 12.4Q12 15 17 12.4L17.6 14.6Q12 17 6.4 14.6Z',[2,3]]],d:['M4.6 17L1 13.6M2.6 15.2L2.4 12.8M19.4 17L23 13.6M21.4 15.2L21.6 12.8','M10 11.4Q12 12.8 14 11.4'],f:[ynE(10,8.4,.7),ynE(14,8.4,.7),ynE(12,18.2,.6),ynE(12,21.4,.6)]},
    {c:[2,4,0,1,5,3],a:[['M18 11Q23.4 10.6 23 15Q22.4 19.4 17 19L17.4 16.6Q20.2 16.8 20.5 14.9Q20.6 13.2 18 13.6Z',[0]],['M3.4 9.6L18.6 9.6Q18.6 19.6 14.6 21.6L7.4 21.6Q3.4 19.6 3.4 9.6Z',[0,1]],['M1.6 21.6L20.4 21.6Q17.6 24.4 11 24.4Q4.4 24.4 1.6 21.6Z',[1,2]],['M11 18.6Q6.6 15.6 7.6 13.4Q9.2 11.6 11 13.8Q12.8 11.6 14.4 13.4Q15.4 15.6 11 18.6Z',[2]]],d:['M7.4 7.6Q5.8 5.8 7.4 4.2Q9 2.6 7.4 1.2','M11 7.6Q9.4 5.8 11 4.2Q12.6 2.6 11 1.2','M14.6 7.6Q13 5.8 14.6 4.2Q16.2 2.6 14.6 1.2'],f:[]},
    {c:[4,0,1,2,3,5],a:[['M11 1.6L11 15.4L2.8 15.4Q5.4 7.6 11 1.6Z',[0,1]],['M13 4.4L13 15.4L21.2 15.4Q18.6 8.4 13 4.4Z',[0,2]],['M2.4 16.6L21.6 16.6Q20 22.4 16.4 22.8L7.6 22.8Q4 22.4 2.4 16.6Z',[1,2]]],d:['M12 1.2L12 16.6','M0 22.6Q2 21 4 22.6T8 22.6T12 22.6T16 22.6T20 22.6T24 22.6','M0 24.6Q2 23 4 24.6T8 24.6T12 24.6T16 24.6T20 24.6T24 24.6'],f:[ynE(8,19.4,.8),ynE(12,19.4,.8),ynE(16,19.4,.8)]},
    {c:[3,1,0,4,5,2],a:[['M9 13.6L6.4 13.6Q3 13.6 3 10.4L3 8.2Q3 6.6 4.7 6.6Q6.4 6.6 6.4 8.2L6.4 10.4L9 10.4Z',[0,1]],['M15 12L17.6 12L17.6 7.4Q17.6 5.8 19.3 5.8Q21 5.8 21 7.4L21 12.4Q21 15.4 17.8 15.4L15 15.4Z',[0,1]],['M8.4 19L8.4 6.4Q8.4 2.4 12 2.4Q15.6 2.4 15.6 6.4L15.6 19Z',[0,1]],['M5.6 18.4L18.4 18.4L16.8 25L7.2 25Z',[2,1]]],d:['M5.9 20.6L18.1 20.6','M10.8 14.6Q12 15.8 13.2 14.6','M10.6 5.2L10.6 7.4M13.4 7L13.4 9.2M10.6 9L10.6 10.4'],f:[ynE(10.2,12.6,.65,.8),ynE(13.8,12.6,.65,.8)]},
    {c:[1,0,4,5,2,3],a:[[ynE(19.6,4.2,2.9),[0]],['M4.6 13L19.4 13L19.4 25L4.6 25Z',[2,0]],['M2.2 14.2L12 5L21.8 14.2Z',[1]],['M10.2 18.6L13.8 18.6L13.8 25L10.2 25Z',[1]]],d:['M6 16.6L8.8 16.6L8.8 19.4L6 19.4ZM7.4 16.6L7.4 19.4M6 18L8.8 18M15.2 16.6L18 16.6L18 19.4L15.2 19.4ZM16.6 16.6L16.6 19.4M15.2 18L18 18','M4 3L4 6M2.5 4.5L5.5 4.5M9 1.4L9 3.4M8 2.4L10 2.4'],f:[ynE(13,22,.35),ynE(12,10.8,.9)]}];
  const ynRnd=n=>Math.floor(Math.random()*n),ynShuf=a=>{for(let i=a.length-1;i>0;i--){const j=ynRnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const ynLv=lv=>YNLV.filter(r=>r[0]<=lv).pop();
  const YNNB=[...Array(YNC*YNR).keys()].map(k=>{const c=k%YNC,r=Math.floor(k/YNC);return [r?k-YNC:-1,c<YNC-1?k+1:-1,r<YNR-1?k+YNC:-1,c?k-1:-1];});
  /* ---- 규칙 ---- */
  const ynTop=(B,s,i)=>s[i]===0?-1:s[i]===1&&B.und[i]>=0?B.und[i]:B.col[i];
  const ynOpen=(B,s,i)=>s[i]>0&&(i===B.st||B.nb[i].some(j=>!s[j]));
  /* 색 k로 풀기. hit = 한 겹 풀린 조각들. 두 겹 조각은 한 번에 겉만 풀린다 */
  const ynPull=(B,s,k)=>{const o=s.slice(),q=[],hit=[],seen=new Uint8Array(B.n);for(let i=0;i<B.n;i++)if(ynOpen(B,s,i)&&ynTop(B,s,i)===k){q.push(i);seen[i]=1;}
    while(q.length){const i=q.pop();hit.push(i);if(--o[i]===0)for(const j of B.nb[i])if(!seen[j]&&s[j]&&ynTop(B,s,j)===k){seen[j]=1;q.push(j);}}return {s:o,hit};};
  /* 푸는 방법: 좋은 상태 60개씩만 남기며 한 색씩 풀어 본다. path = 고른 색 차례 */
  const ynSolve=(B,s0)=>{let L=[{s:s0,p:null}];for(;;){const m=new Map();
      for(const a of L)for(let k=0;k<B.nc;k++){const {s,hit}=ynPull(B,a.s,k);if(!hit.length)continue;const n={s,p:{k,p:a.p}};let g=0,h=0,f=0;for(let i=0;i<B.n;i++){if(!s[i])g++;else{if(s[i]===1&&B.und[i]>=0)h++;if(B.nb[i].some(j=>!s[j]))f++;}}
        if(g===B.n){const path=[];for(let p=n.p;p;p=p.p)path.unshift(p.k);return path;}m.set(String.fromCharCode(...s),[g+h*.5+f*.6,n]);}
      L=[...m.values()].sort((a,b)=>b[0]-a[0]).slice(0,60).map(a=>a[1]);}};
  const ynP2=p=>p.p||(p.p={a:p.a.map(a=>new Path2D(a[0])),d:p.d.map(a=>new Path2D(a)),f:p.f.map(a=>new Path2D(a))});
  const ynDot=(P,k)=>{ynX.save();ynX.setTransform(1,0,0,1,0,0);const x=k%YNC,y=Math.floor(k/YNC),v=P.f.some(p=>[.1,.5,.9].some(a=>[.1,.5,.9].some(b=>ynX.isPointInPath(p,x+a,y+b))));ynX.restore();return v;};
  const ynGen=lv=>{const [,n,nc,nd,more,min]=ynLv(lv),pic=YNPIC[(lv-1)%YNPIC.length],P=ynP2(pic),N=YNC*YNR;
    /* 영역: 0 바탕, 1~ 그림 */
    ynX.save();ynX.setTransform(1,0,0,1,0,0);const lab=[...Array(N).keys()].map(k=>{let v=0;P.a.forEach((p,i)=>{if(ynX.isPointInPath(p,k%YNC+.5,Math.floor(k/YNC)+.5))v=i+1;});return v;});ynX.restore();
    for(;;){const pt=ynShuf([...Array(N).keys()]).slice(0,Math.round(n*1.12)),near=lab.map((l,k)=>{let b=-1,bd=1e9;for(const p of pt){if(lab[p]!==l)continue;const d=(p%YNC-k%YNC)**2+(Math.floor(p/YNC)-Math.floor(k/YNC))**2;if(d<bd){bd=d;b=p;}}return b;});
      /* 이어진 코끼리 한 조각. 그다음 작은 조각부터 옆 조각(되도록 같은 영역)에 합쳐 딱 n개로 */
      const own=Array(N).fill(-1);let cs=[];for(let k=0;k<N;k++){if(own[k]>=0)continue;const id=cs.length,c=[k];own[k]=id;for(let z=0;z<c.length;z++)for(const j of YNNB[c[z]])if(j>=0&&own[j]<0&&near[j]===near[k]&&lab[j]===lab[k]){own[j]=id;c.push(j);}cs.push(c);}
      if(cs.length<n)continue;let left=cs.length;
      while(left>n){let a=-1;cs.forEach((c,i)=>{if(c&&(a<0||c.length<cs[a].length))a=i;});const t=[...new Set(cs[a].flatMap(k=>YNNB[k]).filter(j=>j>=0&&own[j]!==a).map(j=>own[j]))].sort((p,q)=>(lab[cs[p][0]]===lab[cs[a][0]]?0:1000)+cs[p].length-(lab[cs[q][0]]===lab[cs[a][0]]?0:1000)-cs[q].length)[0];for(const k of cs[a]){own[k]=t;cs[t].push(k);}cs[a]=null;left--;}
      const re=new Map();cs.forEach((c,i)=>{if(c)re.set(i,re.size);});cs=cs.filter(Boolean);own.forEach((o,k)=>own[k]=re.get(o));
      const nb=cs.map((c,i)=>[...new Set(c.flatMap(k=>YNNB[k]).filter(j=>j>=0&&own[j]!==i).map(j=>own[j]))]);
      /* 색: 영역에 어울리는 색 가운데 옆 조각과 가장 덜 겹치는 색 */
      const col=Array(n).fill(-1),bg=[nc-1,nc-2,nc-3];for(const i of ynShuf([...Array(n).keys()])){const l=lab[cs[i][0]],w=l?pic.a[l-1][1]:bg,cnt=w.map(k=>nb[i].filter(j=>col[j]===k).length),m=Math.min(...cnt),ok=w.filter((_,z)=>cnt[z]===m);col[i]=ok[ynRnd(ok.length)];}
      if(new Set(col).size<nc)continue;
      const und=Array(n).fill(-1),big=ynShuf([...Array(n).keys()].filter(i=>cs[i].length>=4));if(big.length<nd)continue;for(const i of big.slice(0,nd)){do und[i]=ynRnd(nc);while(und[i]===col[i]);}
      const B={n,nc,nd,more,pic,own,cs,nb,col,und,st:own[N-1],lab},s0=ynFull(B);B.path=ynSolve(B,s0);B.par=B.path.length;if(B.par<min)continue;
      /* 단추 자리: 조각 안에서 다른 단추와 수놓은 점(눈 등)에서 먼 코. 조각 가운데일수록 좋다 */
      const far=[];for(let k=0;k<N;k++)if(ynDot(P,k))far.push(k);const gap=(a,b)=>Math.hypot(a%YNC-b%YNC,Math.floor(a/YNC)-Math.floor(b/YNC));
      B.mid=cs.map(()=>-1);B.und.forEach((u,i)=>{if(u<0)return;const sc=k=>Math.min(2.6,...far.map(f=>gap(k,f)))*4+YNNB[k].filter(j=>j>=0&&own[j]===i).length;B.mid[i]=cs[i].reduce((a,k)=>sc(k)>sc(a)?k:a);far.push(B.mid[i]);});
      B.tot=Array(nc).fill(0);cs.forEach((c,i)=>{B.tot[col[i]]+=c.length;if(und[i]>=0)B.tot[und[i]]+=c.length;});return B;}};
  const ynFull=B=>Uint8Array.from(B.und,u=>u>=0?2:1);
  /* ---- 상태. an = 풀리는 중인 실, got = 색마다 감긴 코 수(화면), bt = 단추가 보이나 ---- */
  const yn={B:null,s:null,c:0,hist:[],undo:YNUNDO,an:[],got:[],bt:[],won:false,dead:false,lost:false,stars:0,clock:0,wt:0,shake:-1,sh:0,note:null,nt:0};
  const ynLim=()=>yn.B.par+yn.B.more,ynLeft=()=>ynLim()-yn.c,ynDone=()=>yn.s.every(v=>!v),ynRest=()=>yn.s.reduce((a,v)=>a+(v>0),0);
  const ynCan=k=>{for(let i=0;i<yn.B.n;i++)if(ynOpen(yn.B,yn.s,i)&&ynTop(yn.B,yn.s,i)===k)return true;return false;};
  const ynGot=()=>{const B=yn.B;yn.got=Array(B.nc).fill(0);B.cs.forEach((c,i)=>{const f=B.und[i]>=0?2:1;if(yn.s[i]<f)yn.got[B.col[i]]+=c.length;if(f===2&&!yn.s[i])yn.got[B.und[i]]+=c.length;});};
  const ynReset=()=>{yn.s=ynFull(yn.B);yn.c=0;yn.hist=[];yn.undo=YNUNDO;yn.an=[];yn.won=yn.dead=yn.lost=false;yn.stars=0;yn.wt=0;yn.shake=-1;yn.nt=0;ynGot();ynBake();};
  const ynNew=()=>{yn.B=ynGen(S.yarn.lv);ynReset();};
  const ynSay=(x,y,ko,en)=>{yn.note={x,y,ko,en};yn.nt=1.6;};
  const ynNope=()=>{if(cAudio())tone(240,cAC.currentTime,.12,'sine',.14,190);};
  const ynPick=k=>{const B=yn.B;if(yn.won||yn.dead||k<0||k>=B.nc)return;
    const {s,hit}=ynPull(B,yn.s,k);if(!hit.length){if(ynDone())return;yn.shake=k;yn.sh=.35;ynSay(ynBx(k),900,'실 끝에 닿은 조각이 없는 색이에요','No loose stitches in this color');ynNope();return;}
    /* 풀리는 차례: 이미 풀린 자리(처음에는 오른쪽 아래 코)에서 가까운 코부터 */
    const set=new Set(hit),d=new Map(),q=[];for(const i of hit)for(const a of B.cs[i])if(a===YNC*YNR-1||YNNB[a].some(j=>j>=0&&!yn.s[B.own[j]])){d.set(a,0);q.push(a);}
    for(let z=0;z<q.length;z++)for(const j of YNNB[q[z]])if(j>=0&&!d.has(j)&&set.has(B.own[j])){d.set(j,d.get(q[z])+1);q.push(j);}
    const mx=d.get(q[q.length-1])+1,T=Math.min(1.1,.3+q.length*.006);
    yn.an.push({k,t:0,z:0,ding:0,nd:Math.min(8,hit.length),T,st:q.map(a=>({a,at:(d.get(a)+Math.random()*.9)/mx*T,to:s[B.own[a]]})).sort((a,b)=>a.at-b.at)});
    yn.hist.push(yn.s);yn.s=s;yn.c++;yn.nt=0;if(!ynDone()&&yn.c>=ynLim())yn.dead=true;ynPaint();};
  const ynTapCell=a=>{const B=yn.B,i=B.own[a];if(yn.won||yn.dead||!yn.s[i])return;if(ynOpen(B,yn.s,i))ynPick(ynTop(B,yn.s,i));else{ynSay(YNL+(a%YNC+.5)*YNQ,YNTOP+Math.floor(a/YNC)*YNQ,'실 끝에 닿은 조각부터 풀려요','Start with patches at the loose end');ynNope();}};
  const ynUndo=()=>{if(yn.won||!yn.undo||!yn.hist.length)return;yn.undo--;yn.s=yn.hist.pop();yn.c--;yn.an=[];yn.dead=yn.lost=false;yn.nt=0;ynGot();ynBake();sfx('place');ynPaint();};
  const ynStars=l=>l>yn.B.more/2?3:l>0?2:1;
  const ynWin=()=>{const lv=S.yarn.lv;yn.won=true;yn.wt=0;yn.stars=ynStars(ynLeft());S.yarn.stars[lv]=Math.max(S.yarn.stars[lv]||0,yn.stars);
    if(lv>S.yarn.best){S.yarn.best=lv;toast(LT(`🧶 ${lv}단계 담요를 다 풀었어요!`,`🧶 Stage ${lv} blanket unraveled!`));}S.yarn.lv=lv+1;save();sfx('perfect');ynPaint();};
  const ynGo=lv=>{S.yarn.lv=lv;save();ynNew();ynPaint();};
  const ynPaint=()=>{const T=S.yarn,lv=yn.won?T.lv-1:T.lv,k=ynRest(),m=yn.B.more,n3=ynLim()-Math.floor(m/2)-1;$('#ynScore').textContent=lv;$('#ynBestLine').textContent=T.best?LT(`최고 ${T.best}단계까지 풀었어요`,`Best: ${T.best} cleared`):'';
    $('#ynMsg').textContent=yn.won?LT(`담요를 다 풀었어요! ${yn.c}번 만에 별 ${yn.stars}개예요.`,`All unraveled! ${yn.c} pulls, ${yn.stars} ${yn.stars===1?'star':'stars'}.`)
      :yn.dead?(yn.undo?LT('솔캣이 담요를 덮고 잠들었어요. 되돌리기를 쓰면 이어서 할 수 있어요.','Solcat fell asleep under the blanket. Undo lets you keep going.'):LT('솔캣이 담요를 덮고 잠들었어요. 같은 담요를 다시 풀어 봐요.','Solcat fell asleep under the blanket. Try the same one again.'))
      :LT(`남은 조각 ${k}개. ${n3}번 안에 풀면 별 3개!`,`${k} ${k===1?'patch':'patches'} left. Finish within ${n3} pulls for 3 stars!`);
    $('#ynUndoT').textContent=yn.undo?LT(`되돌리기 ${yn.undo}번`,`${yn.undo} ${yn.undo===1?'undo':'undos'}`):LT('되돌리기 끝','No undo left');$('#ynUndo').disabled=!yn.undo||yn.won||!yn.hist.length;
    $('#ynRetry').textContent=yn.won?LT('다음 단계','Next stage'):LT('처음부터','Start over');$('#ynRetry').classList.toggle('go',yn.won||yn.dead);
    $('#ynPrev').disabled=T.lv<=1;$('#ynNext').disabled=T.lv>T.best;
    ynCv.setAttribute('aria-label',LT(`${lv}단계. 조각 ${yn.B.n}개 중 ${k}개 남음. 남은 횟수 ${ynLeft()}번`,`Stage ${lv}. ${k} of ${yn.B.n} patches left. ${ynLeft()} pulls left`));};
  LANGCB.push(()=>{if(yn.B)ynPaint();});
  /* ---- 소리: 풀리는 동안 오르골이 한 음씩 올라간다 ---- */
  const YNNOTE=[523.25,587.33,659.25,783.99,880];
  const ynDing=i=>{if(!cAudio())return;const t=cAC.currentTime,f=YNNOTE[i%5]*(i>4?2:1);for(const [m,a,d] of [[1,.16,.25],[3,.026,.09],[5.4,.008,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.004);g.gain.setTargetAtTime(0,t+.004,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  /* ---- 담요 그림. ynB = 담요만 그려 둔 캔버스(한 코 = ynZ 픽셀). 코가 풀리면 그 칸만 지우거나 속 색으로 다시 그린다 ---- */
  const YNDPR=()=>Math.min(3,window.devicePixelRatio||1),ynB=document.createElement('canvas'),ynG=ynB.getContext('2d');let ynZ=0;
  const ynFit=()=>{const r=ynCv.getBoundingClientRect();if(!r.width)return;const d=YNDPR();ynCv.width=Math.round(r.width*d);ynCv.height=Math.round(r.height*d);ynX.setTransform(ynCv.width/YNW,0,0,ynCv.height/YNH,0,0);
    ynZ=Math.max(8,Math.round(ynCv.width/YNW*YNQ));ynB.width=YNC*ynZ;ynB.height=YNR*ynZ;if(yn.B){yn.an=[];ynGot();ynBake();}};
  window.addEventListener('resize',ynFit);
  /* 색마다 코 모양이 다르다(색을 구별하기 어려워도 알 수 있게). 한 칸 0~1 좌표 */
  const ynSt=(x,c)=>{x.beginPath();
    if(c===0){x.moveTo(.14,.2);x.lineTo(.5,.78);x.lineTo(.86,.2);}
    else if(c===1){x.moveTo(.1,.36);x.quadraticCurveTo(.5,.02,.9,.36);x.moveTo(.1,.84);x.quadraticCurveTo(.5,.5,.9,.84);}
    else if(c===2){x.moveTo(.18,.18);x.lineTo(.82,.82);x.moveTo(.82,.18);x.lineTo(.18,.82);}
    else if(c===3){x.moveTo(.28,.12);x.lineTo(.28,.88);x.moveTo(.72,.12);x.lineTo(.72,.88);}
    else if(c===4){x.moveTo(.14,.8);x.lineTo(.5,.22);x.lineTo(.86,.8);}
    else {x.moveTo(.12,.3);x.lineTo(.6,.3);x.moveTo(.4,.7);x.lineTo(.88,.7);}
    x.stroke();};
  const ynKnit=(x,c)=>{x.fillStyle=YNCOL[c];x.fillRect(0,0,1,1);x.lineCap=x.lineJoin='round';x.strokeStyle=YNDK[c];x.globalAlpha=.62;x.lineWidth=.13;ynSt(x,c);x.globalAlpha=1;};
  /* 코 하나: v = 남은 겹 */
  const ynCell=(a,v)=>{const x=ynG,B=yn.B,i=B.own[a],c=a%YNC,r=Math.floor(a/YNC),k=v===1&&B.und[i]>=0?B.und[i]:B.col[i];x.save();x.setTransform(ynZ,0,0,ynZ,c*ynZ,r*ynZ);ynKnit(x,B.pic.c[k]);
    /* 조각 테두리 */
    x.strokeStyle='rgba(27,26,23,.55)';x.lineWidth=.13;x.lineCap='butt';x.beginPath();YNNB[a].forEach((j,d)=>{if(j>=0&&B.own[j]===i)return;if(d===0){x.moveTo(0,.03);x.lineTo(1,.03);}else if(d===1){x.moveTo(.97,0);x.lineTo(.97,1);}else if(d===2){x.moveTo(0,.97);x.lineTo(1,.97);}else{x.moveTo(.03,0);x.lineTo(.03,1);}});x.stroke();x.restore();};
  const ynSew=(x,B)=>{const P=ynP2(B.pic);x.lineCap=x.lineJoin='round';for(const [c,w] of [['rgba(255,255,255,.75)',.5],[YNINK,.27]]){x.strokeStyle=c;x.lineWidth=w;for(const p of [...P.a,...P.d])x.stroke(p);}x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=.3;x.fillStyle=YNINK;for(const p of P.f){x.stroke(p);x.fill(p);}};
  /* 두 겹 표시 단추: 속 색 */
  const ynButton=(x,B,i)=>{const a=B.mid[i],X=a%YNC+.5,Y=Math.floor(a/YNC)+.5,c=B.pic.c[B.und[i]];x.fillStyle=YNCOL[c];x.strokeStyle='#fff';x.lineWidth=.36;x.beginPath();x.arc(X,Y,.62,0,7);x.stroke();x.fill();x.strokeStyle=YNINK;x.lineWidth=.13;x.beginPath();x.arc(X,Y,.62,0,7);x.stroke();x.fillStyle=YNINK;for(const [p,q] of [[-1,-1],[1,-1],[-1,1],[1,1]]){x.beginPath();x.arc(X+p*.2,Y+q*.2,.1,0,7);x.fill();}};
  const ynBake=()=>{if(!ynZ||!yn.B)return;const B=yn.B,x=ynG;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ynB.width,ynB.height);for(let a=0;a<YNC*YNR;a++)if(yn.s[B.own[a]])ynCell(a,yn.s[B.own[a]]);
    x.save();x.setTransform(ynZ,0,0,ynZ,0,0);ynSew(x,B);x.restore();yn.bt=[...yn.s].map(v=>v===2);for(let a=0;a<YNC*YNR;a++)if(!yn.s[B.own[a]])x.clearRect(a%YNC*ynZ,Math.floor(a/YNC)*ynZ,ynZ,ynZ);};
  const ynShow=(a,v)=>{const x=ynG,X=a%YNC*ynZ,Y=Math.floor(a/YNC)*ynZ;x.clearRect(X,Y,ynZ,ynZ);if(!v)return;x.save();x.beginPath();x.rect(X,Y,ynZ,ynZ);x.clip();ynCell(a,v);x.setTransform(ynZ,0,0,ynZ,0,0);ynSew(x,yn.B);x.restore();};
  /* ---- 그리기 ---- */
  const ynBx=k=>YNW/2+(k-(yn.B.nc-1)/2)*Math.min(150,786/yn.B.nc);
  const ynBr=k=>42+18*Math.sqrt(yn.got[k]/yn.B.tot[k]);
  const ynBall=(x,X,Y,r,c)=>{x.save();x.translate(X,Y);x.fillStyle=YNCOL[c];x.beginPath();x.arc(0,0,r,0,7);x.fill();x.save();x.clip();x.strokeStyle=YNDK[c];x.globalAlpha=.55;x.lineWidth=3.5;x.beginPath();for(let k=-2;k<=2;k++){x.moveTo(-r*1.2,k*r*.42-r*.4);x.quadraticCurveTo(0,k*r*.42+r*.5,r*1.2,k*r*.42-r*.4);}x.stroke();x.globalAlpha=1;x.restore();x.strokeStyle=YNINK;x.lineWidth=5;x.beginPath();x.arc(0,0,r,0,7);x.stroke();
    /* 코 모양 표 */
    x.fillStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(0,0,20,0,7);x.fill();x.stroke();x.save();x.scale(26,26);x.translate(-.5,-.5);x.strokeStyle=YNDK[c];x.lineWidth=.17;x.lineCap=x.lineJoin='round';ynSt(x,c);x.restore();x.restore();};
  const ynFace=(x,mood)=>{x.fillStyle='#ffb347';x.strokeStyle=YNINK;x.lineJoin=x.lineCap='round';x.lineWidth=5;for(const k of [-1,1]){x.beginPath();x.moveTo(k*34,-14);x.lineTo(k*37,-48);x.lineTo(k*9,-34);x.closePath();x.fill();x.stroke();}x.beginPath();x.ellipse(0,0,43,37,0,0,7);x.fill();x.stroke();
    x.lineWidth=4;if(mood==='on'){x.fillStyle=YNINK;for(const k of [-1,1]){x.beginPath();x.arc(k*16,-3,5,0,7);x.fill();}}else for(const k of [-1,1]){const u=mood==='joy'?-7:5;x.beginPath();x.moveTo(k*16-7,-3);x.quadraticCurveTo(k*16,-3+u,k*16+7,-3);x.stroke();}
    x.fillStyle='#ff8f8f';for(const k of [-1,1]){x.beginPath();x.arc(k*29,9,6,0,7);x.fill();}
    if(mood==='yawn'){x.fillStyle='#b8433f';x.beginPath();x.ellipse(0,15,8,7+Math.sin(yn.clock*2.5)*3,0,0,7);x.fill();x.stroke();}else{x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(-4,15,0,10);x.quadraticCurveTo(4,15,8,10);x.stroke();}};
  /* 담요 뒤에 숨은 솔캣 */
  const ynHide=x=>{x.fillStyle='#ffe3ea';x.fillRect(0,YNTOP,YNW,YNR*YNQ);x.fillStyle='#ffd3de';for(let r=0;r<9;r++)for(let c=0;c<8;c++){x.beginPath();x.arc(50+c*100+(r%2)*50,YNTOP+50+r*96,9,0,7);x.fill();}
    x.fillStyle='#d9a066';x.fillRect(0,YNTOP+690,YNW,YNR*YNQ-690);x.fillStyle=YNINK;x.fillRect(0,YNTOP+687,YNW,5);
    const j=yn.won?Math.abs(Math.sin(yn.clock*6))*22:0,o='#ffb347';x.save();x.translate(400,-j);x.strokeStyle=YNINK;x.lineWidth=9;x.fillStyle=o;x.lineJoin='round';
    for(const [c,w] of [[YNINK,58],[o,42]]){x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(110,800);x.bezierCurveTo(280,820,290,680,220+Math.sin(yn.clock*2)*14,620);x.stroke();}
    x.strokeStyle=YNINK;x.lineWidth=9;x.beginPath();x.ellipse(0,700,150,160,0,0,7);x.fill();x.stroke();x.fillStyle='#fff3dc';x.beginPath();x.ellipse(0,730,86,104,0,0,7);x.fill();
    x.save();x.translate(0,470);x.scale(4.1,4.1);x.lineWidth=2.2;ynBig(x,yn.won?-9:yn.lost?7:0);x.restore();
    for(const k of [-1,1]){x.fillStyle=o;x.strokeStyle=YNINK;x.lineWidth=9;x.beginPath();x.ellipse(k*72,850,52,30,0,0,7);x.fill();x.stroke();}
    x.restore();};
  const ynBig=(x,lid)=>{x.lineJoin=x.lineCap='round';x.fillStyle='#ffb347';for(const k of [-1,1]){x.beginPath();x.moveTo(k*34,-14);x.lineTo(k*37,-48);x.lineTo(k*9,-34);x.closePath();x.fill();x.stroke();}x.beginPath();x.ellipse(0,0,43,37,0,0,7);x.fill();x.stroke();x.strokeStyle='#e07b1a';for(const k of [-1,0,1]){x.beginPath();x.moveTo(k*8,-33);x.lineTo(k*7,-22);x.stroke();}x.strokeStyle=YNINK;x.fillStyle=YNINK;
    for(const k of [-1,1]){if(lid){x.beginPath();x.moveTo(k*17-7,-2);x.quadraticCurveTo(k*17,-2+lid,k*17+7,-2);x.stroke();}else{x.beginPath();x.ellipse(k*17,-4,5.5,7,0,0,7);x.fill();x.save();x.fillStyle='#fff';x.beginPath();x.arc(k*17+1.8,-7,2,0,7);x.fill();x.restore();}}
    x.fillStyle='#ff8f8f';for(const k of [-1,1]){x.beginPath();x.arc(k*30,9,6,0,7);x.fill();}x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(-4,16,0,10);x.quadraticCurveTo(4,16,8,10);x.stroke();};
  const ynStar=(x,cx,cy,r,fill)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.48:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=4;x.lineJoin='round';x.strokeStyle=YNINK;x.stroke();};
  const ynYarn=(x,X,Y,U,V,c,w)=>{x.lineCap='round';for(const [k,z] of [[YNINK,w+5],[YNCOL[c],w]]){x.strokeStyle=k;x.lineWidth=z;x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X+Math.sin(yn.clock*22+X)*34,Y+(V-Y)*.4,U+Math.sin(yn.clock*18+X)*40,V-(V-Y)*.35-20,U,V);x.stroke();}};
  const ynDraw=()=>{const x=ynX,B=yn.B;x.globalAlpha=1;ynHide(x);x.imageSmoothingEnabled=true;x.drawImage(ynB,YNL,YNTOP,YNC*YNQ,YNR*YNQ);
    x.save();x.translate(YNL,YNTOP);x.scale(YNQ,YNQ);yn.bt.forEach((v,i)=>{if(v)ynButton(x,B,i);});x.restore();
    x.textAlign='center';x.textBaseline='middle';
    /* 위: 솔캣과 남은 횟수 */
    x.fillStyle='#fff6e0';x.fillRect(0,0,YNW,YNTOP-4);x.fillStyle=YNINK;x.fillRect(0,YNTOP-5,YNW,5);
    const left=ynLeft(),low=left<=3&&!yn.won&&!ynDone();x.save();x.translate(66,60);ynFace(x,yn.won?'joy':yn.lost?'zz':low?'yawn':'on');x.restore();if(yn.lost){x.fillStyle=YNINK;x.font='34px Jua,sans-serif';x.fillText('Z z z',160,40+Math.sin(yn.clock*2)*5);}
    x.fillStyle=low?'#ffb9a3':'#fff';x.strokeStyle=YNINK;x.lineWidth=5;x.beginPath();x.roundRect(536,12,248,76,22);x.fill();x.stroke();x.fillStyle=YNINK;x.font='28px Jua,sans-serif';x.fillText(LT('남은 횟수','Pulls left'),614,52);x.font='54px Jua,sans-serif';x.fillText(left,732,54);
    /* 아래: 색실 공 */
    const by=YNTOP+YNR*YNQ;x.fillStyle='#fff6e0';x.fillRect(0,by,YNW,YNH-by);x.fillStyle=YNINK;x.fillRect(0,by,YNW,5);
    /* 처음 실 끝 */
    if(yn.s[B.st]===(B.und[B.st]>=0?2:1)&&!yn.an.length&&!yn.dead){const c=B.pic.c[B.col[B.st]],X=YNL+(YNC-.5)*YNQ,Y=by-10;x.lineCap='round';for(const [k,z] of [[YNINK,13],[YNCOL[c],8]]){x.strokeStyle=k;x.lineWidth=z;x.beginPath();x.moveTo(X,Y);x.bezierCurveTo(X+18,Y+18,X-26+Math.sin(yn.clock*3)*6,Y+18,X-8+Math.sin(yn.clock*3)*8,Y+44);x.stroke();}
      const t=LT('여기부터 풀려요','Starts here'),y=by-66+Math.sin(yn.clock*4)*6;x.font='30px Jua,sans-serif';const w=x.measureText(t).width+36;x.fillStyle='#fff';x.strokeStyle=YNINK;x.lineWidth=5;x.beginPath();x.moveTo(YNW-52,y);x.lineTo(YNW-32,y+30);x.lineTo(YNW-22,y);x.closePath();x.fill();x.stroke();x.beginPath();x.roundRect(YNW-14-w,y-48,w,52,16);x.fill();x.stroke();x.fillStyle=YNINK;x.fillText(t,YNW-14-w/2,y-21);}
    /* 풀리는 실 */
    for(const A of yn.an){const c=B.pic.c[A.k];for(let q=0;q<4;q++){const e=A.st[A.z+q*3];if(!e)break;ynYarn(x,YNL+(e.a%YNC+.5)*YNQ,YNTOP+(Math.floor(e.a/YNC)+.5)*YNQ,ynBx(A.k),YNBY-10,c,8);}}
    for(let k=0;k<B.nc;k++){const on=!yn.won&&!yn.dead&&ynCan(k),busy=yn.an.some(a=>a.k===k),X=ynBx(k)+(k===yn.shake&&yn.sh>0?Math.sin(yn.sh*60)*10:0),r=ynBr(k)*(busy?1+Math.sin(yn.clock*30)*.04:1);x.globalAlpha=on||busy||yn.won?1:.3;ynBall(x,X,YNBY,r,B.pic.c[k]);x.globalAlpha=1;if(ynCv.clientWidth>440){x.font='24px Jua,sans-serif';x.fillStyle='#5d594c';x.fillText(k+1,ynBx(k)-ynBr(k)-8,YNBY-34);}}
    if(yn.nt>0&&yn.note){const t=LT(yn.note.ko,yn.note.en);x.globalAlpha=Math.min(1,yn.nt/.3);x.font='34px Jua,sans-serif';const w=x.measureText(t).width+44,cx=Math.max(w/2+12,Math.min(YNW-w/2-12,yn.note.x)),y=Math.max(YNTOP+8,yn.note.y-70);x.fillStyle='#fff';x.strokeStyle=YNINK;x.lineWidth=5;x.beginPath();x.roundRect(cx-w/2,y,w,58,18);x.fill();x.stroke();x.fillStyle=YNINK;x.fillText(t,cx,y+31);x.globalAlpha=1;}
    const card=(a,y,h)=>{x.globalAlpha=a;x.fillStyle='rgba(60,35,55,.9)';x.beginPath();x.roundRect(130,y,540,h,28);x.fill();x.strokeStyle='#ffe45c';x.lineWidth=5;x.stroke();x.font='36px Jua,sans-serif';};
    if(yn.won&&yn.wt>YNWAIT){const w=yn.wt-YNWAIT;card(Math.min(1,w/.4),700,200);for(let i=0;i<3;i++)ynStar(x,290+i*110,775,44,i<yn.stars&&w>.3+i*.25?'#ffd23f':'#7a6472');x.fillStyle='#fff';x.fillText(LT('누르면 다음 단계로 가요','Tap for the next stage'),400,862);}
    else if(yn.lost){card(Math.min(1,yn.wt/.3),440,170);x.fillStyle='#fff';x.font='46px Jua,sans-serif';x.fillText(LT('담요 덮고 쿨쿨…','Zzz… fast asleep'),400,496);x.font='32px Jua,sans-serif';x.fillText(LT('누르면 같은 담요를 다시 풀어요','Tap to try the same blanket again'),400,562);}
    x.globalAlpha=1;};
  /* ---- 한 프레임 ---- */
  let ynPrevT=0;
  const ynStep=dt=>{yn.clock+=dt;yn.sh=Math.max(0,yn.sh-dt);yn.nt=Math.max(0,yn.nt-dt);if(yn.won){yn.wt+=dt;return;}
    for(const A of [...yn.an]){A.t+=dt;while(A.ding<A.nd&&A.t>=A.ding/A.nd*A.T)ynDing(A.ding++);while(A.z<A.st.length&&A.st[A.z].at<=A.t){const e=A.st[A.z++],i=yn.B.own[e.a];if(yn.B.mid[i]===e.a)yn.bt[i]=false;ynShow(e.a,e.to);yn.got[A.k]++;}if(A.z>=A.st.length)yn.an.splice(yn.an.indexOf(A),1);}
    if(yn.an.length)return;if(yn.dead){if(!yn.lost){yn.lost=true;yn.wt=0;sfx('end');ynPaint();}yn.wt+=dt;}else if(ynDone())ynWin();};
  const ynLoop=ts=>{requestAnimationFrame(ynLoop);if($('#v-yarn').hidden||!yn.B){ynPrevT=0;return;}
    if(Math.abs(ynCv.getBoundingClientRect().width*YNDPR()-ynCv.width)>2)ynFit();
    const dt=Math.max(0,Math.min(.04,ynPrevT?(ts-ynPrevT)/1000:0));ynPrevT=ts;ynStep(dt);ynDraw();};
  requestAnimationFrame(ynLoop);
  /* ---- 입력 ---- */
  const ynNextNew=()=>{ynNew();ynPaint();};
  const ynEnd=()=>{if(yn.won){if(yn.wt>YNWAIT+.4)ynNextNew();return true;}if(yn.dead){if(yn.lost&&yn.wt>.6){ynReset();ynPaint();}return true;}return false;};
  ynCv.addEventListener('pointerdown',e=>{e.preventDefault();cAudio();if(ynEnd())return;const b=ynCv.getBoundingClientRect(),x=(e.clientX-b.left-ynCv.clientLeft)/ynCv.clientWidth*YNW,y=(e.clientY-b.top-ynCv.clientTop)/ynCv.clientHeight*YNH;
    if(y>=YNTOP+YNR*YNQ){let k=0;for(let i=1;i<yn.B.nc;i++)if(Math.abs(ynBx(i)-x)<Math.abs(ynBx(k)-x))k=i;if(Math.abs(ynBx(k)-x)<80)ynPick(k);return;}
    const c=Math.floor((x-YNL)/YNQ),r=Math.floor((y-YNTOP)/YNQ);if(c>=0&&c<YNC&&r>=0&&r<YNR)ynTapCell(r*YNC+c);});
  ynCv.addEventListener('contextmenu',e=>e.preventDefault());
  /* 키보드: 숫자 1~6 = 색실 공 */
  window.addEventListener('keydown',e=>{if($('#v-yarn').hidden||!yn.B||e.target.tagName==='INPUT'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(/^[1-6]$/.test(e.key)){e.preventDefault();cAudio();if(!yn.won&&!yn.dead)ynPick(+e.key-1);}
    else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='A'){e.preventDefault();ynEnd();}});
  $('#ynUndo').onclick=()=>{ynUndo();$('#ynUndo').blur();};
  $('#ynRetry').onclick=()=>{if(yn.won)ynNextNew();else{ynReset();ynPaint();}$('#ynRetry').blur();};
  $('#ynFresh').onclick=()=>{if(yn.won)S.yarn.lv--;ynNew();ynPaint();$('#ynFresh').blur();};
  $('#ynReset').onclick=()=>{ynGo(1);$('#ynReset').blur();};
  $('#ynPrev').onclick=()=>{if(S.yarn.lv>1)ynGo(S.yarn.lv-1);$('#ynPrev').blur();};
  $('#ynNext').onclick=()=>{if(S.yarn.lv<=S.yarn.best)ynGo(S.yarn.lv+1);$('#ynNext').blur();};
  ENTER.yarn=()=>{if(!yn.B||yn.won)ynNew();ynFit();ynPaint();};
