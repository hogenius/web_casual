  /* ===== 솔캣 피아노 놀이 =====
     캔버스 논리 크기 800×600. 기획과 숫자: tools/specs/piano.md
     곡 시각 pn.t(초)는 dt로 흐른다(0 = 첫 마디). 반주·딸깍은 0.1초 앞서 예약한다.
     음표마다 가락의 음이 들어 있어서, 맞게 누르면 그 음이 전자 피아노 소리로 난다. 가락은 작게도 깔려서 놓쳐도 노래가 이어진다.
     박자 맞추기 보정 pn.ofs(초): 기기에서 소리가 늦게 들리는 만큼. 음표는 (음표 시각 + 보정)에 선에 닿게 그리고, 판정도 같은 기준이라 보이는 대로 맞는다 */
  S.piano=S.piano||{best:{}};S.piano.best=S.piano.best||{};
  const pnCv=$('#pnCv'),pnX=pnCv.getContext('2d'),PNW=800,PNH=600,PNLINE=470,PNFALL=1.6,PNINK='#1b1a17';
  const PNGREAT=.08,PNGOOD=.15,PNSTAR=[70,85,95],PNOFS=.25;
  const PNC=['#ff6b6b','#ffd23f','#6fdc8c','#6fb8ff'],PNLX=[100,300,500,700];
  /* 악보: 마디마다 8칸(8분음표), 칸은 빈칸으로 나눈다. '.' 쉼, 'e5' 음 하나, 'e5+c5' 두 음 같이(높은 음이 가락).
     ch: 마디마다 반주 화음, 'F/C'는 반 마디씩. rep: 되풀이 수.
     가락은 모두 저작권이 끝난 옛 노래만 쓴다(출처는 tools/specs/piano.md). 노랫말은 넣지 않는다 */
  const PNEASY=LT=>LT('쉬움','Easy'),PNMID=LT=>LT('보통','Normal'),PNHARD=LT=>LT('어려움','Hard');
  const PNSONG=[
    {id:'airplane',ko:'비행기',en:'Mary’s Lamb',lv:PNEASY,bpm:100,rep:2,ch:['C','C','G','C','C','C','G','C'],
      bars:['e5 . d5 . c5 . d5 .','e5 . e5 . e5 . . .','d5 . d5 . d5 . . .','e5 . g5 . g5 . . .',
        'e5 . d5 . c5 . d5 .','e5 . e5 . e5 . . .','d5 . d5 . e5 . d5 .','c5 . . . . . . .']},
    {id:'star',ko:'작은 별',en:'Little Star',lv:PNEASY,bpm:95,ch:['C','F/C','F/C','G/C','C/F','C/G','C/F','C/G','C','F/C','F/C','G/C'],
      bars:['c5 . c5 . g5 . g5 .','a5 . a5 . g5 . . .','f5 . f5 . e5 . e5 .','d5 . d5 . c5 . . .',
        'g5 . g5 . f5 . f5 .','e5 . e5 . d5 . . .','g5 . g5 . f5 . f5 .','e5 . e5 . d5 . . .',
        'c5 . c5 . g5 . g5 .','a5 . a5 . g5 . . .','f5 . f5 . e5 . e5 .','d5 . d5 . c5 . . .']},
    {id:'butterfly',ko:'나비야',en:'Lightly Row',lv:PNEASY,bpm:112,ch:['C','G','C','C','C','G','C','C','G','G','C','C','C','G','C','C'],
      bars:['g5 . e5 . e5 . . .','f5 . d5 . d5 . . .','c5 . d5 . e5 . f5 .','g5 . g5 . g5 . . .',
        'g5 . e5 . e5 . e5 .','f5 . d5 . d5 . . .','c5 . e5 . g5 . g5 .','e5 . e5 . e5 . . .',
        'd5 . d5 . d5 . d5 .','d5 . e5 . f5 . . .','e5 . e5 . e5 . e5 .','e5 . f5 . g5 . . .',
        'g5 . e5 . e5 . . .','f5 . d5 . d5 . . .','c5 . e5 . g5 . g5 .','e5 . e5 . e5 . . .']},
    {id:'bridge',ko:'런던 다리',en:'London Bridge',lv:PNMID,bpm:112,rep:2,ch:['C','C','G','C','C','C','G','C'],
      bars:['g5 . . a5 g5 . f5 .','e5 . f5 . g5+e5 . . .','d5 . e5 . f5+d5 . . .','e5 . f5 . g5+e5 . . .',
        'g5 . . a5 g5 . f5 .','e5 . f5 . g5+e5 . . .','d5 . . . g5 . . .','e5 . c5 . . . . .']},
    {id:'farm',ko:'맥도널드 할아버지',en:'Old MacDonald',lv:PNMID,bpm:120,ch:['C','F/C','C/G','C','C','F/C','C/G','C','C','C','C','C','C','F/C','C/G','C'],
      bars:['c5 . c5 . c5 . g4 .','a4 . a4 . g4 . . .','e5+c5 . e5 . d5 . d5 .','c5 . . . . . g4 .',
        'c5 . c5 . c5 . g4 .','a4 . a4 . g4 . . .','e5+c5 . e5 . d5 . d5 .','c5 . . . . . g4 g4',
        'c5 . c5 . c5 . g4 g4','c5 . c5 . c5 . . .','c5 c5 c5 . c5 c5 c5 .','c5 c5 c5 c5 c5 . c5 .',
        'c5 . c5 . c5 . g4 .','a4 . a4 . g4 . . .','e5+c5 . e5 . d5 . d5 .','c5 . . . . . . .']},
    {id:'jingle',ko:'징글벨',en:'Jingle Bells',lv:PNHARD,bpm:144,
      ch:['C','C','C','F','F','G','G','C','C','C','C','F','F','G','G','C','C','C','C','C','F','C','Dm','G','C','C','C','C','F','C','G','C'],
      bars:['g4 . e5 . d5 . c5 .','g4 . . . . . . .','g4 . e5 . d5 . c5 .','a4 . . . . . . .','a4 . f5 . e5 . d5 .','b4 . . . . . . .','g5 . g5 . f5 . d5 .','e5+c5 . . . . . . .',
        'g4 . e5 . d5 . c5 .','g4 . . . . . . .','g4 . e5 . d5 . c5 .','a4 . . . . . . .','a4 . f5 . e5 . d5 .','g5 . g5 . g5 . g5 .','a5 . g5 . f5 . d5 .','c5 . . . g5 . . .',
        'e5 . e5 . e5+c5 . . .','e5 . e5 . e5+c5 . . .','e5 . g5 . c5 . . d5','e5+c5 . . . . . . .','f5 . f5 . f5 . f5 .','f5 . e5 . e5 . e5 .','e5 . d5 . d5 . e5 .','d5 . . . g5+d5 . . .',
        'e5 . e5 . e5+c5 . . .','e5 . e5 . e5+c5 . . .','e5 . g5 . c5 . . d5','e5+c5 . . . . . . .','f5 . f5 . f5 . f5 .','f5 . e5 . e5 . e5 .','g5 . g5 . f5 . d5 .','c5 . . . . . . .']}];
  const PNCH={C:['c3','c4','e4','g4'],Am:['a2','a3','c4','e4'],F:['f2','f3','a3','c4'],G:['g2','g3','b3','d4'],Dm:['d3','d4','f4','a4'],Bb:['bb2','bb3','d4','f4']};
  const pnMidi=n=>{const m=n.match(/^([a-g])(b?)(\d)$/);return {c:0,d:2,e:4,f:5,g:7,a:9,b:11}[m[1]]-(m[2]?1:0)+12*(+m[3]+1);};
  const pnHz=n=>440*2**((pnMidi(n)-69)/12);
  const PNLANEHZ=['c4','e4','g4','c5'].map(pnHz);/* 박자 맞추기 때와 음표가 없을 때 건반 소리 */
  /* 곡 하나를 음표·반주 목록으로 */
  const pnMake=s=>{const beat=60/s.bpm,bar=beat*4,ev=[],band=[],B=[],C=[];for(let r=s.rep||1;r>0;r--){B.push(...s.bars);C.push(...s.ch);}
    B.forEach((b,i)=>{const tk=b.split(' '),st=bar/tk.length;tk.forEach((c,j)=>{if(c!=='.')ev.push({t:i*bar+j*st,n:c.split('+').sort((x,y)=>pnMidi(x)-pnMidi(y))});});
      const L=C[i].split('/'),at=q=>PNCH[L[Math.floor(q/4*L.length)]];L.forEach((_,k)=>band.push({t:i*bar+k*bar/L.length,k:'pad',f:at(k*4/L.length).slice(1).map(pnHz),d:bar/L.length*.95}));
      for(let q=0;q<4;q+=s.bpm>120?1:2)band.push({t:i*bar+q*beat,k:'bass',f:pnHz(at(q)[0]),d:beat*(s.bpm>120?.95:1.9)});});
    /* 건반 정하기: 같은 음은 곡 내내 같은 건반. 가락에 나오는 음을 낮은 것부터 늘어놓고 네 묶음으로 자르는 방법 가운데,
       이어지는 서로 다른 두 음이 한 건반에 몰리는 일이 가장 적고(3점) 건반을 고루 쓰는 것을 고른다 */
    const mel=ev.map(e=>pnMidi(e.n[e.n.length-1])),ps=[...new Set(mel)].sort((a,b)=>a-b),K=ps.length;let lane=null,bs=1e9;
    for(let a=1;a<K-2;a++)for(let b=a+1;b<K-1;b++)for(let c=b+1;c<K;c++){const m=new Map(ps.map((p,i)=>[p,(i>=a)+(i>=b)+(i>=c)])),n=[0,0,0,0];let sc=0;
      mel.forEach((p,i)=>{n[m.get(p)]++;if(i&&mel[i-1]!==p&&m.get(mel[i-1])===m.get(p))sc+=3;});for(const q of n)sc+=Math.abs(q-mel.length/4)*.2;if(sc<bs){bs=sc;lane=m;}}
    const notes=[];ev.forEach((e,i)=>{const l=lane.get(mel[i]),a={t:e.t,l,f:pnHz(e.n[e.n.length-1]),s:0,mate:null};notes.push(a);
      /* 가락을 작게 깔아 둔다: 놓쳐도 노래가 이어진다 */
      band.push({t:e.t,k:'mel',f:a.f});
      if(e.n.length>1){const z=lane.get(pnMidi(e.n[0])),b={t:e.t,l:Math.min(l-1,z===undefined?l-1:z),f:pnHz(e.n[0]),s:0,mate:a};a.mate=b;notes.push(b);}});
    const end=B.length*bar,c0=PNCH.C;band.push({t:end,k:'pad',f:c0.slice(1).map(pnHz),d:bar});band.push({t:end,k:'bass',f:pnHz(c0[0]),d:bar});
    notes.sort((a,b)=>a.t-b.t||a.l-b.l);band.sort((a,b)=>a.t-b.t);return {notes,band,beat,end};};
  const pn={mode:'menu',song:0,t:0,notes:[],band:[],bi:0,beat:.6,end:0,got:0,max:0,great:0,good:0,miss:0,combo:0,clock:0,fx:[],flash:[0,0,0,0],bop:0,cal:null,next:-1,res:null,ofs:0};
  const PNDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const pnFit=()=>{const r=pnCv.getBoundingClientRect();if(!r.width)return;const d=PNDPR();pnCv.width=Math.round(r.width*d);pnCv.height=Math.round(r.height*d);pnX.setTransform(pnCv.width/PNW,0,0,pnCv.height/PNH,0,0);};
  window.addEventListener('resize',pnFit);
  /* ---- 소리 ---- */
  /* 전자 피아노: 사인파를 같은 높이의 사인파로 흔든다(FM). 처음에 살짝 반짝이고 둥글게 사라진다 (소리 후보 3번) */
  const pnKey=(f,when,vol)=>{if(!cAudio())return;const t=cAC.currentTime+Math.max(0,when||0),v=vol||.3,g=cAC.createGain();
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+1.3);g.connect(cAC.destination);
    const c=cAC.createOscillator(),m=cAC.createOscillator(),mg=cAC.createGain();c.frequency.value=f;m.frequency.value=f;
    mg.gain.setValueAtTime(f*1.8,t);mg.gain.exponentialRampToValueAtTime(f*.05,t+.5);m.connect(mg);mg.connect(c.frequency);c.connect(g);
    c.start(t);m.start(t);c.stop(t+1.35);m.stop(t+1.35);};
  /* 반주: 길게 이어지는 세모파 */
  const pnTri=(f,t,d,v)=>{const o=cAC.createOscillator(),g=cAC.createGain();o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d+.05);};
  const pnClick=(t,hi)=>{tone(hi?1760:1320,t,.05,'square',.08);};
  const pnPlay=(e,when)=>{const t=cAC.currentTime+Math.max(0,when);
    if(e.k==='mel')pnKey(e.f,when,.05);else if(e.k==='pad')for(const f of e.f)pnTri(f,t,e.d,.05);else pnTri(e.f,t,e.d,.15);};
  /* ---- 상태 ---- */
  const pnPct=()=>pn.max?Math.round(pn.got/pn.max*100):0;
  const pnStars=p=>PNSTAR.filter(v=>p>=v).length;
  const pnStart=i=>{if(S.piano.ofs===undefined){pnCalStart(i);return;}const s=PNSONG[i],m=pnMake(s);
    Object.assign(pn,{mode:'play',song:i,notes:m.notes,band:m.band,bi:0,beat:m.beat,end:m.end,t:-m.beat*4-.3,got:0,max:m.notes.length*2,great:0,good:0,miss:0,combo:0,fx:[],res:null,ofs:S.piano.ofs||0});
    cAudio();pnPaint();pnSay();pnCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const pnEnd=()=>{const s=PNSONG[pn.song],p=pnPct(),old=S.piano.best[s.id]||0,nb=p>old;if(nb){S.piano.best[s.id]=p;save();}
    pn.res={p,st:pnStars(p),nb,at:pn.clock};pn.mode='end';setTimeout(()=>sfx(pnStars(p)>=2?'perfect':'end'),200);
    if(nb&&p>0)toast(LT(`🎹 ${s.ko} 새 최고 기록! ${p}%`,`🎹 ${s.en}: new best ${p}%`));pnPaint();pnSay();};
  const pnStop=()=>{if(pn.mode==='menu')return;pn.mode='menu';pn.cal=null;pnPaint();pnSay();};
  /* 박자 맞추기: 100 BPM 딸깍 8번. 앞 2번은 버리고 나머지에 맞춰 누른 시각의 평균 차이 */
  const PNCALB=.6,PNCALN=8;
  const pnCalStart=next=>{Object.assign(pn,{mode:'cal',t:-.8,next:next===undefined?-1:next,cal:{taps:[],ci:0,done:new Set()},fx:[]});cAudio();pnPaint();pnSay();pnCv.parentNode.scrollIntoView({block:'center',behavior:'smooth'});};
  const pnCalEnd=()=>{const d=pn.cal.taps;let msg;
    if(d.length>=4){const v=d.reduce((a,b)=>a+b,0)/d.length;S.piano.ofs=Math.max(-PNOFS,Math.min(PNOFS,+v.toFixed(3)));msg=1;}else{if(S.piano.ofs===undefined)S.piano.ofs=0;msg=0;}
    save();pn.cal=null;const n=pn.next;pn.mode='menu';pn.calMsg=msg;if(n>=0)pnStart(n);else{pnPaint();pnSay();}};
  /* ---- 누르기 ---- */
  const pnHit=l=>{pn.flash[l]=.15;
    if(pn.mode==='cal'){pnKey(PNLANEHZ[l]);const c=pn.cal,k=Math.round(pn.t/PNCALB);if(k>=2&&k<PNCALN&&!c.done.has(k)){c.done.add(k);c.taps.push(pn.t-k*PNCALB);}return;}
    if(pn.mode!=='play')return;
    let b=null,bd=9,nx=null;for(const n of pn.notes){if(n.s||n.l!==l)continue;const d=pn.t-pn.ofs-n.t;if(d<-PNGOOD){nx=n;break;}if(Math.abs(d)<=PNGOOD&&Math.abs(d)<bd){b=n;bd=Math.abs(d);}}
    /* 맞으면 그 음. 음표 없는 데를 누르면 그 건반에 곧 올 음을 작게(점수·벌 없음) */
    if(!b){pnKey(nx?nx.f:PNLANEHZ[l],0,.12);return;}
    pnKey(b.f);b.s=1;const gr=bd<=PNGREAT;pn.got+=gr?2:1;pn[gr?'great':'good']++;pn.combo++;
    pn.fx.push({l,t:0,gr});pnPaint();};
  const pnPress=l=>{if(pn.mode==='menu'||pn.mode==='end'){pnHitMenu(l);return;}pnHit(l);};
  /* 노래 고르기 화면에서 건반 1~4 = 앞의 네 곡 고르기 */
  const pnHitMenu=l=>{if(pn.mode==='end'&&pn.clock-pn.res.at<.8)return;if(pn.mode==='end'){pn.mode='menu';pnPaint();pnSay();return;}if(l<4)pnStart(l);};
  const pnSay=()=>{const s=PNSONG[pn.song];$('#pnMsg').textContent=
    pn.mode==='cal'?LT('딸깍 소리에 맞춰 아무 건반이나 눌러요. 8번이에요.','Press any key along with the clicks. 8 clicks.')
    :pn.mode==='play'?LT('음표가 선에 닿을 때 같은 색 건반을 눌러요!','Press the matching key as each note touches the line!')
    :pn.mode==='end'?LT(`${s.ko}: ${pn.res.p}%, 별 ${pn.res.st}개! 딱 맞아요 ${pn.great} · 좋아요 ${pn.good} · 놓침 ${pn.miss}`,`${s.en}: ${pn.res.p}%, ${pn.res.st} ${pn.res.st===1?'star':'stars'}! Perfect ${pn.great} · Good ${pn.good} · Miss ${pn.miss}`)+(pn.res.nb&&pn.res.p?LT(' 새 최고 기록!',' New best!'):'')
    :pn.calMsg===0?LT('박자 맞추기에서 누른 게 적어서 그대로 뒀어요. 노래를 골라요.','Not enough taps to check the beat, so nothing changed. Pick a song.')
    :pn.calMsg===1?LT(`박자를 맞췄어요(${Math.round(S.piano.ofs*1000)}ms). 노래를 골라요.`,`Beat checked (${Math.round(S.piano.ofs*1000)} ms). Pick a song.`)
    :LT('판에서 노래를 골라요.','Pick a song on the board.');};
  const pnPaint=()=>{$('#pnScore').textContent=pn.mode==='play'||pn.mode==='end'?pnPct()+'%':'–';$('#pnStop').disabled=pn.mode==='menu';$('#pnCal').disabled=pn.mode==='play'||pn.mode==='cal';
    pnCv.setAttribute('aria-label',LT('네 줄로 내려오는 발바닥 음표와 피아노 건반 네 개','Paw notes falling down four lanes onto four piano keys'));};
  LANGCB.push(()=>{pnPaint();pnSay();});
  /* ---- 그리기 ---- */
  const pnY=n=>PNLINE-(n.t+pn.ofs-pn.t)*(PNLINE-40)/PNFALL;
  const pnCard=i=>({x:36+i%2*370,y:98+Math.floor(i/2)*114,w:358,h:104});
  const pnTxt=(x,s,px,cx,cy,al,fill)=>{x.font=`${px}px Jua,sans-serif`;x.textAlign=al||'center';x.textBaseline='middle';x.lineWidth=px/6;x.lineJoin='round';x.strokeStyle=PNINK;x.strokeText(s,cx,cy);x.fillStyle=fill||'#fff';x.fillText(s,cx,cy);};
  const pnStar=(x,cx,cy,r,on)=>{x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.closePath();x.fillStyle=on?'#ffd23f':'rgba(255,255,255,.2)';x.fill();x.lineWidth=3;x.strokeStyle=PNINK;x.stroke();};
  const pnCat=(x,cx,cy,s)=>{x.save();x.translate(cx,cy-pn.bop*6*s);x.scale(s,s);x.lineJoin='round';x.lineWidth=4;x.strokeStyle=PNINK;x.fillStyle='#ffb347';
    for(const k of [-1,1]){x.beginPath();x.moveTo(k*26,-24);x.lineTo(k*36,-58);x.lineTo(k*8,-38);x.closePath();x.fill();x.stroke();}
    x.beginPath();x.arc(0,0,40,0,7);x.fill();x.stroke();x.fillStyle=PNINK;for(const k of [-1,1]){x.beginPath();x.arc(k*14,-6,4.5,0,7);x.fill();}
    x.fillStyle='#ff8f8f';x.beginPath();x.arc(-24,8,6,0,7);x.arc(24,8,6,0,7);x.fill();x.beginPath();x.moveTo(-8,10);x.quadraticCurveTo(0,18,8,10);x.stroke();x.restore();};
  const pnPaw=(x,cx,cy,c,al)=>{x.globalAlpha=al;x.lineWidth=4;x.strokeStyle=PNINK;x.fillStyle=c;x.beginPath();x.arc(cx,cy,36,0,7);x.fill();x.stroke();
    x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.ellipse(cx,cy+8,13,10,0,0,7);x.fill();for(const [dx,dy] of [[-14,-10],[-5,-17],[5,-17],[14,-10]]){x.beginPath();x.arc(cx+dx,cy+dy,4.5,0,7);x.fill();}x.globalAlpha=1;};
  /* 아래 건반: 흰 건반 4개, 위쪽에 줄 색 띠, 사이사이 검은 건반 */
  const pnKeys=()=>{const x=pnX;for(let l=0;l<4;l++){const x0=l*200+6,p=pn.flash[l]>0?5:0;x.lineWidth=4;x.strokeStyle=PNINK;
      x.fillStyle=pn.flash[l]>0?'#fff3a8':'#fffdf6';x.beginPath();x.roundRect(x0,PNLINE+p,188,PNH-PNLINE+20,[0,0,14,14]);x.fill();x.stroke();
      x.fillStyle=PNC[l];x.fillRect(x0+2,PNLINE+p+2,184,16);x.beginPath();x.moveTo(x0,PNLINE+p+18);x.lineTo(x0+188,PNLINE+p+18);x.stroke();
      if(pn.mode==='play'||pn.mode==='cal')pnTxt(x,['D','F','J','K'][l],26,PNLX[l],PNLINE+90,'center','rgba(255,255,255,.95)');}
    x.fillStyle=PNINK;for(let l=1;l<4;l++){x.beginPath();x.roundRect(l*200-20,PNLINE+18,40,54,[0,0,8,8]);x.fill();}
    x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.moveTo(0,PNLINE);x.lineTo(PNW,PNLINE);x.stroke();};
  const pnDraw=()=>{const x=pnX;x.fillStyle='#2b2350';x.fillRect(0,0,PNW,PNH);
    for(let l=0;l<4;l++){x.globalAlpha=.1+pn.flash[l]*2;x.fillStyle=PNC[l];x.fillRect(l*200+8,0,184,PNLINE);}x.globalAlpha=1;
    x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;for(let l=1;l<4;l++){x.beginPath();x.moveTo(l*200,0);x.lineTo(l*200,PNLINE);x.stroke();}
    const play=pn.mode==='play';
    if(play){pnCat(x,400,70,.8);
      /* 박자마다 가로줄이 내려온다 */
      x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=2;const k0=Math.ceil((pn.t-pn.ofs)/pn.beat);for(let k=k0;k<k0+4;k++){const y=pnY({t:k*pn.beat});if(y>0&&y<PNLINE){x.beginPath();x.moveTo(0,y);x.lineTo(PNW,y);x.stroke();}}}
    pnKeys();
    if(play){for(const n of pn.notes){if(n.s)continue;const y=pnY(n);if(y<-50)break;if(y>PNH+50)continue;
        if(n.mate&&n.l<n.mate.l){const o=n.mate;if(!o.s){x.fillStyle='rgba(255,255,255,.75)';x.strokeStyle=PNINK;x.lineWidth=3;x.beginPath();x.roundRect(PNLX[n.l],y-7,PNLX[o.l]-PNLX[n.l],14,6);x.fill();x.stroke();}}
        pnPaw(x,PNLX[n.l],y,PNC[n.l],n.s===2?.3:1);}
      for(const f of pn.fx){const r=30+f.t*160,a=1-f.t*3;if(a<=0)continue;x.globalAlpha=a;x.strokeStyle=f.gr?'#fff3a8':'#fff';x.lineWidth=f.gr?8:5;x.beginPath();x.arc(PNLX[f.l],PNLINE,r,0,7);x.stroke();}x.globalAlpha=1;
      /* 위: 진행 막대와 점수 */
      const pr=Math.max(0,Math.min(1,pn.t/pn.end));x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,PNW,12);x.fillStyle='#ffd23f';x.fillRect(0,0,PNW*pr,12);
      pnTxt(x,pnPct()+'%',44,PNW-24,48,'right');if(pn.combo>=5)pnTxt(x,LT(`연속 ${pn.combo}`,`Combo ${pn.combo}`),30,24,46,'left','#fff3a8');
      if(pn.t<0){const c=Math.ceil(-pn.t/pn.beat);if(c>=1&&c<=4)pnTxt(x,String(c),120,400,250);}}
    else if(pn.mode==='cal'){const k=Math.round(pn.t/PNCALB),ph=pn.t-k*PNCALB,on=Math.abs(ph)<.08&&k>=0&&k<PNCALN;pnCat(x,400,150,1.3);
      x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,250,PNW,130);pnTxt(x,LT('딸깍 소리에 맞춰 눌러요','Tap along with the clicks'),40,400,290);
      for(let i=0;i<PNCALN;i++){x.beginPath();x.arc(400+(i-3.5)*56,345,on&&i===k?20:13,0,7);x.fillStyle=i<k||(i===k&&pn.t>=k*PNCALB-.02)?'#ffd23f':'rgba(255,255,255,.25)';x.fill();x.lineWidth=3;x.strokeStyle=PNINK;x.stroke();}}
    else{x.fillStyle='rgba(20,15,45,.72)';x.fillRect(0,0,PNW,PNLINE-26);
      if(pn.mode==='end'){const r=pn.res,s=PNSONG[pn.song];pnCat(x,400,110,1.1);pnTxt(x,LT(s.ko,s.en),44,400,200);for(let i=0;i<3;i++)pnStar(x,320+i*80,278,34,i<r.st);pnTxt(x,r.p+'%',64,400,356,'center','#fff3a8');
        if(pn.clock-r.at>.8)pnTxt(x,LT('판을 누르면 노래 고르기로 가요','Tap the board to pick a song'),30,400,418);}
      else{pnTxt(x,LT('노래를 골라요','Pick a song'),42,400,54);
        PNSONG.forEach((s,i)=>{const c=pnCard(i),b=S.piano.best[s.id];x.fillStyle='#fff7e6';x.strokeStyle=PNINK;x.lineWidth=4;x.beginPath();x.roundRect(c.x,c.y,c.w,c.h,20);x.fill();x.stroke();
          x.fillStyle=PNC[i%4];x.beginPath();x.arc(c.x+38,c.y+c.h/2,24,0,7);x.fill();x.stroke();pnTxt(x,String(i+1),28,c.x+38,c.y+c.h/2+2);
          x.font='32px Jua,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle=PNINK;x.fillText(LT(s.ko,s.en),c.x+74,c.y+36);
          x.font='24px Jua,sans-serif';x.fillStyle='#6b6152';x.fillText(s.lv(LT)+(b!==undefined?` · ${b}%`:''),c.x+74,c.y+74);
          for(let k=0;k<3;k++)pnStar(x,c.x+c.w-94+k*35,c.y+73,15,b!==undefined&&k<pnStars(b));});}}};
  /* ---- 한 프레임 ---- */
  let pnPrev=0;
  const pnStep=dt=>{pn.clock+=dt;for(let l=0;l<4;l++)pn.flash[l]=Math.max(0,pn.flash[l]-dt);pn.bop=Math.max(0,pn.bop-dt*4);
    for(const f of pn.fx)f.t+=dt;pn.fx=pn.fx.filter(f=>f.t<.4);
    if(pn.mode==='cal'){const a=cAudio();pn.t+=dt;const c=pn.cal;while(c.ci<PNCALN&&c.ci*PNCALB<pn.t+.1){if(a)pnClick(cAC.currentTime+Math.max(0,c.ci*PNCALB-pn.t),c.ci%4===0);c.ci++;}
      if(pn.t>(PNCALN-1)*PNCALB+.5)pnCalEnd();return;}
    if(pn.mode!=='play')return;const a=cAudio(),prevT=pn.t;pn.t+=dt;
    /* 들어가기 딸깍 4번 */
    for(let k=-4;k<0;k++){const ct=k*pn.beat;if(ct>=prevT+.1&&ct<pn.t+.1&&a)pnClick(cAC.currentTime+Math.max(0,ct-pn.t),k===-4);}
    if(a)while(pn.bi<pn.band.length&&pn.band[pn.bi].t<pn.t+.1){pnPlay(pn.band[pn.bi],pn.band[pn.bi].t-pn.t);pn.bi++;}else while(pn.bi<pn.band.length&&pn.band[pn.bi].t<pn.t+.1)pn.bi++;
    if(Math.floor((pn.t-pn.ofs)/pn.beat)!==Math.floor((prevT-pn.ofs)/pn.beat))pn.bop=1;
    for(const n of pn.notes){if(n.s)continue;if(pn.t-pn.ofs-n.t>PNGOOD){n.s=2;pn.miss++;pn.combo=0;}else if(n.t>pn.t)break;}
    if(pn.t>pn.end+pn.beat*2)pnEnd();};
  const pnLoop=ts=>{requestAnimationFrame(pnLoop);if($('#v-piano').hidden){pnPrev=0;if(pn.mode==='play'||pn.mode==='cal'){pn.mode='menu';pn.cal=null;}return;}
    if(!pnCv.width||Math.abs(pnCv.getBoundingClientRect().width*PNDPR()-pnCv.width)>2)pnFit();
    const dt=Math.max(0,Math.min(.04,pnPrev?(ts-pnPrev)/1000:0));pnPrev=ts;pnStep(dt);pnDraw();};
  requestAnimationFrame(pnLoop);
  /* ---- 입력 ---- */
  pnCv.addEventListener('pointerdown',e=>{e.preventDefault();const r=pnCv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*PNW,py=(e.clientY-r.top)/r.height*PNH;
    if(pn.mode==='menu'){const i=PNSONG.findIndex((_,i)=>{const c=pnCard(i);return px>=c.x&&px<=c.x+c.w&&py>=c.y&&py<=c.y+c.h;});if(i>=0)pnStart(i);return;}
    if(pn.mode==='end'){pnHitMenu(9);return;}pnHit(Math.max(0,Math.min(3,Math.floor(px/200))));});
  pnCv.addEventListener('contextmenu',e=>e.preventDefault());
  const pnBtn=(l,on)=>$('#pnB'+l).classList.toggle('on',on);
  for(let l=0;l<4;l++){const b=$('#pnB'+l);b.addEventListener('pointerdown',e=>{e.preventDefault();pnBtn(l,true);pnPress(l);});
    for(const k of ['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>pnBtn(l,false));b.addEventListener('contextmenu',e=>e.preventDefault());}
  const PNKEY={d:0,D:0,ArrowLeft:0,f:1,F:1,ArrowDown:1,j:2,J:2,ArrowUp:2,k:3,K:3,ArrowRight:3};
  window.addEventListener('keydown',e=>{if($('#v-piano').hidden||e.target.tagName==='INPUT')return;
    if(e.key in PNKEY){e.preventDefault();if(e.repeat)return;pnBtn(PNKEY[e.key],true);pnHit(PNKEY[e.key]);}
    else if(/^[1-6]$/.test(e.key)&&pn.mode!=='play'&&pn.mode!=='cal'){e.preventDefault();pn.mode='menu';pnStart(+e.key-1);}
    else if(e.key==='Escape')pnStop();});
  window.addEventListener('keyup',e=>{if(e.key in PNKEY)pnBtn(PNKEY[e.key],false);});
  $('#pnStop').onclick=()=>{pnStop();$('#pnStop').blur();};
  $('#pnCal').onclick=()=>{pnCalStart();$('#pnCal').blur();};
  ENTER.piano=()=>{pnFit();pnPaint();pnSay();};
  pnPaint();pnSay();
