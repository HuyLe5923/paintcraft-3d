// ============================================================================
// I18N.JS - He thong da ngon ngu Tieng Viet (vi) <-> Tieng Anh (en)
// Dong bo toan bo: Menu, HUD, Hotbar, Toast, 3 bang go 3D, Bang Highscore & Sandbox
// ============================================================================

const LANG_STORAGE_KEY = 'paintcraft3d_lang_v1';

export const TRANSLATIONS = {
    vi: {
        langLabel: 'Tiếng Việt',
        langToggleBtn: '🌐 VI / EN',
        courseBadge: 'ĐỒ HỌA MÁY TÍNH',
        hudBadge: '3D',
        overlayDesc:
            'Chọn màn chơi bên dưới rồi bấm <strong>BẮT ĐẦU</strong>. Bắn súng sơn vào <strong>Khung Tranh Chính</strong> để kích hoạt <strong>Boundary Fill</strong> khớp 100% ảnh mẫu — lỡ tô lệch bấm <kbd>6</kbd> lấy <strong>Sơn Trắng</strong> tẩy riêng vùng đó!',
        levelSelectorTitle: 'CHỌN MÀN CHƠI',
        playButton: 'BẮT ĐẦU / TIẾP TỤC',
        overlayHint:
            'Phím nhanh: <kbd>N</kbd> đổi màn • <kbd>B</kbd> bút vẽ biên Bresenham (Sandbox) • <kbd>M</kbd> âm thanh • <kbd>L</kbd> đổi ngôn ngữ.',

        // 3 bang ten go 3D (ngan gon, 1 ngon ngu duy nhat, khong cat chu)
        signHighscore: 'BẢNG KỶ LỤC',
        signMainCanvas: 'KHUNG TRANH CHÍNH',
        signReference: 'ẢNH MẪU',

        // Bang Highscore 3D
        hsTitle: '🏆 BẢNG KỶ LỤC',
        hsTopPrefix: 'Top 3 —',
        hsSummaryHeader: 'Tổng hợp kỷ lục 4 màn',
        hsNoRecord: '(Chưa có kỷ lục)',
        hsShotsUnit: 'phát',
        hsSandboxNote1: 'Chế độ Sandbox không tính giờ.',
        hsSandboxNote2: 'Hoàn thành Màn 1–4 để ghi danh bên dưới!',
        hsBestAllTitle: 'KỶ LỤC NHANH NHẤT CÁC MÀN',

        // Poster Sandbox 3D
        sbTitle: 'CHẾ ĐỘ SANDBOX',
        sbSubtitle: 'Có vòng NAM CHÂM hút nhẹ vào đỉnh A, B!',
        sbLines: [
            '• Bấm [B]: Bật Bút vẽ biên Bresenham',
            '• Click A → B để vẽ vách biên kín',
            '• Đưa tâm vào vòng xanh để hút khớp đỉnh cũ',
            '• Lướt chuột ra ngoài vòng để thoát dễ dàng',
            '• Bấm [B] lại → Cầm súng sơn bắn loang!',
            '• Bấm [6] Sơn Trắng tẩy | [C] Xóa làm lại',
        ],

        // Progress & Timer
        timerLabel: '⏱ Thời gian:',
        bestLabel: '🏆 Kỷ lục:',
        sandboxBarHtml:
            '🎨 Chế độ Tự Do — Bấm <kbd>B</kbd> bật <strong>Bút Bresenham</strong> (có nam châm hút nhẹ đỉnh A, B)',
        sandboxEdgesCount: (n) => `Biên: ${n}`,
        winNewRecordTag: '🏆 KỶ LỤC MỚI — ',
        winNormalTag: '🎉 HOÀN THÀNH — ',
        winBannerSuffix: '! Bấm <kbd>N</kbd> sang màn kế tiếp hoặc <kbd>C</kbd> tô lại',
        levelDoneBadge: '✅ XONG',

        // HUD Left
        pillRecursive: 'Đệ quy',
        lblTool: 'Công cụ:',
        lblCamera: 'Góc nhìn:',
        lblFillSpeed: 'Tốc độ loang (<kbd>F</kbd>):',
        lblSound: 'Âm thanh (<kbd>M</kbd>):',
        lblAim: 'Tia ngắm:',
        lblLastSeed: 'Seed vừa bắn:',
        lblFilled: 'Đã tô (lần gần nhất):',
        lblMaxQueue: 'Max Queue (BFS):',
        lblMaxStack: 'Max Stack (DFS):',
        lblMaxDepth: 'Max Call Depth:',
        overflowTag: '(TRÀN!)',

        // HUD Values
        toolGun: (colorName) => `Súng Sơn (${colorName})`,
        toolEraser: 'Súng Sơn (Tẩy Trắng)',
        toolPen: 'Bút vẽ biên Bresenham',
        toolPenWithA: (x, y) => `Bút Bresenham (A=${x},${y})`,
        camFps: 'Thứ 1 — Nhắm (FPS)',
        camTps: 'Thứ 3 (TPS)',
        soundOn: 'Đang bật',
        soundOff: 'Đang tắt',
        aimNone: 'Chưa ngắm vào tranh',
        aimSnap: (x, y) => `🧲 Hút đỉnh (${x}, ${y})`,
        aimPlace: (x, y) => `Đặt đỉnh (${x}, ${y})`,
        aimSeed: (x, y) => `Seed(${x}, ${y})`,

        // Controls Right Panel
        controlsTitle: 'ĐIỀU KHIỂN',
        controlsItems: [
            '<kbd>W A S D</kbd> + <kbd>Space</kbd> Di chuyển / Nhảy',
            '<kbd>Chuột Phải</kbd> / <kbd>V</kbd> Nhắm góc nhìn 1st',
            '<kbd>Chuột Trái</kbd> Bắn sơn (hoặc kẻ biên <kbd>B</kbd>)',
            '<kbd>1</kbd>–<kbd>5</kbd> Màu sơn | <kbd>6</kbd> Sơn Trắng (Tẩy)',
            '<kbd>Q</kbd> / <kbd>E</kbd> / <kbd>R</kbd> Queue / Stack / Đệ quy',
            '<kbd>F</kbd> Tốc độ loang | <kbd>O</kbd> Ẩn/hiện Seed',
            '<kbd>[</kbd> / <kbd>]</kbd> / <kbd>N</kbd> Đổi màn | <kbd>M</kbd> Âm thanh',
            '<kbd>C</kbd> Xóa tranh | <kbd>L</kbd> VI/EN | <kbd>ESC</kbd> Menu',
        ],

        // Palette & Speeds & Algo
        colors: {
            2: 'Đỏ',
            3: 'Xanh lá',
            4: 'Xanh dương',
            5: 'Vàng',
            6: 'Tím',
            0: 'Trắng',
        },
        eraserShort: 'Trắng/Tẩy',
        speeds: {
            SLOW: 'Rất chậm (Quan sát)',
            MEDIUM: 'Vừa',
            FAST: 'Nhanh',
        },
        algos: {
            QUEUE: { label: 'Queue (BFS)', desc: 'Loang đều theo từng lớp sóng (FIFO)' },
            STACK: { label: 'Stack (DFS)', desc: 'Loang sâu theo từng nhánh (LIFO)' },
            RECURSIVE: { label: 'Đệ quy (Recursive)', desc: 'Gọi đệ quy 4 hướng trực tiếp trên Call Stack' },
        },

        // Levels
        levels: {
            1: { shortName: 'Màn 1', name: 'Màn 1: Giao Hình Học (Bài 3)', subtitle: 'Bresenham + Midpoint Circle (7 vùng lớn rõ nét)' },
            2: { shortName: 'Màn 2', name: 'Màn 2: Ngôi Nhà & Mặt Trời', subtitle: 'Bresenham + Midpoint Circle & Ellipse (8 vùng)' },
            3: { shortName: 'Màn 3', name: 'Màn 3: Khuôn Mặt Creeper', subtitle: 'Minecraft Voxel Art bằng Bresenham (6 vùng)' },
            4: { shortName: 'Màn 4', name: 'Màn 4: Tranh Kính Màu', subtitle: 'Thử thách đa vùng: Ellipse + Circle + Hình thoi (12 vùng)' },
            5: { shortName: 'Sandbox', name: 'Chế Độ Sandbox: Tự Vẽ Biên', subtitle: 'Bấm [B] kẻ đường biên Bresenham rồi bắn sơn tự do!' },
        },

        // Toasts
        toastSwitchedLevel: (name) => `Đã chuyển sang: ${name}`,
        toastAlgo: (label, desc) => `Thuật toán: ${label} — ${desc}`,
        toastSpeed: (label, px) => `Tốc độ loang sơn: ${label} (${px} px/frame)`,
        toastNewRecord: (time, shots) => `🏆 KỶ LỤC MỚI: ${time} (${shots} phát)! Xem Bảng Kỷ Lục bên trái nhé!`,
        toastWin: (time, shots) => `🎉 Hoàn thành trong ${time} (${shots} phát)! Bấm [N] sang màn tiếp theo.`,
        toastAimForPen: 'Hãy ngắm vào Khung Tranh Chính để chấm điểm vẽ biên Bresenham!',
        toastSnapNote: ' (🧲 Đã hút khớp đỉnh!)',
        toastFirstPoint: (x, y, snap) => `Điểm đầu A(${x}, ${y})${snap} — Click điểm B để nối đường biên!`,
        toastLineDrawn: (ax, ay, bx, by, snap) => `Đã kẻ biên Bresenham A(${ax},${ay}) → B(${bx},${by})${snap}`,
        toastHitBoundary: 'Đạn trúng đường biên (BOUNDARY) — sơn bị chặn lại!',
        toastAlreadyWhite: 'Vùng này đã là nền trắng sẵn rồi!',
        toastAlreadyColor: (name) => `Vùng này đã có màu ${name} rồi!`,
        toastStackOverflow: (depth) =>
            `⚠️ Đệ quy chạm giới hạn Call Stack trình duyệt (depth=${depth})! Đổi sang Q (BFS) hoặc E (DFS) cho vùng quá lớn.`,
        toastPenOnlySandbox: 'Bấm [N] hoặc [ESC] chọn chế độ Sandbox (Màn 5) để tự vẽ biên Bresenham!',
        toastPenOn: 'Đã BẬT Bút Bresenham — Đưa tâm vào vòng xanh để hút nhẹ khớp đỉnh A/B!',
        toastPenOff: 'Đã quay lại Súng Sơn — Bắn vào các vùng vừa chia!',
        toastMuted: '🔇 Đã tắt âm thanh',
        toastUnmuted: '🔊 Đã bật âm thanh',
        toastResetSandbox: 'Đã xóa sạch tranh Sandbox về khung trống!',
        toastResetLevel: 'Đã xóa sạch màu & đặt lại đồng hồ!',
        toastSeedOn: 'Đã BẬT dấu chấm Seed(x, y)',
        toastSeedOff: 'Đã TẮT dấu chấm Seed(x, y)',
        toastLangChanged: '🌐 Đã chuyển sang Tiếng Việt',
    },

    en: {
        langLabel: 'English',
        langToggleBtn: '🌐 EN / VI',
        courseBadge: 'COMPUTER GRAPHICS',
        hudBadge: '3D',
        overlayDesc:
            'Pick a level below and press <strong>START</strong>. Shoot paint onto the <strong>Main Canvas</strong> to trigger <strong>Boundary Fill</strong> and match the reference image — press <kbd>6</kbd> for <strong>White Paint</strong> to erase a mistaken region!',
        levelSelectorTitle: 'SELECT LEVEL',
        playButton: 'START / RESUME',
        overlayHint:
            'Shortcuts: <kbd>N</kbd> next level • <kbd>B</kbd> Bresenham boundary pen (Sandbox) • <kbd>M</kbd> sound • <kbd>L</kbd> language.',

        // 3D wooden plaques (single language, crisp fit)
        signHighscore: 'HIGHSCORE BOARD',
        signMainCanvas: 'MAIN CANVAS',
        signReference: 'REFERENCE',

        // 3D Highscore Board
        hsTitle: '🏆 HIGHSCORE BOARD',
        hsTopPrefix: 'Top 3 —',
        hsSummaryHeader: 'Best Times Across 4 Levels',
        hsNoRecord: '(No record yet)',
        hsShotsUnit: 'shots',
        hsSandboxNote1: 'Sandbox mode is untimed.',
        hsSandboxNote2: 'Complete Levels 1–4 to set records below!',
        hsBestAllTitle: 'FASTEST TIMES PER LEVEL',

        // 3D Sandbox Poster
        sbTitle: 'SANDBOX MODE',
        sbSubtitle: 'Magnetic rings snap gently to A, B vertices!',
        sbLines: [
            '• Press [B]: Toggle Bresenham Boundary Pen',
            '• Click A → B to draw closed boundary walls',
            '• Aim inside a blue ring to snap cleanly',
            '• Move outside the ring to break free easily',
            '• Press [B] again → Shoot paint to fill!',
            '• Press [6] White Eraser | [C] Clear board',
        ],

        // Progress & Timer
        timerLabel: '⏱ Time:',
        bestLabel: '🏆 Best:',
        sandboxBarHtml:
            '🎨 Free Draw — Press <kbd>B</kbd> to toggle <strong>Bresenham Pen</strong> (magnetic vertex snap)',
        sandboxEdgesCount: (n) => `Lines: ${n}`,
        winNewRecordTag: '🏆 NEW RECORD — ',
        winNormalTag: '🎉 COMPLETED — ',
        winBannerSuffix: '! Press <kbd>N</kbd> for next level or <kbd>C</kbd> to retry',
        levelDoneBadge: '✅ DONE',

        // HUD Left
        pillRecursive: 'Recursive',
        lblTool: 'Tool:',
        lblCamera: 'Camera:',
        lblFillSpeed: 'Fill Speed (<kbd>F</kbd>):',
        lblSound: 'Sound (<kbd>M</kbd>):',
        lblAim: 'Aim Target:',
        lblLastSeed: 'Last Seed:',
        lblFilled: 'Filled (last shot):',
        lblMaxQueue: 'Max Queue (BFS):',
        lblMaxStack: 'Max Stack (DFS):',
        lblMaxDepth: 'Max Call Depth:',
        overflowTag: '(OVERFLOW!)',

        // HUD Values
        toolGun: (colorName) => `Paint Gun (${colorName})`,
        toolEraser: 'Paint Gun (White Eraser)',
        toolPen: 'Bresenham Boundary Pen',
        toolPenWithA: (x, y) => `Bresenham Pen (A=${x},${y})`,
        camFps: '1st Person — Aim (FPS)',
        camTps: '3rd Person (TPS)',
        soundOn: 'On',
        soundOff: 'Muted',
        aimNone: 'Not aiming at canvas',
        aimSnap: (x, y) => `🧲 Snap (${x}, ${y})`,
        aimPlace: (x, y) => `Point (${x}, ${y})`,
        aimSeed: (x, y) => `Seed(${x}, ${y})`,

        // Controls Right Panel
        controlsTitle: 'CONTROLS',
        controlsItems: [
            '<kbd>W A S D</kbd> + <kbd>Space</kbd> Move / Jump',
            '<kbd>Right Click</kbd> / <kbd>V</kbd> 1st-Person Aim',
            '<kbd>Left Click</kbd> Shoot paint (or draw <kbd>B</kbd>)',
            '<kbd>1</kbd>–<kbd>5</kbd> Colors | <kbd>6</kbd> White Eraser',
            '<kbd>Q</kbd> / <kbd>E</kbd> / <kbd>R</kbd> Queue / Stack / Recursive',
            '<kbd>F</kbd> Fill Speed | <kbd>O</kbd> Toggle Seed',
            '<kbd>[</kbd> / <kbd>]</kbd> / <kbd>N</kbd> Switch Level | <kbd>M</kbd> Sound',
            '<kbd>C</kbd> Reset | <kbd>L</kbd> EN/VI | <kbd>ESC</kbd> Menu',
        ],

        // Palette & Speeds & Algo
        colors: {
            2: 'Red',
            3: 'Green',
            4: 'Blue',
            5: 'Yellow',
            6: 'Purple',
            0: 'White',
        },
        eraserShort: 'White/Erase',
        speeds: {
            SLOW: 'Very Slow (Observe)',
            MEDIUM: 'Medium',
            FAST: 'Fast',
        },
        algos: {
            QUEUE: { label: 'Queue (BFS)', desc: 'Spreads evenly wave-by-wave (FIFO)' },
            STACK: { label: 'Stack (DFS)', desc: 'Spreads deeply branch-by-branch (LIFO)' },
            RECURSIVE: { label: 'Recursive', desc: '4-way recursion directly on Call Stack' },
        },

        // Levels
        levels: {
            1: { shortName: 'Level 1', name: 'Level 1: Geometric Overlap', subtitle: 'Bresenham + Midpoint Circle (7 clear regions)' },
            2: { shortName: 'Level 2', name: 'Level 2: House & Sun', subtitle: 'Bresenham + Midpoint Circle & Ellipse (8 regions)' },
            3: { shortName: 'Level 3', name: 'Level 3: Creeper Face', subtitle: 'Minecraft Voxel Art with Bresenham (6 regions)' },
            4: { shortName: 'Level 4', name: 'Level 4: Stained Glass', subtitle: 'Multi-region challenge: Ellipse + Circle + Diamond (12 regions)' },
            5: { shortName: 'Sandbox', name: 'Sandbox Mode: Free Draw', subtitle: 'Press [B] to draw Bresenham walls and paint freely!' },
        },

        // Toasts
        toastSwitchedLevel: (name) => `Switched to: ${name}`,
        toastAlgo: (label, desc) => `Algorithm: ${label} — ${desc}`,
        toastSpeed: (label, px) => `Fill speed: ${label} (${px} px/frame)`,
        toastNewRecord: (time, shots) => `🏆 NEW RECORD: ${time} (${shots} shots)! Check the Highscore Board on the left!`,
        toastWin: (time, shots) => `🎉 Completed in ${time} (${shots} shots)! Press [N] for the next level.`,
        toastAimForPen: 'Aim at the Main Canvas to place Bresenham boundary points!',
        toastSnapNote: ' (🧲 Snapped to vertex!)',
        toastFirstPoint: (x, y, snap) => `Start point A(${x}, ${y})${snap} — Click point B to draw line!`,
        toastLineDrawn: (ax, ay, bx, by, snap) => `Drew Bresenham edge A(${ax},${ay}) → B(${bx},${by})${snap}`,
        toastHitBoundary: 'Hit boundary wall — paint stopped at the edge!',
        toastAlreadyWhite: 'This region is already white!',
        toastAlreadyColor: (name) => `This region is already ${name}!`,
        toastStackOverflow: (depth) =>
            `⚠️ Recursion reached browser Call Stack limit (depth=${depth})! Switch to Q (BFS) or E (DFS) for huge regions.`,
        toastPenOnlySandbox: 'Press [N] or [ESC] to open Sandbox Mode (Level 5) for the Bresenham pen!',
        toastPenOn: 'Bresenham Pen ON — Aim near a blue ring to gently snap to vertices!',
        toastPenOff: 'Switched back to Paint Gun — Shoot inside your regions!',
        toastMuted: '🔇 Sound muted',
        toastUnmuted: '🔊 Sound unmuted',
        toastResetSandbox: 'Cleared Sandbox canvas back to blank!',
        toastResetLevel: 'Canvas cleared & timer reset!',
        toastSeedOn: 'Seed(x, y) marker ON',
        toastSeedOff: 'Seed(x, y) marker OFF',
        toastLangChanged: '🌐 Switched language to English',
    },
};

export class I18nManager {
    constructor() {
        this.lang = this._loadLang();
    }

    _loadLang() {
        try {
            const saved = window.localStorage?.getItem(LANG_STORAGE_KEY);
            return saved === 'en' ? 'en' : 'vi';
        } catch (_err) {
            return 'vi';
        }
    }

    get t() {
        return TRANSLATIONS[this.lang] || TRANSLATIONS.vi;
    }

    setLang(lang) {
        this.lang = lang === 'en' ? 'en' : 'vi';
        try {
            window.localStorage?.setItem(LANG_STORAGE_KEY, this.lang);
        } catch (_err) {
            // ignore
        }
        return this.t;
    }

    toggle() {
        return this.setLang(this.lang === 'vi' ? 'en' : 'vi');
    }

    getLevelText(levelId) {
        return this.t.levels[levelId] || this.t.levels[1];
    }

    getColorName(cellId) {
        return this.t.colors[cellId] || '';
    }

    getSpeedLabel(speedId) {
        return this.t.speeds[speedId] || '';
    }

    getAlgoInfo(modeId) {
        return this.t.algos[modeId] || this.t.algos.QUEUE;
    }
}
