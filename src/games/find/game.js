  /* ===== 숨은 솔캣 찾기 =====
     그림 속에 흩어진 물건·동물 사이에서 솔캣(🐱)을 시간 안에 모두 찾아 누른다. 엉뚱한 곳을 누르면 -3초.
     단계마다 테마(공원 → 부엌 → 장난감 상자 → 바닷속 → 밤하늘 반복)가 바뀌고, 물건 수가 늘고 그림이 작아진다.
     솔캣 수: 1~2단계 1마리, 3~5단계 2마리, 6단계부터 3마리. 2단계부터 동물 얼굴이 섞이고, 5단계부터 호랑이·사자도 섞인다.
     솔캣을 덮을 만큼 가까운 물건은 솔캣보다 먼저(아래에) 그려서 솔캣이 가려지지 않게 한다.
     💡 힌트는 단계마다 한 번, 솔캣 근처를 동그라미로 알려 주고 5초가 줄어든다.
     시간이 다 되면 끝. 기록은 깬 단계 수. */
  S.find=S.find||{best:0};
  const fdCv=$('#fdCv'),fdX=fdCv.getContext('2d'),FW=480,FH=600,FTOP=12;
  const fdSc=document.createElement('canvas'),fdSX=fdSc.getContext('2d');
  const FDTH=[
    {n:['공원','the park'],bg:['#dff5c8','#9fd479'],e:'🌳 🌷 🌼 🍄 🪨 🦋 🐞 🐦 🌻 🍃 🌲 🐌'.split(' ')},
    {n:['부엌','the kitchen'],bg:['#fff6dc','#ffd98a'],e:'🍎 🍞 🧀 🥕 🍳 🧁 🍩 🍪 🥛 🍌 🍋 🥨'.split(' ')},
    {n:['장난감 상자','the toy box'],bg:['#ffeaf2','#ffb3cf'],e:'🧸 🪀 🎈 🧩 🎲 🚗 🪁 ⚽ 🎨 🎁 🪆 🚂'.split(' ')},
    {n:['바닷속','the sea'],bg:['#cdeaff','#5fa8e8'],e:'🐠 🐙 🦀 🐚 🪸 🐳 🦑 🐡 🫧 🐬 🐢 ⚓'.split(' ')},
    {n:['밤하늘','the night sky'],bg:['#4a5c96','#141b3d'],e:'⭐ 🌙 🪐 🌟 ✨ 🛸 🚀 ☄️ 🌠 💫 🛰️ 🌍'.split(' ')}];
  const FDANI='🐶 🐻 🐹 🐰 🦊 🐼 🐨 🐷 🐮 🐵 🐸'.split(' '),FDBIG=['🐯','🦁'];
