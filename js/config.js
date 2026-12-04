// ============================================================================
// CONFIG.JS - Cau hinh chung cho game PaintCraft 3D (Minecraft Voxel Style)
// Hotbar 9 o chuan Minecraft:
//   1-5: 5 mau son | 6: Son Trang (Tay) | 7: But Bresenham | 8: Sach Man Choi | 9: So Tay
// ============================================================================

export const CELL_BG = 0;       // Nen trang chua to (cung la ma mau cua Son Trang)
export const CELL_BOUNDARY = 1; // Duong bien (BOUNDARY_COLOR) - chan son loang

export const GRID_CONFIG = {
    width: 160,
    height: 120,
    bgColor: '#ffffff',
    bgRgb: [255, 255, 255],
    boundaryColor: '#142346',       // RGB(20, 35, 70) giong bai3_to_mau_bien.cpp
    boundaryRgb: [20, 35, 70],
    frontierRgb: [255, 232, 74],    // Mau sang noi bat mat song frontier BFS/DFS/De quy
};

// 5 mau son tu bai3_to_mau_bien.cpp + Mau thu 6: Son Trang (tay rieng 1 vung)
export const PAINT_PALETTE = [
    { id: 2,       key: '1', name: 'Đỏ',         hex: '#eb5757', rgb: [235,  87,  87], isEraser: false },
    { id: 3,       key: '2', name: 'Xanh lá',    hex: '#4cc373', rgb: [ 76, 195, 115], isEraser: false },
    { id: 4,       key: '3', name: 'Xanh dương', hex: '#4ba3f5', rgb: [ 75, 163, 245], isEraser: false },
    { id: 5,       key: '4', name: 'Vàng',       hex: '#facc4b', rgb: [250, 204,  75], isEraser: false },
    { id: 6,       key: '5', name: 'Tím',        hex: '#b076f0', rgb: [176, 118, 240], isEraser: false },
    { id: CELL_BG, key: '6', name: 'Trắng',      hex: '#f4f7fc', rgb: [255, 255, 255], isEraser: true  },
];

// Hotbar 9 o chuan Minecraft
export const HOTBAR_SLOTS = [
    { index: 0, key: '1', kind: 'PAINT',      paintIndex: 0 },
    { index: 1, key: '2', kind: 'PAINT',      paintIndex: 1 },
    { index: 2, key: '3', kind: 'PAINT',      paintIndex: 2 },
    { index: 3, key: '4', kind: 'PAINT',      paintIndex: 3 },
    { index: 4, key: '5', kind: 'PAINT',      paintIndex: 4 },
    { index: 5, key: '6', kind: 'PAINT',      paintIndex: 5 },
    { index: 6, key: '7', kind: 'PEN',        hex: '#ff9638' },
    { index: 7, key: '8', kind: 'LEVEL_BOOK', hex: '#3b82d6', accentHex: '#facc4b' },
    { index: 8, key: '9', kind: 'GUIDE_BOOK', hex: '#9e3b33', accentHex: '#f2d06b' },
];

export const CELL_RGB_LUT = (() => {
    const lut = new Array(7);
    lut[CELL_BG] = GRID_CONFIG.bgRgb;
    lut[CELL_BOUNDARY] = GRID_CONFIG.boundaryRgb;
    for (const p of PAINT_PALETTE) {
        lut[p.id] = p.rgb;
    }
    return lut;
})();

export const FILL_MODES = {
    QUEUE: {
        id: 'QUEUE',
        key: 'Q',
        label: 'Queue (BFS)',
        shortLabel: 'BFS',
        desc: 'Loang đều theo từng lớp sóng (FIFO)',
    },
    STACK: {
        id: 'STACK',
        key: 'E',
        label: 'Stack (DFS)',
        shortLabel: 'DFS',
        desc: 'Loang sâu theo từng nhánh (LIFO)',
    },
    RECURSIVE: {
        id: 'RECURSIVE',
        key: 'R',
        label: 'Đệ quy (Recursive)',
        shortLabel: 'REC',
        desc: 'Gọi đệ quy 4 hướng trực tiếp trên Call Stack',
    },
};

export const FILL_SPEEDS = [
    { id: 'SLOW',   label: 'Rất chậm (Quan sát)', pixelsPerFrame: 16  },
    { id: 'MEDIUM', label: 'Vừa',                 pixelsPerFrame: 65  },
    { id: 'FAST',   label: 'Nhanh',               pixelsPerFrame: 260 },
];

// Ban kinh nam cham hut nhe vao cac dinh A/B trong Sandbox (pixel tren luoi 160x120)
export const SANDBOX_SNAP_RADIUS = 5;

export const WORLD_CONFIG = {
    halfWidth: 11.2,
    minZ: -8.0,
    maxZ: 10.5,
    wallZ: -9.5,
    highscoreFrame: {
        x: -7.9,
        y: 3.35,
        z: -9.15,
        width: 3.5,
        height: 2.7,
    },
    mainFrame: {
        x: -1.3,
        y: 3.35,
        z: -9.15,
        width: 6.4,
        height: 4.8,
    },
    refFrame: {
        x: 5.5,
        y: 3.35,
        z: -9.15,
        width: 3.6,
        height: 2.7,
    },
};

export const PLAYER_CONFIG = {
    spawnX: -0.6,
    spawnY: 0,
    spawnZ: 4.8,
    walkSpeed: 6.2,
    aimWalkSpeed: 3.2,
    jumpVelocity: 7.4,
    gravity: 20.0,
    eyeHeight: 1.62,
    radius: 0.45,
};

export const CAMERA_CONFIG = {
    mouseSensitivity: 0.0022,
    aimSensitivityScale: 0.55,
    minPitch: -1.15,
    maxPitch: 1.15,
    tpsDistance: 4.5,
    tpsShoulderX: 0.65,
    tpsHeightOffset: 0.55,
    tpsFov: 68,
    fpsFov: 52,
    blendSpeed: 10.0,
};
