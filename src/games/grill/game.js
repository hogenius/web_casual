  /* 고기 굽기: 아래 면(b)만 익고, 누르면 위아래(a,b)가 바뀐다 */
  const MEAT={
    pork:{name:'삼겹살',en:'Pork belly',sec:6,c:[[0,'#f3a29b'],[1,'#d08a52'],[1.4,'#7a4520'],[1.8,'#2a1a12']],f:[[0,'#fbefe8'],[1,'#f4d38e'],[1.4,'#a8692c'],[1.8,'#2a1a12']]},
    shrimp:{name:'새우',en:'Shrimp',sec:3.5,c:[[0,'#b8c2c9'],[1,'#ff8448'],[1.4,'#a8401a'],[1.8,'#3a1a10']]},
    mush:{name:'버섯',en:'Mushroom',sec:3,c:[[0,'#efe6d6'],[1,'#d9a35a'],[1.4,'#8a5524'],[1.8,'#2a1a12']]}};
  const meatN=k=>LT(MEAT[k].name,MEAT[k].en);
  const MK=Object.keys(MEAT),pickMeat=()=>MK[Math.random()*MK.length|0];
  /* side: 뒤집을 때마다 0/1. 1이면 그림을 위아래로 반전(뒤집힌 면) */
  const meatSVG=(k,top,bot,side)=>{const m=MEAT[k],ct=shadeOf(m.c,top),cb=shadeOf(m.c,bot);
    const shp=(f,s,w)=>k==='pork'?`<rect x="12" y="16" width="76" height="38" rx="8" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
      :k==='shrimp'?`<path d="M28 22 Q66 6 80 34 Q84 58 58 60 L56 46 Q68 44 64 34 Q56 22 30 34Z M28 22 L12 12 L16 30 L30 34Z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`
      :`<path d="M18 36 Q18 12 50 12 Q82 12 82 36Z M40 36 h20 v20 q0 6 -10 6 q-10 0 -10 -6Z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
    let h=shp(cb,cb,10)+shp(ct,'#1b1a17',3);
    if(k==='pork'){const cf=shadeOf(m.f,top);h+=`<rect x="14" y="19" width="72" height="8" fill="${cf}"/><rect x="14" y="39" width="72" height="3" fill="${cf}"/>`;}
    if(k==='shrimp')h+='<path d="M44 18 Q48 30 46 40 M58 20 Q62 32 58 44 M70 28 Q72 38 68 48" stroke="#1b1a17" stroke-width="1.5" fill="none" opacity=".4"/>';
    if(k==='mush')h+='<path d="M30 30 Q50 22 70 30" stroke="#1b1a17" stroke-width="1.5" fill="none" opacity=".35"/>';
    /* 석쇠 자국: 윗면이 익을수록 진해짐 */
    const mk=Math.min(1,Math.max(0,(top-.3)/.7))*.6;
    if(mk>0)h+=`<g clip-path="url(#clip-${k})" opacity="${mk.toFixed(2)}"><path d="M4 62 L34 4 M22 62 L52 4 M40 62 L70 4 M58 62 L88 4 M76 62 L106 4" stroke="#3a1d0c" stroke-width="4"/></g>`;
    return `<g${side?' transform="translate(0 70) scale(1 -1)"':''}>${h}</g>`;};
