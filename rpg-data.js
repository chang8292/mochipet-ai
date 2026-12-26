// ==================== 시즌1 리니지M 기반 스탯·전투 계산식 & 환영의 숲 던전 데이터 ====================

const MAX_LEVEL = 60;

// 기본 캐릭터 RPG 상태 생성 (Supabase metadata에 저장)
function createDefaultRpgMeta() {
  return {
    lv: 1,
    exp: 0,
    statPoints: 0,
    str: 12,
    dex: 10,
    hp: 136,
    mp: 60,
    gold: 50,
    inventory: {
      meat: 3,      // 생필품 고기 (초기 지급 3개, 이후 사냥/구매로 수급)
      leather: 0,   // 가죽 (판매용 재화)
      firewood: 2,  // 땔감 (휴식 시 빠른 대폭 회복)
      potion: 1,    // 회복 포션
    },
    unlockedStage: 1,
  };
}

// 기존 데이터와 안전하게 병합
function normalizeRpgMeta(rawMeta) {
  const def = createDefaultRpgMeta();
  const m = (rawMeta && typeof rawMeta === 'object') ? rawMeta : {};
  const inv = (m.inventory && typeof m.inventory === 'object') ? m.inventory : {};
  const lv = Math.max(1, Math.min(MAX_LEVEL, Number(m.lv || m.swordLv || 1)));
  const str = Number(m.str) || def.str;
  const dex = Number(m.dex) || def.dex;
  const derived = computeDerivedStats({ lv, str, dex });
  return {
    lv,
    exp: Math.max(0, Number(m.exp ?? m.swordExp ?? 0)),
    statPoints: Math.max(0, Number(m.statPoints) || 0),
    str,
    dex,
    hp: Math.min(derived.maxHp, Math.max(1, Number(m.hp ?? derived.maxHp))),
    mp: Math.min(derived.maxMp, Math.max(0, Number(m.mp ?? derived.maxMp))),
    gold: Math.max(0, Number(m.gold ?? def.gold)),
    inventory: {
      meat: Math.max(0, Number(inv.meat ?? def.inventory.meat)),
      leather: Math.max(0, Number(inv.leather ?? def.inventory.leather)),
      firewood: Math.max(0, Number(inv.firewood ?? def.inventory.firewood)),
      potion: Math.max(0, Number(inv.potion ?? def.inventory.potion)),
    },
    unlockedStage: Math.max(1, Math.min(4, Number(m.unlockedStage) || 1)),
  };
}

// 레벨업 필요 경험치 (Lv.1~60 시즌1 곡선)
function getRequiredExp(lv) {
  if (lv >= MAX_LEVEL) return 999999;
  return Math.floor(60 + (lv - 1) * 38 + Math.pow(lv - 1, 2) * 6);
}

// 리니지M 스타일 파생 스탯 계산식
function computeDerivedStats(rpg) {
  const lv = rpg.lv || 1;
  const str = rpg.str || 12;
  const dex = rpg.dex || 10;

  // 체력(HP) / 내공(MP)
  const maxHp = 100 + (lv - 1) * 20 + str * 3;
  const maxMp = 40 + (lv - 1) * 8 + dex * 2;

  // 근거리 대미지 (STR/2 + 레벨 보정 + 기본 무기)
  const atkMin = 6 + Math.floor(str * 0.55) + Math.floor(lv * 0.6);
  const atkMax = 11 + Math.floor(str * 0.9) + Math.floor(lv * 0.9);

  // 명중 (레벨 + STR*0.8 + DEX*0.5 + 기본 8)
  const hit = lv + Math.floor(str * 0.8) + Math.floor(dex * 0.5) + 8;

  // 회피 / 방어 (DEX 기반)
  const evade = Math.floor(lv * 0.5) + Math.floor(dex * 0.7) + 4;
  const def = Math.floor(lv * 0.4) + Math.floor(dex * 0.35);

  // 치명타율 (민첩 기반)
  const critRate = Math.min(45, 6 + Math.floor(dex * 0.65));

  return { maxHp, maxMp, atkMin, atkMax, hit, evade, def, critRate };
}

// 리니지M 명중률 공식: 기본 55% + (공격자 명중 - 대상 회피) * 5% (최소 15%, 최대 95%)
function calcHitChance(attackerHit, targetEvade) {
  return Math.max(15, Math.min(95, 55 + (attackerHit - targetEvade) * 5));
}

// ==================== 환영의 숲 (1~4단계, 권장 Lv.1~20) ====================
// 강함 순서: 토끼 -> 사슴 -> 멧돼지 -> 늑대 -> 호랑이
const MONSTERS = {
  rabbit: {
    id: 'rabbit',
    name: '숲토끼',
    lv: 2,
    maxHp: 38,
    atk: 6,
    hit: 14,
    evade: 12,
    exp: 22,
    gold: [5, 10],
    drops: { meat: 0.75, leather: 0.55, firewood: 0.45 },
    color: '#f8f9fa',
    accent: '#faa2c1',
  },
  deer: {
    id: 'deer',
    name: '숲사슴',
    lv: 6,
    maxHp: 72,
    atk: 11,
    hit: 18,
    evade: 16,
    exp: 42,
    gold: [10, 18],
    drops: { meat: 0.8, leather: 0.75, firewood: 0.5 },
    color: '#c68b59',
    accent: '#8d5524',
  },
  boar: {
    id: 'boar',
    name: '들멧돼지',
    lv: 11,
    maxHp: 125,
    atk: 17,
    hit: 23,
    evade: 20,
    exp: 72,
    gold: [16, 28],
    drops: { meat: 0.85, leather: 0.8, firewood: 0.55 },
    color: '#795548',
    accent: '#4e342e',
  },
  wolf: {
    id: 'wolf',
    name: '회색늑대',
    lv: 15,
    maxHp: 185,
    atk: 24,
    hit: 28,
    evade: 25,
    exp: 110,
    gold: [24, 40],
    drops: { meat: 0.75, leather: 0.9, firewood: 0.6 },
    color: '#868e96',
    accent: '#495057',
  },
  tiger: {
    id: 'tiger',
    name: '숲호랑이',
    lv: 20,
    maxHp: 280,
    atk: 34,
    hit: 34,
    evade: 30,
    exp: 175,
    gold: [40, 65],
    drops: { meat: 0.9, leather: 1.0, firewood: 0.7 },
    color: '#f59f00',
    accent: '#212529',
  },
};

const FOREST_STAGES = [
  {
    stage: 1,
    name: '환영의 숲 1단계 (초입)',
    reqLv: 'Lv.1~5',
    minLv: 1,
    waves: 5,
    pool: ['rabbit', 'rabbit', 'deer'],
    boss: 'deer',
  },
  {
    stage: 2,
    name: '환영의 숲 2단계 (깊은 숲)',
    reqLv: 'Lv.6~10',
    minLv: 6,
    waves: 5,
    pool: ['deer', 'boar', 'boar'],
    boss: 'boar',
  },
  {
    stage: 3,
    name: '환영의 숲 3단계 (안개 숲)',
    reqLv: 'Lv.11~15',
    minLv: 11,
    waves: 5,
    pool: ['boar', 'wolf', 'wolf'],
    boss: 'wolf',
  },
  {
    stage: 4,
    name: '환영의 숲 4단계 (영역의 끝)',
    reqLv: 'Lv.16~20',
    minLv: 16,
    waves: 5,
    pool: ['wolf', 'wolf', 'tiger'],
    boss: 'tiger',
  },
];

// 상점 가격표
const SHOP_PRICES = {
  sellLeather: 18,
  sellMeat: 12,
  buyMeat: 20,
  buyFirewood: 15,
  buyPotion: 35,
};

// 임시 도트 스타일 몬스터 SVG 렌더러 (나노바나나 한도 해제 전 깔끔한 픽셀 느낌)
function renderPixelMonsterSVG(monsterId) {
  const m = MONSTERS[monsterId] || MONSTERS.rabbit;
  if (monsterId === 'rabbit') {
    return `
      <svg viewBox="0 0 32 32" class="pixel-art monster-svg" shape-rendering="crispEdges">
        <rect x="9" y="3" width="4" height="9" fill="#181425"/>
        <rect x="10" y="4" width="2" height="7" fill="${m.color}"/>
        <rect x="11" y="5" width="1" height="5" fill="${m.accent}"/>
        <rect x="17" y="3" width="4" height="9" fill="#181425"/>
        <rect x="18" y="4" width="2" height="7" fill="${m.color}"/>
        <rect x="19" y="5" width="1" height="5" fill="${m.accent}"/>
        <rect x="7" y="11" width="17" height="14" fill="#181425"/>
        <rect x="8" y="12" width="15" height="12" fill="${m.color}"/>
        <rect x="10" y="15" width="2" height="3" fill="#e03131"/>
        <rect x="16" y="15" width="2" height="3" fill="#e03131"/>
        <rect x="13" y="18" width="2" height="1" fill="${m.accent}"/>
        <rect x="23" y="19" width="4" height="4" fill="#181425"/>
        <rect x="24" y="20" width="2" height="2" fill="#ffffff"/>
        <rect x="9" y="24" width="4" height="3" fill="#181425"/>
        <rect x="18" y="24" width="4" height="3" fill="#181425"/>
      </svg>`;
  }
  if (monsterId === 'deer') {
    return `
      <svg viewBox="0 0 32 32" class="pixel-art monster-svg" shape-rendering="crispEdges">
        <rect x="7" y="2" width="2" height="7" fill="#5c3d2e"/>
        <rect x="5" y="4" width="2" height="2" fill="#5c3d2e"/>
        <rect x="14" y="2" width="2" height="7" fill="#5c3d2e"/>
        <rect x="16" y="4" width="2" height="2" fill="#5c3d2e"/>
        <rect x="6" y="8" width="12" height="9" fill="#181425"/>
        <rect x="7" y="9" width="10" height="7" fill="${m.color}"/>
        <rect x="9" y="11" width="2" height="2" fill="#181425"/>
        <rect x="10" y="16" width="16" height="9" fill="#181425"/>
        <rect x="11" y="17" width="14" height="7" fill="${m.color}"/>
        <rect x="15" y="18" width="2" height="2" fill="#fff3bf"/>
        <rect x="20" y="19" width="2" height="2" fill="#fff3bf"/>
        <rect x="11" y="24" width="3" height="6" fill="#181425"/>
        <rect x="21" y="24" width="3" height="6" fill="#181425"/>
      </svg>`;
  }
  if (monsterId === 'boar') {
    return `
      <svg viewBox="0 0 32 32" class="pixel-art monster-svg" shape-rendering="crispEdges">
        <rect x="5" y="11" width="22" height="14" fill="#181425"/>
        <rect x="6" y="12" width="20" height="12" fill="${m.color}"/>
        <rect x="7" y="9" width="16" height="3" fill="${m.accent}"/>
        <rect x="3" y="16" width="4" height="5" fill="#e599f7"/>
        <rect x="4" y="19" width="2" height="3" fill="#ffffff"/>
        <rect x="9" y="15" width="3" height="2" fill="#ff6b6b"/>
        <rect x="8" y="24" width="4" height="4" fill="#181425"/>
        <rect x="20" y="24" width="4" height="4" fill="#181425"/>
      </svg>`;
  }
  if (monsterId === 'wolf') {
    return `
      <svg viewBox="0 0 32 32" class="pixel-art monster-svg" shape-rendering="crispEdges">
        <rect x="7" y="5" width="4" height="5" fill="#181425"/>
        <rect x="14" y="5" width="4" height="5" fill="#181425"/>
        <rect x="5" y="9" width="14" height="10" fill="#181425"/>
        <rect x="6" y="10" width="12" height="8" fill="${m.color}"/>
        <rect x="8" y="12" width="2" height="2" fill="#fcc419"/>
        <rect x="13" y="12" width="2" height="2" fill="#fcc419"/>
        <rect x="11" y="16" width="16" height="9" fill="#181425"/>
        <rect x="12" y="17" width="14" height="7" fill="${m.accent}"/>
        <rect x="25" y="13" width="5" height="6" fill="${m.color}"/>
        <rect x="12" y="24" width="3" height="6" fill="#181425"/>
        <rect x="22" y="24" width="3" height="6" fill="#181425"/>
      </svg>`;
  }
  // tiger
  return `
    <svg viewBox="0 0 32 32" class="pixel-art monster-svg" shape-rendering="crispEdges">
      <rect x="5" y="6" width="15" height="12" fill="#181425"/>
      <rect x="6" y="7" width="13" height="10" fill="${m.color}"/>
      <rect x="8" y="7" width="2" height="4" fill="#181425"/>
      <rect x="14" y="7" width="2" height="4" fill="#181425"/>
      <rect x="8" y="11" width="2" height="2" fill="#ff6b6b"/>
      <rect x="14" y="11" width="2" height="2" fill="#ff6b6b"/>
      <rect x="9" y="14" width="6" height="3" fill="#ffffff"/>
      <rect x="11" y="16" width="17" height="10" fill="#181425"/>
      <rect x="12" y="17" width="15" height="8" fill="${m.color}"/>
      <rect x="16" y="17" width="2" height="5" fill="#181425"/>
      <rect x="21" y="17" width="2" height="5" fill="#181425"/>
      <rect x="26" y="11" width="4" height="7" fill="${m.color}"/>
      <rect x="12" y="25" width="4" height="5" fill="#181425"/>
      <rect x="22" y="25" width="4" height="5" fill="#181425"/>
    </svg>`;
}
