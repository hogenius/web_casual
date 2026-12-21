  /* ===== 솔캣 드럼 놀이 =====
     캔버스 논리 크기 800×600. 기획과 숫자: tools/specs/drum.md
     곡 시각 dm.t(초)는 dt로 흐른다(0 = 첫 마디). 반주·딸깍은 0.1초 앞서 예약한다.
     박자 맞추기 보정 dm.ofs(초): 기기에서 소리가 늦게 들리는 만큼. 음표는 (음표 시각 + 보정)에 선에 닿게 그리고, 판정도 같은 기준이라 보이는 대로 맞는다 */
  S.drum=S.drum||{best:{}};S.drum.best=S.drum.best||{};
  const dmCv=$('#dmCv'),dmX=dmCv.getContext('2d'),DMW=800,DMH=600,DMLINE=470,DMFALL=1.6,DMINK='#1b1a17';
  const DMGREAT=.08,DMGOOD=.15,DMGAP=.2,DMSTAR=[70,85,95],DMOFS=.25;
  const DMC=['#ff6b6b','#ffd23f','#6fdc8c','#6fb8ff'],DMLX=[100,300,500,700];
  /* 악보: 마디마다 8칸(8분음표) 또는 16칸(16분음표). '.' 쉼, 1~4 북 하나, 두 북 같이: q 1+2, w 1+3, e 1+4, r 2+3, t 2+4, y 3+4.
     반주: 마디마다 화음(ch, 4마디가 돈다), 가락(lead, 4마디가 돈다, 8칸). 곡은 모두 이 게임을 위해 새로 지었다 */
  const DMSONG=[
    {id:'walk',ko:'아침 산책',en:'Morning Walk',lv:LT=>LT('쉬움','Easy'),bpm:100,ch:['C','Am','F','G'],
      lead:['e5 . . g5 e5 . c5 .','a4 . c5 e5 . . . .','f5 . e5 f5 a5 . f5 .','g5 . . d5 b4 . d5 .'],
      bars:['1.2.3.4.','4.3.2.1.','1.2.3.4.','w...t...','1.1.2.34','4.4.3.21','1.3.2.4.','e...e...','12..34..','43..21..','1.2.w.t.','3.4.y...','1.2.3.44','4.3.2.11','1.r.4.r.','e.e.e...']},
    {id:'market',ko:'생선 시장',en:'Fish Market',lv:LT=>LT('보통','Normal'),bpm:115,ch:['F','C','Dm','Bb'],
      lead:['c5 f5 . a5 . f5 c5 .','e5 . g5 e5 . c5 . .','d5 f5 a5 . f5 d5 . .','bb4 d5 f5 . d5 . c5 .'],
      bars:['1.2.3.4.','12.34.21','1.w.2.t.','3434e...','1122r.r.','4433w.w.','1234.432','1.e.e...','w.2.t.3.','1213e.4.','4342w.1.','q.y.q.y.','12343212','e.r.e.r.','11.22.33','4.3.2.1.','w.t.w.t.','1234q.y.','43211234','e...e...']},
    {id:'parade',ko:'별빛 퍼레이드',en:'Starlight Parade',lv:LT=>LT('어려움','Hard'),bpm:130,ch:['Am','F','C','G'],
      lead:['a5 . e5 a5 c6 . b5 a5','a5 . f5 . c6 . a5 .','g5 . e5 g5 c6 . g5 e5','d5 . g5 b5 d6 . b5 g5'],
      bars:['1.2.3.4.','1234.432','w.t.w.t.','1212343412123434','1.2.e.e.','4.3.y.q.','12.34.21','4343212143432121','r.w.t.y.','e.12e.34','1234123412341234','r...e...','1.3.2.4.','13241324','q.y.q.y.','1213141213141.e.','w.t.w.t.','4342414243424.e.','12341234','e.r.e.r.','1212343412123434','q.y.q.y.','1234q.y.','e...e...']}];
  const DMPAIR={q:[0,1],w:[0,2],e:[0,3],r:[1,2],t:[1,3],y:[2,3]};
  const DMCH={C:['c3','c4','e4','g4'],Am:['a2','a3','c4','e4'],F:['f2','f3','a3','c4'],G:['g2','g3','b3','d4'],Dm:['d3','d4','f4','a4'],Bb:['bb2','bb3','d4','f4']};
  const dmHz=n=>{const m=n.match(/^([a-g])(b?)(\d)$/),k={c:0,d:2,e:4,f:5,g:7,a:9,b:11}[m[1]]-(m[2]?1:0);return 440*2**((k-9)/12+(+m[3]-4));};
  /* 곡 하나를 음표·반주 목록으로 */
  const dmMake=s=>{const beat=60/s.bpm,bar=beat*4,notes=[],band=[];
    s.bars.forEach((b,i)=>{const st=bar/b.length;[...b].forEach((c,j)=>{const L=c in DMPAIR?DMPAIR[c]:c>='1'&&c<='4'?[c-1]:[];if(!L.length)return;const g=L.map(l=>({t:i*bar+j*st,l,s:0,mate:null}));if(g.length>1){g[0].mate=g[1];g[1].mate=g[0];}notes.push(...g);});
      const ch=DMCH[s.ch[i%4]],lead=s.lead[i%4].split(' ');band.push({t:i*bar,k:'pad',f:ch.slice(1).map(dmHz),d:bar*.9});
      for(let q=0;q<4;q+=s.bpm>120?1:2)band.push({t:i*bar+q*beat,k:'bass',f:dmHz(ch[0]),d:beat*.9});
      lead.forEach((n,j)=>{if(n!=='.')band.push({t:i*bar+j*beat/2,k:'lead',f:dmHz(n),d:beat*.45});});});
    const end=s.bars.length*bar;band.push({t:end,k:'pad',f:DMCH[s.ch[0]].slice(1).map(dmHz),d:bar});band.push({t:end,k:'bass',f:dmHz(DMCH[s.ch[0]][0]),d:bar});
    notes.sort((a,b)=>a.t-b.t||a.l-b.l);band.sort((a,b)=>a.t-b.t);return {notes,band,beat,end};};
  const dm={mode:'menu',song:0,t:0,notes:[],band:[],bi:0,beat:.6,end:0,got:0,max:0,great:0,good:0,miss:0,combo:0,clock:0,fx:[],flash:[0,0,0,0],bop:0,cal:null,next:-1,res:null,ofs:0};
  const DMDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const dmFit=()=>{const r=dmCv.getBoundingClientRect();if(!r.width)return;const d=DMDPR();dmCv.width=Math.round(r.width*d);dmCv.height=Math.round(r.height*d);dmX.setTransform(dmCv.width/DMW,0,0,dmCv.height/DMH,0,0);};
  window.addEventListener('resize',dmFit);
  /* ---- 소리 ---- */
  const dmDrum=(l,when)=>{if(!cAudio())return;const t=cAC.currentTime+(when||0);
    if(l===0){tone(150,t,.35,'sine',.5,45);burst(t,.03,900,.12);}
    else if(l===1){burst(t,.16,1900,.38);tone(220,t,.09,'triangle',.18,140);}
    else if(l===2){tone(240,t,.28,'sine',.38,120);tone(480,t,.06,'triangle',.06,240);}
    else{burst(t,.5,7500,.2);burst(t,.18,4200,.1);}};
  const dmClick=(t,hi)=>{tone(hi?1760:1320,t,.05,'square',.08);};
  const dmPlay=(e,when)=>{const t=cAC.currentTime+Math.max(0,when);
    if(e.k==='pad')for(const f of e.f)tone(f,t,e.d,'triangle',.035);
    else if(e.k==='bass')tone(e.f,t,e.d,'triangle',.16);
    else{tone(e.f,t,e.d,'sine',.07);tone(e.f*2,t,e.d*.6,'sine',.018);}};
  /* ---- 상태 ---- */
  const dmPct=()=>dm.max?Math.round(dm.got/dm.max*100):0;
  const dmStars=p=>DMSTAR.filter(v=>p>=v).length;
  const dmStart=i=>{if(S.drum.ofs===undefined){dmCalStart(i);return;}const s=DMSONG[i],m=dmMake(s);
    Object.assign(dm,{mode:'play',song:i,notes:m.notes,band:m.band,bi:0,beat:m.beat,end:m.end,t:-m.beat*4-.3,got:0,max:m.notes.length*2,great:0,good:0,miss:0,combo:0,fx:[],res:null,clk:0,ofs:S.drum.ofs||0});
    cAudio();dmPaint();dmSay();dmCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const dmEnd=()=>{const s=DMSONG[dm.song],p=dmPct(),old=S.drum.best[s.id]||0,nb=p>old;if(nb){S.drum.best[s.id]=p;save();}
    dm.res={p,st:dmStars(p),nb,at:dm.clock};dm.mode='end';setTimeout(()=>sfx(dmStars(p)>=2?'perfect':'end'),200);
    if(nb&&p>0)toast(LT(`🥁 ${s.ko} 새 최고 기록! ${p}%`,`🥁 ${s.en}: new best ${p}%`));dmPaint();dmSay();};
  const dmStop=()=>{if(dm.mode==='menu')return;dm.mode='menu';dm.cal=null;dmPaint();dmSay();};
  /* 박자 맞추기: 100 BPM 딸깍 8번. 앞 2번은 버리고 나머지에 맞춰 누른 시각의 평균 차이 */
  const DMCALB=.6,DMCALN=8;
  const dmCalStart=next=>{Object.assign(dm,{mode:'cal',t:-.8,next:next===undefined?-1:next,cal:{taps:[],ci:0,done:new Set()},fx:[]});cAudio();dmPaint();dmSay();dmCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const dmCalEnd=()=>{const d=dm.cal.taps;let msg;
    if(d.length>=4){const v=d.reduce((a,b)=>a+b,0)/d.length;S.drum.ofs=Math.max(-DMOFS,Math.min(DMOFS,+v.toFixed(3)));msg=1;}else{if(S.drum.ofs===undefined)S.drum.ofs=0;msg=0;}
    save();dm.cal=null;const n=dm.next;dm.mode='menu';dm.calMsg=msg;if(n>=0)dmStart(n);else{dmPaint();dmSay();}};
  /* ---- 누르기 ---- */
  const dmHit=l=>{dm.flash[l]=.15;dmDrum(l);
    if(dm.mode==='cal'){const c=dm.cal,k=Math.round(dm.t/DMCALB);if(k>=2&&k<DMCALN&&!c.done.has(k)){c.done.add(k);c.taps.push(dm.t-k*DMCALB);}return;}
    if(dm.mode!=='play')return;
    let b=null,bd=9;for(const n of dm.notes){if(n.s||n.l!==l)continue;const d=dm.t-dm.ofs-n.t;if(d<-DMGOOD)break;if(Math.abs(d)<=DMGOOD&&Math.abs(d)<bd){b=n;bd=Math.abs(d);}}
    if(!b)return;b.s=1;const gr=bd<=DMGREAT;dm.got+=gr?2:1;dm[gr?'great':'good']++;dm.combo++;
    dm.fx.push({l,t:0,gr});dmPaint();};
  const dmPress=l=>{if(dm.mode==='menu'||dm.mode==='end'){dmHitMenu(l);return;}dmHit(l);};
  /* 노래 고르기 화면에서 북 1~3 = 곡 고르기 */
  const dmHitMenu=l=>{if(dm.mode==='end'&&dm.clock-dm.res.at<.8)return;if(dm.mode==='end'){dm.mode='menu';dmPaint();dmSay();return;}if(l<3)dmStart(l);};
  const dmSay=()=>{const s=DMSONG[dm.song];$('#dmMsg').textContent=
    dm.mode==='cal'?LT('딸깍 소리에 맞춰 아무 북이나 눌러요. 8번이에요.','Hit any drum along with the clicks. 8 clicks.')
    :dm.mode==='play'?LT('음표가 선에 닿을 때 같은 색 북을 쳐요!','Hit the matching drum as each note touches the line!')
    :dm.mode==='end'?LT(`${s.ko}: ${dm.res.p}%, 별 ${dm.res.st}개! 딱 맞아요 ${dm.great} · 좋아요 ${dm.good} · 놓침 ${dm.miss}`,`${s.en}: ${dm.res.p}%, ${dm.res.st} ${dm.res.st===1?'star':'stars'}! Perfect ${dm.great} · Good ${dm.good} · Miss ${dm.miss}`)+(dm.res.nb&&dm.res.p?LT(' 새 최고 기록!',' New best!'):'')
    :dm.calMsg===0?LT('박자 맞추기에서 누른 게 적어서 그대로 뒀어요. 노래를 골라요.','Not enough taps to check the beat, so nothing changed. Pick a song.')
    :dm.calMsg===1?LT(`박자를 맞췄어요(${Math.round(S.drum.ofs*1000)}ms). 노래를 골라요.`,`Beat checked (${Math.round(S.drum.ofs*1000)} ms). Pick a song.`)
    :LT('판에서 노래를 골라요.','Pick a song on the board.');};
  const dmPaint=()=>{$('#dmScore').textContent=dm.mode==='play'||dm.mode==='end'?dmPct()+'%':'–';$('#dmStop').disabled=dm.mode==='menu';$('#dmCal').disabled=dm.mode==='play'||dm.mode==='cal';
    dmCv.setAttribute('aria-label',LT('네 줄로 내려오는 발바닥 음표와 북 네 개','Paw notes falling down four lanes onto four drums'));};
  LANGCB.push(()=>{dmPaint();dmSay();});
  /* ---- 그리기 ---- */
  const dmY=n=>DMLINE-(n.t+dm.ofs-dm.t)*(DMLINE-40)/DMFALL;
  const dmCard=i=>({x:90,y:118+i*108,w:620,h:96});
  const dmTxt=(x,s,px,cx,cy,al,fill)=>{x.font=`${px}px Jua,sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.lineWidth=px/6;x.lineJoin='round';x.strokeStyle=DMINK;x.strokeText(s,cx,cy);x.fillStyle=fill||'#fff';x.fillText(s,cx,cy);};
  const dmStar=(x,cx,cy,r,on)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.closePath();x.fillStyle=on?'#ffd23f':'rgba(255,255,255,.2)';x.fill();x.lineWidth=3;x.strokeStyle=DMINK;x.stroke();};
  const dmCat=(x,cx,cy,s)=>{x.save();x.translate(cx,cy-dm.bop*6*s);x.scale(s,s);x.lineJoin='round';x.lineWidth=4;x.strokeStyle=DMINK;x.fillStyle='#ffb347';
    for(const k of [-1,1]){x.beginPath();x.moveTo(k*26,-24);x.lineTo(k*36,-58);x.lineTo(k*8,-38);x.closePath();x.fill();x.stroke();}
    x.beginPath();x.arc(0,0,40,0,7);x.fill();x.stroke();x.fillStyle=DMINK;for(const k of [-1,1]){x.beginPath();x.arc(k*14,-6,4.5,0,7);x.fill();}
    x.fillStyle='#ff8f8f';x.beginPath();x.arc(-24,8,6,0,7);x.arc(24,8,6,0,7);x.fill();x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(0,18,8,10);x.stroke();x.restore();};
  const dmPaw=(x,cx,cy,c,al)=>{x.globalAlpha=al;x.lineWidth=4;x.strokeStyle=DMINK;x.fillStyle=c;x.beginPath();x.arc(cx,cy,36,0,7);x.fill();x.stroke();
    x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(cx,cy+8,13,10,0,0,7);x.fill();for(const [dx,dy] of [[-14,-10],[-5,-17],[5,-17],[14,-10]]){x.beginPath();x.arc(cx+dx,cy+dy,4.5,0,7);x.fill();}x.globalAlpha=1;};
  const dmDraw=()=>{const x=dmX;x.fillStyle='#2b2350';x.fillRect(0,0,DMW,DMH);
    for(let l=0;l<4;l++){x.globalAlpha=.1+dm.flash[l]*2;x.fillStyle=DMC[l];x.fillRect(l*200+8,0,184,DMH);}x.globalAlpha=1;
    x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(let l=1;l<4;l++){x.beginPath();x.moveTo(l*200,0);x.lineTo(l*200,DMH);x.stroke();}
    const play=dm.mode==='play';
    if(play){dmCat(x,400,70,.8);
      /* 박자마다 가로줄이 내려온다 */
      x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=2;const k0=Math.ceil((dm.t-dm.ofs)/dm.beat);for(let k=k0;k<k0+4;k++){const y=dmY({t:k*dm.beat});if(y>0&&y<DMLINE){x.beginPath();x.moveTo(0,y);x.lineTo(DMW,y);x.stroke();}}}
    /* 북과 판정선 */
    for(let l=0;l<4;l++){const cx=DMLX[l],p=dm.flash[l]>0?6:0;x.lineWidth=4;x.strokeStyle=DMINK;x.fillStyle='#f4ead2';x.beginPath();x.ellipse(cx,DMLINE+p,74,24,0,0,7);x.fill();x.stroke();
      x.fillStyle=DMC[l];x.beginPath();x.ellipse(cx,DMLINE+p,58,17,0,0,7);x.fill();x.stroke();x.fillStyle=DMC[l];x.fillRect(cx-74,DMLINE+p,148,DMH-DMLINE);x.strokeRect(cx-74,DMLINE+p,148,DMH-DMLINE+10);
      if(dm.mode==='play'||dm.mode==='cal')dmTxt(x,['D','F','J','K'][l],26,cx,DMLINE+70,'center','rgba(255,255,255,.85)');}
    if(play){for(const n of dm.notes){if(n.s)continue;const y=dmY(n);if(y<-50)break;if(y>DMH+50)continue;
        if(n.mate&&n.l<n.mate.l){const o=n.mate;if(!o.s){x.fillStyle='rgba(255,255,255,.75)';x.strokeStyle=DMINK;x.lineWidth=3;x.beginPath();x.roundRect(DMLX[n.l],y-7,DMLX[o.l]-DMLX[n.l],14,6);x.fill();x.stroke();}}
        dmPaw(x,DMLX[n.l],y,DMC[n.l],n.s===2?.3:1);}
      for(const f of dm.fx){const r=30+f.t*160,a=1-f.t*3;if(a<=0)continue;x.globalAlpha=a;x.strokeStyle=f.gr?'#fff3a8':'#fff';x.lineWidth=f.gr?8:5;x.beginPath();x.arc(DMLX[f.l],DMLINE,r,0,7);x.stroke();}x.globalAlpha=1;
      /* 위: 진행 막대와 점수 */
      const pr=Math.max(0,Math.min(1,dm.t/dm.end));x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,DMW,12);x.fillStyle='#ffd23f';x.fillRect(0,0,DMW*pr,12);
      dmTxt(x,dmPct()+'%',44,DMW-24,48,'right');if(dm.combo>=5)dmTxt(x,LT(`연속 ${dm.combo}`,`Combo ${dm.combo}`),30,24,46,'left','#fff3a8');
      if(dm.t<0){const c=Math.ceil(-dm.t/dm.beat);if(c>=1&&c<=4)dmTxt(x,String(c),120,400,250);}}
    else if(dm.mode==='cal'){const k=Math.round(dm.t/DMCALB),ph=dm.t-k*DMCALB,on=Math.abs(ph)<.08&&k>=0&&k<DMCALN;dmCat(x,400,150,1.3);
      x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,250,DMW,130);dmTxt(x,LT('딸깍 소리에 맞춰 눌러요','Tap along with the clicks'),40,400,290);
      for(let i=0;i<DMCALN;i++){x.beginPath();x.arc(400+(i-3.5)*56,345,on&&i===k?20:13,0,7);x.fillStyle=i<k||(i===k&&dm.t>=k*DMCALB-.02)?'#ffd23f':'rgba(255,255,255,.25)';x.fill();x.lineWidth=3;x.strokeStyle=DMINK;x.stroke();}}
    else{x.fillStyle='rgba(20,15,45,.72)';x.fillRect(0,0,DMW,DMLINE-26);
      if(dm.mode==='end'){const r=dm.res,s=DMSONG[dm.song];dmCat(x,400,110,1.1);dmTxt(x,LT(s.ko,s.en),44,400,200);for(let i=0;i<3;i++)dmStar(x,320+i*80,278,34,i<r.st);dmTxt(x,r.p+'%',64,400,356,'center','#fff3a8');
        if(dm.clock-r.at>.8)dmTxt(x,LT('판을 누르면 노래 고르기로 가요','Tap the board to pick a song'),30,400,418);}
      else{dmTxt(x,LT('노래를 골라요','Pick a song'),42,400,66);
        DMSONG.forEach((s,i)=>{const c=dmCard(i),b=S.drum.best[s.id];x.fillStyle='#fff7e6';x.strokeStyle=DMINK;x.lineWidth=4;x.beginPath();x.roundRect(c.x,c.y,c.w,c.h,20);x.fill();x.stroke();
          x.fillStyle=DMC[i];x.beginPath();x.arc(c.x+56,c.y+c.h/2,30,0,7);x.fill();x.stroke();dmTxt(x,String(i+1),34,c.x+56,c.y+c.h/2+2);
          x.font='38px Jua,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle=DMINK;x.fillText(LT(s.ko,s.en),c.x+104,c.y+34);
          x.font='24px Jua,sans-serif';x.fillStyle='#6b6152';x.fillText(`${s.lv(LT)} · ${s.bpm} BPM`+(b!==undefined?` · ${LT('최고','best')} ${b}%`:''),c.x+104,c.y+70);
          for(let k=0;k<3;k++)dmStar(x,c.x+c.w-130+k*44,c.y+c.h/2,18,b!==undefined&&k<dmStars(b));});}}};
  /* ---- 한 프레임 ---- */
  let dmPrev=0;
  const dmStep=dt=>{dm.clock+=dt;for(let l=0;l<4;l++)dm.flash[l]=Math.max(0,dm.flash[l]-dt);dm.bop=Math.max(0,dm.bop-dt*4);
    for(const f of dm.fx)f.t+=dt;dm.fx=dm.fx.filter(f=>f.t<.4);
    if(dm.mode==='cal'){const a=cAudio();dm.t+=dt;const c=dm.cal;while(c.ci<DMCALN&&c.ci*DMCALB<dm.t+.1){if(a)dmClick(cAC.currentTime+Math.max(0,c.ci*DMCALB-dm.t),c.ci%4===0);c.ci++;}
      if(dm.t>(DMCALN-1)*DMCALB+.5)dmCalEnd();return;}
    if(dm.mode!=='play')return;const a=cAudio(),prevT=dm.t;dm.t+=dt;
    /* 들어가기 딸깍 4번 */
    for(let k=-4;k<0;k++){const ct=k*dm.beat;if(ct>=prevT+.1&&ct<dm.t+.1&&a)dmClick(cAC.currentTime+Math.max(0,ct-dm.t),k===-4);}
    if(a)while(dm.bi<dm.band.length&&dm.band[dm.bi].t<dm.t+.1){dmPlay(dm.band[dm.bi],dm.band[dm.bi].t-dm.t);dm.bi++;}else while(dm.bi<dm.band.length&&dm.band[dm.bi].t<dm.t+.1)dm.bi++;
    if(Math.floor((dm.t-dm.ofs)/dm.beat)!==Math.floor((prevT-dm.ofs)/dm.beat))dm.bop=1;
    for(const n of dm.notes){if(n.s)continue;if(dm.t-dm.ofs-n.t>DMGOOD){n.s=2;dm.miss++;dm.combo=0;}else if(n.t>dm.t)break;}
    if(dm.t>dm.end+dm.beat*2)dmEnd();};
  const dmLoop=ts=>{requestAnimationFrame(dmLoop);if($('#v-drum').hidden){dmPrev=0;if(dm.mode==='play'||dm.mode==='cal'){dm.mode='menu';dm.cal=null;}return;}
    if(!dmCv.width||Math.abs(dmCv.getBoundingClientRect().width*DMDPR()-dmCv.width)>2)dmFit();
    const dt=Math.max(0,Math.min(.04,dmPrev?(ts-dmPrev)/1000:0));dmPrev=ts;dmStep(dt);dmDraw();};
  requestAnimationFrame(dmLoop);
  /* ---- 입력 ---- */
  dmCv.addEventListener('pointerdown',e=>{e.preventDefault();const r=dmCv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*DMW,py=(e.clientY-r.top)/r.height*DMH;
    if(dm.mode==='menu'){const i=DMSONG.findIndex((_,i)=>{const c=dmCard(i);return px>=c.x&&px<=c.x+c.w&&py>=c.y&&py<=c.y+c.h;});if(i>=0)dmStart(i);return;}
    if(dm.mode==='end'){dmHitMenu(9);return;}dmHit(Math.max(0,Math.min(3,Math.floor(px/200))));});
  dmCv.addEventListener('contextmenu',e=>e.preventDefault());
  const dmBtn=(l,on)=>$('#dmB'+l).classList.toggle('on',on);
  for(let l=0;l<4;l++){const b=$('#dmB'+l);b.addEventListener('pointerdown',e=>{e.preventDefault();dmBtn(l,true);dmPress(l);});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>dmBtn(l,false));b.addEventListener('contextmenu',e=>e.preventDefault());}
  const DMKEY={d:0,D:0,ArrowLeft:0,f:1,F:1,ArrowDown:1,j:2,J:2,ArrowUp:2,k:3,K:3,ArrowRight:3};
  window.addEventListener('keydown',e=>{if($('#v-drum').hidden||e.target.tagName==='INPUT')return;
    if(e.key in DMKEY){e.preventDefault();if(e.repeat)return;dmBtn(DMKEY[e.key],true);dmHit(DMKEY[e.key]);}
    else if(/^[123]$/.test(e.key)&&dm.mode!=='play'&&dm.mode!=='cal'){e.preventDefault();dm.mode='menu';dmStart(+e.key-1);}
    else if(e.key==='Escape')dmStop();});
  window.addEventListener('keyup',e=>{if(e.key in DMKEY)dmBtn(DMKEY[e.key],false);});
  $('#dmStop').onclick=()=>{dmStop();$('#dmStop').blur();};
  $('#dmCal').onclick=()=>{dmCalStart();$('#dmCal').blur();};
  ENTER.drum=()=>{dmFit();dmPaint();dmSay();};
  dmPaint();dmSay();
