// ==================== Supabase 설정 ====================
const SUPABASE_URL = 'https://okkzybrluxbkygifjjuv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PyyAASBiPrg8nqu32G_sKA_tacjxe8I';
const EDGE_CHAT_URL = `${SUPABASE_URL}/functions/v1/mochipet-chat`;
const EDGE_ILLUST_URL = `${SUPABASE_URL}/functions/v1/mochipet-illustrate`;

const LOCAL_ROOM_KEY = 'mochipet_room_code';
const LOCAL_AI_KEY = 'mochipet_gemini_key';
const LOCAL_MODEL_KEY = 'mochipet_gemini_model';

// ==================== 상수 (나노바나나 순수 프레임 도트 검사키우기) ====================
const SWORD_CLASSES = [
  {
    id: 'crimson',
    label: '홍련 검사',
    img: './assets/sword_crimson_shy1.png',
    poses: {
      idle: [
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy1.png',
        './assets/sword_crimson_shy3.png',
      ],
      walk: [
        './assets/sword_crimson_w1.png',
        './assets/sword_crimson_w2.png',
        './assets/sword_crimson_w3.png',
        './assets/sword_crimson_w4.png',
      ],
      talk:   ['./assets/sword_crimson_talk.png'],
      happy:  ['./assets/sword_crimson_happy.png'],
      sad:    ['./assets/sword_crimson_sad.png'],
      attack: [
        './assets/sword_crimson_windup.png',
        './assets/sword_crimson_attack.png',
        './assets/sword_crimson.png',
      ],
      hit:    ['./assets/sword_crimson_hit.png'],
    },
  },
  { id: 'azure',  label: '청풍 기사',  img: './assets/sword_azure.png' },
  { id: 'golden', label: '황금 성검사', img: './assets/sword_golden.png' },
  { id: 'shadow', label: '흑야 검사',  img: './assets/sword_shadow.png' },
];

(function preloadSprites() {
  const urls = new Set([
    './assets/prop_dummy.png',
    './assets/bg_forest.jpg',
    './assets/mon_rabbit.png',
    './assets/mon_deer.png',
    './assets/mon_boar.png',
    './assets/mon_wolf.png',
    './assets/mon_tiger.png',
  ]);
  SWORD_CLASSES.forEach(c => {
    urls.add(c.img);
    if (c.poses) Object.values(c.poses).flat().forEach(u => urls.add(u));
  });
  urls.forEach(u => { const i = new Image(); i.src = u; });
})();

const PERSONALITY_PRESETS = [
  {
    id: 'hotblood',
    label: '🔥 열혈 수련생',
    short: '열혈 수련생',
    prompt: '사부님을 존경하며 최강의 검사를 꿈꾸는 열정 넘치고 씩씩한 성격! 기합 소리와 활기찬 말투를 자주 쓴다.'
  },
  {
    id: 'tsundere',
    label: '😎 시크 천재검사',
    short: '시크 천재검사',
    prompt: '겉으로는 무뚝뚝하고 쿨한 척("흥, 이 정도쯤이야")하지만 속으로는 사부님에게 인정받고 싶어하고 칭찬받으면 수줍어하는 성격.'
  },
  {
    id: 'noble',
    label: '✨ 허당 귀족검사',
    short: '허당 귀족검사',
    prompt: '우아하고 품위 있는 존댓말을 쓰며 자신감이 넘치지만 가끔 엉뚱하고 귀여운 실수를 하는 매력적인 성격.'
  },
  {
    id: 'wanderer',
    label: '🍃 느긋한 방랑검사',
    short: '방랑검사',
    prompt: '바람처럼 여유롭고 느긋한 말투를 쓰며, 격한 수련보다는 모닥불 앞 휴식과 맛있는 식사를 좋아하는 자유로운 성격.'
  }
];

const TRAINS = [
  { id: 'dummy', icon: '⚔️', name: '허수아비 베기', exp: 14, happy: 8, energy: -10, hunger: -6 },
  { id: 'spar',  icon: '🥊', name: '실전 대련',     exp: 22, happy: 12, energy: -14, hunger: -8 },
];

const MOTION_PREVIEWS = [
  { id: 'idle',   icon: '🧍', name: '아이들' },
  { id: 'walk',   icon: '🚶', name: '걷기' },
  { id: 'talk',   icon: '💬', name: '대화' },
  { id: 'happy',  icon: '😆', name: '기쁨' },
  { id: 'sad',    icon: '😢', name: '슬픔' },
  { id: 'attack', icon: '⚔️', name: '공격' },
  { id: 'hit',    icon: '💥', name: '피격' },
];

const EMOTION_META = {
  happy:     { label: '😊 기분 좋음', emote: '😊', emoji: '✨', count: 4, duration: 2800, poseKey: 'happy' },
  excited:   { label: '🤩 기세 등등!', emote: '🤩', emoji: '⚔️', count: 5, duration: 3000, poseKey: 'happy' },
  love:      { label: '💕 사부님 최고', emote: '💕', emoji: '💖', count: 5, duration: 3000, poseKey: 'happy' },
  sad:       { label: '😢 슬퍼해요', emote: '💧', emoji: '💧', count: 4, duration: 3400, poseKey: 'sad' },
  angry:     { label: '😤 발끈함!', emote: '💢', emoji: '💢', count: 4, duration: 2800, poseKey: 'hit' },
  surprised: { label: '😲 깜짝 놀람!', emote: '❗', emoji: '❗', count: 4, duration: 2600, poseKey: 'hit' },
  shy:       { label: '🌸 부끄러워요', emote: '🌸', emoji: '🌸', count: 5, duration: 3000, poseKey: 'idle' },
  curious:   { label: '🤔 궁금해요', emote: '❓', emoji: '❓', count: 3, duration: 2600, poseKey: 'talk' },
  sleepy:    { label: '😴 졸려요', emote: '💤', emoji: '💤', count: 4, duration: 3200, poseKey: 'sad' },
  hungry:    { label: '🤤 배고파요', emote: '🍖', emoji: '🍖', count: 3, duration: 3000, poseKey: 'sad' },
  talk:      { label: '💬 대화 중', emote: '💬', emoji: '',   count: 0, duration: 1500, poseKey: 'talk' },
  attack:    { label: '⚔️ 검술 공격!', emote: '⚔️', emoji: '✨', count: 4, duration: 900, poseKey: 'attack' },
  slash:     { label: '⚔️ 검술 공격!', emote: '⚔️', emoji: '✨', count: 4, duration: 900, poseKey: 'attack' },
  hit:       { label: '💥 피격!', emote: '💥', emoji: '💢', count: 3, duration: 900, poseKey: 'hit' },
  eating:    { label: '🍖 식사 중', emote: '😋', emoji: '✨', count: 3, duration: 1400, poseKey: 'happy' },
  walk:      { label: '🚶 이동 중', emote: '', emoji: '', count: 0, duration: 0, poseKey: 'walk' },
  idle:      { label: '⚔️ 수련 대기', emote: '', emoji: '', count: 0, duration: 0, poseKey: 'idle' },
};

// ==================== 앱 상태 ====================
let setupDraft = {
  appearance: 'crimson',
  traitId: 'hotblood',
  traitLabel: '열혈 수련생',
  personality: PERSONALITY_PRESETS[0].prompt,
};

let currentPet = null;
let rpg = createDefaultRpgMeta();
let messages = [];
let aiMode = 'demo';
let serverHasKey = false;
let currentExpression = 'idle';
let activeDockMenu = null;
let isBusy = false;
let resetExprTimer = null;
let toastTimer = null;
let talkStepTimer = null;
let attackFrameTimers = [];

// 수련장 이동 & 순수 프레임 엔진 상태
let petX = 44;
let facingRight = false;
let isWalking = false;
let walkStopTimer = null;
let roamInterval = null;
let frameTick = 0;
let forcedFrameIndex = null;

// ==================== 환영의 숲 던전 상태 ====================
let dungeon = {
  active: false,
  stage: 1,
  wave: 1,
  monster: null,
  monsterHp: 0,
  loot: { exp: 0, gold: 0, meat: 0, leather: 0, firewood: 0 },
  timers: [],
  timingActive: false,
  timingPos: 0,
  timingDir: 1,
  timingRaf: null,
  timingResolve: null,
};

function getClientApiKey() { return localStorage.getItem(LOCAL_AI_KEY) || ''; }
function getSelectedModel() { return localStorage.getItem(LOCAL_MODEL_KEY) || 'gemini-3.5-flash-lite'; }
function normalizeCode(code) { return String(code || '').trim().toLowerCase(); }
function clamp(v, min = 0, max = 100) { return Math.max(min, Math.min(max, Math.round(v))); }
function getClassObj(ap) { return SWORD_CLASSES.find(c => c.id === ap) || SWORD_CLASSES[0]; }
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

// ==================== 순수 프레임 도트 스프라이트 엔진 ====================
function resolveSpriteUrl(cls, expr, tick) {
  if (!cls.poses) return cls.img;
  const meta = EMOTION_META[expr] || EMOTION_META.idle;
  const key = meta.poseKey || 'idle';
  const frames = cls.poses[key] || cls.poses.idle;
  if (!frames || !frames.length) return cls.img;
  if (forcedFrameIndex !== null && key === 'attack') {
    return frames[Math.min(forcedFrameIndex, frames.length - 1)];
  }
  return frames[tick % frames.length];
}

function syncSpriteVisual() {
  const img = document.getElementById('pet-sprite-img');
  const wrap = document.getElementById('pet-sprite-wrap');
  if (!img || !wrap || !currentPet) return;

  const cls = getClassObj(currentPet.appearance);
  const activeExpr = isWalking ? 'walk' : currentExpression;
  const targetSrc = resolveSpriteUrl(cls, activeExpr, frameTick);
  if (img.getAttribute('data-src') !== targetSrc) {
    img.src = targetSrc;
    img.setAttribute('data-src', targetSrc);
  }

  const shouldFlip =
    activeExpr === 'hit' ||
    ((activeExpr === 'walk' || activeExpr === 'attack' || activeExpr === 'slash') && facingRight);
  img.classList.toggle('flip-x', shouldFlip);
  wrap.className = `pet-sprite-wrap pet-${activeExpr}`;
}

let loopCounter = 0;
setInterval(() => {
  loopCounter += 1;
  const setupImg = document.getElementById('setup-sprite-img');
  if (setupImg && !document.getElementById('setup-view').classList.contains('hidden')) {
    if (loopCounter % 2 === 0) {
      const cls = getClassObj(setupDraft.appearance);
      const src = resolveSpriteUrl(cls, 'idle', Math.floor(loopCounter / 2));
      if (setupImg.getAttribute('data-src') !== src) {
        setupImg.src = src;
        setupImg.setAttribute('data-src', src);
      }
    }
  }
  if (!currentPet || document.getElementById('game-view').classList.contains('hidden')) return;
  if (isWalking) {
    frameTick += 1;
    syncSpriteVisual();
  } else if (currentExpression === 'idle' && loopCounter % 2 === 0) {
    frameTick += 1;
    syncSpriteVisual();
  }
}, 200);

function movePetTo(targetPercent, showWalk = true) {
  const clamped = Math.max(18, Math.min(70, targetPercent));
  const mover = document.getElementById('pet-mover');
  if (!mover) return;

  const dist = Math.abs(clamped - petX);
  if (dist > 2) facingRight = clamped > petX;
  petX = clamped;

  const durationMs = Math.max(320, Math.min(1200, Math.round(dist * 22)));
  mover.style.transition = `left ${durationMs}ms linear`;
  mover.style.left = petX + '%';

  if (showWalk && dist > 2.5) {
    isWalking = true;
    frameTick = 0;
    syncSpriteVisual();
    clearTimeout(walkStopTimer);
    walkStopTimer = setTimeout(() => {
      isWalking = false;
      frameTick = 0;
      syncSpriteVisual();
    }, durationMs);
  } else {
    syncSpriteVisual();
  }
}

function startPlaygroundRoaming() {
  clearInterval(roamInterval);
  roamInterval = setInterval(() => {
    if (!currentPet || isBusy || dungeon.active || currentExpression !== 'idle') return;
    if (Math.random() < 0.45) {
      movePetTo(22 + Math.random() * 42, true);
    }
  }, 6200);
}

function spawnTapRipple(clientX, clientY) {
  const stage = document.getElementById('pet-stage');
  const layer = document.getElementById('tap-ripple-layer');
  if (!stage || !layer) return;
  const rect = stage.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'tap-ripple';
  el.style.left = (clientX - rect.left) + 'px';
  el.style.top = Math.max(rect.height * 0.65, clientY - rect.top) + 'px';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 600);
}

function spawnDamagePop(text, variant = '', leftPct = 71) {
  const layer = document.getElementById('tap-ripple-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'dmg-pop' + (variant ? ` ${variant}` : '');
  el.textContent = text;
  el.style.left = (leftPct + (Math.random() * 6 - 3)) + '%';
  el.style.bottom = '36%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function clearAttackTimers() {
  attackFrameTimers.forEach(t => clearTimeout(t));
  attackFrameTimers = [];
  forcedFrameIndex = null;
}

function playAttackComboVisual(onHitFrame) {
  clearAttackTimers();
  facingRight = true;
  isWalking = false;
  forcedFrameIndex = 0;
  setPetExpression('attack', 920);

  attackFrameTimers.push(setTimeout(() => {
    forcedFrameIndex = 1;
    syncSpriteVisual();
    const cls = getClassObj(currentPet.appearance);
    if (!cls.poses?.attack) {
      const slashFx = document.getElementById('slash-fx');
      slashFx.classList.remove('hidden');
      setTimeout(() => slashFx.classList.add('hidden'), 320);
    }
    if (onHitFrame) onHitFrame();
  }, 190));

  attackFrameTimers.push(setTimeout(() => {
    forcedFrameIndex = 2;
    syncSpriteVisual();
  }, 540));

  attackFrameTimers.push(setTimeout(() => {
    forcedFrameIndex = null;
  }, 900));
}

function triggerDummySlashVisual(includeCounterHit = false) {
  clearAttackTimers();
  const dist = Math.abs(57 - petX);
  const walkMs = dist > 2.5 ? Math.max(320, Math.min(1100, Math.round(dist * 22))) : 60;
  movePetTo(57, true);

  attackFrameTimers.push(setTimeout(() => {
    playAttackComboVisual(() => {
      const dummyBtn = document.getElementById('training-dummy');
      dummyBtn.classList.remove('hit');
      void dummyBtn.offsetWidth;
      dummyBtn.classList.add('hit');
      setTimeout(() => dummyBtn.classList.remove('hit'), 260);

      const derived = computeDerivedStats(rpg);
      const isCrit = Math.random() * 100 < derived.critRate;
      const base = randInt(derived.atkMin, derived.atkMax);
      const dmg = Math.round(base * (isCrit ? 1.65 : 1));
      spawnDamagePop(isCrit ? `CRIT ${dmg}!` : `${dmg}!`, isCrit ? 'crit' : '', 72);
      spawnParticles(isCrit ? '💥' : '✨', 3);
    });

    if (includeCounterHit) {
      attackFrameTimers.push(setTimeout(() => {
        forcedFrameIndex = null;
        setPetExpression('hit', 900);
        spawnDamagePop('-7!', 'crit', petX);
        spawnParticles('💥', 3);
      }, 780));
    }
  }, walkMs));
}

// ==================== RPG 경험치 / 레벨업 / 저장 ====================
function grantExp(amount) {
  if (rpg.lv >= MAX_LEVEL) return false;
  rpg.exp += amount;
  let leveledUp = false;
  while (rpg.lv < MAX_LEVEL && rpg.exp >= getRequiredExp(rpg.lv)) {
    rpg.exp -= getRequiredExp(rpg.lv);
    rpg.lv += 1;
    rpg.statPoints += 1;
    const d = computeDerivedStats(rpg);
    rpg.hp = d.maxHp;
    rpg.mp = d.maxMp;
    leveledUp = true;
  }
  if (rpg.lv >= MAX_LEVEL) rpg.exp = 0;
  if (leveledUp) {
    showToast(`🎉 LEVEL UP! Lv.${rpg.lv} (스탯 포인트 +1)`);
    spawnParticles('⭐', 6);
  }
  return leveledUp;
}

async function syncStatsPatch() {
  if (!currentPet) return;
  currentPet.metadata = rpg;
  try {
    await updatePetInDB(currentPet.id, {
      hunger: currentPet.hunger,
      happy: currentPet.happy,
      energy: currentPet.energy,
      metadata: rpg,
    });
  } catch (e) {
    console.warn('스탯 동기화 실패:', e);
  }
}

// ==================== 환영의 숲 벨트스크롤 자동 전투 + 타이밍 게이지 ====================
function clearDungeonTimers() {
  dungeon.timers.forEach(t => clearTimeout(t));
  dungeon.timers = [];
  stopTimingWindow(null);
}

function addDungeonTimer(fn, ms) {
  const id = setTimeout(fn, ms);
  dungeon.timers.push(id);
  return id;
}

function startDungeonStage(stageNum) {
  const cfg = FOREST_STAGES.find(s => s.stage === stageNum) || FOREST_STAGES[0];
  closeAllDockMenus();
  clearDungeonTimers();
  clearAttackTimers();

  if (rpg.hp <= 5) {
    showToast('체력이 부족해요! 고기를 먹거나 모닥불에서 휴식해 주세요.');
    return;
  }

  dungeon.active = true;
  dungeon.stage = cfg.stage;
  dungeon.wave = 1;
  dungeon.loot = { exp: 0, gold: 0, meat: 0, leather: 0, firewood: 0 };

  // UI 전환: 수련장 → 환영의 숲
  document.getElementById('stage-backdrop').classList.add('hidden');
  document.getElementById('forest-backdrop').classList.remove('hidden');
  document.getElementById('training-dummy').classList.add('hidden');
  document.getElementById('dungeon-clear-overlay').classList.add('hidden');
  document.getElementById('dungeon-progress-pill').classList.remove('hidden');
  document.getElementById('btn-retreat-dungeon').classList.remove('hidden');
  document.getElementById('room-code-pill').classList.add('hidden');

  // 검사 위치 왼쪽 전투 포지션으로 고정
  facingRight = true;
  petX = 28;
  const mover = document.getElementById('pet-mover');
  mover.style.transition = 'left 0.35s linear';
  mover.style.left = '28%';

  appendAndSyncMessage('system', `🌲 ${cfg.name} 입장! (벨트스크롤 자동 전투 시작)`);
  setSpeechBubble(`${cfg.name} 출발! 타이밍 맞춰 클릭하면 강해져요!`);

  runDungeonWave();
}

function exitDungeonToCamp(reasonMsg = '') {
  clearDungeonTimers();
  clearAttackTimers();
  dungeon.active = false;
  dungeon.monster = null;

  document.getElementById('forest-backdrop').classList.remove('scrolling');
  document.getElementById('forest-backdrop').classList.add('hidden');
  document.getElementById('stage-backdrop').classList.remove('hidden');
  document.getElementById('training-dummy').classList.remove('hidden');
  document.getElementById('monster-actor').classList.add('hidden');
  document.getElementById('timing-bar-wrap').classList.add('hidden');
  document.getElementById('dungeon-clear-overlay').classList.add('hidden');
  document.getElementById('dungeon-progress-pill').classList.add('hidden');
  document.getElementById('btn-retreat-dungeon').classList.add('hidden');
  document.getElementById('room-code-pill').classList.remove('hidden');

  isWalking = false;
  facingRight = false;
  movePetTo(44, false);
  setPetExpression('idle', 0);
  updateStatsUI();
  syncStatsPatch();

  if (reasonMsg) {
    setSpeechBubble(reasonMsg);
    appendAndSyncMessage('system', reasonMsg);
  }
}

function runDungeonWave() {
  if (!dungeon.active) return;
  const cfg = FOREST_STAGES.find(s => s.stage === dungeon.stage) || FOREST_STAGES[0];
  document.getElementById('dungeon-progress-pill').textContent = `🌲 ${cfg.stage}단계 · ${dungeon.wave}/${cfg.waves}`;
  document.getElementById('monster-actor').classList.add('hidden');

  // 벨트스크롤 전진 (걷기 모션 + 숲 스크롤)
  const forestBg = document.getElementById('forest-backdrop');
  forestBg.classList.add('scrolling');
  facingRight = true;
  isWalking = true;
  syncSpriteVisual();
  setSpeechBubble(`숲길을 전진 중... (${dungeon.wave}/${cfg.waves})`);

  addDungeonTimer(() => {
    if (!dungeon.active) return;
    forestBg.classList.remove('scrolling');
    isWalking = false;
    syncSpriteVisual();

    // 몬스터 스폰 (마지막 웨이브는 스테이지 대표 몬스터)
    const mId = dungeon.wave === cfg.waves
      ? cfg.boss
      : cfg.pool[Math.floor(Math.random() * cfg.pool.length)];
    const mTemplate = MONSTERS[mId];
    dungeon.monster = { ...mTemplate };
    dungeon.monsterHp = mTemplate.maxHp;

    document.getElementById('monster-name-label').textContent = `Lv.${mTemplate.lv} ${mTemplate.name}`;
    document.getElementById('monster-hp-fill').style.width = '100%';
    document.getElementById('monster-sprite-box').innerHTML = renderPixelMonsterSVG(mTemplate.id);
    document.getElementById('monster-actor').classList.remove('hidden');

    setSpeechBubble(`야생의 ${mTemplate.name} 등장! 타이밍을 노려요!`);
    runCombatTurn();
  }, 1250);
}

// 공격 직전 타이밍 게이지 (1.35초간 좌우 왕복, 클릭 시 즉시 판정 / 미클릭 시 자동 공격)
function openTimingWindow() {
  return new Promise(resolve => {
    const wrap = document.getElementById('timing-bar-wrap');
    const cursor = document.getElementById('timing-cursor');
    const resBadge = document.getElementById('timing-result-badge');
    resBadge.textContent = '';
    wrap.classList.remove('hidden');

    dungeon.timingActive = true;
    dungeon.timingPos = 0;
    dungeon.timingDir = 1;
    dungeon.timingResolve = resolve;

    let lastTs = performance.now();
    const speed = 135; // % per second

    function step(ts) {
      if (!dungeon.timingActive) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      dungeon.timingPos += dungeon.timingDir * speed * dt;
      if (dungeon.timingPos >= 100) { dungeon.timingPos = 100; dungeon.timingDir = -1; }
      if (dungeon.timingPos <= 0) { dungeon.timingPos = 0; dungeon.timingDir = 1; }
      cursor.style.left = dungeon.timingPos.toFixed(1) + '%';
      dungeon.timingRaf = requestAnimationFrame(step);
    }
    dungeon.timingRaf = requestAnimationFrame(step);

    // 자동 전투: 1.45초 내 미클릭 시 기본 배율(1.0x)로 자동 공격
    addDungeonTimer(() => {
      if (dungeon.timingActive) {
        stopTimingWindow({ grade: 'AUTO', mult: 1.0, guaranteedHit: false });
      }
    }, 1450);
  });
}

function handleTimingClick() {
  if (!dungeon.timingActive) return;
  const pos = dungeon.timingPos;
  let result;
  if (pos >= 43 && pos <= 57) {
    result = { grade: 'PERFECT!', mult: 1.8, guaranteedHit: true };
  } else if (pos >= 30 && pos <= 70) {
    result = { grade: 'GOOD!', mult: 1.35, guaranteedHit: false };
  } else {
    result = { grade: 'NORMAL', mult: 1.0, guaranteedHit: false };
  }
  stopTimingWindow(result);
}

function stopTimingWindow(result) {
  if (!dungeon.timingActive) return;
  dungeon.timingActive = false;
  cancelAnimationFrame(dungeon.timingRaf);

  const wrap = document.getElementById('timing-bar-wrap');
  const resBadge = document.getElementById('timing-result-badge');
  if (result && result.grade !== 'AUTO') {
    resBadge.textContent = result.grade;
  }
  setTimeout(() => wrap.classList.add('hidden'), 260);

  const cb = dungeon.timingResolve;
  dungeon.timingResolve = null;
  if (cb && result) cb(result);
}

async function runCombatTurn() {
  if (!dungeon.active || !dungeon.monster) return;

  // 1. 공격 직전 타이밍 게이지
  const timing = await openTimingWindow();
  if (!dungeon.active || !dungeon.monster) return;

  // 2. 플레이어 공격 (리니지M 명중 + 대미지 + 타이밍 배율)
  const derived = computeDerivedStats(rpg);
  const hitChance = calcHitChance(derived.hit, dungeon.monster.evade);
  const isHit = timing.guaranteedHit || (Math.random() * 100 < hitChance);

  playAttackComboVisual(() => {
    if (!dungeon.active || !dungeon.monster) return;
    if (!isHit) {
      spawnDamagePop('MISS', 'miss', 72);
      setSpeechBubble('앗, 빗나갔어요! 민첩과 명중을 더 올려야겠어요!');
      return;
    }

    const isCrit = timing.grade === 'PERFECT!' || (Math.random() * 100 < derived.critRate);
    const raw = randInt(derived.atkMin, derived.atkMax);
    const dmg = Math.max(1, Math.round(raw * timing.mult * (isCrit && timing.grade !== 'PERFECT!' ? 1.5 : 1)));

    dungeon.monsterHp = Math.max(0, dungeon.monsterHp - dmg);
    const hpPct = Math.round((dungeon.monsterHp / dungeon.monster.maxHp) * 100);
    document.getElementById('monster-hp-fill').style.width = hpPct + '%';

    const mEl = document.getElementById('monster-actor');
    mEl.classList.remove('hit');
    void mEl.offsetWidth;
    mEl.classList.add('hit');
    setTimeout(() => mEl.classList.remove('hit'), 260);

    const label = timing.grade === 'PERFECT!' ? `PERFECT ${dmg}!`
      : timing.grade === 'GOOD!' ? `GOOD ${dmg}!`
      : isCrit ? `CRIT ${dmg}!` : `${dmg}!`;
    spawnDamagePop(label, (timing.grade === 'PERFECT!' || isCrit) ? 'crit' : '', 72);
    spawnParticles(timing.grade === 'PERFECT!' ? '💥' : '✨', 3);
  });

  // 3. 몬스터 처치 체크 또는 반격
  addDungeonTimer(() => {
    if (!dungeon.active || !dungeon.monster) return;

    if (dungeon.monsterHp <= 0) {
      handleMonsterDefeated();
      return;
    }

    // 몬스터 반격 (리니지M 명중 공식)
    const mHitChance = calcHitChance(dungeon.monster.hit, derived.evade);
    const mHits = Math.random() * 100 < mHitChance;
    if (!mHits) {
      spawnDamagePop('회피!', 'miss', petX);
    } else {
      const mDmg = Math.max(1, dungeon.monster.atk - derived.def + randInt(-2, 2));
      rpg.hp = Math.max(0, rpg.hp - mDmg);
      updateStatsUI();
      setPetExpression('hit', 750);
      spawnDamagePop(`-${mDmg}`, 'crit', petX);
    }

    // 사망(기절) 시 안전 귀환
    if (rpg.hp <= 0) {
      const d = computeDerivedStats(rpg);
      rpg.hp = Math.max(15, Math.round(d.maxHp * 0.25));
      setPetExpression('sad', 2200);
      exitDungeonToCamp('으앙... 체력이 다해 수련장으로 안전하게 철수했어요! 고기나 휴식으로 회복해요 💧');
      return;
    }

    // 다음 턴 자동 진행
    addDungeonTimer(() => runCombatTurn(), 750);
  }, 850);
}

function handleMonsterDefeated() {
  const m = dungeon.monster;
  dungeon.monster = null;
  document.getElementById('monster-actor').classList.add('hidden');

  const goldGain = randInt(m.gold[0], m.gold[1]);
  const meatDrop = Math.random() < m.drops.meat ? 1 : 0;
  const leatherDrop = Math.random() < m.drops.leather ? 1 : 0;
  const woodDrop = Math.random() < m.drops.firewood ? 1 : 0;

  rpg.gold += goldGain;
  rpg.inventory.meat += meatDrop;
  rpg.inventory.leather += leatherDrop;
  rpg.inventory.firewood += woodDrop;
  grantExp(m.exp);

  dungeon.loot.exp += m.exp;
  dungeon.loot.gold += goldGain;
  dungeon.loot.meat += meatDrop;
  dungeon.loot.leather += leatherDrop;
  dungeon.loot.firewood += woodDrop;

  // 사냥 시 포만감/기력 소량 소모
  currentPet.hunger = clamp(currentPet.hunger - 3);
  currentPet.energy = clamp(currentPet.energy - 4);
  updateStatsUI();
  syncStatsPatch();

  const dropTags = [`+${m.exp}EXP`, `+${goldGain}G`];
  if (meatDrop) dropTags.push('🥩고기');
  if (leatherDrop) dropTags.push('🧶가죽');
  if (woodDrop) dropTags.push('🪵땔감');
  spawnDamagePop(dropTags.slice(0, 2).join(' '), '', 68);
  setSpeechBubble(`${m.name} 처치! (${dropTags.join(' · ')})`);

  const cfg = FOREST_STAGES.find(s => s.stage === dungeon.stage) || FOREST_STAGES[0];
  clearAttackTimers();
  if (dungeon.wave < cfg.waves) {
    setPetExpression('happy', 1000);
    spawnParticles('✨', 4);
    dungeon.wave += 1;
    addDungeonTimer(() => {
      setPetExpression('idle', 0);
      runDungeonWave();
    }, 1050);
  } else {
    // 5구간 완주! 클리어 선택 팝업
    if (dungeon.stage < 4 && rpg.unlockedStage <= dungeon.stage) {
      rpg.unlockedStage = dungeon.stage + 1;
      syncStatsPatch();
    }
    setPetExpression('happy', 0);
    spawnParticles('🎉', 5);
    showDungeonClearOverlay(cfg);
  }
}

function showDungeonClearOverlay(cfg) {
  const l = dungeon.loot;
  document.getElementById('clear-title').textContent = `🌲 ${cfg.name} 클리어!`;
  document.getElementById('clear-loot-summary').textContent =
    `획득: EXP +${l.exp} · 💰 ${l.gold}G · 🥩 고기 ${l.meat} · 🧶 가죽 ${l.leather} · 🪵 땔감 ${l.firewood}`;
  const nextBtn = document.getElementById('btn-clear-next');
  nextBtn.classList.toggle('hidden', cfg.stage >= 4);
  document.getElementById('dungeon-clear-overlay').classList.remove('hidden');
  appendAndSyncMessage('system', `🎉 ${cfg.name} 완주! (EXP +${l.exp}, ${l.gold}G, 고기 ${l.meat}, 가죽 ${l.leather}, 땔감 ${l.firewood})`);
}

// ==================== Supabase REST 헬퍼 ====================
function sbHeaders(extra = {}) {
  return { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', ...extra };
}

async function fetchPetByCode(roomCode) {
  const code = normalizeCode(roomCode);
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/mochipet_pets?room_code=eq.${encodeURIComponent(code)}&select=*&limit=1`,
    { headers: sbHeaders() }
  );
  if (!res.ok) throw new Error('검사 정보를 불러오지 못했습니다.');
  const rows = await res.json();
  return rows[0] || null;
}

async function createPetInDB(payload) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/mochipet_pets`, {
    method: 'POST',
    headers: sbHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (err.code === '23505') {
      throw new Error('이미 사용 중인 코드입니다. 다른 코드를 입력하거나 "코드로 불러오기"를 이용해 주세요.');
    }
    throw new Error(err.message || '검사 생성에 실패했습니다.');
  }
  const rows = await res.json();
  return rows[0];
}

async function updatePetInDB(petId, patch) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/mochipet_pets?id=eq.${encodeURIComponent(petId)}`, {
    method: 'PATCH',
    headers: sbHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify({ ...patch, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error('상태 저장에 실패했습니다.');
  const rows = await res.json();
  return rows[0];
}

async function fetchMessagesFromDB(petId) {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/mochipet_messages?pet_id=eq.${encodeURIComponent(petId)}&select=*&order=created_at.desc&limit=50`,
    { headers: sbHeaders() }
  );
  if (!res.ok) return [];
  const rows = await res.json();
  return rows.reverse();
}

async function insertMessageToDB(petId, sender, content) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/mochipet_messages`, {
    method: 'POST',
    headers: sbHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify({ pet_id: petId, sender, content }),
  });
  if (!res.ok) return null;
  const rows = await res.json();
  return rows[0] || null;
}

async function clearMessagesInDB(petId) {
  await fetch(`${SUPABASE_URL}/rest/v1/mochipet_messages?pet_id=eq.${encodeURIComponent(petId)}`, {
    method: 'DELETE',
    headers: sbHeaders(),
  });
}

// ==================== Edge Function AI 호출 ====================
function updateAiBadge(activeModel = '') {
  const badge = document.getElementById('chat-ai-badge');
  if (!badge) return;
  const isLive = aiMode === 'gemini' || serverHasKey || Boolean(getClientApiKey());
  if (isLive) {
    badge.className = 'ai-status-pill gemini';
    badge.textContent = `✨ ${activeModel || getSelectedModel()}`;
  } else {
    badge.className = 'ai-status-pill demo';
    badge.textContent = '⚠️ 데모 모드 (키 연결)';
  }
}

async function callPetAI(userMessage, actionType = 'chat', actionDetail = '') {
  const d = computeDerivedStats(rpg);
  const res = await fetch(EDGE_CHAT_URL, {
    method: 'POST',
    headers: sbHeaders(),
    body: JSON.stringify({
      petName: currentPet.name,
      traitId: currentPet.trait_id,
      personality: currentPet.personality,
      stats: {
        hunger: currentPet.hunger,
        happy: currentPet.happy,
        energy: currentPet.energy,
        swordLv: rpg.lv,
        hp: rpg.hp,
        maxHp: d.maxHp,
        mp: rpg.mp,
        maxMp: d.maxMp,
        str: rpg.str,
        dex: rpg.dex,
        gold: rpg.gold,
        meat: rpg.inventory.meat,
        leather: rpg.inventory.leather,
        firewood: rpg.inventory.firewood,
        inDungeon: dungeon.active,
        dungeonStage: dungeon.stage,
      },
      history: messages.slice(-12).map(m => ({ sender: m.sender, content: m.content })),
      userMessage,
      actionType,
      actionDetail,
      model: getSelectedModel(),
      clientApiKey: getClientApiKey(),
    }),
  });
  if (!res.ok) throw new Error(`AI 응답 오류 (${res.status})`);
  const data = await res.json();
  aiMode = data.mode || 'demo';
  serverHasKey = Boolean(data.hasServerKey);
  updateAiBadge(data.mode === 'gemini' ? data.model : '');
  return data;
}

// ==================== 표정 & 파티클 ====================
function setPetExpression(expr, durationMs = 0) {
  clearTimeout(resetExprTimer);
  currentExpression = expr;
  frameTick = 0;
  syncSpriteVisual();

  const moodPill = document.getElementById('mood-pill');
  const emoteEl = document.getElementById('emote-bubble');
  const meta = EMOTION_META[expr];

  if (meta && expr !== 'idle') {
    moodPill.textContent = meta.label;
    if (meta.emote) {
      emoteEl.textContent = meta.emote;
      emoteEl.classList.remove('hidden');
    } else {
      emoteEl.classList.add('hidden');
    }
  } else {
    emoteEl.classList.add('hidden');
    updateBaseMoodPill();
  }

  if (durationMs > 0) {
    resetExprTimer = setTimeout(() => {
      if (!currentPet) return;
      setPetExpression('idle', 0);
    }, durationMs);
  }
}

function playTalkThenEmotion(emotion) {
  clearTimeout(talkStepTimer);
  setPetExpression('talk', 0);
  talkStepTimer = setTimeout(() => playEmotionReaction(emotion), 850);
}

function playEmotionReaction(emotion) {
  const meta = EMOTION_META[emotion] || EMOTION_META.happy;
  setPetExpression(emotion in EMOTION_META ? emotion : 'happy', meta.duration || 2600);
  if (meta.emoji && meta.count > 0) spawnParticles(meta.emoji, meta.count);
}

function spawnParticles(emoji, count = 4) {
  const layer = document.getElementById('particle-layer');
  if (!layer) return;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.textContent = emoji;
    el.className = 'particle-anim';
    el.style.left = (20 + Math.random() * 60) + '%';
    el.style.top = (28 + Math.random() * 28) + '%';
    el.style.animationDelay = (i * 90) + 'ms';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
}

// ==================== UI 렌더링 ====================
function renderSetupView() {
  clearInterval(roamInterval);
  document.getElementById('setup-view').classList.remove('hidden');
  document.getElementById('game-view').classList.add('hidden');

  const cls = getClassObj(setupDraft.appearance);
  const setupImg = document.getElementById('setup-sprite-img');
  setupImg.src = cls.img;
  setupImg.setAttribute('data-src', cls.img);

  const codeInput = document.getElementById('setup-code');
  if (!codeInput.value) codeInput.value = 'sword-' + Math.floor(1000 + Math.random() * 9000);

  const apWrap = document.getElementById('appearance-picker');
  apWrap.innerHTML = SWORD_CLASSES.map(a => `
    <button type="button" data-ap="${a.id}" class="ap-btn ${setupDraft.appearance === a.id ? 'selected' : ''}">
      <img src="${a.img}" alt="${a.label}" class="pixel-art ap-thumb" />
      <span>${a.label}</span>
    </button>
  `).join('');
  apWrap.querySelectorAll('.ap-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setupDraft.appearance = btn.dataset.ap;
      renderSetupView();
    });
  });

  const prWrap = document.getElementById('personality-presets');
  prWrap.innerHTML = PERSONALITY_PRESETS.map(p => `
    <button type="button" data-trait="${p.id}" class="trait-btn ${setupDraft.traitId === p.id ? 'selected' : ''}">
      ${p.label}
    </button>
  `).join('');

  const textarea = document.getElementById('setup-personality-text');
  if (!textarea.value) textarea.value = setupDraft.personality;

  prWrap.querySelectorAll('.trait-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = PERSONALITY_PRESETS.find(p => p.id === btn.dataset.trait);
      if (found) {
        setupDraft.traitId = found.id;
        setupDraft.traitLabel = found.short;
        setupDraft.personality = found.prompt;
        textarea.value = found.prompt;
        renderSetupView();
      }
    });
  });
}

function updateBaseMoodPill() {
  if (!currentPet) return;
  const moodPill = document.getElementById('mood-pill');
  if (dungeon.active) { moodPill.textContent = '⚔️ 환영의 숲 전투 중'; return; }
  if (currentPet.hunger <= 25) moodPill.textContent = '🤤 배고파요 (고기 필요)';
  else if (rpg.hp <= computeDerivedStats(rpg).maxHp * 0.3) moodPill.textContent = '🩹 체력 낮음 (휴식 추천)';
  else moodPill.textContent = `⚔️ 포만 ${currentPet.hunger} · 기력 ${currentPet.energy}`;
}

function updateStatsUI() {
  if (!currentPet) return;
  const d = computeDerivedStats(rpg);
  rpg.hp = Math.min(d.maxHp, rpg.hp);
  rpg.mp = Math.min(d.maxMp, rpg.mp);

  document.getElementById('sword-lv-badge').textContent = `Lv.${rpg.lv}`;
  document.getElementById('stat-pt-dot').classList.toggle('hidden', rpg.statPoints <= 0);

  document.getElementById('hp-bar-fill').style.width = Math.round((rpg.hp / d.maxHp) * 100) + '%';
  document.getElementById('hp-bar-text').textContent = `${rpg.hp}/${d.maxHp}`;
  document.getElementById('mp-bar-fill').style.width = Math.round((rpg.mp / d.maxMp) * 100) + '%';
  document.getElementById('mp-bar-text').textContent = `${rpg.mp}/${d.maxMp}`;

  document.getElementById('stat-gold-val').textContent = rpg.gold;
  document.getElementById('stat-meat-val').textContent = rpg.inventory.meat;
  document.getElementById('stat-wood-val').textContent = rpg.inventory.firewood;
  document.getElementById('m-gold').textContent = rpg.gold;
  document.getElementById('m-meat').textContent = rpg.inventory.meat;
  document.getElementById('m-wood').textContent = rpg.inventory.firewood;

  if (currentExpression === 'idle') updateBaseMoodPill();
  renderRpgModalValues();
}

function renderRpgModalValues() {
  const d = computeDerivedStats(rpg);
  const reqExp = getRequiredExp(rpg.lv);
  document.getElementById('m-stat-lv').textContent = `Lv.${rpg.lv} / ${MAX_LEVEL}`;
  document.getElementById('m-exp-fill').style.width = (rpg.lv >= MAX_LEVEL ? 100 : Math.min(100, Math.round((rpg.exp / reqExp) * 100))) + '%';
  document.getElementById('m-stat-exp').textContent = rpg.lv >= MAX_LEVEL ? 'MAX LEVEL' : `${rpg.exp} / ${reqExp}`;

  document.getElementById('m-stat-points').textContent = `${rpg.statPoints} P`;
  document.getElementById('m-stat-str').textContent = rpg.str;
  document.getElementById('m-stat-dex').textContent = rpg.dex;
  document.getElementById('btn-add-str').disabled = rpg.statPoints <= 0;
  document.getElementById('btn-add-dex').disabled = rpg.statPoints <= 0;

  document.getElementById('m-stat-hp').textContent = `${rpg.hp} / ${d.maxHp}`;
  document.getElementById('m-stat-mp').textContent = `${rpg.mp} / ${d.maxMp}`;
  document.getElementById('m-stat-atk').textContent = `${d.atkMin} ~ ${d.atkMax}`;
  document.getElementById('m-stat-hit').textContent = d.hit;
  document.getElementById('m-stat-def').textContent = `${d.evade} / ${d.def}`;
  document.getElementById('m-stat-crit').textContent = `${d.critRate}%`;

  document.getElementById('shop-gold').textContent = rpg.gold;
  document.getElementById('inv-meat').textContent = `${rpg.inventory.meat}개`;
  document.getElementById('inv-leather').textContent = `${rpg.inventory.leather}개`;
  document.getElementById('inv-wood').textContent = `${rpg.inventory.firewood}개`;
  document.getElementById('inv-potion').textContent = `${rpg.inventory.potion}개`;
}

function renderGameView() {
  document.getElementById('setup-view').classList.add('hidden');
  document.getElementById('game-view').classList.remove('hidden');

  const cls = getClassObj(currentPet.appearance);
  document.getElementById('header-avatar-img').src = cls.img;
  document.getElementById('pet-name-display').textContent = currentPet.name;
  document.getElementById('pet-trait-badge').textContent = currentPet.trait_label || '커스텀 성격';
  document.getElementById('room-code-pill').textContent = `CODE: ${currentPet.room_code}`;

  updateStatsUI();
  setPetExpression('idle', 0);
  renderChatLog(true);
  startPlaygroundRoaming();
}

function setSpeechBubble(text) {
  document.getElementById('speech-bubble').textContent = text;
}

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

let illustGenerating = false;
let msgsSinceIllust = 0;
let activeIllustModalData = null;

function getIllustStorageKey(roomCode) {
  return `mochipet_illusts_${roomCode || 'default'}`;
}

function loadSavedIllusts(roomCode) {
  try {
    const raw = localStorage.getItem(getIllustStorageKey(roomCode));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveIllustLocally(roomCode, item) {
  try {
    const list = loadSavedIllusts(roomCode);
    list.push(item);
    // localStorage 용량 보호를 위해 최근 5장 유지
    while (list.length > 5) list.shift();
    localStorage.setItem(getIllustStorageKey(roomCode), JSON.stringify(list));
  } catch {
    // 저장 공간 초과 시 가장 오래된 항목 제거 후 1장만 저장 시도
    try {
      localStorage.setItem(getIllustStorageKey(roomCode), JSON.stringify([item]));
    } catch {}
  }
}

function updateIllustButtonState() {
  const btn = document.getElementById('illustrate-scene-btn');
  if (!btn) return;
  if (illustGenerating) {
    btn.disabled = true;
    btn.classList.remove('ready');
    btn.textContent = '🎨 그리는 중...';
    return;
  }
  btn.disabled = false;
  const isReady = msgsSinceIllust >= 4;
  btn.classList.toggle('ready', isReady);
  btn.textContent = isReady ? '🎨 일러스트 ✨' : '🎨 일러스트';
}

function openIllustModal(item) {
  activeIllustModalData = item;
  document.getElementById('illust-modal-title').textContent = `🎨 ${item.title || '장면 일러스트'}`;
  document.getElementById('illust-modal-img').src = item.imageDataUrl;
  document.getElementById('illust-modal-caption').textContent = item.caption || '';
  document.getElementById('illust-modal').classList.remove('hidden');
}

function renderChatLog(scrollToBottom = false) {
  const log = document.getElementById('chat-log');
  if (!messages.length) {
    log.innerHTML = `<div class="chat-empty">아직 대화가 없어요. 아래 입력창에서 검사에게 말을 걸어보세요!</div>`;
    return;
  }
  log.innerHTML = messages.map((m, idx) => {
    if (m.sender === 'illust' && m.imageDataUrl) {
      return `
        <div class="msg-row illust">
          <div class="illust-card">
            <div class="illust-card-head">
              <span>🎨 ${escapeHtml(m.title || '장면 일러스트')}</span>
              <span class="muted-text-xs">클릭해 확대</span>
            </div>
            <button type="button" class="illust-card-img-btn" data-illust-idx="${idx}" aria-label="일러스트 확대">
              <img src="${m.imageDataUrl}" alt="${escapeHtml(m.title || '장면 일러스트')}" class="illust-card-img" />
            </button>
            <p class="illust-card-caption">${escapeHtml(m.caption || '')}</p>
          </div>
        </div>
      `;
    }
    if (m.sender === 'system') return `<div class="msg-row system"><span class="msg-sys">${escapeHtml(m.content)}</span></div>`;
    return `<div class="msg-row ${m.sender === 'user' ? 'user' : 'pet'}"><div class="msg-bubble">${escapeHtml(m.content)}</div></div>`;
  }).join('');

  log.querySelectorAll('.illust-card-img-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = messages[Number(btn.dataset.illustIdx)];
      if (item && item.imageDataUrl) openIllustModal(item);
    });
  });

  if (scrollToBottom) requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
}

async function appendAndSyncMessage(sender, content) {
  messages.push({ sender, content, created_at: new Date().toISOString() });
  if (messages.length > 55) messages = messages.slice(-55);
  if (sender === 'user' || sender === 'pet') {
    msgsSinceIllust += 1;
    updateIllustButtonState();
  }
  renderChatLog(true);
  if (currentPet) insertMessageToDB(currentPet.id, sender, content).catch(() => {});
}

function loadImagePromise(src, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) { settled = true; reject(new Error('timeout')); }
    }, timeoutMs);
    img.onload = () => {
      if (!settled) { settled = true; clearTimeout(timer); resolve(img); }
    };
    img.onerror = () => {
      if (!settled) { settled = true; clearTimeout(timer); reject(new Error('load failed')); }
    };
    img.src = src;
  });
}

async function composeVisualNovelSceneFallback(spec) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 576;
  const ctx = canvas.getContext('2d');

  // 1. 배경 이미지 (수련장 / 환영의 숲 / 모닥불 밤 / 지하 던전)
  const bgSrc = spec.setting === 'forest' ? './assets/bg_forest.jpg' : './assets/bg_training.jpg';
  try {
    const bg = await loadImagePromise(bgSrc, 5000);
    ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
  } catch {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(1, '#312e81');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // 2. 상황별 분위기 조명 오버레이
  if (spec.setting === 'campfire') {
    const night = ctx.createLinearGradient(0, 0, 0, canvas.height);
    night.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
    night.addColorStop(1, 'rgba(124, 45, 18, 0.45)');
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const fireGlow = ctx.createRadialGradient(540, 440, 15, 540, 440, 260);
    fireGlow.addColorStop(0, 'rgba(251, 146, 60, 0.78)');
    fireGlow.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
    fireGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (spec.setting === 'dungeon') {
    ctx.fillStyle = 'rgba(15, 10, 30, 0.68)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const aura = ctx.createRadialGradient(384, 300, 30, 384, 300, 320);
    aura.addColorStop(0, 'rgba(168, 85, 247, 0.34)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0.5)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    const warm = ctx.createLinearGradient(0, 0, 0, canvas.height);
    warm.addColorStop(0, 'rgba(255, 214, 153, 0.14)');
    warm.addColorStop(1, 'rgba(24, 20, 37, 0.42)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // 3. 감정에 맞는 나노바나나 검사 스프라이트
  const cls = currentPet?.appearance || 'crimson';
  let spriteSrc = `./assets/sword_${cls}.png`;
  if (cls === 'crimson') {
    if (spec.emotion === 'happy') spriteSrc = './assets/sword_crimson_happy.png';
    else if (spec.emotion === 'sad') spriteSrc = './assets/sword_crimson_sad.png';
    else if (spec.emotion === 'attack') spriteSrc = './assets/sword_crimson_attack.png';
    else spriteSrc = './assets/sword_crimson_shy1.png';
  }
  try {
    const hero = await loadImagePromise(spriteSrc, 5000);
    const drawH = 340;
    const drawW = Math.round(drawH * (hero.naturalWidth / hero.naturalHeight));
    ctx.imageSmoothingEnabled = false;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.drawImage(hero, Math.round((canvas.width - drawW) / 2), 145, drawW, drawH);
    ctx.shadowBlur = 0;
  } catch {}

  // 4. 반짝임/불티 파티클
  for (let i = 0; i < 24; i++) {
    const px = Math.random() * canvas.width;
    const py = Math.random() * (canvas.height - 90);
    const r = 1.5 + Math.random() * 3;
    ctx.fillStyle = spec.setting === 'campfire'
      ? 'rgba(253, 224, 71, 0.7)'
      : 'rgba(255, 255, 255, 0.65)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. 하단 시네마틱 프레임
  const barGrad = ctx.createLinearGradient(0, canvas.height - 120, 0, canvas.height);
  barGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
  barGrad.addColorStop(1, 'rgba(15, 23, 42, 0.88)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, canvas.height - 120, canvas.width, 120);

  return canvas.toDataURL('image/png');
}

async function handleGenerateSceneIllustration() {
  if (!currentPet || illustGenerating) return;
  illustGenerating = true;
  updateIllustButtonState();
  setSpeechBubble('방금 나눈 이야기를 그림으로 그리고 있어요... 🎨');

  try {
    const d = computeDerivedStats(rpg);
    const res = await fetch(EDGE_ILLUST_URL, {
      method: 'POST',
      headers: sbHeaders(),
      body: JSON.stringify({
        petName: currentPet.name,
        appearance: currentPet.appearance,
        personality: currentPet.personality,
        stats: {
          swordLv: rpg.lv,
          hp: rpg.hp,
          maxHp: d.maxHp,
          gold: rpg.gold,
          meat: rpg.inventory.meat,
          firewood: rpg.inventory.firewood,
          inDungeon: dungeon.active,
          dungeonStage: dungeon.stage,
        },
        history: messages
          .filter(m => m.sender === 'user' || m.sender === 'pet')
          .slice(-14)
          .map(m => ({ sender: m.sender, content: m.content })),
        clientApiKey: getClientApiKey(),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(`일러스트 생성 오류: ${data.message || data.error || res.status}`);
      setSpeechBubble('으앗, 그림 그리는 데 잠깐 문제가 생겼어요! 다시 시도해 볼까요?');
      return;
    }

    let finalImageUrl = data.imageDataUrl || '';
    let engineLabel = data.mode === 'gemini' ? 'Gemini AI' : '무료 AI 이미지';

    // 무료 티어 폴백 URL이 내려온 경우 브라우저에서 직접 로드 (실패 시 비주얼 노벨 씬 카드 자동 합성)
    if (!finalImageUrl && data.fallbackImageUrl) {
      try {
        await loadImagePromise(data.fallbackImageUrl, 22000);
        finalImageUrl = data.fallbackImageUrl;
      } catch {
        finalImageUrl = await composeVisualNovelSceneFallback(data);
        engineLabel = '씬 카드';
      }
    }

    if (!finalImageUrl) {
      finalImageUrl = await composeVisualNovelSceneFallback(data);
      engineLabel = '씬 카드';
    }

    const illustItem = {
      sender: 'illust',
      title: data.title || '우리의 모험 한 장면',
      caption: data.caption || '',
      imageDataUrl: finalImageUrl,
      created_at: new Date().toISOString(),
    };

    msgsSinceIllust = 0;
    messages.push(illustItem);
    saveIllustLocally(currentPet.room_code, illustItem);
    renderChatLog(true);

    insertMessageToDB(
      currentPet.id,
      'system',
      `🎨 [장면 일러스트] ${illustItem.title} — ${illustItem.caption}`
    ).catch(() => {});

    setSpeechBubble(`짜잔! "${illustItem.title}" 장면 일러스트가 완성됐어요! ✨`);
    playEmotionReaction('happy');
    showToast(`🎨 장면 일러스트 완성! (${engineLabel})`);
  } catch (err) {
    showToast(`일러스트 오류: ${err.message}`);
    setSpeechBubble('네트워크가 불안정해서 그림을 완성하지 못했어요 💧');
  } finally {
    illustGenerating = false;
    updateIllustButtonState();
  }
}

// ==================== 우측 세로 도크 ====================
function closeAllDockMenus() {
  activeDockMenu = null;
  ['dungeon', 'train', 'feed', 'motion'].forEach(k => {
    document.getElementById(`subtray-${k}`).classList.add('hidden');
    document.getElementById(`btn-${k}-menu`).classList.remove('active');
  });
}

function toggleDockMenu(type) {
  if (activeDockMenu === type) { closeAllDockMenus(); return; }
  closeAllDockMenus();
  activeDockMenu = type;

  const tray = document.getElementById(`subtray-${type}`);
  const btn = document.getElementById(`btn-${type}-menu`);
  btn.classList.add('active');
  tray.classList.remove('hidden');

  if (type === 'dungeon') {
    const realHtml = `
      <div class="subtray-section-label">🏰 실전 던전 (탑뷰 · D&amp;D 미궁)</div>
      ${REAL_DUNGEON_FLOORS.map(f => `
        <button type="button" data-real-floor="${f.floor}" class="sub-action-btn row-btn">
          <span>🏰 B${f.floor}F (${f.reqLv})</span>
          <span style="color:#c92a49">탐험</span>
        </button>
      `).join('')}
      <div class="subtray-section-label">🌲 환영의 숲 (고기·가죽 채집)</div>
      ${FOREST_STAGES.map(s => `
        <button type="button" data-stage="${s.stage}" class="sub-action-btn row-btn">
          <span>🌲 ${s.stage}단계 (${s.reqLv})</span>
          <span style="color:#2b8a3e">사냥</span>
        </button>
      `).join('')}
    `;
    tray.innerHTML = realHtml;
    tray.querySelectorAll('.sub-action-btn').forEach(sub => {
      sub.addEventListener('click', e => {
        e.stopPropagation();
        closeAllDockMenus();
        if (sub.dataset.realFloor) {
          startRealDungeon(Number(sub.dataset.realFloor));
        } else {
          startDungeonStage(Number(sub.dataset.stage));
        }
      });
    });
    return;
  }

  if (type === 'feed') {
    tray.innerHTML = `
      <button type="button" data-item="meat" class="sub-action-btn">
        <span style="font-size:1.05rem">🥩</span>
        <span>고기 (${rpg.inventory.meat})</span>
      </button>
      <button type="button" data-item="potion" class="sub-action-btn">
        <span style="font-size:1.05rem">🧪</span>
        <span>포션 (${rpg.inventory.potion})</span>
      </button>
    `;
    tray.querySelectorAll('.sub-action-btn').forEach(sub => {
      sub.addEventListener('click', e => {
        e.stopPropagation();
        closeAllDockMenus();
        handleConsumeItem(sub.dataset.item);
      });
    });
    return;
  }

  const list = type === 'train' ? TRAINS : MOTION_PREVIEWS;
  tray.innerHTML = list.map(item => `
    <button type="button" data-id="${item.id}" class="sub-action-btn">
      <span style="font-size:1.05rem">${item.icon}</span>
      <span>${item.name}</span>
    </button>
  `).join('');
  tray.querySelectorAll('.sub-action-btn').forEach(sub => {
    sub.addEventListener('click', e => {
      e.stopPropagation();
      const item = list.find(x => x.id === sub.dataset.id);
      closeAllDockMenus();
      if (!item) return;
      if (type === 'train') handleTrain(item);
      else handleMotionPreview(item);
    });
  });
}

function handleMotionPreview(motion) {
  if (!currentPet || dungeon.active) return;
  clearTimeout(talkStepTimer);
  const lines = {
    idle:   '수줍은 정면 대기 자세예요... ⚔️',
    walk:   '수련장을 걸어 다녀 볼게요! 🚶',
    talk:   '사부님, 오늘 어떤 이야기를 나눠볼까요? 💬',
    happy:  '야호!! 너무 기분 좋아요! ✨',
    sad:    '으앙... 갑자기 마음이 촉촉해졌어요 💧',
    attack: '하압!! 필살 3단 검기 일섬!! ⚔️',
    hit:    '으악!! 방금 제대로 맞았어요! 💥',
  };
  setSpeechBubble(lines[motion.id] || '모션 테스트!');
  if (motion.id === 'walk') movePetTo(petX > 45 ? 24 : 62, true);
  else if (motion.id === 'attack') triggerDummySlashVisual(false);
  else if (motion.id === 'hit') {
    setPetExpression('hit', 1200);
    spawnDamagePop('-8!', 'crit', petX);
    spawnParticles('💥', 3);
  } else if (motion.id === 'idle') setPetExpression('idle', 0);
  else playEmotionReaction(motion.id);
}

// ==================== 수련 / 식사(유한 재화) / 휴식(땔감 부스트) ====================
async function handleTrain(train) {
  if (isBusy || !currentPet || dungeon.active) return;
  if (currentPet.energy < 10) {
    playEmotionReaction('sleepy');
    setSpeechBubble('기력이 부족해요... 모닥불에서 휴식해 주세요! 🔥');
    return;
  }
  isBusy = true;

  const isSpar = train.id === 'spar';
  triggerDummySlashVisual(isSpar);
  const leveledUp = grantExp(train.exp);
  currentPet.happy = clamp(currentPet.happy + train.happy);
  currentPet.energy = clamp(currentPet.energy + train.energy);
  currentPet.hunger = clamp(currentPet.hunger + train.hunger);
  updateStatsUI();
  syncStatsPatch();

  setSpeechBubble(isSpar ? '받아라!! 어억, 반격이다!' : '하압!! ⚔️');
  await appendAndSyncMessage('system', `${train.icon} ${train.name} 완료! (EXP +${train.exp}${leveledUp ? ' · LEVEL UP!' : ''})`);

  try {
    const res = await callPetAI('', 'train', train.name);
    setTimeout(async () => {
      setSpeechBubble(res.reply);
      playTalkThenEmotion(res.emotion || 'happy');
      await appendAndSyncMessage('pet', res.reply);
      isBusy = false;
    }, isSpar ? 1600 : 900);
  } catch {
    isBusy = false;
  }
}

async function handleConsumeItem(itemType) {
  if (!currentPet) return;
  const d = computeDerivedStats(rpg);

  if (itemType === 'meat') {
    if (rpg.inventory.meat <= 0) {
      showToast('🥩 고기가 없어요! 환영의 숲에서 사냥하거나 상점에서 구매하세요.');
      setSpeechBubble('고기가 다 떨어졌어요... 환영의 숲에 사냥 가요! 🥩');
      return;
    }
    rpg.inventory.meat -= 1;
    currentPet.hunger = clamp(currentPet.hunger + 35);
    rpg.hp = Math.min(d.maxHp, rpg.hp + 25);
    updateStatsUI();
    syncStatsPatch();
    spawnParticles('🥩', 4);
    if (!dungeon.active) setPetExpression('eating', 1300);
    setSpeechBubble(`맛있는 고기 냠냠! (남은 고기 ${rpg.inventory.meat}개)`);
    await appendAndSyncMessage('system', `🥩 고기를 먹어 포만감 +35, HP +25 회복 (남은 고기: ${rpg.inventory.meat}개)`);
  } else if (itemType === 'potion') {
    if (rpg.inventory.potion <= 0) {
      showToast('🧪 포션이 없어요! 상점에서 구매할 수 있어요.');
      return;
    }
    rpg.inventory.potion -= 1;
    rpg.hp = Math.min(d.maxHp, rpg.hp + 65);
    rpg.mp = Math.min(d.maxMp, rpg.mp + 30);
    updateStatsUI();
    syncStatsPatch();
    spawnParticles('🧪', 4);
    setSpeechBubble(`회복포션 꿀꺽! 체력이 쭉 올랐어요!`);
    await appendAndSyncMessage('system', `🧪 회복포션 사용! HP +65, MP +30 회복 (남은 포션: ${rpg.inventory.potion}개)`);
  }
}

async function handleRest() {
  if (isBusy || !currentPet || dungeon.active) return;
  closeAllDockMenus();
  isBusy = true;

  const d = computeDerivedStats(rpg);
  const useWood = rpg.inventory.firewood > 0;
  if (useWood) rpg.inventory.firewood -= 1;

  movePetTo(22, true);
  const backdrop = document.getElementById('stage-backdrop');
  backdrop.classList.add('night');

  const hpHeal = Math.round(d.maxHp * (useWood ? 0.6 : 0.28));
  const mpHeal = Math.round(d.maxMp * (useWood ? 0.6 : 0.28));
  rpg.hp = Math.min(d.maxHp, rpg.hp + hpHeal);
  rpg.mp = Math.min(d.maxMp, rpg.mp + mpHeal);
  currentPet.energy = clamp(currentPet.energy + (useWood ? 48 : 25));
  currentPet.hunger = clamp(currentPet.hunger - 4);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles(useWood ? '🔥' : '💤', 4);
  setPetExpression('sleepy', useWood ? 950 : 2100);
  setSpeechBubble(useWood
    ? `🪵 땔감을 넣어 모닥불이 활활! 빠르게 대폭 회복 중! (남은 땔감 ${rpg.inventory.firewood}개)`
    : '모닥불 앞에서 천천히 쉬는 중... (땔감이 있으면 훨씬 빨라요!)');

  await appendAndSyncMessage('system', useWood
    ? `🔥 땔감 1개 사용! 고속 휴식으로 HP +${hpHeal}, MP +${mpHeal} 회복`
    : `🌙 일반 휴식으로 HP +${hpHeal}, MP +${mpHeal} 회복`);

  setTimeout(() => {
    backdrop.classList.remove('night');
    setPetExpression('happy', 1500);
    setSpeechBubble(useWood ? '와아 금방 개운해졌어요! 다시 사냥 갈까요? 🔥' : '잘 쉬었어요! 이제 다시 움직여 볼까요?');
    isBusy = false;
  }, useWood ? 950 : 2100);
}

async function handlePetTouch() {
  if (isBusy || !currentPet || dungeon.active) return;
  closeAllDockMenus();
  isBusy = true;
  currentPet.happy = clamp(currentPet.happy + 5);
  updateStatsUI();
  syncStatsPatch();
  spawnParticles('💖', 4);
  setPetExpression('love', 1500);
  try {
    const res = await callPetAI('', 'pet', '');
    setSpeechBubble(res.reply);
    playTalkThenEmotion(res.emotion || 'love');
  } catch {
    setSpeechBubble('감사합니다 사부님! 💕');
  } finally {
    isBusy = false;
  }
}

async function handleSendChat(text) {
  const cleaned = text.trim();
  if (!cleaned || isBusy || !currentPet) return;
  closeAllDockMenus();
  isBusy = true;

  if (!dungeon.active) movePetTo(45, true);
  await appendAndSyncMessage('user', cleaned);
  if (!dungeon.active) setPetExpression('talk', 0);
  setSpeechBubble('음... 생각 중...');

  try {
    const res = await callPetAI(cleaned, 'chat', '');
    setSpeechBubble(res.reply);
    if (!dungeon.active) playTalkThenEmotion(res.emotion || 'happy');
    await appendAndSyncMessage('pet', res.reply);
    if (res.warning) showToast('Gemini 키 확인 필요: 데모 응답으로 대체됨');
  } catch {
    if (!dungeon.active) setPetExpression('sad', 2000);
    setSpeechBubble('잠깐 통신이 흔들렸어요. 다시 말씀해 주실래요?');
  } finally {
    isBusy = false;
  }
}

// ==================== 로드 & URL 연동 ====================
function syncUrlCode(roomCode) {
  const url = new URL(window.location.href);
  url.searchParams.set('code', roomCode);
  window.history.replaceState({}, '', url.toString());
  localStorage.setItem(LOCAL_ROOM_KEY, roomCode);
}

async function loadAndOpenPet(roomCode) {
  const pet = await fetchPetByCode(roomCode);
  if (!pet) return false;
  currentPet = pet;
  rpg = normalizeRpgMeta(pet.metadata);
  syncUrlCode(pet.room_code);
  const dbMessages = await fetchMessagesFromDB(pet.id);
  const savedIllusts = loadSavedIllusts(pet.room_code);
  messages = [...dbMessages, ...savedIllusts].sort(
    (a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
  );
  const lastIllustIdx = messages.map(m => m.sender).lastIndexOf('illust');
  msgsSinceIllust = messages
    .slice(lastIllustIdx + 1)
    .filter(m => m.sender === 'user' || m.sender === 'pet').length;
  updateIllustButtonState();
  renderGameView();

  const lastPetMsg = [...messages].reverse().find(m => m.sender === 'pet');
  setSpeechBubble(lastPetMsg ? lastPetMsg.content : `사부님! 오른쪽 🌲 던전 버튼으로 환영의 숲에 가봐요!`);
  return true;
}

// ==================== 이벤트 바인딩 ====================
document.getElementById('tab-adopt').addEventListener('click', () => {
  document.getElementById('tab-adopt').classList.add('active');
  document.getElementById('tab-load').classList.remove('active');
  document.getElementById('panel-adopt').classList.remove('hidden');
  document.getElementById('panel-load').classList.add('hidden');
});
document.getElementById('tab-load').addEventListener('click', () => {
  document.getElementById('tab-load').classList.add('active');
  document.getElementById('tab-adopt').classList.remove('active');
  document.getElementById('panel-load').classList.remove('hidden');
  document.getElementById('panel-adopt').classList.add('hidden');
});

document.getElementById('load-pet-btn').addEventListener('click', async () => {
  const code = normalizeCode(document.getElementById('load-code-input').value);
  const errEl = document.getElementById('load-error');
  errEl.classList.add('hidden');
  if (code.length < 2) { errEl.textContent = '코드를 2글자 이상 입력해 주세요.'; errEl.classList.remove('hidden'); return; }
  try {
    const ok = await loadAndOpenPet(code);
    if (!ok) { errEl.textContent = `"${code}" 코드로 등록된 검사가 없어요.`; errEl.classList.remove('hidden'); }
    else showToast('☁️ 검사를 불러왔어요!');
  } catch (e) { errEl.textContent = e.message; errEl.classList.remove('hidden'); }
});

document.getElementById('start-btn').addEventListener('click', async () => {
  const errEl = document.getElementById('adopt-error');
  errEl.classList.add('hidden');
  const nameVal = document.getElementById('setup-name').value.trim() || '칸나';
  const codeVal = normalizeCode(document.getElementById('setup-code').value);
  const persVal = document.getElementById('setup-personality-text').value.trim() || PERSONALITY_PRESETS[0].prompt;
  if (codeVal.length < 2 || codeVal.length > 32) { errEl.textContent = '코드는 2~32자로 입력해 주세요.'; errEl.classList.remove('hidden'); return; }

  const matched = PERSONALITY_PRESETS.find(p => p.prompt === persVal);
  const startBtn = document.getElementById('start-btn');
  startBtn.disabled = true;
  startBtn.textContent = '수련장 입장 중...';
  try {
    const initRpg = createDefaultRpgMeta();
    const created = await createPetInDB({
      room_code: codeVal,
      name: nameVal,
      appearance: setupDraft.appearance,
      trait_id: matched ? matched.id : 'custom',
      trait_label: matched ? matched.short : '커스텀 성격',
      personality: persVal,
      hunger: 80,
      happy: 85,
      energy: 85,
      metadata: initRpg,
    });
    currentPet = created;
    rpg = normalizeRpgMeta(created.metadata);
    syncUrlCode(created.room_code);
    messages = [];
    renderGameView();
    const greet = `안녕 사부님! Lv.1 검사 ${created.name}입니다! 🌲 환영의 숲에 사냥 가볼까요?`;
    setSpeechBubble(greet);
    await appendAndSyncMessage('pet', greet);
    playTalkThenEmotion('happy');
    showToast('⚔️ 새 검사가 클라우드에 저장됐어요!');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    startBtn.disabled = false;
    startBtn.textContent = '수련 시작하기 ⚔️';
  }
});

// 스테이지 클릭: 던전 타이밍 게이지 활성 시 베기! 수련장에서는 바닥 이동!
document.getElementById('pet-stage').addEventListener('click', e => {
  if (dungeon.timingActive) {
    if (!e.target.closest('.overlay-header') && !e.target.closest('#btn-retreat-dungeon')) {
      handleTimingClick();
    }
    return;
  }
  if (dungeon.active) return;
  if (
    e.target.closest('.overlay-header') ||
    e.target.closest('.right-action-dock') ||
    e.target.closest('#pet-click-target') ||
    e.target.closest('#training-dummy')
  ) return;
  closeAllDockMenus();
  const rect = e.currentTarget.getBoundingClientRect();
  const percentX = ((e.clientX - rect.left) / rect.width) * 100;
  spawnTapRipple(e.clientX, e.clientY);
  movePetTo(percentX, true);
});

document.getElementById('btn-timing-strike').addEventListener('click', e => {
  e.stopPropagation();
  handleTimingClick();
});
document.getElementById('btn-retreat-dungeon').addEventListener('click', e => {
  e.stopPropagation();
  exitDungeonToCamp('수련장으로 돌아왔어요! 전리품은 가방에 잘 챙겼어요 🎒');
});
document.getElementById('btn-clear-camp').addEventListener('click', () => exitDungeonToCamp('환영의 숲 원정을 마치고 수련장으로 복귀했어요!'));
document.getElementById('btn-clear-repeat').addEventListener('click', () => startDungeonStage(dungeon.stage));
document.getElementById('btn-clear-next').addEventListener('click', () => startDungeonStage(Math.min(4, dungeon.stage + 1)));

document.getElementById('training-dummy').addEventListener('click', e => {
  e.stopPropagation();
  closeAllDockMenus();
  handleTrain(TRAINS[0]);
});

document.getElementById('btn-dungeon-menu').addEventListener('click', e => { e.stopPropagation(); toggleDockMenu('dungeon'); });
document.getElementById('btn-train-menu').addEventListener('click', e => { e.stopPropagation(); toggleDockMenu('train'); });
document.getElementById('btn-feed-menu').addEventListener('click', e => { e.stopPropagation(); toggleDockMenu('feed'); });
document.getElementById('btn-motion-menu').addEventListener('click', e => { e.stopPropagation(); toggleDockMenu('motion'); });
document.getElementById('btn-rest').addEventListener('click', e => { e.stopPropagation(); handleRest(); });
document.getElementById('pet-click-target').addEventListener('click', e => { e.stopPropagation(); handlePetTouch(); });
document.addEventListener('click', e => { if (!e.target.closest('.right-action-dock')) closeAllDockMenus(); });

document.getElementById('chat-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const val = input.value;
  input.value = '';
  handleSendChat(val);
});
document.querySelectorAll('.quick-chip').forEach(chip => chip.addEventListener('click', () => handleSendChat(chip.textContent)));

document.getElementById('illustrate-scene-btn').addEventListener('click', () => {
  handleGenerateSceneIllustration();
});

const illustModal = document.getElementById('illust-modal');
document.getElementById('close-illust-btn').addEventListener('click', () => {
  illustModal.classList.add('hidden');
});
illustModal.addEventListener('click', e => {
  if (e.target === illustModal) illustModal.classList.add('hidden');
});
document.getElementById('download-illust-btn').addEventListener('click', () => {
  if (!activeIllustModalData?.imageDataUrl) return;
  const a = document.createElement('a');
  a.href = activeIllustModalData.imageDataUrl;
  const safeName = (activeIllustModalData.title || 'mochipet_scene').replace(/[^\w가-힣-]+/g, '_');
  a.download = `${safeName}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
});

document.getElementById('clear-chat-btn').addEventListener('click', async () => {
  if (!currentPet) return;
  messages = [];
  msgsSinceIllust = 0;
  try { localStorage.removeItem(getIllustStorageKey(currentPet.room_code)); } catch {}
  updateIllustButtonState();
  renderChatLog(false);
  await clearMessagesInDB(currentPet.id);
  showToast('대화 기록을 비웠어요');
});

document.getElementById('copy-link-btn').addEventListener('click', async e => {
  e.stopPropagation();
  if (!currentPet) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(currentPet.room_code)}`;
  try { await navigator.clipboard.writeText(shareUrl); showToast('🔗 기기 연동 링크가 복사됐어요!'); }
  catch { prompt('아래 링크를 복사해서 다른 기기에서 열어주세요:', shareUrl); }
});

// ==================== 스탯 · 가방 · 상점 모달 ====================
const rpgModal = document.getElementById('rpg-modal');
document.getElementById('open-rpg-btn').addEventListener('click', e => {
  e.stopPropagation();
  closeAllDockMenus();
  renderRpgModalValues();
  rpgModal.classList.remove('hidden');
});
document.getElementById('close-rpg-btn').addEventListener('click', () => rpgModal.classList.add('hidden'));
rpgModal.addEventListener('click', e => { if (e.target === rpgModal) rpgModal.classList.add('hidden'); });

document.getElementById('rpg-tab-stats').addEventListener('click', () => {
  document.getElementById('rpg-tab-stats').classList.add('active');
  document.getElementById('rpg-tab-shop').classList.remove('active');
  document.getElementById('rpg-panel-stats').classList.remove('hidden');
  document.getElementById('rpg-panel-shop').classList.add('hidden');
});
document.getElementById('rpg-tab-shop').addEventListener('click', () => {
  document.getElementById('rpg-tab-shop').classList.add('active');
  document.getElementById('rpg-tab-stats').classList.remove('active');
  document.getElementById('rpg-panel-shop').classList.remove('hidden');
  document.getElementById('rpg-panel-stats').classList.add('hidden');
});

document.getElementById('btn-add-str').addEventListener('click', () => {
  if (rpg.statPoints <= 0) return;
  rpg.statPoints -= 1;
  rpg.str += 1;
  const d = computeDerivedStats(rpg);
  rpg.hp = Math.min(d.maxHp, rpg.hp + 3);
  updateStatsUI();
  syncStatsPatch();
  showToast('💪 힘(STR) +1! 근거리 대미지와 명중이 올랐어요.');
});
document.getElementById('btn-add-dex').addEventListener('click', () => {
  if (rpg.statPoints <= 0) return;
  rpg.statPoints -= 1;
  rpg.dex += 1;
  const d = computeDerivedStats(rpg);
  rpg.mp = Math.min(d.maxMp, rpg.mp + 2);
  updateStatsUI();
  syncStatsPatch();
  showToast('🏃 민첩(DEX) +1! 명중, 회피, 치명타율이 올랐어요.');
});

// 상점 판매/구매
document.getElementById('btn-sell-leather').addEventListener('click', () => {
  if (rpg.inventory.leather <= 0) { showToast('판매할 가죽이 없어요.'); return; }
  rpg.inventory.leather -= 1;
  rpg.gold += SHOP_PRICES.sellLeather;
  updateStatsUI(); syncStatsPatch();
  showToast(`🧶 가죽 1개 판매 (+${SHOP_PRICES.sellLeather}G)`);
});
document.getElementById('btn-sell-leather-all').addEventListener('click', () => {
  if (rpg.inventory.leather <= 0) { showToast('판매할 가죽이 없어요.'); return; }
  const cnt = rpg.inventory.leather;
  const gain = cnt * SHOP_PRICES.sellLeather;
  rpg.inventory.leather = 0;
  rpg.gold += gain;
  updateStatsUI(); syncStatsPatch();
  showToast(`🧶 가죽 ${cnt}개 전부 판매 (+${gain}G)`);
});
document.getElementById('btn-sell-meat').addEventListener('click', () => {
  if (rpg.inventory.meat <= 0) { showToast('판매할 고기가 없어요.'); return; }
  rpg.inventory.meat -= 1;
  rpg.gold += SHOP_PRICES.sellMeat;
  updateStatsUI(); syncStatsPatch();
  showToast(`🥩 고기 1개 판매 (+${SHOP_PRICES.sellMeat}G)`);
});
document.getElementById('btn-buy-meat').addEventListener('click', () => {
  if (rpg.gold < SHOP_PRICES.buyMeat) { showToast('골드가 부족해요!'); return; }
  rpg.gold -= SHOP_PRICES.buyMeat;
  rpg.inventory.meat += 1;
  updateStatsUI(); syncStatsPatch();
  showToast('🥩 고기 1개 구매 완료!');
});
document.getElementById('btn-buy-wood').addEventListener('click', () => {
  if (rpg.gold < SHOP_PRICES.buyFirewood) { showToast('골드가 부족해요!'); return; }
  rpg.gold -= SHOP_PRICES.buyFirewood;
  rpg.inventory.firewood += 1;
  updateStatsUI(); syncStatsPatch();
  showToast('🪵 땔감 1개 구매 완료!');
});
document.getElementById('btn-buy-potion').addEventListener('click', () => {
  if (rpg.gold < SHOP_PRICES.buyPotion) { showToast('골드가 부족해요!'); return; }
  rpg.gold -= SHOP_PRICES.buyPotion;
  rpg.inventory.potion += 1;
  updateStatsUI(); syncStatsPatch();
  showToast('🧪 회복포션 1개 구매 완료!');
});

// ==================== AI·설정 모달 ====================
const modal = document.getElementById('settings-modal');
function openSettingsModal(e) {
  if (e) e.stopPropagation();
  closeAllDockMenus();
  document.getElementById('settings-api-key').value = getClientApiKey();
  document.getElementById('settings-model').value = getSelectedModel();
  document.getElementById('settings-personality').value = currentPet?.personality || '';
  document.getElementById('modal-ai-status').textContent =
    (getClientApiKey() || serverHasKey || aiMode === 'gemini') ? 'Gemini 연결됨' : '데모 모드';
  modal.classList.remove('hidden');
}
document.getElementById('open-settings-btn').addEventListener('click', openSettingsModal);
document.getElementById('chat-ai-badge').addEventListener('click', openSettingsModal);
document.getElementById('close-settings-btn').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });

document.getElementById('save-settings-btn').addEventListener('click', async () => {
  const newKey = document.getElementById('settings-api-key').value.trim();
  const newModel = document.getElementById('settings-model').value;
  const newPers = document.getElementById('settings-personality').value.trim();
  if (newKey) localStorage.setItem(LOCAL_AI_KEY, newKey);
  else localStorage.removeItem(LOCAL_AI_KEY);
  localStorage.setItem(LOCAL_MODEL_KEY, newModel);

  if (currentPet && newPers && newPers !== currentPet.personality) {
    const matched = PERSONALITY_PRESETS.find(p => p.prompt === newPers);
    const updated = await updatePetInDB(currentPet.id, {
      personality: newPers,
      trait_id: matched ? matched.id : 'custom',
      trait_label: matched ? matched.short : '커스텀 성격',
    });
    currentPet = updated;
  }
  modal.classList.add('hidden');
  renderGameView();
  showToast('설정이 저장됐어요!');
});

document.getElementById('switch-pet-btn').addEventListener('click', () => {
  if (dungeon.active) exitDungeonToCamp();
  if (typeof realDungeon !== 'undefined' && realDungeon.active) exitRealDungeon();
  modal.classList.add('hidden');
  currentPet = null;
  localStorage.removeItem(LOCAL_ROOM_KEY);
  const url = new URL(window.location.href);
  url.searchParams.delete('code');
  window.history.replaceState({}, '', url.toString());
  document.getElementById('setup-code').value = '';
  renderSetupView();
});

document.addEventListener('visibilitychange', () => {
  if (
    document.visibilityState === 'visible' &&
    currentPet &&
    !isBusy &&
    !dungeon.active &&
    !(typeof realDungeon !== 'undefined' && realDungeon.active)
  ) {
    loadAndOpenPet(currentPet.room_code).catch(() => {});
  }
});

// ==================== 초기화 ====================
(async function init() {
  const urlCode = new URLSearchParams(window.location.search).get('code');
  const savedCode = urlCode || localStorage.getItem(LOCAL_ROOM_KEY);
  if (savedCode) {
    try {
      const found = await loadAndOpenPet(savedCode);
      if (found) return;
    } catch (e) { console.warn('초기 로드 실패:', e); }
  }
  renderSetupView();
})();
