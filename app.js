// ==================== Supabase 설정 ====================
const SUPABASE_URL = 'https://okkzybrluxbkygifjjuv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PyyAASBiPrg8nqu32G_sKA_tacjxe8I';
const EDGE_CHAT_URL = `${SUPABASE_URL}/functions/v1/mochipet-chat`;

const LOCAL_ROOM_KEY = 'mochipet_room_code';
const LOCAL_AI_KEY = 'mochipet_gemini_key';
const LOCAL_MODEL_KEY = 'mochipet_gemini_model';

// ==================== 상수 ====================
const APPEARANCES = [
  { id: 'cream', label: '크림 모찌', icon: '🍡', body: '#fff7ed', shade: '#fed7aa', cheek: '#fda4af', ear: '#ffedd5' },
  { id: 'peach', label: '복숭아', icon: '🍑', body: '#ffe4e6', shade: '#fecdd3', cheek: '#fb7185', ear: '#fda4af' },
  { id: 'mint',  label: '민트 젤리', icon: '🫧', body: '#d1fae5', shade: '#a7f3d0', cheek: '#f472b6', ear: '#6ee7b7' },
  { id: 'sky',   label: '구름 냥이', icon: '☁️', body: '#e0f2fe', shade: '#bae6fd', cheek: '#f9a8d4', ear: '#7dd3fc' },
];

const PERSONALITY_PRESETS = [
  {
    id: 'cute',
    label: '🐣 애교쟁이',
    short: '애교쟁이',
    prompt: '말끝에 "~웅", "~냥" 같은 귀여운 어미를 자주 쓰고, 주인님을 세상에서 제일 좋아하며 반갑게 애교를 부리는 밝은 성격.'
  },
  {
    id: 'tsundere',
    label: '😎 시크 츤데레',
    short: '시크 츤데레',
    prompt: '겉으로는 무뚝뚝하고 쿨한 척("흥, 딱히 기다린 건 아니거든")하지만 속으로는 주인님을 엄청 아끼고 칭찬받으면 수줍어하는 성격.'
  },
  {
    id: 'curious',
    label: '🤓 호기심 대장',
    short: '호기심 대장',
    prompt: '세상 모든 게 신기해서 질문을 잘 던지고, 엉뚱하지만 사랑스러운 상상을 자주 하는 에너지 넘치는 탐험가 성격.'
  },
  {
    id: 'foodie',
    label: '😴 느긋한 먹보',
    short: '느긋한 먹보',
    prompt: '항상 여유롭고 느긋한 말투("으음~", "좋다아~")를 쓰며, 맛있는 음식과 낮잠을 세상에서 제일 행복하게 여기는 성격.'
  }
];

const FOODS = [
  { id: 'onigiri', icon: '🍙', name: '주먹밥', hunger: 22, happy: 6, energy: 6 },
  { id: 'cake',    icon: '🍰', name: '딸기케이크', hunger: 16, happy: 18, energy: 5 },
  { id: 'fish',    icon: '🐟', name: '붕어빵', hunger: 26, happy: 10, energy: 8 },
];

const PLAYS = [
  { id: 'ball',  icon: '🎾', name: '공놀이', happy: 18, energy: -14, hunger: -8 },
  { id: 'hide',  icon: '🫣', name: '숨바꼭질', happy: 15, energy: -10, hunger: -6 },
  { id: 'dance', icon: '🎵', name: '같이 춤추기', happy: 22, energy: -16, hunger: -10 },
];

// ==================== 앱 상태 ====================
let setupDraft = {
  appearance: 'cream',
  traitId: 'cute',
  traitLabel: '애교쟁이',
  personality: PERSONALITY_PRESETS[0].prompt,
};

let currentPet = null; // DB row
let messages = [];
let aiMode = 'demo'; // 'gemini' | 'demo'
let serverHasKey = false;
let currentExpression = 'idle';
let activeSubtray = null;
let isBusy = false;
let resetExprTimer = null;
let toastTimer = null;

function getClientApiKey() {
  return localStorage.getItem(LOCAL_AI_KEY) || '';
}

function getSelectedModel() {
  return localStorage.getItem(LOCAL_MODEL_KEY) || 'gemini-3.5-flash-lite';
}

function normalizeCode(code) {
  return String(code || '').trim().toLowerCase();
}

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

// ==================== Supabase REST API 헬퍼 ====================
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
  if (!res.ok) throw new Error('펫 정보를 불러오지 못했습니다.');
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
      throw new Error('이미 사용 중인 펫 코드입니다. 다른 코드를 입력하거나 "코드로 불러오기"를 이용해 주세요.');
    }
    throw new Error(err.message || '펫 생성에 실패했습니다.');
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
    `${SUPABASE_URL}/rest/v1/mochipet_messages?pet_id=eq.${encodeURIComponent(petId)}&select=*&order=created_at.desc&limit=40`,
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
      },
      history: messages.slice(-6).map(m => ({ sender: m.sender, content: m.content })),
      userMessage,
      actionType,
      actionDetail,
      model: getSelectedModel(),
      clientApiKey: getClientApiKey(),
    }),
  });

  if (!res.ok) {
    throw new Error(`AI 응답 오류 (${res.status})`);
  }
  const data = await res.json();
  aiMode = data.mode || 'demo';
  serverHasKey = Boolean(data.hasServerKey);
  updateAiBadge();
  return data;
}

// ==================== SVG 펫 렌더러 ====================
function renderPetSVG(appearanceId, expr = 'idle') {
  const a = APPEARANCES.find(x => x.id === appearanceId) || APPEARANCES[0];

  let eyes = `
    <g class="eye-blink">
      <circle cx="44" cy="58" r="5" fill="#1e293b"/>
      <circle cx="42.5" cy="56.2" r="1.8" fill="#ffffff"/>
      <circle cx="76" cy="58" r="5" fill="#1e293b"/>
      <circle cx="74.5" cy="56.2" r="1.8" fill="#ffffff"/>
    </g>`;

  if (expr === 'happy' || expr === 'playing') {
    eyes = `
      <path d="M38 59 Q44 51 50 59" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <path d="M70 59 Q76 51 82 59" stroke="#1e293b" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  } else if (expr === 'sleepy') {
    eyes = `
      <path d="M38 59 Q44 63 50 59" stroke="#1e293b" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M70 59 Q76 63 82 59" stroke="#1e293b" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  } else if (expr === 'hungry') {
    eyes = `
      <circle cx="44" cy="59" r="4.5" fill="#1e293b"/>
      <circle cx="76" cy="59" r="4.5" fill="#1e293b"/>
      <path d="M38 52 L48 54" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M82 52 L72 54" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>`;
  }

  let mouth = `<path d="M55 67 Q60 72 65 67" stroke="#1e293b" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
  if (expr === 'eating') {
    mouth = `<ellipse cx="60" cy="69" rx="6" ry="5.5" fill="#fb7185" stroke="#1e293b" stroke-width="2.5"/>`;
  } else if (expr === 'happy' || expr === 'playing') {
    mouth = `<path d="M53 66 Q60 76 67 66 Z" fill="#fb7185" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>`;
  } else if (expr === 'hungry') {
    mouth = `<path d="M55 71 Q60 66 65 71" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
  } else if (expr === 'sleepy') {
    mouth = `<circle cx="60" cy="69" r="3" fill="#1e293b"/>`;
  } else if (expr === 'thinking') {
    mouth = `<path d="M56 69 L64 68" stroke="#1e293b" stroke-width="2.6" stroke-linecap="round"/>`;
  }

  let ears = `
    <ellipse cx="34" cy="30" rx="10" ry="15" transform="rotate(-18 34 30)" fill="${a.ear}" stroke="#334155" stroke-width="3"/>
    <ellipse cx="86" cy="30" rx="10" ry="15" transform="rotate(18 86 30)" fill="${a.ear}" stroke="#334155" stroke-width="3"/>`;
  if (appearanceId === 'sky') {
    ears = `
      <polygon points="28,42 32,16 50,34" fill="${a.ear}" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="92,42 88,16 70,34" fill="${a.ear}" stroke="#334155" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (appearanceId === 'mint') {
    ears = `<circle cx="60" cy="22" r="8" fill="${a.ear}" stroke="#334155" stroke-width="3"/>`;
  }

  return `
    <svg viewBox="0 0 120 120" width="100%" height="100%">
      ${ears}
      <path d="M22 68 C22 36 38 26 60 26 C82 26 98 36 98 68 C98 92 84 102 60 102 C36 102 22 92 22 68 Z"
            fill="${a.body}" stroke="#334155" stroke-width="3.2"/>
      <path d="M28 80 C34 95 86 95 92 80 C88 94 76 99 60 99 C44 99 32 94 28 80 Z"
            fill="${a.shade}" opacity="0.7"/>
      <ellipse cx="34" cy="66" rx="6.5" ry="3.8" fill="${a.cheek}" opacity="0.55"/>
      <ellipse cx="86" cy="66" rx="6.5" ry="3.8" fill="${a.cheek}" opacity="0.55"/>
      <ellipse cx="26" cy="74" rx="6" ry="4.5" transform="rotate(-25 26 74)" fill="${a.body}" stroke="#334155" stroke-width="2.5"/>
      <ellipse cx="94" cy="74" rx="6" ry="4.5" transform="rotate(25 94 74)" fill="${a.body}" stroke="#334155" stroke-width="2.5"/>
      ${eyes}
      ${mouth}
    </svg>
  `;
}

function setPetExpression(expr, durationMs = 0) {
  clearTimeout(resetExprTimer);
  currentExpression = expr;
  const sprite = document.getElementById('pet-sprite');
  if (!sprite || !currentPet) return;
  sprite.innerHTML = renderPetSVG(currentPet.appearance, expr);
  sprite.className = 'pet-sprite ' + (
    expr === 'happy' ? 'pet-happy' :
    expr === 'eating' ? 'pet-eating' :
    expr === 'playing' ? 'pet-playing' :
    expr === 'thinking' ? 'pet-thinking' : 'pet-idle'
  );

  if (durationMs > 0) {
    resetExprTimer = setTimeout(() => {
      if (!currentPet) return;
      const baseExpr = currentPet.hunger <= 25 ? 'hungry' : currentPet.energy <= 20 ? 'sleepy' : 'idle';
      setPetExpression(baseExpr, 0);
    }, durationMs);
  }
}

function spawnParticles(emoji, count = 4) {
  const layer = document.getElementById('particle-layer');
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.textContent = emoji;
    el.className = 'particle-anim';
    el.style.left = (34 + Math.random() * 32) + '%';
    el.style.top = (42 + Math.random() * 18) + '%';
    el.style.animationDelay = (i * 90) + 'ms';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }
}

function spawnFoodFly(emoji) {
  const layer = document.getElementById('particle-layer');
  const el = document.createElement('span');
  el.textContent = emoji;
  el.className = 'food-anim';
  el.style.left = '48%';
  el.style.top = '54%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

// ==================== UI 렌더링 ====================
function renderSetupView() {
  document.getElementById('setup-view').classList.remove('hidden');
  document.getElementById('game-view').classList.add('hidden');

  document.getElementById('setup-pet-preview').innerHTML = renderPetSVG(setupDraft.appearance, 'idle');

  const codeInput = document.getElementById('setup-code');
  if (!codeInput.value) {
    codeInput.value = 'mochi-' + Math.floor(1000 + Math.random() * 9000);
  }

  const apWrap = document.getElementById('appearance-picker');
  apWrap.innerHTML = APPEARANCES.map(a => `
    <button type="button" data-ap="${a.id}" class="ap-btn ${setupDraft.appearance === a.id ? 'selected' : ''}">
      <span style="font-size:1.2rem">${a.icon}</span>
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
    ? `☁️ 클라우드 동기화 · ✨ ${getSelectedModel()}`
    : '☁️ 클라우드 동기화 · 데모 모드 (설정에서 Gemini 연결)';
}

function renderGameView() {
  document.getElementById('setup-view').classList.add('hidden');
  document.getElementById('game-view').classList.remove('hidden');

  const ap = APPEARANCES.find(x => x.id === currentPet.appearance) || APPEARANCES[0];
  document.getElementById('header-avatar').textContent = ap.icon;
  document.getElementById('pet-name-display').textContent = currentPet.name;
  document.getElementById('pet-trait-badge').textContent = currentPet.trait_label || '커스텀 성격';
  document.getElementById('room-code-pill').textContent = `코드: ${currentPet.room_code}`;

  updateAiBadge();
  updateStatsUI();
  setPetExpression(currentExpression, 0);
  renderChatLog();
}

function updateStatsUI() {
  if (!currentPet) return;
  document.getElementById('stat-hunger-val').textContent = currentPet.hunger;
  document.getElementById('stat-hunger-bar').style.width = currentPet.hunger + '%';
  document.getElementById('stat-happy-val').textContent = currentPet.happy;
  document.getElementById('stat-happy-bar').style.width = currentPet.happy + '%';
  document.getElementById('stat-energy-val').textContent = currentPet.energy;
  document.getElementById('stat-energy-bar').style.width = currentPet.energy + '%';

  const moodPill = document.getElementById('mood-pill');
  if (currentPet.hunger <= 25) moodPill.textContent = '🤤 배고파요';
  else if (currentPet.energy <= 20) moodPill.textContent = '😴 졸려요';
  else if (currentPet.happy >= 80) moodPill.textContent = '🥰 최고로 행복';
  else if (currentPet.happy >= 50) moodPill.textContent = '😊 기분 좋음';
  else moodPill.textContent = '🥺 심심해요';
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

function renderChatLog() {
  const log = document.getElementById('chat-log');
  if (!messages.length) {
    log.innerHTML = `<div class="chat-empty">아직 대화가 없어요. 먼저 인사를 건네보세요!</div>`;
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

  log.scrollTop = log.scrollHeight;
}

async function appendAndSyncMessage(sender, content) {
  const optimistic = { sender, content, created_at: new Date().toISOString() };
  messages.push(optimistic);
  if (messages.length > 40) messages = messages.slice(-40);
  renderChatLog();
  if (currentPet) {
    insertMessageToDB(currentPet.id, sender, content).catch(() => {});
  }
}

// ==================== 게임 액션 ====================
function toggleSubtray(type) {
  const tray = document.getElementById('action-subtray');
  const itemsWrap = document.getElementById('subtray-items');

  if (activeSubtray === type) {
    activeSubtray = null;
    tray.classList.add('hidden');
    return;
  }

  activeSubtray = type;
  tray.classList.remove('hidden');

  const list = type === 'feed' ? FOODS : PLAYS;
  itemsWrap.innerHTML = list.map(item => `
    <button type="button" data-id="${item.id}" class="sub-action-btn">
      <span style="font-size:1.2rem">${item.icon}</span>
      <span>${item.name}</span>
    </button>
  `).join('');

  itemsWrap.querySelectorAll('.sub-action-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = list.find(x => x.id === btn.dataset.id);
      if (!item) return;
      activeSubtray = null;
      tray.classList.add('hidden');
      if (type === 'feed') handleFeed(item);
      else handlePlay(item);
    });
  });
}

async function syncStatsPatch() {
  if (!currentPet) return;
  try {
    await updatePetInDB(currentPet.id, {
      hunger: currentPet.hunger,
      happy: currentPet.happy,
      energy: currentPet.energy,
    });
  } catch (e) {
    console.warn('스탯 동기화 실패:', e);
  }
}

async function handleFeed(food) {
  if (isBusy || !currentPet) return;
  isBusy = true;

  currentPet.hunger = clamp(currentPet.hunger + food.hunger);
  currentPet.happy = clamp(currentPet.happy + food.happy);
  currentPet.energy = clamp(currentPet.energy + food.energy);
  updateStatsUI();
  syncStatsPatch();

  spawnFoodFly(food.icon);
  spawnParticles('✨', 4);
  setPetExpression('eating', 1800);
  setSpeechBubble('냠냠...');
  await appendAndSyncMessage('system', `${food.icon} ${food.name}을(를) 주었어요`);

  try {
    const res = await callPetAI('', 'feed', food.name);
    setSpeechBubble(res.reply);
    await appendAndSyncMessage('pet', res.reply);
  } catch (e) {
    setSpeechBubble('냠냠 맛있어!');
  } finally {
    isBusy = false;
  }
}

async function handlePlay(play) {
  if (isBusy || !currentPet) return;
  if (currentPet.energy < 10) {
    setPetExpression('sleepy', 1800);
    const msg = '으으 너무 졸려서 놀 힘이 없어... 잠깐 쉬게 해줘! 🌙';
    setSpeechBubble(msg);
    await appendAndSyncMessage('pet', msg);
    return;
  }
  isBusy = true;

  currentPet.happy = clamp(currentPet.happy + play.happy);
  currentPet.energy = clamp(currentPet.energy + play.energy);
  currentPet.hunger = clamp(currentPet.hunger + play.hunger);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles(play.icon, 5);
  setPetExpression('playing', 1900);
  setSpeechBubble('신난다!!');
  await appendAndSyncMessage('system', `${play.icon} 함께 ${play.name}을(를) 했어요`);

  try {
    const res = await callPetAI('', 'play', play.name);
    setSpeechBubble(res.reply);
    await appendAndSyncMessage('pet', res.reply);
  } catch (e) {
    setSpeechBubble('너무 재밌었어!');
  } finally {
    isBusy = false;
  }
}

async function handleRest() {
  if (isBusy || !currentPet) return;
  isBusy = true;

  const stage = document.getElementById('pet-stage');
  stage.classList.remove('stage-bg');
  stage.classList.add('stage-bg-night');

  currentPet.energy = clamp(currentPet.energy + 30);
  currentPet.hunger = clamp(currentPet.hunger - 5);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles('💤', 4);
  setPetExpression('sleepy', 2000);
  setSpeechBubble('쿨쿨... 잠깐 쉬는 중...');
  await appendAndSyncMessage('system', '🌙 잠깐 낮잠을 자고 에너지를 회복했어요');

  try {
    const res = await callPetAI('', 'rest', '');
    setTimeout(async () => {
      stage.classList.remove('stage-bg-night');
      stage.classList.add('stage-bg');
      setSpeechBubble(res.reply);
      await appendAndSyncMessage('pet', res.reply);
      isBusy = false;
    }, 850);
  } catch (e) {
    stage.classList.remove('stage-bg-night');
    stage.classList.add('stage-bg');
    isBusy = false;
  }
}

async function handlePetTouch() {
  if (isBusy || !currentPet) return;
  isBusy = true;

  currentPet.happy = clamp(currentPet.happy + 5);
  updateStatsUI();
  syncStatsPatch();

  spawnParticles('💖', 4);
  setPetExpression('happy', 1500);

  try {
    const res = await callPetAI('', 'pet', '');
    setSpeechBubble(res.reply);
  } catch (e) {
    setSpeechBubble('헤헤 기분 좋아! 💕');
  } finally {
    isBusy = false;
  }
}

async function handleSendChat(text) {
  const cleaned = text.trim();
  if (!cleaned || isBusy || !currentPet) return;
  isBusy = true;

  await appendAndSyncMessage('user', cleaned);
  setPetExpression('thinking', 0);
  setSpeechBubble('음... 생각 중...');

  try {
    const res = await callPetAI(cleaned, 'chat', '');
    setPetExpression('happy', 1500);
    setSpeechBubble(res.reply);
    await appendAndSyncMessage('pet', res.reply);
    if (res.warning) {
      showToast('Gemini 키 확인 필요: 데모 응답으로 대체됨');
    }
  } catch (e) {
    setPetExpression('idle', 0);
    setSpeechBubble('잠깐 통신이 흔들렸어. 다시 말해줄래?');
  } finally {
    isBusy = false;
  }
}

// ==================== 펫 로드 & URL 연동 ====================
function syncUrlCode(roomCode) {
  const url = new URL(window.location.href);
  url.searchParams.set('code', roomCode);
  window.history.replaceState({}, '', url.toString());
  localStorage.setItem(LOCAL_ROOM_KEY, roomCode);
}

async function loadAndOpenPet(roomCode) {
  const pet = await fetchPetByCode(roomCode);
  if (!pet) return false;

  // 마지막 업데이트 이후 경과 시간 반영 (부드럽게)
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
  setSpeechBubble(lastPetMsg ? lastPetMsg.content : `다시 만나서 반가워! 나는 ${pet.name}이야!`);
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
    errEl.textContent = '펫 코드를 2글자 이상 입력해 주세요.';
    errEl.classList.remove('hidden');
    return;
  }

  try {
    const ok = await loadAndOpenPet(code);
    if (!ok) {
      errEl.textContent = `"${code}" 코드로 등록된 펫이 없어요. 새 펫 입양 탭에서 만들어 보세요!`;
      errEl.classList.remove('hidden');
    } else {
      showToast('☁️ 펫을 불러왔어요!');
    }
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  }
});

document.getElementById('start-btn').addEventListener('click', async () => {
  const errEl = document.getElementById('adopt-error');
  errEl.classList.add('hidden');

  const nameVal = document.getElementById('setup-name').value.trim() || '몽실이';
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
  startBtn.textContent = '알을 깨는 중...';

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
    });

    currentPet = created;
    syncUrlCode(created.room_code);
    messages = [];
    renderGameView();

    const greet = `안녕 주인님! 나는 ${created.name}이야. 앞으로 나랑 밥도 먹고 신나게 놀아줘! ✨`;
    setSpeechBubble(greet);
    await appendAndSyncMessage('pet', greet);
    spawnParticles('🎉', 6);
    setPetExpression('happy', 1800);
    showToast('🎉 새 펫이 클라우드에 저장됐어요!');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.classList.remove('hidden');
  } finally {
    startBtn.disabled = false;
    startBtn.textContent = '알 깨고 만나기 🐣';
  }
});

document.getElementById('btn-feed-menu').addEventListener('click', () => toggleSubtray('feed'));
document.getElementById('btn-play-menu').addEventListener('click', () => toggleSubtray('play'));
document.getElementById('btn-rest').addEventListener('click', handleRest);
document.getElementById('pet-click-target').addEventListener('click', handlePetTouch);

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
  renderChatLog();
  await clearMessagesInDB(currentPet.id);
  showToast('대화 기록을 비웠어요');
});

document.getElementById('copy-link-btn').addEventListener('click', async () => {
  if (!currentPet) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}?code=${encodeURIComponent(currentPet.room_code)}`;
  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast('🔗 기기 연동 링크가 복사됐어요!');
  } catch {
    prompt('아래 링크를 복사해서 다른 기기에서 열어주세요:', shareUrl);
  }
});

// 설정 모달
const modal = document.getElementById('settings-modal');
document.getElementById('open-settings-btn').addEventListener('click', () => {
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

// 탭으로 돌아올 때 다른 기기의 변경사항 자동 동기화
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
