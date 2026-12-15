  const CG={grill,bungeo};
  let cl=0;
  const cookLoop=t=>{const dt=Math.min(.05,(t-(cl||t))/1000);cl=t;cNow=t;let heat=0;
    for(const k in CG)if(!$('#v-'+k).hidden)heat+=CG[k].tick(dt);
    sizzleSet(heat,dt);
    requestAnimationFrame(cookLoop);};
  requestAnimationFrame(cookLoop);

