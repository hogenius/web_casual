const $=s=>document.querySelector(s);
/* 켜고 끄는 버튼은 모두 이 스위치로 그린다: 이름 + 초록(켜짐)/회색(꺼짐) 알약. "켜짐/꺼짐" 글자는 쓰지 않는다. 모양은 base/css/toggle.css의 .sw */
const swSet=(b,label,on)=>{if(!b.classList.contains('sw')){b.classList.add('sw');b.setAttribute('role','switch');b.removeAttribute('aria-pressed');b.innerHTML='<span></span><i aria-hidden="true"></i>';}
  b.firstChild.textContent=label;b.setAttribute('aria-checked',String(!!on));};
