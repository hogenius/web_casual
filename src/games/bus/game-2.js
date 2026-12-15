  ENTER.bus=()=>{if(!bs.cars.length&&!bs.queue.length)bsStart(S.bus.lv||1);else bsFit();};
  window.addEventListener('resize',()=>{if(!$('#v-bus').hidden)bsFit();});
  LANGCB.push(()=>{if($('#bsMsg'))$('#bsMsg').textContent=LT(...bs.msg);if(bs.act.length)bsBtns(bs.act);bsSlots();bsPaint();});

