// ============================================================================
// WORLD.JS - Dung khong gian san/phong tranh 3D phong cach Minecraft (Voxel)
// Cap nhat Ngay 2: Gan truc tiep CanvasTexture tu CanvasBoard + bang ten tren dinh khung
// ============================================================================

import * as THREE from 'three';
import { PAINT_PALETTE, WORLD_CONFIG } from './config.js';

function createVoxelFloorTexture() {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const tile = size / 2;
    for (let y = 0; y < 2; y++) {
        for (let x = 0; x < 2; x++) {
            const light = (x + y) % 2 === 0;
            ctx.fillStyle = light ? '#d8ccb8' : '#cbbca4';
            ctx.fillRect(x * tile, y * tile, tile, tile);

            ctx.fillStyle = light ? 'rgba(255,255,255,0.14)' : 'rgba(90,70,50,0.08)';
            for (let i = 0; i < 6; i++) {
                const px = x * tile + ((i * 11 + y * 5) % (tile - 4));
                const py = y * tile + ((i * 7 + x * 9) % (tile - 4));
                ctx.fillRect(px, py, 4, 4);
            }
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 11);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createStoneWallTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#9aa3b2';
    ctx.fillRect(0, 0, 64, 64);

    ctx.strokeStyle = '#737c8c';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
        const y = row * 16;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(64, y); ctx.stroke();
        const offset = (row % 2) * 16;
        for (let col = 0; col < 2; col++) {
            const x = (col * 32 + offset) % 64;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16); ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

// Bang ten go treo phia tren khung tranh (tu can co chu, khong bao gio bi cat chu, doi duoc VI/EN)
function createSignPlaque(initialText, width = 3.2, height = 0.52) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 104;
    const ctx = canvas.getContext('2d');

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    function setText(text) {
        ctx.fillStyle = '#2a1d12';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#8b5e34';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

        // Tu dong giam co chu neu text dai de luon nam gon trong khung go
        let fontSize = 40;
        const maxWidth = canvas.width - 48;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        do {
            ctx.font = `700 ${fontSize}px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif`;
            if (ctx.measureText(text).width <= maxWidth) break;
            fontSize -= 2;
        } while (fontSize > 20);

        ctx.fillStyle = '#fff5d6';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
        tex.needsUpdate = true;
    }

    setText(initialText);

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.14),
        [
            new THREE.MeshLambertMaterial({ color: 0x5c3c20 }),
            new THREE.MeshLambertMaterial({ color: 0x5c3c20 }),
            new THREE.MeshLambertMaterial({ color: 0x5c3c20 }),
            new THREE.MeshLambertMaterial({ color: 0x5c3c20 }),
            new THREE.MeshBasicMaterial({ map: tex }), // Mat truoc +Z
            new THREE.MeshLambertMaterial({ color: 0x5c3c20 }),
        ]
    );
    mesh.castShadow = true;
    return { mesh, setText };
}

function createWoodFrame(width, height, depth = 0.28, border = 0.26) {
    const group = new THREE.Group();
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4423 });

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, depth), woodMat);
    topBar.position.y = height / 2 + border / 2;
    topBar.castShadow = true;

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, depth), woodMat);
    botBar.position.y = -(height / 2 + border / 2);
    botBar.castShadow = true;

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, depth), woodMat);
    leftBar.position.x = -(width / 2 + border / 2);
    leftBar.castShadow = true;

    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, depth), woodMat);
    rightBar.position.x = width / 2 + border / 2;
    rightBar.castShadow = true;

    const backing = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.08),
        new THREE.MeshLambertMaterial({ color: 0x3b2a1a })
    );
    backing.position.z = -0.06;

    group.add(topBar, botBar, leftBar, rightBar, backing);
    return group;
}

function createPaintBucket(x, z, colorHex) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.62, 0.55),
        new THREE.MeshLambertMaterial({ color: 0xdbe2ec })
    );
    body.position.y = 0.31;
    body.castShadow = true;
    body.receiveShadow = true;

    const paintTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.08, 0.45),
        new THREE.MeshLambertMaterial({ color: colorHex })
    );
    paintTop.position.y = 0.61;

    const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.57, 0.14, 0.57),
        new THREE.MeshLambertMaterial({ color: colorHex })
    );
    stripe.position.y = 0.34;

    group.add(body, paintTop, stripe);
    group.position.set(x, 0, z);
    return group;
}

export function createWorld(scene, canvasBoard, highscoreManager) {
    scene.background = new THREE.Color(0x8bc9ff);
    scene.fog = new THREE.Fog(0x8bc9ff, 26, 75);

    const hemiLight = new THREE.HemisphereLight(0xeef7ff, 0x7c6e58, 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff9ea, 1.05);
    sunLight.position.set(12, 22, 14);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 55;
    sunLight.shadow.camera.left = -16;
    sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 16;
    sunLight.shadow.camera.bottom = -16;
    scene.add(sunLight);

    // San phong tranh voxel
    const floorTex = createVoxelFloorTexture();
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 22),
        new THREE.MeshLambertMaterial({ map: floorTex })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1);
    floor.receiveShadow = true;
    scene.add(floor);

    const grassOuter = new THREE.Mesh(
        new THREE.PlaneGeometry(140, 140),
        new THREE.MeshLambertMaterial({ color: 0x67b346 })
    );
    grassOuter.rotation.x = -Math.PI / 2;
    grassOuter.position.y = -0.05;
    scene.add(grassOuter);

    // Tuong trung bay & tuong bao
    const wallTex = createStoneWallTexture();
    const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x5c3c20 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 7.4, 0.8), wallMat);
    backWall.position.set(0, 3.7, WORLD_CONFIG.wallZ - 0.15);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    scene.add(backWall);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.35, 1.05), trimMat);
    backTrim.position.set(0, 7.55, WORLD_CONFIG.wallZ - 0.15);
    scene.add(backTrim);

    const lowWallH = 1.6;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, lowWallH, 22), wallMat);
    leftWall.position.set(-12, lowWallH / 2, 1);
    leftWall.receiveShadow = true; leftWall.castShadow = true;

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, lowWallH, 22), wallMat);
    rightWall.position.set(12, lowWallH / 2, 1);
    rightWall.receiveShadow = true; rightWall.castShadow = true;

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(24.8, lowWallH, 0.8), wallMat);
    frontWall.position.set(0, lowWallH / 2, 11.6);
    frontWall.receiveShadow = true; frontWall.castShadow = true;
    scene.add(leftWall, rightWall, frontWall);

    const pillarPositions = [[-11.8, -9.5], [11.8, -9.5], [-11.8, 11.4], [11.8, 11.4]];
    for (const [px, pz] of pillarPositions) {
        const pillarH = pz < 0 ? 7.7 : 2.6;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, pillarH, 1.1), trimMat);
        pillar.position.set(px, pillarH / 2, pz);
        pillar.castShadow = true; pillar.receiveShadow = true;
        scene.add(pillar);
    }

    // BANG KY LUC 3D (HIGHSCORE BOARD - treo ben trai Khung Tranh Chinh)
    const hf = WORLD_CONFIG.highscoreFrame;
    const hsFrameGroup = new THREE.Group();
    hsFrameGroup.position.set(hf.x, hf.y, hf.z);
    hsFrameGroup.add(createWoodFrame(hf.width, hf.height, 0.24, 0.20));

    const hsBoardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(hf.width, hf.height),
        new THREE.MeshBasicMaterial({ map: highscoreManager.boardTexture })
    );
    hsBoardMesh.name = 'HighscoreBoard';
    hsBoardMesh.position.z = 0.02;
    hsFrameGroup.add(hsBoardMesh);

    const hsSign = createSignPlaque('BẢNG KỶ LỤC', 3.3, 0.48);
    hsSign.mesh.position.set(0, hf.height / 2 + 0.56, 0.05);
    hsFrameGroup.add(hsSign.mesh);
    scene.add(hsFrameGroup);

    // KHUNG TRANH CHINH (Gan truc tiep mainTexture tu CanvasBoard)
    const mf = WORLD_CONFIG.mainFrame;
    const mainFrameGroup = new THREE.Group();
    mainFrameGroup.position.set(mf.x, mf.y, mf.z);
    mainFrameGroup.add(createWoodFrame(mf.width, mf.height, 0.32, 0.28));

    const mainCanvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(mf.width, mf.height),
        new THREE.MeshBasicMaterial({ map: canvasBoard.mainTexture })
    );
    mainCanvasMesh.name = 'MainPaintingCanvas';
    mainCanvasMesh.position.z = 0.02;
    mainFrameGroup.add(mainCanvasMesh);

    const mainSign = createSignPlaque('KHUNG TRANH CHÍNH', 4.4, 0.54);
    mainSign.mesh.position.set(0, mf.height / 2 + 0.66, 0.05);
    mainFrameGroup.add(mainSign.mesh);
    scene.add(mainFrameGroup);

    // KHUNG ANH MAU REFERENCE (Gan truc tiep refTexture tu CanvasBoard)
    const rf = WORLD_CONFIG.refFrame;
    const refFrameGroup = new THREE.Group();
    refFrameGroup.position.set(rf.x, rf.y, rf.z);
    refFrameGroup.add(createWoodFrame(rf.width, rf.height, 0.24, 0.20));

    const refCanvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(rf.width, rf.height),
        new THREE.MeshBasicMaterial({ map: canvasBoard.refTexture })
    );
    refCanvasMesh.name = 'ReferencePaintingCanvas';
    refCanvasMesh.position.z = 0.02;
    refFrameGroup.add(refCanvasMesh);

    const refSign = createSignPlaque('ẢNH MẪU', 3.1, 0.48);
    refSign.mesh.position.set(0, rf.height / 2 + 0.56, 0.05);
    refFrameGroup.add(refSign.mesh);
    scene.add(refFrameGroup);

    // Vach vang goi y vi tri dung ngam
    const standMarker = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 0.24),
        new THREE.MeshBasicMaterial({ color: 0xfacc4b })
    );
    standMarker.rotation.x = -Math.PI / 2;
    standMarker.position.set(WORLD_CONFIG.mainFrame.x, 0.015, -1.5);
    scene.add(standMarker);

    // 6 xo son trang tri doc chan tuong (5 mau + son Trang tay vung)
    PAINT_PALETTE.forEach((p, idx) => {
        scene.add(createPaintBucket(-4.2 + idx * 0.92, -8.35, p.hex));
    });

    // May khoi Minecraft
    const clouds = [];
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const cloudSpecs = [
        [-14, 15, -18, 6, 1.1, 3.2],
        [4,   17, -22, 8, 1.2, 4.0],
        [18,  14, -12, 5, 1.0, 2.8],
        [-8,  16,  10, 7, 1.1, 3.4],
        [12,  18,  14, 6, 1.0, 3.0],
    ];
    for (const [cx, cy, cz, w, h, d] of cloudSpecs) {
        const cloud = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
        cloud.position.set(cx, cy, cz);
        scene.add(cloud);
        clouds.push(cloud);
    }

    // Danh sach vat the de Raycast khi ban truot tranh (tuong, san)
    const collidableEnv = [backWall, floor, leftWall, rightWall, frontWall];

    return {
        mainCanvasMesh,
        refCanvasMesh,
        collidableEnv,
        setSignLanguage(t) {
            hsSign.setText(t.signHighscore);
            mainSign.setText(t.signMainCanvas);
            refSign.setText(t.signReference);
        },
        update(dt) {
            for (const c of clouds) {
                c.position.x += dt * 0.55;
                if (c.position.x > 34) c.position.x = -34;
            }
        },
    };
}
