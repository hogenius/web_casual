/* 방문 수 집계 (GoatCounter, 쿠키 없음). solcat.my에서만 센다. 화면(게임)이 바뀔 때마다 /#게임이름 으로 1회 */
window.goatcounter={no_onload:true};
/* DAU: 브라우저마다 그날(이 기기 날짜) 처음 들어왔을 때만 /dau 를 1회 보낸다. 대시보드에서 /dau 를 일별로 보면 하루 방문 브라우저 수 */
window.__gcQ=[];
function gcSend(o){if(window.goatcounter.count)window.goatcounter.count(o);else window.__gcQ.push(o);}
function gcCount(v){if(location.hostname!=='solcat.my')return;gcSend({path:v==='home'?'/':'/#'+v});}
if(location.hostname==='solcat.my'){const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';
  s.dataset.goatcounter='https://hogenius.goatcounter.com/count';
  s.onload=()=>{for(const o of window.__gcQ.splice(0))window.goatcounter.count(o);};document.head.appendChild(s);
  const d=new Date(),day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
  try{if(localStorage.getItem('solcat-dau')!==day){localStorage.setItem('solcat-dau',day);gcSend({path:'/dau',title:'DAU (하루 첫 방문)'});}}catch(e){}}
