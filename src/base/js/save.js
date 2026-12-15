const fresh=()=>({acorn:{n:40,total:60,own:{sq:2}},found:[...BASE,'끓는 물','반죽'],fresh:['끓는 물','반죽'],best:null,cook:{}});
const save=()=>{try{localStorage.setItem('ttanjit-lab',JSON.stringify(S))}catch(e){}};
/* 토스트 알림: 2.2초 뒤 사라짐. 여러 개면 아래에서 위로 쌓인다 */
const toast=msg=>{let box=document.querySelector('.toastBox');
  if(!box){box=document.createElement('div');box.className='toastBox';box.setAttribute('role','status');document.body.appendChild(box);}
  while(box.children.length>=3)box.firstChild.remove();/* 한꺼번에 여러 개 성공해도 최근 3개만 */
  const el=document.createElement('div');el.className='toast';el.textContent=msg;box.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300);},2200);};
/* 한글 숫자: 1만 이상은 만·억·조·경 + 천·백·십, 앞 4자리만 (27,863,083 → 2천7백8십6만). 1만 미만은 1,234 */
const fmt=n=>{n=Math.floor(n);if(n<1e4)return n.toLocaleString('ko-KR');
  const p=10**(String(n).length-4);n=Math.floor(n/p)*p;
  const U=['','만','억','조','경'],grp=g=>g<100?String(g):[[1000,'천'],[100,'백'],[10,'십']].map(([v,t])=>{const d=Math.floor(g/v)%10;return d?d+t:'';}).join('')+(g%10||'');
  let s='';for(let i=U.length-1;i>=0;i--){const g=Math.floor(n/10**(4*i))%1e4;if(g)s+=grp(g)+U[i];}return s;};
const fullNum=n=>n>=1e4?` (${Math.floor(n).toLocaleString('ko-KR')})`:'';
const fmtR=n=>n<1e4?(Math.round(n*10)/10).toLocaleString('ko-KR'):fmt(n);
let S;
