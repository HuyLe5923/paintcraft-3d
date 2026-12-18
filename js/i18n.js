// ============================================================================
// I18N.JS - He thong da ngon ngu Tieng Viet (vi) <-> Tieng Anh (en)
// Dong bo toan bo: Title/Pause, HUD, 9-slot Hotbar, 2 Quyen Sach, 3 Bang 3D
// ============================================================================

const LANG_STORAGE_KEY = 'paintcraft3d_lang_v1';

const TRANSLATIONS = {
    vi: {
        langLabel: 'Tiếng Việt',
        langToggleBtn: 'VI / EN',
        courseBadge: 'ĐỒ HỌA MÁY TÍNH',
        titleSplash: 'Bresenham • Midpoint • Boundary Fill!',
        titleSub: 'Phòng Tranh Voxel 3D — Bắn sơn để trực quan hóa thuật toán tô màu đường biên.',
        titlePlayBtn: 'VÀO PHÒNG TRANH',
        titleGuideBtn: 'MỞ SỔ TAY',
        titleHint: 'Trong game: bấm phím [8] cầm Sách Màn Chơi hoặc [9] cầm Sổ Tay rồi Click để mở sách!',

        pauseTitle: 'TẠM DỪNG',
        pauseResumeBtn: 'TIẾP TỤC CHƠI',
        pauseLevelBookBtn: 'MỞ SÁCH MÀN CHƠI [8]',
        pauseGuideBookBtn: 'MỞ SỔ TAY HƯỚNG DẪN [9]',
        pauseLangBtn: 'NGÔN NGỮ: TIẾNG VIỆT',

        // 3 bang ten go 3D
        signHighscore: 'BẢNG KỶ LỤC',
        signMainCanvas: 'KHUNG TRANH CHÍNH',
        signReference: 'ẢNH MẪU',

        // Bang Highscore 3D
        hsTitle: 'BẢNG KỶ LỤC',
        hsTopPrefix: 'Top 3 —',
        hsSummaryHeader: 'Tổng hợp kỷ lục 8 màn',
        hsNoRecord: '(Chưa có kỷ lục)',
        hsShotsUnit: 'phát',
        hsSandboxNote1: 'Chế độ Sandbox không tính giờ.',
        hsSandboxNote2: 'Hoàn thành tranh để ghi danh bên dưới!',
        hsBestAllTitle: 'KỶ LỤC NHANH NHẤT CÁC MÀN',

        // Poster Sandbox 3D
        sbTitle: 'CHẾ ĐỘ SANDBOX',
        sbSubtitle: 'Chọn ô [7] Bút Bresenham có nam châm hút đỉnh!',
        sbLines: [
            '• Bấm [7] (hoặc [B]): Cầm Bút vẽ biên Bresenham',
            '• Click A → B để nối vách biên kín',
            '• Đưa tâm vào vòng xanh để hút khớp đỉnh cũ',
            '• Bấm [1]–[5]: Cầm Súng Sơn bắn loang vùng vừa vẽ!',
            '• Bấm [6]: Sơn Trắng tẩy riêng 1 vùng',
            '• Bấm [8]: Mở Sách đổi màn / [C] Xóa tranh',
        ],

        // Progress & Timer
        sandboxBarHtml: 'Chế độ Tự Do — Cầm ô <kbd>7</kbd> <strong>Bút Bresenham</strong> kẻ biên, sau đó bắn sơn ô <kbd>1</kbd>–<kbd>5</kbd>',
        winNewRecordTag: 'KỶ LỤC MỚI — ',
        winNormalTag: 'HOÀN THÀNH — ',
        winBannerSuffix: '! Bấm [8] mở Sách chọn màn mới hoặc [C] tô lại',

        // HUD Left (gon) & Quick Bar
        pillRecursive: 'Đệ quy',
        lblAim: 'Tia ngắm:',
        lblLastSeed: 'Seed gần nhất:',
        lblFilled: 'Đã tô:',
        lblSpeedShort: 'Tốc độ [F]:',
        lblMaxQueue: 'Max Queue:',
        lblMaxStack: 'Max Stack:',
        lblMaxDepth: 'Max Depth:',
        overflowTag: '(TRÀN!)',
        quickBookHint: '[8] Sách Màn • [9] Sổ Tay',
        bookPromptUse: (name) => `Click để mở ${name}`,
        clickToLockHint: 'Click vào màn hình để khóa chuột (hoặc bấm [ESC] để mở menu)',
        penOnlySandboxHint: 'Ô [7] Bút Bresenham chỉ vẽ được trong Sandbox — Mở Sách [8] chọn Sandbox!',

        // HUD Values
        toolGun: (colorName) => `Súng Sơn (${colorName})`,
        toolEraser: 'Súng Sơn (Tẩy Trắng)',
        toolPen: 'Bút Biên Bresenham',
        slotPenShort: 'Bút Biên',
        slotLevelBookShort: 'Màn Chơi',
        slotGuideBookShort: 'Sổ Tay',
        slotLevelBookFull: 'Sách Bản Đồ Màn Chơi',
        slotGuideBookFull: 'Sổ Tay & Lý Thuyết ĐHMT',
        aimNone: '—',
        aimSnap: (x, y) => `Hút đỉnh (${x}, ${y})`,
        aimPlace: (x, y) => `Đặt (${x}, ${y})`,
        aimSeed: (x, y) => `(${x}, ${y})`,

        // Palette & Speeds & Algo
        colors: {
            2: 'Đỏ',
            3: 'Xanh lá',
            4: 'Xanh dương',
            5: 'Vàng',
            6: 'Tím',
            0: 'Trắng',
        },
        colorsShort: {
            2: 'Đỏ',
            3: 'X.Lá',
            4: 'X.Dương',
            5: 'Vàng',
            6: 'Tím',
            0: 'Tẩy',
        },
        eraserShort: 'Tẩy',
        speeds: {
            SLOW: 'Chậm',
            MEDIUM: 'Vừa',
            FAST: 'Nhanh',
        },
        algos: {
            QUEUE: { label: 'Queue (BFS)', desc: 'Loang đều từng lớp sóng (FIFO)' },
            STACK: { label: 'Stack (DFS)', desc: 'Loang sâu theo từng nhánh (LIFO)' },
            RECURSIVE: { label: 'Đệ quy (Recursive)', desc: 'Đệ quy 4 hướng trên Call Stack' },
        },

        // Levels
        levels: {
            1: { shortName: 'Màn 1', name: 'Màn 1: Giao Hình Học (Bài 3)', subtitle: 'Bresenham + Midpoint Circle (7 vùng lớn)' },
            2: { shortName: 'Màn 2', name: 'Màn 2: Ngôi Nhà & Mặt Trời', subtitle: 'Bresenham + Midpoint Circle & Ellipse (8 vùng)' },
            3: { shortName: 'Màn 3', name: 'Màn 3: Khuôn Mặt Creeper', subtitle: 'Minecraft Voxel Art bằng Bresenham (6 vùng)' },
            4: { shortName: 'Màn 4', name: 'Màn 4: Tranh Kính Màu', subtitle: 'Ellipse + Circle + Hình thoi (12 vùng)' },
            6: { shortName: 'Màn 6', name: 'Màn 6: Tên lửa', subtitle: 'Bresenham + Midpoint (8 vùng)' },
            7: { shortName: 'Màn 7', name: 'Màn 7: Thuyền buồm', subtitle: 'Bresenham + Midpoint (8 vùng)' },
            8: { shortName: 'Màn 8', name: 'Màn 8: Cánh bướm', subtitle: 'Bresenham + Midpoint (10 vùng)' },
            9: { shortName: 'Màn 9', name: 'Màn 9: Lâu đài', subtitle: 'Bresenham + Midpoint (11 vùng)' },
            5: { shortName: 'Sandbox', name: 'Màn 5: Sandbox Tự Vẽ Biên', subtitle: 'Cầm ô [7] Bút Bresenham vẽ biên rồi bắn sơn tự do!' },
        },

        // Books UI
        duel: {
            locked: 'Không thể đổi tranh trong trận PvP.',
            info: 'Chạy start_lan.bat rồi mở cùng địa chỉ máy chủ. Ai tô đúng 100% trước sẽ thắng. Esc không dừng trận.',
            create: 'Tạo phòng', join: 'Vào phòng', code: 'Mã phòng', leave: 'Rời trận', waiting: 'Đang chờ đối thủ',
            won: 'Bạn thắng!', lost: 'Đối thủ thắng!', left: 'Đối thủ đã rời trận', rival: 'Đối thủ',
            invalid: 'Phòng đầy hoặc mã không hợp lệ.', offline: 'Mất kết nối. Hãy kiểm tra máy chủ Node.'
        },
        bookCloseBtn: 'Xong',
        bookPageIndicator: (cur, total) => `Trang ${cur} / ${total}`,
        bookPrevTitle: 'Trang trước [←]',
        bookNextTitle: 'Trang sau [→]',
        bookLevelsHeading: 'Bản Đồ Màn Chơi',
        bookAlgoLabel: 'Thuật toán Boundary Fill (4-liên thông)',
        bookSpeedLabel: 'Tốc độ loang màu',
        bookTogglesLabel: 'Hiển thị & Hệ thống',
        bookToggleFrontier: 'Sóng Frontier',
        bookToggleSeed: 'Dấu Seed',
        bookToggleSound: 'Âm thanh',
        stateOn: 'BẬT',
        stateOff: 'TẮT',
        bookResetCanvasBtn: 'XÓA SẠCH TRANH HIỆN TẠI [C]',

        guideHowToTitle: 'Cách Chơi PaintCraft 3D',
        guideIntro: 'Quan sát Ảnh Mẫu bên phải, dùng Súng Sơn bắn vào các vùng kín trên Khung Tranh Chính để khớp 100%.',
        guideSteps: [
            'Chọn màu sơn bằng phím [1]–[5] hoặc cuộn chuột. Bấm [6] để lấy Sơn Trắng tẩy riêng 1 vùng lỡ bắn sai.',
            'Giữ Chuột Phải (hoặc bấm [V]) để chuyển mượt sang góc nhìn thứ 1 (FPS) ngắm bắn chính xác.',
            'Đổi thuật toán tô màu bằng [Q] BFS, [E] DFS, [R] Đệ quy và bấm [F] đổi tốc độ để quan sát rõ mặt sóng loang.',
            'Vào Sandbox (mở Sách [8]), chọn ô [7] cầm Bút Bresenham click A → B vẽ biên kín rồi bắn sơn tự do.',
        ],
        guideControlsTitle: 'Bảng Phím Tắt Nhanh',
        guideKeyRows: [
            ['W A S D / Space', 'Di chuyển & nhảy trong phòng tranh'],
            ['Chuột Trái', 'Bắn sơn / Kẻ biên [7] / Mở Sách <span style="white-space:nowrap">[8–9]</span>'],
            ['Chuột Phải / V', 'Chuyển góc nhìn thứ 3 ↔ thứ 1 (Nhắm)'],
            ['1 – 5 / Cuộn', 'Chọn 5 màu sơn'],
            ['6', 'Sơn Trắng (tẩy riêng 1 vùng)'],
            ['7 (hoặc B)', 'Bút vẽ biên Bresenham (Sandbox)'],
            ['8 / 9', 'Cầm Sách Màn Chơi / Sổ Tay (Click để mở)'],
            ['Q / E / R', 'Đổi Boundary Fill: BFS / DFS / Đệ quy'],
            ['F / O / C', 'Tốc độ loang / Dấu Seed / Xóa tranh'],
            ['[ / ] / N', 'Chuyển nhanh màn trước / màn sau'],
            ['M / L / ESC', 'Âm thanh / Ngôn ngữ VI-EN / Tạm dừng'],
        ],
        guideTheoryTitle: 'Lý Thuyết Đồ Họa Máy Tính',
        guideTheoryCards: [
            {
                title: '1. Bresenham vẽ đoạn thẳng',
                body: 'Chỉ dùng phép cộng & dịch bit số nguyên (sai số err = dx + dy) để chọn pixel gần đường thẳng lý tưởng nhất. Dùng vẽ biên màn chơi và Bút Sandbox [7].',
            },
            {
                title: '2. Midpoint Circle & Ellipse',
                body: 'Khai thác tính đối xứng 8 phần (đường tròn, p0 = 1 - R) và 4 phần chia 2 vùng (ellipse) giúp vẽ đường cong khép kín không thủng pixel.',
            },
            {
                title: '3. Boundary Fill 4-liên thông',
                body: 'Từ điểm Seed(x, y) nơi viên đạn chạm tranh, loang ra 4 láng giềng đến khi gặp màu biên: Queue (BFS) loang đều theo sóng, Stack (DFS) ăn sâu theo nhánh, Đệ quy minh họa giới hạn Call Stack trình duyệt.',
            },
        ],
        guideRecordsTitle: 'Bảng Vàng Kỷ Lục',
        guideRecordsNote: 'Thành tích tốt nhất được lưu tự động trên máy và cập nhật lên Bảng 3D bên trái:',
        guidePresentationTip: 'Mẹo thuyết trình: Mở Sách [8] chọn tốc độ "Chậm", bật "Sóng Frontier", rồi bắn cùng một vùng bằng Q (BFS) và E (DFS) để so sánh trực tiếp đường biên loang!',

        // Toasts
        toastSwitchedLevel: (name) => `Đã chuyển sang: ${name}`,
        toastAlgo: (label, desc) => `Thuật toán: ${label} — ${desc}`,
        toastSpeed: (label, px) => `Tốc độ loang: ${label} (${px} px/frame)`,
        toastNewRecord: (time, shots) => `KỶ LỤC MỚI: ${time} (${shots} phát)!`,
        toastWin: (time, shots) => `Hoàn thành trong ${time} (${shots} phát)! Bấm [8] chọn màn tiếp.`,
        toastAimForPen: 'Hãy ngắm vào Khung Tranh Chính để chấm điểm vẽ biên Bresenham!',
        toastSnapNote: ' (Hút khớp đỉnh!)',
        toastFirstPoint: (x, y, snap) => `Điểm A(${x}, ${y})${snap} — Click điểm B để nối biên!`,
        toastLineDrawn: (ax, ay, bx, by, snap) => `Kẻ biên Bresenham (${ax},${ay}) → (${bx},${by})${snap}`,
        toastHitBoundary: 'Trúng đường biên — sơn bị chặn lại!',
        toastAlreadyWhite: 'Vùng này đã là nền trắng sẵn rồi!',
        toastAlreadyColor: (name) => `Vùng này đã có màu ${name} rồi!`,
        toastStackOverflow: (depth) => `Đệ quy chạm giới hạn Call Stack (depth=${depth})! Đổi sang Q (BFS) hoặc E (DFS).`,
        toastPenOnlySandbox: 'Ô [7] Bút Bresenham dùng ở chế độ Sandbox — bấm [8] mở Sách chọn Màn 5!',
        toastMuted: 'Đã tắt âm thanh',
        toastUnmuted: 'Đã bật âm thanh',
        toastResetSandbox: 'Đã xóa sạch tranh Sandbox!',
        toastResetLevel: 'Đã xóa sạch màu & đặt lại đồng hồ!',
        toastSeedOn: 'Đã BẬT dấu chấm Seed(x, y)',
        toastSeedOff: 'Đã TẮT dấu chấm Seed(x, y)',
        toastFrontierOn: 'Đã BẬT sáng mặt sóng Frontier',
        toastFrontierOff: 'Đã TẮT sáng mặt sóng Frontier',
        toastLangChanged: 'Đã chuyển sang Tiếng Việt',
    },

    en: {
        langLabel: 'English',
        langToggleBtn: 'EN / VI',
        courseBadge: 'COMPUTER GRAPHICS',
        titleSplash: 'Bresenham • Midpoint • Boundary Fill!',
        titleSub: '3D Voxel Art Gallery — Shoot paint to visualize raster boundary-fill algorithms live.',
        titlePlayBtn: 'ENTER GALLERY',
        titleGuideBtn: 'OPEN GUIDEBOOK',
        titleHint: 'In-game: press [8] for Level Book or [9] for Field Guide, then Click to open!',

        pauseTitle: 'PAUSED',
        pauseResumeBtn: 'RESUME GAME',
        pauseLevelBookBtn: 'OPEN LEVEL ATLAS [8]',
        pauseGuideBookBtn: 'OPEN FIELD GUIDE [9]',
        pauseLangBtn: 'LANGUAGE: ENGLISH',

        // 3D signs
        signHighscore: 'HIGHSCORE BOARD',
        signMainCanvas: 'MAIN CANVAS',
        signReference: 'REFERENCE',

        // 3D Highscore Board
        hsTitle: 'HIGHSCORE BOARD',
        hsTopPrefix: 'Top 3 —',
        hsSummaryHeader: 'Best Times Across 8 Levels',
        hsNoRecord: '(No record yet)',
        hsShotsUnit: 'shots',
        hsSandboxNote1: 'Sandbox mode is untimed.',
        hsSandboxNote2: 'Complete paintings to set records below!',
        hsBestAllTitle: 'FASTEST TIMES PER LEVEL',

        // 3D Sandbox Poster
        sbTitle: 'SANDBOX MODE',
        sbSubtitle: 'Equip Slot [7] Bresenham Pen with vertex snapping!',
        sbLines: [
            '• Press [7] (or [B]): Equip Bresenham Boundary Pen',
            '• Click A → B to draw closed boundary walls',
            '• Aim near a blue ring to snap cleanly to vertices',
            '• Press [1]–[5]: Equip Paint Gun and fill your shapes!',
            '• Press [6]: White Paint erases a single region',
            '• Press [8]: Open Level Book / [C] Clear board',
        ],

        // Progress & Timer
        sandboxBarHtml: 'Free Draw — Equip <kbd>7</kbd> <strong>Bresenham Pen</strong> to draw walls, then shoot <kbd>1</kbd>–<kbd>5</kbd>',
        winNewRecordTag: 'NEW RECORD — ',
        winNormalTag: 'COMPLETED — ',
        winBannerSuffix: '! Press [8] for Level Book or [C] to retry',

        // HUD Left & Quick Bar
        pillRecursive: 'Recursive',
        lblAim: 'Aim:',
        lblLastSeed: 'Last Seed:',
        lblFilled: 'Filled:',
        lblSpeedShort: 'Speed [F]:',
        lblMaxQueue: 'Max Queue:',
        lblMaxStack: 'Max Stack:',
        lblMaxDepth: 'Max Depth:',
        overflowTag: '(OVERFLOW!)',
        quickBookHint: '[8] Levels • [9] Guide',
        bookPromptUse: (name) => `Click to open ${name}`,
        clickToLockHint: 'Click screen to lock mouse (or press [ESC] for pause menu)',
        penOnlySandboxHint: 'Slot [7] Bresenham Pen works in Sandbox — Open Book [8] to select Sandbox!',

        // HUD Values
        toolGun: (colorName) => `Paint Gun (${colorName})`,
        toolEraser: 'Paint Gun (Eraser)',
        toolPen: 'Bresenham Pen',
        slotPenShort: 'Pen',
        slotLevelBookShort: 'Levels',
        slotGuideBookShort: 'Guide',
        slotLevelBookFull: 'Level Atlas & Settings Book',
        slotGuideBookFull: 'Field Guide & CG Theory Book',
        aimNone: '—',
        aimSnap: (x, y) => `Snap (${x}, ${y})`,
        aimPlace: (x, y) => `Point (${x}, ${y})`,
        aimSeed: (x, y) => `(${x}, ${y})`,

        // Palette & Speeds & Algo
        colors: {
            2: 'Red',
            3: 'Green',
            4: 'Blue',
            5: 'Yellow',
            6: 'Purple',
            0: 'White',
        },
        eraserShort: 'Erase',
        speeds: {
            SLOW: 'Slow',
            MEDIUM: 'Medium',
            FAST: 'Fast',
        },
        algos: {
            QUEUE: { label: 'Queue (BFS)', desc: 'Spreads evenly wave-by-wave (FIFO)' },
            STACK: { label: 'Stack (DFS)', desc: 'Spreads deeply branch-by-branch (LIFO)' },
            RECURSIVE: { label: 'Recursive', desc: '4-way recursion on browser Call Stack' },
        },

        // Levels
        levels: {
            1: { shortName: 'Level 1', name: 'Level 1: Geometric Overlap', subtitle: 'Bresenham + Midpoint Circle (7 clear regions)' },
            2: { shortName: 'Level 2', name: 'Level 2: House & Sun', subtitle: 'Bresenham + Midpoint Circle & Ellipse (8 regions)' },
            3: { shortName: 'Level 3', name: 'Level 3: Creeper Face', subtitle: 'Minecraft Voxel Art with Bresenham (6 regions)' },
            4: { shortName: 'Level 4', name: 'Level 4: Stained Glass', subtitle: 'Ellipse + Circle + Diamond (12 regions)' },
            6: { shortName: 'Level 6', name: 'Level 6: Rocket', subtitle: 'Bresenham + Midpoint (8 regions)' },
            7: { shortName: 'Level 7', name: 'Level 7: Sailboat', subtitle: 'Bresenham + Midpoint (8 regions)' },
            8: { shortName: 'Level 8', name: 'Level 8: Butterfly', subtitle: 'Bresenham + Midpoint (10 regions)' },
            9: { shortName: 'Level 9', name: 'Level 9: Castle', subtitle: 'Bresenham + Midpoint (11 regions)' },
            5: { shortName: 'Sandbox', name: 'Level 5: Sandbox Free Draw', subtitle: 'Equip [7] Bresenham Pen to draw custom walls!' },
        },

        // Books UI
        duel: {
            locked: 'The painting is locked during PvP.',
            info: 'Run start_lan.bat and open the same host address. First to match 100% wins. Esc does not stop the race.',
            create: 'Create room', join: 'Join room', code: 'Room code', leave: 'Leave match', waiting: 'Waiting for opponent',
            won: 'You win!', lost: 'Opponent wins!', left: 'Opponent left', rival: 'Opponent',
            invalid: 'Room full or invalid code.', offline: 'Disconnected. Check the Node server.'
        },
        bookCloseBtn: 'Done',
        bookPageIndicator: (cur, total) => `Page ${cur} of ${total}`,
        bookPrevTitle: 'Previous page [←]',
        bookNextTitle: 'Next page [→]',
        bookLevelsHeading: 'Level Atlas',
        bookAlgoLabel: '4-Connected Boundary Fill Mode',
        bookSpeedLabel: 'Fill Propagation Speed',
        bookTogglesLabel: 'Display & Audio',
        bookToggleFrontier: 'Frontier Glow',
        bookToggleSeed: 'Seed Marker',
        bookToggleSound: 'Sound',
        stateOn: 'ON',
        stateOff: 'OFF',
        bookResetCanvasBtn: 'CLEAR CURRENT CANVAS [C]',

        guideHowToTitle: 'How to Play PaintCraft 3D',
        guideIntro: 'Match the Reference Painting on the right by shooting paint onto closed regions on the Main Canvas.',
        guideSteps: [
            'Select paint colors with [1]–[5] or mouse wheel. Equip [6] White Paint to erase a single mistaken region.',
            'Hold Right Click (or press [V]) to aim smoothly in 1st-person view.',
            'Switch Boundary Fill modes with [Q] BFS, [E] DFS, [R] Recursive and press [F] to adjust wave speed.',
            'Enter Sandbox via Book [8], equip Slot [7] Bresenham Pen to draw closed walls A → B, then paint freely.',
        ],
        guideControlsTitle: 'Quick Controls',
        guideKeyRows: [
            ['W A S D / Space', 'Move & jump around the gallery'],
            ['Left Click', 'Shoot / Draw edge [7] / Open Book <span style="white-space:nowrap">[8–9]</span>'],
            ['Right Click / V', 'Toggle 3rd-person ↔ 1st-person aim'],
            ['1 – 5 / Wheel', 'Select 5 paint colors'],
            ['6', 'White Paint (erase single region)'],
            ['7 (or B)', 'Bresenham Boundary Pen (Sandbox)'],
            ['8 / 9', 'Hold Level Book / Guide Book (Click to open)'],
            ['Q / E / R', 'Switch Boundary Fill: BFS / DFS / Recursive'],
            ['F / O / C', 'Fill Speed / Seed Marker / Clear Canvas'],
            ['[ / ] / N', 'Quick switch previous / next level'],
            ['M / L / ESC', 'Mute / Language VI-EN / Pause'],
        ],
        guideTheoryTitle: 'Computer Graphics Algorithms',
        guideTheoryCards: [
            {
                title: '1. Bresenham Line Algorithm',
                body: 'Pure integer error accumulation (err = dx + dy) selects pixels closest to the ideal segment. Powers all level borders and Sandbox Pen [7].',
            },
            {
                title: '2. Midpoint Circle & Ellipse',
                body: 'Uses 8-way symmetry (circle, p0 = 1 - R) and 4-way 2-region decision params (ellipse) to guarantee leak-free closed curves.',
            },
            {
                title: '3. 4-Connected Boundary Fill',
                body: 'Starts at the raycast impact pixel Seed(x, y): Queue (BFS) expands in clean diamond waves, Stack (DFS) dives deep per branch, and Recursive demonstrates real Call Stack depth limits.',
            },
        ],
        guideRecordsTitle: 'Hall of Records',
        guideRecordsNote: 'Fastest runs are saved locally and rendered onto the 3D Highscore Board on the left:',
        guidePresentationTip: 'Demo tip: Open Book [8], set speed to "Slow", keep "Frontier Glow" ON, then compare Q (BFS) vs E (DFS) on the same region!',

        // Toasts
        toastSwitchedLevel: (name) => `Switched to: ${name}`,
        toastAlgo: (label, desc) => `Algorithm: ${label} — ${desc}`,
        toastSpeed: (label, px) => `Fill speed: ${label} (${px} px/frame)`,
        toastNewRecord: (time, shots) => `NEW RECORD: ${time} (${shots} shots)!`,
        toastWin: (time, shots) => `Completed in ${time} (${shots} shots)! Press [8] for Level Book.`,
        toastAimForPen: 'Aim at the Main Canvas to place Bresenham boundary points!',
        toastSnapNote: ' (Snapped to vertex!)',
        toastFirstPoint: (x, y, snap) => `Start A(${x}, ${y})${snap} — Click B to draw edge!`,
        toastLineDrawn: (ax, ay, bx, by, snap) => `Bresenham edge (${ax},${ay}) → (${bx},${by})${snap}`,
        toastHitBoundary: 'Hit boundary wall — paint stopped!',
        toastAlreadyWhite: 'This region is already white!',
        toastAlreadyColor: (name) => `This region is already ${name}!`,
        toastStackOverflow: (depth) => `Recursion hit Call Stack limit (depth=${depth})! Switch to Q (BFS) or E (DFS).`,
        toastPenOnlySandbox: 'Slot [7] Bresenham Pen works in Sandbox — press [8] to open Level Book!',
        toastMuted: 'Sound muted',
        toastUnmuted: 'Sound unmuted',
        toastResetSandbox: 'Cleared Sandbox canvas!',
        toastResetLevel: 'Canvas cleared & timer reset!',
        toastSeedOn: 'Seed(x, y) marker ON',
        toastSeedOff: 'Seed(x, y) marker OFF',
        toastFrontierOn: 'Frontier wave glow ON',
        toastFrontierOff: 'Frontier wave glow OFF',
        toastLangChanged: 'Switched language to English',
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
