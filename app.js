// ==================== Supabase 설정 ====================
const SUPABASE_URL = 'https://okkzybrluxbkygifjjuv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PyyAASBiPrg8nqu32G_sKA_tacjxe8I';
const EDGE_CHAT_URL = `${SUPABASE_URL}/functions/v1/mochipet-chat`;

const LOCAL_ROOM_KEY = 'mochipet_room_code';
const LOCAL_AI_KEY = 'mochipet_gemini_key';
const LOCAL_MODEL_KEY = 'mochipet_gemini_model';

// ==================== 상수 (도트 검사키우기) ====================
const SWORD_CLASSES = [
  { id: 'crimson', label: '홍련 검사', icon: '⚔️' },
  { id: 'azure',   label: '청풍 기사', icon: '🗡️' },
  { id: 'golden',  label: '황금 성검사', icon: '🛡️' },
  { id: 'shadow',  label: '흑야 검사', icon: '🌙' },
];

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
  { id: 'dummy', icon: '⚔️', name: '허수아비 베기', exp: 25, happy: 10, energy: -14, hunger: -8 },
  { id: 'aura',  icon: '⚡', name: '검기 연습',     exp: 35, happy: 14, energy: -18, hunger: -10 },
  { id: 'dash',  icon: '💨', name: '보법 단련',     exp: 20, happy: 12, energy: -12, hunger: -7 },
];

const FOODS = [
  { id: 'onigiri', icon: '🍙', name: '주먹밥',   hunger: 22, happy: 6,  energy: 6 },
  { id: 'skewer',  icon: '🍖', name: '고기꼬치', hunger: 30, happy: 14, energy: 10 },
  { id: 'potion',  icon: '🧪', name: '회복포션', hunger: 14, happy: 10, energy: 22 },
];

const EMOTION_META = {
  happy:     { label: '😊 기분 좋음', emoji: '✨', count: 4, duration: 2800 },
  excited:   { label: '🤩 기세 등등!', emoji: '⚔️', count: 5, duration: 3000 },
  love:      { label: '💕 사부님 최고', emoji: '💖', count: 5, duration: 3000 },
  sad:       { label: '😢 슬퍼해요', emoji: '💧', count: 4, duration: 3400 },
  angry:     { label: '😤 발끈함!', emoji: '💢', count: 4, duration: 3000 },
  surprised: { label: '😲 깜짝 놀람!', emoji: '❗', count: 4, duration: 2600 },
  shy:       { label: '🌸 부끄러워요', emoji: '🌸', count: 5, duration: 3000 },
  curious:   { label: '🤔 궁금해요', emoji: '❓', count: 4, duration: 3000 },
  sleepy:    { label: '😴 졸려요', emoji: '💤', count: 4, duration: 3200 },
  hungry:    { label: '🤤 배고파요', emoji: '🍖', count: 3, duration: 3000 },
  idle:      { label: '⚔️ 수련 대기', emoji: '', count: 0, duration: 0 },
};

// ==================== 앱 상태 ====================
let setupDraft = {
  appearance: 'crimson',
  traitId: 'hotblood',
  traitLabel: '열혈 수련생',
  personality: PERSONALITY_PRESETS[0].prompt,
};

let currentPet = null;
let messages = [];
let aiMode = 'demo';
let serverHasKey = false;
let currentExpression = 'idle';
let activeDockMenu = null;
let isBusy = false;
let resetExprTimer = null;
let toastTimer = null;

// 수련장 이동 & 도트 애니메이션 프레임
let petX = 44;
let facingRight = true;
let isWalking = false;
let walkStopTimer = null;
let roamInterval = null;
let animFrame = 0;

function getClientApiKey() { return localStorage.getItem(LOCAL_AI_KEY) || ''; }
function getSelectedModel() { return localStorage.getItem(LOCAL_MODEL_KEY) || 'gemini-3.5-flash-lite'; }
function normalizeCode(code) { return String(code || '').trim().toLowerCase(); }
function clamp(v, min = 0, max = 100) { return Math.max(min, Math.min(max, Math.round(v))); }
function resolveClassId(ap) { return SWORD_PALETTES[ap] ? ap : 'crimson'; }

function getSwordStats(pet) {
  const meta = (pet && typeof pet.metadata === 'object' && pet.metadata) ? pet.metadata : {};
  return {
    swordLv: Number(meta.swordLv) || 1,
    swordExp: Number(meta.swordExp) || 0,
  };
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

// ==================== 도트 스프라이트 루프 ====================
function redrawSprites() {
  animFrame = (animFrame + 1) % 24;

  // 셋업 미리보기
  const setupCanvas = document.getElementById('setup-sprite-canvas');
  if (setupCanvas && !document.getElementById('setup-view').classList.contains('hidden')) {
    drawSwordsmanPixelArt(setupCanvas, setupDraft.appearance, 'idle', animFrame);
  }

  // 메인 게임 검사
  const petCanvas = document.getElementById('pet-sprite-canvas');
  if (petCanvas && currentPet && !document.getElementById('game-view').classList.contains('hidden')) {
    const drawExpr = isWalking ? 'walk' : currentExpression;
    drawSwordsmanPixelArt(petCanvas, resolveClassId(currentPet.appearance), drawExpr, animFrame);
    // 기본 스프라이트가 왼쪽(검)을 향하므로 오른쪽 이동 시 좌우 반전
    petCanvas.classList.toggle('flip-x', facingRight);
  }
}

setInterval(redrawSprites, 220);

function drawDummyState(hit = false) {
  const c = document.getElementById('dummy-canvas');
  if (c) drawPixelDummy(c, hit);
}

// ==================== 수련장 자유 이동 & 허수아비 베기 ====================
function movePetTo(targetPercent, showWalk = true) {
  const clamped = Math.max(18, Math.min(72, targetPercent));
  const mover = document.getElementById('pet-mover');
  if (!mover) return;

  const dist = Math.abs(clamped - petX);
  if (dist > 2) {
    facingRight = clamped > petX;
  }
  petX = clamped;
  mover.style.left = petX + '%';

  if (showWalk && dist > 3) {
    isWalking = true;
    redrawSprites();
    clearTimeout(walkStopTimer);
    walkStopTimer = setTimeout(() => {
      isWalking = false;
      redrawSprites();
    }, 900);
  }
}

function startPlaygroundRoaming() {
  clearInterval(roamInterval);
  roamInterval = setInterval(() => {
    if (!currentPet || isBusy || currentExpression !== 'idle') return;
    if (Math.random() < 0.5) {
      const nextX = 22 + Math.random() * 44;
      movePetTo(nextX, true);
    }
  }, 5500);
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

function spawnDamagePop(dmg, isCrit = false) {
  const layer = document.getElementById('tap-ripple-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = 'dmg-pop' + (isCrit ? ' crit' : '');
  el.textContent = isCrit ? `CRIT ${dmg}!` : `${dmg}!`;
  el.style.left = (69 + Math.random() * 7) + '%';
  el.style.bottom = '34%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function triggerDummySlashVisual() {
  // 허수아비 바로 왼쪽(58%)으로 이동해서 오른쪽을 바라보며 베기!
  movePetTo(58, true);
  setTimeout(() => {
    facingRight = true;
    isWalking = false;
    setPetExpression('slash', 950);

    const dummyBtn = document.getElementById('training-dummy');
    drawDummyState(true);
    dummyBtn.classList.remove('hit');
    void dummyBtn.offsetWidth;
    dummyBtn.classList.add('hit');

    const { swordLv } = getSwordStats(currentPet);
    const isCrit = Math.random() < 0.3;
    const dmg = Math.round((8 + swordLv * 4 + Math.random() * 6) * (isCrit ? 1.8 : 1));
    spawnDamagePop(dmg, isCrit);
    spawnParticles(isCrit ? '💥' : '✨', 3);

    setTimeout(() => drawDummyState(false), 180);
  }, 380);
}

// ==================== Supabase REST 헬퍼 ====================
function sbHeaders(extra = {}) {
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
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
async function callPetAI(userMessage, actionType = 'chat', actionDetail = '') {
  const { swordLv, swordExp } = getSwordStats(currentPet);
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
        swordLv,
        swordExp,
      },
      history: messages.slice(-6).map(m => ({ sender: m.sender, content: m.content })),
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
  updateAiBadge();
  return data;
}

// ==================== 표정 & 파티클 ====================
function setPetExpression(expr, durationMs = 0) {
  clearTimeout(resetExprTimer);
  currentExpression = expr;
  const wrap = document.getElementById('pet-sprite-wrap');
  if (wrap) wrap.className = `pet-sprite-wrap pet-${expr}`;
  redrawSprites();

  const moodPill = document.getElementById('mood-pill');
  if (EMOTION_META[expr] && expr !== 'idle') {
    moodPill.textContent = EMOTION_META[expr].label;
  } else {
    updateBaseMoodPill();
  }

  if (durationMs > 0) {
    resetExprTimer = setTimeout(() => {
      if (!currentPet) return;
      const baseExpr = currentPet.hunger <= 25 ? 'hungry' : currentPet.energy <= 20 ? 'sleepy' : 'idle';
      setPetExpression(baseExpr, 0);
    }, durationMs);
  }
}

function playEmotionReaction(emotion) {
  const meta = EMOTION_META[emotion] || EMOTION_META.happy;
  setPetExpression(emotion in EMOTION_META ? emotion : 'happy', meta.duration || 2800);
  if (meta.emoji && meta.count > 0) {
    spawnParticles(meta.emoji, meta.count);
  }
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

  redrawSprites();

  const codeInput = document.getElementById('setup-code');
  if (!codeInput.value) {
    codeInput.value = 'sword-' + Math.floor(1000 + Math.random() * 9000);
  }

  const apWrap = document.getElementById('appearance-picker');
  apWrap.innerHTML = SWORD_CLASSES.map(a => `
    <button type="button" data-ap="${a.id}" class="ap-btn ${setupDraft.appearance === a.id ? 'selected' : ''}">
      <span style="font-size:1.15rem">${a.icon}</span>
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

function updateAiBadge() {
  const badge = document.getElementById('ai-mode-badge');
  const connected = aiMode === 'gemini' || Boolean(getClientApiKey()) || serverHasKey;
  badge.textContent = connected
    ? `☁️ 동기화 · ✨ ${getSelectedModel()}`
    : '☁️ 동기화 · 데모 모드';
}

function updateBaseMoodPill() {
  if (!currentPet) return;
  const moodPill = document.getElementById('mood-pill');
  if (currentPet.hunger <= 25) moodPill.textContent = '🤤 배고파요';
  else if (currentPet.energy <= 20) moodPill.textContent = '😴 기력 부족';
  else if (currentPet.happy >= 80) moodPill.textContent = '⚔️ 사기 충천!';
  else if (currentPet.happy >= 50) moodPill.textContent = '😊 수련 준비 완료';
  else moodPill.textContent = '🥺 심심해요';
}

function updateStatsUI() {
  if (!currentPet) return;
  const { swordLv } = getSwordStats(currentPet);
  document.getElementById('sword-lv-badge').textContent = `Lv.${swordLv}`;
  document.getElementById('stat-hunger-val').textContent = currentPet.hunger;
  document.getElementById('stat-happy-val').textContent = currentPet.happy;
  document.getElementById('stat-energy-val').textContent = currentPet.energy;
  document.getElementById('m-hunger').textContent = currentPet.hunger;
  document.getElementById('m-happy').textContent = currentPet.happy;
  document.getElementById('m-energy').textContent = currentPet.energy;
  if (currentExpression === 'idle') updateBaseMoodPill();
}

function renderGameView() {
  document.getElementById('setup-view').classList.add('hidden');
  document.getElementById('game-view').classList.remove('hidden');

  const cls = SWORD_CLASSES.find(x => x.id === resolveClassId(currentPet.appearance)) || SWORD_CLASSES[0];
  document.getElementById('header-avatar').textContent = cls.icon;
  document.getElementById('pet-name-display').textContent = currentPet.name;
  document.getElementById('pet-trait-badge').textContent = currentPet.trait_label || '커스텀 성격';
  document.getElementById('room-code-pill').textContent = `CODE: ${currentPet.room_code}`;

  drawDummyState(false);
  updateAiBadge();
  updateStatsUI();
  setPetExpression(currentExpression, 0);
  renderChatLog(true);
  startPlaygroundRoaming();
}

function setSpeechBubble(text) {
  document.getElementById('speech-bubble').textContent = text;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderChatLog(scrollToBottom = false) {
  const log = document.getElementById('chat-log');
  if (!messages.length) {
    log.innerHTML = `<div class="chat-empty">아직 대화가 없어요. 아래 입력창에서 검사에게 말을 걸어보세요!</div>`;
    return;
  }

  log.innerHTML = messages.map(m => {
    if (m.sender === 'system') {
      return `<div class="msg-row system"><span class="msg-sys">${escapeHtml(m.content)}</span></div>`;
    }
    return `
      <div class="msg-row ${m.sender === 'user' ? 'user' : 'pet'}">
        <div class="msg-bubble">${escapeHtml(m.content)}</div>
      </div>
    `;
  }).join('');

  if (scrollToBottom) {
    requestAnimationFrame(() => {
      log.scrollTop = log.scrollHeight;
    });
  }
}

async function appendAndSyncMessage(sender, content) {
  const optimistic = { sender, content, created_at: new Date().toISOString() };
  messages.push(optimistic);
  if (messages.length > 50) messages = messages.slice(-50);
  renderChatLog(true);
  if (currentPet) {
    insertMessageToDB(currentPet.id, sender, content).catch(() => {});
  }
}

// ==================== 우측 세로 도크 ====================
function closeAllDockMenus() {
  activeDockMenu = null;
  document.getElementById('subtray-train').classList.add('hidden');
  document.getElementById('subtray-feed').classList.add('hidden');
  document.getElementById('btn-train-menu').classList.remove('active');
  document.getElementById('btn-feed-menu').classList.remove('active');
}

function toggleDockMenu(type) {
  if (activeDockMenu === type) {
    closeAllDockMenus();
    return;
  }
  closeAllDockMenus();
  activeDockMenu = type;

  const isTrain = type === 'train';
  const tray = document.getElementById(isTrain ? 'subtray-train' : 'subtray-feed');
  const btn = document.getElementById(isTrain ? 'btn-train-menu' : 'btn-feed-menu');
  const list = isTrain ? TRAINS : FOODS;

  btn.classList.add('active');
  tray.classList.remove('hidden');
  tray.innerHTML = list.map(item => `
    <button type="button" data-id="${item.id}" class="sub-action-btn">
      <span style="font-size:1.1rem">${item.icon}</span>
      <span>${item.name}</span>
    </button>
  `).join('');

  tray.querySelectorAll('.sub-action-btn').forEach(sub => {
    sub.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = list.find(x => x.id === sub.dataset.id);
      closeAllDockMenus();
      if (!item) return;
      if (isTrain) handleTrain(item);
      else handleFeed(item);
    });
  });
}

// ==================== 게임 액션 ====================
async function syncStatsPatch() {
  if (!currentPet) return;
  try {
    await updatePetInDB(currentPet.id, {
      hunger: currentPet.hunger,
      happy: currentPet.happy,
      energy: currentPet.energy,
      metadata: currentPet.metadata || {},
    });
  } catch (e) {
    console.warn('스탯 동기화 실패:', e);
  }
}

function addSwordExp(amount) {
  const { swordLv, swordExp } = getSwordStats(currentPet);
  let nextExp = swordExp + amount;
  let nextLv = swordLv;
  let leveledUp = false;
  while (nextExp >= 100) {
    nextExp -= 100;
    nextLv += 1;
    leveledUp = true;
  }
  currentPet.metadata = { ...(currentPet.metadata || {}), swordLv: nextLv, swordExp: nextExp };
  if (leveledUp) {
    showToast(`🎉 검술 레벨 업! Lv.${nextLv}`);
    spawnParticles('⭐', 6);
  }
  return leveledUp;
}

async function handleTrain(train) {
  if (isBusy || !currentPet) return;
  if (currentPet.energy < 10) {
    playEmotionReaction('sleepy');
    const msg = '기력이 바닥났어요... 오른쪽 모닥불 휴식 버튼 눌러주세요! 🔥';
    setSpeechBubble(msg);
    await appendAndSyncMessage('pet', msg);
    return;
  }
  isBusy = true;

  triggerDummySlashVisual();
  const leveledUp = addSwordExp(train.exp);
  currentPet.happy = clamp(currentPet.happy + train.happy);
  currentPet.energy = clamp(currentPet.energy + train.energy);
  currentPet.hunger = clamp(currentPet.hunger + train.hunger);
  updateStatsUI();
  syncStatsPatch();

  setSpeechBubble('하압!! ⚔️');
  await appendAndSyncMessage('system', `${train.icon} ${train.name} 완료! (EXP +${train.exp}${leveledUp ? ' · LEVEL UP!' : ''})`);

  try {
    const res = await callPetAI('', 'train', train.name);
    setTimeout(async () => {
      setSpeechBubble(res.reply);
      playEmotionReaction(res.emotion || 'excited');
      await appendAndSyncMessage('pet', res.reply);
      isBusy = false;
    }, 750);
  } catch (e) {
    setSpeechBubble('수련 완료! ⚔️');
    isBusy = false;
  }
}

async function handleFeed(food) {
  if (isBusy || !currentPet) return;
  isBusy = true;

  movePetTo(26, true);
  currentPet.hunger = clamp(currentPet.hunger + food.hunger);
  currentPet.happy = clamp(currentPet.happy + food.happy);
  currentPet.energy = clamp(currentPet.energy + food.energy);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles(food.icon, 4);
  setPetExpression('eating', 1500);
  setSpeechBubble('냠냠...');
  await appendAndSyncMessage('system', `${food.icon} ${food.name}을(를) 먹었어요`);

  try {
    const res = await callPetAI('', 'feed', food.name);
    setSpeechBubble(res.reply);
    playEmotionReaction(res.emotion || 'happy');
    await appendAndSyncMessage('pet', res.reply);
  } catch (e) {
    setSpeechBubble('잘 먹었습니다!');
  } finally {
    isBusy = false;
  }
}

async function handleRest() {
  if (isBusy || !currentPet) return;
  closeAllDockMenus();
  isBusy = true;

  movePetTo(22, true);
  const stage = document.getElementById('pet-stage');
  stage.classList.remove('training-bg');
  stage.classList.add('training-bg-night');

  currentPet.energy = clamp(currentPet.energy + 32);
  currentPet.hunger = clamp(currentPet.hunger - 5);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles('💤', 4);
  setPetExpression('sleepy', 2200);
  setSpeechBubble('모닥불 앞에서 잠깐 쉬는 중... 🔥');
  await appendAndSyncMessage('system', '🔥 모닥불 앞에서 기력을 회복했어요');

  try {
    const res = await callPetAI('', 'rest', '');
    setTimeout(async () => {
      stage.classList.remove('training-bg-night');
      stage.classList.add('training-bg');
      setSpeechBubble(res.reply);
      playEmotionReaction(res.emotion || 'happy');
      await appendAndSyncMessage('pet', res.reply);
      isBusy = false;
    }, 900);
  } catch (e) {
    stage.classList.remove('training-bg-night');
    stage.classList.add('training-bg');
    isBusy = false;
  }
}

async function handlePetTouch() {
  if (isBusy || !currentPet) return;
  closeAllDockMenus();
  isBusy = true;

  currentPet.happy = clamp(currentPet.happy + 6);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles('💖', 4);
  setPetExpression('love', 1600);

  try {
    const res = await callPetAI('', 'pet', '');
    setSpeechBubble(res.reply);
    playEmotionReaction(res.emotion || 'love');
  } catch (e) {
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

  movePetTo(45, true);
  await appendAndSyncMessage('user', cleaned);
  setPetExpression('curious', 0);
  setSpeechBubble('음... 생각 중...');

  try {
    const res = await callPetAI(cleaned, 'chat', '');
    setSpeechBubble(res.reply);
    playEmotionReaction(res.emotion || 'happy');
    await appendAndSyncMessage('pet', res.reply);
    if (res.warning) {
      showToast('Gemini 키 확인 필요: 데모 응답으로 대체됨');
    }
  } catch (e) {
    setPetExpression('sad', 2000);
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

  const minsPassed = Math.floor((Date.now() - new Date(pet.updated_at).getTime()) / 60000);
  if (minsPassed >= 5) {
    pet.hunger = clamp(pet.hunger - Math.min(30, Math.floor(minsPassed * 0.4)));
    pet.happy = clamp(pet.happy - Math.min(20, Math.floor(minsPassed * 0.25)));
    pet.energy = clamp(pet.energy + Math.min(25, Math.floor(minsPassed * 0.4)));
    updatePetInDB(pet.id, { hunger: pet.hunger, happy: pet.happy, energy: pet.energy }).catch(() => {});
  }

  currentPet = pet;
  syncUrlCode(pet.room_code);
  messages = await fetchMessagesFromDB(pet.id);
  renderGameView();

  const lastPetMsg = [...messages].reverse().find(m => m.sender === 'pet');
  setSpeechBubble(lastPetMsg ? lastPetMsg.content : `사부님! 허수아비를 눌러 검술 수련해 봐요! ⚔️`);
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

  if (code.length < 2) {
    errEl.textContent = '코드를 2글자 이상 입력해 주세요.';
    errEl.classList.remove('hidden');
    return;
  }

  try {
    const ok = await loadAndOpenPet(code);
    if (!ok) {
      errEl.textContent = `"${code}" 코드로 등록된 검사가 없어요. 새 검사 만들기 탭에서 시작해 보세요!`;
      errEl.classList.remove('hidden');
    } else {
      showToast('☁️ 검사를 불러왔어요!');
    }
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  }
});

document.getElementById('start-btn').addEventListener('click', async () => {
  const errEl = document.getElementById('adopt-error');
  errEl.classList.add('hidden');

  const nameVal = document.getElementById('setup-name').value.trim() || '칸나';
  const codeVal = normalizeCode(document.getElementById('setup-code').value);
  const persVal = document.getElementById('setup-personality-text').value.trim() || PERSONALITY_PRESETS[0].prompt;

  if (codeVal.length < 2 || codeVal.length > 32) {
    errEl.textContent = '기기 연동 코드는 2~32자로 입력해 주세요.';
    errEl.classList.remove('hidden');
    return;
  }

  const matched = PERSONALITY_PRESETS.find(p => p.prompt === persVal);
  const startBtn = document.getElementById('start-btn');
  startBtn.disabled = true;
  startBtn.textContent = '수련장 입장 중...';

  try {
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
      metadata: { swordLv: 1, swordExp: 0 },
    });

    currentPet = created;
    syncUrlCode(created.room_code);
    messages = [];
    renderGameView();

    const greet = `안녕 사부님! 견습 검사 ${created.name}입니다! 허수아비를 누르거나 말을 걸어주세요! ⚔️`;
    setSpeechBubble(greet);
    await appendAndSyncMessage('pet', greet);
    playEmotionReaction('excited');
    showToast('⚔️ 새 검사가 클라우드에 저장됐어요!');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    startBtn.disabled = false;
    startBtn.textContent = '수련 시작하기 ⚔️';
  }
});

// 수련장 바닥 탭 → 검사가 걸어감
document.getElementById('pet-stage').addEventListener('click', (e) => {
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

// 허수아비 클릭 → 바로 달려가 검술 베기!
document.getElementById('training-dummy').addEventListener('click', (e) => {
  e.stopPropagation();
  closeAllDockMenus();
  handleTrain(TRAINS[0]);
});

document.getElementById('btn-train-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleDockMenu('train');
});
document.getElementById('btn-feed-menu').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleDockMenu('feed');
});
document.getElementById('btn-rest').addEventListener('click', (e) => {
  e.stopPropagation();
  handleRest();
});
document.getElementById('btn-pet-dock').addEventListener('click', (e) => {
  e.stopPropagation();
  handlePetTouch();
});
document.getElementById('pet-click-target').addEventListener('click', (e) => {
  e.stopPropagation();
  handlePetTouch();
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.right-action-dock')) closeAllDockMenus();
});

document.getElementById('chat-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('chat-input');
  const val = input.value;
  input.value = '';
  handleSendChat(val);
});

document.querySelectorAll('.quick-chip').forEach(chip => {
  chip.addEventListener('click', () => handleSendChat(chip.textContent));
});

document.getElementById('clear-chat-btn').addEventListener('click', async () => {
  if (!currentPet) return;
  messages = [];
  renderChatLog(false);
  await clearMessagesInDB(currentPet.id);
  showToast('대화 기록을 비웠어요');
});

document.getElementById('copy-link-btn').addEventListener('click', async (e) => {
  e.stopPropagation();
  if (!currentPet) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(currentPet.room_code)}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('🔗 기기 연동 링크가 복사됐어요!');
  } catch {
    prompt('아래 링크를 복사해서 다른 기기에서 열어주세요:', shareUrl);
  }
});

const modal = document.getElementById('settings-modal');
document.getElementById('open-settings-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  closeAllDockMenus();
  document.getElementById('settings-api-key').value = getClientApiKey();
  document.getElementById('settings-model').value = getSelectedModel();
  document.getElementById('settings-personality').value = currentPet?.personality || '';
  document.getElementById('modal-ai-status').textContent =
    (getClientApiKey() || serverHasKey || aiMode === 'gemini') ? 'Gemini 연결됨' : '데모 모드';
  modal.classList.remove('hidden');
});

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
  if (document.visibilityState === 'visible' && currentPet && !isBusy) {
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
    } catch (e) {
      console.warn('초기 로드 실패:', e);
    }
  }
  renderSetupView();
})();
