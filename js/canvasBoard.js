// ============================================================================
// CANVASBOARD.JS - Quan ly Bang Tranh Chinh (160x120) & Khung Reference
// Cap nhat:
//   - Nam cham hut nhe cac dinh A/B trong Sandbox (vong tron hut + preview net dut)
//   - Ho tro da man choi tu levels.js & son Trang (CELL_BG = 0) tay vung
// ============================================================================

import * as THREE from 'three';
import {
    CELL_BG,
    CELL_BOUNDARY,
    CELL_RGB_LUT,
    GRID_CONFIG,
    PAINT_PALETTE,
    SANDBOX_SNAP_RADIUS,
} from './config.js';
import {
    boundaryFill4Immediate,
    createBoundaryFillJob,
    drawLineBresenham,
} from './algorithms.js';
import { LEVELS } from './levels.js';

function setPixelRGBA(data, width, height, x, y, rgb) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const p = (y * width + x) * 4;
    data[p]     = rgb[0];
    data[p + 1] = rgb[1];
    data[p + 2] = rgb[2];
    data[p + 3] = 255;
}

function blendPixelRGBA(data, width, height, x, y, rgb, alpha) {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const p = (y * width + x) * 4;
    const inv = 1 - alpha;
    data[p]     = Math.round(data[p] * inv + rgb[0] * alpha);
    data[p + 1] = Math.round(data[p + 1] * inv + rgb[1] * alpha);
    data[p + 2] = Math.round(data[p + 2] * inv + rgb[2] * alpha);
    data[p + 3] = 255;
}

function drawMarkerDot(data, width, height, x, y, innerRgb, outerRgb) {
    for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
            const dist2 = dx * dx + dy * dy;
            if (dist2 > 4) continue;
            setPixelRGBA(data, width, height, x + dx, y + dy, dist2 <= 1 ? innerRgb : outerRgb);
        }
    }
}

// Ve vong tron nam cham quanh dinh A/B trong Sandbox (chi hien khi bat But ve bien)
function drawSnapCircle(data, width, height, cx, cy, r, isHighlighted) {
    const ringRgb = isHighlighted ? [46, 224, 120] : [75, 163, 245];
    const centerRgb = isHighlighted ? [255, 230, 80] : [255, 130, 40];
    const alpha = isHighlighted ? 0.85 : 0.45;

    // Vong tron vung hut (Midpoint)
    let x = 0;
    let y = r;
    let p = 1 - y;
    const plot8 = (dx, dy) => {
        blendPixelRGBA(data, width, height, cx + dx, cy + dy, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx - dx, cy + dy, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx + dx, cy - dy, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx - dx, cy - dy, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx + dy, cy + dx, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx - dy, cy + dx, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx + dy, cy - dx, ringRgb, alpha);
        blendPixelRGBA(data, width, height, cx - dy, cy - dx, ringRgb, alpha);
    };
    while (x <= y) {
        plot8(x, y);
        x++;
        if (p < 0) p += 2 * x + 1;
        else { y--; p += 2 * (x - y) + 1; }
    }

    // Cham tam dinh
    drawMarkerDot(data, width, height, cx, cy, centerRgb, [255, 255, 255]);
}

// Ve duong preview net dut tu diem A den vi tri dang ngam/hut dinh
function drawDashedPreviewLine(data, width, height, x0, y0, x1, y1, snapped) {
    let x = x0;
    let y = y0;
    const dx = Math.abs(x1 - x);
    const sx = x < x1 ? 1 : -1;
    const dy = -Math.abs(y1 - y);
    const sy = y < y1 ? 1 : -1;
    let err = dx + dy;
    let step = 0;
    const rgb = snapped ? [46, 204, 113] : [255, 132, 36];

    while (true) {
        if ((step % 4) < 2) {
            blendPixelRGBA(data, width, height, x, y, rgb, 0.85);
        }
        if (x === x1 && y === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x += sx; }
        if (e2 <= dx) { err += dx; y += sy; }
        step++;
    }
}

function renderGridToImageData(grid, imageData, width, height, opts = {}) {
    const data = imageData.data;
    const total = width * height;
    for (let i = 0; i < total; i++) {
        const rgb = CELL_RGB_LUT[grid[i]] || GRID_CONFIG.bgRgb;
        const p = i * 4;
        data[p]     = rgb[0];
        data[p + 1] = rgb[1];
        data[p + 2] = rgb[2];
        data[p + 3] = 255;
    }

    if (opts.seedMarker) {
        drawMarkerDot(data, width, height, opts.seedMarker.x, opts.seedMarker.y, [15, 15, 15], [255, 255, 255]);
    }

    // Hien vong tron nam cham quanh cac dinh A/B + duong preview khi dang bat But ve bien (B)
    if (opts.penOverlayActive) {
        const snappedV = opts.hoverPreview?.snappedVertex || null;
        if (opts.sandboxVertices) {
            for (const v of opts.sandboxVertices) {
                const isHl = snappedV && snappedV.x === v.x && snappedV.y === v.y;
                drawSnapCircle(data, width, height, v.x, v.y, SANDBOX_SNAP_RADIUS, isHl);
            }
        }
        if (opts.lineStartMarker && opts.hoverPreview) {
            drawDashedPreviewLine(
                data,
                width,
                height,
                opts.lineStartMarker.x,
                opts.lineStartMarker.y,
                opts.hoverPreview.x,
                opts.hoverPreview.y,
                Boolean(snappedV)
            );
        }
        if (opts.lineStartMarker) {
            drawMarkerDot(data, width, height, opts.lineStartMarker.x, opts.lineStartMarker.y, [255, 90, 0], [255, 255, 255]);
        }
    }
}

export class CanvasBoard {
    constructor(levelIndex = 0, i18n = null) {
        this.width = GRID_CONFIG.width;
        this.height = GRID_CONFIG.height;
        this.levelIndex = levelIndex;
        this.level = LEVELS[levelIndex] || LEVELS[0];
        this.i18n = i18n;

        this.grid = new Uint8Array(this.width * this.height);
        this.targetGrid = new Uint8Array(this.width * this.height);

        // Canvas & Texture cho Khung Tranh Chinh (160x120)
        this.mainCanvas = document.createElement('canvas');
        this.mainCanvas.width = this.width;
        this.mainCanvas.height = this.height;
        this.mainCtx = this.mainCanvas.getContext('2d');
        this.mainImageData = this.mainCtx.createImageData(this.width, this.height);

        this.mainTexture = new THREE.CanvasTexture(this.mainCanvas);
        this.mainTexture.magFilter = THREE.NearestFilter;
        this.mainTexture.minFilter = THREE.NearestFilter;
        this.mainTexture.colorSpace = THREE.SRGBColorSpace;

        // Canvas anh mau Reference
        this.refBufferCanvas = document.createElement('canvas');
        this.refBufferCanvas.width = this.width;
        this.refBufferCanvas.height = this.height;
        this.refBufferCtx = this.refBufferCanvas.getContext('2d');
        this.refImageData = this.refBufferCtx.createImageData(this.width, this.height);

        this.refCanvas = document.createElement('canvas');
        this.refCanvas.width = 480;
        this.refCanvas.height = 360;
        this.refCtx = this.refCanvas.getContext('2d');

        this.refTexture = new THREE.CanvasTexture(this.refCanvas);
        this.refTexture.magFilter = THREE.NearestFilter;
        this.refTexture.minFilter = THREE.NearestFilter;
        this.refTexture.colorSpace = THREE.SRGBColorSpace;

        // Trang thai loang mau & Sandbox nam cham
        this.activeJob = null;
        this.showSeedMarker = true;
        this.lastSeed = null;

        this.penOverlayActive = false;
        this.pendingLineStart = null;
        this.sandboxVertices = [];
        this.sandboxLineCount = 0;
        this.hoverPreview = null;

        this.lastStats = {
            mode: 'QUEUE',
            seedX: null,
            seedY: null,
            filledCount: 0,
            maxContainer: 0,
            stackOverflowed: false,
            colorName: PAINT_PALETTE[0].name,
        };

        this.matchPercent = 0;
        this.isCompleted = false;

        this.loadLevelByIndex(levelIndex);
    }

    loadLevelByIndex(index) {
        const len = LEVELS.length;
        this.levelIndex = ((index % len) + len) % len;
        this.level = LEVELS[this.levelIndex];

        this.activeJob = null;
        this.lastSeed = null;
        this.penOverlayActive = false;
        this.pendingLineStart = null;
        this.sandboxVertices = [];
        this.hoverPreview = null;
        this.sandboxLineCount = 0;
        this.isCompleted = false;

        if (this.level.isSandbox) {
            this.targetGrid.fill(CELL_BG);
            this._renderSandboxReferencePoster();
        } else {
            this.targetGrid.fill(CELL_BG);
            this.level.drawBoundaries(this.targetGrid, this.width, this.height);
            for (const [sx, sy, colorId] of this.level.targetSeeds) {
                boundaryFill4Immediate(this.targetGrid, this.width, this.height, sx, sy, colorId, CELL_BOUNDARY);
            }
            renderGridToImageData(this.targetGrid, this.refImageData, this.width, this.height);
            this.refBufferCtx.putImageData(this.refImageData, 0, 0);

            this.refCtx.imageSmoothingEnabled = false;
            this.refCtx.clearRect(0, 0, this.refCanvas.width, this.refCanvas.height);
            this.refCtx.drawImage(this.refBufferCanvas, 0, 0, this.refCanvas.width, this.refCanvas.height);
            this.refTexture.needsUpdate = true;
        }

        this.resetMainGrid();
    }

    refreshLanguage() {
        if (this.level.isSandbox) {
            this._renderSandboxReferencePoster();
        }
    }

    _renderSandboxReferencePoster() {
        const ctx = this.refCtx;
        const w = this.refCanvas.width;
        const h = this.refCanvas.height;
        const t = this.i18n?.t;

        const title = t ? t.sbTitle : 'CHẾ ĐỘ SANDBOX';
        const subtitle = t ? t.sbSubtitle : 'Có vòng NAM CHÂM hút nhẹ vào đỉnh A, B!';
        const lines = t ? t.sbLines : [
            '• Bấm [B]: Bật Bút vẽ biên Bresenham',
            '• Click A → B để vẽ vách biên kín',
            '• Đưa tâm vào vòng xanh để hút khớp đỉnh cũ',
            '• Lướt chuột ra ngoài vòng để thoát dễ dàng',
            '• Bấm [B] lại → Cầm súng sơn bắn loang!',
            '• Bấm [6] Sơn Trắng tẩy | [C] Xóa làm lại',
        ];

        ctx.fillStyle = '#182236';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#4ba3f5';
        ctx.lineWidth = 8;
        ctx.strokeRect(12, 12, w - 24, h - 24);

        ctx.fillStyle = '#facc4b';
        ctx.font = '700 28px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, w / 2, 64);

        ctx.fillStyle = '#8ef5b0';
        ctx.font = '700 17px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
        ctx.fillText(subtitle, w / 2, 102);

        ctx.textAlign = 'left';
        ctx.font = '16.5px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
        ctx.fillStyle = '#ffffff';
        lines.forEach((line, i) => {
            ctx.fillText(line, 28, 146 + i * 31);
        });

        this.refTexture.needsUpdate = true;
    }

    resetMainGrid() {
        this.activeJob = null;
        this.lastSeed = null;
        this.pendingLineStart = null;
        this.sandboxVertices = [];
        this.hoverPreview = null;
        this.sandboxLineCount = 0;
        this.isCompleted = false;

        this.grid.fill(CELL_BG);
        this.level.drawBoundaries(this.grid, this.width, this.height);

        this.lastStats.seedX = null;
        this.lastStats.seedY = null;
        this.lastStats.filledCount = 0;
        this.lastStats.maxContainer = 0;
        this.lastStats.stackOverflowed = false;

        this._recomputeMatch();
        this._syncMainTexture();
    }

    // ==================== SANDBOX NAM CHAM HUT DINH A/B ====================
    _addSandboxVertex(x, y) {
        for (const v of this.sandboxVertices) {
            if (v.x === x && v.y === y) return;
        }
        this.sandboxVertices.push({ x, y });
    }

    resolveSandboxSnap(gx, gy) {
        let nearest = null;
        let bestDist = SANDBOX_SNAP_RADIUS + 0.001;
        for (const v of this.sandboxVertices) {
            const d = Math.hypot(v.x - gx, v.y - gy);
            if (d <= bestDist) {
                bestDist = d;
                nearest = v;
            }
        }
        if (nearest) {
            return { x: nearest.x, y: nearest.y, snapped: true, snappedVertex: nearest };
        }
        return { x: gx, y: gy, snapped: false, snappedVertex: null };
    }

    setPenOverlayActive(active) {
        if (this.penOverlayActive === active) return;
        this.penOverlayActive = active;
        if (!active) {
            this.pendingLineStart = null;
            this.hoverPreview = null;
        }
        this._syncMainTexture();
    }

    updateSandboxHover(gx, gy) {
        if (!this.penOverlayActive) return null;

        if (gx === null || gy === null) {
            if (this.hoverPreview !== null) {
                this.hoverPreview = null;
                this._syncMainTexture();
            }
            return null;
        }

        const resolved = this.resolveSandboxSnap(gx, gy);
        const prev = this.hoverPreview;
        const changed = !prev || prev.x !== resolved.x || prev.y !== resolved.y || prev.snapped !== resolved.snapped;
        this.hoverPreview = resolved;
        if (changed) {
            this._syncMainTexture();
        }
        return resolved;
    }

    clickSandboxBoundaryPoint(gx, gy) {
        const resolved = this.resolveSandboxSnap(gx, gy);
        const px = resolved.x;
        const py = resolved.y;

        if (!this.pendingLineStart) {
            this.pendingLineStart = { x: px, y: py };
            this._addSandboxVertex(px, py);
            this._syncMainTexture();
            return { stage: 'FIRST_POINT', a: this.pendingLineStart, snapped: resolved.snapped };
        }

        if (this.activeJob && !this.activeJob.done) {
            this.activeJob.flush();
        }

        const a = this.pendingLineStart;
        const b = { x: px, y: py };
        drawLineBresenham(this.grid, this.width, this.height, a.x, a.y, b.x, b.y, CELL_BOUNDARY);
        this._addSandboxVertex(a.x, a.y);
        this._addSandboxVertex(b.x, b.y);
        this.pendingLineStart = null;
        this.sandboxLineCount++;
        this._syncMainTexture();
        return { stage: 'LINE_DRAWN', a, b, count: this.sandboxLineCount, snapped: resolved.snapped };
    }

    // ==================== BOUNDARY FILL ====================
    startFill(sx, sy, paintEntry, mode) {
        if (this.activeJob && !this.activeJob.done) {
            this.activeJob.flush();
            this._recomputeMatch();
        }

        const job = createBoundaryFillJob(
            this.grid,
            this.width,
            this.height,
            sx,
            sy,
            paintEntry.id,
            mode,
            CELL_BOUNDARY
        );
        if (!job) return { status: 'OUT_OF_BOUNDS' };

        if (job.blockedReason) {
            return { status: job.blockedReason };
        }

        this.activeJob = job;
        this.lastSeed = { x: sx, y: sy };
        this.lastStats = {
            mode,
            seedX: sx,
            seedY: sy,
            filledCount: job.filledCount,
            maxContainer: job.maxContainer,
            stackOverflowed: job.stackOverflowed,
            colorName: paintEntry.name,
        };

        this._syncMainTexture();
        return {
            status: 'STARTED',
            stackOverflowed: job.stackOverflowed,
            maxDepth: job.maxContainer,
        };
    }

    toggleSeedMarker() {
        this.showSeedMarker = !this.showSeedMarker;
        this._syncMainTexture();
        return this.showSeedMarker;
    }

    update(pixelsPerFrame) {
        if (!this.activeJob || this.activeJob.done) return false;

        const changed = this.activeJob.step(pixelsPerFrame);
        this.lastStats.filledCount = this.activeJob.filledCount;
        this.lastStats.maxContainer = this.activeJob.maxContainer;
        this.lastStats.stackOverflowed = this.activeJob.stackOverflowed;

        if (changed || this.activeJob.done) {
            this._syncMainTexture();
        }

        if (this.activeJob.done) {
            this._recomputeMatch();
            return true;
        }
        return false;
    }

    _recomputeMatch() {
        if (this.level.isSandbox) {
            this.matchPercent = 0;
            this.isCompleted = false;
            return;
        }

        let totalColoredTarget = 0;
        let correctColored = 0;
        let wrongOnWhiteBg = 0;

        for (let i = 0; i < this.targetGrid.length; i++) {
            const target = this.targetGrid[i];
            if (target === CELL_BOUNDARY) continue;
            const cur = this.grid[i];
            if (target !== CELL_BG) {
                totalColoredTarget++;
                if (cur === target) correctColored++;
            } else if (cur !== CELL_BG) {
                wrongOnWhiteBg++;
            }
        }

        if (totalColoredTarget === 0) {
            this.matchPercent = 100;
            this.isCompleted = true;
            return;
        }

        const rawScore = (correctColored - wrongOnWhiteBg * 0.25) / totalColoredTarget;
        this.matchPercent = Math.max(0, Math.min(100, Math.round(rawScore * 100)));
        this.isCompleted = (correctColored === totalColoredTarget) && (wrongOnWhiteBg === 0);
        if (this.isCompleted) this.matchPercent = 100;
    }

    _syncMainTexture() {
        renderGridToImageData(this.grid, this.mainImageData, this.width, this.height, {
            seedMarker: this.showSeedMarker ? this.lastSeed : null,
            penOverlayActive: this.penOverlayActive,
            sandboxVertices: this.sandboxVertices,
            lineStartMarker: this.pendingLineStart,
            hoverPreview: this.hoverPreview,
        });
        this.mainCtx.putImageData(this.mainImageData, 0, 0);
        this.mainTexture.needsUpdate = true;
    }
}
