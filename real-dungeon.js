// ==================== 실전 던전: 바람의 나라 탑뷰 + D&D 4각형 룸·통로 미니맵 엔진 ====================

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

const RD_MAP_W = 38;
const RD_MAP_H = 26;
const RD_TILE_PX = 24;
const RD_VIEW_W = 360;
const RD_VIEW_H = 216;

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
  monsters: [],
  floats: [],
  slashes: [],
  stairsPos: null,
  stairsUnlocked: false,
  bossDefeated: false,
  player: {
    x: 0,
    y: 0,
    dir: 'down',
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
};

// ==================== D&D 4각형 룸 + 통로 던전 생성기 ====================
function generateDnDDungeon(floorNum) {
  const grid = Array.from({ length: RD_MAP_H }, () => Array(RD_MAP_W).fill(RD_TILE.VOID));
  const explored = Array.from({ length: RD_MAP_H }, () => Array(RD_MAP_W).fill(false));
  const rooms = [];

  const targetRooms = 7 + Math.min(2, Math.floor(floorNum / 2));
  let attempts = 0;

  while (rooms.length < targetRooms && attempts < 180) {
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
    };
    rooms.push(room);

    for (let ry = y; ry < y + h; ry++) {
      for (let rx = x; rx < x + w; rx++) {
        grid[ry][rx] = RD_TILE.FLOOR;
      }
    }
  }

  // 안전장치: 최소 3개 방 보장
  if (rooms.length < 3) {
    return generateDnDDungeon(floorNum);
  }

  // 0번 방 = 시작 방, 가장 먼 방 = 보스 방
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

  // 보물방 / 회복샘 방 지정
  const middleIndices = rooms
    .map((_, idx) => idx)
    .filter(idx => idx !== 0 && idx !== farthestIdx);
  if (middleIndices.length > 0) {
    const tIdx = middleIndices.splice(randInt(0, middleIndices.length - 1), 1)[0];
    rooms[tIdx].type = 'treasure';
  }
  if (middleIndices.length > 0) {
    const fIdx = middleIndices.splice(randInt(0, middleIndices.length - 1), 1)[0];
    rooms[fIdx].type = 'fountain';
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

  // D&D 던전 느낌을 위해 1개의 순환 통로(루프) 추가
  if (rooms.length >= 5) {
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
      if (grid[ny][nx] === RD_TILE.VOID) {
        grid[ny][nx] = RD_TILE.CORRIDOR;
      }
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

  // 문(DOOR) 표시: 통로 타일 중 방 바닥과 바로 맞닿는 입구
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
      if (adjFloor && adjCorridor) {
        grid[y][x] = RD_TILE.DOOR;
      }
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
          if (t === RD_TILE.FLOOR || t === RD_TILE.CORRIDOR || t === RD_TILE.DOOR) {
            touch = true;
          }
        }
      }
      if (touch) grid[y][x] = RD_TILE.WALL;
    }
  }

  // 횃불 배치 (각 방의 북쪽 벽)
  const torches = [];
  rooms.forEach(r => {
    const wallY = r.y - 1;
    if (wallY >= 0) {
      const candidates = [r.x + 1, r.x + r.w - 2];
      candidates.forEach(tx => {
        if (grid[wallY][tx] === RD_TILE.WALL) {
          torches.push({ x: tx, y: wallY });
        }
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
  // B4F 이상 무한 심층 스케일링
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
function startRealDungeon(floorNum = 1, keepLoot = false) {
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
  realDungeon.monsters = [];
  realDungeon.floorClearPromptOpen = false;
  realDungeon.input = { up: false, down: false, left: false, right: false };

  if (!keepLoot) {
    realDungeon.loot = { kills: 0, exp: 0, gold: 0, potions: 0 };
  }

  const startRoom = gen.rooms[0];
  realDungeon.player = {
    x: startRoom.cx + 0.5,
    y: startRoom.cy + 0.5,
    dir: 'down',
    walkPhase: 0,
    moving: false,
    attackTimer: 0,
    attackCooldown: 0,
    skillCooldown: 0,
    invulnTimer: 0,
    hitFlash: 0,
  };

  // 오브젝트 & 몬스터 스폰
  const extraScale = floorNum > 3 ? 1 + (floorNum - 3) * 0.3 : 1;
  gen.rooms.forEach(room => {
    if (room.type === 'start') return;

    if (room.type === 'treasure') {
      realDungeon.chests.push({
        x: room.cx + 0.5,
        y: room.cy + 0.5,
        opened: false,
        gold: randInt(45, 85) * floorNum,
        potion: 1,
      });
      spawnRoomMonsters(room, cfg.pool, 1, extraScale);
      return;
    }

    if (room.type === 'fountain') {
      realDungeon.fountains.push({
        x: room.cx + 0.5,
        y: room.cy + 0.5,
        used: false,
      });
      spawnRoomMonsters(room, cfg.pool, 1, extraScale);
      return;
    }

    if (room.type === 'boss') {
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
      return;
    }

    // 일반 전투 방: 2~3마리
    spawnRoomMonsters(room, cfg.pool, randInt(2, 3), extraScale);
  });

  revealAroundPlayer();

  // UI 전환
  document.getElementById('game-view').classList.add('hidden');
  document.getElementById('real-dungeon-view').classList.remove('hidden');
  document.getElementById('rd-clear-overlay').classList.add('hidden');
  updateRealDungeonHud();

  clearInterval(roamInterval);
  realDungeon.lastTs = performance.now();
  if (realDungeon.rafId) cancelAnimationFrame(realDungeon.rafId);
  realDungeon.rafId = requestAnimationFrame(realDungeonLoop);

  showToast(`🏰 ${cfg.name} 입장! 십자키로 탐험하고 보스를 찾으세요!`);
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
  realDungeon.input = { up: false, down: false, left: false, right: false };
  if (realDungeon.rafId) {
    cancelAnimationFrame(realDungeon.rafId);
    realDungeon.rafId = null;
  }

  document.getElementById('real-dungeon-view').classList.add('hidden');
  document.getElementById('rd-clear-overlay').classList.add('hidden');
  document.getElementById('game-view').classList.remove('hidden');

  updateStatsUI();
  syncStatsPatch();
  startPlaygroundRoaming();

  const l = realDungeon.loot;
  if (l.kills > 0 || l.gold > 0) {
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

  // 주변 반경 3.5타일 시야 확보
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

  // 방에 들어가면 해당 사각형 룸 전체와 외벽을 D&D 지도에 즉시 공개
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
    if (room.type === 'boss' && !realDungeon.bossDefeated) {
      addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.6, '⚠️ 보스방 진입!', '#ff6b6b');
    } else if (room.type === 'treasure') {
      addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.6, '✨ 보물방 발견!', '#ffd43b');
    } else if (room.type === 'fountain') {
      addRdFloat(realDungeon.player.x, realDungeon.player.y - 0.6, '💧 치유의 샘 발견!', '#74c0fc');
    }
  }
}

function addRdFloat(x, y, text, color = '#ffffff') {
  realDungeon.floats.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
}

// ==================== 전투 (기본 공격 / 검기 스킬 / 포션) ====================
function triggerRealDungeonAttack(isSkill = false) {
  if (!realDungeon.active || realDungeon.floorClearPromptOpen) return;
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

  const dirVec = {
    up: { dx: 0, dy: -1, angle: -Math.PI / 2 },
    down: { dx: 0, dy: 1, angle: Math.PI / 2 },
    left: { dx: -1, dy: 0, angle: Math.PI },
    right: { dx: 1, dy: 0, angle: 0 },
  }[p.dir];

  realDungeon.slashes.push({
    x: p.x + (isSkill ? 0 : dirVec.dx * 0.65),
    y: p.y + (isSkill ? 0 : dirVec.dy * 0.65),
    angle: dirVec.angle,
    isSkill,
    life: isSkill ? 0.28 : 0.18,
    maxLife: isSkill ? 0.28 : 0.18,
  });

  const derived = computeDerivedStats(rpg);
  const reach = isSkill ? 2.15 : 1.55;
  let hitAny = false;

  for (let i = realDungeon.monsters.length - 1; i >= 0; i--) {
    const m = realDungeon.monsters[i];
    const vx = m.x - p.x;
    const vy = m.y - p.y;
    const dist = Math.hypot(vx, vy);
    if (dist > reach) continue;

    // 일반 공격은 전방 140도 부채꼴, 검기 스킬은 360도 회전 베기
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

    let dmg = randInt(derived.atkMin, derived.atkMax);
    if (isSkill) dmg = Math.round(dmg * 1.65);
    const isCrit = Math.random() * 100 < derived.critRate + (isSkill ? 12 : 0);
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

  // 플레이어 이동
  if (!realDungeon.floorClearPromptOpen) {
    let mx = 0;
    let my = 0;
    if (realDungeon.input.up) my -= 1;
    if (realDungeon.input.down) my += 1;
    if (realDungeon.input.left) mx -= 1;
    if (realDungeon.input.right) mx += 1;

    if (mx !== 0 || my !== 0) {
      if (Math.abs(mx) >= Math.abs(my)) p.dir = mx < 0 ? 'left' : 'right';
      else p.dir = my < 0 ? 'up' : 'down';

      const len = Math.hypot(mx, my);
      const speed = 4.35;
      const stepX = (mx / len) * speed * dt;
      const stepY = (my / len) * speed * dt;

      if (canMoveTo(p.x + stepX, p.y)) p.x += stepX;
      if (canMoveTo(p.x, p.y + stepY)) p.y += stepY;

      p.moving = true;
      p.walkPhase += dt * 11;
      revealAroundPlayer();
      checkFloorInteractions();
    } else {
      p.moving = false;
    }
  }

  // 몬스터 AI & 충돌 데미지
  const playerRoom = getRoomAt(Math.floor(p.x), Math.floor(p.y));
  const derived = computeDerivedStats(rpg);

  for (const m of realDungeon.monsters) {
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.attackCd = Math.max(0, m.attackCd - dt);

    // 넉백 처리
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

    if (m.aggro && !realDungeon.floorClearPromptOpen) {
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
          const dmg = Math.max(1, m.atk - derived.def + randInt(-2, 2));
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

  // 이펙트 수명 갱신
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

  // 보물 상자 열기
  for (const c of realDungeon.chests) {
    if (c.opened) continue;
    if (Math.hypot(p.x - c.x, p.y - c.y) < 0.8) {
      c.opened = true;
      rpg.gold += c.gold;
      rpg.inventory.potion += c.potion;
      realDungeon.loot.gold += c.gold;
      realDungeon.loot.potions += c.potion;
      addRdFloat(c.x, c.y - 0.6, `💰+${c.gold}G 🧪+${c.potion}`, '#ffd43b');
      updateRealDungeonHud();
      syncStatsPatch();
    }
  }

  // 치유의 샘
  for (const f of realDungeon.fountains) {
    if (f.used) continue;
    if (Math.hypot(p.x - f.x, p.y - f.y) < 0.85) {
      f.used = true;
      const d = computeDerivedStats(rpg);
      const hpAdd = Math.round(d.maxHp * 0.45);
      const mpAdd = Math.round(d.maxMp * 0.5);
      rpg.hp = Math.min(d.maxHp, rpg.hp + hpAdd);
      rpg.mp = Math.min(d.maxMp, rpg.mp + mpAdd);
      addRdFloat(f.x, f.y - 0.6, `💧 HP+${hpAdd} MP+${mpAdd}`, '#74c0fc');
      updateRealDungeonHud();
    }
  }

  // 보스 방 계단 진입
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

  // 카메라: 플레이어 중심
  const camX = Math.round(p.x * T - RD_VIEW_W / 2);
  const camY = Math.round(p.y * T - RD_VIEW_H / 2);

  ctx.fillStyle = '#0b0c14';
  ctx.fillRect(0, 0, RD_VIEW_W, RD_VIEW_H);

  const startTx = Math.max(0, Math.floor(camX / T) - 1);
  const endTx = Math.min(RD_MAP_W - 1, Math.ceil((camX + RD_VIEW_W) / T) + 1);
  const startTy = Math.max(0, Math.floor(camY / T) - 1);
  const endTy = Math.min(RD_MAP_H - 1, Math.ceil((camY + RD_VIEW_H) / T) + 1);

  const bossRoom = realDungeon.rooms.find(r => r.type === 'boss');

  // 1. 타일맵 그리기 (바람의 나라 2.5D 탑뷰 석재 벽 + 바닥 타일)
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
          // 앞면 석벽 (바람의 나라 입체감)
          ctx.fillStyle = theme.wallFace;
          ctx.fillRect(sx, sy + 8, T, T - 8);
          ctx.fillStyle = theme.wallTrim;
          ctx.fillRect(sx, sy + 8, T, 2);
          // 벽돌 줄눈
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fillRect(sx, sy + 16, T, 1);
          ctx.fillRect(sx + ((tx % 2) ? 10 : 4), sy + 10, 1, 6);
          ctx.fillRect(sx + ((tx % 2) ? 4 : 16), sy + 17, 1, 7);
        } else {
          // 상단 돌 경계선
          ctx.fillStyle = 'rgba(255,255,255,0.04)';
          ctx.fillRect(sx + 1, sy + 1, T - 2, 1);
        }
        continue;
      }

      // 바닥 / 통로 / 문 / 계단
      const inBoss = bossRoom && tx >= bossRoom.x && tx < bossRoom.x + bossRoom.w && ty >= bossRoom.y && ty < bossRoom.y + bossRoom.h;
      if (tile === RD_TILE.CORRIDOR) {
        ctx.fillStyle = theme.corridor;
      } else if (inBoss) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? theme.bossFloor : theme.floorB;
      } else {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? theme.floorA : theme.floorB;
      }
      ctx.fillRect(sx, sy, T, T);

      // 석판 도트 디테일
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(sx, sy + T - 1, T, 1);
      ctx.fillRect(sx + T - 1, sy, 1, T);
      if ((tx * 7 + ty * 13) % 5 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fillRect(sx + 4, sy + 5, 4, 2);
      }

      // 문턱
      if (tile === RD_TILE.DOOR) {
        ctx.fillStyle = '#7c4d2b';
        ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
        ctx.fillStyle = '#a46b3e';
        ctx.fillRect(sx + 4, sy + 4, T - 8, T - 8);
        ctx.fillStyle = '#2d1b0e';
        ctx.fillRect(sx + 6, sy + 6, T - 12, T - 12);
      }

      // 다음 층 계단
      if (tile === RD_TILE.STAIRS) {
        ctx.fillStyle = realDungeon.stairsUnlocked ? '#b45309' : '#374151';
        ctx.fillRect(sx + 2, sy + 2, T - 4, T - 4);
        for (let step = 0; step < 4; step++) {
          ctx.fillStyle = realDungeon.stairsUnlocked
            ? (step % 2 === 0 ? '#fbbf24' : '#f59e0b')
            : (step % 2 === 0 ? '#6b7280' : '#4b5563');
          ctx.fillRect(sx + 4 + step * 2, sy + 4 + step * 4, T - 8 - step * 2, 3);
        }
        if (!realDungeon.stairsUnlocked) {
          // 봉인 격자
          ctx.fillStyle = '#c084fc';
          ctx.fillRect(sx + 3, sy + 11, T - 6, 2);
        }
      }
    }
  }

  // 2. 벽 횃불 & 불빛
  const flicker = Math.sin(realDungeon.animTime * 14) * 1.5;
  for (const t of realDungeon.torches) {
    const sx = t.x * T - camX + T / 2;
    const sy = t.y * T - camY + 15;
    if (sx < -40 || sx > RD_VIEW_W + 40 || sy < -40 || sy > RD_VIEW_H + 40) continue;

    // 따뜻한 반경 빛
    const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34 + flicker);
    grad.addColorStop(0, 'rgba(255, 190, 80, 0.32)');
    grad.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(sx - 38, sy - 38, 76, 76);

    // 횃불 도트
    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx - 2, sy, 4, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - 3, sy - 4, 6, 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 2, sy - 5 + (flicker > 0 ? -1 : 0), 4, 3);
  }

  // 3. 보물 상자 & 치유의 샘
  for (const c of realDungeon.chests) {
    const sx = Math.round(c.x * T - camX);
    const sy = Math.round(c.y * T - camY);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(sx - 8, sy + 4, 16, 4);
    ctx.fillStyle = c.opened ? '#5c4033' : '#92400e';
    ctx.fillRect(sx - 8, sy - 6, 16, 11);
    ctx.fillStyle = c.opened ? '#3f2a1d' : '#f59e0b';
    ctx.fillRect(sx - 8, sy - 6, 16, 3);
    ctx.fillRect(sx - 2, sy - 3, 4, 4);
  }

  for (const f of realDungeon.fountains) {
    const sx = Math.round(f.x * T - camX);
    const sy = Math.round(f.y * T - camY);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(sx - 9, sy - 7, 18, 14);
    ctx.fillStyle = f.used ? '#334155' : '#38bdf8';
    ctx.fillRect(sx - 6, sy - 4, 12, 8);
    if (!f.used) {
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(sx - 2, sy - 2 + Math.round(Math.sin(realDungeon.animTime * 6)), 4, 3);
    }
  }

  // 4. Y-정렬 엔티티 (플레이어 + 몬스터)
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

  // 5. 검기 베기 이펙트
  for (const s of realDungeon.slashes) {
    const sx = Math.round(s.x * T - camX);
    const sy = Math.round(s.y * T - camY);
    const alpha = Math.max(0, s.life / s.maxLife);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.strokeStyle = s.isSkill ? `rgba(116, 192, 252, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = s.isSkill ? 4 : 3;
    ctx.beginPath();
    if (s.isSkill) {
      ctx.arc(0, 0, 26 + (1 - alpha) * 14, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, 17, s.angle - 1.05, s.angle + 1.05);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 6. 데미지 / 보상 플로팅 텍스트
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  for (const f of realDungeon.floats) {
    const sx = Math.round(f.x * T - camX);
    const sy = Math.round(f.y * T - camY);
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillText(f.text, sx + 1, sy + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, sx, sy);
  }

  // 7. 미탐험 타일 어둡게 비네트 처리 (분위기 강화)
  const vig = ctx.createRadialGradient(
    RD_VIEW_W / 2, RD_VIEW_H / 2, 55,
    RD_VIEW_W / 2, RD_VIEW_H / 2, 200
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,6,12,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, RD_VIEW_W, RD_VIEW_H);
}

function drawTopDownPlayer(ctx, sx, sy) {
  const p = realDungeon.player;
  const pal = RD_CLASS_PALETTE[currentPet?.appearance] || RD_CLASS_PALETTE.crimson;
  const bob = p.moving ? Math.round(Math.sin(p.walkPhase) * 1.5) : 0;

  // 그림자
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(sx - 6, sy + 5, 12, 4);

  const flash = p.hitFlash > 0;

  // 망토
  ctx.fillStyle = flash ? '#ffffff' : pal.cape;
  ctx.fillRect(sx - 6, sy - 4 + bob, 12, 10);

  // 갑옷/몸통
  ctx.fillStyle = flash ? '#ffffff' : pal.armor;
  ctx.fillRect(sx - 5, sy - 3 + bob, 10, 8);
  ctx.fillStyle = flash ? '#ffffff' : pal.trim;
  ctx.fillRect(sx - 5, sy + 1 + bob, 10, 2);

  // 발 (걷기 애니메이션)
  const step = p.moving ? Math.round(Math.sin(p.walkPhase) * 2) : 0;
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(sx - 4, sy + 5 + (step > 0 ? -1 : 0), 3, 3);
  ctx.fillRect(sx + 1, sy + 5 + (step < 0 ? -1 : 0), 3, 3);

  // 머리 & 머리카락
  ctx.fillStyle = flash ? '#ffffff' : '#fde68a';
  ctx.fillRect(sx - 4, sy - 11 + bob, 8, 7);
  ctx.fillStyle = flash ? '#ffffff' : pal.hair;
  ctx.fillRect(sx - 5, sy - 13 + bob, 10, 4);
  if (p.dir === 'up') {
    ctx.fillRect(sx - 5, sy - 10 + bob, 10, 5);
  } else {
    // 눈
    ctx.fillStyle = '#111827';
    if (p.dir === 'left') {
      ctx.fillRect(sx - 3, sy - 8 + bob, 2, 2);
    } else if (p.dir === 'right') {
      ctx.fillRect(sx + 1, sy - 8 + bob, 2, 2);
    } else {
      ctx.fillRect(sx - 3, sy - 8 + bob, 2, 2);
      ctx.fillRect(sx + 1, sy - 8 + bob, 2, 2);
    }
  }

  // 검 (방향 & 공격 모션 반영)
  ctx.fillStyle = pal.blade;
  const swing = p.attackTimer > 0 ? 4 : 0;
  if (p.dir === 'right') ctx.fillRect(sx + 5, sy - 2 + bob, 7 + swing, 3);
  else if (p.dir === 'left') ctx.fillRect(sx - 12 - swing, sy - 2 + bob, 7 + swing, 3);
  else if (p.dir === 'up') ctx.fillRect(sx + 4, sy - 13 - swing, 3, 9 + swing);
  else ctx.fillRect(sx + 5, sy - 1 + bob, 3, 8 + swing);
}

function drawTopDownMonster(ctx, m, sx, sy) {
  const scale = m.isBoss ? 1.45 : 1;
  const w = Math.round(14 * scale);
  const h = Math.round(14 * scale);
  const bob = Math.round(Math.sin(realDungeon.animTime * 6 + m.x) * 1.2);
  const flash = m.hitFlash > 0;

  // 그림자
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(sx - w / 2, sy + Math.round(4 * scale), w, 4);

  if (m.kind === 'slime') {
    ctx.fillStyle = flash ? '#ffffff' : '#20c997';
    ctx.fillRect(sx - 6, sy - 5 + bob, 12, 9);
    ctx.fillRect(sx - 4, sy - 7 + bob, 8, 2);
    ctx.fillStyle = '#0b7285';
    ctx.fillRect(sx - 3, sy - 2 + bob, 2, 2);
    ctx.fillRect(sx + 1, sy - 2 + bob, 2, 2);
  } else if (m.kind === 'skeleton' || m.kind === 'boss_skeleton') {
    ctx.fillStyle = flash ? '#ffffff' : '#f1f3f5';
    ctx.fillRect(sx - Math.round(5 * scale), sy - Math.round(11 * scale) + bob, Math.round(10 * scale), Math.round(8 * scale));
    ctx.fillStyle = '#212529';
    ctx.fillRect(sx - Math.round(3 * scale), sy - Math.round(8 * scale) + bob, 2, 2);
    ctx.fillRect(sx + Math.round(1 * scale), sy - Math.round(8 * scale) + bob, 2, 2);
    ctx.fillStyle = flash ? '#ffffff' : '#adb5bd';
    ctx.fillRect(sx - Math.round(4 * scale), sy - Math.round(3 * scale) + bob, Math.round(8 * scale), Math.round(7 * scale));
    if (m.isBoss) {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(sx - 6, sy - Math.round(14 * scale) + bob, 12, 3);
    }
  } else if (m.kind === 'goblin') {
    ctx.fillStyle = flash ? '#ffffff' : '#40c057';
    ctx.fillRect(sx - 5, sy - 10 + bob, 10, 7);
    ctx.fillStyle = '#e03131';
    ctx.fillRect(sx - 5, sy - 11 + bob, 10, 2);
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(sx - 4, sy - 3 + bob, 8, 7);
    ctx.fillStyle = '#111827';
    ctx.fillRect(sx - 3, sy - 7 + bob, 2, 2);
    ctx.fillRect(sx + 1, sy - 7 + bob, 2, 2);
  } else if (m.kind === 'dark_knight' || m.kind === 'boss_abyss') {
    ctx.fillStyle = flash ? '#ffffff' : (m.isBoss ? '#581c87' : '#343a40');
    ctx.fillRect(sx - Math.round(6 * scale), sy - Math.round(11 * scale) + bob, Math.round(12 * scale), Math.round(15 * scale));
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(sx - 3, sy - Math.round(8 * scale) + bob, 6, 2);
    if (m.isBoss) {
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(sx - 8, sy - Math.round(14 * scale) + bob, 3, 5);
      ctx.fillRect(sx + 5, sy - Math.round(14 * scale) + bob, 3, 5);
    }
  } else {
    // imp / boss_minotaur
    ctx.fillStyle = flash ? '#ffffff' : (m.kind === 'boss_minotaur' ? '#7c2d12' : '#c92a2a');
    ctx.fillRect(sx - Math.round(6 * scale), sy - Math.round(11 * scale) + bob, Math.round(12 * scale), Math.round(15 * scale));
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(sx - Math.round(7 * scale), sy - Math.round(14 * scale) + bob, 3, 4);
    ctx.fillRect(sx + Math.round(4 * scale), sy - Math.round(14 * scale) + bob, 3, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(sx - 3, sy - Math.round(8 * scale) + bob, 2, 2);
    ctx.fillRect(sx + 1, sy - Math.round(8 * scale) + bob, 2, 2);
  }

  // HP 바
  const barW = m.isBoss ? 28 : 16;
  const barY = sy - Math.round(16 * scale) + bob;
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(sx - barW / 2 - 1, barY - 1, barW + 2, 4);
  ctx.fillStyle = m.isBoss ? '#c084fc' : '#fa5252';
  const pct = Math.max(0, m.hp / m.maxHp);
  ctx.fillRect(sx - barW / 2, barY, Math.round(barW * pct), 2);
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

  // D&D 블루프린트/격자 배경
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

  // 탐험된 통로 & 방 타일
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

  // 탐험된 4각형 룸 외곽선 강조 (D&D 룸 테두리)
  for (const r of realDungeon.rooms) {
    if (!r.visited) continue;
    const rx = offX + r.x * cell;
    const ry = offY + r.y * cell;
    const rw = r.w * cell;
    const rh = r.h * cell;

    ctx.strokeStyle = r.type === 'boss'
      ? '#f472b6'
      : r.type === 'treasure'
        ? '#fbbf24'
        : r.type === 'fountain'
          ? '#38bdf8'
          : '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);
  }

  // 보물 상자 마커
  for (const c of realDungeon.chests) {
    if (c.opened) continue;
    const tx = Math.floor(c.x), ty = Math.floor(c.y);
    if (!realDungeon.explored[ty]?.[tx]) continue;
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(offX + c.x * cell - 2.5, offY + c.y * cell - 2.5, 5, 5);
  }

  // 치유의 샘 마커
  for (const f of realDungeon.fountains) {
    if (f.used) continue;
    const tx = Math.floor(f.x), ty = Math.floor(f.y);
    if (!realDungeon.explored[ty]?.[tx]) continue;
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(offX + f.x * cell - 2.5, offY + f.y * cell - 2.5, 5, 5);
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

  // 플레이어 현재 위치 (깜빡이는 시안/화이트 점)
  const px = offX + realDungeon.player.x * cell;
  const py = offY + realDungeon.player.y * cell;
  ctx.fillStyle = Math.sin(realDungeon.animTime * 8) > 0 ? '#38bdf8' : '#ffffff';
  ctx.fillRect(px - 3, py - 3, 6, 6);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1;
  ctx.strokeRect(px - 3, py - 3, 6, 6);

  // 탐험률 HUD 갱신
  const visitedCount = realDungeon.rooms.filter(r => r.visited).length;
  const mapInfo = document.getElementById('rd-map-status');
  if (mapInfo) {
    mapInfo.textContent = `방 ${visitedCount}/${realDungeon.rooms.length} · ` +
      (realDungeon.bossDefeated ? '✅ 계단 개방' : '💀 보스 탐색 중');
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

  // 키보드 지원 (WASD / 방향키 / Space·Z 공격 / X 검기 / C 포션)
  window.addEventListener('keydown', e => {
    if (!realDungeon.active) return;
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
