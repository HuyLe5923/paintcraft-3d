// ============================================================================
// ALGORITHMS.JS - Loi thuat toan Do hoa May tinh (Port 1:1 tu folder BaiTap)
//   1. Ve duong thang Bresenham     (bai2_bresenham_duong_thang.cpp & bai3)
//   2. Ve duong tron Midpoint       (bai5_ve_duong_cong.cpp & bai3)
//   3. Ve Ellipse Midpoint          (bai5_ve_duong_cong.cpp)
//   4. To mau duong bien 4-lien thong Boundary Fill (bai3_to_mau_bien.cpp):
//      - Queue (BFS - Khu de quy)
//      - Stack (DFS - Khu de quy)
//      - Recursive (De quy 4 huong co kiem soat Call Stack)
// ============================================================================

import { CELL_BOUNDARY } from './config.js';

const DX4 = [1, -1, 0, 0];
const DY4 = [0, 0, 1, -1];

function inBounds(x, y, width, height) {
    return x >= 0 && x < width && y >= 0 && y < height;
}

function getPixel(grid, width, height, x, y) {
    if (!inBounds(x, y, width, height)) return CELL_BOUNDARY;
    return grid[y * width + x];
}

function putPixel(grid, width, height, x, y, colorId) {
    if (!inBounds(x, y, width, height)) return;
    grid[y * width + x] = colorId;
}

// ============================================================================
// PHAN 1: THUAT TOAN VE BIEN (BRESENHAM LINE, MIDPOINT CIRCLE & ELLIPSE)
// ============================================================================

export function drawLineBresenham(grid, width, height, x0, y0, x1, y1, colorId = CELL_BOUNDARY) {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);

    const dx = Math.abs(tx - x);
    const sx = x < tx ? 1 : -1;
    const dy = -Math.abs(ty - y);
    const sy = y < ty ? 1 : -1;
    let err = dx + dy;

    while (true) {
        putPixel(grid, width, height, x, y, colorId);
        if (x === tx && y === ty) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x += sx; }
        if (e2 <= dx) { err += dx; y += sy; }
    }
}

export function drawRectBoundary(grid, width, height, x1, y1, x2, y2, colorId = CELL_BOUNDARY) {
    drawLineBresenham(grid, width, height, x1, y1, x2, y1, colorId);
    drawLineBresenham(grid, width, height, x2, y1, x2, y2, colorId);
    drawLineBresenham(grid, width, height, x2, y2, x1, y2, colorId);
    drawLineBresenham(grid, width, height, x1, y2, x1, y1, colorId);
}

// Midpoint ve duong tron (doi xung 8 phan, p0 = 1 - R)
export function drawCircleMidpoint(grid, width, height, cx, cy, r, colorId = CELL_BOUNDARY) {
    let x = 0;
    let y = Math.round(r);
    let p = 1 - y;

    const plot8 = (dx, dy) => {
        putPixel(grid, width, height, cx + dx, cy + dy, colorId);
        putPixel(grid, width, height, cx - dx, cy + dy, colorId);
        putPixel(grid, width, height, cx + dx, cy - dy, colorId);
        putPixel(grid, width, height, cx - dx, cy - dy, colorId);
        putPixel(grid, width, height, cx + dy, cy + dx, colorId);
        putPixel(grid, width, height, cx - dy, cy + dx, colorId);
        putPixel(grid, width, height, cx + dy, cy - dx, colorId);
        putPixel(grid, width, height, cx - dy, cy - dx, colorId);
    };

    while (x <= y) {
        plot8(x, y);
        x++;
        if (p < 0) {
            p += 2 * x + 1;
        } else {
            y--;
            p += 2 * (x - y) + 1;
        }
    }
}

// Midpoint ve Ellipse (doi xung 4 phan, chia 2 vung tai ry^2 * x = rx^2 * y)
// Port tu bai5_ve_duong_cong.cpp
export function drawEllipseMidpoint(grid, width, height, cx, cy, rx, ry, colorId = CELL_BOUNDARY) {
    const a = Math.round(rx);
    const b = Math.round(ry);
    if (a <= 0 || b <= 0) return;

    const a2 = a * a;
    const b2 = b * b;
    let x = 0;
    let y = b;

    const plot4 = (dx, dy) => {
        putPixel(grid, width, height, cx + dx, cy + dy, colorId);
        putPixel(grid, width, height, cx - dx, cy + dy, colorId);
        putPixel(grid, width, height, cx + dx, cy - dy, colorId);
        putPixel(grid, width, height, cx - dx, cy - dy, colorId);
    };

    // Vung 1: tang x (2 * b^2 * x <= 2 * a^2 * y)
    let p1 = b2 - a2 * b + 0.25 * a2;
    while (2 * b2 * x <= 2 * a2 * y) {
        plot4(x, y);
        x++;
        if (p1 < 0) {
            p1 += 2 * b2 * x + b2;
        } else {
            y--;
            p1 += 2 * b2 * x - 2 * a2 * y + b2;
        }
    }

    // Vung 2: giam y den 0
    let p2 = b2 * (x + 0.5) * (x + 0.5) + a2 * (y - 1) * (y - 1) - a2 * b2;
    while (y >= 0) {
        plot4(x, y);
        y--;
        if (p2 > 0) {
            p2 += -2 * a2 * y + a2;
        } else {
            x++;
            p2 += 2 * b2 * x - 2 * a2 * y + a2;
        }
    }
}

// ============================================================================
// PHAN 2: BOUNDARY FILL TUC THOI (DUNG DE SINH ANH MAU REFERENCE)
// ============================================================================

export function boundaryFill4Immediate(grid, width, height, sx, sy, fillColor, boundaryColor = CELL_BOUNDARY) {
    if (!inBounds(sx, sy, width, height)) return 0;
    const startColor = getPixel(grid, width, height, sx, sy);
    if (startColor === boundaryColor || startColor === fillColor) return 0;

    const qx = new Int16Array(width * height);
    const qy = new Int16Array(width * height);
    let head = 0;
    let tail = 0;

    putPixel(grid, width, height, sx, sy, fillColor);
    qx[tail] = sx;
    qy[tail] = sy;
    tail++;

    let filled = 1;
    while (head < tail) {
        const px = qx[head];
        const py = qy[head];
        head++;

        for (let i = 0; i < 4; i++) {
            const nx = px + DX4[i];
            const ny = py + DY4[i];
            if (inBounds(nx, ny, width, height)) {
                const nc = grid[ny * width + nx];
                if (nc !== boundaryColor && nc !== fillColor) {
                    grid[ny * width + nx] = fillColor;
                    qx[tail] = nx;
                    qy[tail] = ny;
                    tail++;
                    filled++;
                }
            }
        }
    }
    return filled;
}

// ============================================================================
// PHAN 3: BOUNDARY FILL CHAY TUNG BUOC (ANIMATED) CHO 3 CHE DO BAI 3
// ============================================================================

// Nang gioi han cao (~12.000) de tan dung toi da Call Stack that cua trinh duyet (V8 ~8.000-10.000)
// ma van bat RangeError an toan khong lam treo trang web khi ban vao vung qua lon.
const RECURSIVE_DEPTH_GUARD = 12000;

export function createBoundaryFillJob(grid, width, height, sx, sy, fillColor, mode = 'QUEUE', boundaryColor = CELL_BOUNDARY) {
    if (!inBounds(sx, sy, width, height)) return null;
    const startColor = getPixel(grid, width, height, sx, sy);
    if (startColor === boundaryColor || startColor === fillColor) {
        return {
            mode,
            seedX: sx,
            seedY: sy,
            fillColor,
            done: true,
            blockedReason: startColor === boundaryColor ? 'BOUNDARY' : 'SAME_COLOR',
            filledCount: 0,
            maxContainer: 0,
            stackOverflowed: false,
            forEachFrontier() {},
            step() { return false; },
            flush() {},
        };
    }

    // ---------- CHE DO 1: KHU DE QUY - QUEUE (BFS) ----------
    if (mode === 'QUEUE') {
        const maxCap = width * height;
        const qx = new Int16Array(maxCap);
        const qy = new Int16Array(maxCap);
        let head = 0;
        let tail = 0;

        grid[sy * width + sx] = fillColor;
        qx[tail] = sx;
        qy[tail] = sy;
        tail++;

        const job = {
            mode: 'QUEUE',
            seedX: sx,
            seedY: sy,
            fillColor,
            done: false,
            blockedReason: null,
            filledCount: 1,
            maxContainer: 1,
            stackOverflowed: false,
            // Duyet cac pixel dang nam trong Queue (mat song BFS) de highlight truc quan
            forEachFrontier(cb) {
                for (let i = head; i < tail; i++) {
                    cb(qx[i], qy[i]);
                }
            },
            step(budget) {
                let processed = 0;
                let changed = false;
                while (head < tail && processed < budget) {
                    const currentSize = tail - head;
                    if (currentSize > job.maxContainer) job.maxContainer = currentSize;

                    const px = qx[head];
                    const py = qy[head];
                    head++;
                    processed++;

                    for (let i = 0; i < 4; i++) {
                        const nx = px + DX4[i];
                        const ny = py + DY4[i];
                        if (inBounds(nx, ny, width, height)) {
                            const idx = ny * width + nx;
                            const nc = grid[idx];
                            if (nc !== boundaryColor && nc !== fillColor) {
                                grid[idx] = fillColor;
                                qx[tail] = nx;
                                qy[tail] = ny;
                                tail++;
                                job.filledCount++;
                                changed = true;
                            }
                        }
                    }
                }
                if (head >= tail) job.done = true;
                return changed || processed > 0;
            },
            flush() {
                if (!job.done) job.step(width * height + 10);
            },
        };
        return job;
    }

    // ---------- CHE DO 2: KHU DE QUY - STACK (DFS) ----------
    if (mode === 'STACK') {
        const stackX = [sx];
        const stackY = [sy];

        const job = {
            mode: 'STACK',
            seedX: sx,
            seedY: sy,
            fillColor,
            done: false,
            blockedReason: null,
            filledCount: 0,
            maxContainer: 1,
            stackOverflowed: false,
            // Duyet dinh Stack (mui sau DFS & cac nhanh cho quay lui)
            forEachFrontier(cb) {
                const start = Math.max(0, stackX.length - 120);
                for (let i = start; i < stackX.length; i++) {
                    cb(stackX[i], stackY[i]);
                }
            },
            step(budget) {
                let painted = 0;
                while (stackX.length > 0 && painted < budget) {
                    if (stackX.length > job.maxContainer) job.maxContainer = stackX.length;

                    const px = stackX.pop();
                    const py = stackY.pop();
                    const idx = py * width + px;
                    const cur = grid[idx];
                    if (cur === boundaryColor || cur === fillColor) continue;

                    grid[idx] = fillColor;
                    job.filledCount++;
                    painted++;

                    for (let i = 0; i < 4; i++) {
                        const nx = px + DX4[i];
                        const ny = py + DY4[i];
                        if (inBounds(nx, ny, width, height)) {
                            const nc = grid[ny * width + nx];
                            if (nc !== boundaryColor && nc !== fillColor) {
                                stackX.push(nx);
                                stackY.push(ny);
                            }
                        }
                    }
                }
                if (stackX.length === 0) job.done = true;
                return painted > 0;
            },
            flush() {
                if (!job.done) job.step(width * height + 10);
            },
        };
        return job;
    }

    // ---------- CHE DO 3: DE QUY 4 HUONG (RECURSIVE) ----------
    // Toi uu stack frame gon nhe nhat (chi 2 tham so x, y + bien dem ngoai)
    // de dat do sau de quy toi da cua trinh duyet (~7.500 - 9.000 tang!).
    const scratch = new Uint8Array(grid);
    const visitOrder = [];
    let curDepth = 0;
    let maxDepth = 0;
    let overflowed = false;

    function boundaryFill4_DeQuy(x, y) {
        if (x < 0 || x >= width || y < 0 || y >= height) return;
        const idx = y * width + x;
        if (scratch[idx] === boundaryColor || scratch[idx] === fillColor) return;

        curDepth++;
        if (curDepth > RECURSIVE_DEPTH_GUARD) {
            overflowed = true;
            curDepth--;
            return;
        }
        if (curDepth > maxDepth) maxDepth = curDepth;

        scratch[idx] = fillColor;
        visitOrder.push(idx);

        boundaryFill4_DeQuy(x + 1, y);
        boundaryFill4_DeQuy(x - 1, y);
        boundaryFill4_DeQuy(x, y + 1);
        boundaryFill4_DeQuy(x, y - 1);
        curDepth--;
    }

    try {
        boundaryFill4_DeQuy(sx, sy);
    } catch (_err) {
        overflowed = true;
    }

    let cursor = 0;
    const job = {
        mode: 'RECURSIVE',
        seedX: sx,
        seedY: sy,
        fillColor,
        done: visitOrder.length === 0,
        blockedReason: null,
        filledCount: 0,
        maxContainer: maxDepth,
        stackOverflowed: overflowed,
        // Highlight mui dau de quy vua di qua
        forEachFrontier(cb) {
            const start = Math.max(0, cursor - 28);
            for (let i = start; i < cursor; i++) {
                const idx = visitOrder[i];
                cb(idx % width, Math.floor(idx / width));
            }
        },
        step(budget) {
            let painted = 0;
            while (cursor < visitOrder.length && painted < budget) {
                const idx = visitOrder[cursor++];
                if (grid[idx] === boundaryColor) continue;
                grid[idx] = fillColor;
                job.filledCount++;
                painted++;
            }
            if (cursor >= visitOrder.length) job.done = true;
            return painted > 0;
        },
        flush() {
            if (!job.done) job.step(visitOrder.length + 10);
        },
    };
    return job;
}
