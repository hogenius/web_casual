  /* ===== PC에서 화면에 맞게 키우기 =====
     마우스를 쓰는 넓은 화면(가로 1000px 이상)에서만 게임 화면을 통째로 확대(CSS zoom)해 한눈에 들어오게 한다. 휴대폰과 태블릿은 그대로.
     설명 글은 옆 칸에 자리가 있으면 그리로 옮겨 판 위의 높이를 줄인다. 이미 화면보다 긴 게임은 확대하지 않고 여백과 설명만 줄인다.
     게임 코드가 지킬 것: 누른 자리는 getBoundingClientRect의 비율로 셈한다. style의 px에 넣을 값은 pcR(요소)와 /pcFit.z를 쓴다(둘 다 확대 전 단위). */
  const pcFit={z:1,view:'home',moved:new Map()};
  const PCSKIP=['home','ranking','battle','money','rope'];/* 목록이거나 스스로 화면을 채우는 곳 */
  const pcR=el=>{const r=el.getBoundingClientRect(),z=pcFit.z;return {left:r.left/z,top:r.top/z,right:r.right/z,bottom:r.bottom/z,width:r.width/z,height:r.height/z};};
  const pcLead=(s,on)=>{const m=pcFit.moved.get(s);
    if(on&&!m){const l=s.querySelector('.band>.lead'),p=s.querySelector('.stage>.panel:last-child');if(!l||!p)return false;const mark=document.createComment('lead');l.before(mark);p.append(l);pcFit.moved.set(s,{l,mark});}
    else if(!on&&m){m.mark.replaceWith(m.l);pcFit.moved.delete(s);}
    return true;};
  const pcSize=()=>{const v=pcFit.view,s=$('#v-'+v),was=pcFit.z;s.style.zoom='';s.classList.remove('pcFit');pcLead(s,false);pcFit.z=1;
    if(!PCSKIP.includes(v)&&innerWidth>=1000&&matchMedia('(pointer:fine)').matches){
      const b=s.querySelector('.band'),room=innerHeight-4;s.classList.add('pcFit');
      const h=b.offsetHeight;if(pcLead(s,true)&&b.offsetHeight>h-8)pcLead(s,false);
      let z=Math.min(2,(innerWidth-20)/1290,room/b.offsetHeight);
      /* 판 크기가 화면 높이를 따라가는 게임은 확대하면 다시 길어지므로 몇 번 맞춰 본다 */
      for(let i=0;i<4&&z>1.02;i++){s.style.zoom=pcFit.z=z;const now=b.getBoundingClientRect().height;if(now<=room+2)break;z*=room/now;}
      if(z<=1.02){s.style.zoom='';pcFit.z=1;}}
    return pcFit.z!==was;};
  /* 게임마다 판을 다시 재는 resize 처리보다 먼저 돈다 */
  window.addEventListener('resize',e=>{if(e.isTrusted)pcSize();},true);
  const pcShow=v=>{if(v)pcFit.view=v;pcSize();if(!PCSKIP.includes(pcFit.view))window.dispatchEvent(new Event('resize'));};
  /* 놀다가 문제나 버튼이 늘어 화면을 넘치면 그만큼 줄인다. 다시 키우지는 않아서 크기가 들쭉날쭉하지 않다 */
  const pcGrow=new ResizeObserver(()=>{const s=$('#v-'+pcFit.view),b=s.querySelector('.band');if(pcFit.z<=1||!b||s.hidden)return;
    const now=b.getBoundingClientRect().height,room=innerHeight-4;if(now<=room+2)return;
    const z=pcFit.z*room/now;pcFit.z=z>1.02?z:1;s.style.zoom=pcFit.z>1?pcFit.z:'';window.dispatchEvent(new Event('resize'));});
  for(const v of views){const b=$('#v-'+v+' .band');if(b&&!PCSKIP.includes(v))pcGrow.observe(b);}
  document.fonts?.ready.then(()=>pcShow());LANGCB.push(()=>pcShow());
