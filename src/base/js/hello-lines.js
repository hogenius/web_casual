  /* 메인 인사말 모음. 한 줄에 "한국어|영어", @ 자리에 이름이 들어간다.
     이름은 숫자로 끝나 받침이 제각각이니 @ 바로 뒤에 조사(은/는, 이/가, 야/아)를 붙이지 않는다.
     새 말은 줄만 더하면 된다. 첫 줄의 두 말(first, back)은 사용자가 정한 말 */
  const HILINES={
  first:`어서와! @ 재밌게 놀다가~|Welcome! @, have fun!
처음 보는 얼굴이네! @ 반가워!|A new face! Nice to meet you, @!
안녕! @ 여기는 솔캣 놀이터야.|Hi, @! This is Solcat Playground.
우아, 새 친구다! @ 어서 들어와!|Wow, a new friend! Come on in, @!
@ 만나서 반가워! 뭐부터 해 볼까?|@, nice to meet you! What shall we play first?
딩동! @ 도착! 놀이 시작!|Ding-dong! @ is here! Let's play!
@ 잘 찾아왔어! 여기가 바로 거기야.|@, you found it! This is the place.
어서와! @ 편하게 구경해.|Welcome, @! Take a look around.
이름표 만들어 뒀어! @ 마음에 들어?|I made you a name tag! @, do you like it?
@ 첫 방문 축하해! 짝짝짝!|@, hooray for your first visit! Clap clap!
반가워! @ 아무 놀이나 콕 눌러 봐.|Nice to see you, @! Tap any toy you like.
@ 준비됐어? 놀이터 문 열었어!|Ready, @? The playground is open!
기다리고 있었어! @ 이쪽이야, 이쪽!|I was waiting for you! @, over here!
@ 신발 벗고 들어와도 돼!|@, make yourself at home!
안녕, 안녕! @ 오늘부터 우리 친구!|Hi hi! @, we're friends from today!`,
  back:`또왔구나! @ 오랜만이야.|You're back! @, long time no see.
@ 다시 왔네! 기다리고 있었어.|@, you came back! I was waiting.
역시 올 줄 알았어! @ 반가워!|I knew you'd come! Good to see you, @!
@ 왔다! 오늘은 뭐 하고 놀까?|@ is here! What shall we play today?
어, 이 발소리는! @ 맞지?|Hey, I know those footsteps! It's @, right?
@ 보고 싶었어! 진짜야.|@, I missed you! Really.
또 만났네! @ 오늘도 잘 부탁해.|We meet again! @, let's have a good one.
@ 네 자리 비워 뒀어!|@, I saved your spot!
짜잔! @ 다시 등장!|Ta-da! @ returns!
@ 오늘은 최고 기록 깨 볼까?|@, shall we beat your best score today?
단골손님 오셨네! @ 어서 와!|My favorite regular! Welcome, @!
@ 저번에 하던 놀이, 이어서 할래?|@, want to pick up where you left off?
왔구나, 왔어! @ 신난다!|You came, you came! @, yay!
@ 오는 길에 간식은 챙겼어?|@, did you bring a snack?
하이파이브! @ 짝!|High five! @, clap!
@ 오늘은 안 해 본 놀이 어때?|@, how about a toy you haven't tried?
꼬리가 저절로 흔들리네! @ 어서 와!|My tail is wagging by itself! Hi, @!
@ 내가 몰래 연습 좀 했어. 붙어 볼래?|@, I practiced in secret. Want a match?
반가워서 야옹! @ 야옹야옹!|Happy meow! @, meow meow!
@ 놀이터가 다시 환해졌어!|@, the playground is bright again!
출석 확인! @ 출석!|Roll call! @? Here!
@ 어제 꿈에 나왔어! 아마도.|@, you were in my dream! Probably.
또 왔구나! @ 나도 막 심심하던 참이야.|You're back! @, I was just getting bored.
@ 손 풀고 시작하자. 쥐었다 폈다!|@, warm up your hands first. Squeeze, stretch!
문 앞에 귤 놔뒀는데 봤어? @ 어서 와!|Did you see the tangerine by the door? Hi, @!
@ 오늘 컨디션 어때? 난 최고!|@, how do you feel today? I feel great!
어서 와! @ 오늘도 놀이가 한가득이야.|Welcome back! @, so many toys today.
@ 네가 오니까 귀가 쫑긋 섰어!|@, my ears perked up when you came!
다시 만나 반가워! @ 한 판 할까?|Good to see you again! @, one round?
@ 새 놀이 생겼는지 구경하러 왔구나?|@, here to check for new toys?`,
  long:`우아, 이게 얼마 만이야! @ 잘 지냈어?|Wow, it's been ages! @, how have you been?
@ 진짜 오랜만이다! 하나도 안 변했네.|@, so long! You haven't changed a bit.
@ 드디어 왔구나! 그동안 털이 더 폭신해졌어.|@, finally! My fur got even fluffier.
오랜만이야! @ 네 이름 안 까먹었어!|Long time! @, I didn't forget your name!
@ 그동안 재밌는 일 있었어?|@, did anything fun happen while you were away?
어디 갔다 왔어? @ 여행 다녀왔구나?|Where have you been? @, on a trip?
@ 돌아왔다! 오늘은 잔칫날이야!|@ is back! Let's celebrate!
먼지 털고 기다렸지! @ 어서 와!|I dusted everything for you! Welcome, @!
@ 오랜만이니까 쉬운 것부터 해 볼까?|@, it's been a while. Start with an easy one?
똑똑, 누구세요? 앗, @ 반가워!|Knock knock, who's there? Oh, @! Hi!`,
  any:`@ 나 방금 상자에 들어갔다 나왔어.|@, I just climbed out of a box.
비밀인데, @ 나 사실 물고기 과자 좋아해.|A secret, @: I love fish crackers.
@ 나 오늘 낮잠 세 번 잤어!|@, I took three naps today!
흠흠, @ 내 새 노래 들어 볼래? 야옹~|Ahem, @, want to hear my new song? Meow~
@ 재채기할 것 같아. 에, 에, 엣취!|@, I'm going to sneeze. Ah, ah, achoo!
식빵 자세로 기다렸어! @ 안녕!|I waited like a loaf of bread! Hi, @!
@ 방금 내 꼬리한테 졌어.|@, I just lost to my own tail.
앞발로 인사할게! @ 흔들흔들~|A paw wave for you! @, wave wave~
@ 져도 괜찮아. 다시 하면 되지!|@, it's okay to lose. Just try again!
오늘의 행운 숫자는 네 이름에 있어! @ 찾았어?|Your lucky number is in your name! @, see it?
@ 웃으면 놀이가 더 잘돼. 진짜야!|@, toys work better when you smile. Really!
쉿, @ 지금 참새랑 눈싸움 중이야.|Shh, @, I'm in a staring contest with a sparrow.
@ 털실이 어디로 굴러갔는지 봤어?|@, did you see where my yarn rolled?
나 오늘 머리 빗었어! @ 어때?|I combed my hair today! @, how do I look?
@ 네 이름 참 멋지다. 내가 지었거든!|@, what a great name. I made it myself!
에취! 수염에 먼지가 붙었어. @ 웃지 마, 헤헤.|Achoo! Dust on my whiskers. @, don't laugh, hehe.
@ 물 한 잔 마시고 시작하자. 꿀꺽!|@, have some water first. Gulp!
허리 쭉 펴고! @ 바른 자세로 놀자.|Sit up straight! @, good posture first.
@ 눈 깜빡깜빡! 눈도 쉬게 해 줘.|@, blink blink! Give your eyes a rest.
놀이터 청소 끝! @ 반짝반짝하지?|All cleaned up! @, isn't it sparkly?
@ 가위바위보! 난 냈어. 솜방망이!|@, rock paper scissors! I played... a soft paw!
오늘 기분은 노란색이야! @ 너는?|I feel yellow today! @, how about you?
@ 나 숨바꼭질 잘해. 꼬리만 빼고.|@, I'm great at hide-and-seek. Except my tail.
방금 멋지게 점프했는데! @ 봤어? 못 봤어?|I just did a great jump! @, did you see it?
@ 네 응원 덕분에 힘이 솟아!|@, your cheering makes me strong!
두구두구두구! @ 입장!|Drum roll! Here comes @!
@ 오늘은 네가 주인공이야!|@, today you're the star!
심심할 땐 여기지! @ 잘 왔어.|Bored? This is the spot! Good call, @.
@ 내 수염 몇 개게? 나도 몰라!|@, guess how many whiskers I have? I don't know either!
지금 간식 고르는 중이야. @ 뭐가 좋을까?|I'm picking a snack. @, which one?
@ 나무 위에서 네가 오는 거 봤어!|@, I saw you coming from up in the tree!
고양이 말 알려 줄게! @ 야옹은 안녕이야.|Cat lesson! @, "meow" means hello.
@ 같이 놀면 두 배로 재밌어!|@, it's twice the fun together!
천천히 해도 괜찮아. @ 시간 많아!|No rush, @. We've got time!
@ 내 발바닥 말랑말랑해. 자랑이야!|@, my paws are squishy. Just bragging!
오늘도 엉뚱하게 놀아 보자! @ 출발!|Let's be silly today! @, go!
@ 실수도 놀이야. 마음껏 해 봐!|@, mistakes are part of the fun. Go for it!
하품이 나왔어, 흐아암. @ 옮았지?|I yawned, haaam. @, did you catch it?
@ 친구도 데려오면 더 신날 거야!|@, bring a friend for even more fun!
까꿍! @ 깜짝 놀랐지?|Peekaboo! @, surprised?`,
  morning:`좋은 아침! @ 잘 잤어?|Good morning! @, did you sleep well?
@ 벌써 일어났어? 부지런하다!|@, up already? How early!
아침 햇살 좋다~ @ 기지개 쭉!|Lovely morning sun~ @, big stretch!
@ 아침은 먹었어? 든든하게 먹자!|@, had breakfast? Eat up!
눈곱 떼고 왔지? @ 나는 아직이야.|Washed your face? @, I haven't yet.
@ 오늘 하루도 힘차게 시작!|@, let's start the day strong!
꼬끼오! 아니, 야옹! @ 아침이야!|Cock-a-doodle... I mean, meow! @, it's morning!
@ 아침부터 만나니 기분 좋다!|@, seeing you this early makes my day!`,
  noon:`점심시간이다! @ 밥은 먹었어?|It's lunchtime! @, have you eaten?
@ 점심 뭐 먹었어? 난 물고기 과자!|@, what's for lunch? Fish crackers for me!
꼬르륵, 내 배 소리야. @ 못 들은 척해 줘.|Growl, that's my tummy. @, pretend you didn't hear.
@ 배부르니까 살살 놀자.|@, we're full, so let's play gently.
한낮이네! @ 잠깐 쉬었다 가.|It's midday! @, take a little break here.
@ 밥 먹고 바로 달리면 배 아파. 알지?|@, no running right after lunch, okay?`,
  afternoon:`나른한 오후야. @ 잠 깨는 놀이 할까?|A sleepy afternoon. @, a toy to wake us up?
@ 간식 시간이야! 뭐 먹을까?|@, it's snack time! What shall we have?
오후도 신나게! @ 한 판 어때?|Let's enjoy the afternoon! @, one round?
@ 오늘 하루 어땠어? 여기서 쉬어 가.|@, how was your day? Rest here a while.
창가에서 햇볕 쬐는 중이야. @ 옆에 앉아!|I'm sunbathing by the window. @, sit with me!
@ 할 일 다 했으면 신나게 놀자!|@, all done with your tasks? Let's play!
졸려서 눈이 감겨. @ 나 좀 깨워 줘!|My eyes are closing. @, wake me up!`,
  evening:`좋은 저녁! @ 오늘도 고생했어.|Good evening! @, well done today.
@ 저녁 먹었어? 난 두 그릇 먹었어!|@, had dinner? I had two bowls!
노을 봤어? @ 오늘 하늘 참 예쁘더라.|Did you see the sunset? @, what a pretty sky.
@ 하루 마무리는 솔캣이랑!|@, end your day with Solcat!
오늘 제일 재밌었던 일은 뭐야? @ 궁금해!|What was the best part of today? @, tell me!
@ 저녁에도 와 줬네! 고마워.|@, you came in the evening too! Thanks.
불 켰어! @ 이제 환하지?|Lights on! @, nice and bright now?`,
  night:`밤이 깊었네. @ 조금만 놀고 자자.|It's late. @, just a little play, then bed.
@ 안 졸려? 난 눈이 반짝반짝해!|@, not sleepy? My eyes are shining!
달님이 보고 있어. @ 살살 놀자.|The moon is watching. @, let's play quietly.
@ 딱 한 판만 하고 코 자자!|@, just one round, then sleep!
쉿! @ 다들 자니까 소리는 작게.|Shh! @, everyone's asleep, so keep it low.
@ 오늘 밤엔 좋은 꿈 꿔!|@, sweet dreams tonight!
이 닦았어? @ 치카치카 잊지 마!|Brushed your teeth? @, don't forget!
@ 별 세다가 왔구나? 나도!|@, were you counting stars? Me too!`,
  d1:`월요일이야! @ 이번 주도 힘내자!|It's Monday! @, let's have a great week!
@ 월요일엔 가볍게 한 판!|@, a light round for Monday!
새 랭킹이 시작됐어! @ 1등 노려 볼까?|A new weekly ranking has begun! @, aim for first?`,
  d2:`화요일이네! @ 불꽃처럼 신나게!|It's Tuesday! @, let's fire it up!
@ 화요일의 솔캣은 힘이 넘쳐!|@, Tuesday Solcat is full of energy!`,
  d3:`수요일이다! @ 벌써 반이나 왔어!|It's Wednesday! @, halfway there!
@ 수요일엔 수영하는 물고기 생각이 나.|@, Wednesdays make me think of fish.`,
  d4:`목요일이야! @ 조금만 더 가면 주말!|It's Thursday! @, almost the weekend!
@ 목요일엔 목도리 두르고 놀까?|@, shall we play in a scarf this Thursday?`,
  d5:`금요일이다! @ 야호!|It's Friday! @, woohoo!
@ 금요일은 발걸음이 가벼워!|@, my steps are light on Fridays!`,
  d6:`토요일이다! @ 오늘은 실컷 웃자!|It's Saturday! @, let's laugh a lot!
@ 주말에도 와 줬네! 최고야!|@, you came on the weekend too! You're the best!
늦잠 잤지? @ 나도 그랬어!|Slept in? @, me too!`,
  d0:`일요일이야! @ 뒹굴뒹굴하자~|It's Sunday! @, let's roll around~
@ 랭킹 마지막 날이야! 한 번 더 올려 볼까?|@, last day of the weekly ranking! One more try?
느긋한 일요일! @ 내일 준비는 했어?|A lazy Sunday! @, ready for tomorrow?`,
  spring:`봄이다! @ 꽃향기 난다, 킁킁!|It's spring! @, sniff sniff, flowers!
@ 나비 따라가다가 길 잃을 뻔했어!|@, I almost got lost chasing a butterfly!
새싹이 쏙! @ 봤어?|A sprout popped up! @, did you see?
@ 봄볕에 누우면 바로 잠들어. 쿨쿨.|@, I fall asleep right away in spring sun. Zzz.
코에 꽃잎이 앉았어! @ 떼어 줄래?|A petal landed on my nose! @, help me?
@ 도시락 싸서 소풍 갈까?|@, shall we pack a lunch and go on a picnic?`,
  summer:`덥다, 더워! @ 시원한 거 마실래?|So hot! @, want a cold drink?
@ 수박 먹으면서 놀자! 아삭!|@, let's play with some watermelon! Crunch!
매미가 맴맴! @ 나는 야옹야옹!|Cicadas go buzz! @, I go meow!
@ 털옷을 벗을 수가 없어서 더워!|@, I can't take my fur coat off. So hot!
얼음 동동! @ 빙수는 무슨 맛 좋아해?|Clink clink, ice! @, what flavor of shaved ice?
@ 선풍기 앞자리는 내 거야. 반만 줄게!|@, the fan spot is mine. You can have half!`,
  autumn:`바스락바스락! @ 낙엽 밟는 소리 좋지?|Crunch crunch! @, don't you love fallen leaves?
@ 도토리 주웠어! 다람쥐한테 돌려줄게.|@, I found an acorn! I'll give it back to the squirrel.
하늘이 높다! @ 점프해도 안 닿아.|The sky is so high! @, I can't reach it.
@ 군고구마 냄새 나지 않아? 킁킁.|@, do you smell roasted sweet potatoes? Sniff.
단풍이 물들었어! @ 내 털이랑 색이 똑같아.|The leaves turned orange! @, just like my fur.
@ 바람이 선선해서 놀기 딱 좋다!|@, this cool breeze is perfect for playing!`,
  winter:`추웠지? @ 따끈한 코코아 한 잔 어때?|Cold outside? @, how about some hot cocoa?
@ 귤 까먹으면서 놀자! 손이 노래졌어.|@, let's eat tangerines! My paws turned yellow.
붕어빵 사 왔어! @ 머리부터 먹어, 꼬리부터 먹어?|I got fish bread! @, head first or tail first?
@ 장갑 두 짝 있어? 난 네 짝 필요해!|@, got two mittens? I need four!
호호, 손 녹이고 시작하자! @ 준비됐지?|Warm up your hands first! @, ready?
@ 눈사람 귀도 고양이 귀로 만들자!|@, let's give the snowman cat ears!
따끈한 방바닥이 최고야. @ 발 시리지?|A warm floor is the best. @, are your toes cold?`,
  newyear:`새해 복 많이 받아! @ 올해도 잘 부탁해!|Happy New Year! @, let's have a great year!
@ 새해 첫 놀이는 뭘로 할까?|@, what's your first toy of the year?
해가 바뀌었어! @ 올해 소원은 뭐야?|A brand-new year! @, what's your wish?`,
  yearend:`올해 마지막 날이야! @ 한 해 동안 고마웠어.|It's the last day of the year! Thank you, @.
@ 올해도 같이 놀아 줘서 고마워!|@, thanks for playing with me this year!
내일이면 새해야! @ 두근두근하지?|Tomorrow is a new year! @, excited?`,
  xmas:`메리 크리스마스! @ 선물은 바로 나야!|Merry Christmas! @, the present is me!
@ 산타 모자 어때? 귀가 두 개라 잘 안 써져.|@, how's my Santa hat? It's hard with two ears.
징글벨, 징글벨! @ 같이 부르자!|Jingle bells, jingle bells! @, sing along!`,
  school:`새 학기다! @ 새 친구도 많이 만나길!|A new school year! @, may you meet many friends!
@ 새 가방 냄새 좋지? 나도 메고 싶어!|@, isn't a new backpack nice? I want one too!`,
  tree:`오늘은 식목일이야! @ 나무야, 쑥쑥 자라라!|It's Arbor Day in Korea! @, grow, little tree, grow!
@ 나무 심자! 나중에 내가 올라갈래.|@, let's plant a tree! I'll climb it later.`,
  kids:`어린이날이다! @ 오늘은 네가 최고야!|It's Children's Day in Korea! @, you're the best today!
@ 어린이날 축하해! 마음껏 놀자!|@, happy Children's Day! Play all you want!`,
  hangul:`오늘은 한글날이야! @ 가나다라, 야옹!|It's Hangul Day in Korea! @, ga-na-da-ra, meow!
@ 세종대왕님, 한글 고맙습니다!|@, let's thank King Sejong for Hangul!`,
  name:`@ 새 이름 나왔다! 어때?|@! Here's your new name! Like it?
짜잔! 오늘부터 @ 맞지?|Ta-da! From today you're @, right?
@ 우아, 이거 멋진데?|@! Ooh, that's a cool one!
두구두구, 이번 이름은 @!|Drum roll, your new name is @!
@ 딱 어울려! 내가 보장할게.|@! It suits you perfectly, I promise.
바꿨어! @ 입에 착 붙는다.|Changed! @, it rolls off the tongue.
@ 이름표에 다시 썼어. 쓱쓱!|@! I rewrote your name tag. Scribble scribble!
뽑았다! @ 마음에 들면 야옹!|Got one! @, say meow if you like it!
@ 하하, 이 이름 재밌다!|@! Haha, what a fun name!
새 이름 등장! @ 다시 만나 반가워!|A new name appears! Nice to meet you again, @!
@ 한 번 더 뽑아도 돼. 난 안 지쳐!|@! You can pick again. I never get tired!
음, 고민했어. @ 이거 어때?|Hmm, let me think. @, how about this?`
  };
