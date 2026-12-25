// ==================== 32x40 치비 도트 검사 스프라이트 엔진 ====================
// MapleStory / Kanna 스타일 2.5등신 도트 RPG 캐릭터 렌더러 (image-rendering: pixelated)

const SWORD_PALETTES = {
  crimson: {
    id: 'crimson',
    label: '홍련 검사',
    icon: '⚔️',
    hair: '#221c35',
    hairHi: '#3d335c',
    ribbon: '#c92a49',
    ribbonHi: '#f0546e',
    goggle: '#38d9a9',
    scarf: '#b82542',
    cape: '#8f1d38',
    capeHi: '#c92a49',
    shirt: '#f8f9fa',
    shirtSh: '#d7dce5',
    shorts: '#51cf66',
    shortsSh: '#2f9e44',
    boots: '#37b24d',
    bootsHi: '#8ce99a',
    gold: '#fcc419',
    leather: '#795548',
    eye: '#b82542',
    blade: '#e9ecef',
    bladeEdge: '#74c0fc',
  },
  azure: {
    id: 'azure',
    label: '청풍 기사',
    icon: '🗡️',
    hair: '#2b3a55',
    hairHi: '#4a628a',
    ribbon: '#1c7ed6',
    ribbonHi: '#4dabf7',
    goggle: '#ffd43b',
    scarf: '#1971c2',
    cape: '#1864ab',
    capeHi: '#339af0',
    shirt: '#f1f5f9',
    shirtSh: '#cbd5e1',
    shorts: '#339af0',
    shortsSh: '#1c7ed6',
    boots: '#1c7ed6',
    bootsHi: '#74c0fc',
    gold: '#ffd43b',
    leather: '#495057',
    eye: '#1c7ed6',
    blade: '#e7f5ff',
    bladeEdge: '#3bc9db',
  },
  golden: {
    id: 'golden',
    label: '황금 성검사',
    icon: '🛡️',
    hair: '#e6a825',
    hairHi: '#ffe066',
    ribbon: '#e03131',
    ribbonHi: '#ff6b6b',
    goggle: '#74c0fc',
    scarf: '#e03131',
    cape: '#c92a2a',
    capeHi: '#fa5252',
    shirt: '#fff9db',
    shirtSh: '#ffe066',
    shorts: '#f59f00',
    shortsSh: '#e67700',
    boots: '#f08c00',
    bootsHi: '#ffd43b',
    gold: '#fff3bf',
    leather: '#8d5524',
    eye: '#2b8a3e',
    blade: '#fff9db',
    bladeEdge: '#fcc419',
  },
  shadow: {
    id: 'shadow',
    label: '흑야 검사',
    icon: '🌙',
    hair: '#1b1726',
    hairHi: '#433860',
    ribbon: '#7950f2',
    ribbonHi: '#b197fc',
    goggle: '#f783ac',
    scarf: '#5f3dc4',
    cape: '#3b2478',
    capeHi: '#7048e8',
    shirt: '#343a40',
    shirtSh: '#212529',
    shorts: '#495057',
    shortsSh: '#2b3035',
    boots: '#5f3dc4',
    bootsHi: '#9775fa',
    gold: '#fcc419',
    leather: '#2b2438',
    eye: '#ae3ec9',
    blade: '#dee2e6',
    bladeEdge: '#cc5de8',
  },
};

function drawSwordsmanPixelArt(canvas, paletteId = 'crimson', expr = 'idle', frame = 0) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const P = SWORD_PALETTES[paletteId] || SWORD_PALETTES.crimson;
  const OUT = '#181425';
  const SKIN = '#ffece4';
  const SKIN_SH = '#f5cbbd';
  const BLUSH = '#ff8787';

  // 헬퍼: 1px 단위 도트 찍기
  const px = (x, y, c, w = 1, h = 1) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // 호흡/걷기 오프셋
  const isWalk = expr === 'walk';
  const isSlash = expr === 'slash' || expr === 'playing';
  const bobY = (expr === 'idle' && frame % 2 === 1) ? 1 : (isWalk && frame % 2 === 1 ? -1 : 0);
  const legStep = isWalk ? (frame % 2 === 0 ? -1 : 1) : 0;
  const capeSway = (frame % 2 === 0) ? 0 : 1;

  // 1. 뒤쪽 망토 & 포니테일
  // 포니테일 (오른쪽 뒤로 풍성하게)
  px(20, 7 + bobY, OUT, 7, 13);
  px(21, 8 + bobY, P.hair, 5, 11);
  px(22, 9 + bobY, P.hairHi, 2, 4);
  px(25, 11 + bobY, OUT, 3, 7);
  px(25, 12 + bobY, P.hair, 2, 5);

  // 망토 (바람에 나부끼는 붉은/클래스 망토)
  px(18 + capeSway, 21 + bobY, OUT, 8, 13);
  px(19 + capeSway, 22 + bobY, P.cape, 6, 11);
  px(20 + capeSway, 23 + bobY, P.capeHi, 2, 8);
  px(24 + capeSway, 28 + bobY, OUT, 3, 7);
  px(24 + capeSway, 29 + bobY, P.cape, 2, 5);

  // 2. 검 (등 뒤 또는 전방 휘두르기!)
  if (!isSlash) {
    // 기본 자세: 오른손에 든 멋진 도트 장검 (좌측/전방 대각선)
    for (let i = 0; i < 11; i++) {
      px(3 + Math.floor(i * 0.4), 13 + i + bobY, OUT, 3, 2);
      px(4 + Math.floor(i * 0.4), 13 + i + bobY, i % 2 === 0 ? P.blade : P.bladeEdge, 1, 2);
    }
    // 가드 & 손잡이
    px(6, 24 + bobY, OUT, 5, 2);
    px(7, 24 + bobY, P.gold, 3, 1);
    px(8, 25 + bobY, P.leather, 2, 2);
  } else {
    // 베기 자세: 검을 앞으로 크게 휘두름 + 검기 슬래시 아크!
    for (let i = 0; i < 11; i++) {
      px(1 + i, 21 - Math.floor(i * 0.25), OUT, 2, 3);
      px(1 + i, 22 - Math.floor(i * 0.25), i < 4 ? P.bladeEdge : P.blade, 2, 1);
    }
    px(10, 19, P.gold, 2, 4);
    // 검기 이펙트 (반짝이는 도트 호)
    px(0, 14, P.bladeEdge, 3, 2);
    px(1, 12, '#ffffff', 4, 2);
    px(4, 10, P.bladeEdge, 4, 2);
    px(0, 17, '#ffffff', 2, 4);
  }

  // 3. 다리 & 부츠
  const leftLegY = 30 + (legStep < 0 ? -1 : 0);
  const rightLegY = 30 + (legStep > 0 ? -1 : 0);

  // 왼쪽 다리 & 부츠
  px(11, 28, OUT, 4, 4);
  px(12, 28, '#2b2438', 2, 4); // 니삭스
  px(10, leftLegY + 2, OUT, 5, 6);
  px(11, leftLegY + 3, P.boots, 3, 4);
  px(11, leftLegY + 3, P.bootsHi, 3, 1);
  px(11, leftLegY + 6, P.gold, 2, 1);

  // 오른쪽 다리 & 부츠
  px(17, 28, OUT, 4, 4);
  px(18, 28, '#2b2438', 2, 4);
  px(17, rightLegY + 2, OUT, 5, 6);
  px(18, rightLegY + 3, P.boots, 3, 4);
  px(18, rightLegY + 3, P.bootsHi, 3, 1);
  px(19, rightLegY + 6, P.gold, 2, 1);

  // 4. 몸통 (흰 튜닉 + 벨트 + 반바지 + 머플러)
  px(11, 20 + bobY, OUT, 10, 9);
  px(12, 21 + bobY, P.shirt, 8, 4);
  px(12, 24 + bobY, P.shirtSh, 8, 1);
  // 벨트 & 황금 버클
  px(11, 25 + bobY, P.leather, 10, 2);
  px(15, 25 + bobY, P.gold, 2, 2);
  // 바지
  px(12, 27 + bobY, P.shorts, 8, 2);
  px(12, 28 + bobY, P.shortsSh, 8, 1);

  // 붉은/클래스 머플러
  px(11, 19 + bobY, OUT, 10, 3);
  px(12, 20 + bobY, P.scarf, 8, 2);
  px(15, 22 + bobY, P.ribbonHi, 2, 2); // 머플러 매듭

  // 양팔 & 장갑
  const armRaise = (expr === 'happy' || expr === 'excited' || expr === 'surprised') ? -3 : 0;
  px(8, 21 + bobY + armRaise, OUT, 4, 5);
  px(9, 22 + bobY + armRaise, P.leather, 2, 3);
  px(9, 22 + bobY + armRaise, P.gold, 2, 1);

  px(20, 21 + bobY + armRaise, OUT, 4, 5);
  px(21, 22 + bobY + armRaise, P.leather, 2, 3);
  px(21, 22 + bobY + armRaise, P.gold, 2, 1);

  // 5. 큰 치비 머리 (Kanna 스타일 2.5등신)
  // 리본 (머리 위 큰 토끼귀형 리본!)
  const ribDroop = expr === 'sad' ? 2 : 0;
  px(12, 1 + bobY + ribDroop, OUT, 5, 5);
  px(13, 2 + bobY + ribDroop, P.ribbon, 3, 3);
  px(13, 2 + bobY + ribDroop, P.ribbonHi, 2, 1);

  px(18, 1 + bobY + ribDroop, OUT, 5, 5);
  px(19, 2 + bobY + ribDroop, P.ribbon, 3, 3);
  px(20, 2 + bobY + ribDroop, P.ribbonHi, 2, 1);

  // 머리카락 외곽 & 채우기
  px(8, 5 + bobY, OUT, 16, 14);
  px(9, 6 + bobY, P.hair, 14, 12);
  px(11, 7 + bobY, P.hairHi, 10, 2);

  // 이마 위 고글 (Kanna 시그니처!)
  px(10, 7 + bobY, OUT, 12, 4);
  px(11, 8 + bobY, P.leather, 10, 2);
  px(11, 8 + bobY, P.goggle, 3, 2);
  px(12, 8 + bobY, '#ffffff', 1, 1);
  px(17, 8 + bobY, P.goggle, 3, 2);
  px(18, 8 + bobY, '#ffffff', 1, 1);

  // 얼굴 피부
  px(10, 11 + bobY, SKIN, 12, 8);
  px(10, 11 + bobY, SKIN_SH, 12, 1); // 앞머리 그림자
  // 앞머리 가닥
  px(10, 10 + bobY, P.hair, 3, 3);
  px(14, 10 + bobY, P.hair, 2, 2);
  px(19, 10 + bobY, P.hair, 3, 3);

  // 볼터치
  const blushW = (expr === 'shy' || expr === 'love') ? 3 : 2;
  px(10, 16 + bobY, BLUSH, blushW, 1);
  px(22 - blushW, 16 + bobY, BLUSH, blushW, 1);

  // 6. 표정별 도트 눈 & 입
  const isBlink = (expr === 'idle' && frame % 12 === 11);

  if (expr === 'happy' || expr === 'shy' || expr === 'playing') {
    // ^ ^ 웃는 눈
    px(11, 14 + bobY, OUT, 3, 1);
    px(12, 13 + bobY, OUT, 1, 1);
    px(18, 14 + bobY, OUT, 3, 1);
    px(19, 13 + bobY, OUT, 1, 1);
  } else if (expr === 'love') {
    // ♥ ♥ 하트 눈
    px(11, 13 + bobY, '#f03e3e', 1, 2);
    px(13, 13 + bobY, '#f03e3e', 1, 2);
    px(12, 14 + bobY, '#f03e3e', 1, 2);
    px(18, 13 + bobY, '#f03e3e', 1, 2);
    px(20, 13 + bobY, '#f03e3e', 1, 2);
    px(19, 14 + bobY, '#f03e3e', 1, 2);
  } else if (expr === 'excited') {
    // ★ ★ 황금 별눈
    px(12, 12 + bobY, '#fcc419', 1, 4);
    px(11, 13 + bobY, '#fcc419', 3, 2);
    px(12, 13 + bobY, '#ffffff', 1, 1);
    px(19, 12 + bobY, '#fcc419', 1, 4);
    px(18, 13 + bobY, '#fcc419', 3, 2);
    px(19, 13 + bobY, '#ffffff', 1, 1);
  } else if (expr === 'sad') {
    // 촉촉한 눈 + 도트 눈물!
    px(11, 13 + bobY, OUT, 3, 3);
    px(12, 14 + bobY, P.eye, 1, 2);
    px(11, 13 + bobY, '#ffffff', 1, 1);
    px(18, 13 + bobY, OUT, 3, 3);
    px(19, 14 + bobY, P.eye, 1, 2);
    px(18, 13 + bobY, '#ffffff', 1, 1);
    // 파란 도트 눈물방울
    px(11, 16 + bobY, '#339af0', 1, 2);
    px(20, 16 + bobY, '#339af0', 1, 2);
  } else if (expr === 'angry') {
    // > < 화난 눈썹 + 매서운 눈
    px(11, 12 + bobY, OUT, 2, 1);
    px(13, 13 + bobY, OUT, 1, 1);
    px(12, 14 + bobY, P.eye, 2, 2);
    px(19, 12 + bobY, OUT, 2, 1);
    px(18, 13 + bobY, OUT, 1, 1);
    px(18, 14 + bobY, P.eye, 2, 2);
    // 머리 위 화남 마크
    px(24, 5 + bobY, '#f03e3e', 3, 1);
    px(25, 4 + bobY, '#f03e3e', 1, 3);
  } else if (expr === 'surprised') {
    // O O 놀란 큰 눈
    px(11, 12 + bobY, OUT, 3, 4);
    px(12, 13 + bobY, '#ffffff', 1, 2);
    px(18, 12 + bobY, OUT, 3, 4);
    px(19, 13 + bobY, '#ffffff', 1, 2);
  } else if (expr === 'sleepy' || isBlink) {
    // 감긴 눈
    px(11, 14 + bobY, OUT, 3, 1);
    px(18, 14 + bobY, OUT, 3, 1);
  } else {
    // 기본 반짝이는 큰 도트 애니 눈 (Kanna 스타일)
    px(11, 13 + bobY, OUT, 3, 3);
    px(12, 14 + bobY, P.eye, 2, 2);
    px(11, 13 + bobY, '#ffffff', 1, 1);

    px(18, 13 + bobY, OUT, 3, 3);
    px(19, 14 + bobY, P.eye, 2, 2);
    px(18, 13 + bobY, '#ffffff', 1, 1);
  }

  // 입
  if (expr === 'happy' || expr === 'excited' || expr === 'love' || expr === 'playing') {
    px(15, 17 + bobY, '#fa5252', 2, 2);
  } else if (expr === 'eating' || expr === 'surprised') {
    px(15, 17 + bobY, OUT, 2, 2);
    px(15, 17 + bobY, '#ff8787', 1, 1);
  } else if (expr === 'sad' || expr === 'angry' || expr === 'hungry') {
    px(15, 17 + bobY, OUT, 2, 1);
  } else {
    px(15, 17 + bobY, '#d97777', 2, 1);
  }
}

// 도트 허수아비 렌더러 (20x26)
function drawPixelDummy(canvas, hit = false) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const px = (x, y, c, w = 1, h = 1) => {
    ctx.fillStyle = hit ? '#ffffff' : c;
    ctx.fillRect(x, y, w, h);
  };

  const OUT = '#181425';
  const WOOD = '#a47148';
  const WOOD_D = '#6f4518';
  const STRAW = '#e9c46a';
  const STRAW_D = '#c9a227';

  // 기둥
  px(8, 16, OUT, 4, 10);
  px(9, 16, WOOD, 2, 9);
  px(6, 24, OUT, 8, 2);
  px(7, 24, WOOD_D, 6, 1);

  // 가로 팔 막대
  px(2, 10, OUT, 16, 3);
  px(3, 11, WOOD, 14, 1);

  // 몸통 짚단
  px(6, 8, OUT, 8, 10);
  px(7, 9, STRAW, 6, 8);
  px(7, 13, STRAW_D, 6, 2);
  px(6, 12, '#c92a49', 8, 1); // 표적 띠

  // 머리
  px(6, 2, OUT, 8, 7);
  px(7, 3, STRAW, 6, 5);
  px(8, 4, OUT, 1, 1); // 눈
  px(11, 4, OUT, 1, 1);
  px(9, 6, OUT, 2, 1); // 입
}
