  /* ===== 색깔 섞기 물감 =====
     물감 방울 수의 비율로 색을 만든다. 빨강·노랑·파랑은 RYB 정육면체 삼선형 보간(최대값으로 나눠 0~1)으로 섞고,
     하양·검정은 방울 수 비율만큼 흰색/검은색과 평균한다. 그래서 같은 비율이면 방울 수가 달라도 같은 색이 된다(2:1 = 4:2).
     목표 색도 같은 함수로 만든 레시피라 정확히 맞출 수 있다. 점수는 Lab 색차(ΔE76)로 100-ΔE×1.2.
     10판. 4판부터 하양, 7판부터 검정. */
  S.paint=S.paint||{best:0};
  const PTK=['r','y','b','w','k'],PTN={r:['빨강','Red'],y:['노랑','Yellow'],b:['파랑','Blue'],w:['하양','White'],k:['검정','Black']};
  const ptRYB=(r,y,b)=>{const C=[[1,1,1],[1,0,0],[1,1,0],[1,.5,0],[.163,.373,.6],[.5,0,.5],[0,.66,.2],[.2,.094,0]],l=(a,c,s)=>a+(c-a)*s;
    return [0,1,2].map(i=>l(l(l(C[0][i],C[1][i],r),l(C[2][i],C[3][i],r),y),l(l(C[4][i],C[5][i],r),l(C[6][i],C[7][i],r),y),b));};
  const ptCount=d=>{const n={r:0,y:0,b:0,w:0,k:0};for(const k of d)n[k]++;return n;};
  const ptRGB=n=>{const tot=n.r+n.y+n.b+n.w+n.k;if(!tot)return null;const nc=n.r+n.y+n.b;let base=[1,1,1];
    if(nc){const m=Math.max(n.r,n.y,n.b);base=ptRYB(n.r/m,n.y/m,n.b/m);}return base.map(v=>(v*nc+n.w)/tot);};
  const ptHex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
  const ptLab=c=>{const f=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4),[r,g,b]=c.map(f),h=s=>s>.008856?Math.cbrt(s):7.787*s+16/116;
    const X=h((r*.4124+g*.3576+b*.1805)/.95047),Y=h(r*.2126+g*.7152+b*.0722),Z=h((r*.0193+g*.1192+b*.9505)/1.08883);return [116*Y-16,500*(X-Y),200*(Y-Z)];};
  const ptAcc=(a,b)=>{const p=ptLab(a),q=ptLab(b);return Math.round(Math.max(0,100-Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])*1.2));};
  const pt={on:false,over:false,i:0,total:0,goal:null,drops:[],sub:false,prev:''};
  const ptRi=n=>1+Math.floor(Math.random()*n),ptSh=a=>a.slice().sort(()=>Math.random()-.5);
  const ptMake=i=>{const g={r:0,y:0,b:0,w:0,k:0},[a,b]=ptSh(['r','y','b']);
    if(i<3){g[a]=ptRi(3);g[b]=ptRi(3);}
    else if(i<6){if(Math.random()<.45){g.r=ptRi(2);g.y=ptRi(2);g.b=ptRi(2);}else{g[a]=ptRi(3);g[b]=Math.random()<.5?0:ptRi(2);g.w=ptRi(2);}}
    else{const r=Math.random();if(r<.4){g[a]=ptRi(3);g[b]=ptRi(2);g.k=1;}else if(r<.7){g[a]=ptRi(2);g.w=ptRi(3);g.k=1;}else{g[a]=ptRi(2);g[b]=ptRi(2);g.w=ptRi(2);}}
    return g;};
  const ptNewGoal=()=>{let g,h,n=0;do{g=ptMake(pt.i);h=ptHex(ptRGB(g));}while(h===pt.prev&&++n<20);pt.goal=g;pt.prev=h;pt.drops=[];pt.sub=false;};
  const ptRecipe=g=>{const ks=PTK.filter(k=>g[k]),gcd=(a,b)=>b?gcd(b,a%b):a,d=ks.reduce((s,k)=>gcd(s,g[k]),0)||1;
    return ks.map(k=>`${PTN[k][LANG==='en'?1:0]} ${g[k]/d}`).join(' + ');};
  const ptTubes=$('#ptTubes');
  for(const k of PTK){const bt=document.createElement('button');bt.type='button';bt.className='ptTube';bt.dataset.k=k;bt.style.setProperty('--c',ptHex(ptRGB({r:0,y:0,b:0,w:0,k:0,[k]:1})));
    bt.onclick=()=>{if(!pt.on||pt.sub)return;if(pt.drops.length>=12){toast(LT('그릇이 가득 찼어요','The bowl is full'));return;}pt.drops.push(k);sfx('pour');ptRender();};ptTubes.appendChild(bt);}
  const ptRender=()=>{const g=$('#ptGoal'),m=$('#ptMix');
    g.style.backgroundColor=pt.goal?ptHex(ptRGB(pt.goal)):'#fff';
    const c=ptRGB(ptCount(pt.drops));m.style.backgroundColor=c?ptHex(c):'#fff';m.classList.toggle('empty',!c);m.dataset.t=LT('비어 있어요','Empty');
    $('#ptDrops').innerHTML=pt.drops.map(k=>`<i style="background:${ptHex(ptRGB({r:0,y:0,b:0,w:0,k:0,[k]:1}))}"></i>`).join('');
    for(const bt of ptTubes.children){const k=bt.dataset.k;bt.textContent=PTN[k][LANG==='en'?1:0];bt.hidden=(k==='w'&&pt.i<3)||(k==='k'&&pt.i<6);bt.disabled=!pt.on||pt.sub;}
    $('#ptUndo').disabled=$('#ptClear').disabled=!pt.on||pt.sub||!pt.drops.length;
    $('#ptDone').textContent=!pt.sub?LT('완성!','Done!'):pt.i>=9?LT('결과 보기','See result'):LT('다음 색 ▶','Next ▶');$('#ptDone').disabled=!pt.on;};
  const ptPaint=()=>{$('#ptScore').textContent=pt.total;$('#ptRound').textContent=pt.on||pt.over?LT(`🎨 ${Math.min(10,pt.i+1)} / 10번째 색`,`🎨 Color ${Math.min(10,pt.i+1)} / 10`):'';
    $('#ptBestLine').textContent=S.paint.best?LT(`최고 ${S.paint.best}점`,`Best ${S.paint.best}`):'';
    $('#ptGo').textContent=pt.on?LT('처음부터','Restart'):pt.over?LT('다시 하기','Play again'):LT('시작','Start');};
  const ptSay=s=>{$('#ptMsg').textContent=s!=null?s:pt.over?LT(`끝! 10가지 색으로 ${pt.total}점을 받았어요.`,`Finished! ${pt.total} points for 10 colors.`):pt.on?LT('물감을 섞어 왼쪽 색을 만들어요.','Mix paint to match the left color.'):LT('시작을 누르면 첫 번째 색이 나와요.','Press Start to get the first color.');};
  LANGCB.push(()=>{ptRender();ptPaint();ptSay();});
  const ptStart=()=>{Object.assign(pt,{on:true,over:false,i:0,total:0,prev:''});ptNewGoal();$('#ptRes').textContent='';sfx('start');ptRender();ptPaint();ptSay();};
  let ptRestartT=0;
  $('#ptGo').onclick=()=>{if(pt.on&&pt.i>0&&performance.now()-ptRestartT>2500){ptRestartT=performance.now();toast(LT('한 번 더 누르면 처음부터 해요','Tap again to restart'));return;}ptStart();};
  $('#ptUndo').onclick=()=>{if(!pt.on||pt.sub)return;pt.drops.pop();sfx('plop');ptRender();};
  $('#ptClear').onclick=()=>{if(!pt.on||pt.sub)return;pt.drops=[];sfx('plop');ptRender();};
  $('#ptDone').onclick=()=>{if(!pt.on)return;
    if(!pt.sub){if(!pt.drops.length){toast(LT('물감을 먼저 넣어 주세요','Add some paint first'));return;}
      const a=ptAcc(ptRGB(pt.goal),ptRGB(ptCount(pt.drops)));pt.total+=a;pt.sub=true;
      const st=a>=95?'⭐⭐⭐':a>=85?'⭐⭐':a>=70?'⭐':'';const w=a>=95?LT('완벽해요!','Perfect!'):a>=85?LT('거의 똑같아요!','Almost the same!'):a>=70?LT('비슷해요!','Close!'):LT('조금 달라요','A bit different');
      sfx(a>=95?'perfect':a>=70?'good':'bad');
      $('#ptRes').textContent=`${w} ${a}${LT('점','pts')} ${st}`;const rc=document.createElement('small');rc.textContent=LT(`정답 비율: ${ptRecipe(pt.goal)}`,`Recipe: ${ptRecipe(pt.goal)}`);$('#ptRes').append(document.createElement('br'),rc);
      ptRender();ptPaint();return;}
    if(pt.i>=9){pt.on=false;pt.over=true;const nb=pt.total>(S.paint.best||0);if(nb){S.paint.best=pt.total;save();toast(LT(`🎨 새 최고 기록! ${pt.total}점`,`🎨 New best! ${pt.total}`));}
      sfx('end');ptRender();ptPaint();ptSay(LT(`끝! 10가지 색으로 ${pt.total}점을 받았어요.`,`Finished! ${pt.total} points for 10 colors.`)+(nb?LT(' 새 최고 기록!',' New best!'):''));return;}
    pt.i++;ptNewGoal();$('#ptRes').textContent='';
    if(pt.i===3)toast(LT('새 물감이 생겼어요: 하양!','New paint: White!'));if(pt.i===6)toast(LT('새 물감이 생겼어요: 검정!','New paint: Black!'));
    sfx('flip');ptRender();ptPaint();ptSay();};
  ENTER.paint=()=>{ptRender();ptPaint();ptSay();};
  ptRender();ptPaint();ptSay();

