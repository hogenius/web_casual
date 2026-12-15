  /* ---------- 완벽한 동그라미 피자 ---------- */
  const pz=$('#pzCv'),pc=pz.getContext('2d');let pzW=0,pts=[],pzDrawing=false;
  const pzBoard=()=>{pc.clearRect(0,0,pzW,pzW);pc.fillStyle='#e9c48f';pc.fillRect(0,0,pzW,pzW);
    pc.strokeStyle='rgba(140,90,40,.22)';pc.lineWidth=2;for(let y=14;y<pzW;y+=26){pc.beginPath();pc.moveTo(0,y);pc.bezierCurveTo(pzW*.3,y+6,pzW*.6,y-6,pzW,y+3);pc.stroke();}};
  const pzFit=()=>{const r=pz.getBoundingClientRect(),d=window.devicePixelRatio||1;if(!r.width||r.width===pzW)return;pzW=r.width;
    pz.width=Math.round(pzW*d);pz.height=Math.round(pzW*d);pc.setTransform(d,0,0,d,0,0);pzBoard();};
  new ResizeObserver(pzFit).observe(pz);
  const pzPos=e=>{const r=pz.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  pz.addEventListener('pointerdown',e=>{pz.setPointerCapture(e.pointerId);pzDrawing=true;pts=[pzPos(e)];pzBoard();
    $('#pzScore').textContent='…';$('#pzCust').textContent='🧑‍🍳';pzSc=null;pzMsg=['빙 돌려서 시작한 곳으로 돌아오세요.','Go all the way around, back to where you started.'];pzPaint();pzShow(100);});
  pz.addEventListener('pointermove',e=>{if(!pzDrawing)return;const p=pzPos(e),q=pts[pts.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])<2)return;pts.push(p);
    pc.strokeStyle='#c8893d';pc.lineWidth=Math.max(6,pzW*.02);pc.lineCap='round';pc.beginPath();pc.moveTo(q[0],q[1]);pc.lineTo(p[0],p[1]);pc.stroke();
    const f=pzFitC();if(f){/* 그리는 중: 지금까지 그린 선이 원에 얼마나 붙어 있나. 너무 큰 원(거의 직선)은 깎는다 */
      $('#pzScore').textContent=pzShow(Math.max(0,Math.min(100,100-f.sd*300-Math.max(0,f.R/pzW-.55)*200))).toFixed(0)+'%';}});
  /* 원 맞추기(최소제곱, Kasa): 반 바퀴만 그려도 중심과 반지름을 찾는다 */
  const pzFitC=()=>{const n=pts.length;if(n<5)return null;let sx=0,sy=0,sxx=0,syy=0,sxy=0,sz=0,sxz=0,syz=0;
    for(const[x,y]of pts){const z=x*x+y*y;sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;sz+=z;sxz+=x*z;syz+=y*z;}
    const A=[[sxx,sxy,sx],[sxy,syy,sy],[sx,sy,n]],b=[-sxz,-syz,-sz],det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
    const D0=det(A);if(Math.abs(D0)<1e-9)return null;const col=i=>A.map((r,j)=>r.map((v,k)=>k===i?b[j]:v));
    const D=det(col(0))/D0,E=det(col(1))/D0,F=det(col(2))/D0,cx=-D/2,cy=-E/2,R2=cx*cx+cy*cy-F;if(!(R2>0))return null;const R=Math.sqrt(R2);
    const rs=pts.map(([x,y])=>Math.hypot(x-cx,y-cy));return {cx,cy,R,rs,sd:Math.sqrt(rs.reduce((a,r)=>a+(r-R)**2,0)/n)/R};};
  const pzShow=v=>{const el=$('#pzLive');if(v==null){el.hidden=true;return v;}el.hidden=false;el.textContent=(v===100&&pts.length<5?'100':v>=99.95?'100':v.toFixed(pzDrawing?0:1))+'%';el.dataset.lv=v>=90?2:v>=65?1:0;return v;};
  /* [최소 점수, 얼굴들, 손님 말들] — 점수 구간마다 무작위로 하나 */
  /* [최소 점수, 얼굴들, 손님 말들, 영어 손님 말들(같은 순서)] */
  const PZSAY=[
    [99.5,['👑','🤩'],['"이건 컴퍼스로 그린 거죠? 솔직히 말해요."','"수학 선생님이 이 피자를 교과서에 싣고 싶대요!"','"동그라미 대회 금메달! 피자는 덤이에요."','"너무 동그래서 굴러갈 것 같아요. 꽉 잡아요!"'],
      ['"You used a compass, right? Be honest."','"The math teacher wants to put this pizza in the textbook!"','"Gold medal in the Circle Contest! The pizza is just a bonus."','"So round it might roll away. Hold on tight!"']],
    [97,['😍','🤩'],['"완벽에 가까운 동그라미!"','"자로 잰 것 같아요. 아니, 자로는 동그라미를 못 재는데?"','"이 피자, 액자에 걸어 두고 싶어요."','"달님이 질투하겠어요."'],
      ['"An almost perfect circle!"','"Like you measured it with a ruler. Wait, can rulers even measure circles?"','"I want to frame this pizza and hang it on my wall."','"The Moon is going to be jealous."']],
    [93,['😍','😋'],['"와, 거의 보름달이에요!"','"이 정도면 피자 가게 사장님 해도 되겠어요."','"한 입 먹기 아까울 만큼 동그래요."','"친구들한테 자랑할 거예요. 사진 찍어도 돼요?"'],
      ['"Wow, it’s almost a full moon!"','"You could run your own pizza shop!"','"So round, I almost don’t want to bite it."','"I’m showing my friends. Can I take a picture?"']],
    [90,['😊','😋'],['"동그랗고 맛있어 보여요!"','"합격! 치즈 듬뿍 올려 주세요."','"살짝 아쉽지만 거의 완벽해요."','"우리 엄마 피자보다 동그래요. 엄마한테는 비밀!"'],
      ['"Round and yummy-looking!"','"You pass! Extra cheese, please."','"Just a tiny bit off, but almost perfect."','"Rounder than my mom’s pizza. Don’t tell her!"']],
    [85,['😊','🙂'],['"동그래요! 손이 아주 조금 떨렸나 봐요."','"맛있겠다~ 한 조각만 먼저 주세요."','"이 정도면 바퀴로 써도 잘 굴러가겠어요."','"동그라미 학교 우등생이네요."'],
      ['"Round! Your hand shook just a tiny bit."','"Looks yummy~ Can I have one slice first?"','"This would roll just fine as a wheel."','"A top student at Circle School!"']],
    [80,['🙂','😄'],['"꽤 동그래요. 배고프니까 통과!"','"모서리는 없는데 살짝 통통한 데가 있네요."','"피자는 맛이 중요하죠. 맛있어 보여요!"','"보름달 하루 전날 달 같아요."'],
      ['"Pretty round. I’m hungry, so you pass!"','"No corners, but it’s a little chubby in one spot."','"Taste is what matters, and it looks tasty!"','"Like the Moon the night before it’s full."']],
    [72,['🙂','🤔'],['"조금 찌그러졌지만 괜찮아요."','"달걀 프라이 같기도 하고… 피자 맞죠?"','"한쪽이 살짝 배가 나왔어요. 많이 먹었나 봐요."','"동그라미가 기지개를 켜다 멈춘 것 같아요."'],
      ['"A little squished, but that’s okay."','"Is it a fried egg… or a pizza? It’s a pizza, right?"','"One side has a little tummy. Did it eat too much?"','"Looks like a circle that froze in the middle of a big stretch."']],
    [65,['😅','🤔'],['"음… 동그라미 사촌쯤 되는 모양이네요."','"계란 모양 피자! 새로운 메뉴인가요?"','"눈 감고 먹으면 동그래요."','"피자가 바람에 살짝 날렸나 봐요."'],
      ['"Hmm… it looks like a circle’s cousin."','"Egg-shaped pizza! Is that a new menu item?"','"It’s round if I close my eyes."','"Did the wind blow your pizza a little?"']],
    [55,['😐','😅'],['"이건… 감자 모양인데요?"','"고구마 피자를 시킨 건 아니었는데…"','"구름 모양이네요. 맛도 구름처럼 폭신할까요?"','"피자가 춤추다가 굳었어요!"'],
      ['"This is… potato-shaped?"','"I didn’t order a sweet potato pizza…"','"It’s cloud-shaped. Is it fluffy like a cloud too?"','"The pizza froze in the middle of a dance!"']],
    [45,['😐','😵'],['"강아지 발바닥 모양 같아요. 귀엽긴 해요."','"이건 피자가 아니라 주먹밥 아닌가요?"','"모양이 너무 자유로워요!"','"오늘 피자가 기분이 안 좋은가 봐요."'],
      ['"Looks like a puppy’s paw. Cute, though."','"Isn’t this a rice ball, not a pizza?"','"That shape is very… free!"','"I think the pizza is in a bad mood today."']],
    [30,['😵','😱'],['"이 모양… 어느 나라 지도예요?"','"외계인이 주문한 피자인가요?"','"동그라미가 도망가다가 넘어졌어요!"','"피자가 아니라 아메바 같아요!"'],
      ['"This shape… which country’s map is it?"','"Did an alien order this pizza?"','"The circle tried to run away and tripped!"','"That’s not a pizza, that’s an amoeba!"']],
    [-1,['😭','🙀'],['"피자가 아니라 지도 같아요!"','"선생님, 이거 낙서죠? 숙제 검사받는 거 아니죠?"','"우리 고양이가 그린 줄 알았어요!"','"괜찮아요… 배만 부르면 돼요… 흑흑."'],
      ['"That’s not a pizza, that’s a map!"','"Teacher, this is a doodle, right? You’re not grading it, right?"','"I thought my cat drew this!"','"It’s okay… as long as I’m full… sniff."']]];
  const pzPick=a=>a[Math.floor(Math.random()*a.length)];
  /* [한국어, 영어] */
  const PZFAIL={
    short:[['너무 짧아요. 크게 한 바퀴 그려 보세요.','Too short. Draw one big loop!'],['손님: "이건 피자가 아니라 점 하나인데요?"','Customer: "That’s not a pizza, that’s a dot!"'],['손님: "꼬마 과자인가요? 크게 한 바퀴 부탁해요!"','Customer: "Is this a tiny cookie? One big loop, please!"']],
    small:[['피자가 너무 작아요. 손님 배가 안 차요.','The pizza is too small. The customer is still hungry.'],['손님: "개미용 피자인가요? 저는 사람이에요!"','Customer: "Is this pizza for ants? I’m a person!"'],['손님: "이걸로는 한 입도 안 돼요. 더 크게요!"','Customer: "That’s not even one bite. Bigger, please!"']],
    open:[['한 바퀴를 다 돌지 않았어요. 끝까지 이어 그려 보세요.','You didn’t go all the way around. Connect the ends!'],['손님: "피자가 반쪽이에요! 나머지는 누가 먹었어요?"','Customer: "It’s half a pizza! Who ate the rest?"'],['손님: "바나나 모양이네요. 끝까지 이어 주세요!"','Customer: "It’s banana-shaped. Please close the loop!"']]};
  /* 지금 보이는 말과 점수 (언어가 바뀌면 다시 그린다) */
  let pzMsg=['손님이 기다려요. 크게 한 바퀴!','The customer is waiting. Draw one big loop!'],pzSc=null;
  const pzPaint=()=>{$('#pzSay').textContent=LT(pzMsg[0],pzMsg[1]);if(pzSc!=null&&!pzDrawing)$('#pzScore').textContent=pzSc.toFixed(1)+LT('점',' pts');
    if(S.pizzaBest)$('#pzBest').textContent=LT(`최고 기록 ${S.pizzaBest.toFixed(1)}점`,`Best: ${S.pizzaBest.toFixed(1)} pts`);
    pz.setAttribute('aria-label',LT('피자 도우를 그리는 도마','Cutting board for drawing pizza dough'));};
  const pzFail=msg=>{pzShow(null);pzSc=null;$('#pzScore').textContent='—';$('#pzCust').textContent='🤔';pzMsg=msg;pzPaint();sfx('bad');};
  const pzBake=(cx,cy,R)=>{const path=new Path2D();path.moveTo(pts[0][0],pts[0][1]);for(const[x,y]of pts)path.lineTo(x,y);path.closePath();
    const layer=(k,fill,alpha)=>{pc.save();pc.globalAlpha=alpha||1;pc.translate(cx,cy);pc.scale(k,k);pc.translate(-cx,-cy);pc.fillStyle=fill;pc.fill(path);pc.restore();};
    pzBoard();pc.lineJoin='round';pc.fillStyle='#f0c987';pc.fill(path);pc.strokeStyle='#c8893d';pc.lineWidth=Math.max(8,R*.13);pc.stroke(path);
    layer(.86,'#d9412b');layer(.8,'#ffd95a',.85);
    const d=window.devicePixelRatio||1,inside=(x,y)=>pc.isPointInPath(path,(cx+(x-cx)/.78)*d,(cy+(y-cy)/.78)*d);
    let n=0;for(let i=0;i<80&&n<11;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R*.8,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(!inside(x,y))continue;n++;
      pc.beginPath();pc.arc(x,y,R*.1,0,6.283);pc.fillStyle='#b8322a';pc.fill();pc.lineWidth=2;pc.strokeStyle='#7a1f18';pc.stroke();}
    for(let i=0;i<60&&n<18;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R*.8,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(!inside(x,y))continue;n++;
      pc.save();pc.translate(x,y);pc.rotate(a);pc.beginPath();pc.ellipse(0,0,R*.07,R*.035,0,0,6.283);pc.fillStyle='#2f9e5b';pc.fill();pc.restore();}};
  const pzJudge=()=>{if(pts.length<12)return pzFail(pzPick(PZFAIL.short));
    const f=pzFitC();if(!f)return pzFail(pzPick(PZFAIL.short));
    const {cx,cy,rs}=f,R=rs.reduce((a,b)=>a+b)/rs.length;/* 중심은 원 맞추기, 반지름은 평균: 그리는 중 퍼센트와 같은 기준 */
    if(R<pzW*.12)return pzFail(pzPick(PZFAIL.small));
    let turn=0;for(let i=1;i<pts.length;i++){let a=Math.atan2(pts[i][1]-cy,pts[i][0]-cx)-Math.atan2(pts[i-1][1]-cy,pts[i-1][0]-cx);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;turn+=a;}
    if(Math.abs(turn)<Math.PI*1.75)return pzFail(pzPick(PZFAIL.open));
    const sd=Math.sqrt(rs.reduce((a,r)=>a+(r-R)**2,0)/rs.length)/R,last=pts[pts.length-1];
    const gap=Math.hypot(pts[0][0]-last[0],pts[0][1]-last[1])/R;
    const sc=Math.max(0,Math.min(100,100-sd*300-Math.max(0,gap-.2)*30));
    pzBake(cx,cy,R);pzShow(sc);
    const [,faces,says,saysE]=PZSAY.find(([m])=>sc>=m),face=pzPick(faces),k=Math.floor(Math.random()*says.length);
    pzSc=sc;pzMsg=['손님: '+says[k],'Customer: '+saysE[k]];$('#pzCust').textContent=face;
    if(!S.pizzaBest||sc>S.pizzaBest){S.pizzaBest=Math.round(sc*10)/10;save();}
    pzPaint();sfx(sc>=90?'perfect':sc>=65?'good':'bad');};
  const pzEnd=()=>{if(!pzDrawing)return;pzDrawing=false;pzJudge();};
  pz.addEventListener('pointerup',pzEnd);pz.addEventListener('pointercancel',pzEnd);
  pzPaint();LANGCB.push(pzPaint);
  ENTER.pizza=pzFit;

