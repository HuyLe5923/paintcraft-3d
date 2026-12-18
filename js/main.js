// ============================================================================
// MAIN.JS - Game Loop, Minecraft UI State Machine, 9-Slot Hotbar & 2 Books
// ============================================================================

import * as THREE from 'three';
import {
    CAMERA_CONFIG,
    FILL_MODES,
    FILL_SPEEDS,
    GRID_CONFIG,
    HOTBAR_SLOTS,
    PAINT_PALETTE,
    WORLD_CONFIG,
} from './config.js';
import { I18nManager } from './i18n.js';
import { setupDuel } from './duel.js';
import { CanvasBoard } from './canvasBoard.js';
import { HighscoreManager, formatTimeMs } from './highscore.js';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { CameraController } from './camera.js';
import { ProjectileSystem } from './projectile.js';
import { SoundManager } from './sound.js';
import { BookController } from './books.js';
import { getHotbarIconDataUrl } from './textures.js';

// ==================== 1. RENDERER (ACES FILMIC + SOFT SHADOWS) ====================
const i18n = new I18nManager();

const container = document.getElementById('game-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    CAMERA_CONFIG.tpsFov,
    window.innerWidth / window.innerHeight,
    0.08,
    160
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
container.appendChild(renderer.domElement);

// ==================== 2. CORE SYSTEMS ====================
const canvasBoard = new CanvasBoard(0, i18n);
const highscore = new HighscoreManager();
highscore.renderBoardTexture(canvasBoard.level, i18n);

const world = createWorld(scene, canvasBoard, highscore);
const player = new Player(scene);
const camCtrl = new CameraController(scene, camera);
const projectiles = new ProjectileSystem(scene);
const sound = new SoundManager();

const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
const muzzleWorldPos = new THREE.Vector3();
const envNormalMatrix = new THREE.Matrix3();
const envHitNormal = new THREE.Vector3();
const aimHitScratch = { gx: 0, gy: 0, worldPoint: new THREE.Vector3() };
const winConfettiPos = new THREE.Vector3(
    WORLD_CONFIG.mainFrame.x,
    WORLD_CONFIG.mainFrame.y,
    WORLD_CONFIG.mainFrame.z
);

// ==================== 3. STATE ====================
const input = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    aimHold: false,
    aimToggle: false,
};

let uiMode = 'TITLE'; // 'TITLE' | 'PLAYING' | 'BOOK' | 'PAUSED'
let hasEnteredGame = false;
let bookReturnToTitle = false;
let lastPointerUnlockAt = 0;
let lockCooldownPrompt = false;
let lockPromptTimer = null;

let activeSlotIndex = 0;      // 0..8 tren Hotbar 9 o
let lastPaintSlotIndex = 0;   // 0..5 de tu quay ve sung son khi dong sach
let currentFillMode = 'QUEUE';
let currentSpeedIndex = 1;
let isLocked = false;
let lastAimHit = null;
let toastTimer = null;
let itemLabelTimer = null;

// Timer cho tung man
let timerState = 'IDLE'; // 'IDLE' | 'RUNNING' | 'FINISHED'
let elapsedMs = 0;
let shotsCount = 0;
let celebratedWin = false;
let lastWinRecord = null;

// Dirty-check cache cho HUD (khong ghi DOM vo ich 60fps)
const hudCache = {};
function setTextCached(el, key, value) {
    if (hudCache[key] !== value) {
        hudCache[key] = value;
        el.textContent = value;
    }
}
function setClassCached(el, key, value) {
    if (hudCache[key] !== value) {
        hudCache[key] = value;
        el.className = value;
    }
}

// ==================== 4. DOM ELEMENTS ====================
const hudRootEl           = document.getElementById('hud-root');
const titleScreenEl       = document.getElementById('title-screen');
const pauseScreenEl       = document.getElementById('pause-screen');
const crosshairEl         = document.getElementById('crosshair');

const titleBadgeEl        = document.getElementById('title-course-badge');
const titleSplashEl       = document.getElementById('title-splash');
const titleSubEl          = document.getElementById('title-sub');
const titleHintEl         = document.getElementById('title-hint');
const btnTitlePlayEl      = document.getElementById('btn-title-play');
const btnTitleGuideEl     = document.getElementById('btn-title-guide');
const btnTitleLangEl      = document.getElementById('btn-title-lang');

const pauseTitleEl        = document.getElementById('pause-title');
const btnPauseResumeEl    = document.getElementById('btn-pause-resume');
const btnPauseLevelBookEl = document.getElementById('btn-pause-level-book');
const btnPauseGuideBookEl = document.getElementById('btn-pause-guide-book');
const btnPauseLangEl      = document.getElementById('btn-pause-lang');

const pillRecursiveEl     = document.getElementById('pill-recursive-label');
const lblAimEl            = document.getElementById('lbl-aim');
const lblSpeedShortEl     = document.getElementById('lbl-speed-short');
const lblLastSeedEl       = document.getElementById('lbl-last-seed');
const lblFilledEl         = document.getElementById('lbl-filled');
const hudQuickHintEl      = document.getElementById('hud-quick-hint');
const itemActionPromptEl  = document.getElementById('item-action-prompt');
const hotbarItemLabelEl   = document.getElementById('hotbar-item-label');

const hudFillSpeedEl      = document.getElementById('hud-fill-speed');
const hudAimPixelEl       = document.getElementById('hud-aim-pixel');
const hudLastSeedEl       = document.getElementById('hud-last-seed');
const hudFilledCountEl    = document.getElementById('hud-filled-count');
const hudContainerLabelEl = document.getElementById('hud-container-label');
const hudMaxContainerEl   = document.getElementById('hud-max-container');
const hudLevelNameEl      = document.getElementById('hud-level-name');
const hudMatchPercentEl   = document.getElementById('hud-match-percent');
const timerStripEl        = document.getElementById('timer-strip');
const hudTimerEl          = document.getElementById('hud-timer');
const hudBestTimeEl       = document.getElementById('hud-best-time');
const progressTrackEl     = document.getElementById('progress-track');
const progressFillEl      = document.getElementById('progress-fill');
const sandboxBarEl        = document.getElementById('sandbox-bar');
const winBannerEl         = document.getElementById('win-banner');
const hotbarEl            = document.getElementById('hotbar');
const toastEl             = document.getElementById('toast');
const algoPillEls         = Array.from(document.querySelectorAll('.algo-pill'));

function getActiveSlot() {
    return HOTBAR_SLOTS[activeSlotIndex] || HOTBAR_SLOTS[0];
}

function getActivePaint() {
    const slot = getActiveSlot();
    if (slot.kind === 'PAINT') return PAINT_PALETTE[slot.paintIndex];
    return PAINT_PALETTE[lastPaintSlotIndex] || PAINT_PALETTE[0];
}

function isBookSlot(slot) {
    return slot.kind === 'LEVEL_BOOK' || slot.kind === 'GUIDE_BOOK';
}

function showToast(msg, durationMs = 2100) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), durationMs);
}

function showHotbarItemName(text) {
    hotbarItemLabelEl.textContent = text;
    hotbarItemLabelEl.classList.remove('hidden', 'fading');
    if (itemLabelTimer) clearTimeout(itemLabelTimer);
    itemLabelTimer = setTimeout(() => {
        hotbarItemLabelEl.classList.add('fading');
    }, 1600);
}

function resetRunTimer() {
    timerState = 'IDLE';
    elapsedMs = 0;
    shotsCount = 0;
    celebratedWin = false;
    lastWinRecord = null;
}

function clearMovementInput() {
    input.forward = input.backward = input.left = input.right = input.jump = false;
    input.aimHold = false;
}

function syncScreensVisibility() {
    titleScreenEl.classList.toggle('hidden', uiMode !== 'TITLE');
    pauseScreenEl.classList.toggle('hidden', uiMode !== 'PAUSED');
    hudRootEl.classList.toggle('hidden', uiMode === 'TITLE' || uiMode === 'BOOK');
    crosshairEl.classList.toggle('hidden', uiMode !== 'PLAYING');
}

function lockPointer() {
    if (lockPromptTimer) {
        clearTimeout(lockPromptTimer);
        lockPromptTimer = null;
    }
    try {
        const res = renderer.domElement.requestPointerLock?.();
        if (res && typeof res.catch === 'function') {
            res.catch(() => {
                if (uiMode === 'PLAYING' && !isLocked) {
                    lockCooldownPrompt = true;
                    updateToolVisuals();
                }
            });
        }
    } catch (_err) {
        if (uiMode === 'PLAYING' && !isLocked) {
            lockCooldownPrompt = true;
            updateToolVisuals();
        }
    }
    // Chrome/Edge co cooldown ~1.25s sau ESC: neu chua khoa duoc sau 140ms thi hien nhac click
    lockPromptTimer = setTimeout(() => {
        lockPromptTimer = null;
        if (uiMode === 'PLAYING' && !isLocked) {
            lockCooldownPrompt = true;
            updateToolVisuals();
        }
    }, 140);
}

function resumeGameplay() {
    hasEnteredGame = true;
    uiMode = 'PLAYING';
    lockCooldownPrompt = false;
    document.activeElement?.blur?.();
    syncScreensVisibility();
    updateToolVisuals();
    if (!isLocked) lockPointer();
}

function pauseGameplay() {
    clearMovementInput();
    lockCooldownPrompt = false;
    uiMode = 'PAUSED';
    if (document.pointerLockElement) {
        document.exitPointerLock?.();
    }
    syncScreensVisibility();
    updateToolVisuals();
}

function enterGameFromTitle() {
    resumeGameplay();
}

// ==================== 5. HE THONG 2 QUYEN SACH (BOOKS.JS) ====================
const books = new BookController({
    getI18n: () => i18n,
    getState: () => ({
        levelIndex: canvasBoard.levelIndex,
        fillMode: currentFillMode,
        speedIndex: currentSpeedIndex,
        showFrontier: canvasBoard.showFrontierGlow,
        showSeed: canvasBoard.showSeedMarker,
        muted: sound.muted,
        highscore,
    }),
    onSelectLevel: (idx) => {
        sound.playClick();
        switchLevel(idx, true);
        if (!hasEnteredGame) hasEnteredGame = true;
        bookReturnToTitle = false;
    },
    onSelectFillMode: (modeId) => {
        selectFillMode(modeId, false);
    },
    onSelectSpeed: (idx) => {
        currentSpeedIndex = idx;
        const speed = FILL_SPEEDS[currentSpeedIndex];
        setTextCached(hudFillSpeedEl, 'speed', i18n.getSpeedLabel(speed.id));
        sound.playClick();
    },
    onToggleFrontier: () => {
        const on = canvasBoard.toggleFrontierGlow();
        sound.playClick();
        showToast(on ? i18n.t.toastFrontierOn : i18n.t.toastFrontierOff, 1500);
    },
    onToggleSeed: () => {
        const on = canvasBoard.toggleSeedMarker();
        sound.playClick();
        showToast(on ? i18n.t.toastSeedOn : i18n.t.toastSeedOff, 1400);
    },
    onToggleSound: () => {
        sound.toggleMute();
        sound.playClick();
    },
    onToggleLang: () => {
        toggleLanguage(false);
    },
    onResetCanvas: () => {
        projectiles.clearBullets();
        canvasBoard.resetMainGrid();
        resetRunTimer();
        sound.playClick();
        updateStatsHUD(true);
        showToast(canvasBoard.level.isSandbox ? i18n.t.toastResetSandbox : i18n.t.toastResetLevel, 1500);
    },
    onPageFlip: () => sound.playPageFlip(),
    onClose: (_bookKind, shouldResume) => {
        sound.playPageFlip();
        if (bookReturnToTitle && !hasEnteredGame) {
            uiMode = 'TITLE';
            syncScreensVisibility();
            return;
        }
        // Neu dang cam o Sach thi tu chuyen ve Sung Son gan nhat de ban luon
        if (isBookSlot(getActiveSlot())) {
            selectSlot(lastPaintSlotIndex, false);
        }
        if (shouldResume) {
            resumeGameplay();
        } else {
            pauseGameplay();
        }
    },
});

function openBook(bookKind, fromTitle = false) {
    if (duel.active && bookKind === 'LEVEL_BOOK') {
        selectSlot(lastPaintSlotIndex, false);
        showToast(i18n.t.duel.locked, 1500);
        return;
    }
    bookReturnToTitle = fromTitle;
    uiMode = 'BOOK';
    lockCooldownPrompt = false;
    clearMovementInput();
    if (document.pointerLockElement) {
        document.exitPointerLock?.();
    }
    syncScreensVisibility();
    updateToolVisuals();
    sound.playBookOpen();
    books.open(bookKind, 0);
}

// ==================== 6. NGON NGU, HOTBAR 9 O & HUD ====================
function getSlotDisplayName(slot) {
    const t = i18n.t;
    if (slot.kind === 'PAINT') {
        const paint = PAINT_PALETTE[slot.paintIndex];
        return paint.isEraser ? t.toolEraser : t.toolGun(i18n.getColorName(paint.id));
    }
    if (slot.kind === 'PEN') return t.toolPen;
    if (slot.kind === 'LEVEL_BOOK') return t.slotLevelBookFull;
    return t.slotGuideBookFull;
}

function getSlotShortTag(slot) {
    const t = i18n.t;
    if (slot.kind === 'PAINT') {
        const paint = PAINT_PALETTE[slot.paintIndex];
        if (paint.isEraser) return t.eraserShort;
        return t.colorsShort?.[paint.id] || i18n.getColorName(paint.id);
    }
    if (slot.kind === 'PEN') return t.slotPenShort;
    if (slot.kind === 'LEVEL_BOOK') return t.slotLevelBookShort;
    return t.slotGuideBookShort;
}

let hotbarSlotEls = [];

function renderHotbar() {
    hotbarEl.innerHTML = '';
    hotbarSlotEls = HOTBAR_SLOTS.map((slot, idx) => {
        const paint = slot.kind === 'PAINT' ? PAINT_PALETTE[slot.paintIndex] : null;
        const iconUrl = getHotbarIconDataUrl(slot, paint);
        const div = document.createElement('div');
        div.className = 'hotbar-slot'
            + (idx === 6 || idx === 7 ? ' slot-sep' : '')
            + (isBookSlot(slot) ? ' book-slot' : '')
            + (idx === activeSlotIndex ? ' active' : '');
        div.title = getSlotDisplayName(slot);
        div.innerHTML = `
            <span class="slot-key">${slot.key}</span>
            <img class="slot-icon" src="${iconUrl}" alt="" />
            <span class="slot-tag">${getSlotShortTag(slot)}</span>
        `;
        div.addEventListener('click', (e) => {
            e.stopPropagation();
            selectSlot(idx, true);
            if (isBookSlot(slot)) {
                openBook(slot.kind, uiMode === 'TITLE');
            } else if (uiMode === 'PLAYING' && !isLocked) {
                lockPointer();
            }
        });
        div.addEventListener('mousedown', (e) => {
            e.stopPropagation();
        });
        hotbarEl.appendChild(div);
        return div;
    });
}

function selectSlot(idx, playSfx = true) {
    const len = HOTBAR_SLOTS.length;
    activeSlotIndex = ((idx % len) + len) % len;
    const slot = getActiveSlot();
    const paint = slot.kind === 'PAINT' ? PAINT_PALETTE[slot.paintIndex] : null;

    if (slot.kind === 'PAINT') {
        lastPaintSlotIndex = activeSlotIndex;
    }

    player.setHeldSlot(slot, paint);
    camCtrl.setHeldSlot(slot, paint);

    const penActive = slot.kind === 'PEN' && canvasBoard.level.isSandbox;
    canvasBoard.setPenOverlayActive(penActive);

    for (let i = 0; i < hotbarSlotEls.length; i++) {
        hotbarSlotEls[i].classList.toggle('active', i === activeSlotIndex);
    }
    updateToolVisuals();
    showHotbarItemName(getSlotDisplayName(slot));

    if (playSfx) sound.playHotbarTick();
}

function updateToolVisuals() {
    const t = i18n.t;
    const slot = getActiveSlot();
    const inPen = slot.kind === 'PEN' && canvasBoard.level.isSandbox;

    crosshairEl.classList.toggle('pen-mode', inPen);
    if (!inPen) crosshairEl.classList.remove('snapped');

    if (uiMode === 'PLAYING' && !isLocked && lockCooldownPrompt) {
        itemActionPromptEl.textContent = t.clickToLockHint;
        itemActionPromptEl.classList.remove('hidden');
        itemActionPromptEl.classList.add('clickable-lock-prompt');
    } else if (isBookSlot(slot) && uiMode === 'PLAYING') {
        const name = slot.kind === 'LEVEL_BOOK' ? t.slotLevelBookFull : t.slotGuideBookFull;
        itemActionPromptEl.textContent = t.bookPromptUse(name);
        itemActionPromptEl.classList.remove('hidden');
        itemActionPromptEl.classList.remove('clickable-lock-prompt');
    } else if (slot.kind === 'PEN' && !canvasBoard.level.isSandbox && uiMode === 'PLAYING') {
        itemActionPromptEl.textContent = t.penOnlySandboxHint;
        itemActionPromptEl.classList.remove('hidden');
        itemActionPromptEl.classList.remove('clickable-lock-prompt');
    } else {
        itemActionPromptEl.classList.add('hidden');
        itemActionPromptEl.classList.remove('clickable-lock-prompt');
    }
}

function applyLanguage() {
    const t = i18n.t;
    document.documentElement.lang = i18n.lang;

    titleBadgeEl.textContent = t.courseBadge;
    titleSplashEl.textContent = t.titleSplash;
    titleSubEl.textContent = t.titleSub;
    titleHintEl.textContent = t.titleHint;
    btnTitlePlayEl.textContent = t.titlePlayBtn;
    btnTitleGuideEl.textContent = t.titleGuideBtn;
    btnTitleLangEl.textContent = t.langToggleBtn;

    pauseTitleEl.textContent = t.pauseTitle;
    btnPauseResumeEl.textContent = t.pauseResumeBtn;
    btnPauseLevelBookEl.textContent = t.pauseLevelBookBtn;
    btnPauseGuideBookEl.textContent = t.pauseGuideBookBtn;
    btnPauseLangEl.textContent = t.pauseLangBtn;

    pillRecursiveEl.textContent = t.pillRecursive;
    lblAimEl.textContent = t.lblAim;
    lblSpeedShortEl.textContent = t.lblSpeedShort;
    lblLastSeedEl.textContent = t.lblLastSeed;
    lblFilledEl.textContent = t.lblFilled;
    hudQuickHintEl.textContent = t.quickBookHint;
    sandboxBarEl.innerHTML = t.sandboxBarHtml;

    setTextCached(hudFillSpeedEl, 'speed', i18n.getSpeedLabel(FILL_SPEEDS[currentSpeedIndex].id));

    world.setSignLanguage(t);
    highscore.renderBoardTexture(canvasBoard.level, i18n);
    canvasBoard.refreshLanguage();

    renderHotbar();
    updateToolVisuals();
    updateStatsHUD(true);
    if (books.isOpen()) books.render();
}

function toggleLanguage(showNotification = true) {
    i18n.toggle();
    sound.playClick();
    applyLanguage();
    if (showNotification) {
        showToast(i18n.t.toastLangChanged, 1500);
    }
}

function switchLevel(index, notify = true) {
    if (duel.active) return;
    projectiles.clearBullets();
    resetRunTimer();
    canvasBoard.loadLevelByIndex(index);
    highscore.renderBoardTexture(canvasBoard.level, i18n);

    // Neu chuyen sang Sandbox va dang cam But thi bat luon overlay
    const slot = getActiveSlot();
    canvasBoard.setPenOverlayActive(slot.kind === 'PEN' && canvasBoard.level.isSandbox);

    updateToolVisuals();
    updateStatsHUD(true);

    if (notify) {
        const lvlText = i18n.getLevelText(canvasBoard.level.id);
        showToast(i18n.t.toastSwitchedLevel(lvlText.name), 2000);
    }
}

function selectFillMode(modeId, notify = true) {
    if (!FILL_MODES[modeId]) return;
    currentFillMode = modeId;
    for (const el of algoPillEls) {
        el.classList.toggle('active', el.dataset.mode === modeId);
    }
    sound.playClick();
    if (notify) {
        const info = i18n.getAlgoInfo(modeId);
        showToast(i18n.t.toastAlgo(info.label, info.desc), 1900);
    }
}

function cycleFillSpeed() {
    currentSpeedIndex = (currentSpeedIndex + 1) % FILL_SPEEDS.length;
    const speed = FILL_SPEEDS[currentSpeedIndex];
    const label = i18n.getSpeedLabel(speed.id);
    setTextCached(hudFillSpeedEl, 'speed', label);
    sound.playClick();
    showToast(i18n.t.toastSpeed(label, speed.pixelsPerFrame), 1600);
}

function updateStatsHUD(force = false) {
    const t = i18n.t;
    const st = canvasBoard.lastStats;
    if (force) {
        for (const k of Object.keys(hudCache)) delete hudCache[k];
    }

    setTextCached(hudLastSeedEl, 'seed', st.seedX !== null ? `(${st.seedX},${st.seedY})` : '—');
    setTextCached(hudFilledCountEl, 'filled', `${st.filledCount} px`);

    const containerLbl = st.mode === 'QUEUE'
        ? t.lblMaxQueue
        : (st.mode === 'STACK' ? t.lblMaxStack : t.lblMaxDepth);
    setTextCached(hudContainerLabelEl, 'cLbl', containerLbl);

    const containerVal = st.stackOverflowed ? `${st.maxContainer} ${t.overflowTag}` : `${st.maxContainer}`;
    setTextCached(hudMaxContainerEl, 'cVal', containerVal);
    setClassCached(hudMaxContainerEl, 'cCls', st.stackOverflowed ? 'c-red' : '');

    const lvlText = i18n.getLevelText(canvasBoard.level.id);
    setTextCached(hudLevelNameEl, 'lvlName', lvlText.name);

    const isSandbox = canvasBoard.level.isSandbox;
    timerStripEl.classList.toggle('hidden', isSandbox);
    progressTrackEl.classList.toggle('hidden', isSandbox);
    sandboxBarEl.classList.toggle('hidden', !isSandbox);

    if (isSandbox) {
        winBannerEl.classList.add('hidden');
        return;
    }

    const pctText = `${canvasBoard.matchPercent}%`;
    if (hudCache.pct !== pctText) {
        hudCache.pct = pctText;
        hudMatchPercentEl.textContent = pctText;
        progressFillEl.style.width = pctText;
    }

    setTextCached(hudTimerEl, 'timer', formatTimeMs(elapsedMs));
    hudTimerEl.classList.toggle('running', timerState === 'RUNNING');

    const bestMs = highscore.getBestTime(canvasBoard.level.id);
    setTextCached(hudBestTimeEl, 'best', bestMs !== null ? formatTimeMs(bestMs) : '--:--.-');

    if (duel.active) {
        if (canvasBoard.isCompleted) duel.complete();
        winBannerEl.classList.add('hidden');
        return;
    }
    if (canvasBoard.isCompleted && !celebratedWin) {
        celebratedWin = true;
        timerState = 'FINISHED';

        const modeShort = FILL_MODES[currentFillMode]?.shortLabel || currentFillMode;
        lastWinRecord = highscore.recordScore(canvasBoard.level.id, elapsedMs, shotsCount, modeShort);
        highscore.renderBoardTexture(canvasBoard.level, i18n);
        sound.playWin();
        projectiles.spawnWinConfetti(winConfettiPos, 40);
        camCtrl.addTrauma(0.22);

        const timeStr = formatTimeMs(elapsedMs);
        showToast(
            lastWinRecord.isNewBest
                ? t.toastNewRecord(timeStr, shotsCount)
                : t.toastWin(timeStr, shotsCount),
            3800
        );
    }

    if (canvasBoard.isCompleted) {
        const timeStr = formatTimeMs(elapsedMs);
        const recordTag = lastWinRecord?.isNewBest ? t.winNewRecordTag : t.winNormalTag;
        const bannerHtml = `${recordTag}<strong>${timeStr}</strong>${t.winBannerSuffix}`;
        if (hudCache.winBanner !== bannerHtml) {
            hudCache.winBanner = bannerHtml;
            winBannerEl.innerHTML = bannerHtml;
        }
        winBannerEl.classList.remove('hidden');
    } else {
        winBannerEl.classList.add('hidden');
    }
}

// Khoi tao trang thai ban dau
const duel = setupDuel(i18n, {
    score: () => canvasBoard.matchPercent,
    begin(index) {
        switchLevel(index, false);
        selectSlot(0, false);
        resumeGameplay();
    },
    finish(won) {
        if (books.isOpen()) books.close(false);
        pauseGameplay();
        if (won) {
            sound.playWin();
            projectiles.spawnWinConfetti(winConfettiPos, 40);
        }
        switchLevel(canvasBoard.levelIndex, false);
    }
});
selectSlot(0, false);
applyLanguage();
syncScreensVisibility();
document.fonts?.ready?.then(() => {
    world.setSignLanguage(i18n.t);
    highscore.renderBoardTexture(canvasBoard.level, i18n);
    canvasBoard.refreshLanguage();
});

// ==================== 7. PRIMARY ACTION (SHOOT / DRAW PEN / OPEN BOOK) ====================
function getActiveMuzzleWorldPosition(out) {
    if (camCtrl.isInFirstPerson()) {
        camera.updateMatrixWorld(true);
        return camCtrl.fpGun.muzzlePoint.getWorldPosition(out);
    }
    player.root.updateMatrixWorld(true);
    return player.gun.muzzlePoint.getWorldPosition(out);
}

function handlePrimaryAction() {
    if (duel.active && (!duel.ready || canvasBoard.isCompleted)) return;
    const t = i18n.t;
    const slot = getActiveSlot();

    // 1. Cam 1 trong 2 quyen sach -> Tuong tac de mo Written Book!
    if (isBookSlot(slot)) {
        openBook(slot.kind, false);
        return;
    }

    // 2. Cam But ve bien Bresenham (Slot 7)
    if (slot.kind === 'PEN') {
        if (!canvasBoard.level.isSandbox) {
            sound.playBlocked();
            showToast(t.toastPenOnlySandbox, 2400);
            return;
        }
        if (!lastAimHit) {
            sound.playBlocked();
            showToast(t.toastAimForPen, 1600);
            return;
        }
        const res = canvasBoard.clickSandboxBoundaryPoint(lastAimHit.gx, lastAimHit.gy);
        if (res.stage === 'CANCELLED') {
            sound.playBlocked();
            updateStatsHUD();
            return;
        }
        player.triggerRecoil();
        camCtrl.triggerRecoil();
        sound.playDrawLine();
        const snapNote = res.snapped ? t.toastSnapNote : '';
        if (res.stage === 'FIRST_POINT') {
            showToast(t.toastFirstPoint(res.a.x, res.a.y, snapNote), 2000);
        } else if (res.stage === 'LINE_DRAWN') {
            showToast(t.toastLineDrawn(res.a.x, res.a.y, res.b.x, res.b.y, snapNote), 1900);
        }
        updateStatsHUD();
        return;
    }

    // 3. Cam Sung Son (Slots 1-6)
    player.triggerRecoil();
    camCtrl.triggerRecoil();
    camCtrl.addTrauma(0.11);
    sound.playShoot();

    const paint = getActivePaint();
    const modeAtShot = currentFillMode;
    getActiveMuzzleWorldPosition(muzzleWorldPos);

    if (lastAimHit) {
        const { gx, gy, worldPoint } = lastAimHit;

        if (!canvasBoard.level.isSandbox && timerState === 'IDLE') {
            timerState = 'RUNNING';
            elapsedMs = 0;
            shotsCount = 0;
        }
        if (!canvasBoard.level.isSandbox && timerState === 'RUNNING') {
            shotsCount++;
        }

        projectiles.spawnPaintball({
            startPos: muzzleWorldPos,
            targetPos: worldPoint,
            colorHex: paint.hex,
            onImpact: () => {
                const curT = i18n.t;
                const res = canvasBoard.startFill(gx, gy, paint, modeAtShot);
                if (res.status === 'BOUNDARY') {
                    sound.playBlocked();
                    showToast(curT.toastHitBoundary, 1400);
                } else if (res.status === 'SAME_COLOR') {
                    sound.playBlocked();
                    showToast(
                        paint.isEraser ? curT.toastAlreadyWhite : curT.toastAlreadyColor(i18n.getColorName(paint.id)),
                        1200
                    );
                } else if (res.status === 'STARTED') {
                    sound.playSplash();
                    if (res.stackOverflowed) {
                        showToast(curT.toastStackOverflow(res.maxDepth), 3600);
                    }
                }
                updateStatsHUD();
            },
        });
        return;
    }

    raycaster.setFromCamera(screenCenter, camera);
    const envHits = raycaster.intersectObjects(world.collidableEnv, true);
    let fallbackTarget;
    let hitNormal;
    if (envHits.length > 0) {
        const hit = envHits[0];
        fallbackTarget = hit.point;
        if (hit.face?.normal) {
            envNormalMatrix.getNormalMatrix(hit.object.matrixWorld);
            hitNormal = envHitNormal.copy(hit.face.normal).applyMatrix3(envNormalMatrix).normalize();
        }
    } else {
        fallbackTarget = camera.position.clone().add(camCtrl.getLookDirection(player).multiplyScalar(22));
    }

    projectiles.spawnPaintball({
        startPos: muzzleWorldPos,
        targetPos: fallbackTarget,
        colorHex: paint.hex,
        hitNormal,
        onImpact: () => sound.playBlocked(),
    });
}

// ==================== 8. BUTTONS, POINTER LOCK & INPUT ====================
btnTitlePlayEl.addEventListener('click', () => {
    sound.playClick();
    enterGameFromTitle();
});
btnTitleGuideEl.addEventListener('click', () => {
    openBook('GUIDE_BOOK', true);
});
btnTitleLangEl.addEventListener('click', () => {
    toggleLanguage(false);
});

btnPauseResumeEl.addEventListener('click', () => {
    sound.playClick();
    resumeGameplay();
});
btnPauseLevelBookEl.addEventListener('click', () => {
    openBook('LEVEL_BOOK', false);
});
btnPauseGuideBookEl.addEventListener('click', () => {
    openBook('GUIDE_BOOK', false);
});
btnPauseLangEl.addEventListener('click', () => {
    toggleLanguage(false);
});

document.addEventListener('pointerlockchange', () => {
    isLocked = document.pointerLockElement === renderer.domElement;
    if (isLocked) {
        uiMode = 'PLAYING';
        hasEnteredGame = true;
        lockCooldownPrompt = false;
        if (lockPromptTimer) {
            clearTimeout(lockPromptTimer);
            lockPromptTimer = null;
        }
        if (books.isOpen()) books.close(true);
    } else {
        lastPointerUnlockAt = performance.now();
        clearMovementInput();
        // Chi chuyen sang PAUSED neu khong phai dang chu dong mo Sach hoac dang o Title
        if (uiMode === 'PLAYING') {
            uiMode = 'PAUSED';
        }
    }
    syncScreensVisibility();
    updateToolVisuals();
});

document.addEventListener('pointerlockerror', () => {
    if (uiMode === 'PLAYING' && !isLocked) {
        lockCooldownPrompt = true;
        updateToolVisuals();
    }
});

// Click lai vao canvas hoac dong nhac khi dang PLAYING nhung chua lock chuot (do cooldown ESC)
// Dung 'click' (khong preventDefault o mousedown) de trinh duyet cong nhan 100% user activation!
renderer.domElement.addEventListener('click', () => {
    if (uiMode === 'PLAYING' && !isLocked) {
        lockPointer();
    }
});
itemActionPromptEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (uiMode === 'PLAYING' && !isLocked) {
        lockPointer();
    }
});

window.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('mousemove', (e) => {
    if (!isLocked) return;
    const aiming = input.aimHold || input.aimToggle;
    const sens = CAMERA_CONFIG.mouseSensitivity * (aiming ? CAMERA_CONFIG.aimSensitivityScale : 1.0);
    player.yaw -= e.movementX * sens;
    player.pitch = THREE.MathUtils.clamp(
        player.pitch - e.movementY * sens,
        CAMERA_CONFIG.minPitch,
        CAMERA_CONFIG.maxPitch
    );
});

window.addEventListener('mousedown', (e) => {
    if (!isLocked) return;
    const slot = getActiveSlot();
    if (e.button === 2) {
        // Chuot phai khi cam Sach cung mo Sach (chuan thao tac "Use Item" Minecraft!)
        if (isBookSlot(slot)) {
            openBook(slot.kind, false);
        } else {
            input.aimHold = true;
        }
    } else if (e.button === 0) {
        handlePrimaryAction();
    }
});

window.addEventListener('mouseup', (e) => {
    if (e.button === 2) input.aimHold = false;
});

window.addEventListener('wheel', (e) => {
    if (!isLocked) return;
    selectSlot(activeSlotIndex + (e.deltaY > 0 ? 1 : -1), true);
}, { passive: true });

window.addEventListener('keydown', (e) => {
    if (duel.modal || e.repeat) return;
    const t = i18n.t;

    // Phim ESC: dong sach hoac bat/tat Pause Menu (nhan ESC 2 lan tat/bat luon!)
    if (e.code === 'Escape') {
        if (books.isOpen()) {
            e.preventDefault();
            books.close(hasEnteredGame);
            return;
        }
        if (uiMode === 'PAUSED') {
            // Chong double-trigger neu trinh duyet vua nha pointer lock va ban keydown Escape cung luc
            if (performance.now() - lastPointerUnlockAt < 160) return;
            e.preventDefault();
            sound.playClick();
            resumeGameplay();
            return;
        }
        if (uiMode === 'PLAYING' && !isLocked) {
            e.preventDefault();
            pauseGameplay();
            return;
        }
        return;
    }

    // Lat trang sach bang phim mui ten
    if (books.isOpen()) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') books.prevPage();
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') books.nextPage();
        return;
    }

    const inGame = uiMode === 'PLAYING';
    switch (e.code) {
        case 'KeyW': if (inGame) input.forward  = true; break;
        case 'KeyS': if (inGame) input.backward = true; break;
        case 'KeyA': if (inGame) input.left     = true; break;
        case 'KeyD': if (inGame) input.right    = true; break;
        case 'Space':
            if (inGame) {
                input.jump = true;
                e.preventDefault();
            }
            break;
        case 'KeyV':
            if (inGame) input.aimToggle = !input.aimToggle;
            break;
        case 'KeyL':
            toggleLanguage(inGame);
            break;
        case 'KeyQ':
            if (inGame) selectFillMode('QUEUE', true);
            break;
        case 'KeyE':
            if (inGame) selectFillMode('STACK', true);
            break;
        case 'KeyR':
            if (inGame) selectFillMode('RECURSIVE', true);
            break;
        case 'KeyF':
            if (inGame) cycleFillSpeed();
            break;
        case 'KeyB':
            if (!inGame) break;
            if (!canvasBoard.level.isSandbox) {
                sound.playBlocked();
                showToast(t.toastPenOnlySandbox, 2400);
            } else {
                selectSlot(activeSlotIndex === 6 ? lastPaintSlotIndex : 6, true);
            }
            break;
        case 'KeyN':
        case 'BracketRight':
            if (inGame) {
                sound.playClick();
                switchLevel(canvasBoard.levelIndex + 1, true);
            }
            break;
        case 'BracketLeft':
            if (inGame) {
                sound.playClick();
                switchLevel(canvasBoard.levelIndex - 1, true);
            }
            break;
        case 'KeyM': {
            const muted = sound.toggleMute();
            if (inGame) showToast(muted ? t.toastMuted : t.toastUnmuted, 1300);
            break;
        }
        case 'KeyC':
            if (inGame) {
                projectiles.clearBullets();
                canvasBoard.resetMainGrid();
                resetRunTimer();
                sound.playClick();
                updateStatsHUD(true);
                showToast(canvasBoard.level.isSandbox ? t.toastResetSandbox : t.toastResetLevel, 1500);
            }
            break;
        case 'KeyO':
            if (inGame) {
                const visible = canvasBoard.toggleSeedMarker();
                sound.playClick();
                showToast(visible ? t.toastSeedOn : t.toastSeedOff, 1300);
            }
            break;
        case 'Digit1': if (inGame) selectSlot(0); break;
        case 'Digit2': if (inGame) selectSlot(1); break;
        case 'Digit3': if (inGame) selectSlot(2); break;
        case 'Digit4': if (inGame) selectSlot(3); break;
        case 'Digit5': if (inGame) selectSlot(4); break;
        case 'Digit6': if (inGame) selectSlot(5); break;
        case 'Digit7': if (inGame) selectSlot(6); break;
        case 'Digit8':
            if (!inGame) break;
            if (activeSlotIndex === 7) openBook('LEVEL_BOOK', false);
            else selectSlot(7);
            break;
        case 'Digit9':
            if (!inGame) break;
            if (activeSlotIndex === 8) openBook('GUIDE_BOOK', false);
            else selectSlot(8);
            break;
    }
});

window.addEventListener('keyup', (e) => {
    switch (e.code) {
        case 'KeyW':  input.forward  = false; break;
        case 'KeyS':  input.backward = false; break;
        case 'KeyA':  input.left     = false; break;
        case 'KeyD':  input.right    = false; break;
        case 'Space': input.jump     = false; break;
    }
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ==================== 9. RAYCAST UV -> SEED(X, Y) ====================
function updateCanvasAimCheck() {
    if (uiMode !== 'PLAYING') {
        lastAimHit = null;
        return;
    }

    const t = i18n.t;
    raycaster.setFromCamera(screenCenter, camera);
    const hits = raycaster.intersectObject(world.mainCanvasMesh, false);
    const slot = getActiveSlot();
    const inPen = slot.kind === 'PEN' && canvasBoard.level.isSandbox;

    if (hits.length > 0 && hits[0].uv) {
        const uv = hits[0].uv;
        const gx = Math.min(GRID_CONFIG.width - 1, Math.max(0, Math.floor(uv.x * GRID_CONFIG.width)));
        const gy = Math.min(GRID_CONFIG.height - 1, Math.max(0, Math.floor((1 - uv.y) * GRID_CONFIG.height)));
        aimHitScratch.gx = gx;
        aimHitScratch.gy = gy;
        aimHitScratch.worldPoint.copy(hits[0].point);
        lastAimHit = aimHitScratch;
        crosshairEl.classList.add('on-canvas');

        if (inPen) {
            const snapInfo = canvasBoard.updateSandboxHover(gx, gy);
            if (snapInfo && snapInfo.snapped) {
                setTextCached(hudAimPixelEl, 'aim', t.aimSnap(snapInfo.x, snapInfo.y));
                setClassCached(hudAimPixelEl, 'aimCls', 'c-green');
                crosshairEl.classList.add('snapped');
            } else {
                setTextCached(hudAimPixelEl, 'aim', t.aimPlace(gx, gy));
                setClassCached(hudAimPixelEl, 'aimCls', 'c-orange');
                crosshairEl.classList.remove('snapped');
            }
        } else {
            setTextCached(hudAimPixelEl, 'aim', t.aimSeed(gx, gy));
            setClassCached(hudAimPixelEl, 'aimCls', 'c-green');
            crosshairEl.classList.remove('snapped');
        }
    } else {
        lastAimHit = null;
        if (inPen) canvasBoard.updateSandboxHover(null, null);
        setTextCached(hudAimPixelEl, 'aim', t.aimNone);
        setClassCached(hudAimPixelEl, 'aimCls', '');
        crosshairEl.classList.remove('on-canvas', 'snapped');
    }
}

// ==================== 10. GAME LOOP ====================
const clock = new THREE.Clock();
let totalElapsed = 0;

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    totalElapsed += dt;

    const isAiming = input.aimHold || input.aimToggle;
    const isMoving = input.forward || input.backward || input.left || input.right;

    if (uiMode === 'TITLE') {
        camCtrl.updateTitlePanorama(dt, totalElapsed, player);
    } else {
        const canControl = uiMode === 'PLAYING';
        if (canControl) {
            player.update(dt, input, isAiming, world.colliders);
            if (isLocked && timerState === 'RUNNING' && !canvasBoard.level.isSandbox) {
                elapsedMs += dt * 1000;
            }
        }
        camCtrl.update(dt, player, isAiming, canControl && isMoving, world.collidableEnv);
    }

    world.update(dt);
    if (uiMode === 'PLAYING') {
        projectiles.update(dt);
        const speed = FILL_SPEEDS[currentSpeedIndex];
        // PvP uses elapsed time so high refresh rates do not accelerate fills.
        canvasBoard.update(duel.active ? Math.max(1, Math.round(speed.pixelsPerFrame * dt * 60)) : speed.pixelsPerFrame);
    }
    updateStatsHUD();

    const inFps = camCtrl.isInFirstPerson();
    crosshairEl.classList.toggle('mode-fps', inFps);
    crosshairEl.classList.toggle('mode-tps', !inFps);

    updateCanvasAimCheck();
    renderer.render(scene, camera);
}

animate();
