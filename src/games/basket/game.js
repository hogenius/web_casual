  /* ===== 솔캣 블록 바구니 =====
     캔버스 논리 크기 800×980. 기획과 숫자: tools/specs/basket.md
     모형 = 작은 블록(복셀) 묶음. vb.on[i] = 블록이 아직 모형에 있나(규칙), vb.vis[i] = 화면에 그리나(날아가기 시작하면 0).
     받침(vb.tray)에 오른 바구니는 겉에 드러난 같은 색 블록을 vbSettle로 바로 가져가고, 그림(vb.fly)은 그 뒤를 따라간다.
     판을 만들 때 "바구니를 하나씩 올려 다 채우는 순서"(g.seq)를 먼저 정하므로 받침 1칸으로도 풀이가 있다 */
  S.basket=S.basket||{best:0,lv:1};
  const vbCv=$('#vbCv'),vbX=vbCv.getContext('2d'),VBW=800,VBH=980,VBINK='#1b1a17';
  /* 단계표: [몇 단계부터, 블록 수, 바구니 작은 크기, 큰 크기, 받침 칸 수, 함정 바구니 수] */
  const VBLV=[[1,1000,20,40,5,2],[3,1100,22,44,4,5],[6,1200,24,48,4,8],[10,1300,26,52,4,12],[15,1400,28,56,4,16]];
  /* 모형 속(겉 한 겹 아래)은 숨은 색 두 가지가 한 겹씩 번갈아 채워진다(모든 모형의 색과 헷갈리지 않는 보라·청록) */
  const VBHID=['#9b5de5','#00a6a6'];
  const VBGAP=.045,VBFLY=.28,VBMY=318,VBK=225;
  const VBROW=[[712,100,150],[826,76,116],[912,58,90]];
  const vbLv=()=>VBLV.filter(l=>S.basket.lv>=l[0]).pop();
  const VBDPR=()=>Math.min(3,window.devicePixelRatio||1);
  const vbFit=()=>{const r=vbCv.getBoundingClientRect();if(!r.width)return;const d=VBDPR();vbCv.width=Math.round(r.width*d);vbCv.height=Math.round(r.height*d);vbX.setTransform(vbCv.width/VBW,0,0,vbCv.height/VBH,0,0);};
  window.addEventListener('resize',vbFit);
  /* ---- 모형: f(x,y,z)는 -1~1 상자 안 한 점의 색 번호(-1 = 빈 곳). y가 위, +z가 앞.
     dots = [x,y,z,반지름,색]: 그 근처 블록(적어도 가장 가까운 1개)을 그 색으로. 작은 판에서도 눈이 사라지지 않게 ---- */
  const vbE=(x,y,z,a,b,c)=>(x/a)**2+(y/b)**2+(z/c)**2<=1;
  const vbD=(x,y,z,p,q,r)=>Math.hypot(x-p,y-q,z-r);
  const VBM=[
    {ko:'버섯',en:'Mushroom',c:['#ff5d5d','#ffffff','#c8a27a','#1b1a17'],f:(x,y,z)=>{
      if(y>=0&&vbE(x,y,z,.95,.82,.95))return [[0,.82,0],[.62,.45,.42],[-.62,.45,.42],[0,.45,.8],[.58,.42,-.48],[-.58,.42,-.48],[0,.5,-.75],[.88,.2,0],[-.88,.2,0]].some(p=>vbD(x,y,z,...p)<.26)?1:0;
      if(y<0&&y>-1&&x*x+z*z<=.16)return 2;return -1;},dots:[[-.15,-.4,.45,.07,3],[.15,-.4,.45,.07,3]]},
    {ko:'나무',en:'Tree',c:['#8a5a3a','#2fbf71','#a6e87a','#ff5d5d'],f:(x,y,z)=>{
      if(y<-.25&&y>-1&&x*x+z*z<.06*(y<-.82?2:1))return 0;
      if(vbD(x,y,z,0,.2,0)<.62||vbD(Math.abs(x),y,z,.42,-.02,0)<.44||vbD(x,y,Math.abs(z),0,0,.4)<.44||vbD(x,y,z,0,.58,0)<.42)return y>.5?2:1;return -1;},
      dots:[[.4,.38,.5,.12,3],[-.5,.05,.45,.12,3],[.12,-.15,.75,.12,3],[-.18,.6,.45,.12,3],[.72,.02,-.2,.12,3],[-.3,.22,-.62,.12,3],[.28,.62,-.38,.12,3]]},
    {ko:'당근',en:'Carrot',c:['#ff8a3d','#8a5a3a','#2fbf71','#c7e83a'],f:(x,y,z)=>{
      if(y>-1&&y<.42){const r=.1+.42*(y+1)/1.42;if(x*x+z*z<=r*r)return ((y+1)*4.2)%1<.22?1:0;}
      if(y>=.42&&y<1){const t=y-.42;for(const [a,b,c] of [[0,0,2],[.6,0,3],[-.6,0,3],[0,.6,2],[0,-.6,2]])if(Math.hypot(x-a*t,z-b*t)<.2)return c;}
      return -1;}},
    {ko:'펭귄',en:'Penguin',c:['#3f5fbf','#ffffff','#ff9f1c','#1b1a17'],f:(x,y,z)=>{
      if(y<-.8&&y>-1&&Math.abs(Math.abs(x)-.25)<.18&&z>-.1&&z<.6)return 2;
      if(Math.abs(x)<.14&&y>.1&&y<.34&&z>.3&&z<.85)return 2;
      if(vbE(x,y+.08,z,.62,.84,.58)){if(z>.12&&(vbE(x,y+.18,0,.45,.6,1)||y>.22&&y<.56&&Math.abs(Math.abs(x)-.22)<.17))return 1;return 0;}
      return -1;},dots:[[-.22,.4,.6,.06,3],[.22,.4,.6,.06,3]]},
    {ko:'물고기',en:'Fish',c:['#4d9bff','#a8dcff','#ffd23f','#ffffff','#1b1a17'],f:(x,y,z)=>{
      if(x>.48&&x<1&&Math.abs(y)<=(x-.42)*1.1&&Math.abs(z)<.16)return 2;
      if(y>.34&&y<.8&&x>-.38&&x<.3&&y-.34<(.3-x)*.9&&Math.abs(z)<.16)return 2;
      if(vbE(x+.12,y,z,.76,.54,.4))return y<-.2?1:0;return -1;},
      dots:[[-.56,.14,.36,.13,3],[-.56,.14,-.36,.13,3],[-.6,.14,.4,.05,4],[-.6,.14,-.4,.05,4]]},
    {ko:'오리',en:'Duck',c:['#ffd23f','#ff8a3d','#1b1a17','#ffffff'],f:(x,y,z)=>{
      if(x<-.6&&x>-1&&y>.12&&y<.36&&Math.abs(z)<.18)return 1;
      if(vbD(x,y,z,-.38,.34,0)<.42)return 0;
      if(vbE(x-.12,y+.38,z,.82,.48,.54))return Math.abs(z)>.3&&vbE(x-.24,y+.3,0,.42,.24,1)?3:0;
      if(x>.7&&x<1&&y>-.42&&y<-.08+(x-.7)*.8&&Math.abs(z)<.2)return 0;return -1;},
      dots:[[-.5,.44,.42,.07,2],[-.5,.44,-.42,.07,2]]},
    {ko:'솔캣',en:'Solcat',c:['#ffb347','#9b5a2a','#ff9ec4','#1b1a17','#fff3dc'],f:(x,y,z)=>{
      const ax=Math.abs(x);
      if(y>.3&&y<1&&Math.abs(ax-.52)<(1-y)*.5&&Math.abs(z)<.2)return z>.04&&Math.abs(ax-.52)<(1-y)*.27&&y<.85?2:0;
      if(vbE(x,y+.1,z,.88,.68,.68)){if(z>.3&&vbE(x,y+.32,0,.42,.22,1))return 4;if(y>.28&&z>-.2&&(ax<.08||Math.abs(ax-.27)<.07))return 1;return 0;}
      return -1;},dots:[[-.32,.04,.66,.09,3],[.32,.04,.66,.09,3],[0,-.14,.72,.06,2]]},
    {ko:'작은 집',en:'Little House',c:['#fff07a','#ff5d5d','#8a5a3a','#7fd6ff','#9a9a9a'],f:(x,y,z)=>{
      const ax=Math.abs(x),az=Math.abs(z);
      if(x>.3&&x<.56&&z>-.42&&z<-.12&&y>.3&&y<.98)return 4;
      if(y>=.12&&az<.74&&ax<=.9-(y-.12)*.95)return 1;
      if(ax<.68&&az<.58&&y<.12&&y>-1){if(z>.36&&Math.abs(x-.3)<.18&&y<-.36)return 2;if(z>.36&&Math.abs(x+.32)<.17&&Math.abs(y+.3)<.17||x>.5&&az<.2&&Math.abs(y+.3)<.17)return 3;return 0;}
      return -1;}},
    {ko:'로켓',en:'Rocket',c:['#ffffff','#ff5d5d','#7fd6ff','#ff8a3d','#ffd23f','#9a9a9a'],f:(x,y,z)=>{
      const r=Math.hypot(x,z),ax=Math.abs(x),az=Math.abs(z);
      if(y>=.4&&y<1&&r<=.4*(1-(y-.4)/.6)+.03)return 1;
      if(y>-.6&&y<.4&&r<=.4)return Math.abs(y+.12)<.07?5:0;
      if(y<=-.6&&y>-1&&r<=.26*(y+1)/.4+.02)return y>-.8?3:4;
      if(y>-.98&&y<-.2&&(az<.11&&ax<=.75-(y+.98)*.6||ax<.11&&az<=.75-(y+.98)*.6))return 1;return -1;},
      dots:[[0,.14,.44,.17,2]]},
    {ko:'케이크',en:'Cake',c:['#c98a4b','#ff9ec4','#ffffff','#ff5d5d','#7fd6ff','#ffd23f'],f:(x,y,z)=>{
      const r=Math.hypot(x,z);
      if(Math.abs(x)<.11&&Math.abs(z)<.11&&y>.28&&y<.98)return y>.76?5:4;
      if(y>-1&&y<-.3&&r<=.9)return Math.abs(y+.64)<.08?2:0;
      if(y>=-.3&&y<.28&&r<=.62)return Math.abs(y)<.07?2:1;return -1;},
      dots:[[.4,.34,0,.13,3],[-.4,.34,0,.13,3],[0,.34,.4,.13,3],[0,.34,-.4,.13,3],[.75,-.24,.2,.1,3],[-.7,-.24,.35,.1,3],[.2,-.24,-.75,.1,3],[-.3,-.24,-.7,.1,3],[.45,-.24,.62,.1,3]]}];
  const VBDIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  /* 모형을 블록으로: 블록 수가 목표에 가장 가까운(목표의 1.1배 이하) 크기 N을 고른다 */
  const vbBuild=(mi,target)=>{const m=VBM[mi],U=(N,i)=>(i+.5)/N*2-1;let best=null;
    for(let N=4;N<=28;N++){let k=0;for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let l=0;l<N;l++)if(m.f(U(N,i),U(N,j),U(N,l))>=0)k++;
      if(k&&k<=target*1.1&&(!best||Math.abs(k-target)<Math.abs(best.k-target)))best={N,k};}
    const N=best.N,id=new Int32Array(N*N*N).fill(-1),V=[];
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let l=0;l<N;l++){const p=[U(N,i),U(N,j),U(N,l)],c=m.f(...p);if(c>=0){id[i+N*(j+N*l)]=V.length;V.push({i,j,l,c,p});}}
    for(const [x,y,z,r,c] of m.dots||[]){let nb=null,nd=9;for(const v of V){const d=vbD(...v.p,x,y,z);if(d<r)v.c=c;if(d<nd){nd=d;nb=v;}}if(nb)nb.c=c;}
    /* 겉에서 몇 겹 안쪽인지(빈 곳에 닿은 블록 = 0) → 1겹부터 숨은 색 */
    const out=(x,y,z)=>x<0||y<0||z<0||x>=N||y>=N||z>=N||id[x+N*(y+N*z)]<0,dep=V.map(v=>VBDIR.some(([a,b,c])=>out(v.i+a,v.j+b,v.l+c))?0:-1),Q=[...V.keys()].filter(i=>!dep[i]);
    for(let h=0;h<Q.length;h++){const v=V[Q[h]];for(const [a,b,c] of VBDIR){const k=out(v.i+a,v.j+b,v.l+c)?-1:id[v.i+a+N*(v.j+b+N*(v.l+c))];if(k>=0&&dep[k]<0){dep[k]=dep[Q[h]]+1;Q.push(k);}}}
    V.forEach((v,i)=>{if(dep[i]>0)v.c=m.c.length+(dep[i]-1)%VBHID.length;});
    const mid=a=>(Math.min(...V.map(a))+Math.max(...V.map(a)))/2,ci=mid(v=>v.i),cj=mid(v=>v.j),cl=mid(v=>v.l);
    const P=V.map(v=>[v.i-ci,v.j-cj,v.l-cl]),C=V.map(v=>v.c);
    const nb=V.map(v=>VBDIR.map(([a,b,c])=>{const x=v.i+a,y=v.j+b,z=v.l+c;return x<0||y<0||z<0||x>=N||y>=N||z>=N?-1:id[x+N*(y+N*z)];}));
    /* 바구니는 겉 블록 중 가운데서 먼 것부터 가져간다(겉에서 한 겹씩 벗겨지게) */
    const d=P.map(p=>Math.hypot(...p)),order=[...V.keys()].sort((a,b)=>d[b]-d[a]||a-b),byC={};
    for(const i of order)(byC[C[i]]=byC[C[i]]||[]).push(i);
    return {mi,N,P,C,nb,byC,id,G:[ci,cj,cl],pal:[...m.c,...VBHID],R:Math.max(...d)+.9};};
  /* ---- 규칙: 겉 블록 = 여섯 면 중 하나라도 비어 있는 블록 ---- */
  const vbOpen=(B,on,i)=>B.nb[i].some(j=>j<0||!on[j]);
  /* 화면에 보이는 블록: 카메라 쪽을 향한 빈 면에서(가운데와 네 귀퉁이 근처 중 하나라도) 카메라 쪽으로 곧게 가며 다른 블록에 안 가리면 보임 */
  const vbSeen=(B,on,i,cam)=>{const N=B.N,[gi,gj,gl]=B.G,P=B.P[i],L=B.R*2;
    for(let d=0;d<6;d++){const n=VBDIR[d],dot=n[0]*cam[0]+n[1]*cam[1]+n[2]*cam[2];if(dot<.02)continue;const j=B.nb[i][d];if(j>=0&&on[j])continue;
      const u=VBDIR[(d+2)%6],v=VBDIR[(d+4)%6];
      for(const [a,b] of [[0,0],[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]]){let x=P[0]+n[0]*.5+u[0]*a+v[0]*b,y=P[1]+n[1]*.5+u[1]*a+v[1]*b,z=P[2]+n[2]*.5+u[2]*a+v[2]*b,hit=false;
        for(let t=.05;t<L;t+=.25){const X=Math.round(x+cam[0]*t+gi),Y=Math.round(y+cam[1]*t+gj),Z=Math.round(z+cam[2]*t+gl);if(X<0||Y<0||Z<0||X>=N||Y>=N||Z>=N)break;
          const k=B.id[X+N*(Y+N*Z)];if(k>=0&&k!==i&&on[k]){hit=true;break;}}
        if(!hit)return true;}}
    return false;};
  /* see가 있으면 화면에 보이는 블록만(놀 때), 없으면 겉 블록 모두(판 만들기·막힘 판정) */
  const vbTake=(B,on,c,see)=>{for(const i of B.byC[c]||[])if(on[i]&&vbOpen(B,on,i)&&(!see||see(i)))return i;return -1;};
  /* 받침 바구니들이 왼쪽부터 돌아가며 한 개씩 가져간다. 다 찬 바구니는 받침에서 내린다(keep이면 그대로 둠: 놀 때는 블록이 다 날아온 뒤 vbLoop에서 내림). 가져간 [블록, 바구니]를 out에 */
  const vbSettle=(B,on,tray,out,see,keep)=>{for(let ch=true;ch;){ch=false;for(let s=0;s<tray.length;s++){const b=tray[s];if(!b||b.need<=0)continue;const i=vbTake(B,on,b.c,see);if(i<0)continue;
    on[i]=0;b.need--;ch=true;if(out)out.push([i,b]);if(!b.need&&!keep)tray[s]=null;}}};
  /* ---- 판 만들기: 겉에 보이는 색 하나를 골라 바구니 하나로 가져갈 수 있는 만큼 → 차례(seq)를 4줄에 나눠 담는다 ---- */
  const vbGen=(mi,lv)=>{const B=vbBuild(mi,lv[1]),n=B.C.length,on=new Uint8Array(n).fill(1),seq=[];let left=n;
    while(left){const open=[...new Set(B.P.map((_,i)=>i).filter(i=>on[i]&&vbOpen(B,on,i)).map(i=>B.C[i]))],c=open[Math.floor(Math.random()*open.length)];
      const probe=[{c,need:1e9}];vbSettle(B,on.slice(),probe);const can=1e9-probe[0].need,rest=B.C.filter((v,i)=>v===c&&on[i]).length;
      let s=Math.min(can,lv[2]+Math.floor(Math.random()*(lv[3]-lv[2]+1)));if(can===rest&&rest-s<Math.ceil(lv[2]/2))s=rest<=lv[3]?rest:rest-Math.ceil(lv[2]/2);
      vbSettle(B,on,[{c,need:s}]);left-=s;seq.push({k:seq.length,c,n:s});}
    /* 4줄에 나눠 담기: 숨은 색 바구니 중 늦게 쓰는 것(함정)을 줄 앞쪽으로 당긴다. 받침 칸 수로 풀리는지 vbCheck로 보고, 안 되면 다시(20번 안 되면 함정 없이) */
    const nc=VBM[mi].c.length,trap=lv[5]?seq.filter(b=>b.c>=nc).slice(-lv[5]):[],deal=tr=>{const o=seq.map(b=>[tr.includes(b)?Math.random()*8:b.k+Math.random()*3,b]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),cols=[[],[],[],[]];
      for(const b of o){const mn=Math.min(...cols.map(q=>q.length)),ok=cols.filter(q=>q.length<=mn+1);ok[Math.floor(Math.random()*ok.length)].push(b);}return cols;};
    let cols;for(let t=0;t<20&&!(cols&&vbCheck(B,seq,cols,lv[4]));t++)cols=deal(trap);if(!vbCheck(B,seq,cols,lv[4]))cols=deal([]);
    return {B,seq,cols,cap:lv[4]};};
  /* 풀이 확인: 차례(seq)대로 올리되, 그 바구니 앞을 막은 바구니는 먼저 받침에 올려 둔다. 받침이 넘치지 않고 다 비면 풀림 */
  const vbCheck=(B,seq,cols,cap)=>{const on=new Uint8Array(B.C.length).fill(1),tray=Array(cap).fill(null),q=cols.map(c=>c.slice());
    const put=b=>{const s=tray.indexOf(null);if(s<0)return false;tray[s]={c:b.c,need:b.n};vbSettle(B,on,tray);for(let i=0;i<cap;i++)if(tray[i]&&tray[i].need<=0)tray[i]=null;return true;};
    for(const b of seq){const c=q.find(x=>x.includes(b));if(!c)continue;while(c[0]!==b)if(!put(c.shift()))return false;c.shift();if(!put(b))return false;}
    return !on.some(v=>v);};
  /* ---- 소리: 쏙 = 낮은 "톡", 올리기 = "슝", 다 참 = 오르골 "띵동", 막힘 = 낮게 "우웅", 성공 = "오르골 계단"(사용자가 후보 중 고름) ---- */
  const vbBox=(f,t,v)=>{for(const [m,a,d] of [[1,1,.3],[3,.16,.1],[5.4,.05,.04]]){const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.002);g.gain.setTargetAtTime(0,t+.002,d);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+d*7);}};
  const vbSlide=(t,f1,f2,v,len,tau)=>{const o=cAC.createOscillator(),g=cAC.createGain();o.frequency.setValueAtTime(f1,t);o.frequency.linearRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.003);g.gain.setTargetAtTime(0,t+len*.6,tau);o.connect(g);g.connect(cAC.destination);o.start(t);o.stop(t+len+tau*7);};
  const vbSnd=k=>{if(!cAudio())return;const t=cAC.currentTime;
    if(k==='up')vbSlide(t,400,800,.22,.09,.05);
    if(k==='pop'){if(t-vb.lastPop<.06)return;vb.lastPop=t;vbSlide(t,330,420,.16,.025,.025);}
    if(k==='done'){vbBox(1318.5,t,.16);vbBox(1568,t+.08,.13);}
    if(k==='stuck')vbSlide(t,392,294,.2,.25,.08);
    if(k==='win'){[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>vbBox(f,t+i*.09,.18));[1046.5,1318.5,1568].forEach((f,i)=>vbBox(f,t+.58,i?.11:.13));}};
  /* ---- 상태 ---- */
  const vb={g:null,on:null,vis:null,cols:[],tray:[],done:[],cap:5,extra:1,left:0,won:false,wonT:0,winSnd:false,stuck:false,
    yaw:-.5,pitch:.38,idle:99,hide:false,seen:[0,0],drag:null,fly:[],fx:[],clock:0,lastPop:0,faces:0};
  const vbStart=g=>{const n=g.B.C.length;Object.assign(vb,{g,on:new Uint8Array(n).fill(1),vis:new Uint8Array(n).fill(1),cols:g.cols.map(q=>q.map(b=>({...b,need:b.n,got:0,q:0,t:1}))),
    tray:Array(6).fill(null),done:[],cap:g.cap,extra:1,left:n,won:false,wonT:0,winSnd:false,stuck:false,hide:false,inside:false,drag:null,fly:[],fx:[]});vbPaint();vbSay();};
  const vbNew=()=>{const lv=S.basket.lv;vbStart(vbGen((lv-1)%VBM.length,vbLv()));vb.yaw=-.5;vb.pitch=.38;vb.idle=99;};
  const vbSlot=s=>{const w=112,g=16,x0=(VBW-(vb.cap*(w+g)-g))/2;return {x:x0+s*(w+g),y:590,w,h:100};};
  const vbColR=(ci,r)=>{const [y,h,w]=VBROW[r];return {x:115+ci*190-w/2,y,w,h};};
  const vbSlotIn=i=>{const s=vbSlot(i);return {x:s.x+5,y:s.y+6,w:s.w-10,h:s.h-10};};
  const vbRect=b=>{if(vb.tray[b.slot]!==b)return b.rect;const e=1-(1-Math.min(1,b.t))**3,to=vbSlotIn(b.slot),f=b.from;
    return {x:f.x+(to.x-f.x)*e,y:f.y+(to.y-f.y)*e,w:f.w+(to.w-f.w)*e,h:f.h+(to.h-f.h)*e};};
  /* 카메라 쪽 방향(모형 좌표). vbView의 rot에서 화면 앞(z)으로 가는 방향 */
  const vbCam=()=>{const cp=Math.cos(vb.pitch);return [-Math.sin(vb.yaw)*cp,Math.sin(vb.pitch),Math.cos(vb.yaw)*cp];};
  /* 바구니 올리기 → 화면에 보이는 블록 가져가기(돌리면 다시 봄) → 다 비면 성공.
     받침이 꽉 찼는데 어느 쪽으로 돌려도 가져갈 겉 블록이 없으면 막힘. 뒤에만 있으면 hide(돌려 보라고 알림) */
  const vbRun=()=>{const out=[],was=vb.stuck,B=vb.g.B,cam=vbCam(),memo=new Map();vb.seen=[vb.yaw,vb.pitch];
    vbSettle(B,vb.on,vb.tray,out,i=>{let v=memo.get(i);if(v===undefined){v=vbSeen(B,vb.on,i,cam);memo.set(i,v);}return v;},true);
    for(const [i,b] of out){b.q=Math.max(b.q,vb.clock+(b.t<1?.16:0))+VBGAP;vb.fly.push({i,b,at:b.q,t:-1});vb.left--;}
    if(!vb.left&&!vb.won){vb.won=true;vb.wonT=0;vb.drag=null;S.basket.best=Math.max(S.basket.best||0,S.basket.lv);S.basket.lv++;save();}
    const wait=vb.tray.some(b=>b&&b.need>0&&vbTake(B,vb.on,b.c)>=0),hide=vb.hide;
    /* 다 찼지만 블록이 날아오는 중인 바구니가 있으면 곧 칸이 비니 막힘이 아님 */
    vb.stuck=!vb.won&&vb.tray.slice(0,vb.cap).every(Boolean)&&!wait&&!vb.tray.some(b=>b&&b.need<=0);vb.hide=!vb.won&&wait;const ins=vb.inside;vb.inside=!vb.won&&!vb.stuck&&vb.tray.some(b=>b&&b.need>0&&vbTake(B,vb.on,b.c)<0);if(vb.stuck&&!was)vbSnd('stuck');
    if(out.length||vb.stuck!==was||vb.hide!==hide||vb.inside!==ins){vbPaint();vbSay();}};
  const vbPick=ci=>{if(vb.won||!vb.g)return false;const col=vb.cols[ci];if(!col||!col.length)return false;let s=-1;for(let i=0;i<vb.cap;i++)if(!vb.tray[i]){s=i;break;}if(s<0)return false;
    const b=col.shift();b.slot=s;b.from=vbColR(ci,0);b.t=0;vb.tray[s]=b;vbSnd('up');vbRun();vbPaint();vbSay();return true;};
  const vbMore=()=>{if(vb.won||!vb.extra)return;vb.extra=0;vb.cap=vb.g.cap+1;vbRun();vbPaint();vbSay();$('#vbMore').blur();};
  const vbRetry=()=>{if(vb.won){vbNew();}else vbStart(vb.g);$('#vbRetry').blur();};
  /* ---- 글 ---- */
  const vbSay=()=>{$('#vbMsg').textContent=vb.won?LT('모형을 다 모았어요! 다음 단계로 가 봐요.','You collected the whole model! On to the next stage.')
    :vb.stuck?(vb.extra?LT('받침이 꽉 찼는데 더 담을 블록이 없어요. 한 칸 더를 눌러 봐요.','The stand is full and no basket can take a block. Try One more spot.')
      :LT('받침이 꽉 찼어요. 다시 하기로 처음부터 해 봐요.','The stand is full. Press Try again to start this stage over.'))
    :vb.hide?LT('같은 색 블록이 뒤에 숨어 있어요. 모형을 돌려 보여 줘요.','Blocks of that color are hiding. Turn the model to show them.')
    :vb.inside?LT('기다리는 바구니의 색은 아직 모형 속에 있어요. 겉 블록을 먼저 치워요.','A waiting basket\'s color is still inside the model. Clear the outside blocks first.')
    :LT('맨 앞 바구니를 누르면 받침에 올라가 화면에 보이는 같은 색 블록을 모아요.','Tap a front basket to put it on the stand. It collects blocks of its color that you can see.');};
  const vbPaint=()=>{$('#vbScore').textContent=vb.won?S.basket.lv-1:S.basket.lv;$('#vbBestLine').textContent=S.basket.best?LT(`최고 ${S.basket.best}단계까지 깼어요`,`Best: ${S.basket.best} cleared`):'';
    $('#vbMoreT').textContent=LT(`한 칸 더 (${vb.extra}번)`,`One more spot (${vb.extra})`);$('#vbMore').disabled=vb.won||!vb.extra;
    $('#vbRetry').textContent=vb.won?LT('다음 단계','Next stage'):LT('다시 하기','Try again');$('#vbRetry').classList.toggle('go',vb.won);$('#vbPrev').disabled=S.basket.lv<=1;$('#vbNext').disabled=S.basket.lv>(S.basket.best||0);
    if(vb.g){const m=VBM[vb.g.B.mi];vbCv.setAttribute('aria-label',LT(`${m.ko} 블록 모형과 바구니`,`${m.en} block model and baskets`));}};
  LANGCB.push(()=>{vbPaint();vbSay();});
  /* ---- 조작: 끌면 돌리기, 맨 앞 바구니 누르기 ---- */
  const vbPt=e=>{const r=vbCv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*VBW,(e.clientY-r.top)/r.height*VBH];};
  const vbHit=(x,y)=>{for(let ci=0;ci<4;ci++){const r=vbColR(ci,0);if(x>r.x-18&&x<r.x+r.w+18&&y>r.y-14&&y<r.y+r.h+10)return ci;}return -1;};
  vbCv.addEventListener('pointerdown',e=>{e.preventDefault();if(vb.drag)return;const [x,y]=vbPt(e);try{vbCv.setPointerCapture(e.pointerId);}catch{}
    vb.drag={id:e.pointerId,x0:x,y0:y,yaw:vb.yaw,pitch:vb.pitch,moved:false,col:vbHit(x,y)};});
  vbCv.addEventListener('pointermove',e=>{const d=vb.drag;if(!d||d.id!==e.pointerId)return;const [x,y]=vbPt(e);if(!d.moved&&Math.hypot(x-d.x0,y-d.y0)>12)d.moved=true;
    if(d.moved){vb.idle=0;vb.yaw=d.yaw+(x-d.x0)*.0105;vb.pitch=Math.max(-.17,Math.min(.61,d.pitch+(y-d.y0)*.006));}});
  const vbUp=e=>{const d=vb.drag;if(!d||d.id!==e.pointerId)return;vb.drag=null;if(d.moved||e.type!=='pointerup')return;
    if(vb.won){if(vb.wonT>.6)vbRetry();return;}if(d.col>=0)vbPick(d.col);};
  for(const k of ['pointerup','pointercancel','lostpointercapture'])vbCv.addEventListener(k,vbUp);
  vbCv.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{if($('#v-basket').hidden||e.target.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter'))return;
    if('1234'.includes(e.key)&&e.key.length===1){e.preventDefault();vbPick(+e.key-1);return;}
    const r={ArrowLeft:[-.26,0],ArrowRight:[.26,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];
    if(r){e.preventDefault();vb.idle=0;vb.yaw+=r[0];vb.pitch=Math.max(-.17,Math.min(.61,vb.pitch+r[1]));return;}
    if(e.key===' '){e.preventDefault();if(vb.won)vbRetry();else if(vb.stuck)vbMore();}});
  $('#vbMore').onclick=vbMore;$('#vbRetry').onclick=vbRetry;
  /* 이전 단계: 다음에 할 단계의 바로 앞 단계(깬 직후면 방금 깬 단계)를 다시 한다. 다음 단계: 깬 적 있는 데 다음(최고+1)까지만 앞으로 */
  $('#vbNext').onclick=()=>{if(S.basket.lv>(S.basket.best||0))return;S.basket.lv++;save();vbNew();vbPaint();$('#vbNext').blur();};
  $('#vbPrev').onclick=()=>{if(S.basket.lv<=1)return;S.basket.lv--;save();vbNew();vbPaint();$('#vbPrev').blur();};
  $('#vbReset').onclick=()=>{if(S.basket.lv===1&&!vb.won)return;S.basket.lv=1;save();vbNew();$('#vbReset').blur();};
  /* ---- 그리기 ---- */
  const vbRGB=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
  const vbLight=h=>{const [r,g,b]=vbRGB(h);return (r*.3+g*.59+b*.11)/255>.72;};
  const vbInk=(x,w=4)=>{x.lineWidth=w;x.strokeStyle=VBINK;x.stroke();};
  /* 바구니: 손잡이, 엮은 몸통, 테두리, 남은 숫자 */
  const vbBasket=(x,r,col,num,dim)=>{col=col||'#d8d4c4';const cx=r.x+r.w/2,w=r.w,h=r.h,top=r.y+h*.3,lw=Math.max(2.5,w*.03);x.save();x.globalAlpha*=dim?.55:1;x.lineJoin=x.lineCap='round';
    x.beginPath();x.ellipse(cx,top+2,w*.3,h*.3,0,Math.PI,0);x.lineWidth=lw*2.6;x.strokeStyle=VBINK;x.stroke();x.lineWidth=lw*1.2;x.strokeStyle='#d9a25f';x.stroke();
    x.beginPath();x.moveTo(r.x+w*.04,top);x.lineTo(r.x+w*.96,top);x.lineTo(r.x+w*.86,r.y+h);x.lineTo(r.x+w*.14,r.y+h);x.closePath();x.fillStyle=col;x.fill();
    x.save();x.clip();x.strokeStyle='rgba(27,26,23,.16)';x.lineWidth=lw;x.beginPath();for(let i=1;i<3;i++){const yy=top+(r.y+h-top)*i/3;x.moveTo(r.x,yy);x.lineTo(r.x+w,yy);}
    for(let i=0;i<9;i++){const xx=r.x+w*(.1+i*.1),o=i%2?0:(r.y+h-top)/3;x.moveTo(xx,top+o);x.lineTo(xx,top+o+(r.y+h-top)/3);}x.stroke();
    x.fillStyle='rgba(255,255,255,.28)';x.fillRect(r.x,top,w*.2,h);x.restore();
    x.beginPath();x.moveTo(r.x+w*.04,top);x.lineTo(r.x+w*.96,top);x.lineTo(r.x+w*.86,r.y+h);x.lineTo(r.x+w*.14,r.y+h);x.closePath();vbInk(x,lw);
    x.beginPath();x.roundRect(r.x,top-h*.09,w,h*.18,h*.08);x.fillStyle=col;x.fill();x.fillStyle='rgba(255,255,255,.4)';x.fill();vbInk(x,lw);
    if(num!=null){x.font=`${Math.round(h*.4)}px Jua,sans-serif`;x.textAlign='center';x.textBaseline='middle';const ty=top+(r.y+h-top)*.55;
      if(vbLight(col)){x.fillStyle=VBINK;x.fillText(num,cx,ty);}else{x.lineWidth=h*.09;x.strokeStyle=VBINK;x.strokeText(num,cx,ty);x.fillStyle='#fff';x.fillText(num,cx,ty);}}
    x.restore();};
  /* 모형: 가까운 블록을 나중에(뒤에서 앞으로), 보이는 면만 */
  const vbFaceSet=[[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]],
    [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]]];
  const vbView=()=>{const B=vb.g.B,cy=Math.cos(vb.yaw),sy=Math.sin(vb.yaw),cp=Math.cos(vb.pitch),sp=Math.sin(vb.pitch),k=VBK/B.R;
    const rot=(X,Y,Z)=>{const x1=X*cy+Z*sy,z1=-X*sy+Z*cy;return [x1,Y*cp-z1*sp,Y*sp+z1*cp];};
    return {k,rot,pt:i=>{const [a,b,c]=rot(...B.P[i]);return [VBW/2+a*k,VBMY-b*k,c];}};};
  const vbModel=(x,V)=>{const B=vb.g.B,M=VBM[B.mi],L=[-.38,.62,.68],ln=Math.hypot(...L);
    const fill=VBDIR.map(n=>{const r=V.rot(...n);return r[2]>1e-6?.6+.4*Math.max(0,(r[0]*L[0]+r[1]*L[1]+r[2]*L[2])/ln):-1;});
    const sty=B.pal.map(h=>{const c=vbRGB(h);return fill.map(f=>f<0?null:`rgb(${c.map(v=>Math.round(Math.min(255,v*f+(f>.9?(f-.9)*120:0)))).join(',')})`);});
    const off=vbFaceSet.map(fs=>fs.map(o=>{const r=V.rot(...o);return [r[0]*V.k,-r[1]*V.k];}));
    const ids=[];for(let i=0;i<B.P.length;i++)if(vb.vis[i])ids.push([i,V.pt(i)]);ids.sort((a,b)=>a[1][2]-b[1][2]);
    x.lineJoin='round';x.lineWidth=Math.max(1,V.k*.05);x.strokeStyle='rgba(27,26,23,.28)';let nf=0;
    for(const [i,[sx,sy]] of ids)for(let d=0;d<6;d++){if(fill[d]<0)continue;const j=B.nb[i][d];if(j>=0&&vb.vis[j])continue;const o=off[d];
      x.beginPath();x.moveTo(sx+o[0][0],sy+o[0][1]);for(let q=1;q<4;q++)x.lineTo(sx+o[q][0],sy+o[q][1]);x.closePath();x.fillStyle=sty[B.C[i]][d];x.fill();x.stroke();nf++;}
    vb.faces=nf;};
  const vbDraw=()=>{const x=vbX,B=vb.g.B,M=VBM[B.mi],V=vbView();x.lineJoin=x.lineCap='round';
    const g=x.createLinearGradient(0,0,0,580);g.addColorStop(0,'#cfeaff');g.addColorStop(1,'#fdf6e3');x.fillStyle=g;x.fillRect(0,0,VBW,580);x.fillStyle='#fdf6e3';x.fillRect(0,580,VBW,VBH-580);
    x.fillStyle='rgba(27,26,23,.12)';x.beginPath();x.ellipse(VBW/2,VBMY+VBK*.9,VBK*.75,22,0,0,7);x.fill();
    vbModel(x,V);
    /* 위 글: 단계와 모형 이름, 남은 블록 */
    const txt=(s,a,b,al,c,sz=40)=>{x.font=`${sz}px Jua,sans-serif`;x.textAlign=al;x.textBaseline='middle';x.lineWidth=8;x.strokeStyle=VBINK;x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);};
    const lv=vb.won?S.basket.lv-1:S.basket.lv;txt(LT(`${lv}단계 · ${M.ko}`,`Stage ${lv} · ${M.en}`),26,40,'left','#fff');
    let nv=0;for(let i=0;i<vb.vis.length;i++)nv+=vb.vis[i];txt(LT(`블록 ${nv}`,`Blocks ${nv}`),VBW-26,40,'right','#fff',34);
    /* 받침 */
    for(let s=0;s<vb.cap;s++){const r=vbSlot(s);x.beginPath();x.roundRect(r.x,r.y,r.w,r.h,16);x.fillStyle=vb.stuck?'#ffd9d0':'#efe3c4';x.fill();x.lineWidth=4;x.strokeStyle=vb.stuck?'#e2553f':'rgba(27,26,23,.35)';x.stroke();}
    for(let s=0;s<vb.cap;s++){const b=vb.tray[s];if(b)vbBasket(x,vbRect(b),B.pal[b.c],b.n-b.got,false);}
    for(const f of vb.fx){const r=f.r,e=f.t;x.save();x.globalAlpha=1-e;vbBasket(x,{x:r.x+r.w*e*.15,y:r.y-e*90,w:r.w*(1-e*.3),h:r.h*(1-e*.3)},B.pal[f.c],null,false);x.restore();}
    /* 바구니 줄: 맨 앞만 누를 수 있음 */
    for(let ci=0;ci<4;ci++){const q=vb.cols[ci];for(let r=2;r>=0;r--){const b=q[r];if(!b)continue;vbBasket(x,vbColR(ci,r),B.pal[b.c],b.n,r>0);}
      if(!q.length){const r=vbColR(ci,0);x.beginPath();x.roundRect(r.x+10,r.y+20,r.w-20,r.h-20,16);x.setLineDash([10,8]);x.lineWidth=3;x.strokeStyle='rgba(27,26,23,.25)';x.stroke();x.setLineDash([]);}
      if(q.length>3){x.font='26px Jua,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(27,26,23,.55)';x.fillText('+'+(q.length-3),115+ci*190+62,VBROW[2][0]+40);}}
    /* 날아가는 블록 */
    for(const f of vb.fly){if(f.t<0)continue;const r=vbRect(f.b),tx=r.x+r.w/2,ty=r.y+r.h*.5,e=f.t,px=f.p[0]+(tx-f.p[0])*e,py=f.p[1]+(ty-f.p[1])*e-Math.sin(e*Math.PI)*70,s=V.k*(1-e)+20*e;
      x.beginPath();x.roundRect(px-s/2,py-s/2,s,s,s*.18);x.fillStyle=B.pal[B.C[f.i]];x.fill();x.lineWidth=2.5;x.strokeStyle=VBINK;x.stroke();}
    const band=(a,b)=>{x.fillStyle='rgba(17,20,50,.72)';x.fillRect(0,VBMY-50,VBW,100);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='40px Jua,sans-serif';x.fillText(a,VBW/2,VBMY-(b?18:0));if(b){x.font='28px Jua,sans-serif';x.fillText(b,VBW/2,VBMY+24);}};
    if(vb.won&&vb.wonT>.4){x.globalAlpha=Math.min(1,(vb.wonT-.4)*2);band(LT('다 모았어요!','All collected!'),LT('판을 누르면 다음 단계예요','Tap the board for the next stage'));x.globalAlpha=1;}
    else if(vb.stuck&&!vb.fly.length)band(LT('받침이 꽉 찼어요','The stand is full'),vb.extra?LT('아래 "한 칸 더"를 눌러 봐요','Try "One more spot" below'):LT('"다시 하기"로 처음부터 해요','Press "Try again"'));};
  let vbPrev=0;
  const vbLoop=ts=>{requestAnimationFrame(vbLoop);if($('#v-basket').hidden||!vb.g){vbPrev=0;vb.drag=null;return;}
    if(!vbCv.width||Math.abs(vbCv.getBoundingClientRect().width*VBDPR()-vbCv.width)>2)vbFit();
    const dt=Math.max(0,Math.min(.04,vbPrev?(ts-vbPrev)/1000:0));vbPrev=ts;vb.clock+=dt;
    /* 손을 떼면 바로 천천히(0.5초 동안 빨라져 초당 0.15) 돈다 */
    if(vb.drag)vb.idle=0;else{vb.idle+=dt;vb.yaw+=dt*.15*Math.min(1,vb.idle/.5);}
    if(vb.hide&&(Math.abs(vb.yaw-vb.seen[0])>.04||Math.abs(vb.pitch-vb.seen[1])>.04))vbRun();
    for(const s of vb.tray)if(s&&s.t<1)s.t+=dt/.2;
    const V=vbView();
    for(const f of vb.fly){if(f.t<0&&vb.clock>=f.at){f.t=0;f.p=V.pt(f.i);vb.vis[f.i]=0;}if(f.t<0)continue;f.t+=dt/VBFLY;
      if(f.t>=1){f.b.got++;vbSnd('pop');if(f.b.got===f.b.n){vb.fx.push({r:vbRect(f.b),c:f.b.c,t:0});if(vb.tray[f.b.slot]===f.b)vb.tray[f.b.slot]=null;vbSnd('done');vbRun();vbPaint();}}}
    vb.fly=vb.fly.filter(f=>f.t<1);for(const f of vb.fx)f.t+=dt/.4;vb.fx=vb.fx.filter(f=>f.t<1);
    if(vb.won&&!vb.fly.length){vb.wonT+=dt;if(!vb.winSnd){vb.winSnd=true;vbSnd('win');}}
    vbDraw();};
  requestAnimationFrame(vbLoop);
  ENTER.basket=()=>{if(!vb.g)vbNew();vbFit();vbPaint();vbSay();};
