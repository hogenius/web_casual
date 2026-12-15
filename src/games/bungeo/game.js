  /* 붕어빵: 반죽+속(아래 a 익음) → 뒤집기(b 익음) → 꺼내기. 누르는 횟수 3번.
     한 면 익힘 5단계(d는 1초에 0.2씩): 덜 익음 0~2.75초 / 조금 덜 2.75~4초 / 딱 좋음 4~8초 / 조금 많이 8~12초 / 탐 12초~. 90초.
     속 맛은 주문에 아직 모자란 맛으로 저절로 골라 준다(직접 바꿀 수도 있음) */
  const BG_LO=.8,BG_HI=1.6,BG_BURN=2.4,BG_MAX=2.8;
  const bgStage=d=>d<.55?0:d<BG_LO?1:d<=BG_HI?2:d<=BG_BURN?3:4;
  const bgGrade=d=>d<.55?0:d<BG_LO?30:d<=BG_HI?50:d<=BG_BURN?30:0;
  const FISH=[[0,'#f6e7b8'],[.55,'#f1d58c'],[.8,'#e9b25a'],[1.6,'#d98f36'],[2.4,'#8a4f1c'],[2.5,'#2a1a12']],FILLC={팥:'#6b2f2f',슈크림:'#ffe08a'};
  const FISHP='M14 35 Q30 8 70 10 Q92 12 98 35 Q92 58 70 60 Q30 62 14 35Z M94 35 L116 14 Q108 35 116 56Z';
  const WHO=['학원 가는 어린이','배고픈 고양이','퇴근한 아빠','산책 나온 할머니','줄넘기 선수','지구에 놀러 온 외계인','시험 끝난 형','눈사람'];
  const WHO_EN=['Kid on the way to class','Hungry cat','Dad home from work','Grandma on a walk','Jump-rope champ','Alien visiting Earth','Big brother after exams','Snowman'];
  /* 지금 익는 면의 단계에 따라 틀 위에 뜨는 효과 */
  const bgFx=(d,x,y)=>{const k=bgStage(d),T=cNow/1000;let h='';
    if(k===0)for(let i=0;i<3;i++){const p=(T*.8+i/3)%1;h+=`<circle cx="${x-18+i*18}" cy="${(y+14-p*14).toFixed(1)}" r="${(2+p*2).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.5" opacity="${(1-p).toFixed(2)}"/>`;}
    if(k===1||k===2)for(let i=0;i<(k===1?1:2);i++){const p=(T*.6+i/2)%1;h+=`<path d="M${x-8+i*16} ${y+4} q-5 -7 0 -14 t0 -14" transform="translate(0 ${(-p*8).toFixed(1)})" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="${(.7*(1-p)).toFixed(2)}"/>`;}
    if(k===2)for(let i=0;i<2;i++){const s=1+.35*Math.sin(T*6+i*2),sx=i?x+30:x-30,sy=i?y+4:y-4;
      h+=`<path d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2Z" fill="#ffe066" stroke="#1b1a17" stroke-width="1" transform="translate(${sx} ${sy}) scale(${s.toFixed(2)})"/>`;}
    if(k===3)h+=smokeSVG(1.25+(d-BG_HI)/(BG_BURN-BG_HI)*.15,x,y);
    if(k===4)h+=smokeSVG(2,x,y);
    return h;};
  /* 뒤집기 전 윗면(반죽)도 아래에서 올라오는 열로 단계마다 색이 바뀐다. 0~1단계는 반죽 거품 */
  const BGTOP=['#fdf4d8','#f7e3a8','#f0cd7a','#dca45a','#a9773f'];
  const BGBUB=['<g fill="none" stroke="#fff" stroke-width="1.8" opacity=".95"><circle cx="38" cy="28" r="4"/><circle cx="64" cy="46" r="3.5"/><circle cx="82" cy="26" r="3"/><circle cx="30" cy="42" r="2.5"/><circle cx="76" cy="44" r="2.5"/></g>',
    '<g fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"><circle cx="40" cy="28" r="2.5"/><circle cx="80" cy="30" r="2"/></g>','','',''];
  /* 다 익은 면 위에 그리는 자국: 딱 좋음은 반짝, 조금 많이는 진한 줄, 탐은 그을음 */
  const bgMark=d=>{const k=bgStage(d);
    return k===0?'<circle cx="46" cy="30" r="3" fill="#fff" opacity=".6"/><circle cx="70" cy="40" r="2.5" fill="#fff" opacity=".6"/>'
      :k===2?'<path d="M44 20 q6 -3 12 0" stroke="#fff6c8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>'
      :k===3?'<path d="M46 46 l6 -6 M58 50 l6 -6 M70 46 l6 -6" stroke="#5a2e10" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>'
      :k===4?'<path d="M40 24 l8 6 l-4 6 l8 4 M66 20 l-4 8 l8 4 M78 40 l-6 8" stroke="#000" stroke-width="2" fill="none" opacity=".7"/><circle cx="58" cy="36" r="8" fill="#000" opacity=".35"/>':'';};
  const FILLN=f=>LT(f,{팥:'Red bean',슈크림:'Custard'}[f]),whoN=G=>LT(WHO[G.order.wi],WHO_EN[G.order.wi]);
  const newOrder=G=>{const n=1+(Math.random()*3|0),need={팥:0,슈크림:0};for(let i=0;i<n;i++)need[Math.random()<.5?'팥':'슈크림']++;
    G.order={wi:Math.random()*WHO.length|0,need};autoFill(G);};
  /* 주문에서 아직 틀에 안 들어간 맛을 골라 둔다 */
  const autoFill=G=>{if(!G.order||!G.slots)return;const left={...G.order.need};
    for(const s of G.slots)if(s.st>=2&&s.f&&left[s.f]>0&&Math.max(s.a,s.b)<=BG_BURN)left[s.f]--;
    const k=['팥','슈크림'].find(k=>left[k]>0);if(!k)return;G.fill=k;
    $('#bfRed').setAttribute('aria-pressed',String(k==='팥'));$('#bfCream').setAttribute('aria-pressed',String(k==='슈크림'));};
  const bungeo=cookGame('bungeo',{n:6,secs:90,
    empty:()=>({st:0,a:0,b:0,f:null,ft:-1e9}),
    reset:G=>{newOrder(G);},
    intro:['시작을 누르면 손님이 와요.','Press Start and customers will come.'],
    hello:['틀을 눌러 반죽과 속을 부어요.','Tap a mold to pour the batter and filling.'],
    tap:(G,i)=>{const s=G.slots[i];
      if(s.st===0){s.st=2;s.a=0;s.b=0;s.f=G.fill;sfx('pour');setTimeout(()=>sfx('plop'),180);autoFill(G);}else if(s.st===2){s.st=3;s.ft=performance.now();sfx('flip');
        const f=G.food(i);f.classList.remove('flipx');void f.offsetWidth;f.classList.add('flipx');setTimeout(G.paint,175);}
      else{const burnt=s.a>BG_BURN||s.b>BG_BURN,pts=burnt?0:bgGrade(s.a)+bgGrade(s.b),n=G.order.need;let w;
        if(burnt)w=LT('탄 붕어빵은 손님이 안 받아요…','Nobody wants burnt fish bread…');
        else if(n[s.f]>0){n[s.f]--;w=LT(`${s.f} 붕어빵 전달!`,`${FILLN(s.f)} fish bread served!`);
          if(!n.팥&&!n.슈크림){G.score+=50;w+=LT(` ${whoN(G)} 만족! 보너스 +50`,` ${whoN(G)} is happy! Bonus +50`);newOrder(G);setTimeout(()=>sfx('bonus'),250);}}
        else w=LT(`이 손님은 ${s.f} 맛을 안 시켰어요.`,`This customer didn't order ${FILLN(s.f)}.`);
        if(!burnt&&Math.min(s.a,s.b)<.55)w+=LT(' (덜 익었어요)',' (undercooked)');
        G.serve(i,pts,w,pts===100);autoFill(G);}},
    cook:(s,dt)=>{if(s.st===1||s.st===2)s.a+=dt/5;else if(s.st===3)s.b+=dt/5;},
    heat:s=>s.st===0?null:s.st===3?s.b:s.a,
    hint:s=>LANG==='en'?['Pour','Pour','Flip','Take out'][s.st]:['반죽 붓기','반죽 붓기','뒤집기','꺼내기'][s.st],
    /* 지금 눌러야 할 때: 아랫면이 초록 칸에 들어옴 */
    ready:s=>{const d=s.st===3?s.b:s.a;return s.st>0&&d>=BG_LO&&d<=BG_BURN;},
    gauge:s=>s.st?gaugeRow(1,LT('앞면','Front'),s.a,shadeOf(FISH,s.a),BG_LO,BG_HI,BG_BURN,BG_MAX)+gaugeRow(14,LT('뒷면','Back'),s.b,shadeOf(FISH,s.b),BG_LO,BG_HI,BG_BURN,BG_MAX):'',
    draw:s=>{const P=(f,st,w)=>`<path d="${FISHP}" fill="${f}" stroke="${st}" stroke-width="${w}" stroke-linejoin="round"/>`;let h;
      const mid=s.st===3&&performance.now()-s.ft<170;/* 애니 전반부는 뒤집기 전 모습 */
      if(s.st===0)h=P('#25272c','#5d626b',3);
      else if(s.st<3||mid){const cb=shadeOf(FISH,s.a);const k=bgStage(s.a);h=P(cb,cb,13)+P(BGTOP[k],'#1b1a17',3)+BGBUB[k];
        if(s.st===2||mid)h+=`<ellipse cx="58" cy="35" rx="20" ry="11" fill="${FILLC[s.f]}" stroke="#1b1a17" stroke-width="2"/>`;h+=bgFx(s.a,58,22);}
      /* 뒤집은 뒤: 구운 앞면이 위로, 머리 방향이 좌우 반전 */
      else{const cb=shadeOf(FISH,s.b);h='<g transform="translate(130 0) scale(-1 1)">'+P(cb,cb,9)+P(shadeOf(FISH,s.a),'#1b1a17',3)+'<circle cx="32" cy="30" r="4" fill="#1b1a17"/><path d="M40 22 Q46 35 40 48 M52 18 Q58 35 52 52 M64 18 Q70 35 64 52 M76 20 Q82 35 76 50" stroke="#1b1a17" stroke-width="2" fill="none" opacity=".35"/><path d="M22 42 Q28 46 34 42" stroke="#1b1a17" stroke-width="2" fill="none"/>'+bgMark(s.a)+'</g>'+bgFx(s.b,64,22);}
      return `<svg viewBox="0 -16 124 86" aria-hidden="true">${h}</svg>`;},
    panel:G=>{const n=G.order.need;$('#bungeoOrder').innerHTML=`<b class="jua" style="font-size:20px">${whoN(G)}</b><br>${LT('주문','Order')}: ${['팥','슈크림'].filter(k=>n[k]).map(k=>LT(`${k} ${n[k]}개`,`${FILLN(k)} ×${n[k]}`)).join(' · ')}`;},
    ranks:[[1800,'붕어빵 장인','Fish Bread Master'],[1000,'포장마차 사장님','Street Stall Boss'],[400,'겨울 알바생','Winter Helper'],[-1,'반죽 새싹','Batter Sprout']]});
  const setFill=f=>{bungeo.fill=f;$('#bfRed').setAttribute('aria-pressed',String(f==='팥'));$('#bfCream').setAttribute('aria-pressed',String(f==='슈크림'));};
  $('#bfRed').onclick=()=>setFill('팥');$('#bfCream').onclick=()=>setFill('슈크림');setFill('팥');autoFill(bungeo);

