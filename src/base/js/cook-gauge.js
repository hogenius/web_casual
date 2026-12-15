  /* 익힘 막대: 초록 칸(0.85~1.15)이 딱 좋음 */
  const gaugeRow=(y,label,d,col,lo=.85,hi=1.15,burn=1.4,max=1.6)=>{const W=74,x0=24,w=W*Math.min(d,max)/max;
    return `<text x="0" y="${y+7}" font-family="Jua" font-size="${label.length>4?6.5:8}" fill="#e8e3d8">${label}</text><rect x="${x0}" y="${y}" width="${W}" height="8" rx="2" fill="#15161a" stroke="#8a8f99" stroke-width="1"/>`
      +`<rect x="${x0}" y="${y}" width="${w.toFixed(1)}" height="8" rx="2" fill="${d>burn?'#e0332e':col}"/>`
      +`<rect x="${x0+W*lo/max}" y="${y-1.5}" width="${W*(hi-lo)/max}" height="11" rx="2" fill="none" stroke="#5cd68a" stroke-width="2"/>`;};
