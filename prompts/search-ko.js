/* MotionPrompt Korean search expansion.
 * Maps Korean search terms to English prompt keywords, supports particles,
 * partial words and compound words (no spaces), and suggests related chips.
 * Loaded before app.js (classic scripts, defer order preserved).
 */
(function () {
  'use strict';

  /* Korean term -> English keywords (space separated, any one matches). */
  var DICT = {
    /* Animals */
    '고양이': 'cat kitten feline cats',
    '새끼 고양이': 'kitten cat',
    '강아지': 'dog puppy pup dogs',
    '새끼 강아지': 'puppy dog',
    '개': 'dog puppy',
    '반려견': 'dog puppy pet',
    '반려묘': 'cat kitten pet',
    '펫': 'pet animal',
    '동물': 'animal animals wildlife',
    '새': 'bird birds',
    '조류': 'bird birds',
    '참새': 'sparrow bird',
    '비둘기': 'pigeon dove bird',
    '독수리': 'eagle bird raptor',
    '매': 'hawk falcon bird',
    '올빼미': 'owl bird',
    '토끼': 'rabbit bunny hare',
    '여우': 'fox',
    '늑대': 'wolf',
    '곰': 'bear',
    '사자': 'lion',
    '호랑이': 'tiger',
    '표범': 'leopard cheetah',
    '판다': 'panda',
    '코알라': 'koala',
    '코끼리': 'elephant',
    '원숭이': 'monkey ape',
    '고릴라': 'gorilla',
    '말': 'horse',
    '조랑말': 'pony horse',
    '소': 'cow ox cattle',
    '황소': 'bull ox',
    '양': 'sheep lamb',
    '염소': 'goat',
    '돼지': 'pig',
    '멧돼지': 'boar pig',
    '쥐': 'mouse rat',
    '다람쥐': 'squirrel',
    '고슴도치': 'hedgehog',
    '사슴': 'deer',
    '기린': 'giraffe',
    '하마': 'hippo hippopotamus',
    '코뿔소': 'rhino rhinoceros',
    '악어': 'crocodile alligator',
    '뱀': 'snake serpent',
    '거북이': 'turtle tortoise',
    '개구리': 'frog',
    '물고기': 'fish',
    '상어': 'shark',
    '고래': 'whale',
    '돌고래': 'dolphin',
    '문어': 'octopus',
    '해파리': 'jellyfish',
    '게': 'crab',
    '나비': 'butterfly',
    '벌': 'bee',
    '개미': 'ant',
    '거미': 'spider',
    '용': 'dragon',
    '공룡': 'dinosaur',
    '아기동물': 'baby animal',

    /* People */
    '사람': 'person people human',
    '여자': 'woman girl female',
    '여성': 'woman female',
    '남자': 'man boy male',
    '남성': 'man male',
    '소녀': 'girl',
    '소년': 'boy',
    '아이': 'child kid',
    '아기': 'baby infant',
    '어린이': 'child kid children',
    '노인': 'old man elderly',
    '할머니': 'grandmother grandma elderly',
    '할아버지': 'grandfather grandpa elderly',
    '엄마': 'mother mom',
    '아빠': 'father dad',
    '가족': 'family',
    '커플': 'couple lovers',
    '연인': 'couple lovers romantic',
    '친구': 'friends',
    '미녀': 'beautiful woman gorgeous',
    '미남': 'handsome man',
    '모델': 'model',
    '아이돌': 'idol',
    '가수': 'singer',
    '댄서': 'dancer',
    '군인': 'soldier army',
    '기사': 'knight',
    '사무라이': 'samurai',
    '닌자': 'ninja',
    '마법사': 'wizard mage sorcerer',
    '마녀': 'witch',
    '공주': 'princess',
    '왕자': 'prince',
    '왕': 'king',
    '여왕': 'queen',
    '전사': 'warrior',
    '영웅': 'hero',
    '악당': 'villain',
    '탐험가': 'explorer adventurer',
    '의사': 'doctor',
    '요리사': 'chef cook',
    '경찰': 'police officer',
    '도둑': 'thief',
    '학생': 'student',
    '직장인': 'office worker',
    '사업가': 'businessman',
    '선생님': 'teacher',
    '과학자': 'scientist',
    '우주비행사': 'astronaut',
    '파일럿': 'pilot',
    '기타리스트': 'guitarist',
    '피아니스트': 'pianist',
    '아름다운': 'beautiful gorgeous',
    '귀여운': 'cute adorable',
    '멋진': 'cool awesome stylish',
    '빠른': 'fast rapid',
    '느린': 'slow',
    '큰': 'big large giant',
    '작은': 'small tiny little',

    /* Emotions */
    '웃는': 'smiling smile laughing happy',
    '미소': 'smile smiling',
    '웃음': 'smile laugh laughing',
    '우는': 'crying tears sobbing',
    '눈물': 'tears crying',
    '화난': 'angry furious',
    '슬픈': 'sad sorrowful',
    '놀란': 'surprised shocked astonished',
    '무서운': 'scary frightened',
    '행복한': 'happy joyful',
    '사랑': 'love romantic',
    '고독': 'lonely solitude',
    '외로운': 'lonely alone',
    '자신감': 'confident confidence',
    '진지한': 'serious',
    '부끄러운': 'shy blushing',
    '흥분한': 'excited',
    '지친': 'tired exhausted',
    '잠자는': 'sleeping asleep',
    '꿈꾸는': 'dreaming dream',

    /* Places & backgrounds */
    '도시': 'city urban',
    '거리': 'street road',
    '골목': 'alley alleyway',
    '빌딩': 'building skyscraper',
    '고층빌딩': 'skyscraper building',
    '지붕': 'roof rooftop',
    '옥상': 'rooftop roof',
    '다리': 'bridge',
    '지하철': 'subway metro train',
    '기차': 'train railway',
    '기차역': 'train station',
    '버스': 'bus',
    '자동차': 'car automobile',
    '택시': 'taxi cab',
    '자전거': 'bicycle bike',
    '오토바이': 'motorcycle bike',
    '비행기': 'airplane plane aircraft',
    '공항': 'airport',
    '배': 'ship boat',
    '요트': 'yacht boat',
    '항구': 'harbor port',
    '바다': 'sea ocean',
    '바닷가': 'beach seaside',
    '해변': 'beach shore',
    '파도': 'wave waves',
    '섬': 'island',
    '산': 'mountain',
    '숲': 'forest woods',
    '정글': 'jungle forest',
    '나무': 'tree',
    '꽃': 'flower flowers',
    '벚꽃': 'cherry blossom sakura',
    '정원': 'garden',
    '들판': 'field meadow',
    '초원': 'grassland meadow prairie',
    '강': 'river',
    '호수': 'lake',
    '폭포': 'waterfall',
    '사막': 'desert',
    '동굴': 'cave',
    '절벽': 'cliff',
    '설산': 'snowy mountain',
    '눈밭': 'snow field',
    '하늘': 'sky',
    '밤하늘': 'night sky stars',
    '구름': 'cloud clouds',
    '별': 'star stars',
    '은하수': 'milky way galaxy',
    '우주': 'space universe cosmos',
    '행성': 'planet',
    '달': 'moon',
    '해': 'sun',
    '일출': 'sunrise dawn',
    '일몰': 'sunset dusk',
    '노을': 'sunset glow dusk',
    '석양': 'sunset dusk',
    '무지개': 'rainbow',
    '카페': 'cafe coffee',
    '도서관': 'library',
    '서점': 'bookstore bookshop',
    '가게': 'shop store',
    '시장': 'market',
    '편의점': 'convenience store',
    '학교': 'school',
    '교실': 'classroom',
    '사무실': 'office',
    '병원': 'hospital',
    '방': 'room',
    '침실': 'bedroom',
    '부엌': 'kitchen',
    '주방': 'kitchen',
    '욕실': 'bathroom',
    '창가': 'window',
    '창문': 'window',
    '문': 'door',
    '계단': 'stairs staircase',
    '복도': 'hallway corridor',
    '엘리베이터': 'elevator',
    '주차장': 'parking lot',
    '공원': 'park',
    '놀이터': 'playground',
    '운동장': 'stadium field',
    '경기장': 'stadium arena',
    '극장': 'theater cinema',
    '영화관': 'cinema theater',
    '박물관': 'museum',
    '미술관': 'art gallery museum',
    '사원': 'temple',
    '신전': 'temple shrine',
    '교회': 'church',
    '궁전': 'palace',
    '왕국': 'kingdom',
    '성': 'castle fortress',
    '마을': 'village town',
    '시골': 'countryside village',
    '농장': 'farm',
    '수영장': 'pool swimming',
    '동물원': 'zoo',

    /* Weather, light & colors */
    '네온': 'neon',
    '조명': 'lighting light',
    '빛': 'light glow',
    '햇살': 'sunlight sunbeam',
    '역광': 'backlight backlit',
    '그림자': 'shadow silhouette',
    '어두운': 'dark dim',
    '밝은': 'bright light',
    '반짝이는': 'sparkling glitter shining',
    '안개': 'fog mist',
    '연기': 'smoke steam',
    '비': 'rain rainy raining',
    '소나기': 'rain shower downpour',
    '눈': 'snow snowy',
    '폭풍': 'storm tempest',
    '천둥': 'thunder',
    '번개': 'lightning',
    '촛불': 'candle flame',
    '램프': 'lamp',
    '스포트라이트': 'spotlight',
    '황금빛': 'golden gold',
    '푸른': 'blue azure',
    '붉은': 'red crimson',
    '검은': 'black dark',
    '하얀': 'white',
    '핑크': 'pink',
    '보라': 'purple violet',
    '초록': 'green',
    '노란': 'yellow',
    '따뜻한': 'warm cozy',
    '차가운': 'cold icy',
    '아늑한': 'cozy inviting',
    '고딕': 'gothic',
    '사이버펑크': 'cyberpunk',
    '스팀펑크': 'steampunk',
    '빈티지': 'vintage',
    '레트로': 'retro',
    '미래': 'futuristic future',
    '판타지': 'fantasy',
    '공포': 'horror scary',
    '중세': 'medieval',
    '고대': 'ancient',
    '동양': 'asian oriental',
    '한국': 'korea korean',
    '일본': 'japan japanese',
    '중국': 'china chinese',
    '파리': 'paris',
    '뉴욕': 'new york',
    '도쿄': 'tokyo',
    '런던': 'london',
    '밤': 'night evening midnight nighttime',
    '낮': 'day daytime',

    /* Camera */
    '클로즈업': 'close-up closeup',
    '와이드샷': 'wide shot',
    '풍경샷': 'landscape scenic',
    '전신샷': 'full body',
    '상반신': 'upper body',
    '어깨너머': 'over-the-shoulder shoulder',
    '1인칭': 'pov first-person',
    '시점': 'pov point of view',
    '셀카': 'selfie',
    '핸드헬드': 'handheld',
    '흔들린': 'shaky handheld',
    '고정': 'static fixed',
    '트래킹': 'tracking follow',
    '팬': 'pan',
    '틸트': 'tilt',
    '줌': 'zoom',
    '달리': 'dolly',
    '크레인': 'crane',
    '드론': 'drone aerial drones quadcopter',
    '항공': 'aerial drone',
    '공중': 'aerial flying',
    '슬로우모션': 'slow motion',
    '슬로우': 'slow motion',
    '타임랩스': 'timelapse time-lapse',
    '스톱모션': 'stop motion stop-motion',
    '원테이크': 'one-take one take',
    '롱테이크': 'long take one-take',
    '멀티샷': 'multi-shot multi shot',
    '화면전환': 'transition',
    '카메라': 'camera',
    '렌즈': 'lens',
    '접사': 'macro close-up',
    '광각': 'wide-angle wide angle',
    '망원': 'telephoto',
    '셔터': 'shutter',
    '플래시': 'flash',
    '필름': 'film',

    /* Style & genre */
    '시네마틱': 'cinematic',
    '영화': 'movie film cinematic',
    '예고편': 'trailer',
    '애니메이션': 'animation anime animated',
    '애니': 'anime animation',
    '3D': '3d',
    '픽셀': 'pixel pixelated',
    '실사': 'realistic live-action photorealistic',
    '다큐': 'documentary',
    '다큐멘터리': 'documentary',
    '광고': 'commercial ad advertisement ads',
    '뮤직비디오': 'music video',
    '브이로그': 'vlog',
    '튜토리얼': 'tutorial',
    '드라마': 'drama',
    '액션': 'action',
    '코미디': 'comedy funny',
    '로맨스': 'romance romantic',
    '스릴러': 'thriller suspense',
    '미스터리': 'mystery',
    'SF': 'sci-fi',
    '좀비': 'zombie undead',
    '뱀파이어': 'vampire',
    '무협': 'wuxia martial arts',
    '무술': 'martial arts kung fu',
    '전쟁': 'war battle',
    '역사': 'historical history',
    '스포츠': 'sports sport',
    '댄스': 'dance dancing',
    '패션': 'fashion',
    '뷰티': 'beauty makeup',
    'ASMR': 'asmr',
    '요리': 'cooking cook food',
    '포스터': 'poster',
    '로고': 'logo',
    '인포그래픽': 'infographic',
    '자막': 'subtitle caption',
    '텍스트': 'text typography',

    /* Food */
    '음식': 'food dish meal',
    '커피': 'coffee',
    '차': 'tea',
    '케이크': 'cake',
    '빵': 'bread bakery',
    '피자': 'pizza',
    '햄버거': 'burger hamburger',
    '라면': 'ramen noodles',
    '국수': 'noodles',
    '초밥': 'sushi',
    '스테이크': 'steak',
    '과일': 'fruit',
    '사과': 'apple',
    '딸기': 'strawberry',
    '수박': 'watermelon',
    '아이스크림': 'ice cream',
    '초콜릿': 'chocolate',
    '와인': 'wine',
    '맥주': 'beer',
    '디저트': 'dessert',
    '아침': 'breakfast morning',
    '점심': 'lunch',
    '저녁': 'dinner evening',

    /* Actions */
    '달리기': 'running run',
    '달리는': 'running run',
    '걷기': 'walking walk',
    '걷는': 'walking walk',
    '뛰기': 'jumping jump',
    '뛰는': 'running jumping',
    '춤추는': 'dancing dance',
    '노래하는': 'singing song',
    '싸움': 'fight fighting battle',
    '전투': 'battle combat fight',
    '폭발': 'explosion blast',
    '추격': 'chase pursuit',
    '운전': 'driving drive',
    '비행': 'flight flying',
    '수영': 'swimming swim',
    '등반': 'climbing climb',
    '촬영': 'filming shooting',
    '사진': 'photo photograph',
    '타이핑': 'typing',
    '글쓰기': 'writing',
    '독서': 'reading',
    '게임': 'game gaming',
    '산책': 'walk walking',

    /* SF & fantasy */
    '로봇': 'robot robotic',
    '우주선': 'spaceship spacecraft',
    '외계인': 'alien extraterrestrial',
    '사이보그': 'cyborg',
    '홀로그램': 'hologram holographic',
    '마법': 'magic magical',
    '검': 'sword blade',
    '활': 'bow arrow',
    '방패': 'shield',
    '갑옷': 'armor armour',
    '유니콘': 'unicorn',
    '요정': 'fairy',
    '천사': 'angel',
    '악마': 'demon devil',
    '유령': 'ghost spirit',
    '괴물': 'monster creature',
    '거인': 'giant',
    '신': 'god deity',

    /* Nature & extras */
    '물': 'water',
    '불': 'fire flame',
    '연꽃': 'lotus',
    '장미': 'rose',
    '해바라기': 'sunflower',
    '단풍': 'autumn maple leaves',
    '가을': 'autumn fall',
    '겨울': 'winter',
    '봄': 'spring',
    '여름': 'summer',
    '불꽃놀이': 'fireworks',
    '폭죽': 'fireworks',
    '크리스마스': 'christmas santa',
    '할로윈': 'halloween'
  };

  /* Phrase keys are matched against the query with spaces removed.
   * Each phrase is a list of AND groups; each group is space separated OR terms. */
  var PHRASES = {
    '비오는밤': ['rain rainy raining rainstorm downpour', 'night evening midnight nighttime'],
    '비오는거리': ['rain rainy raining', 'street road city'],
    '비오는날': ['rain rainy raining', 'day street'],
    '눈오는밤': ['snow snowy snowfall', 'night evening midnight'],
    '눈오는날': ['snow snowy snowfall', 'winter day'],
    '밤거리': ['night evening midnight', 'street road city'],
    '밤하늘': ['night', 'sky star stars moon'],
    '벚꽃놀이': ['cherry blossom sakura', 'park people'],
    '카페창가': ['cafe coffee', 'window'],
    '도시야경': ['city urban', 'night nightscape light'],
    '야경': ['night city lights'],
    '드론샷': ['drone aerial', 'shot'],
    '슬로우모션': ['slow motion'],
    '타임랩스': ['timelapse time-lapse'],
    '한복': ['hanbok korean traditional'],
    '고양이새끼': ['kitten cat baby']
  };

  /* Tokens ignored when they carry no searchable meaning. */
  var STOP = {
    '오는': 1, '있는': 1, '없는': 1, '하는': 1, '되는': 1, '보이는': 1, '들리는': 1,
    '날아가는': 1, '떠있는': 1, '앉아있는': 1, '서있는': 1, '누워있는': 1,
    '가지고': 1, '따라': 1, '위해': 1, '대한': 1, '관한': 1, '그리고': 1, '하고': 1,
    '이': 1, '가': 1, '은': 1, '는': 1, '을': 1, '를': 1, '의': 1, '에': 1, '도': 1, '만': 1, '로': 1, '와': 1, '과': 1
  };

  /* Particles/suffixes stripped to find a dictionary stem. */
  var SUFFIXES = ['에서는', '에게는', '으로는', '에서', '에게', '으로', '까지', '부터', '처럼', '같이', '보다', '마다', '이랑', '하고', '이나', '은', '는', '이', '가', '을', '를', '의', '에', '도', '만', '로', '와', '과', '랑', '나'];

  var HANGUL = /[\uAC00-\uD7A3]/;
  var keys = Object.keys(DICT);

  function norm(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFC');
    return s.toLowerCase().replace(/\s+/g, ' ').trim();
  }
  function words(v) {
    return String(v || '').split(/\s+/).filter(Boolean);
  }
  function uniq(arr) {
    var out = [], seen = {};
    for (var i = 0; i < arr.length; i++) {
      var a = arr[i];
      if (!a || seen[a]) continue;
      seen[a] = 1; out.push(a);
    }
    return out;
  }
  function stemLookup(tok) {
    for (var i = 0; i < SUFFIXES.length; i++) {
      var suf = SUFFIXES[i];
      if (tok.length > suf.length && tok.slice(-suf.length) === suf) {
        var stem = tok.slice(0, -suf.length);
        if (DICT[stem]) return stem;
      }
    }
    return '';
  }
  /* Greedy longest-match segmentation of a no-space Hangul token. */
  function segment(tok) {
    var out = [], i = 0, guard = 0;
    while (i < tok.length && guard++ < 40) {
      var hit = '';
      for (var len = tok.length - i; len >= 1; len--) {
        var sub = tok.slice(i, i + len);
        if (DICT[sub] || STOP[sub]) { hit = sub; break; }
      }
      if (!hit) return null;
      out.push(hit); i += hit.length;
    }
    return out.length ? out : null;
  }

  function expandToken(tok) {
    if (!HANGUL.test(tok)) return { groups: [[tok]] };
    if (DICT[tok]) return { groups: [uniq([tok].concat(words(DICT[tok])))] };
    if (STOP[tok]) return { ignore: true };
    var stem = stemLookup(tok);
    if (stem) return { groups: [uniq([tok, stem].concat(words(DICT[stem])))] };
    if (stem && STOP[stem]) return { ignore: true };
    /* Partial word: match dictionary keys that contain the query token. */
    if (tok.length >= 2) {
      var alts = [tok], found = 0;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k.indexOf(tok) < 0) continue;
        found++;
        alts.push(k);
        alts = alts.concat(words(DICT[k]));
        if (found >= 8) break;
      }
      if (found) return { groups: [uniq(alts).slice(0, 48)] };
    }
    /* Compound word: 고양이 + 산책, 비 + 오는 + 밤 ... */
    if (tok.length >= 2) {
      var seg = segment(tok);
      if (seg) {
        var groups = [], any = false;
        for (var j = 0; j < seg.length; j++) {
          var part = seg[j];
          if (STOP[part]) continue;
          if (DICT[part]) { groups.push(uniq([part].concat(words(DICT[part])))); any = true; }
        }
        if (any) return { groups: groups };
      }
    }
    return null;
  }

  /* Split a query into AND groups; each group is a list of OR substring terms. */
  function groups(query) {
    var q = norm(query);
    if (!q) return [];
    var ns = q.replace(/\s+/g, '');
    if (PHRASES[ns]) return PHRASES[ns].map(words).filter(function (g) { return g.length; });
    if (DICT[ns]) return [uniq([ns].concat(words(DICT[ns])))];
    var out = [];
    var toks = q.split(' ');
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i];
      if (!tok) continue;
      if (!HANGUL.test(tok)) { out.push([tok]); continue; }
      var exp = expandToken(tok);
      if (!exp) { out.push([tok]); continue; }
      if (exp.ignore) continue;
      for (var g = 0; g < exp.groups.length; g++) out.push(exp.groups[g]);
    }
    if (!out.length) out.push([q]);
    return out;
  }

  /* Related / suggested search chips for the current input. */
  function suggest(query) {
    var q = norm(query);
    if (!q) return [];
    var out = [];
    function add(s) {
      s = String(s || '').trim();
      if (!s || out.length >= 8) return;
      if (s.toLowerCase() === q) return;
      for (var i = 0; i < out.length; i++) if (out[i].toLowerCase() === s.toLowerCase()) return;
      out.push(s);
    }
    var ns = q.replace(/\s+/g, '');
    if (HANGUL.test(q)) {
      if (PHRASES[ns] && ns !== q) add(ns);
      var gs = groups(q), flat = [];
      gs.forEach(function (g) { g.forEach(function (a) { flat.push(a); }); });
      for (var i = 0; i < flat.length && out.length < 6; i++) add(flat[i]);
      /* Related Korean terms sharing an English keyword. */
      var base = {};
      flat.forEach(function (a) { if (!HANGUL.test(a)) base[a] = 1; });
      var related = 0;
      for (var j = 0; j < keys.length && out.length < 8 && related < 3; j++) {
        var kk = keys[j];
        if (kk === q || kk.indexOf(' ') >= 0) continue;
        var ws = words(DICT[kk]);
        for (var w = 0; w < ws.length; w++) {
          if (base[ws[w]]) { add(kk); related++; break; }
        }
      }
    } else {
      for (var n = 0; n < keys.length && out.length < 8; n++) {
        var key = keys[n], kw = words(DICT[key]);
        if (kw.indexOf(q) < 0) continue;
        add(key);
        for (var m = 0; m < kw.length; m++) if (kw[m] !== q) add(kw[m]);
      }
    }
    return out.slice(0, 8);
  }

  window.MPKoSuggest = { groups: groups, suggest: suggest, dictSize: keys.length };
})();
