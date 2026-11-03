/* 코디 컬러북 — 색과 코디 데이터 */
'use strict';

/* 옷 색 30가지 + 금속 2가지: [이름, 대표 색상 코드] */
const C = {
  white:['화이트','#F6F6F3'], ivory:['아이보리','#EEE7D6'], cream:['크림','#E6D9BE'], oatmeal:['오트밀','#D8CDB9'], beige:['베이지','#C8B392'],
  camel:['카멜','#B4844E'], tan:['탄','#A47246'], brown:['브라운','#6D4A32'], dbrown:['다크브라운','#3C2A1F'],
  khaki:['카키','#76714D'], olive:['올리브','#5A5E35'], sage:['세이지','#A3AE97'], forest:['포레스트 그린','#2D4A3A'], mint:['민트','#BAD9CA'],
  black:['블랙','#19191B'], charcoal:['차콜','#383A3F'], gray:['그레이','#8C8F94'], mgray:['멜란지 그레이','#A8A9AB'], lgray:['라이트 그레이','#CCCDCF'],
  navy:['네이비','#1D2842'], indigo:['진청 데님','#2C4665'], ldenim:['연청 데님','#89A7C3'], sky:['하늘색','#AECAE5'], cobalt:['코발트 블루','#2B52A5'],
  burgundy:['버건디','#6A2030'], red:['레드','#B4252C'], pink:['더스티 핑크','#D3A9A2'], lavender:['라벤더','#C3BBDB'], mustard:['머스타드','#C49C35'], orange:['오렌지','#D6702A'],
  gold:['골드','#C5A14B'], silver:['실버','#B8BDC2']
};

/* 헤더의 원단 띠 순서 */
const BAND = ['white','ivory','cream','oatmeal','beige','camel','tan','brown','dbrown','mustard','orange','red','burgundy','pink','lavender','sky','ldenim','cobalt','indigo','navy','mint','sage','khaki','olive','forest','lgray','mgray','gray','charcoal','black'];

/* 만들기 탭 팔레트: 계열별 묶음 */
const PALETTE = [
  ['무채색', ['white','lgray','mgray','gray','charcoal','black']],
  ['베이지·브라운', ['ivory','cream','oatmeal','beige','camel','tan','brown','dbrown']],
  ['블루', ['sky','ldenim','indigo','navy','cobalt']],
  ['그린', ['mint','sage','khaki','olive','forest']],
  ['포인트', ['mustard','orange','red','burgundy','pink','lavender']]
];

/* 색 성격 — 만들기 탭의 조합 체크에 쓴다 */
const HALF   = new Set(['white','black','charcoal','gray','mgray','lgray','indigo','ldenim']); // 색 수를 셀 때 반 개
const VIVID  = new Set(['red','cobalt','orange']);                                            // 쨍한 원색
const PASTEL = new Set(['lavender','mint','sky','pink']);
const WARM   = new Set(['ivory','cream','oatmeal','beige','camel','tan','brown','dbrown','khaki','olive','sage','forest','mustard','orange','pink','red']);
const COOL   = new Set(['white','black','charcoal','gray','mgray','lgray','navy','indigo','ldenim','sky','cobalt','lavender','mint','burgundy']);
const FAMILY = {
  white:'achro', black:'achro', charcoal:'achro', gray:'achro', mgray:'achro', lgray:'achro',
  ivory:'earth', cream:'earth', oatmeal:'earth', beige:'earth', camel:'earth', tan:'earth', brown:'earth', dbrown:'earth',
  khaki:'green', olive:'green', sage:'green', forest:'green', mint:'green',
  navy:'blue', indigo:'blue', ldenim:'blue', sky:'blue', cobalt:'blue',
  burgundy:'red', red:'red', pink:'red', lavender:'purple', mustard:'yellow', orange:'orange'
};
const FAMILY_NAME = { achro:'무채색', earth:'베이지·브라운', green:'그린', blue:'블루', red:'레드' };

const TYPES = { mono:'무채색', neutral:'뉴트럴 베이스', tonal:'톤온톤', tonein:'톤인톤', accent:'포인트·보색' };
const LEVEL = ['', '쉬움', '보통', '도전'];

const FORMULAS = [
  { t:'mono', name:'무채색끼리', strip:[['black',55],['mgray',30],['white',15]], d:'흰색·회색·검정만으로 입는다. 밝기 차이만 확실하면 실패가 거의 없다. 밋밋하면 니트·가죽처럼 소재를 섞는다.' },
  { t:'neutral', name:'뉴트럴 베이스', strip:[['navy',50],['beige',35],['white',15]], d:'네이비·베이지·카키·브라운·데님은 색이 있지만 무채색처럼 어디든 붙는다. 이 중 둘에 흰색을 더하면 기본 코디가 된다.' },
  { t:'tonal', name:'톤온톤', strip:[['dbrown',20],['brown',30],['beige',30],['cream',20]], d:'같은 색을 밝기만 다르게 겹친다. 브라운, 베이지, 크림처럼. 통일감이 크고 차분하다.' },
  { t:'tonein', name:'톤인톤', strip:[['sage',40],['pink',30],['lavender',30]], d:'색은 달라도 선명함과 밝기가 비슷한 색끼리 묶는다. 파스텔은 파스텔끼리, 탁한 색은 탁한 색끼리.' },
  { t:'accent', name:'바탕 + 포인트 1색', strip:[['gray',60],['white',30],['burgundy',10]], d:'무채색이나 뉴트럴로 대부분을 깔고 한 가지 색을 얹는다. 니트 한 장, 신발, 가방 중 하나면 충분하다.' },
  { t:'accent', name:'보색 포인트', strip:[['navy',65],['white',25],['orange',10]], d:'색상환 반대편 색(네이비와 오렌지, 데님과 머스타드)은 서로를 살린다. 대신 한쪽 면적을 작게 둔다.' }
];

/* 추천 코디. o 아우터 · tp 상의(세 번째 값은 스트라이프 바탕색) · b 하의 · sh 신발 · a 액세서리 */
const LOOKS = [
  {id:'navy-blazer', n:'네이비 블레이저 정석', s:['봄','가을'], t:'neutral', l:1, o:['navy','블레이저'], tp:['white','티셔츠'], b:['beige','치노 팬츠'], sh:['brown','로퍼'], a:[['brown','가죽 벨트'],['gold','시계']], tip:'네이비·화이트·베이지는 가장 실패가 적은 3색이다. 벨트와 로퍼를 같은 브라운으로 맞추면 끝.'},
  {id:'gray-gradation', n:'그레이 그라데이션', s:['겨울'], t:'mono', l:1, coat:1, o:['charcoal','울 코트'], tp:['lgray','니트'], b:['gray','슬랙스'], sh:['black','더비 슈즈'], a:[['silver','시계'],['black','가죽 토트백']], tip:'회색 하나를 밝기만 달리해 겹치면 단정하고 차분하다. 금속은 차가운 실버로.'},
  {id:'camel-denim', n:'카멜 니트 + 데님', s:['가을'], t:'neutral', l:1, tp:['camel','니트'], b:['indigo','팬츠'], sh:['white','스니커즈'], a:[['gold','귀걸이·시계'],['brown','숄더백']], tip:'따뜻한 카멜과 차가운 데님이 서로를 살려 준다. 흰 스니커즈로 발끝을 가볍게.'},
  {id:'camel-coat', n:'블랙 위에 카멜 코트', s:['겨울'], t:'neutral', l:1, coat:1, o:['camel','코트'], tp:['black','터틀넥'], b:['black','슬랙스'], sh:['black','첼시 부츠'], a:[['gold','목걸이'],['black','가죽 가방']], tip:'상하의를 블랙으로 이어 길게 만들고 카멜 코트 한 장으로 색을 얹는다. 겨울 정석.'},
  {id:'all-black', n:'올블랙 + 소재 믹스', s:['사계절'], t:'mono', l:1, o:['black','레더 자켓'], tp:['black','티셔츠'], b:['black','와이드 팬츠'], sh:['black','더비 슈즈'], a:[['silver','반지·목걸이']], tip:'한 가지 색일수록 가죽·면·울처럼 소재를 섞어야 덩어리져 보이지 않는다. 실버로 빛 한 점.'},
  {id:'summer-white', n:'화이트 셔츠 + 연청', s:['여름'], t:'neutral', l:1, short:1, tp:['white','반팔 셔츠'], b:['ldenim','팬츠'], sh:['white','스니커즈'], a:[['silver','시계'],['ivory','캔버스 백']], tip:'흰색과 연청은 여름의 기본값. 액세서리까지 밝게 두면 시원해 보인다.'},
  {id:'olive-field', n:'올리브 필드 자켓', s:['가을'], t:'neutral', l:1, o:['olive','필드 자켓'], tp:['white','티셔츠'], b:['black','팬츠'], sh:['black','워커'], a:[['silver','시계']], tip:'올리브는 블랙·화이트·베이지·데님 어디에나 붙는, 색 있는 중립색이다.'},
  {id:'trench-stripe', n:'트렌치 + 스트라이프', s:['봄'], t:'neutral', l:1, coat:1, o:['beige','트렌치 코트'], tp:['navy','스트라이프 티','white'], b:['indigo','팬츠'], sh:['white','스니커즈'], a:[['gold','귀걸이'],['brown','가죽 가방']], tip:'스트라이프는 이미 두 가지 색이다. 패턴 속 네이비를 데님과 이어 주면 정돈된다.'},
  {id:'brown-tonal', n:'브라운 톤온톤', s:['가을'], t:'tonal', l:2, o:['brown','스웨이드 자켓'], tp:['cream','니트'], b:['beige','와이드 팬츠'], sh:['dbrown','로퍼'], a:[['gold','시계'],['dbrown','가죽 벨트']], tip:'갈색 하나를 밝기만 바꿔 쌓는다. 가장 진한 색을 신발에 두면 무게중심이 아래로 잡힌다.'},
  {id:'gray-burgundy', n:'그레이 + 버건디', s:['가을','겨울'], t:'accent', l:1, tp:['burgundy','니트'], b:['gray','슬랙스'], sh:['black','로퍼'], a:[['silver','시계'],['black','가죽 벨트']], tip:'회색 바탕에 깊은 색 하나. 버건디처럼 채도 낮은 색은 면적이 커도 과하지 않다.'},
  {id:'blue-tonal', n:'블루 톤온톤', s:['봄','여름'], t:'tonal', l:1, tp:['sky','옥스퍼드 셔츠'], b:['navy','슬랙스'], sh:['brown','로퍼'], a:[['brown','가죽 벨트'],['silver','시계']], tip:'같은 파랑을 위는 밝게, 아래는 어둡게. 가장 안정적인 밝기 배치다.'},
  {id:'cream-khaki', n:'크림 + 카키', s:['봄','가을'], t:'neutral', l:1, tp:['cream','니트'], b:['khaki','치노 팬츠'], sh:['brown','더비 슈즈'], a:[['gold','시계'],['brown','가죽 벨트']], tip:'흙과 풀의 색끼리라 자연스럽게 섞인다. 금속도 따뜻한 골드로.'},
  {id:'red-sneakers', n:'흑백 + 빨간 신발', s:['사계절'], t:'accent', l:2, short:1, tp:['white','티셔츠'], b:['black','슬랙스'], sh:['red','스니커즈'], a:[['black','크로스백']], tip:'무채색 코디에선 신발 하나만으로 포인트가 된다. 포인트는 전체의 10% 안팎.'},
  {id:'lavender-gray', n:'라벤더 + 라이트 그레이', s:['봄'], t:'tonein', l:2, tp:['lavender','니트'], b:['lgray','와이드 팬츠'], sh:['white','스니커즈'], a:[['silver','귀걸이·시계']], tip:'파스텔은 밝은 무채색과 붙여야 맑아 보인다. 블랙 옆에선 파스텔이 떠 보인다.'},
  {id:'sage-cream', n:'세이지 + 크림', s:['봄','여름'], t:'tonein', l:2, short:1, tp:['sage','반팔 셔츠'], b:['cream','린넨 팬츠'], sh:['tan','로퍼'], a:[['gold','시계'],['tan','가죽 벨트']], tip:'흐리고 부드러운 톤끼리 맞췄다. 선명함이 비슷하면 색이 달라도 한 벌처럼 보인다.'},
  {id:'mustard-denim', n:'머스타드 + 데님', s:['가을'], t:'accent', l:2, tp:['mustard','니트'], b:['indigo','팬츠'], sh:['brown','부츠'], a:[['gold','시계'],['brown','가죽 가방']], tip:'노랑과 파랑은 서로 반대편 색이라 생기가 돈다. 탁한 노랑인 머스타드가 데일리로 쓰기 쉽다.'},
  {id:'forest-beige', n:'그린 니트 + 베이지', s:['가을','겨울'], t:'accent', l:2, tp:['forest','니트'], b:['beige','코듀로이 팬츠'], sh:['brown','로퍼'], a:[['gold','시계']], tip:'짙은 그린은 베이지·브라운과 같은 자연색 계열이라 튀지 않는다.'},
  {id:'pink-gray', n:'더스티 핑크 + 그레이', s:['봄'], t:'accent', l:2, tp:['pink','스웨트셔츠'], b:['mgray','슬랙스'], sh:['white','스니커즈'], a:[['silver','목걸이']], tip:'채도 낮은 핑크는 회색과 붙이면 부드럽고 차분하다.'},
  {id:'burgundy-navy', n:'버건디 카디건 + 네이비', s:['가을','겨울'], t:'tonein', l:2, o:['burgundy','카디건'], tp:['white','셔츠'], b:['navy','슬랙스'], sh:['dbrown','로퍼'], a:[['gold','시계'],['dbrown','가죽 벨트']], tip:'버건디와 네이비는 둘 다 깊고 어두운 톤이라 색이 달라도 잘 섞인다. 흰 셔츠로 숨 쉴 틈을 둔다.'},
  {id:'navy-orange', n:'네이비 코트 + 오렌지', s:['겨울'], t:'accent', l:3, coat:1, o:['navy','코트'], tp:['orange','니트'], b:['charcoal','슬랙스'], sh:['black','더비 슈즈'], a:[['silver','시계']], tip:'보색은 한쪽 면적을 작게. 코트 사이로 보이는 오렌지 정도가 딱 좋다.'},
  {id:'cobalt-white', n:'코발트 + 화이트', s:['여름'], t:'accent', l:3, short:1, tp:['cobalt','반팔 셔츠'], b:['white','팬츠'], sh:['tan','샌들'], a:[['gold','팔찌']], tip:'선명한 원색은 하나만. 나머지를 흰색으로 비우면 원색이 깨끗하게 산다.'},
  {id:'denim-denim', n:'청청', s:['봄','가을'], t:'tonal', l:3, o:['ldenim','자켓'], tp:['white','티셔츠'], b:['indigo','팬츠'], sh:['brown','부츠'], a:[['silver','목걸이']], tip:'위아래 데님은 워싱을 확실히 다르게(연청 + 진청). 비슷하면 한 덩어리로 보인다.'},
  {id:'gray-sweat', n:'그레이 스웨트 + 블랙', s:['사계절'], t:'mono', l:1, tp:['mgray','스웨트셔츠'], b:['black','팬츠'], sh:['white','스니커즈'], a:[['black','백팩']], tip:'가장 쉬운 캐주얼. 흰 스니커즈가 무채색 사이에서 밝은 마침표가 된다.'}
];

/* 색 궁합 — best 최고 궁합, good 무난, bad [색, 이유], shoes 추천 신발 색 */
const FINDER = [
  {k:'white', best:['navy','black','indigo','beige'], good:['sky','pink','cobalt','olive','burgundy'], bad:[['ivory','흰색 옆의 아이보리는 누렇게, 아이보리 옆의 흰색은 차갑게 보여 둘 다 손해다.']], shoes:['white','black','brown'], note:'어떤 색과도 붙는 쉼표 같은 색. 원색이나 진한 색을 쓸 때 옆에 두면 정돈된다.'},
  {k:'black', best:['white','gray','camel','burgundy'], good:['olive','red','indigo','beige'], bad:[['navy','둘 다 어두워 구분이 안 되고, 의도 없이 붙으면 색을 잘못 고른 것처럼 보인다.'],['dbrown','어둡고 탁한 색끼리 겹쳐 무거워진다.']], shoes:['black','white'], note:'가장 강한 무채색. 다른 색을 또렷하게 만들지만 파스텔은 눌러 버린다.'},
  {k:'gray', best:['navy','black','white','burgundy'], good:['pink','lavender','mustard','sky'], bad:[['gray','같은 밝기의 회색을 위아래로 입으면 운동복처럼 보인다. 밝기 차이를 크게 둔다.']], shoes:['black','white','lgray'], note:'대부분의 색을 차분하게 받쳐 주는 바탕색. 채도 낮은 색(핑크·버건디·라벤더)과 특히 좋다.'},
  {k:'navy', best:['white','beige','gray','sky'], good:['camel','burgundy','mustard','orange'], bad:[['black','블랙과 너무 비슷해 탁해 보인다. 함께 쓸 땐 소재 차이를 확실하게.'],['indigo','진청 데님과 색이 겹쳐 경계가 흐려진다.']], shoes:['brown','white','black'], note:'블랙보다 부드러운 기본색. 유채색이지만 무채색처럼 어디든 쓸 수 있다.'},
  {k:'beige', best:['white','navy','brown','indigo'], good:['black','olive','sage','forest'], bad:[['oatmeal','노란 기 베이지와 회색 기 베이지처럼 미묘하게 다른 베이지끼리는 한쪽이 바래 보인다.']], shoes:['brown','white','tan'], note:'따뜻한 중립색. 같은 계열(크림·브라운)을 밝기 차이로 겹치면 실패가 없다.'},
  {k:'camel', best:['black','white','indigo','navy'], good:['gray','cream','burgundy','brown'], bad:[['mustard','노란 기가 겹쳐 전체가 누렇게 뭉친다.'],['orange','같은 이유로 색이 섞여 흐려진다.']], shoes:['black','brown','white'], note:'겨울 아우터의 대표색. 블랙·데님 같은 차가운 색과 붙을 때 가장 고급스럽다.'},
  {k:'brown', best:['cream','beige','indigo','white'], good:['olive','navy','mustard','sage'], bad:[['black','어두운 색끼리 붙어 탁하고 무거워진다. 꼭 쓰려면 블랙을 작은 면적으로.']], shoes:['dbrown','tan','white'], note:'흙 색 계열. 크림·베이지와 톤온톤으로 쌓거나 데님으로 식혀 준다.'},
  {k:'olive', label:'카키·올리브', best:['white','black','beige','indigo'], good:['brown','mustard','cream','navy'], bad:[['forest','톤이 다른 초록끼리 붙으면 위장복처럼 보인다.'],['red','원색 빨강은 초록과 정반대 색이라 너무 세게 부딪힌다.']], shoes:['black','brown','white'], note:'색 있는 중립색. 밀리터리 느낌이 있어 블랙·화이트와 캐주얼하게 붙이기 좋다.'},
  {k:'indigo', label:'데님', best:['white','black','camel','beige'], good:['mustard','burgundy','gray','pink'], bad:[['indigo','비슷한 워싱의 데님끼리는 한 덩어리로 보인다. 청청은 연청 + 진청처럼 확실히 다르게.'],['navy','네이비와 색이 겹쳐 애매해진다.']], shoes:['white','brown','black'], note:'사실상 무채색. 거의 모든 상의와 어울리고, 색 수를 셀 때 반 개로 쳐도 된다.'},
  {k:'burgundy', best:['gray','navy','beige','black'], good:['camel','indigo','cream','white'], bad:[['red','같은 붉은 계열인데 톤이 달라 서로 탁해 보인다.'],['forest','짙은 빨강과 짙은 초록은 크리스마스 느낌이 강하다.']], shoes:['black','dbrown'], note:'채도 낮은 깊은 빨강. 포인트 색 중 가장 쉬워서 면적이 커도 부담이 적다.'},
  {k:'mustard', best:['navy','indigo','gray','brown'], good:['white','black','olive','cream'], bad:[['camel','노란 기가 겹쳐 뭉개진다.'],['lavender','탁한 노랑과 파스텔 보라는 톤이 달라 둘 다 어색하다.']], shoes:['brown','white'], note:'가을 포인트 색. 반대편 색인 네이비·데님과 붙을 때 가장 살아난다.'},
  {k:'sky', best:['navy','white','beige','gray'], good:['camel','brown','indigo','khaki'], bad:[['ldenim','같은 밝기의 파랑이 겹쳐 경계가 흐려진다.']], shoes:['brown','white','navy'], note:'셔츠 색의 기본. 진한 하의(네이비·차콜·진청)와 붙이면 단정하다.'},
  {k:'forest', best:['beige','cream','navy','brown'], good:['gray','white','camel','mustard'], bad:[['red','크리스마스 느낌이 난다.'],['olive','다른 톤의 초록끼리 부딪힌다.']], shoes:['brown','black'], note:'짙은 녹색. 베이지·브라운 같은 자연색과 붙이면 차분하다.'},
  {k:'pink', best:['gray','white','beige','indigo'], good:['navy','burgundy','cream','ldenim'], bad:[['red','계열은 같은데 톤이 달라 어색하다.'],['orange','채도가 부딪혀 둘 다 탁해 보인다.']], shoes:['white','tan','lgray'], note:'채도 낮은 핑크는 회색·데님과 붙이면 부드럽고 어른스럽다.'},
  {k:'lavender', best:['white','lgray','ldenim','cream'], good:['navy','mint','pink','sky'], bad:[['black','대비가 너무 커서 라벤더가 떠 보인다.'],['mustard','톤이 달라 둘 다 탁해 보인다.']], shoes:['white','lgray'], note:'파스텔은 밝은 색끼리. 민트·핑크·하늘색 같은 다른 파스텔과 톤인톤으로 묶을 수 있다.'},
  {k:'red', best:['white','black','navy','indigo'], good:['gray','beige','camel'], bad:[['pink','계열은 같고 톤이 달라 충돌한다.'],['orange','붉은 계열 원색끼리 겹치면 과하다.']], shoes:['white','black'], note:'가장 강한 포인트 색. 니트 한 장, 신발, 가방처럼 한 군데에만 쓴다.'}
];

const MISTAKES = [
  ['black','navy','블랙 + 네이비','비슷하게 어두워 실수처럼 보인다.','한쪽을 화이트나 그레이로 바꾼다.'],
  ['beige','oatmeal','베이지 + 오트밀','미묘하게 다른 베이지끼리 붙으면 한쪽이 낡아 보인다.','크림 + 브라운처럼 밝기 차이를 크게.'],
  ['red','forest','레드 + 그린','원색 보색을 둘 다 크게 쓰면 부딪힌다.','한쪽을 작게, 또는 버건디·올리브처럼 탁한 톤으로.'],
  ['ldenim','sky','연청 + 하늘색','같은 밝기의 파랑이 경계 없이 뭉친다.','하나를 진청이나 네이비로 진하게.']
];

const SHOE_GUIDE = [
  ['white','화이트 스니커즈',['indigo','beige','gray','black'],'깔끔한 캐주얼. 거의 만능'],
  ['black','블랙 구두·부츠',['black','charcoal','gray','indigo'],'시크, 포멀'],
  ['brown','브라운·탄 로퍼',['beige','navy','indigo','khaki','gray'],'클래식, 따뜻함'],
  ['lgray','그레이·베이지 스니커즈',['gray','beige','cream','ldenim'],'부드럽고 가벼움'],
  ['red','컬러 스니커즈',['black','white','gray','indigo'],'포인트. 옷은 무채색으로 비운다']
];
