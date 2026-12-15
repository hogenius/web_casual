  const grill=cookGame('grill',{n:6,secs:60,
    empty:()=>({k:null,a:0,b:0,side:0,ft:-1e9}),
    reset:G=>{G.next=pickMeat();},
    intro:['시작을 누르면 60초 동안 구워요.','Press Start to grill for 60 seconds.'],
    hello:['빈 자리를 눌러 재료를 올려요.','Tap an empty spot to put food on the grill.'],
    tap:(G,i)=>{const s=G.slots[i];if(!s.k){s.k=G.next;s.a=0;s.b=0;s.side=0;G.next=pickMeat();sfx('place');return;}
      /* 데이터는 바로 뒤집고, 그림은 애니메이션 중간(납작해진 순간)에 바뀜 */
      [s.a,s.b]=[s.b,s.a];s.side^=1;s.ft=performance.now();sfx('flip');
      const f=G.food(i);f.classList.remove('flip');void f.offsetWidth;f.classList.add('flip');setTimeout(G.paint,175);},
    heat:s=>s.k?s.b:null,
    canTake:s=>!!s.k,
    ready:s=>s.k&&s.a>=.85&&s.b>=.85&&Math.max(s.a,s.b)<=1.4,
    gauge:s=>s.k?gaugeRow(1,LT('윗면','Top'),s.a,shadeOf(MEAT[s.k].c,s.a))+gaugeRow(14,LT('아랫면','Bottom'),s.b,shadeOf(MEAT[s.k].c,s.b)):'',
    takeOut:(G,i)=>{const s=G.slots[i];if(!s.k)return;const pts=gradeOf(s.a)+gradeOf(s.b);
      const w=Math.max(s.a,s.b)>1.4?LT('앗, 탔어요…','Oops, it\'s burnt…'):Math.min(s.a,s.b)<.55?LT('아직 덜 익었어요!','Not cooked yet!'):pts===100?LT('완벽하게 구웠어요!','Perfectly grilled!'):LT('맛있게 구웠어요.','Nicely grilled.');
      G.serve(i,pts,meatN(s.k)+': '+w,pts===100);},
    cook:(s,dt)=>{if(s.k)s.b+=dt/MEAT[s.k].sec;},
    draw:(s,G)=>{const mid=performance.now()-s.ft<170;/* 애니 전반부는 뒤집기 전 모습 */
      return `<svg viewBox="0 -16 100 86" aria-hidden="true">${s.k?(mid?meatSVG(s.k,s.b,s.a,s.side^1):meatSVG(s.k,s.a,s.b,s.side))+smokeSVG(s.b,50,20)
      :`<rect x="12" y="16" width="76" height="38" rx="10" fill="none" stroke="#8a8f99" stroke-width="2.5" stroke-dasharray="6 5"/><text x="50" y="40" text-anchor="middle" font-family="Jua" font-size="12" fill="#e8e3d8">${G.on?'+ '+meatN(G.next):''}</text>`}</svg>`;},
    panel:G=>{$('#grillNext').textContent=meatN(G.next);},
    ranks:[[2000,'고기 굽기 장인','Grill Master'],[1200,'캠핑장 에이스','Camping Ace'],[500,'집게 견습생','Tong Trainee'],[-1,'불 조심 새싹','Careful Sprout']]});

