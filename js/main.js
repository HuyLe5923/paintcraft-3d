// ============================================================================
// MAIN.JS - Game Loop, Da Ngon Ngu VI/EN, Timer + Highscore 3D, Nam cham Sandbox
// ============================================================================

import * as THREE from 'three';
import {
    CAMERA_CONFIG,
    FILL_MODES,
    FILL_SPEEDS,
    GRID_CONFIG,
    PAINT_PALETTE,
} from './config.js';
import { I18nManager } from './i18n.js';
import { LEVELS } from './levels.js';
import { CanvasBoard } from './canvasBoard.js';
import { HighscoreManager, formatTimeMs } from './highscore.js';
import { createWorld } from './world.js';
import { Player } from './player.js';
import { CameraController } from './camera.js';
import { ProjectileSystem } from './projectile.js';
import { SoundManager } from './sound.js';

// ==================== 1. KHOI TAO RENDERER, SCENE & I18N ====================
const i18n = new I18nManager();

const container = document.getElementById('game-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    CAMERA_CONFIG.tpsFov,
    window.innerWidth / window.innerHeight,
    0.08,
    120
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// ==================== 2. DUNG BOARD, HIGHSCORE 3D, WORLD, PLAYER & DAN ====================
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

// ==================== 3. TRANG THAI GAME, TIMER & INPUT ====================
const input = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    aimHold: false,
    aimToggle: false,
};

let currentColorIndex = 0;
let currentFillMode = 'QUEUE';
let currentSpeedIndex = 1;
let sandboxPenMode = false;
let isLocked = false;
let lastAimHit = null;
let toastTimer = null;

// Bo dem thoi gian cho tung man (chi bat dau dem khi phat ban dau tien ban len tranh)
let timerState = 'IDLE'; // 'IDLE' | 'RUNNING' | 'FINISHED'
let elapsedMs = 0;
let shotsCount = 0;
let celebratedWin = false;
let lastWinRecord = null;
const completedLevelIds = new Set();

for (const lvl of LEVELS) {
    if (!lvl.isSandbox && highscore.getBestTime(lvl.id) !== null) {
        completedLevelIds.add(lvl.id);
    }
}

// DOM Elements
const overlayEl           = document.getElementById('overlay');
const btnPlayEl           = document.getElementById('btn-play');
const btnLangToggleEl     = document.getElementById('btn-lang-toggle');
const overlayBadgeEl      = document.getElementById('overlay-badge');
const overlayDescEl       = document.getElementById('overlay-desc');
const overlayHintEl       = document.getElementById('overlay-hint');
const levelSelectorTitleEl = document.getElementById('level-selector-title');
const levelGridEl         = document.getElementById('level-grid');
const crosshairEl         = document.getElementById('crosshair');

const hudBadgeEl          = document.getElementById('hud-badge');
const pillRecursiveEl     = document.getElementById('pill-recursive-label');
const lblToolEl           = document.getElementById('lbl-tool');
const lblCameraEl         = document.getElementById('lbl-camera');
const lblFillSpeedEl      = document.getElementById('lbl-fill-speed');
const lblSoundEl          = document.getElementById('lbl-sound');
const lblAimEl            = document.getElementById('lbl-aim');
const lblLastSeedEl       = document.getElementById('lbl-last-seed');
const lblFilledEl         = document.getElementById('lbl-filled');
const lblTimerEl          = document.getElementById('lbl-timer');
const lblBestEl           = document.getElementById('lbl-best');
const controlsTitleEl     = document.getElementById('controls-title');
const controlsListEl      = document.getElementById('controls-list');

const hudToolModeEl       = document.getElementById('hud-tool-mode');
const hudCamModeEl        = document.getElementById('hud-camera-mode');
const hudFillSpeedEl      = document.getElementById('hud-fill-speed');
const hudSoundStateEl     = document.getElementById('hud-sound-state');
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

function showToast(msg, durationMs = 2200) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), durationMs);
}

function resetRunTimer() {
    timerState = 'IDLE';
    elapsedMs = 0;
    shotsCount = 0;
    celebratedWin = false;
    lastWinRecord = null;
}

// ==================== 4. AP DUNG NGON NGU (VI <-> EN) TOAN HE THONG ====================
function applyLanguage() {
    const t = i18n.t;
    document.documentElement.lang = i18n.lang;

    btnLangToggleEl.textContent = t.langToggleBtn;
    overlayBadgeEl.textContent = t.courseBadge;
    hudBadgeEl.textContent = t.hudBadge;
    overlayDescEl.innerHTML = t.overlayDesc;
    levelSelectorTitleEl.textContent = t.levelSelectorTitle;
    btnPlayEl.textContent = t.playButton;
    overlayHintEl.innerHTML = t.overlayHint;

    pillRecursiveEl.textContent = t.pillRecursive;
    lblToolEl.textContent = t.lblTool;
    lblCameraEl.textContent = t.lblCamera;
    lblFillSpeedEl.innerHTML = t.lblFillSpeed;
    lblSoundEl.innerHTML = t.lblSound;
    lblAimEl.textContent = t.lblAim;
    lblLastSeedEl.textContent = t.lblLastSeed;
    lblFilledEl.textContent = t.lblFilled;
    lblTimerEl.textContent = t.timerLabel;
    lblBestEl.textContent = t.bestLabel;
    sandboxBarEl.innerHTML = t.sandboxBarHtml;

    controlsTitleEl.textContent = t.controlsTitle;
    controlsListEl.innerHTML = t.controlsItems.map((html) => `<li>${html}</li>`).join('');

    hudFillSpeedEl.textContent = i18n.getSpeedLabel(FILL_SPEEDS[currentSpeedIndex].id);
    hudSoundStateEl.textContent = sound.muted ? t.soundOff : t.soundOn;
    hudSoundStateEl.className = sound.muted ? 'accent-muted' : 'accent-green';

    // Cap nhat toan bo bang 3D trong phong tranh!
    world.setSignLanguage(t);
    highscore.renderBoardTexture(canvasBoard.level, i18n);
    canvasBoard.refreshLanguage();

    renderLevelGrid();
    renderHotbar();
    updateToolHUD();
    updateStatsHUD();
}

function toggleLanguage(showNotification = true) {
    i18n.toggle();
    sound.playClick();
    applyLanguage();
    if (showNotification) {
        showToast(i18n.t.toastLangChanged, 1600);
    }
}

// ==================== 5. MENU CHON MAN, HOTBAR 6 MAU & HUD ====================
function renderLevelGrid() {
    levelGridEl.innerHTML = '';
    const t = i18n.t;
    LEVELS.forEach((lvl, idx) => {
        const lvlText = i18n.getLevelText(lvl.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'level-btn'
            + (lvl.isSandbox ? ' sandbox-btn' : '')
            + (idx === canvasBoard.levelIndex ? ' selected' : '');

        const bestMs = !lvl.isSandbox ? highscore.getBestTime(lvl.id) : null;
        const isDone = completedLevelIds.has(lvl.id);
        let badgeHtml = '';
        if (bestMs !== null) {
            badgeHtml = `<span class="level-done-tag">🏆 ${formatTimeMs(bestMs)}</span>`;
        } else if (isDone) {
            badgeHtml = `<span class="level-done-tag">${t.levelDoneBadge}</span>`;
        }

        btn.innerHTML = `
            <div class="level-btn-top">
                <span>${lvlText.name}</span>
                ${badgeHtml}
            </div>
            <div class="level-btn-sub">${lvlText.subtitle}</div>
        `;
        btn.addEventListener('click', () => {
            sound.playClick();
            switchLevel(idx, false);
        });
        levelGridEl.appendChild(btn);
    });
}

function switchLevel(index, notify = true) {
    sandboxPenMode = false;
    resetRunTimer();
    canvasBoard.loadLevelByIndex(index);
    highscore.renderBoardTexture(canvasBoard.level, i18n);
    renderLevelGrid();
    updateToolHUD();
    updateStatsHUD();

    if (notify) {
        const lvlText = i18n.getLevelText(canvasBoard.level.id);
        showToast(i18n.t.toastSwitchedLevel(lvlText.name), 2000);
    }
}

function renderHotbar() {
    hotbarEl.innerHTML = '';
    const t = i18n.t;
    PAINT_PALETTE.forEach((paint, idx) => {
        const slot = document.createElement('div');
        slot.className = 'hotbar-slot'
            + (paint.isEraser ? ' eraser-slot' : '')
            + (idx === currentColorIndex ? ' active' : '');
        const label = paint.isEraser ? t.eraserShort : i18n.getColorName(paint.id);
        slot.innerHTML = `
            <span class="slot-key">${paint.key}</span>
            <span class="slot-swatch" style="background:${paint.hex}"></span>
            <span class="slot-name">${label}</span>
        `;
        hotbarEl.appendChild(slot);
    });
}

function selectColor(idx, playSfx = true) {
    const len = PAINT_PALETTE.length;
    currentColorIndex = ((idx % len) + len) % len;
    const hex = PAINT_PALETTE[currentColorIndex].hex;
    player.setColorIndex(currentColorIndex);
    camCtrl.setPaintColor(hex);
    renderHotbar();
    if (playSfx) sound.playClick();
}

function selectFillMode(modeId) {
    if (!FILL_MODES[modeId]) return;
    currentFillMode = modeId;
    for (const el of algoPillEls) {
        el.classList.toggle('active', el.dataset.mode === modeId);
    }
    const info = i18n.getAlgoInfo(modeId);
    sound.playClick();
    showToast(i18n.t.toastAlgo(info.label, info.desc), 2000);
}

function cycleFillSpeed() {
    currentSpeedIndex = (currentSpeedIndex + 1) % FILL_SPEEDS.length;
    const speed = FILL_SPEEDS[currentSpeedIndex];
    const speedLabel = i18n.getSpeedLabel(speed.id);
    hudFillSpeedEl.textContent = speedLabel;
    sound.playClick();
    showToast(i18n.t.toastSpeed(speedLabel, speed.pixelsPerFrame), 1700);
}

function updateToolHUD() {
    const t = i18n.t;
    const inPen = canvasBoard.level.isSandbox && sandboxPenMode;
    if (inPen) {
        hudToolModeEl.textContent = canvasBoard.pendingLineStart
            ? t.toolPenWithA(canvasBoard.pendingLineStart.x, canvasBoard.pendingLineStart.y)
            : t.toolPen;
        hudToolModeEl.className = 'accent-orange';
    } else {
        const paint = PAINT_PALETTE[currentColorIndex];
        hudToolModeEl.textContent = paint.isEraser
            ? t.toolEraser
            : t.toolGun(i18n.getColorName(paint.id));
        hudToolModeEl.className = 'accent-green';
    }
    crosshairEl.classList.toggle('pen-mode', inPen);
    if (!inPen) crosshairEl.classList.remove('snapped');
}

function updateStatsHUD() {
    const t = i18n.t;
    const st = canvasBoard.lastStats;
    hudLastSeedEl.textContent = st.seedX !== null ? `(${st.seedX}, ${st.seedY})` : '—';
    hudFilledCountEl.textContent = `${st.filledCount} px`;

    if (st.mode === 'QUEUE') hudContainerLabelEl.textContent = t.lblMaxQueue;
    else if (st.mode === 'STACK') hudContainerLabelEl.textContent = t.lblMaxStack;
    else hudContainerLabelEl.textContent = t.lblMaxDepth;

    hudMaxContainerEl.textContent = st.stackOverflowed
        ? `${st.maxContainer} ${t.overflowTag}`
        : `${st.maxContainer}`;
    hudMaxContainerEl.className = st.stackOverflowed ? 'accent-red' : '';

    const lvlText = i18n.getLevelText(canvasBoard.level.id);
    hudLevelNameEl.textContent = lvlText.name;
    const isSandbox = canvasBoard.level.isSandbox;

    timerStripEl.classList.toggle('hidden', isSandbox);
    progressTrackEl.classList.toggle('hidden', isSandbox);
    sandboxBarEl.classList.toggle('hidden', !isSandbox);

    if (isSandbox) {
        hudMatchPercentEl.textContent = t.sandboxEdgesCount(canvasBoard.sandboxLineCount);
        winBannerEl.classList.add('hidden');
        return;
    }

    hudMatchPercentEl.textContent = `${canvasBoard.matchPercent}%`;
    progressFillEl.style.width = `${canvasBoard.matchPercent}%`;

    hudTimerEl.textContent = formatTimeMs(elapsedMs);
    hudTimerEl.classList.toggle('running', timerState === 'RUNNING');

    const bestMs = highscore.getBestTime(canvasBoard.level.id);
    hudBestTimeEl.textContent = bestMs !== null ? formatTimeMs(bestMs) : '--:--.-';

    if (canvasBoard.isCompleted && !celebratedWin) {
        celebratedWin = true;
        timerState = 'FINISHED';
        completedLevelIds.add(canvasBoard.level.id);

        const modeShort = FILL_MODES[currentFillMode]?.shortLabel || currentFillMode;
        lastWinRecord = highscore.recordScore(canvasBoard.level.id, elapsedMs, shotsCount, modeShort);
        highscore.renderBoardTexture(canvasBoard.level, i18n);
        renderLevelGrid();
        sound.playWin();

        const timeStr = formatTimeMs(elapsedMs);
        if (lastWinRecord.isNewBest) {
            showToast(t.toastNewRecord(timeStr, shotsCount), 4200);
        } else {
            showToast(t.toastWin(timeStr, shotsCount), 3800);
        }
    }

    if (canvasBoard.isCompleted) {
        const timeStr = formatTimeMs(elapsedMs);
        const recordTag = lastWinRecord?.isNewBest ? t.winNewRecordTag : t.winNormalTag;
        winBannerEl.innerHTML = `${recordTag}<strong>${timeStr}</strong>${t.winBannerSuffix}`;
        winBannerEl.classList.remove('hidden');
    } else {
        winBannerEl.classList.add('hidden');
    }
}

applyLanguage();
// Ve lai texture 3D ngay khi Google Font (Be Vietnam Pro) tai xong de chu net cang
document.fonts?.ready?.then(() => {
    world.setSignLanguage(i18n.t);
    highscore.renderBoardTexture(canvasBoard.level, i18n);
    canvasBoard.refreshLanguage();
});

// ==================== 6. BAN SUNG SON 3D HOAC VE BIEN SANDBOX ====================
function getActiveMuzzleWorldPosition(out) {
    if (camCtrl.isInFirstPerson()) {
        camera.updateMatrixWorld(true);
        return camCtrl.fpGun.muzzlePoint.getWorldPosition(out);
    }
    player.root.updateMatrixWorld(true);
    return player.gun.muzzlePoint.getWorldPosition(out);
}

function handlePrimaryAction() {
    const t = i18n.t;

    if (canvasBoard.level.isSandbox && sandboxPenMode) {
        if (!lastAimHit) {
            sound.playBlocked();
            showToast(t.toastAimForPen, 1700);
            return;
        }
        const res = canvasBoard.clickSandboxBoundaryPoint(lastAimHit.gx, lastAimHit.gy);
        sound.playDrawLine();
        const snapNote = res.snapped ? t.toastSnapNote : '';
        if (res.stage === 'FIRST_POINT') {
            showToast(t.toastFirstPoint(res.a.x, res.a.y, snapNote), 2200);
        } else {
            showToast(t.toastLineDrawn(res.a.x, res.a.y, res.b.x, res.b.y, snapNote), 2000);
        }
        updateToolHUD();
        updateStatsHUD();
        return;
    }

    player.triggerRecoil();
    camCtrl.triggerRecoil();
    sound.playShoot();

    const paint = PAINT_PALETTE[currentColorIndex];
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
                    showToast(curT.toastHitBoundary, 1500);
                } else if (res.status === 'SAME_COLOR') {
                    sound.playBlocked();
                    const msg = paint.isEraser
                        ? curT.toastAlreadyWhite
                        : curT.toastAlreadyColor(i18n.getColorName(paint.id));
                    showToast(msg, 1300);
                } else if (res.status === 'STARTED') {
                    sound.playSplash();
                    if (res.stackOverflowed) {
                        showToast(curT.toastStackOverflow(res.maxDepth), 3800);
                    }
                }
                updateStatsHUD();
            },
        });
        return;
    }

    raycaster.setFromCamera(screenCenter, camera);
    const envHits = raycaster.intersectObjects(world.collidableEnv, false);
    const fallbackTarget = envHits.length > 0
        ? envHits[0].point
        : camera.position.clone().add(camCtrl.getLookDirection(player).multiplyScalar(22));

    projectiles.spawnPaintball({
        startPos: muzzleWorldPos,
        targetPos: fallbackTarget,
        colorHex: paint.hex,
        onImpact: () => sound.playBlocked(),
    });
}

// ==================== 7. POINTER LOCK & SU KIEN ====================
function lockPointer() {
    renderer.domElement.requestPointerLock?.();
}

btnPlayEl.addEventListener('click', () => {
    sound.playClick();
    lockPointer();
});

btnLangToggleEl.addEventListener('click', () => {
    toggleLanguage(false);
});

document.addEventListener('pointerlockchange', () => {
    isLocked = document.pointerLockElement === renderer.domElement;
    overlayEl.classList.toggle('hidden', isLocked);
    if (!isLocked) {
        input.forward = input.backward = input.left = input.right = input.jump = false;
        input.aimHold = false;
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
    if (e.button === 2) {
        input.aimHold = true;
    } else if (e.button === 0) {
        handlePrimaryAction();
    }
});

window.addEventListener('mouseup', (e) => {
    if (e.button === 2) input.aimHold = false;
});

window.addEventListener('wheel', (e) => {
    if (!isLocked) return;
    selectColor(currentColorIndex + (e.deltaY > 0 ? 1 : -1));
    updateToolHUD();
}, { passive: true });

window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const t = i18n.t;
    switch (e.code) {
        case 'KeyW': input.forward  = true; break;
        case 'KeyS': input.backward = true; break;
        case 'KeyA': input.left     = true; break;
        case 'KeyD': input.right    = true; break;
        case 'Space':
            input.jump = true;
            if (isLocked) e.preventDefault();
            break;
        case 'KeyV':
            if (isLocked) input.aimToggle = !input.aimToggle;
            break;
        case 'KeyL':
            toggleLanguage(isLocked);
            break;
        case 'KeyQ':
            if (isLocked) selectFillMode('QUEUE');
            break;
        case 'KeyE':
            if (isLocked) selectFillMode('STACK');
            break;
        case 'KeyR':
            if (isLocked) selectFillMode('RECURSIVE');
            break;
        case 'KeyF':
            if (isLocked) cycleFillSpeed();
            break;
        case 'KeyB':
            if (!isLocked) break;
            if (!canvasBoard.level.isSandbox) {
                sound.playBlocked();
                showToast(t.toastPenOnlySandbox, 2500);
            } else {
                sandboxPenMode = !sandboxPenMode;
                canvasBoard.setPenOverlayActive(sandboxPenMode);
                sound.playClick();
                updateToolHUD();
                showToast(sandboxPenMode ? t.toastPenOn : t.toastPenOff, 2300);
            }
            break;
        case 'KeyN':
        case 'BracketRight':
            if (isLocked) {
                sound.playClick();
                switchLevel(canvasBoard.levelIndex + 1, true);
            }
            break;
        case 'BracketLeft':
            if (isLocked) {
                sound.playClick();
                switchLevel(canvasBoard.levelIndex - 1, true);
            }
            break;
        case 'KeyM': {
            const muted = sound.toggleMute();
            hudSoundStateEl.textContent = muted ? t.soundOff : t.soundOn;
            hudSoundStateEl.className = muted ? 'accent-muted' : 'accent-green';
            if (isLocked) showToast(muted ? t.toastMuted : t.toastUnmuted, 1300);
            break;
        }
        case 'KeyC':
            if (isLocked) {
                canvasBoard.resetMainGrid();
                resetRunTimer();
                sound.playClick();
                updateToolHUD();
                updateStatsHUD();
                showToast(canvasBoard.level.isSandbox ? t.toastResetSandbox : t.toastResetLevel, 1500);
            }
            break;
        case 'KeyO':
            if (isLocked) {
                const visible = canvasBoard.toggleSeedMarker();
                sound.playClick();
                showToast(visible ? t.toastSeedOn : t.toastSeedOff, 1300);
            }
            break;
        case 'Digit1': selectColor(0); updateToolHUD(); break;
        case 'Digit2': selectColor(1); updateToolHUD(); break;
        case 'Digit3': selectColor(2); updateToolHUD(); break;
        case 'Digit4': selectColor(3); updateToolHUD(); break;
        case 'Digit5': selectColor(4); updateToolHUD(); break;
        case 'Digit6': selectColor(5); updateToolHUD(); break;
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

// ==================== 8. RAYCAST DOC SEED(X, Y) + NAM CHAM SANDBOX ====================
function updateCanvasAimCheck() {
    const t = i18n.t;
    raycaster.setFromCamera(screenCenter, camera);
    const hits = raycaster.intersectObject(world.mainCanvasMesh, false);
    const inPen = canvasBoard.level.isSandbox && sandboxPenMode;

    if (hits.length > 0 && hits[0].uv) {
        const uv = hits[0].uv;
        const gx = Math.min(GRID_CONFIG.width - 1, Math.max(0, Math.floor(uv.x * GRID_CONFIG.width)));
        const gy = Math.min(GRID_CONFIG.height - 1, Math.max(0, Math.floor((1 - uv.y) * GRID_CONFIG.height)));
        lastAimHit = { gx, gy, worldPoint: hits[0].point.clone() };
        crosshairEl.classList.add('on-canvas');

        if (inPen) {
            const snapInfo = canvasBoard.updateSandboxHover(gx, gy);
            if (snapInfo && snapInfo.snapped) {
                hudAimPixelEl.textContent = t.aimSnap(snapInfo.x, snapInfo.y);
                hudAimPixelEl.className = 'accent-green';
                crosshairEl.classList.add('snapped');
            } else {
                hudAimPixelEl.textContent = t.aimPlace(gx, gy);
                hudAimPixelEl.className = 'accent-orange';
                crosshairEl.classList.remove('snapped');
            }
        } else {
            hudAimPixelEl.textContent = t.aimSeed(gx, gy);
            hudAimPixelEl.className = 'accent-green';
            crosshairEl.classList.remove('snapped');
        }
    } else {
        lastAimHit = null;
        if (inPen) canvasBoard.updateSandboxHover(null, null);
        hudAimPixelEl.textContent = t.aimNone;
        hudAimPixelEl.className = '';
        crosshairEl.classList.remove('on-canvas', 'snapped');
    }
}

// ==================== 9. GAME LOOP CHINH ====================
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    const isAiming = input.aimHold || input.aimToggle;
    const isMoving = input.forward || input.backward || input.left || input.right;

    if (isLocked) {
        player.update(dt, input, isAiming);
        if (timerState === 'RUNNING' && !canvasBoard.level.isSandbox) {
            elapsedMs += dt * 1000;
        }
    }
    camCtrl.update(dt, player, isAiming, isLocked && isMoving);
    world.update(dt);
    projectiles.update(dt);

    const speed = FILL_SPEEDS[currentSpeedIndex];
    canvasBoard.update(speed.pixelsPerFrame);
    updateStatsHUD();

    const inFps = camCtrl.isInFirstPerson();
    const t = i18n.t;
    hudCamModeEl.textContent = inFps ? t.camFps : t.camTps;
    hudCamModeEl.className = inFps ? 'accent-green' : 'accent-blue';
    crosshairEl.classList.toggle('mode-fps', inFps);
    crosshairEl.classList.toggle('mode-tps', !inFps);

    updateCanvasAimCheck();
    renderer.render(scene, camera);
}

animate();
