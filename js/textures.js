// ============================================================================
// TEXTURES.JS - Procedural 16x16 Minecraft Pixel Art Textures, Bump Maps & Icons
// Khong can tai file anh ben ngoai (giu nguyen zero-install), tat ca dung
// NearestFilter + seeded RNG cho do sac net chuan Voxel / Minecraft!
// ============================================================================

import * as THREE from 'three';

function createRng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function clampByte(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
}

function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbStr(r, g, b, a = 1) {
    return a < 1
        ? `rgba(${clampByte(r)},${clampByte(g)},${clampByte(b)},${a})`
        : `rgb(${clampByte(r)},${clampByte(g)},${clampByte(b)})`;
}

function makePixelCanvas(size = 16) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
}

function toNearestTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.needsUpdate = true;
    return tex;
}

// Tao bump map grayscale tu canvas mau (tu dong trich do sang de tao chieu sau vien gach/go)
function makeBumpFromColorCanvas(colorCanvas, repeatX = 1, repeatY = 1, contrast = 1.6) {
    const w = colorCanvas.width;
    const h = colorCanvas.height;
    const srcCtx = colorCanvas.getContext('2d');
    const src = srcCtx.getImageData(0, 0, w, h).data;

    const { canvas, ctx } = makePixelCanvas(w);
    canvas.height = h;
    const dstImg = ctx.createImageData(w, h);
    const dst = dstImg.data;

    for (let i = 0; i < w * h; i++) {
        const p = i * 4;
        const lum = 0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2];
        const v = clampByte(128 + (lum - 128) * contrast);
        dst[p] = v;
        dst[p + 1] = v;
        dst[p + 2] = v;
        dst[p + 3] = 255;
    }
    ctx.putImageData(dstImg, 0, 0);
    return toNearestTexture(canvas, { repeatX, repeatY, isColor: false });
}

// -------------------- 1. GO SOI (OAK PLANKS) 16x16 --------------------
export function createOakPlanksTextures(repeatX = 1, repeatY = 1, tint = [178, 138, 86]) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(101);

    for (let y = 0; y < 16; y++) {
        const isSeam = y % 4 === 0;
        const isHighlight = y % 4 === 1;
        const plankRow = Math.floor(y / 4);
        const vertSeamX = (plankRow * 7 + 3) % 16;

        for (let x = 0; x < 16; x++) {
            const noise = (rng() - 0.5) * 18;
            let delta = noise;
            if (isSeam || x === vertSeamX) delta -= 40;
            else if (isHighlight) delta += 14;
            else if (x === (vertSeamX + 1) % 16) delta += 8;

            ctx.fillStyle = rgbStr(tint[0] + delta, tint[1] + delta * 0.85, tint[2] + delta * 0.65);
            ctx.fillRect(x, y, 1, 1);
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 1.8),
    };
}

// -------------------- 2. THAN CAY GO SOI (OAK LOG SIDE) 16x16 --------------------
export function createOakLogTextures(repeatX = 1, repeatY = 1) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(202);

    for (let x = 0; x < 16; x++) {
        const stripeBias = (x % 3 === 0 ? -18 : x % 3 === 1 ? 8 : -4);
        for (let y = 0; y < 16; y++) {
            const bark = stripeBias + (rng() - 0.5) * 20 + ((y + x * 2) % 5 === 0 ? -12 : 0);
            ctx.fillStyle = rgbStr(106 + bark, 82 + bark * 0.8, 52 + bark * 0.6);
            ctx.fillRect(x, y, 1, 1);
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 2.0),
    };
}

// -------------------- 3. GACH DA (STONE BRICKS) 16x16 --------------------
export function createStoneBricksTextures(repeatX = 1, repeatY = 1) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(303);

    for (let y = 0; y < 16; y++) {
        const mortarH = y === 0 || y === 8;
        const brickRow = y < 8 ? 0 : 1;
        const mortarV = brickRow === 0 ? (x) => x === 0 || x === 8 : (x) => x === 4 || x === 12;

        for (let x = 0; x < 16; x++) {
            const isMortar = mortarH || mortarV(x);
            const isTopBevel = y === 1 || y === 9;
            const isBotShadow = y === 7 || y === 15;
            let base = 132 + (rng() - 0.5) * 18;

            if (isMortar) base = 74 + (rng() - 0.5) * 10;
            else if (isTopBevel) base += 18;
            else if (isBotShadow) base -= 16;

            // Them chut am sac da am/lanh nhe (xanh-xam kieu Minecraft Stone Bricks)
            ctx.fillStyle = rgbStr(base - 2, base, base + 5);
            ctx.fillRect(x, y, 1, 1);
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 2.2),
    };
}

// -------------------- 4. DA CUOI (COBBLESTONE) 16x16 --------------------
export function createCobblestoneTextures(repeatX = 1, repeatY = 1) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(404);
    const stones = [
        [0, 0, 7, 5], [7, 0, 9, 6], [0, 5, 6, 5], [6, 6, 10, 5],
        [0, 10, 8, 6], [8, 11, 8, 5],
    ];
    ctx.fillStyle = '#52575e';
    ctx.fillRect(0, 0, 16, 16);

    for (const [sx, sy, sw, sh] of stones) {
        const shade = 112 + (rng() - 0.5) * 28;
        for (let y = sy; y < sy + sh && y < 16; y++) {
            for (let x = sx; x < sx + sw && x < 16; x++) {
                const border = x === sx || y === sy || x === sx + sw - 1 || y === sy + sh - 1;
                const hi = x === sx + 1 || y === sy + 1;
                let v = shade + (rng() - 0.5) * 18;
                if (border) v -= 34;
                else if (hi) v += 16;
                ctx.fillStyle = rgbStr(v, v + 1, v + 4);
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 2.2),
    };
}

// -------------------- 5. SAN DA MIN + VIEN (GALLERY FLOOR) 32x32 --------------------
export function createGalleryFloorTextures(repeatX = 12, repeatY = 11) {
    const { canvas, ctx } = makePixelCanvas(32);
    const rng = createRng(505);

    for (let ty = 0; ty < 2; ty++) {
        for (let tx = 0; tx < 2; tx++) {
            const isLight = (tx + ty) % 2 === 0;
            const base = isLight ? [208, 194, 166] : [184, 167, 138];
            const ox = tx * 16;
            const oy = ty * 16;

            for (let y = 0; y < 16; y++) {
                for (let x = 0; x < 16; x++) {
                    const edge = x === 0 || y === 0;
                    const innerHi = x === 1 || y === 1;
                    const innerLo = x === 15 || y === 15;
                    let d = (rng() - 0.5) * 14;
                    if (edge) d -= 28;
                    else if (innerHi) d += 12;
                    else if (innerLo) d -= 12;
                    ctx.fillStyle = rgbStr(base[0] + d, base[1] + d, base[2] + d * 0.9);
                    ctx.fillRect(ox + x, oy + y, 1, 1);
                }
            }
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 1.5),
    };
}

// -------------------- 6. CO MINECRAFT (GRASS TOP & SIDE) 16x16 --------------------
export function createGrassTopTextures(repeatX = 36, repeatY = 36) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(606);

    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const n = (rng() - 0.5) * 28;
            const tuft = rng() > 0.84 ? 14 : rng() < 0.14 ? -16 : 0;
            ctx.fillStyle = rgbStr(102 + n * 0.7 + tuft, 166 + n + tuft, 68 + n * 0.6);
            ctx.fillRect(x, y, 1, 1);
        }
    }

    return {
        map: toNearestTexture(canvas, { repeatX, repeatY, isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, repeatX, repeatY, 1.4),
    };
}

export function createGrassSideTexture() {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(607);
    const overhang = [3, 4, 3, 5, 4, 3, 4, 6, 4, 3, 5, 4, 3, 4, 5, 3];

    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const n = (rng() - 0.5) * 22;
            if (y < overhang[x]) {
                ctx.fillStyle = rgbStr(100 + n * 0.7, 162 + n, 66 + n * 0.6);
            } else {
                const pebble = rng() > 0.9 ? 20 : 0;
                ctx.fillStyle = rgbStr(134 + n + pebble, 96 + n * 0.8 + pebble, 67 + n * 0.7 + pebble);
            }
            ctx.fillRect(x, y, 1, 1);
        }
    }
    return toNearestTexture(canvas, { isColor: true });
}

// -------------------- 7. LA CAY SOI (OAK LEAVES) 16x16 --------------------
export function createOakLeavesTextures() {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(707);

    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const r = rng();
            if (r < 0.18) {
                ctx.fillStyle = rgbStr(42, 84, 32);
            } else if (r < 0.55) {
                ctx.fillStyle = rgbStr(66 + r * 18, 122 + r * 24, 46 + r * 14);
            } else {
                ctx.fillStyle = rgbStr(92 + r * 14, 152 + r * 20, 56 + r * 12);
            }
            ctx.fillRect(x, y, 1, 1);
        }
    }

    return {
        map: toNearestTexture(canvas, { isColor: true }),
        bumpMap: makeBumpFromColorCanvas(canvas, 1, 1, 1.7),
    };
}

// -------------------- 8. KE SACH MINECRAFT (BOOKSHELF) 16x16 --------------------
export function createBookshelfSideTexture() {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(808);

    // Khung go tren, giua, duoi
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const n = (rng() - 0.5) * 14;
            ctx.fillStyle = rgbStr(164 + n, 126 + n * 0.85, 76 + n * 0.65);
            ctx.fillRect(x, y, 1, 1);
        }
    }

    // 2 hang sach day mau sac
    const bookColors = ['#b83b3b', '#3876b8', '#469652', '#c99b36', '#7e4ea8', '#a66037'];
    const drawShelf = (yStart) => {
        ctx.fillStyle = '#24180e';
        ctx.fillRect(1, yStart, 14, 5);
        let bx = 1;
        while (bx < 15) {
            const bw = rng() > 0.55 ? 2 : 1;
            const col = bookColors[Math.floor(rng() * bookColors.length)];
            const hOff = rng() > 0.65 ? 1 : 0;
            ctx.fillStyle = col;
            ctx.fillRect(bx, yStart + hOff, Math.min(bw, 15 - bx), 5 - hOff);
            ctx.fillStyle = 'rgba(255,245,210,0.5)';
            ctx.fillRect(bx, yStart + hOff + 1, Math.min(bw, 15 - bx), 1);
            bx += bw;
        }
    };
    drawShelf(2);
    drawShelf(9);

    return toNearestTexture(canvas, { isColor: true });
}

// -------------------- 8B. BAN CHE TAO (CRAFTING TABLE) 16x16 --------------------
export function createCraftingTableTextures() {
    // Mat tren: luoi 3x3
    const { canvas: topC, ctx: topCtx } = makePixelCanvas(16);
    const rng1 = createRng(820);
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const border = x === 0 || x === 15 || y === 0 || y === 15;
            const gridLine = (x === 5 || x === 10 || y === 5 || y === 10) && x > 1 && x < 14 && y > 1 && y < 14;
            const n = (rng1() - 0.5) * 14;
            if (border) {
                topCtx.fillStyle = rgbStr(110 + n, 76 + n * 0.8, 42 + n * 0.6);
            } else if (gridLine) {
                topCtx.fillStyle = rgbStr(68 + n * 0.5, 44 + n * 0.5, 24 + n * 0.5);
            } else {
                topCtx.fillStyle = rgbStr(178 + n, 134 + n * 0.85, 82 + n * 0.65);
            }
            topCtx.fillRect(x, y, 1, 1);
        }
    }

    // Mat ben: go soi + dung cu búa / cưa pixel
    const { canvas: sideC, ctx: sideCtx } = makePixelCanvas(16);
    const rng2 = createRng(821);
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const topBand = y < 3;
            const pillar = x < 2 || x > 13;
            const n = (rng2() - 0.5) * 14;
            if (topBand) {
                sideCtx.fillStyle = rgbStr(120 + n, 82 + n * 0.8, 45 + n * 0.6);
            } else if (pillar) {
                sideCtx.fillStyle = rgbStr(136 + n, 98 + n * 0.8, 56 + n * 0.6);
            } else {
                sideCtx.fillStyle = rgbStr(166 + n, 126 + n * 0.85, 78 + n * 0.65);
            }
            sideCtx.fillRect(x, y, 1, 1);
        }
    }
    sideCtx.fillStyle = '#3b2c20';
    sideCtx.fillRect(4, 4, 2, 9);
    sideCtx.fillRect(10, 5, 2, 8);
    sideCtx.fillStyle = '#b4bcc7';
    sideCtx.fillRect(3, 5, 4, 3);
    sideCtx.fillRect(9, 4, 4, 2);
    sideCtx.fillRect(10, 6, 3, 2);

    return {
        top: toNearestTexture(topC, { isColor: true }),
        side: toNearestTexture(sideC, { isColor: true }),
    };
}

// -------------------- 8C. RUONG GO MINECRAFT (CHEST) 16x16 --------------------
export function createChestTextures() {
    const makeFace = (hasLock, seed) => {
        const { canvas, ctx } = makePixelCanvas(16);
        const rng = createRng(seed);
        for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
                const edge = x === 0 || x === 15 || y === 0 || y === 15;
                const seam = y === 5;
                const n = (rng() - 0.5) * 14;
                if (edge || seam) {
                    ctx.fillStyle = rgbStr(72 + n * 0.5, 46 + n * 0.5, 22 + n * 0.5);
                } else {
                    ctx.fillStyle = rgbStr(168 + n, 118 + n * 0.8, 56 + n * 0.6);
                }
                ctx.fillRect(x, y, 1, 1);
            }
        }
        if (hasLock) {
            ctx.fillStyle = '#24201c';
            ctx.fillRect(6, 4, 4, 5);
            ctx.fillStyle = '#dfe5ed';
            ctx.fillRect(7, 5, 2, 3);
            ctx.fillStyle = '#8b939e';
            ctx.fillRect(7, 7, 2, 1);
        }
        return toNearestTexture(canvas, { isColor: true });
    };
    return {
        front: makeFace(true, 831),
        side: makeFace(false, 832),
    };
}

// -------------------- 8D. THUNG GO (BARREL) & KHOI LEN (WOOL) 16x16 --------------------
export function createBarrelTextures() {
    const { canvas: sideC, ctx: sideCtx } = makePixelCanvas(16);
    const rng = createRng(841);
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const band = y === 3 || y === 4 || y === 11 || y === 12;
            const stave = x % 4 === 0;
            const n = (rng() - 0.5) * 14;
            if (band) {
                sideCtx.fillStyle = rgbStr(72 + n * 0.6, 76 + n * 0.6, 82 + n * 0.6);
            } else {
                const dark = stave ? -24 : 0;
                sideCtx.fillStyle = rgbStr(142 + n + dark, 102 + n * 0.8 + dark, 64 + n * 0.6 + dark);
            }
            sideCtx.fillRect(x, y, 1, 1);
        }
    }
    const { canvas: topC, ctx: topCtx } = makePixelCanvas(16);
    const rng2 = createRng(842);
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const rim = x === 0 || x === 15 || y === 0 || y === 15;
            const ring = x === 1 || x === 14 || y === 1 || y === 14;
            const n = (rng2() - 0.5) * 14;
            if (rim) topCtx.fillStyle = rgbStr(72, 76, 82);
            else if (ring) topCtx.fillStyle = rgbStr(96 + n, 68 + n * 0.8, 42 + n * 0.6);
            else topCtx.fillStyle = rgbStr(136 + n, 98 + n * 0.8, 60 + n * 0.6);
            topCtx.fillRect(x, y, 1, 1);
        }
    }
    topCtx.fillStyle = '#3b2919';
    topCtx.fillRect(6, 6, 4, 4);
    return {
        top: toNearestTexture(topC, { isColor: true }),
        side: toNearestTexture(sideC, { isColor: true }),
    };
}

export function createWoolTexture(hexColor, seed = 850) {
    const { canvas, ctx } = makePixelCanvas(16);
    const rng = createRng(seed);
    const c = new THREE.Color(hexColor);
    const br = Math.round(c.r * 255);
    const bg = Math.round(c.g * 255);
    const bb = Math.round(c.b * 255);
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const weave = ((x + y) % 2 === 0 ? 8 : -8) + (rng() - 0.5) * 20;
            ctx.fillStyle = rgbStr(br + weave, bg + weave, bb + weave);
            ctx.fillRect(x, y, 1, 1);
        }
    }
    return toNearestTexture(canvas, { isColor: true });
}

// -------------------- 9. DEN LONG MINECRAFT (LANTERN) --------------------
export function createLanternTexture() {
    const { canvas, ctx } = makePixelCanvas(16);
    // Vien sat den
    ctx.fillStyle = '#2d333d';
    ctx.fillRect(0, 0, 16, 16);
    // Kinh vang ruc
    ctx.fillStyle = '#ffbf47';
    ctx.fillRect(3, 3, 10, 10);
    ctx.fillStyle = '#fff0a6';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, 7, 2, 2);
    // Song sat ngang doc
    ctx.fillStyle = '#3b4250';
    ctx.fillRect(0, 0, 16, 2);
    ctx.fillRect(0, 14, 16, 2);
    ctx.fillRect(0, 0, 2, 16);
    ctx.fillRect(14, 0, 2, 16);
    return toNearestTexture(canvas, { isColor: true });
}

// -------------------- 10. HOTBAR 16x16 PIXEL ART ICONS (DATA URL) --------------------
const iconCache = new Map();

export function getHotbarIconDataUrl(slot, paintEntry = null) {
    const cacheKey = `${slot.kind}:${paintEntry ? paintEntry.hex : slot.hex || ''}`;
    if (iconCache.has(cacheKey)) return iconCache.get(cacheKey);

    const { canvas, ctx } = makePixelCanvas(16);

    if (slot.kind === 'PAINT' && paintEntry) {
        if (paintEntry.isEraser) {
            // Xo son trang / bot bien tay
            ctx.fillStyle = '#4a5568';
            ctx.fillRect(5, 2, 6, 1);
            ctx.fillRect(4, 3, 1, 2);
            ctx.fillRect(11, 3, 1, 2);
            // Than xo kim loai
            ctx.fillStyle = '#8b99ad';
            ctx.fillRect(3, 5, 10, 9);
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(4, 6, 8, 7);
            // Son trang tran mieng xo
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(3, 5, 10, 3);
            ctx.fillRect(5, 8, 2, 3);
            ctx.fillRect(9, 8, 2, 2);
            // Vien den pixel
            ctx.fillStyle = '#1e2430';
            ctx.fillRect(3, 14, 10, 1);
            ctx.fillRect(2, 5, 1, 9);
            ctx.fillRect(13, 5, 1, 9);
        } else {
            // Xo son mau kieu Minecraft Bucket
            const [r, g, b] = hexToRgb(paintEntry.hex);
            const dark = rgbStr(r * 0.65, g * 0.65, b * 0.65);
            const light = rgbStr(r + 45, g + 45, b + 45);
            // Quai xo
            ctx.fillStyle = '#5b667a';
            ctx.fillRect(5, 2, 6, 1);
            ctx.fillRect(4, 3, 1, 2);
            ctx.fillRect(11, 3, 1, 2);
            // Than xo sat
            ctx.fillStyle = '#252b36';
            ctx.fillRect(2, 5, 12, 10);
            ctx.fillStyle = '#9aa6ba';
            ctx.fillRect(3, 6, 10, 8);
            ctx.fillStyle = '#cfd8e6';
            ctx.fillRect(4, 6, 3, 8);
            // Son mau ben tren + giot chay xuong
            ctx.fillStyle = paintEntry.hex;
            ctx.fillRect(3, 5, 10, 3);
            ctx.fillRect(5, 8, 2, 4);
            ctx.fillRect(9, 8, 2, 2);
            ctx.fillStyle = light;
            ctx.fillRect(4, 5, 4, 1);
            ctx.fillStyle = dark;
            ctx.fillRect(3, 7, 10, 1);
            ctx.fillRect(5, 11, 2, 1);
        }
    } else if (slot.kind === 'PEN') {
        // But long / But ve bien Bresenham (Quill & Ink)
        // Ngoi sat + muc xanh dam
        ctx.fillStyle = '#142346';
        ctx.fillRect(2, 12, 3, 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(3, 11, 2, 2);
        // Than but go + long vu trang/cam
        ctx.fillStyle = '#8b5a2b';
        for (let i = 0; i < 7; i++) {
            ctx.fillRect(4 + i, 10 - i, 2, 2);
        }
        ctx.fillStyle = '#ff9c42';
        ctx.fillRect(8, 3, 5, 4);
        ctx.fillRect(10, 2, 4, 3);
        ctx.fillStyle = '#fff5db';
        ctx.fillRect(9, 4, 3, 2);
        ctx.fillRect(11, 2, 2, 2);
    } else if (slot.kind === 'LEVEL_BOOK' || slot.kind === 'GUIDE_BOOK') {
        // Quyen sach kieu Minecraft Book (bia mau + gay + giay trang + khoa vang)
        const isLevel = slot.kind === 'LEVEL_BOOK';
        const cover = isLevel ? '#2e6ec4' : '#a83832';
        const coverDark = isLevel ? '#1b4480' : '#6e1f1c';
        const coverHi = isLevel ? '#5c9cf0' : '#d66058';
        const gold = '#facc4b';

        // Vien den
        ctx.fillStyle = '#1d1610';
        ctx.fillRect(3, 1, 10, 14);
        // Bia chinh
        ctx.fillStyle = cover;
        ctx.fillRect(4, 2, 8, 11);
        // Gay sach
        ctx.fillStyle = coverDark;
        ctx.fillRect(4, 2, 2, 12);
        // Highlight bia
        ctx.fillStyle = coverHi;
        ctx.fillRect(6, 2, 6, 1);
        // Ruot giay o mep phai va duoi
        ctx.fillStyle = '#f2e6c9';
        ctx.fillRect(5, 13, 7, 1);
        ctx.fillStyle = '#d6c49e';
        ctx.fillRect(12, 3, 1, 10);
        // Bieu tuong vang tren bia
        ctx.fillStyle = gold;
        if (isLevel) {
            // La ban / ban do hinh thoi tren bia sach Man Choi
            ctx.fillRect(8, 5, 2, 4);
            ctx.fillRect(7, 6, 4, 2);
            ctx.fillStyle = '#fff5cc';
            ctx.fillRect(8, 6, 1, 1);
        } else {
            // Dau ? / ky hieu So Tay + dai danh dau trang
            ctx.fillRect(7, 5, 3, 1);
            ctx.fillRect(9, 6, 1, 1);
            ctx.fillRect(8, 7, 1, 1);
            ctx.fillRect(8, 9, 1, 1);
            ctx.fillStyle = '#ff6b6b';
            ctx.fillRect(9, 13, 2, 2);
        }
    }

    const url = canvas.toDataURL();
    iconCache.set(cacheKey, url);
    return url;
}
