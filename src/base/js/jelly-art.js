  /* ===== 젤리 그림 (젤리 쌓기, 블록 채우기가 같이 씀) =====
     젤리 한 덩어리: cells=[[칸x,칸y]], (ox,oy)=왼쪽 위, s=칸 크기. 칸 경계 없이 하나로 이어 그린다. 
     color=색, mark=속 무늬 1~7(색을 구별하기 어려운 사람도 알 수 있게), face: 0 없음, 1 눈 뜸, 2 잠듦, sq=눌린 정도 */
  const jyHas=cells=>{const h=new Set(cells.map(([a,b])=>a+','+b));return (a,b)=>h.has(a+','+b);};
  /* 덩어리 모양만 칠한다. e=안쪽으로 줄인 폭, r=모서리 둥글기 */
  const jyShape=(x,cells,ox,oy,s,e,r)=>{const H=jyHas(cells);x.beginPath();for(const [a,b] of cells){const px=ox+a*s,py=oy+b*s,R=H(a+1,b),D=H(a,b+1);x.roundRect(px+e,py+e,s-2*e,s-2*e,r);
      if(R)x.rect(px+s/2,py+e,s,s-2*e);if(D)x.rect(px+e,py+s/2,s-2*e,s);if(R&&D&&H(a+1,b+1))x.rect(px+s/2,py+s/2,s,s);}x.fill();};
  const jyBlob=(x,cells,ox,oy,s,color,mark,face,sq=0)=>{const H=jyHas(cells);
    x.save();
    if(sq){const bx=ox+(Math.min(...cells.map(c=>c[0]))+Math.max(...cells.map(c=>c[0]))+1)*s/2,by=oy+(Math.max(...cells.map(c=>c[1]))+1)*s;x.translate(bx,by);x.scale(1+sq*.6,1-sq);x.translate(-bx,-by);}
    x.fillStyle='#1b1a17';jyShape(x,cells,ox,oy,s,s*.02,s*.32);x.fillStyle=color;jyShape(x,cells,ox,oy,s,s*.09,s*.27);
    x.fillStyle=x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=s*.07;
    for(const [a,b] of cells){const cx=ox+(a+.5)*s,cy=oy+(b+.64)*s,r=s*.11;x.beginPath();
      if(mark===1)x.arc(cx,cy,r,0,7);else if(mark===2){x.moveTo(cx,cy-r*1.3);x.lineTo(cx+r*1.3,cy);x.lineTo(cx,cy+r*1.3);x.lineTo(cx-r*1.3,cy);}
      else if(mark===3){x.arc(cx,cy,r,0,7);x.stroke();continue;}else if(mark===4){x.moveTo(cx,cy-r*1.2);x.lineTo(cx+r*1.3,cy+r);x.lineTo(cx-r*1.3,cy+r);}
      else if(mark===6){x.rect(cx-r*.9,cy-r*.9,r*1.8,r*1.8);x.stroke();continue;}else if(mark===7){x.arc(cx-r*.9,cy,r*.6,0,7);x.arc(cx+r*.9,cy,r*.6,0,7);}
      else{x.rect(cx-r*1.3,cy-r*.4,r*2.6,r*.8);x.rect(cx-r*.4,cy-r*1.3,r*.8,r*2.6);}x.fill();}
    x.fillStyle='rgba(255,255,255,.7)';for(const [a,b] of cells)if(!H(a,b-1)){const l=H(a-1,b)&&!H(a-1,b-1)?0:s*.24,r=H(a+1,b)&&!H(a+1,b-1)?0:s*.24;x.fillRect(ox+a*s+l,oy+b*s+s*.17,s-l-r,s*.09);}
    if(face){/* 얼굴은 위쪽 가운데 칸 하나에 */
      const mid=cells.reduce((m,c)=>m+c[0],0)/cells.length,[a,b]=[...cells].sort((p,q)=>Math.abs(p[0]-mid)-Math.abs(q[0]-mid)||p[1]-q[1])[0],cx=ox+(a+.5)*s,cy=oy+(b+.5)*s;
      x.fillStyle=color;x.fillRect(cx-s*.24,cy-s*.1,s*.48,s*.42);x.fillStyle=x.strokeStyle='#1b1a17';x.lineWidth=s*.055;x.lineCap='round';
      for(const d of [-1,1]){x.beginPath();if(face===1){x.arc(cx+d*s*.18,cy,s*.065,0,7);x.fill();}else{x.arc(cx+d*s*.18,cy-s*.02,s*.085,.3,2.84);x.stroke();}}
      x.beginPath();x.arc(cx,cy+s*.07,s*.08,.4,2.74);x.stroke();}
    x.restore();};
