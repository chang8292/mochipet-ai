// ==================== 실전 던전: 바람의 나라 탑뷰 + 기능별 방 프리셋 절차적 생성 + D&D 미니맵 ====================

const REAL_DUNGEON_FLOORS = [
  {
    floor: 1,
    name: '고대 지하묘지 B1F',
    reqLv: 'Lv.3+',
    minLv: 1,
    theme: {
      floorA: '#2f3142',
      floorB: '#2a2c3c',
      corridor: '#232533',
      wallTop: '#161622',
      wallFace: '#43415a',
      wallTrim: '#5c5978',
      bossFloor: '#3d2636',
    },
    pool: ['slime', 'skeleton', 'goblin'],
    boss: {
      id: 'boss_skeleton',
      kind: 'boss_skeleton',
      name: '해골 대장',
      lv: 6,
      maxHp: 210,
      atk: 15,
      hit: 20,
      evade: 14,
      exp: 140,
      gold: [75, 110],
      speed: 1.45,
      isBoss: true,
    },
  },
  {
    floor: 2,
    name: '어둠의 석실 B2F',
    reqLv: 'Lv.8+',
    minLv: 6,
    theme: {
      floorA: '#28333a',
      floorB: '#232d33',
      corridor: '#1c2429',
      wallTop: '#11171c',
      wallFace: '#374954',
      wallTrim: '#4f6878',
      bossFloor: '#3a2433',
    },
    pool: ['skeleton', 'goblin', 'dark_knight'],
    boss: {
      id: 'boss_minotaur',
      kind: 'boss_minotaur',
      name: '미궁 미노타우로스',
      lv: 12,
      maxHp: 390,
      atk: 24,
      hit: 26,
      evade: 19,
      exp: 260,
      gold: [140, 210],
      speed: 1.55,
      isBoss: true,
    },
  },
  {
    floor: 3,
    name: '심연의 회랑 B3F',
    reqLv: 'Lv.15+',
    minLv: 12,
    theme: {
      floorA: '#332638',
      floorB: '#2c2030',
      corridor: '#221826',
      wallTop: '#140e18',
      wallFace: '#4d3757',
      wallTrim: '#6f4e7d',
      bossFloor: '#471e2b',
    },
    pool: ['goblin', 'dark_knight', 'imp'],
    boss: {
      id: 'boss_abyss',
      kind: 'boss_abyss',
      name: '심연의 군주',
      lv: 20,
      maxHp: 640,
      atk: 36,
      hit: 34,
      evade: 26,
      exp: 460,
      gold: [260, 380],
      speed: 1.65,
      isBoss: true,
    },
  },
];

// ==================== 기능별 특수 방 프리셋 (절차적 생성 풀) ====================
const RD_ROOM_PRESETS = {
  start: {
    id: 'start',
    label: '입구 방',
    icon: '🏕️',
    mapSymbol: 'S',
    borderColor: '#94a3b8',
    floorTint: null,
    discoverMsg: null,
  },
  normal: {
    id: 'normal',
    label: '전투 방',
    icon: '⚔️',
    mapSymbol: '',
    borderColor: '#cbd5e1',
    floorTint: null,
    discoverMsg: null,
  },
  boss: {
    id: 'boss',
    label: '보스방',
    icon: '💀',
    mapSymbol: 'B',
    borderColor: '#f472b6',
    floorTint: 'rgba(190, 24, 93, 0.16)',
    discoverMsg: '⚠️ 보스방 진입! 보스를 처치해 계단을 개방하세요!',
  },
  treasure: {
    id: 'treasure',
    label: '보물방',
    icon: '💰',
    mapSymbol: '$',
    borderColor: '#fbbf24',
    floorTint: 'rgba(245, 158, 11, 0.14)',
    discoverMsg: '✨ 보물방 발견! 황금 상자를 열어보세요!',
  },
  fountain: {
    id: 'fountain',
    label: '치유의 샘',
    icon: '💧',
    mapSymbol: '+',
    borderColor: '#38bdf8',
    floorTint: 'rgba(56, 189, 248, 0.14)',
    discoverMsg: '💧 치유의 샘 발견! HP와 MP를 회복할 수 있어요!',
  },
  shrine: {
    id: 'shrine',
    label: '축복의 제단',
    icon: '🔥',
    mapSymbol: '★',
    borderColor: '#c084fc',
    floorTint: 'rgba(168, 85, 247, 0.15)',
    discoverMsg: '🔥 축복의 제단 발견! 고대 검사의 버프를 받으세요!',
  },
  trap: {
    id: 'trap',
    label: '가시 함정방',
    icon: '⚠️',
    mapSymbol: '!',
    borderColor: '#fb923c',
    floorTint: 'rgba(234, 88, 12, 0.13)',
    discoverMsg: '⚠️ 가시 함정방! 가시가 내려갔을 때 중앙 보물을 노리세요!',
  },
  merchant: {
    id: 'merchant',
    label: '지하 상인의 방',
    icon: '🧙',
    mapSymbol: 'M',
    borderColor: '#4ade80',
    floorTint: 'rgba(34, 197, 94, 0.12)',
    discoverMsg: '🧙 지하 상인의 방! 모닥불 옆 상인에게 보급받으세요!',
  },
  ambush: {
    id: 'ambush',
    label: '투기장 방',
    icon: '🏟️',
    mapSymbol: 'A',
    borderColor: '#f87171',
    floorTint: 'rgba(220, 38, 38, 0.16)',
    discoverMsg: '🏟️ 투기장 방! 적을 전멸시키면 보너스 보물이 나타나요!',
  },
  training: {
    id: 'training',
    label: '고대 수련석 방',
    icon: '📜',
    mapSymbol: 'E',
    borderColor: '#22d3ee',
    floorTint: 'rgba(6, 182, 212, 0.14)',
    discoverMsg: '📜 고대 수련석 발견! 다가가면 대량 경험치를 얻어요!',
  },
};

const RD_SPECIAL_ROOM_POOL = ['treasure', 'fountain', 'shrine', 'trap', 'merchant', 'ambush', 'training'];

const RD_MONSTERS = {
  slime: {
    kind: 'slime',
    name: '지하 슬라임',
    lv: 3,
    maxHp: 56,
    atk: 8,
    hit: 14,
    evade: 10,
    exp: 36,
    gold: [12, 20],
    speed: 1.25,
  },
  skeleton: {
    kind: 'skeleton',
    name: '해골 병사',
    lv: 5,
    maxHp: 85,
    atk: 12,
    hit: 17,
    evade: 14,
    exp: 54,
    gold: [18, 30],
    speed: 1.55,
  },
  goblin: {
    kind: 'goblin',
    name: '고블린 도적',
    lv: 8,
    maxHp: 118,
    atk: 16,
    hit: 21,
    evade: 18,
    exp: 78,
    gold: [26, 42],
    speed: 1.9,
  },
  dark_knight: {
    kind: 'dark_knight',
    name: '어둠의 기사',
    lv: 13,
    maxHp: 195,
    atk: 24,
    hit: 26,
    evade: 21,
    exp: 135,
    gold: [44, 68],
    speed: 1.45,
  },
  imp: {
    kind: 'imp',
    name: '화염 임프',
    lv: 16,
    maxHp: 230,
    atk: 30,
    hit: 30,
    evade: 25,
    exp: 175,
    gold: [56, 86],
    speed: 1.85,
  },
};

const RD_CLASS_PALETTE = {
  crimson: { hair: '#b91c1c', cape: '#dc2626', armor: '#e5e7eb', trim: '#f59e0b', blade: '#93c5fd' },
  azure:   { hair: '#1d4ed8', cape: '#2563eb', armor: '#e2e8f0', trim: '#38bdf8', blade: '#bae6fd' },
  golden:  { hair: '#d97706', cape: '#eab308', armor: '#fef3c7', trim: '#f59e0b', blade: '#fde68a' },
  shadow:  { hair: '#312e81', cape: '#4c1d95', armor: '#cbd5e1', trim: '#a78bfa', blade: '#c4b5fd' },
};

const RD_TILE = {
  VOID: 0,
  FLOOR: 1,
  CORRIDOR: 2,
  WALL: 3,
  DOOR: 4,
  STAIRS: 5,
};

const RD_MAP_W = 40;
const RD_MAP_H = 26;
const RD_TILE_PX = 40;
const RD_VIEW_W = 600;
const RD_VIEW_H = 360;

// ==================== 나노바나나 도트 스프라이트 캐시 & 프리로더 ====================
const RD_SPRITE_CACHE = {};
const RD_MONSTER_SPRITE_PATH = {
  slime: './assets/rd_slime.png',
  skeleton: './assets/rd_skeleton.png',
  goblin: './assets/rd_goblin.png',
  dark_knight: './assets/rd_dark_knight.png',
  imp: './assets/rd_imp.png',
  boss_skeleton: './assets/rd_boss_skeleton.png',
  boss_minotaur: './assets/rd_boss_minotaur.png',
  boss_abyss: './assets/rd_boss_abyss.png',
};

function getRdSprite(src) {
  if (!src) return null;
  let entry = RD_SPRITE_CACHE[src];
  if (!entry) {
    const img = new Image();
    entry = { img, loaded: false };
    img.onload = () => { entry.loaded = true; };
    img.src = src;
    RD_SPRITE_CACHE[src] = entry;
  }
  return entry.loaded ? entry.img : null;
}

const RD_HERO_8DIR_SRC = './assets/hero_crimson_8dir.png';
const RD_HERO_8DIR_CELL_W = 128;
const RD_HERO_8DIR_CELL_H = 144;
const RD_DIR8_ROW = {
  down: 0,      // 1열: 정면(남)
  downLeft: 1,  // 2열: 좌하단(남서)
  left: 2,      // 3열: 왼쪽(서) - 2번 시트 적용
  upLeft: 3,    // 4열: 좌상단(북서)
  up: 4,        // 5열: 뒷모습(북)
  upRight: 5,   // 6열: 우상단(북동)
  right: 6,     // 7열: 오른쪽(동) - 2번 시트 적용
  downRight: 7, // 8열: 우하단(남동)
};

(function preloadRealDungeonSprites() {
  [
    ...Object.values(RD_MONSTER_SPRITE_PATH),
    RD_HERO_8DIR_SRC,
    './assets/rd_merchant.png',
    './assets/sword_crimson.png',
    './assets/sword_crimson_w1.png',
    './assets/sword_crimson_w2.png',
    './assets/sword_crimson_w3.png',
    './assets/sword_crimson_w4.png',
    './assets/sword_crimson_attack.png',
    './assets/sword_crimson_hit.png',
    './assets/sword_azure.png',
    './assets/sword_golden.png',
    './assets/sword_shadow.png',
  ].forEach(getRdSprite);
})();

const realDungeon = {
  active: false,
  floor: 1,
  floorCfg: null,
  grid: [],
  explored: [],
  rooms: [],
  torches: [],
  chests: [],
  fountains: [],
  shrines: [],
  traps: [],
  merchants: [],
  monoliths: [],
  monsters: [],
  floats: [],
  slashes: [],
  stairsPos: null,
  stairsUnlocked: false,
  bossDefeated: false,
  buffs: { atkBonusPct: 0, critBonus: 0, defBonus: 0 },
  player: {
    x: 0,
    y: 0,
    dir: 'down',
    dir8: 'down',
    facingX: -1,
    walkPhase: 0,
    moving: false,
    attackTimer: 0,
    attackCooldown: 0,
    skillCooldown: 0,
    invulnTimer: 0,
    hitFlash: 0,
  },
  input: { up: false, down: false, left: false, right: false },
  loot: { kills: 0, exp: 0, gold: 0, potions: 0 },
  rafId: null,
  lastTs: 0,
  animTime: 0,
  bindingsReady: false,
  floorClearPromptOpen: false,
  merchantOpen: false,
  merchantCooldown: 0,
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== D&D 4각형 룸 + 기능별 방 프리셋 절차적 생성기 ====================
function generateDnDDungeon(floorNum) {
  const grid = Array.from({ length: RD_MAP_H }, () => Array(RD_MAP_W).fill(RD_TILE.VOID));
  const explored = Array.from({ length: RD_MAP_H }, () => Array(RD_MAP_W).fill(false));
  const rooms = [];

  const targetRooms = 8 + Math.min(2, Math.floor(floorNum / 2));
  let attempts = 0;

  while (rooms.length < targetRooms && attempts < 220) {
    attempts++;
    const w = randInt(5, 8);
    const h = randInt(4, 6);
    const x = randInt(2, RD_MAP_W - w - 3);
    const y = randInt(2, RD_MAP_H - h - 3);

    // 2타일 여백을 두어 D&D 미니맵에서 사각형 룸과 통로가 명확히 구분되도록 함
    const overlaps = rooms.some(r =>
      x < r.x + r.w + 2 &&
      x + w + 2 > r.x &&
      y < r.y + r.h + 2 &&
      y + h + 2 > r.y
    );
    if (overlaps) continue;

    const room = {
      id: rooms.length,
      x, y, w, h,
      cx: Math.floor(x + w / 2),
      cy: Math.floor(y + h / 2),
      type: 'normal',
      visited: false,
      ambushCleared: false,
    };
    rooms.push(room);

    for (let ry = y; ry < y + h; ry++) {
      for (let rx = x; rx < x + w; rx++) {
        grid[ry][rx] = RD_TILE.FLOOR;
      }
    }
  }

  if (rooms.length < 4) {
    return generateDnDDungeon(floorNum);
  }

  // 0번 방 = 입구 방, 가장 먼 방 = 보스 방
  rooms[0].type = 'start';
  let farthestIdx = 1;
  let maxDist = -1;
  for (let i = 1; i < rooms.length; i++) {
    const d = Math.hypot(rooms[i].cx - rooms[0].cx, rooms[i].cy - rooms[0].cy);
    if (d > maxDist) {
      maxDist = d;
      farthestIdx = i;
    }
  }
  rooms[farthestIdx].type = 'boss';

  // 나머지 방들에 기능별 특수 방 프리셋을 절차적으로 배치 (중복 없이 4~5종)
  const middleIndices = shuffleArray(
    rooms.map((_, idx) => idx).filter(idx => idx !== 0 && idx !== farthestIdx)
  );
  const pickedSpecials = shuffleArray(RD_SPECIAL_ROOM_POOL);
  const specialCount = Math.min(middleIndices.length - 1, Math.min(5, Math.max(4, Math.floor(rooms.length * 0.6))));

  for (let i = 0; i < specialCount && i < pickedSpecials.length; i++) {
    rooms[middleIndices[i]].type = pickedSpecials[i];
  }

  // Prim's MST로 모든 4각형 방을 통로로 연결
  const connected = [0];
  const remaining = new Set(rooms.map((_, i) => i).filter(i => i !== 0));
  const edges = [];

  while (remaining.size > 0) {
    let bestA = -1;
    let bestB = -1;
    let bestD = Infinity;
    for (const a of connected) {
      for (const b of remaining) {
        const d = Math.hypot(rooms[a].cx - rooms[b].cx, rooms[a].cy - rooms[b].cy);
        if (d < bestD) {
          bestD = d;
          bestA = a;
          bestB = b;
        }
      }
    }
    edges.push([bestA, bestB]);
    connected.push(bestB);
    remaining.delete(bestB);
  }

  // 순환 통로(루프) 1~2개 추가로 D&D 탐험 동선 풍부화
  const extraLoops = rooms.length >= 7 ? 2 : 1;
  for (let k = 0; k < extraLoops; k++) {
    const a = randInt(0, rooms.length - 1);
    let closest = -1;
    let cDist = Infinity;
    for (let b = 0; b < rooms.length; b++) {
      if (a === b) continue;
      const already = edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
      if (already) continue;
      const d = Math.hypot(rooms[a].cx - rooms[b].cx, rooms[a].cy - rooms[b].cy);
      if (d < cDist) { cDist = d; closest = b; }
    }
    if (closest >= 0) edges.push([a, closest]);
  }

  function carveCorridor(rA, rB) {
    let x = rA.cx;
    let y = rA.cy;
    const horizFirst = Math.random() < 0.5;
    const stepTile = (nx, ny) => {
      if (grid[ny][nx] === RD_TILE.VOID) grid[ny][nx] = RD_TILE.CORRIDOR;
    };
    if (horizFirst) {
      while (x !== rB.cx) { x += Math.sign(rB.cx - x); stepTile(x, y); }
      while (y !== rB.cy) { y += Math.sign(rB.cy - y); stepTile(x, y); }
    } else {
      while (y !== rB.cy) { y += Math.sign(rB.cy - y); stepTile(x, y); }
      while (x !== rB.cx) { x += Math.sign(rB.cx - x); stepTile(x, y); }
    }
  }

  edges.forEach(([a, b]) => carveCorridor(rooms[a], rooms[b]));

  // 문(DOOR) 표시
  for (let y = 1; y < RD_MAP_H - 1; y++) {
    for (let x = 1; x < RD_MAP_W - 1; x++) {
      if (grid[y][x] !== RD_TILE.CORRIDOR) continue;
      const adjFloor =
        grid[y - 1][x] === RD_TILE.FLOOR ||
        grid[y + 1][x] === RD_TILE.FLOOR ||
        grid[y][x - 1] === RD_TILE.FLOOR ||
        grid[y][x + 1] === RD_TILE.FLOOR;
      const adjCorridor =
        grid[y - 1][x] === RD_TILE.CORRIDOR ||
        grid[y + 1][x] === RD_TILE.CORRIDOR ||
        grid[y][x - 1] === RD_TILE.CORRIDOR ||
        grid[y][x + 1] === RD_TILE.CORRIDOR;
      if (adjFloor && adjCorridor) grid[y][x] = RD_TILE.DOOR;
    }
  }

  // 벽(WALL) 둘러싸기
  for (let y = 1; y < RD_MAP_H - 1; y++) {
    for (let x = 1; x < RD_MAP_W - 1; x++) {
      if (grid[y][x] !== RD_TILE.VOID) continue;
      let touch = false;
      for (let dy = -1; dy <= 1 && !touch; dy++) {
        for (let dx = -1; dx <= 1 && !touch; dx++) {
          const t = grid[y + dy][x + dx];
          if (t === RD_TILE.FLOOR || t === RD_TILE.CORRIDOR || t === RD_TILE.DOOR) touch = true;
        }
      }
      if (touch) grid[y][x] = RD_TILE.WALL;
    }
  }

  // 각 방 북쪽 벽 횃불
  const torches = [];
  rooms.forEach(r => {
    const wallY = r.y - 1;
    if (wallY >= 0) {
      [r.x + 1, r.x + r.w - 2].forEach(tx => {
        if (grid[wallY][tx] === RD_TILE.WALL) torches.push({ x: tx, y: wallY });
      });
    }
  });

  // 보스 방 계단 배치
  const bossRoom = rooms[farthestIdx];
  const stairsPos = { x: bossRoom.cx, y: bossRoom.y + 1 };
  grid[stairsPos.y][stairsPos.x] = RD_TILE.STAIRS;

  return { grid, explored, rooms, torches, stairsPos };
}

function getFloorConfig(floorNum) {
  const base = REAL_DUNGEON_FLOORS[Math.min(floorNum - 1, REAL_DUNGEON_FLOORS.length - 1)];
  if (floorNum <= REAL_DUNGEON_FLOORS.length) return base;
  const extra = floorNum - REAL_DUNGEON_FLOORS.length;
  const scale = 1 + extra * 0.35;
  return {
    ...base,
    floor: floorNum,
    name: `심연의 회랑 B${floorNum}F`,
    boss: {
      ...base.boss,
      name: `심연의 군주 (${floorNum}층)`,
      lv: base.boss.lv + extra * 4,
      maxHp: Math.round(base.boss.maxHp * scale),
      atk: Math.round(base.boss.atk * scale),
      exp: Math.round(base.boss.exp * scale),
      gold: [Math.round(base.boss.gold[0] * scale), Math.round(base.boss.gold[1] * scale)],
    },
  };
}

// ==================== 실전 던전 입장 / 층 이동 / 귀환 ====================
function startRealDungeon(floorNum = 1, keepRunState = false) {
  if (!currentPet) return;
  if (dungeon.active) exitDungeonToCamp();
  if (rpg.hp <= 1) {
    showToast('체력이 부족해요! 고기나 휴식으로 회복 후 입장하세요 🍖');
    return;
  }

  bindRealDungeonControlsOnce();

  const cfg = getFloorConfig(floorNum);
  const gen = generateDnDDungeon(floorNum);

  realDungeon.active = true;
  realDungeon.floor = floorNum;
  realDungeon.floorCfg = cfg;
  realDungeon.grid = gen.grid;
  realDungeon.explored = gen.explored;
  realDungeon.rooms = gen.rooms;
  realDungeon.torches = gen.torches;
  realDungeon.stairsPos = gen.stairsPos;
  realDungeon.stairsUnlocked = false;
  realDungeon.bossDefeated = false;
  realDungeon.floats = [];
  realDungeon.slashes = [];
  realDungeon.chests = [];
  realDungeon.fountains = [];
  realDungeon.shrines = [];
  realDungeon.traps = [];
  realDungeon.merchants = [];
  realDungeon.monoliths = [];
  realDungeon.monsters = [];
  realDungeon.floorClearPromptOpen = false;
  realDungeon.merchantOpen = false;
  realDungeon.merchantCooldown = 0;
  realDungeon.input = { up: false, down: false, left: false, right: false };

  if (!keepRunState) {
    realDungeon.loot = { kills: 0, exp: 0, gold: 0, potions: 0 };
    realDungeon.buffs = { atkBonusPct: 0, critBonus: 0, defBonus: 0 };
  }

  const startRoom = gen.rooms[0];
  realDungeon.player = {
    x: startRoom.cx + 0.5,
    y: startRoom.cy + 0.5,
    dir: 'down',
    dir8: 'down',
    facingX: -1,
    walkPhase: 0,
    moving: false,
    attackTimer: 0,
    attackCooldown: 0,
    skillCooldown: 0,
    invulnTimer: 0,
    hitFlash: 0,
  };

  // 기능별 방 프리셋에 따라 오브젝트 & 몬스터 스폰
  const extraScale = floorNum > 3 ? 1 + (floorNum - 3) * 0.3 : 1;
  gen.rooms.forEach(room => {
    switch (room.type) {
      case 'start':
        break;

      case 'treasure':
        realDungeon.chests.push({
          x: room.cx + 0.5,
          y: room.cy + 0.5,
          opened: false,
          gold: randInt(55, 95) * floorNum,
          potion: 1,
          bonusExp: 0,
        });
        spawnRoomMonsters(room, cfg.pool, 1, extraScale);
        break;

      case 'fountain':
        realDungeon.fountains.push({ x: room.cx + 0.5, y: room.cy + 0.5, used: false });
        spawnRoomMonsters(room, cfg.pool, 1, extraScale);
        break;

      case 'shrine':
        realDungeon.shrines.push({ x: room.cx + 0.5, y: room.cy + 0.5, used: false });
        spawnRoomMonsters(room, cfg.pool, 1, extraScale);
        break;

      case 'trap': {
        // 중앙에 보물 상자 + 주변에 주기적 가시 함정 타일 배치
        realDungeon.chests.push({
          x: room.cx + 0.5,
          y: room.cy + 0.5,
          opened: false,
          gold: randInt(75, 130) * floorNum,
          potion: 1,
          bonusExp: 35 * floorNum,
        });
        const offsets = [
          [-1, -1], [0, -1], [1, -1],
          [-1, 0],           [1, 0],
          [-1, 1],  [0, 1],  [1, 1],
        ];
        offsets.forEach(([ox, oy], i) => {
          const tx = room.cx + ox;
          const ty = room.cy + oy;
          if (tx > room.x && tx < room.x + room.w - 1 && ty > room.y && ty < room.y + room.h - 1) {
            realDungeon.traps.push({ x: tx, y: ty, phaseOffset: (i % 2) * 1.4 });
          }
        });
        break;
      }

      case 'merchant':
        // 안전한 중립 상인 방 (몬스터 없음)
        realDungeon.merchants.push({ x: room.cx + 0.5, y: room.cy + 0.5 });
        break;

      case 'ambush':
        // 투기장 방: 3~4마리 집중 배치, 전멸 시 보너스 황금 상자 드랍
        spawnRoomMonsters(room, cfg.pool, randInt(3, 4), extraScale);
        break;

      case 'training':
        realDungeon.monoliths.push({
          x: room.cx + 0.5,
          y: room.cy + 0.5,
          used: false,
          expGain: 80 * floorNum,
        });
        spawnRoomMonsters(room, cfg.pool, 1, extraScale);
        break;

      case 'boss': {
        const b = cfg.boss;
        realDungeon.monsters.push({
          ...b,
          hp: b.maxHp,
          x: room.cx + 0.5,
          y: room.cy + 0.7,
          roomId: room.id,
          dir: 'down',
          attackCd: 0.6,
          hitFlash: 0,
          kbX: 0,
          kbY: 0,
          aggro: false,
        });
        break;
      }

      default:
        spawnRoomMonsters(room, cfg.pool, randInt(2, 3), extraScale);
        break;
    }
  });

  revealAroundPlayer();

  // UI 전환
  document.getElementById('game-view').classList.add('hidden');
  document.getElementById('real-dungeon-view').classList.remove('hidden');
  document.getElementById('rd-clear-overlay').classList.add('hidden');
  document.getElementById('rd-merchant-overlay')?.classList.add('hidden');
  updateRealDungeonHud();

  clearInterval(roamInterval);
  realDungeon.lastTs = performance.now();
  if (realDungeon.rafId) cancelAnimationFrame(realDungeon.rafId);
  realDungeon.rafId = requestAnimationFrame(realDungeonLoop);

  showToast(`🏰 ${cfg.name} 생성 완료! 특수 방들을 탐험해 보세요!`);
}

function spawnRoomMonsters(room, pool, count, scale = 1) {
  for (let i = 0; i < count; i++) {
    const key = pool[randInt(0, pool.length - 1)];
    const tpl = RD_MONSTERS[key] || RD_MONSTERS.slime;
    const mx = room.x + 1 + Math.random() * Math.max(1, room.w - 2);
    const my = room.y + 1 + Math.random() * Math.max(1, room.h - 2);
    const maxHp = Math.round(tpl.maxHp * scale);
    realDungeon.monsters.push({
      ...tpl,
      maxHp,
      hp: maxHp,
      atk: Math.round(tpl.atk * scale),
      exp: Math.round(tpl.exp * scale),
      gold: [Math.round(tpl.gold[0] * scale), Math.round(tpl.gold[1] * scale)],
      x: mx,
      y: my,
      roomId: room.id,
      dir: 'down',
      attackCd: 0.4 + Math.random() * 0.5,
      hitFlash: 0,
      kbX: 0,
      kbY: 0,
      aggro: false,
    });
  }
}

function exitRealDungeon(reasonMsg = '') {
  if (!realDungeon.active) return;
  realDungeon.active = false;
  realDungeon.merchantOpen = false;
  realDungeon.input = { up: false, down: false, left: false, right: false };
  if (realDungeon.rafId) {
    cancelAnimationFrame(realDungeon.rafId);
    realDungeon.rafId = null;
  }

  document.getElementById('real-dungeon-view').classList.add('hidden');
  document.getElementById('rd-clear-overlay').classList.add('hidden');
  document.getElementById('rd-merchant-overlay')?.classList.add('hidden');
  document.getElementById('game-view').classList.remove('hidden');

  updateStatsUI();
  syncStatsPatch();
  startPlaygroundRoaming();

  const l = realDungeon.loot;
  if (l.kills > 0 || l.gold > 0 || l.exp > 0) {
    const summary = `🏰 실전 던전(${realDungeon.floorCfg?.name || '지하 미궁'}) 탐험 결과: 처치 ${l.kills}마리 · EXP +${l.exp} · 💰 ${l.gold}G` +
      (l.potions > 0 ? ` · 🧪 포션 +${l.potions}` : '');
    appendAndSyncMessage('system', summary);
  }
  if (reasonMsg) setSpeechBubble(reasonMsg);
}

// ==================== 탐험(안개 해제) & 충돌 ====================
function isWalkableTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= RD_MAP_W || ty >= RD_MAP_H) return false;
  const t = realDungeon.grid[ty][tx];
  return t === RD_TILE.FLOOR || t === RD_TILE.CORRIDOR || t === RD_TILE.DOOR || t === RD_TILE.STAIRS;
}

function canMoveTo(nx, ny, radius = 0.28) {
  const pts = [
    [nx - radius, ny - radius],
    [nx + radius, ny - radius],
    [nx - radius, ny + radius],
    [nx + radius, ny + radius],
  ];
  return pts.every(([px, py]) => isWalkableTile(Math.floor(px), Math.floor(py)));
}

function getRoomAt(tx, ty) {
  return realDungeon.rooms.find(r => tx >= r.x && tx < r.x + r.w && ty >= r.y && ty < r.y + r.h) || null;
}

function revealAroundPlayer() {
  const ptx = Math.floor(realDungeon.player.x);
  const pty = Math.floor(realDungeon.player.y);

  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy > 13) continue;
      const nx = ptx + dx;
      const ny = pty + dy;
      if (nx >= 0 && ny >= 0 && nx < RD_MAP_W && ny < RD_MAP_H) {
        realDungeon.explored[ny][nx] = true;
      }
    }
  }

  const room = getRoomAt(ptx, pty);
  if (room && !room.visited) {
    room.visited = true;
    for (let ry = room.y - 1; ry <= room.y + room.h; ry++) {
      for (let rx = room.x - 1; rx <= room.x + room.w; rx++) {
        if (rx >= 0 && ry >= 0 && rx < RD_MAP_W && ry < RD_MAP_H) {
          realDungeon.explored[ry][rx] = true;
        }
      }
    }
    const preset = RD_ROOM_PRESETS[room.type];
    if (preset && preset.discoverMsg) {
      addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.65, `${preset.icon} ${preset.label}!`, preset.borderColor);
      showToast(preset.discoverMsg);
    }
  }
}

function addRdFloat(x, y, text, color = '#ffffff') {
  realDungeon.floats.push({ x, y, text, color, life: 1.05, maxLife: 1.05 });
}

// ==================== 전투 (기본 공격 / 검기 스킬 / 포션) ====================
function triggerRealDungeonAttack(isSkill = false) {
  if (!realDungeon.active || realDungeon.floorClearPromptOpen || realDungeon.merchantOpen) return;
  const p = realDungeon.player;

  if (isSkill) {
    if (p.skillCooldown > 0) return;
    if (rpg.mp < 12) {
      addRdFloat(p.x, p.y - 0.5, 'MP 부족!', '#74c0fc');
      return;
    }
    rpg.mp = Math.max(0, rpg.mp - 12);
    p.skillCooldown = 1.6;
    p.attackTimer = 0.28;
  } else {
    if (p.attackCooldown > 0) return;
    p.attackCooldown = 0.34;
    p.attackTimer = 0.2;
  }

  const invSqrt2 = 0.7071;
  const dirVec = {
    up:        { dx: 0,         dy: -1,        angle: -Math.PI / 2 },
    down:      { dx: 0,         dy: 1,         angle: Math.PI / 2 },
    left:      { dx: -1,        dy: 0,         angle: Math.PI },
    right:     { dx: 1,         dy: 0,         angle: 0 },
    upLeft:    { dx: -invSqrt2, dy: -invSqrt2, angle: -3 * Math.PI / 4 },
    upRight:   { dx: invSqrt2,  dy: -invSqrt2, angle: -Math.PI / 4 },
    downLeft:  { dx: -invSqrt2, dy: invSqrt2,  angle: 3 * Math.PI / 4 },
    downRight: { dx: invSqrt2,  dy: invSqrt2,  angle: Math.PI / 4 },
  }[p.dir8 || p.dir] || { dx: 0, dy: 1, angle: Math.PI / 2 };

  realDungeon.slashes.push({
    x: p.x + (isSkill ? 0 : dirVec.dx * 0.65),
    y: p.y + (isSkill ? 0 : dirVec.dy * 0.65),
    angle: dirVec.angle,
    isSkill,
    life: isSkill ? 0.28 : 0.18,
    maxLife: isSkill ? 0.28 : 0.18,
  });

  const derived = computeDerivedStats(rpg);
  const atkMult = 1 + (realDungeon.buffs.atkBonusPct || 0) / 100;
  const critRate = derived.critRate + (realDungeon.buffs.critBonus || 0);
  const reach = isSkill ? 2.15 : 1.55;
  let hitAny = false;

  for (let i = realDungeon.monsters.length - 1; i >= 0; i--) {
    const m = realDungeon.monsters[i];
    const vx = m.x - p.x;
    const vy = m.y - p.y;
    const dist = Math.hypot(vx, vy);
    if (dist > reach) continue;

    if (!isSkill && dist > 0.35) {
      const dot = (vx * dirVec.dx + vy * dirVec.dy) / dist;
      if (dot < 0.15) continue;
    }

    hitAny = true;
    const hitChance = calcHitChance(derived.hit + (isSkill ? 10 : 0), m.evade);
    if (Math.random() * 100 > hitChance) {
      addRdFloat(m.x, m.y - 0.5, 'MISS', '#ced4da');
      continue;
    }

    let dmg = Math.round(randInt(derived.atkMin, derived.atkMax) * atkMult);
    if (isSkill) dmg = Math.round(dmg * 1.65);
    const isCrit = Math.random() * 100 < critRate + (isSkill ? 12 : 0);
    if (isCrit) dmg = Math.round(dmg * 1.5);

    m.hp -= dmg;
    m.hitFlash = 0.16;
    m.aggro = true;
    const len = dist || 1;
    m.kbX = (vx / len) * (m.isBoss ? 1.8 : 3.6);
    m.kbY = (vy / len) * (m.isBoss ? 1.8 : 3.6);

    addRdFloat(
      m.x,
      m.y - 0.55,
      isCrit ? `CRIT -${dmg}!` : `-${dmg}`,
      isCrit ? '#ffd43b' : '#ffffff'
    );

    if (m.hp <= 0) {
      handleRealDungeonMonsterKill(m, i);
    }
  }

  if (isSkill) updateRealDungeonHud();
  if (!hitAny && isSkill) {
    addRdFloat(p.x, p.y - 0.5, '⚡ 회전 검기!', '#74c0fc');
  }
}

function handleRealDungeonMonsterKill(m, idx) {
  realDungeon.monsters.splice(idx, 1);

  const goldGain = randInt(m.gold[0], m.gold[1]);
  rpg.gold += goldGain;
  grantExp(m.exp);

  realDungeon.loot.kills += 1;
  realDungeon.loot.exp += m.exp;
  realDungeon.loot.gold += goldGain;

  addRdFloat(m.x, m.y - 0.9, `+${m.exp}EXP +${goldGain}G`, '#69db7c');

  // 투기장 방 전멸 보상 체크
  const room = realDungeon.rooms[m.roomId];
  if (room && room.type === 'ambush' && !room.ambushCleared) {
    const aliveInRoom = realDungeon.monsters.some(other => other.roomId === room.id);
    if (!aliveInRoom) {
      room.ambushCleared = true;
      realDungeon.chests.push({
        x: room.cx + 0.5,
        y: room.cy + 0.5,
        opened: false,
        gold: 90 * realDungeon.floor,
        potion: 1,
        bonusExp: 90 * realDungeon.floor,
      });
      addRdFloat(room.cx + 0.5, room.cy, '🏟️ 투기장 클리어! 보물 등장!', '#ffd43b');
      showToast('🏟️ 투기장 방 전멸 보상 상자가 중앙에 나타났어요!');
    }
  }

  if (m.isBoss) {
    realDungeon.bossDefeated = true;
    realDungeon.stairsUnlocked = true;
    addRdFloat(m.x, m.y - 1.3, '🏆 보스 격파! 계단 개방!', '#ffd43b');
    showToast(`🏆 ${m.name} 격파! 보스방의 황금 계단으로 다음 층에 내려갈 수 있어요!`);
  }

  updateRealDungeonHud();
  syncStatsPatch();
}

function useRealDungeonPotion() {
  if (!realDungeon.active) return;
  if (rpg.inventory.potion <= 0) {
    addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.5, '포션 없음!', '#ff8787');
    return;
  }
  const d = computeDerivedStats(rpg);
  rpg.inventory.potion -= 1;
  rpg.hp = Math.min(d.maxHp, rpg.hp + 65);
  rpg.mp = Math.min(d.maxMp, rpg.mp + 30);
  addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.5, '🧪 HP+65 MP+30', '#69db7c');
  updateRealDungeonHud();
  syncStatsPatch();
}

// ==================== 지하 상인 오버레이 ====================
function openMerchantOverlay() {
  realDungeon.merchantOpen = true;
  realDungeon.input = { up: false, down: false, left: false, right: false };
  const goldSpan = document.getElementById('rd-merchant-gold');
  if (goldSpan) goldSpan.textContent = String(rpg.gold);
  document.getElementById('rd-merchant-overlay')?.classList.remove('hidden');
}

function closeMerchantOverlay() {
  realDungeon.merchantOpen = false;
  realDungeon.merchantCooldown = 2.0;
  document.getElementById('rd-merchant-overlay')?.classList.add('hidden');
}

function handleMerchantBuy(type) {
  if (!realDungeon.active) return;
  const d = computeDerivedStats(rpg);
  if (type === 'potion') {
    if (rpg.gold < 30) { showToast('골드가 부족해요! (30G 필요)'); return; }
    rpg.gold -= 30;
    rpg.inventory.potion += 1;
    showToast('🧪 회복 포션 +1 구매 완료!');
  } else if (type === 'sharpen') {
    if (rpg.gold < 40) { showToast('골드가 부족해요! (40G 필요)'); return; }
    rpg.gold -= 40;
    realDungeon.buffs.atkBonusPct += 20;
    showToast('🔥 검날 연마 완료! 던전 공격력 +20%!');
  } else if (type === 'heal') {
    if (rpg.gold < 50) { showToast('골드가 부족해요! (50G 필요)'); return; }
    rpg.gold -= 50;
    rpg.hp = d.maxHp;
    rpg.mp = d.maxMp;
    showToast('💖 HP/MP 100% 완전 회복!');
  }
  const goldSpan = document.getElementById('rd-merchant-gold');
  if (goldSpan) goldSpan.textContent = String(rpg.gold);
  updateRealDungeonHud();
  syncStatsPatch();
}

// ==================== 가시 함정 주기 계산 ====================
function getTrapState(trap) {
  // 4.2초 주기: 0~2.3 안전(0), 2.3~3.0 경고(1), 3.0~4.2 가시 돌출(2)
  const t = (realDungeon.animTime + trap.phaseOffset) % 4.2;
  if (t < 2.3) return 0;
  if (t < 3.0) return 1;
  return 2;
}

// ==================== 메인 업데이트 루프 ====================
function realDungeonLoop(ts) {
  if (!realDungeon.active) return;
  const dt = Math.min(0.05, Math.max(0.001, (ts - realDungeon.lastTs) / 1000));
  realDungeon.lastTs = ts;
  realDungeon.animTime += dt;

  updateRealDungeon(dt);
  renderTopDownViewport();
  renderDnDMinimap();

  realDungeon.rafId = requestAnimationFrame(realDungeonLoop);
}

function updateRealDungeon(dt) {
  const p = realDungeon.player;
  p.attackTimer = Math.max(0, p.attackTimer - dt);
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.skillCooldown = Math.max(0, p.skillCooldown - dt);
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.hitFlash = Math.max(0, p.hitFlash - dt);
  realDungeon.merchantCooldown = Math.max(0, realDungeon.merchantCooldown - dt);

  const paused = realDungeon.floorClearPromptOpen || realDungeon.merchantOpen;

  // 플레이어 이동
  if (!paused) {
    let mx = 0;
    let my = 0;
    if (realDungeon.input.up) my -= 1;
    if (realDungeon.input.down) my += 1;
    if (realDungeon.input.left) mx -= 1;
    if (realDungeon.input.right) mx += 1;

    if (mx !== 0 || my !== 0) {
      if (mx < 0) p.facingX = -1;
      else if (mx > 0) p.facingX = 1;
      if (Math.abs(mx) >= Math.abs(my)) p.dir = mx < 0 ? 'left' : 'right';
      else p.dir = my < 0 ? 'up' : 'down';

      if (mx < 0 && my > 0) p.dir8 = 'downLeft';
      else if (mx < 0 && my < 0) p.dir8 = 'upLeft';
      else if (mx > 0 && my < 0) p.dir8 = 'upRight';
      else if (mx > 0 && my > 0) p.dir8 = 'downRight';
      else if (mx < 0) p.dir8 = 'left';
      else if (mx > 0) p.dir8 = 'right';
      else if (my < 0) p.dir8 = 'up';
      else p.dir8 = 'down';

      const len = Math.hypot(mx, my);
      const speed = 4.35;
      const stepX = (mx / len) * speed * dt;
      const stepY = (my / len) * speed * dt;

      if (canMoveTo(p.x + stepX, p.y)) p.x += stepX;
      if (canMoveTo(p.x, p.y + stepY)) p.y += stepY;

      p.moving = true;
      p.walkPhase += dt * 11;
      revealAroundPlayer();
    } else {
      p.moving = false;
    }

    checkFloorInteractions();
  }

  // 몬스터 AI & 충돌 데미지
  const playerRoom = getRoomAt(Math.floor(p.x), Math.floor(p.y));
  const derived = computeDerivedStats(rpg);
  const totalDef = derived.def + (realDungeon.buffs.defBonus || 0);

  for (const m of realDungeon.monsters) {
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.attackCd = Math.max(0, m.attackCd - dt);

    if (Math.abs(m.kbX) > 0.05 || Math.abs(m.kbY) > 0.05) {
      const kx = m.kbX * dt;
      const ky = m.kbY * dt;
      if (canMoveTo(m.x + kx, m.y, 0.25)) m.x += kx;
      if (canMoveTo(m.x, m.y + ky, 0.25)) m.y += ky;
      m.kbX *= 0.82;
      m.kbY *= 0.82;
    }

    const dx = p.x - m.x;
    const dy = p.y - m.y;
    const dist = Math.hypot(dx, dy);

    if (!m.aggro && ((playerRoom && playerRoom.id === m.roomId) || dist < 4.4)) {
      m.aggro = true;
    }

    if (m.aggro && !paused) {
      if (dist > 0.72) {
        const vx = (dx / dist) * m.speed * dt;
        const vy = (dy / dist) * m.speed * dt;
        if (canMoveTo(m.x + vx, m.y, 0.24)) m.x += vx;
        if (canMoveTo(m.x, m.y + vy, 0.24)) m.y += vy;
        m.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      } else if (m.attackCd <= 0 && p.invulnTimer <= 0) {
        m.attackCd = m.isBoss ? 1.15 : 1.3;
        p.invulnTimer = 0.55;
        p.hitFlash = 0.22;

        const mHit = calcHitChance(m.hit, derived.evade);
        if (Math.random() * 100 <= mHit) {
          const dmg = Math.max(1, m.atk - totalDef + randInt(-2, 2));
          rpg.hp = Math.max(0, rpg.hp - dmg);
          addRdFloat(p.x, p.y - 0.6, `-${dmg}`, '#ff6b6b');
          updateRealDungeonHud();
          if (rpg.hp <= 0) {
            rpg.hp = Math.max(1, Math.round(derived.maxHp * 0.2));
            exitRealDungeon('으앙... 실전 던전에서 쓰러져 수련장으로 긴급 귀환했어요! 💧');
            return;
          }
        } else {
          addRdFloat(p.x, p.y - 0.6, '회피!', '#74c0fc');
        }
      }
    }
  }

  for (let i = realDungeon.floats.length - 1; i >= 0; i--) {
    const f = realDungeon.floats[i];
    f.life -= dt;
    f.y -= dt * 0.75;
    if (f.life <= 0) realDungeon.floats.splice(i, 1);
  }
  for (let i = realDungeon.slashes.length - 1; i >= 0; i--) {
    realDungeon.slashes[i].life -= dt;
    if (realDungeon.slashes[i].life <= 0) realDungeon.slashes.splice(i, 1);
  }
}

function checkFloorInteractions() {
  const p = realDungeon.player;
  const d = computeDerivedStats(rpg);

  // 1. 보물 상자
  for (const c of realDungeon.chests) {
    if (c.opened) continue;
    if (Math.hypot(p.x - c.x, p.y - c.y) < 0.8) {
      c.opened = true;
      rpg.gold += c.gold;
      rpg.inventory.potion += c.potion;
      realDungeon.loot.gold += c.gold;
      realDungeon.loot.potions += c.potion;
      if (c.bonusExp > 0) {
        grantExp(c.bonusExp);
        realDungeon.loot.exp += c.bonusExp;
      }
      const msg = `💰+${c.gold}G 🧪+${c.potion}` + (c.bonusExp > 0 ? ` +${c.bonusExp}EXP` : '');
      addRdFloat(c.x, c.y - 0.6, msg, '#ffd43b');
      updateRealDungeonHud();
      syncStatsPatch();
    }
  }

  // 2. 치유의 샘
  for (const f of realDungeon.fountains) {
    if (f.used) continue;
    if (Math.hypot(p.x - f.x, p.y - f.y) < 0.85) {
      f.used = true;
      const hpAdd = Math.round(d.maxHp * 0.45);
      const mpAdd = Math.round(d.maxMp * 0.5);
      rpg.hp = Math.min(d.maxHp, rpg.hp + hpAdd);
      rpg.mp = Math.min(d.maxMp, rpg.mp + mpAdd);
      addRdFloat(f.x, f.y - 0.6, `💧 HP+${hpAdd} MP+${mpAdd}`, '#74c0fc');
      updateRealDungeonHud();
    }
  }

  // 3. 축복의 제단
  for (const s of realDungeon.shrines) {
    if (s.used) continue;
    if (Math.hypot(p.x - s.x, p.y - s.y) < 0.85) {
      s.used = true;
      const roll = randInt(0, 2);
      if (roll === 0) {
        realDungeon.buffs.atkBonusPct += 25;
        addRdFloat(s.x, s.y - 0.6, '🔥 축복: 공격력 +25%!', '#e879f9');
        showToast('🔥 축복의 제단: 이 탐험 동안 공격력 +25%!');
      } else if (roll === 1) {
        realDungeon.buffs.critBonus += 15;
        addRdFloat(s.x, s.y - 0.6, '💥 축복: 치명타 +15%!', '#fbbf24');
        showToast('💥 축복의 제단: 이 탐험 동안 치명타율 +15%!');
      } else {
        realDungeon.buffs.defBonus += 4;
        addRdFloat(s.x, s.y - 0.6, '🛡️ 축복: 방어력 +4!', '#74c0fc');
        showToast('🛡️ 축복의 제단: 이 탐험 동안 방어력 +4!');
      }
      updateRealDungeonHud();
    }
  }

  // 4. 고대 수련석
  for (const m of realDungeon.monoliths) {
    if (m.used) continue;
    if (Math.hypot(p.x - m.x, p.y - m.y) < 0.85) {
      m.used = true;
      grantExp(m.expGain);
      realDungeon.loot.exp += m.expGain;
      rpg.mp = Math.min(d.maxMp, rpg.mp + 25);
      addRdFloat(m.x, m.y - 0.6, `📜 +${m.expGain}EXP MP+25`, '#22d3ee');
      showToast(`📜 고대 수련석의 검술을 깨우쳐 EXP +${m.expGain} 획득!`);
      updateRealDungeonHud();
      syncStatsPatch();
    }
  }

  // 5. 지하 상인
  if (realDungeon.merchantCooldown <= 0 && !realDungeon.merchantOpen) {
    for (const npc of realDungeon.merchants) {
      if (Math.hypot(p.x - npc.x, p.y - npc.y) < 0.9) {
        openMerchantOverlay();
        break;
      }
    }
  }

  // 6. 가시 함정 피격
  if (p.invulnTimer <= 0) {
    for (const tr of realDungeon.traps) {
      if (getTrapState(tr) !== 2) continue;
      if (Math.hypot(p.x - (tr.x + 0.5), p.y - (tr.y + 0.5)) < 0.45) {
        const dmg = Math.max(4, Math.round(d.maxHp * 0.1));
        rpg.hp = Math.max(0, rpg.hp - dmg);
        p.invulnTimer = 0.85;
        p.hitFlash = 0.25;
        addRdFloat(p.x, p.y - 0.6, `가시 함정 -${dmg}!`, '#fb923c');
        updateRealDungeonHud();
        if (rpg.hp <= 0) {
          rpg.hp = Math.max(1, Math.round(d.maxHp * 0.2));
          exitRealDungeon('으악... 가시 함정에 당해 수련장으로 귀환했어요! 💧');
          return;
        }
        break;
      }
    }
  }

  // 7. 보스 방 계단
  if (realDungeon.stairsUnlocked && realDungeon.stairsPos) {
    const sx = realDungeon.stairsPos.x + 0.5;
    const sy = realDungeon.stairsPos.y + 0.5;
    if (Math.hypot(p.x - sx, p.y - sy) < 0.72 && !realDungeon.floorClearPromptOpen) {
      realDungeon.floorClearPromptOpen = true;
      realDungeon.input = { up: false, down: false, left: false, right: false };
      document.getElementById('rd-clear-title').textContent = `🏰 ${realDungeon.floorCfg.name} 정복!`;
      document.getElementById('rd-clear-summary').textContent =
        `누적 처치 ${realDungeon.loot.kills}마리 · EXP +${realDungeon.loot.exp} · 💰 ${realDungeon.loot.gold}G`;
      document.getElementById('rd-clear-overlay').classList.remove('hidden');
    }
  }
}

// ==================== 상단: 바람의 나라 스타일 탑뷰 도트 렌더러 ====================
function renderTopDownViewport() {
  const canvas = document.getElementById('rd-topdown-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const theme = realDungeon.floorCfg.theme;
  const p = realDungeon.player;
  const T = RD_TILE_PX;

  const camX = Math.round(p.x * T - RD_VIEW_W / 2);
  const camY = Math.round(p.y * T - RD_VIEW_H / 2);

  ctx.fillStyle = '#0b0c14';
  ctx.fillRect(0, 0, RD_VIEW_W, RD_VIEW_H);

  const startTx = Math.max(0, Math.floor(camX / T) - 1);
  const endTx = Math.min(RD_MAP_W - 1, Math.ceil((camX + RD_VIEW_W) / T) + 1);
  const startTy = Math.max(0, Math.floor(camY / T) - 1);
  const endTy = Math.min(RD_MAP_H - 1, Math.ceil((camY + RD_VIEW_H) / T) + 1);

  // 1. 타일맵
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const tile = realDungeon.grid[ty][tx];
      if (tile === RD_TILE.VOID) continue;

      const sx = tx * T - camX;
      const sy = ty * T - camY;

      if (tile === RD_TILE.WALL) {
        const below = ty + 1 < RD_MAP_H ? realDungeon.grid[ty + 1][tx] : RD_TILE.VOID;
        const showFace = below !== RD_TILE.VOID && below !== RD_TILE.WALL;
        ctx.fillStyle = theme.wallTop;
        ctx.fillRect(sx, sy, T, T);

        if (showFace) {
          ctx.fillStyle = theme.wallFace;
          ctx.fillRect(sx, sy + 14, T, T - 14);
          ctx.fillStyle = theme.wallTrim;
          ctx.fillRect(sx, sy + 14, T, 3);
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fillRect(sx, sy + 27, T, 2);
          ctx.fillRect(sx + ((tx % 2) ? 18 : 8), sy + 17, 2, 10);
          ctx.fillRect(sx + ((tx % 2) ? 8 : 26), sy + 29, 2, 11);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(sx + 1, sy + 1, T - 2, 1);
        }
        continue;
      }

      if (tile === RD_TILE.CORRIDOR) {
        ctx.fillStyle = theme.corridor;
      } else {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? theme.floorA : theme.floorB;
      }
      ctx.fillRect(sx, sy, T, T);

      // 특수 방 바닥 틴트
      const room = getRoomAt(tx, ty);
      const preset = room ? RD_ROOM_PRESETS[room.type] : null;
      if (preset && preset.floorTint) {
        ctx.fillStyle = preset.floorTint;
        ctx.fillRect(sx, sy, T, T);
      }

      // 석판 도트 디테일
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(sx, sy + T - 1, T, 1);
      ctx.fillRect(sx + T - 1, sy, 1, T);
      if ((tx * 7 + ty * 13) % 5 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(sx + 7, sy + 9, 7, 3);
      }

      // 문턱
      if (tile === RD_TILE.DOOR) {
        ctx.fillStyle = '#7c4d2b';
        ctx.fillRect(sx + 3, sy + 3, T - 6, T - 6);
        ctx.fillStyle = '#a46b3e';
        ctx.fillRect(sx + 7, sy + 7, T - 14, T - 14);
        ctx.fillStyle = '#2d1b0e';
        ctx.fillRect(sx + 10, sy + 10, T - 20, T - 20);
      }

      // 계단
      if (tile === RD_TILE.STAIRS) {
        ctx.fillStyle = realDungeon.stairsUnlocked ? '#b45309' : '#374151';
        ctx.fillRect(sx + 3, sy + 3, T - 6, T - 6);
        for (let step = 0; step < 5; step++) {
          ctx.fillStyle = realDungeon.stairsUnlocked
            ? (step % 2 === 0 ? '#fbbf24' : '#f59e0b')
            : (step % 2 === 0 ? '#6b7280' : '#4b5563');
          ctx.fillRect(sx + 6 + step * 3, sy + 6 + step * 6, T - 12 - step * 3, 5);
        }
        if (!realDungeon.stairsUnlocked) {
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(sx + 5, sy + 18, T - 10, 3);
        }
      }
    }
  }

  // 2. 바닥 가시 함정 타일
  for (const tr of realDungeon.traps) {
    const sx = tr.x * T - camX;
    const sy = tr.y * T - camY;
    if (sx < -T || sx > RD_VIEW_W + T || sy < -T || sy > RD_VIEW_H + T) continue;
    const st = getTrapState(tr);
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(sx + 5, sy + 5, T - 10, T - 10);
    const holes = [[10, 10], [25, 10], [10, 25], [25, 25]];
    holes.forEach(([hx, hy]) => {
      if (st === 0) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(sx + hx, sy + hy, 5, 5);
      } else if (st === 1) {
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(sx + hx, sy + hy, 5, 5);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(sx + hx, sy + hy - 7, 5, 12);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx + hx + 1, sy + hy - 9, 3, 3);
      }
    });
  }

  // 3. 벽 횃불
  const flicker = Math.sin(realDungeon.animTime * 14) * 2.2;
  for (const t of realDungeon.torches) {
    const sx = t.x * T - camX + T / 2;
    const sy = t.y * T - camY + 24;
    if (sx < -64 || sx > RD_VIEW_W + 64 || sy < -64 || sy > RD_VIEW_H + 64) continue;

    const grad = ctx.createRadialGradient(sx, sy, 4, sx, sy, 56 + flicker);
    grad.addColorStop(0, 'rgba(255, 190, 80, 0.30)');
    grad.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(sx - 64, sy - 64, 128, 128);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx - 3, sy, 6, 10);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - 5, sy - 7, 10, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 3, sy - 9 + (flicker > 0 ? -2 : 0), 6, 5);
  }

  // 4. 특수 방 오브젝트 (보물 상자 / 치유의 샘 / 축복의 제단 / 수련석 / 지하 상인)
  for (const c of realDungeon.chests) {
    const sx = Math.round(c.x * T - camX);
    const sy = Math.round(c.y * T - camY);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(sx - 13, sy + 6, 26, 6);
    ctx.fillStyle = c.opened ? '#5c4033' : '#92400e';
    ctx.fillRect(sx - 13, sy - 10, 26, 18);
    ctx.fillStyle = c.opened ? '#3f2a1d' : '#f59e0b';
    ctx.fillRect(sx - 13, sy - 10, 26, 5);
    ctx.fillRect(sx - 3, sy - 4, 6, 7);
  }

  for (const f of realDungeon.fountains) {
    const sx = Math.round(f.x * T - camX);
    const sy = Math.round(f.y * T - camY);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(sx - 15, sy - 11, 30, 22);
    ctx.fillStyle = f.used ? '#334155' : '#38bdf8';
    ctx.fillRect(sx - 10, sy - 7, 20, 14);
    if (!f.used) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx - 3, sy - 3 + Math.round(Math.sin(realDungeon.animTime * 6) * 2), 6, 5);
    }
  }

  for (const s of realDungeon.shrines) {
    const sx = Math.round(s.x * T - camX);
    const sy = Math.round(s.y * T - camY);
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx - 14, sy - 3, 28, 16);
    ctx.fillStyle = s.used ? '#334155' : '#9333ea';
    ctx.fillRect(sx - 8, sy - 18, 16, 16);
    if (!s.used) {
      const pulse = Math.round(Math.sin(realDungeon.animTime * 5) * 2.5);
      ctx.fillStyle = '#f0abfc';
      ctx.fillRect(sx - 5, sy - 23 + pulse, 10, 6);
    }
  }

  for (const m of realDungeon.monoliths) {
    const sx = Math.round(m.x * T - camX);
    const sy = Math.round(m.y * T - camY);
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - 10, sy - 20, 20, 30);
    ctx.fillStyle = m.used ? '#475569' : '#22d3ee';
    ctx.fillRect(sx - 3, sy - 15, 6, 16);
    ctx.fillRect(sx - 7, sy - 8, 14, 3);
  }

  for (const npc of realDungeon.merchants) {
    const sx = Math.round(npc.x * T - camX);
    const sy = Math.round(npc.y * T - camY);
    // 모닥불
    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx - 28, sy + 4, 14, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - 26, sy - 5, 10, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 24, sy - 7 + (flicker > 0 ? -2 : 0), 6, 5);
    // 상인 NPC (나노바나나 도트 스프라이트)
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 10, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    const merchImg = getRdSprite('./assets/rd_merchant.png');
    if (merchImg) {
      const drawH = 50;
      const drawW = Math.round(drawH * (merchImg.naturalWidth / merchImg.naturalHeight));
      ctx.drawImage(merchImg, Math.round(sx - drawW / 2), Math.round(sy + 12 - drawH), drawW, drawH);
    } else {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(sx - 10, sy - 10, 20, 20);
    }
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('🧙 상인', sx, sy - 42);
  }

  // 5. Y-정렬 엔티티
  const drawList = [
    { y: p.y, type: 'player' },
    ...realDungeon.monsters.map(m => ({ y: m.y, type: 'monster', m })),
  ].sort((a, b) => a.y - b.y);

  for (const item of drawList) {
    if (item.type === 'player') {
      drawTopDownPlayer(ctx, Math.round(p.x * T - camX), Math.round(p.y * T - camY));
    } else {
      drawTopDownMonster(ctx, item.m, Math.round(item.m.x * T - camX), Math.round(item.m.y * T - camY));
    }
  }

  // 6. 검기 베기 이펙트
  for (const s of realDungeon.slashes) {
    const sx = Math.round(s.x * T - camX);
    const sy = Math.round(s.y * T - camY);
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = s.isSkill ? `rgba(116, 192, 252, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = s.isSkill ? 6 : 4.5;
    ctx.beginPath();
    if (s.isSkill) ctx.arc(0, 0, 44 + (1 - alpha) * 24, 0, Math.PI * 2);
    else ctx.arc(0, 0, 28, s.angle - 1.1, s.angle + 1.1);
    ctx.stroke();
    ctx.restore();
  }

  // 7. 플로팅 텍스트
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  for (const f of realDungeon.floats) {
    const sx = Math.round(f.x * T - camX);
    const sy = Math.round(f.y * T - camY);
    ctx.fillStyle = 'rgba(0,0,0,0.88)';
    ctx.fillText(f.text, sx + 1.5, sy + 1.5);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, sx, sy);
  }

  // 8. 분위기 비네트
  const vig = ctx.createRadialGradient(
    RD_VIEW_W / 2, RD_VIEW_H / 2, 100,
    RD_VIEW_W / 2, RD_VIEW_H / 2, 340
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,6,12,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, RD_VIEW_W, RD_VIEW_H);
}

function getHeroDungeonSprite() {
  const p = realDungeon.player;
  const cls = currentPet?.appearance || 'crimson';
  if (cls === 'crimson') {
    if (p.hitFlash > 0) return getRdSprite('./assets/sword_crimson_hit.png');
    if (p.attackTimer > 0) return getRdSprite('./assets/sword_crimson_attack.png');
    if (p.moving) {
      const idx = (Math.floor(p.walkPhase * 0.7) % 4) + 1;
      return getRdSprite(`./assets/sword_crimson_w${idx}.png`) || getRdSprite('./assets/sword_crimson.png');
    }
    return getRdSprite('./assets/sword_crimson.png');
  }
  return getRdSprite(`./assets/sword_${cls}.png`) || getRdSprite('./assets/sword_crimson.png');
}

function drawTopDownPlayer(ctx, sx, sy) {
  const p = realDungeon.player;
  const cls = currentPet?.appearance || 'crimson';
  const bob = p.moving ? Math.round(Math.sin(p.walkPhase) * 2) : Math.round(Math.sin(realDungeon.animTime * 3.5) * 1);

  // 바닥 그림자
  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 11, 14, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 홍련 검사: 8방향 이동 시트 우선 사용 (공격/피격 모션은 전용 스프라이트 유지)
  if (cls === 'crimson' && p.attackTimer <= 0 && p.hitFlash <= 0) {
    const sheet = getRdSprite(RD_HERO_8DIR_SRC);
    if (sheet) {
      const row = RD_DIR8_ROW[p.dir8] ?? RD_DIR8_ROW[p.dir] ?? 0;
      const col = p.moving ? (Math.floor(p.walkPhase * 0.72) % 2) : 0;
      const drawW = 54;
      const drawH = Math.round(drawW * (RD_HERO_8DIR_CELL_H / RD_HERO_8DIR_CELL_W));
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        sheet,
        col * RD_HERO_8DIR_CELL_W,
        row * RD_HERO_8DIR_CELL_H,
        RD_HERO_8DIR_CELL_W,
        RD_HERO_8DIR_CELL_H,
        Math.round(sx - drawW / 2),
        Math.round(sy + 14 + bob - drawH),
        drawW,
        drawH
      );
      ctx.restore();
      return;
    }
  }

  const img = getHeroDungeonSprite();
  if (img) {
    const drawH = p.attackTimer > 0 ? 58 : 54;
    const drawW = Math.round(drawH * (img.naturalWidth / img.naturalHeight));
    const flipX = p.facingX > 0 ? -1 : 1; // 원본 스프라이트가 왼쪽을 바라보므로 오른쪽 이동 시 좌우 반전
    ctx.save();
    ctx.translate(sx, sy + 13 + bob);
    ctx.scale(flipX, 1);
    if (p.hitFlash > 0) ctx.filter = 'brightness(2.3)';
    ctx.drawImage(img, Math.round(-drawW / 2), -drawH, drawW, drawH);
    ctx.restore();
    return;
  }

  // 로딩 중 폴백
  const pal = RD_CLASS_PALETTE[cls] || RD_CLASS_PALETTE.crimson;
  ctx.fillStyle = pal.cape;
  ctx.fillRect(sx - 10, sy - 14 + bob, 20, 24);
}

function drawTopDownMonster(ctx, m, sx, sy) {
  const bob = Math.round(Math.sin(realDungeon.animTime * 6 + m.x) * (m.isBoss ? 2.5 : 2));
  const shadowRx = m.isBoss ? 24 : 14;

  // 바닥 그림자
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(sx, sy + 11, shadowRx, m.isBoss ? 8 : 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 보스 바닥 오라
  if (m.isBoss) {
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 11, shadowRx + 6, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const spritePath = RD_MONSTER_SPRITE_PATH[m.kind];
  const img = getRdSprite(spritePath);
  const targetH = m.isBoss ? 84 : (m.kind === 'slime' ? 36 : 48);

  if (img) {
    const drawW = Math.round(targetH * (img.naturalWidth / img.naturalHeight));
    // 원본 몬스터 스프라이트가 왼쪽을 향하므로 플레이어가 오른쪽에 있으면 좌우 반전
    const faceRight = realDungeon.player.x > m.x;
    ctx.save();
    ctx.translate(sx, sy + 13 + bob);
    if (faceRight) ctx.scale(-1, 1);
    if (m.hitFlash > 0) ctx.filter = 'brightness(2.4)';
    ctx.drawImage(img, Math.round(-drawW / 2), -targetH, drawW, targetH);
    ctx.restore();
  } else {
    ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : (m.isBoss ? '#9333ea' : '#ef4444');
    ctx.fillRect(sx - 12, sy - 20 + bob, 24, 28);
  }

  // HP 바 (+ 보스 이름표)
  const barW = m.isBoss ? 56 : 30;
  const barY = sy + 10 - targetH - 8 + bob;
  if (m.isBoss) {
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillText(`👑 ${m.name}`, sx + 1, barY - 4);
    ctx.fillStyle = '#f5d0fe';
    ctx.fillText(`👑 ${m.name}`, sx, barY - 5);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.8)';
  ctx.fillRect(sx - barW / 2 - 1, barY - 1, barW + 2, 6);
  ctx.fillStyle = m.isBoss ? '#c084fc' : '#fa5252';
  const pct = Math.max(0, m.hp / m.maxHp);
  ctx.fillRect(sx - barW / 2, barY, Math.round(barW * pct), 4);
}

// ==================== 하단: D&D 스타일 4각형 룸 + 통로 지도 렌더러 ====================
function renderDnDMinimap() {
  const canvas = document.getElementById('rd-minimap-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;
  const H = canvas.height;
  const cell = Math.floor(Math.min((W - 12) / RD_MAP_W, (H - 12) / RD_MAP_H));
  const offX = Math.floor((W - cell * RD_MAP_W) / 2);
  const offY = Math.floor((H - cell * RD_MAP_H) / 2);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
  ctx.lineWidth = 1;
  for (let gx = offX; gx <= offX + cell * RD_MAP_W; gx += cell) {
    ctx.beginPath(); ctx.moveTo(gx + 0.5, offY); ctx.lineTo(gx + 0.5, offY + cell * RD_MAP_H); ctx.stroke();
  }
  for (let gy = offY; gy <= offY + cell * RD_MAP_H; gy += cell) {
    ctx.beginPath(); ctx.moveTo(offX, gy + 0.5); ctx.lineTo(offX + cell * RD_MAP_W, gy + 0.5); ctx.stroke();
  }

  for (let y = 0; y < RD_MAP_H; y++) {
    for (let x = 0; x < RD_MAP_W; x++) {
      if (!realDungeon.explored[y][x]) continue;
      const t = realDungeon.grid[y][x];
      const rx = offX + x * cell;
      const ry = offY + y * cell;

      if (t === RD_TILE.FLOOR || t === RD_TILE.STAIRS) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(rx, ry, cell, cell);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
        ctx.strokeRect(rx + 0.5, ry + 0.5, cell - 1, cell - 1);
      } else if (t === RD_TILE.CORRIDOR) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx, ry, cell, cell);
      } else if (t === RD_TILE.DOOR) {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(rx + 1, ry + 1, cell - 2, cell - 2);
      } else if (t === RD_TILE.WALL) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(rx, ry, cell, cell);
      }
    }
  }

  // 탐험된 4각형 룸 외곽선 + D&D 기능 심볼 (S, B, $, +, ★, !, M, A, E)
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const r of realDungeon.rooms) {
    if (!r.visited) continue;
    const preset = RD_ROOM_PRESETS[r.type] || RD_ROOM_PRESETS.normal;
    const rx = offX + r.x * cell;
    const ry = offY + r.y * cell;
    const rw = r.w * cell;
    const rh = r.h * cell;

    ctx.strokeStyle = preset.borderColor;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);

    if (preset.mapSymbol) {
      ctx.fillStyle = preset.borderColor;
      ctx.fillText(preset.mapSymbol, rx + rw / 2, ry + rh / 2);
    }
  }

  // 계단 마커
  if (realDungeon.stairsPos) {
    const { x, y } = realDungeon.stairsPos;
    if (realDungeon.explored[y]?.[x]) {
      ctx.fillStyle = realDungeon.stairsUnlocked ? '#fde047' : '#c084fc';
      ctx.fillRect(offX + x * cell + 1, offY + y * cell + 1, cell - 2, cell - 2);
    }
  }

  // 탐험 구역 내 몬스터 마커
  for (const m of realDungeon.monsters) {
    const tx = Math.floor(m.x), ty = Math.floor(m.y);
    if (!realDungeon.explored[ty]?.[tx]) continue;
    ctx.fillStyle = m.isBoss ? '#e879f9' : '#f87171';
    const sz = m.isBoss ? 5 : 3;
    ctx.fillRect(offX + m.x * cell - sz / 2, offY + m.y * cell - sz / 2, sz, sz);
  }

  // 플레이어 현재 위치
  const px = offX + realDungeon.player.x * cell;
  const py = offY + realDungeon.player.y * cell;
  ctx.fillStyle = Math.sin(realDungeon.animTime * 8) > 0 ? '#38bdf8' : '#ffffff';
  ctx.fillRect(px - 3, py - 3, 6, 6);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.strokeRect(px - 3, py - 3, 6, 6);

  // 현재 방 이름 & 탐험률 HUD 갱신
  const visitedCount = realDungeon.rooms.filter(r => r.visited).length;
  const curRoom = getRoomAt(Math.floor(realDungeon.player.x), Math.floor(realDungeon.player.y));
  const curPreset = curRoom ? RD_ROOM_PRESETS[curRoom.type] : null;
  const curLabel = curPreset ? `${curPreset.icon} ${curPreset.label}` : '🪨 통로';
  const mapInfo = document.getElementById('rd-map-status');
  if (mapInfo) {
    mapInfo.textContent = `${curLabel} · 방 ${visitedCount}/${realDungeon.rooms.length} · ` +
      (realDungeon.bossDefeated ? '✅ 계단 개방' : '💀 보스 탐색');
  }
}

// ==================== HUD & 조작키 바인딩 ====================
function updateRealDungeonHud() {
  const d = computeDerivedStats(rpg);
  const floorLabel = document.getElementById('rd-floor-title');
  if (floorLabel && realDungeon.floorCfg) {
    floorLabel.textContent = `🏰 ${realDungeon.floorCfg.name}`;
  }
  const hpFill = document.getElementById('rd-hp-fill');
  const hpText = document.getElementById('rd-hp-text');
  const mpFill = document.getElementById('rd-mp-fill');
  const mpText = document.getElementById('rd-mp-text');
  if (hpFill) hpFill.style.width = `${Math.round((rpg.hp / d.maxHp) * 100)}%`;
  if (hpText) hpText.textContent = `${rpg.hp}/${d.maxHp}`;
  if (mpFill) mpFill.style.width = `${Math.round((rpg.mp / d.maxMp) * 100)}%`;
  if (mpText) mpText.textContent = `${rpg.mp}/${d.maxMp}`;

  const potCount = document.getElementById('rd-potion-count');
  if (potCount) potCount.textContent = String(rpg.inventory.potion);
  const goldEl = document.getElementById('rd-gold-val');
  if (goldEl) goldEl.textContent = String(rpg.gold);

  // 축복/연마 버프 뱃지 표시
  const buffRow = document.getElementById('rd-buff-row');
  if (buffRow) {
    const tags = [];
    if (realDungeon.buffs.atkBonusPct > 0) tags.push(`⚔️+${realDungeon.buffs.atkBonusPct}%`);
    if (realDungeon.buffs.critBonus > 0) tags.push(`💥+${realDungeon.buffs.critBonus}%`);
    if (realDungeon.buffs.defBonus > 0) tags.push(`🛡️+${realDungeon.buffs.defBonus}`);
    buffRow.innerHTML = tags.map(t => `<span class="rd-buff-pill">${t}</span>`).join('');
    buffRow.classList.toggle('hidden', tags.length === 0);
  }
}

function bindRealDungeonControlsOnce() {
  if (realDungeon.bindingsReady) return;
  realDungeon.bindingsReady = true;

  const dirButtons = [
    ['rd-btn-up', 'up'],
    ['rd-btn-down', 'down'],
    ['rd-btn-left', 'left'],
    ['rd-btn-right', 'right'],
  ];

  dirButtons.forEach(([id, dir]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const press = e => {
      e.preventDefault();
      realDungeon.input[dir] = true;
      el.classList.add('pressed');
    };
    const release = e => {
      if (e) e.preventDefault();
      realDungeon.input[dir] = false;
      el.classList.remove('pressed');
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointerleave', release);
    el.addEventListener('pointercancel', release);
  });

  document.getElementById('rd-btn-attack')?.addEventListener('pointerdown', e => {
    e.preventDefault();
    triggerRealDungeonAttack(false);
  });
  document.getElementById('rd-btn-skill')?.addEventListener('pointerdown', e => {
    e.preventDefault();
    triggerRealDungeonAttack(true);
  });
  document.getElementById('rd-btn-potion')?.addEventListener('click', () => useRealDungeonPotion());
  document.getElementById('rd-btn-exit')?.addEventListener('click', () => {
    exitRealDungeon('실전 던전 탐험을 마치고 수련장으로 무사히 귀환했어요! ⚔️');
  });

  document.getElementById('rd-btn-clear-camp')?.addEventListener('click', () => {
    exitRealDungeon(`${realDungeon.floorCfg?.name || '실전 던전'}을 정복하고 돌아왔어요! 🎉`);
  });
  document.getElementById('rd-btn-clear-next')?.addEventListener('click', () => {
    startRealDungeon(realDungeon.floor + 1, true);
  });

  // 지하 상인 버튼 바인딩
  document.getElementById('rd-buy-potion')?.addEventListener('click', () => handleMerchantBuy('potion'));
  document.getElementById('rd-buy-sharpen')?.addEventListener('click', () => handleMerchantBuy('sharpen'));
  document.getElementById('rd-buy-heal')?.addEventListener('click', () => handleMerchantBuy('heal'));
  document.getElementById('rd-close-merchant')?.addEventListener('click', () => closeMerchantOverlay());

  // 키보드 지원
  window.addEventListener('keydown', e => {
    if (!realDungeon.active) return;
    if (e.key === 'Escape' && realDungeon.merchantOpen) { closeMerchantOverlay(); return; }
    if (realDungeon.merchantOpen) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); realDungeon.input.up = true; }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); realDungeon.input.down = true; }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); realDungeon.input.left = true; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); realDungeon.input.right = true; }
    if (e.key === ' ' || e.key === 'z' || e.key === 'Z' || e.key === 'Enter') { e.preventDefault(); triggerRealDungeonAttack(false); }
    if (e.key === 'x' || e.key === 'X') { e.preventDefault(); triggerRealDungeonAttack(true); }
    if (e.key === 'c' || e.key === 'C') { e.preventDefault(); useRealDungeonPotion(); }
  });

  window.addEventListener('keyup', e => {
    if (!realDungeon.active) return;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') realDungeon.input.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') realDungeon.input.down = false;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') realDungeon.input.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') realDungeon.input.right = false;
  });
}
