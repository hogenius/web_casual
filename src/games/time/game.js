  /* ---------- 우리 반 시간여행 ---------- */
  const NOW=new Date().getFullYear();
  /* [연도(기원전은 음수), 그림, 표시, 제목, 설명, 시대] */
  const TL=[
    [-13800000000,'💥','약 138억 년 전','빅뱅','아주 작고 뜨거운 한 점에서 우주가 갑자기 커지기 시작했어요. 시간과 공간도 이때 시작되었다고 봐요.','u'],
    [-13600000000,'✨','약 136억 년 전','첫 별들이 빛나다','우주에 퍼진 수소와 헬륨이 뭉쳐 첫 별들이 불을 켰어요.','u'],
    [-13000000000,'🌌','약 130억 년 전','은하가 자라다','별들이 모여 우리은하 같은 커다란 은하가 자라났어요.','u'],
    [-4600000000,'☀️','약 46억 년 전','태양이 태어나다','우리은하 한쪽에서 가스와 먼지 구름이 뭉쳐 태양이 되었어요.','u'],
    [-4540000000,'🌍','약 45억 년 전','지구가 태어나다','태양 둘레의 돌과 먼지가 부딪히고 뭉쳐 지구가 되었어요. 여기서부터 약 5억 4천만 년 전까지를 선캄브리아 시대라고 해요.','e'],
    [-4510000000,'🌙','약 45억 년 전','달이 생기다','화성만 한 천체가 지구와 부딪혀 튀어 나간 조각들이 뭉쳐 달이 되었다고 여겨져요.','e'],
    [-4400000000,'🌊','약 44억 년 전','첫 바다','뜨겁던 지구가 식으면서 비가 오래오래 내려 바다가 생겼어요.','e'],
    [-3800000000,'🦠','약 38억 년 전','첫 생명','바닷속에 아주 작은 생명이 처음 나타났다고 여겨져요.','e'],
    [-3500000000,'🪨','약 35억 년 전','스트로마톨라이트','남세균이 층층이 쌓아 만든 돌이에요. 지금도 오스트레일리아 바닷가에서 자라요.','e'],
    [-2400000000,'🫧','약 24억 년 전','공기에 산소가 생기다','남세균이 햇빛으로 만든 산소가 바다와 공기에 쌓이기 시작했어요.','e'],
    [-2000000000,'🧫','약 20억 년 전','핵이 있는 세포','세포 안에 핵이 있는 조금 더 복잡한 생물이 나타났어요. 우리 몸의 세포도 이런 세포예요.','e'],
    [-720000000,'❄️','약 7억 2천만 년 전','눈덩이 지구','지구 거의 전체가 얼음으로 덮였던 때가 있었다고 봐요.','e'],
    [-575000000,'🪼','약 5억 7천만 년 전','에디아카라 생물','뼈도 껍데기도 없는 말랑한 생물들이 바다 밑에 살았어요.','e'],
    [-539000000,'🦐','약 5억 4천만 년 전','캄브리아기 대폭발','눈과 껍데기, 다리를 가진 동물들이 한꺼번에 나타났어요. 삼엽충도 이때 등장했어요. 고생대의 시작이에요.','p'],
    [-470000000,'🌿','약 4억 7천만 년 전','식물이 땅으로','이끼 같은 작은 식물이 처음 땅 위로 올라왔어요.','p'],
    [-375000000,'🐟','약 3억 7,500만 년 전','물고기가 땅을 넘보다','다리처럼 튼튼한 지느러미를 가진 물고기 틱타알릭이 얕은 물가에 살았어요.','p'],
    [-320000000,'🪰','약 3억 2천만 년 전','거대한 숲과 큰 잠자리','양치식물 숲이 우거지고, 날개 길이가 70cm 가까운 잠자리가 날아다녔어요. 이 숲이 묻혀 석탄이 되었어요.','p'],
    [-252000000,'🌋','약 2억 5,200만 년 전','가장 큰 대멸종','화산이 크게 터지면서 바다 생물 열에 아홉이 사라졌어요. 고생대가 끝나고 중생대가 시작돼요.','p'],
    [-230000000,'🦕','약 2억 3천만 년 전','첫 공룡','몸집이 개만 한 첫 공룡들이 나타났어요. 그때 땅은 판게아라는 하나의 큰 대륙이었어요.','m'],
    [-200000000,'🐭','약 2억 년 전','작은 포유류','쥐만 한 포유류가 공룡 발밑에서 조용히 살았어요.','m'],
    [-175000000,'🗺️','약 1억 7,500만 년 전','대륙이 갈라지다','판게아가 쪼개지기 시작해 지금의 대륙들로 천천히 멀어졌어요.','m'],
    [-150000000,'🪶','약 1억 5천만 년 전','시조새','깃털과 날개를 가진 공룡이에요. 새가 공룡에서 왔다는 단서예요.','m'],
    [-130000000,'🌸','약 1억 3천만 년 전','첫 꽃','꽃을 피우는 식물이 나타났어요. 벌 같은 곤충과 함께 퍼져 나갔어요.','m'],
    [-68000000,'🦖','약 6,800만 년 전','티라노사우루스','가장 유명한 육식 공룡이 북아메리카를 걸어 다녔어요.','m'],
    [-66000000,'☄️','약 6,600만 년 전','공룡이 사라지다','커다란 운석이 떨어진 뒤 새를 뺀 공룡이 모두 사라졌어요. 신생대의 시작이에요.','c'],
    [-50000000,'🐋','약 5천만 년 전','고래의 조상','네 발로 걷던 고래의 조상이 점점 바다로 들어갔어요.','c'],
    [-7000000,'🐒','약 700만 년 전','사람과 침팬지가 갈라지다','사람과 침팬지의 조상이 서로 다른 길을 걷기 시작했다고 봐요.','c'],
    [-3200000,'🦴','약 320만 년 전','루시','두 발로 걸은 오스트랄로피테쿠스 화석이에요. 발견한 날 들은 노래 제목을 따서 루시라고 불렀어요.','c'],
    [-2600000,'🔨','약 260만 년 전','첫 돌 도구와 빙하기','돌을 깨뜨려 날카로운 도구를 만들었어요. 비슷한 때 추웠다 따뜻했다를 되풀이하는 빙하기가 시작되었어요.','c'],
    [-1000000,'🔥','약 100만 년 전','불을 쓰다','동굴에서 불을 쓴 흔적이 나왔어요. 불로 음식을 익히고 몸을 녹였어요.','c'],
    [-300000,'🧍','약 30만 년 전','우리 같은 사람이 나타나다','아프리카에서 지금 사람과 같은 종인 호모 사피엔스가 나타났어요.','c'],
    [-60000,'🚶','약 6만 년 전','아프리카 밖으로','사람들이 아프리카를 떠나 아시아와 유럽, 오스트레일리아로 퍼져 나갔어요.','c'],
    [-40000,'🎨','약 4만 년 전','동굴 벽화','동굴 벽에 동물과 손바닥을 그렸어요. 지금 남아 있는 가장 오래된 그림들이에요.','c'],
    [-13000,'🐕','약 1만 5천 년 전','개와 친구가 되다','늑대가 사람 곁에서 살면서 개가 되었어요. 언제부터인지는 아직 연구 중이에요.','c'],
    [-10000,'🌾','약 1만 2천 년 전','농사를 짓다','마지막 빙하기가 끝나고 사람들이 밀과 보리를 심어 한곳에 머물러 살기 시작했어요.','c'],
    [-8000,'🏺','약 1만 년 전','빗살무늬 토기','한반도의 신석기 사람들이 강가에 마을을 이루고 빗살무늬 토기를 만들었어요.','h'],
    [-3200,'✍️','기원전 3200년쯤','글자를 쓰다','메소포타미아 사람들이 진흙판에 쐐기 모양 글자를 새겼어요. 기록이 시작되었어요.','h'],
    [-2560,'🔺','기원전 2560년쯤','피라미드','이집트에서 쿠푸 왕의 대피라미드를 지었어요. 돌덩이가 200만 개가 넘어요.','h'],
    [-2333,'⛰️','기원전 2333년','고조선','삼국유사에는 단군왕검이 이때 고조선을 세웠다고 적혀 있어요.','h'],
    [-1000,'🗿','기원전 1000년쯤','고인돌','청동기 시대 사람들이 큰 돌로 무덤을 만들었어요. 우리나라에는 고인돌이 아주 많아요.','h'],
    [-776,'🏃','기원전 776년','첫 올림픽','그리스 올림피아에서 달리기 경주를 했다는 기록이 남아 있어요.','h'],
    [-221,'🧱','기원전 221년','진나라의 통일','진시황이 중국을 하나로 합치고 북쪽 성벽들을 이어 쌓게 했어요.','h'],
    [-57,'👑','기원전 57년','신라가 세워지다','박혁거세가 신라를 세웠다고 전해져요.','h'],
    [-37,'🏹','기원전 37년','고구려가 세워지다','활을 잘 쏜 주몽이 고구려를 세웠다고 전해져요.','h'],
    [-18,'⛵','기원전 18년','백제가 세워지다','주몽의 아들 온조가 백제를 세웠다고 전해져요. 이제 삼국 시대예요.','h'],
    [372,'📚','372년','고구려 태학','고구려 소수림왕이 나라의 학교 태학을 세우고 불교를 받아들였어요.','h'],
    [414,'🪨','414년','광개토대왕릉비','장수왕이 아버지 광개토대왕의 업적을 큰 돌비석에 새겼어요.','h'],
    [676,'🤝','676년','신라의 삼국 통일','신라가 당나라 군대를 몰아내고 삼국 통일을 이루었어요.','h'],
    [698,'🐻','698년','발해가 세워지다','대조영이 고구려를 이어 발해를 세웠어요.','h'],
    [751,'🛕','751년','불국사와 석굴암','신라 사람들이 불국사를 넓히고 석굴암을 만들기 시작했어요.','h'],
    [828,'🚢','828년','장보고의 청해진','장보고가 완도에 청해진을 세우고 바다 무역을 이끌었어요.','h'],
    [918,'🏯','918년','고려가 세워지다','왕건이 고려를 세웠어요. 영어 이름 Korea가 고려에서 나왔다고 해요.','h'],
    [993,'🗣️','993년','서희의 외교 담판','서희가 싸우지 않고 말로 거란군을 돌려보내고 땅까지 얻었어요.','h'],
    [1019,'⚔️','1019년','귀주대첩','강감찬 장군이 귀주에서 거란군을 크게 물리쳤어요.','h'],
    [1145,'📖','1145년','삼국사기','김부식 등이 삼국의 역사를 정리해 삼국사기를 펴냈어요.','h'],
    [1251,'📜','1251년','팔만대장경 완성','나무판 8만 장이 넘는 대장경을 오랜 시간에 걸쳐 완성했어요.','h'],
    [1377,'🖨️','1377년','직지','금속활자로 찍은 책 가운데 지금 남아 있는 가장 오래된 책이에요.','h'],
    [1392,'🏛️','1392년','조선이 세워지다','이성계가 조선을 세웠어요.','h'],
    [1441,'🌧️','1441년','측우기','비가 얼마나 왔는지 재는 측우기를 만들었어요.','h'],
    [1443,'🔤','1443년','한글을 만들다','세종대왕이 훈민정음을 만들었어요. 1446년에 온 백성에게 알렸어요.','h'],
    [1492,'🧭','1492년','콜럼버스의 항해','콜럼버스가 대서양을 건너 아메리카 대륙에 닿았어요.','h'],
    [1592,'🐢','1592년','임진왜란과 거북선','이순신 장군이 거북선과 함께 바다를 지켰어요.','h'],
    [1610,'🌿','1610년','동의보감','허준이 우리 몸과 약초에 대한 지식을 모아 동의보감을 완성했어요.','h'],
    [1796,'🏰','1796년','수원 화성','정조 때 정약용이 만든 거중기를 써서 수원 화성을 다 지었어요.','h'],
    [1876,'⚓','1876년','나라의 문을 열다','강화도 조약을 맺고 다른 나라와 무역을 시작했어요.','n'],
    [1879,'💡','1879년','오래 켜지는 전구','에디슨이 오래 켜지는 전구를 만들어 밤이 밝아지기 시작했어요.','n'],
    [1903,'✈️','1903년','첫 비행기','라이트 형제가 엔진 달린 비행기로 처음 하늘을 날았어요. 12초 동안!','n'],
    [1919,'🇰🇷','1919년','3·1 운동','온 나라 사람들이 태극기를 들고 독립 만세를 외쳤어요.','n'],
    [1945,'🎉','1945년','광복','8월 15일, 빼앗겼던 나라를 되찾았어요.','n'],
    [1950,'🕊️','1950년','6·25 전쟁','남과 북이 3년 동안 전쟁을 했어요. 지금도 평화를 바라는 이유예요.','n'],
    [1969,'🌕','1969년','달에 발자국','아폴로 11호를 탄 사람이 처음으로 달 위를 걸었어요.','n'],
    [1988,'🏅','1988년','서울 올림픽','서울에서 여름 올림픽이 열렸어요.','n'],
    [2002,'⚽','2002년','월드컵 4강','한국과 일본이 함께 연 월드컵에서 4강에 올랐어요.','n'],
    [2007,'📱','2007년','스마트폰','손안의 컴퓨터, 스마트폰이 나와 빠르게 퍼졌어요.','n'],
    [2018,'⛷️','2018년','평창 동계 올림픽','강원도 평창에서 겨울 올림픽이 열렸어요.','n'],
    [NOW,'🎒',NOW+'년','지금 우리 교실','여기가 바로 지금! 오늘 일도 언젠가 역사가 돼요.','n']];
  const TLERA=[['u','우주'],['e','선캄브리아 시대'],['p','고생대'],['m','중생대'],['c','신생대'],['h','옛날 역사'],['n','가까운 역사']];
  const yDiff=(a,b)=>b-a-(a<0&&b>0?1:0);/* 0년이 없으니 기원전→기원후는 1년 뺀다 */
  /* 영어 표시: [표시, 제목, 설명] (마지막 null = 올해 숫자) */
  const TL_EN=[["13.8 billion years ago", "The Big Bang", "The universe suddenly started growing from one tiny, super-hot point. Time and space began then too."], ["13.6 billion years ago", "The first stars shine", "Hydrogen and helium gas clumped together, and the first stars lit up."], ["13 billion years ago", "Galaxies grow", "Stars gathered into huge galaxies like our Milky Way."], ["4.6 billion years ago", "The Sun is born", "A cloud of gas and dust in the Milky Way squeezed together and became the Sun."], ["4.5 billion years ago", "Earth is born", "Rocks and dust around the Sun crashed and stuck together to make Earth. From here until about 540 million years ago is called the Precambrian."], ["4.5 billion years ago", "The Moon forms", "Scientists think a Mars-sized object hit Earth, and the flying pieces came together to make the Moon."], ["4.4 billion years ago", "The first oceans", "As hot Earth cooled down, rain fell for a very, very long time and made the oceans."], ["3.8 billion years ago", "First life", "Scientists think tiny living things first appeared in the sea."], ["3.5 billion years ago", "Stromatolites", "Rocks built up layer by layer by tiny cyanobacteria. They still grow on beaches in Australia today."], ["2.4 billion years ago", "Oxygen fills the air", "Oxygen made from sunlight by cyanobacteria started building up in the sea and air."], ["2 billion years ago", "Cells with a nucleus", "More complex life appeared, with a nucleus inside each cell. The cells in your body are like this too."], ["720 million years ago", "Snowball Earth", "Scientists think almost the whole Earth was once covered in ice."], ["570 million years ago", "Ediacaran creatures", "Squishy creatures with no bones or shells lived on the sea floor."], ["540 million years ago", "The Cambrian explosion", "Lots of animals with eyes, shells and legs appeared at once, including trilobites. The Paleozoic Era begins."], ["470 million years ago", "Plants move onto land", "Small plants like moss climbed onto land for the first time."], ["375 million years ago", "Fish peek at the land", "Tiktaalik, a fish with strong leg-like fins, lived in shallow water near the shore."], ["320 million years ago", "Giant forests, giant dragonflies", "Thick fern forests grew, and dragonflies with wings almost 70cm wide flew around. Those buried forests became coal."], ["252 million years ago", "The biggest mass extinction", "Huge volcanoes erupted and 9 out of 10 sea creatures died out. The Paleozoic ends and the Mesozoic begins."], ["230 million years ago", "The first dinosaurs", "The first dinosaurs, about the size of a dog, appeared. All the land was one giant continent called Pangaea."], ["200 million years ago", "Little mammals", "Mouse-sized mammals lived quietly under the dinosaurs' feet."], ["175 million years ago", "Continents split apart", "Pangaea began to break up, and the pieces slowly drifted into today's continents."], ["150 million years ago", "Archaeopteryx", "A dinosaur with feathers and wings. It's a clue that birds came from dinosaurs."], ["130 million years ago", "The first flowers", "Flowering plants appeared and spread along with insects like bees."], ["68 million years ago", "Tyrannosaurus rex", "The most famous meat-eating dinosaur walked around North America."], ["66 million years ago", "The dinosaurs disappear", "After a giant asteroid hit Earth, all dinosaurs except birds died out. The Cenozoic Era begins."], ["50 million years ago", "Whale ancestors", "The four-legged ancestors of whales slowly moved into the sea."], ["7 million years ago", "Humans and chimps split", "Scientists think the ancestors of humans and chimpanzees started going separate ways."], ["3.2 million years ago", "Lucy", "A fossil of an Australopithecus that walked on two legs. She was named after a Beatles song played the day she was found."], ["2.6 million years ago", "First stone tools and the Ice Age", "People broke stones to make sharp tools. Around then, the ice ages began, turning cold and warm again and again."], ["1 million years ago", "Using fire", "Signs of fire were found in a cave. Fire cooked food and kept people warm."], ["300,000 years ago", "People like us appear", "Homo sapiens, the same kind of human as us, appeared in Africa."], ["60,000 years ago", "Out of Africa", "People left Africa and spread to Asia, Europe and Australia."], ["40,000 years ago", "Cave paintings", "People painted animals and handprints on cave walls. They are the oldest pictures we still have."], ["15,000 years ago", "Dogs become friends", "Wolves living near people became dogs. Scientists are still working out exactly when."], ["12,000 years ago", "Farming begins", "The last ice age ended. People planted wheat and barley and settled down in one place."], ["10,000 years ago", "Comb-pattern pottery", "Stone Age people in Korea built villages by rivers and made pottery decorated with comb-like lines."], ["c. 3200 BC", "Writing begins", "People in Mesopotamia pressed wedge-shaped letters into clay tablets. Written records began."], ["c. 2560 BC", "The pyramids", "Egypt built King Khufu's Great Pyramid. It has more than 2 million stone blocks!"], ["2333 BC", "Gojoseon", "An old book, Samguk Yusa, says Dangun founded Gojoseon, the first Korean kingdom, in this year."], ["c. 1000 BC", "Dolmens", "Bronze Age people made tombs out of giant stones. Korea has lots of these dolmens."], ["776 BC", "The first Olympics", "Records say there was a running race at Olympia in Greece."], ["221 BC", "Qin unites China", "The First Emperor of Qin joined China into one country and had the northern walls linked together."], ["57 BC", "Silla is founded", "Legend says Bak Hyeokgeose founded the Korean kingdom of Silla."], ["37 BC", "Goguryeo is founded", "Legend says Jumong, a great archer, founded the Korean kingdom of Goguryeo."], ["18 BC", "Baekje is founded", "Legend says Onjo, Jumong's son, founded Baekje. Now it's Korea's Three Kingdoms period!"], ["AD 372", "Goguryeo's royal school", "King Sosurim of Goguryeo opened Taehak, a national school, and welcomed Buddhism."], ["AD 414", "The Gwanggaeto Stele", "King Jangsu carved his father King Gwanggaeto's great deeds on a huge stone."], ["AD 676", "Silla unites Korea", "Silla drove out the army of Tang China and united the Three Kingdoms."], ["AD 698", "Balhae is founded", "Dae Joyeong founded Balhae to carry on from Goguryeo."], ["AD 751", "Bulguksa and Seokguram", "Silla people made Bulguksa Temple bigger and started building the Seokguram cave temple."], ["AD 828", "Jang Bogo's sea base", "Jang Bogo built the Cheonghaejin base on Wando Island and led trade across the sea."], ["AD 918", "Goryeo is founded", "Wang Geon founded Goryeo. People say the English name \"Korea\" comes from Goryeo!"], ["AD 993", "Seo Hui's smart talk", "Seo Hui sent the Khitan army home just by talking, and even won land!"], ["1019", "The Battle of Gwiju", "General Gang Gam-chan beat the Khitan army in a big battle at Gwiju."], ["1145", "Samguk Sagi", "Kim Busik and others wrote the history of the Three Kingdoms in a book, Samguk Sagi."], ["1251", "Tripitaka Koreana finished", "After many years, more than 80,000 carved wooden printing blocks of Buddhist texts were finished."], ["1377", "Jikji", "The oldest book still around today that was printed with metal type."], ["1392", "Joseon is founded", "Yi Seong-gye founded the Joseon dynasty."], ["1441", "The rain gauge", "Korea made a rain gauge to measure how much rain fell."], ["1443", "Hangul is created", "King Sejong made the Korean alphabet, Hunminjeongeum. He shared it with all the people in 1446."], ["1492", "Columbus sails", "Columbus crossed the Atlantic Ocean and reached the Americas."], ["1592", "The Imjin War and turtle ships", "Admiral Yi Sun-sin protected the seas with his turtle ships."], ["1610", "Donguibogam", "Heo Jun gathered knowledge about the body and healing herbs into a medical book, Donguibogam."], ["1796", "Hwaseong Fortress", "Under King Jeongjo, Hwaseong Fortress in Suwon was finished using a crane designed by Jeong Yak-yong."], ["1876", "Opening the country", "Korea signed the Treaty of Ganghwa and began trading with other countries."], ["1879", "A long-lasting light bulb", "Edison made a light bulb that stayed on for a long time, and nights started getting brighter."], ["1903", "The first airplane", "The Wright brothers flew the first airplane with an engine. For 12 seconds!"], ["1919", "March 1st Movement", "People all over Korea waved Korea's flag and shouted for independence."], ["1945", "Liberation Day", "On August 15, Korea got its country back."], ["1950", "The Korean War", "South and North Korea fought a war for 3 years. That's why we still hope for peace."], ["1969", "Footprints on the Moon", "An astronaut from Apollo 11 became the first person to walk on the Moon."], ["1988", "Seoul Olympics", "The Summer Olympics were held in Seoul."], ["2002", "World Cup top 4", "Korea reached the top 4 in the World Cup it hosted with Japan."], ["2007", "Smartphones", "Smartphones, computers you hold in your hand, came out and spread fast."], ["2018", "PyeongChang Winter Olympics", "The Winter Olympics were held in PyeongChang, Gangwon Province."], [null, "Our classroom now", "This is right now! Today will become history someday too."]];
  const TLERA_EN={u:'Space',e:'Precambrian',p:'Paleozoic',m:'Mesozoic',c:'Cenozoic',h:'Long ago',n:'Modern times'};
  const tlLab=i=>LANG==='en'?(TL_EN[i][0]||String(NOW)):TL[i][2];
  const tlEra=k=>LANG==='en'?TLERA_EN[k]:TLERA.find(e=>e[0]===k)[1];
  $('#tlTrack').innerHTML=TL.map(([y,e,lab,t,d],i)=>(i?`<div class="tlGap" style="width:${Math.round(60+105*Math.log10(yDiff(TL[i-1][0],y)+1))}px"><span>${won(yDiff(TL[i-1][0],y))}년</span></div>`:'')+`<article class="tlEv"><span class="tlEm" aria-hidden="true">${e}</span><span class="tlY">${lab}</span><h3>${t}</h3><p>${d}</p></article>`).join('');
  const tlW=$('#tlWrap'),tlEvs=[...tlW.querySelectorAll('.tlEv')];
  const tlCur=()=>{const mid=tlW.getBoundingClientRect().left+tlW.clientWidth/2;let best=0,bd=1e9;
    tlEvs.forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-mid);if(d<bd){bd=d;best=i;}});return best;};
  const tlPaint=()=>{const i=tlCur(),y=TL[i][0];$('#tlNow').textContent=tlLab(i);
    const era=TLERA.find(e=>e[0]===TL[i][5]);
    $('#tlAgo').textContent=`${tlEra(era[0])} · ${i+1} / ${TL.length}`+(y===NOW?LT(' · 바로 지금',' · Right now'):y<-5000?'':LT(` · 지금으로부터 ${yDiff(y,NOW).toLocaleString('ko-KR')}년 전`,` · ${yDiff(y,NOW).toLocaleString('en-US')} years ago`));
    for(const b of $('#tlEras').children)b.setAttribute('aria-pressed',String(b.dataset.e===era[0]));
    tlEvs.forEach((el,j)=>el.classList.toggle('on',j===i));$('#tlPrev').disabled=i===0;$('#tlNext').disabled=i===TL.length-1;};
  let tlT=0,tlTs=0;/* 부드럽게 이동하는 중에 또 누르면 목표 기준으로 한 칸 더 */
  const tlGo=(dir,jump)=>{const now=performance.now(),base=now-tlTs<800?tlT:tlCur();tlT=Math.max(0,Math.min(TL.length-1,base+dir));tlTs=jump?0:now;const el=tlEvs[tlT];tlW.scrollTo({left:el.offsetLeft+el.offsetWidth/2-tlW.clientWidth/2,behavior:jump?'auto':'smooth'});if(jump)tlPaint();};
  tlW.addEventListener('scroll',tlPaint,{passive:true});
  tlW.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;const max=tlW.scrollWidth-tlW.clientWidth;
    if((e.deltaY<0&&tlW.scrollLeft<=0)||(e.deltaY>0&&tlW.scrollLeft>=max-1))return;tlW.scrollLeft+=e.deltaY;e.preventDefault();},{passive:false});
  $('#tlPrev').onclick=()=>tlGo(-1);$('#tlNext').onclick=()=>tlGo(1);
  $('#tlEras').innerHTML=TLERA.map(([k,n])=>`<button data-e="${k}" aria-pressed="false">${n}</button>`).join('');
  $('#tlEras').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const j=TL.findIndex(t=>t[5]===b.dataset.e);tlTs=0;tlGo(j-tlCur(),true);});
  const tlText=()=>{tlEvs.forEach((el,i)=>{el.querySelector('.tlY').textContent=tlLab(i);el.querySelector('h3').textContent=LT(TL[i][3],TL_EN[i][1]);el.querySelector('p').textContent=LT(TL[i][4],TL_EN[i][2]);});
    tlW.querySelectorAll('.tlGap span').forEach((s,j)=>{const n=yDiff(TL[j][0],TL[j+1][0]);s.textContent=won(n)+LT('년',n===1?' yr':' yrs');});
    for(const b of $('#tlEras').children)b.textContent=tlEra(b.dataset.e);
    $('#tlPrev').setAttribute('aria-label',LT('이전 사건','Previous event'));$('#tlNext').setAttribute('aria-label',LT('다음 사건','Next event'));
    tlW.setAttribute('aria-label',LT('역사 연표, 옆으로 스크롤','History timeline, scroll sideways'));};
  tlText();LANGCB.push(tlText);
  ENTER.time=tlPaint;

