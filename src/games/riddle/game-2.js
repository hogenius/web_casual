  const rqFam=t=>/^세상에서/.test(t)?'w':/반대말/.test(t)?'o':/^개 중에/.test(t)?'d':/수록/.test(t)?'m':/있는데/.test(t)?'h':/^(.+)[은는] \1인데/.test(t)?'x':/웃으면|웃는/.test(t)?'l':t;
  const rqPick=()=>{const seen=new Set(S.riddle.seen||[]),fresh=rqShuffle(RQ.filter(q=>!seen.has(q[0]))),old=rqShuffle(RQ.filter(q=>seen.has(q[0]))),out=[],cnt={};
    for(const q of [...fresh,...old]){if(out.length>=10)break;const f=rqFam(q[0]);if((cnt[f]||0)>=2)continue;cnt[f]=(cnt[f]||0)+1;out.push(q);}
    for(const q of [...fresh,...old])if(out.length<10&&!out.includes(q))out.push(q);
    for(let i=1;i<out.length;i++)if(rqFam(out[i][0])===rqFam(out[i-1][0])){const j=out.findIndex((q,k)=>k>i&&rqFam(q[0])!==rqFam(out[i-1][0]));if(j>0)[out[i],out[j]]=[out[j],out[i]];}
    const ns=[...seen,...out.map(q=>q[0])];S.riddle.seen=RQ.filter(q=>!ns.includes(q[0])).length<10?out.map(q=>q[0]):ns;save();return out;};
  const rqCho=t=>[...t].map(c=>{const n=c.charCodeAt(0)-0xAC00;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)]:c;}).join('');
  const rqEarn=()=>Math.max(0,3-rq.wrong-(rq.hint?1:0));
  const rqPaint=()=>{$('#rqNo').textContent=LT(`문제 ${Math.min(rq.n,10)} / 10`,`Question ${Math.min(rq.n,10)} / 10`);$('#rqScore').textContent=`⭐ ${rq.pts}`;
    $('#rqBest').textContent=S.riddle.best?LT(`최고 기록: ⭐ ${S.riddle.best} / 30`,`Best: ⭐ ${S.riddle.best} / 30`):'';
    $('#rqHint').disabled=!rq.on||rq.done||rq.hint;$('#rqHint').hidden=rq.on&&rq.done;
    $('#rqNext').hidden=!(rq.on&&rq.done);$('#rqNext').textContent=rq.n>=10?LT('결과 보기','See results'):LT('다음 문제 →','Next →');
    $('#rqGo').textContent=rq.on?LT('푸는 중…','Solving…'):rq.res?LT('다시 시작','Play again'):LT('시작','Start');$('#rqGo').disabled=rq.on;};
  const rqAnsSay=()=>{const q=rq.q,a=$('#rqAns');a.innerHTML='';const b=document.createElement('b');b.textContent=`${q[3]} ${q[1]}`;a.append(b,LT(q[4],q[5]));};
  const rqNext=()=>{rq.n++;if(rq.n>10){rqEnd();return;}
    const q=rq.list[rq.n-1];Object.assign(rq,{q,wrong:0,hint:false,done:false,opts:rqShuffle([q[1],...q[2]])});
    $('#rqCat').textContent='🐱';$('#rqQ').textContent=q[0];$('#rqHintL').textContent='';$('#rqAns').hidden=true;
    $('#rqOpts').innerHTML=rq.opts.map((o,i)=>`<button type="button" data-i="${i}">${o}</button>`).join('');
    $('#rqMsg').textContent=LT('답은 무엇일까요?','What could the answer be?');rqPaint();};
  $('#rqOpts').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||!rq.on||rq.done||b.classList.contains('no'))return;
    const o=rq.opts[+b.dataset.i],cat=$('#rqCat');
    if(o===rq.q[1]){const e2=rqEarn();rq.pts+=e2;rq.done=true;b.classList.add('yes');
      $('#rqOpts').querySelectorAll('button').forEach(x=>x.disabled=x!==b);
      cat.textContent='😹';sfx(rq.wrong||rq.hint?'good':'perfect');rqAnsSay();$('#rqAns').hidden=false;
      $('#rqMsg').textContent=e2?LT(`딩동댕! ⭐ +${e2}`,`Ding dong! ⭐ +${e2}`):LT('딩동댕! 이번엔 별이 없지만 다음 문제에서 받아요.','Ding dong! No star this time, but go get one next!');rqPaint();return;}
    rq.wrong++;b.classList.add('no');sfx('bad');cat.textContent='😼';cat.classList.remove('bounce');void cat.offsetWidth;cat.classList.add('bounce');
    $('#rqMsg').textContent=LT(['땡! 다시 생각해 봐요.','땡! 그건 아니에요.','땡! 말장난일지도 몰라요.'][Math.min(rq.wrong-1,2)],['Buzz! Think again.','Buzz! Not that one.','Buzz! Maybe it\'s a pun.'][Math.min(rq.wrong-1,2)]);rqPaint();});
  $('#rqHint').onclick=()=>{if(!rq.on||rq.done||rq.hint)return;rq.hint=true;sfx('bonus');$('#rqHintL').textContent=rqCho(rq.q[1]);
    $('#rqMsg').textContent=LT('💡 답의 첫 자음이에요.','💡 These are the first consonants of the answer.');rqPaint();};
  $('#rqNext').onclick=()=>{if(rq.on&&rq.done)rqNext();};
  const rqEndSay=()=>{const p=rq.pts,nb=rq.res.nb;
    $('#rqQ').textContent=p===30?LT('🎉 30점 만점! 수수께끼 왕이에요!','🎉 A perfect 30! You\'re the riddle king!'):LT(`⭐ ${p}점 / 30점`,`⭐ ${p} / 30`);
    $('#rqMsg').textContent=LT((p>=25?'대단해요! ':p>=15?'잘했어요! ':'다시 하면 더 잘할 거예요. ')+(nb?'새 최고 기록!':''),(p>=25?'Amazing! ':p>=15?'Great job! ':'You\'ll do even better next time. ')+(nb?'New best record!':''));};
  const rqEnd=()=>{rq.on=false;rq.n=10;const nb=rq.pts>(S.riddle.best||0);if(nb){S.riddle.best=rq.pts;save();}rq.res={nb};
    $('#rqCat').textContent=rq.pts>=25?'😻':'🐱';$('#rqOpts').innerHTML='';$('#rqHintL').textContent='';$('#rqAns').hidden=true;rqEndSay();
    if(nb||rq.pts===30)sfx('perfect');if(rq.pts===30)toast(LT('🎉 수수께끼 왕! 30점 만점이에요','🎉 Riddle king! A perfect 30'));rqPaint();};
  $('#rqGo').onclick=()=>{if(rq.on)return;Object.assign(rq,{on:true,n:0,pts:0,list:rqPick(),res:null});sfx('start');rqNext();
    if(innerWidth<=720)$('.rqBox').scrollIntoView({block:'start',behavior:'smooth'});};
  const rqLang=()=>{if(rq.on&&rq.done)rqAnsSay();if(!rq.on){if(rq.res)rqEndSay();else $('#rqQ').textContent=LT('시작을 누르세요','Press Start');}rqPaint();};
  LANGCB.push(rqLang);rqLang();

