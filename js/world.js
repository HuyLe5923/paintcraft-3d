// ============================================================================
// WORLD.JS - Phong Trien Lam Tranh 3D phong cach Minecraft (Voxel PBR)
// Bao gom:
//   - Bau troi gradient Shader + Mat troi khoi vuong + May khoi 2 tang
//   - Tuong Stone Bricks + Chan tuong Cobblestone + Cot Oak Log + Gian mai Pergola
//   - Den long Lantern phat sang am + hat lua bay + Ke sach & Be Lectern
//   - San vuon cay soi Minecraft & hoa pixel (InstancedMesh toi uu draw calls)
// ============================================================================

import * as THREE from 'three';
import { PAINT_PALETTE, WORLD_CONFIG } from './config.js';
import {
    createBarrelTextures,
    createBookshelfSideTexture,
    createChestTextures,
    createCobblestoneTextures,
    createCraftingTableTextures,
    createGalleryFloorTextures,
    createGrassSideTexture,
    createGrassTopTextures,
    createLanternTexture,
    createOakLeavesTextures,
    createOakLogTextures,
    createOakPlanksTextures,
    createStoneBricksTextures,
    createWoolTexture,
} from './textures.js';

// Sky Dome chuyen sac bau troi Minecraft (unlit ShaderMaterial)
function createSkyDome() {
    const geo = new THREE.SphereGeometry(95, 24, 16);
    const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
            topColor:    { value: new THREE.Color(0x478fff) },
            midColor:    { value: new THREE.Color(0x88c7ff) },
            horizonColor:{ value: new THREE.Color(0xd7ecff) },
            groundColor: { value: new THREE.Color(0x8bb878) },
        },
        vertexShader: `
            varying vec3 vWorldPos;
            void main() {
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 midColor;
            uniform vec3 horizonColor;
            uniform vec3 groundColor;
            varying vec3 vWorldPos;
            void main() {
                float h = normalize(vWorldPos).y;
                vec3 col;
                if (h >= 0.0) {
                    vec3 lower = mix(horizonColor, midColor, smoothstep(0.0, 0.28, h));
                    col = mix(lower, topColor, smoothstep(0.22, 0.85, h));
                } else {
                    col = mix(horizonColor, groundColor, smoothstep(0.0, -0.2, h));
                }
                gl_FragColor = vec4(col, 1.0);
            }
        `,
    });
    return new THREE.Mesh(geo, mat);
}

// Bien ten go Oak Sign kieu Minecraft (ve van go pixel + chu dam ro net)
function createSignPlaque(initialText, width = 3.2, height = 0.52, sideMat) {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 104;
    const ctx = canvas.getContext('2d');

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    function setText(text) {
        // Nen van go soi ngang
        ctx.fillStyle = '#9c7444';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let r = 0; r < 4; r++) {
            const y = r * 26;
            ctx.fillStyle = r % 2 === 0 ? 'rgba(255,230,180,0.12)' : 'rgba(40,24,10,0.14)';
            ctx.fillRect(0, y, canvas.width, 24);
            ctx.fillStyle = 'rgba(48,28,12,0.45)';
            ctx.fillRect(0, y + 24, canvas.width, 2);
        }
        // Vien go dam + ranh sang bevel
        ctx.strokeStyle = '#3d2511';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
        ctx.strokeStyle = 'rgba(255, 224, 168, 0.35)';
        ctx.lineWidth = 3;
        ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

        let fontSize = 34;
        const maxWidth = canvas.width - 54;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        do {
            ctx.font = `700 ${fontSize}px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif`;
            if (ctx.measureText(text).width <= maxWidth) break;
            fontSize -= 2;
        } while (fontSize > 16);

        // Bong chu nhe de de doc
        ctx.fillStyle = 'rgba(28, 16, 6, 0.85)';
        ctx.fillText(text, canvas.width / 2 + 2, canvas.height / 2 + 4);
        ctx.fillStyle = '#fff8e2';
        ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
        tex.needsUpdate = true;
    }

    setText(initialText);

    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, 0.14),
        [
            sideMat, sideMat, sideMat, sideMat,
            new THREE.MeshBasicMaterial({ map: tex }), // Mat truoc +Z
            sideMat,
        ]
    );
    mesh.castShadow = true;
    return { mesh, setText };
}

function createWoodFrame(width, height, woodMat, darkWoodMat, depth = 0.28, border = 0.26) {
    const group = new THREE.Group();

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, depth), woodMat);
    topBar.position.y = height / 2 + border / 2;
    topBar.castShadow = true;
    topBar.receiveShadow = true;

    const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + border * 2, border, depth), woodMat);
    botBar.position.y = -(height / 2 + border / 2);
    botBar.castShadow = true;
    botBar.receiveShadow = true;

    const leftBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, depth), woodMat);
    leftBar.position.x = -(width / 2 + border / 2);
    leftBar.castShadow = true;
    leftBar.receiveShadow = true;

    const rightBar = new THREE.Mesh(new THREE.BoxGeometry(border, height, depth), woodMat);
    rightBar.position.x = width / 2 + border / 2;
    rightBar.castShadow = true;
    rightBar.receiveShadow = true;

    // 4 chot goc go toi kieu khung Minecraft
    const cornerGeo = new THREE.BoxGeometry(border * 1.12, border * 1.12, depth + 0.04);
    const corners = [
        [-(width / 2 + border / 2), height / 2 + border / 2],
        [ (width / 2 + border / 2), height / 2 + border / 2],
        [-(width / 2 + border / 2), -(height / 2 + border / 2)],
        [ (width / 2 + border / 2), -(height / 2 + border / 2)],
    ];
    for (const [cx, cy] of corners) {
        const c = new THREE.Mesh(cornerGeo, darkWoodMat);
        c.position.set(cx, cy, 0);
        c.castShadow = true;
        group.add(c);
    }

    const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, height + 0.04, 0.08), darkWoodMat);
    backing.position.z = -0.06;

    group.add(topBar, botBar, leftBar, rightBar, backing);
    return group;
}

function createPaintBucket(x, z, colorHex, ironMat) {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.60, 0.54),
        ironMat
    );
    body.position.y = 0.30;
    body.castShadow = true;
    body.receiveShadow = true;

    const rim = new THREE.Mesh(
        new THREE.BoxGeometry(0.60, 0.08, 0.60),
        ironMat
    );
    rim.position.y = 0.58;

    const paintMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.25,
        metalness: 0.05,
    });
    const paintTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), paintMat);
    paintTop.position.y = 0.60;

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), paintMat);
    stripe.position.y = 0.32;

    // Giot son chay o mat truoc
    const drip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.04), paintMat);
    drip.position.set(0.10, 0.48, 0.28);

    group.add(body, rim, paintTop, stripe, drip);
    group.position.set(x, 0, z);
    return group;
}

// Den long Minecraft (Lantern) + hat dom lua bay nhe
function createHangingLantern(x, y, z, lanternMat, ironMat, flameSparks) {
    const group = new THREE.Group();

    const chain = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.08), ironMat);
    chain.position.y = 0.52;

    const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.32), ironMat);
    topCap.position.y = 0.24;

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.38), lanternMat);
    body.castShadow = false;

    const botCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), ironMat);
    botCap.position.y = -0.22;

    group.add(chain, topCap, body, botCap);
    group.position.set(x, y, z);

    // 2 dom lua nho bay lo lung quanh den
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffdf7a });
    const sparkGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
    for (let i = 0; i < 2; i++) {
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        spark.position.set(x + (i === 0 ? -0.14 : 0.14), y, z + 0.18);
        flameSparks.push({
            mesh: spark,
            baseX: x + (i === 0 ? -0.16 : 0.16),
            baseY: y - 0.05,
            baseZ: z + 0.22,
            phase: x * 1.3 + i * 3.1,
        });
    }

    return group;
}

// Be doc sach (Minecraft Lectern) dat goc phong tang tinh lien ket voi 2 Quyen Sach
function createLectern(x, z, rotY, planksMat, darkWoodMat) {
    const group = new THREE.Group();

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.76), planksMat);
    base.position.y = 0.08;
    base.castShadow = true;
    base.receiveShadow = true;

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.86, 0.40), darkWoodMat);
    post.position.y = 0.55;
    post.castShadow = true;

    const desk = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.10, 0.70), planksMat);
    desk.position.set(0, 1.02, 0.04);
    desk.rotation.x = 0.38;
    desk.castShadow = true;

    // Quyen sach mo dat tren gia
    const bookCover = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.03, 0.40),
        new THREE.MeshStandardMaterial({ color: 0x8f2d27, roughness: 0.7 })
    );
    bookCover.position.set(0, 1.08, 0.06);
    bookCover.rotation.x = 0.38;

    const bookPageL = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.04, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xf5e7c4, roughness: 0.9 })
    );
    bookPageL.position.set(-0.14, 1.11, 0.07);
    bookPageL.rotation.set(0.38, 0, -0.08);

    const bookPageR = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.04, 0.36),
        new THREE.MeshStandardMaterial({ color: 0xf5e7c4, roughness: 0.9 })
    );
    bookPageR.position.set(0.14, 1.11, 0.07);
    bookPageR.rotation.set(0.38, 0, 0.08);

    group.add(base, post, desk, bookCover, bookPageL, bookPageR);
    group.position.set(x, 0, z);
    group.rotation.y = rotY;
    return group;
}

// Dựng rừng cây sồi Minecraft & hoa dại bằng InstancedMesh (cực nhẹ GPU)
function populateOutdoorScenery(scene, logMat, leavesMat) {
    const treePositions = [
        [-17.5, -13.5, 4], [-20.0, -3.5, 5], [-18.5, 8.5, 4], [-14.0, 16.5, 5],
        [ 17.5, -13.0, 5], [ 20.5, -2.0, 4], [ 18.0, 9.5, 4], [ 14.5, 16.5, 5],
        [ -4.5, 18.5, 4],  [  5.5, 19.0, 5], [-9.5, -16.5, 5], [ 9.5, -16.5, 4],
    ];

    const trunkMatrices = [];
    const leafMatrices = [];
    const dummy = new THREE.Object3D();

    for (const [tx, tz, trunkH] of treePositions) {
        for (let y = 0; y < trunkH; y++) {
            dummy.position.set(tx, y + 0.5, tz);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            trunkMatrices.push(dummy.matrix.clone());
        }
        // Tan la soi Minecraft (2 tang 5x5 + 1 tang 3x3 + dinh 1x1)
        const layers = [
            { dy: trunkH - 1, r: 2, skipCorners: false },
            { dy: trunkH,     r: 2, skipCorners: true },
            { dy: trunkH + 1, r: 1, skipCorners: false },
            { dy: trunkH + 2, r: 1, skipCorners: true },
        ];
        for (const layer of layers) {
            for (let lx = -layer.r; lx <= layer.r; lx++) {
                for (let lz = -layer.r; lz <= layer.r; lz++) {
                    if (layer.skipCorners && Math.abs(lx) === layer.r && Math.abs(lz) === layer.r) continue;
                    if (layer.dy < trunkH && lx === 0 && lz === 0) continue;
                    dummy.position.set(tx + lx, layer.dy + 0.5, tz + lz);
                    dummy.updateMatrix();
                    leafMatrices.push(dummy.matrix.clone());
                }
            }
        }
    }

    const blockGeo = new THREE.BoxGeometry(1, 1, 1);

    const trunkInst = new THREE.InstancedMesh(blockGeo, logMat, trunkMatrices.length);
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;
    trunkMatrices.forEach((m, i) => trunkInst.setMatrixAt(i, m));
    trunkInst.instanceMatrix.needsUpdate = true;
    scene.add(trunkInst);

    const leafInst = new THREE.InstancedMesh(blockGeo, leavesMat, leafMatrices.length);
    leafInst.castShadow = true;
    leafInst.receiveShadow = true;
    leafMatrices.forEach((m, i) => leafInst.setMatrixAt(i, m));
    leafInst.instanceMatrix.needsUpdate = true;
    scene.add(leafInst);

    // Hoa dai voxel quanh san (do, vang, xanh lam)
    const flowerPositions = [
        [-14.5, -6.5, 0xeb5757], [-15.2, -5.8, 0xfacc4b], [-14.8, 4.2, 0x4ba3f5],
        [-15.6, 5.1, 0xeb5757],  [ 14.5, -7.2, 0xfacc4b], [ 15.3, -6.1, 0xeb5757],
        [ 14.6, 3.8, 0xfacc4b],  [ 15.4, 4.9, 0x4ba3f5],  [ -8.2, 13.8, 0xeb5757],
        [ -6.8, 14.4, 0xfacc4b], [  6.5, 13.9, 0x4ba3f5], [  8.2, 14.3, 0xeb5757],
    ];
    const stemGeo = new THREE.BoxGeometry(0.10, 0.34, 0.10);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b8c2e, roughness: 0.9 });
    const headGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const headMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });

    const stems = new THREE.InstancedMesh(stemGeo, stemMat, flowerPositions.length);
    const heads = new THREE.InstancedMesh(headGeo, headMat, flowerPositions.length);
    const color = new THREE.Color();

    flowerPositions.forEach(([fx, fz, hex], i) => {
        dummy.position.set(fx, 0.17, fz);
        dummy.updateMatrix();
        stems.setMatrixAt(i, dummy.matrix);

        dummy.position.set(fx, 0.38, fz);
        dummy.updateMatrix();
        heads.setMatrixAt(i, dummy.matrix);
        color.setHex(hex);
        heads.setColorAt(i, color);
    });
    stems.instanceMatrix.needsUpdate = true;
    heads.instanceMatrix.needsUpdate = true;
    heads.instanceColor.needsUpdate = true;
    scene.add(stems, heads);
}

export function createWorld(scene, canvasBoard, highscoreManager) {
    scene.background = new THREE.Color(0x88c7ff);
    scene.fog = new THREE.Fog(0xbadfff, 34, 92);

    // 1. Bau troi & Mat troi vuong Minecraft
    scene.add(createSkyDome());

    const sunGroup = new THREE.Group();
    sunGroup.position.set(28, 36, 26);
    sunGroup.lookAt(0, 0, 0);
    const sunCore = new THREE.Mesh(
        new THREE.PlaneGeometry(7.2, 7.2),
        new THREE.MeshBasicMaterial({ color: 0xfff8cf, fog: false })
    );
    const sunHalo = new THREE.Mesh(
        new THREE.PlaneGeometry(11.5, 11.5),
        new THREE.MeshBasicMaterial({
            color: 0xffe48a,
            transparent: true,
            opacity: 0.28,
            fog: false,
            depthWrite: false,
        })
    );
    sunHalo.position.z = -0.1;
    sunGroup.add(sunHalo, sunCore);
    scene.add(sunGroup);

    // 2. Anh sang (Warm Sunlight + Bright Sky Hemisphere + Soft Shadows)
    const hemiLight = new THREE.HemisphereLight(0xe4f4ff, 0x857458, 0.98);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.48);
    sunLight.position.set(14, 24, 15);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 64;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.025;
    scene.add(sunLight);

    // 3. Vat lieu Minecraft PBR 16x16 (map + bumpMap)
    const floorTex   = createGalleryFloorTextures(12, 11);
    const wallTex    = createStoneBricksTextures(12, 3.2);
    const lowWallTex = createStoneBricksTextures(11, 1.0);
    const cobbleTex  = createCobblestoneTextures(14, 1);
    const planksTex  = createOakPlanksTextures(8, 1);
    const darkWoodTex = createOakPlanksTextures(2, 2, [118, 82, 46]);
    const logTex     = createOakLogTextures(1, 5);
    const leavesTex  = createOakLeavesTextures();
    const grassTop   = createGrassTopTextures(42, 42);
    const grassSide  = createGrassSideTexture();
    const shelfTex   = createBookshelfSideTexture();
    const lanternTex = createLanternTexture();

    const floorMat    = new THREE.MeshStandardMaterial({ map: floorTex.map, bumpMap: floorTex.bumpMap, bumpScale: 0.03, roughness: 0.86 });
    const wallMat     = new THREE.MeshStandardMaterial({ map: wallTex.map, bumpMap: wallTex.bumpMap, bumpScale: 0.06, roughness: 0.92 });
    const lowWallMat  = new THREE.MeshStandardMaterial({ map: lowWallTex.map, bumpMap: lowWallTex.bumpMap, bumpScale: 0.06, roughness: 0.92 });
    const cobbleMat   = new THREE.MeshStandardMaterial({ map: cobbleTex.map, bumpMap: cobbleTex.bumpMap, bumpScale: 0.08, roughness: 0.95 });
    const planksMat   = new THREE.MeshStandardMaterial({ map: planksTex.map, bumpMap: planksTex.bumpMap, bumpScale: 0.04, roughness: 0.84 });
    const darkWoodMat = new THREE.MeshStandardMaterial({ map: darkWoodTex.map, bumpMap: darkWoodTex.bumpMap, bumpScale: 0.04, roughness: 0.84 });
    const logMat      = new THREE.MeshStandardMaterial({ map: logTex.map, bumpMap: logTex.bumpMap, bumpScale: 0.07, roughness: 0.9 });
    const leavesMat   = new THREE.MeshStandardMaterial({ map: leavesTex.map, bumpMap: leavesTex.bumpMap, bumpScale: 0.05, roughness: 0.92 });
    const ironMat     = new THREE.MeshStandardMaterial({ color: 0x626c7d, roughness: 0.45, metalness: 0.65 });
    const lanternMat  = new THREE.MeshStandardMaterial({
        map: lanternTex,
        emissive: new THREE.Color(0xffb845),
        emissiveMap: lanternTex,
        emissiveIntensity: 1.5,
        roughness: 0.3,
    });

    // 4. San phong tranh + nen co Minecraft xung quanh
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 22), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 1);
    floor.receiveShadow = true;
    scene.add(floor);

    // Vien go soi quanh san phong tranh
    const borderMat = planksMat;
    const floorEdgeFront = new THREE.Mesh(new THREE.BoxGeometry(24, 0.08, 0.55), borderMat);
    floorEdgeFront.position.set(0, 0.01, 11.1);
    floorEdgeFront.receiveShadow = true;
    scene.add(floorEdgeFront);

    // Tham co Minecraft ngoai san
    const grassOuter = new THREE.Mesh(
        new THREE.PlaneGeometry(160, 160),
        new THREE.MeshStandardMaterial({ map: grassTop.map, bumpMap: grassTop.bumpMap, bumpScale: 0.04, roughness: 0.95 })
    );
    grassOuter.rotation.x = -Math.PI / 2;
    grassOuter.position.y = -0.06;
    grassOuter.receiveShadow = true;
    scene.add(grassOuter);

    // Bac nen Grass Block doc chan tuong ngoai cho chuan Minecraft
    const grassBlockMats = [
        new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ map: grassTop.map, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ color: 0x7a563b, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.95 }),
        new THREE.MeshStandardMaterial({ map: grassSide, roughness: 0.95 }),
    ];
    const outerPlinth = new THREE.Mesh(new THREE.BoxGeometry(26.4, 0.4, 24.4), grassBlockMats);
    outerPlinth.position.set(0, -0.22, 1);
    outerPlinth.receiveShadow = true;
    scene.add(outerPlinth);

    // 5. Tuong trung bay (Chan da cuoi + Than gach da + Phao go + Gian mai Pergola)
    const backPlinth = new THREE.Mesh(new THREE.BoxGeometry(24.2, 1.0, 0.96), cobbleMat);
    backPlinth.position.set(0, 0.5, WORLD_CONFIG.wallZ - 0.15);
    backPlinth.receiveShadow = true;
    backPlinth.castShadow = true;
    scene.add(backPlinth);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(24, 6.4, 0.8), wallMat);
    backWall.position.set(0, 4.2, WORLD_CONFIG.wallZ - 0.15);
    backWall.receiveShadow = true;
    backWall.castShadow = true;
    scene.add(backWall);

    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.48, 1.25), darkWoodMat);
    backTrim.position.set(0, 7.62, WORLD_CONFIG.wallZ - 0.1);
    backTrim.castShadow = true;
    backTrim.receiveShadow = true;
    scene.add(backTrim);

    // Gian xa go mai ho (Pergola) dua ra phia truoc cho bong nang soc dep mat
    for (let bx = -10.5; bx <= 10.5; bx += 3.0) {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 3.6), darkWoodMat);
        rafter.position.set(bx, 7.62, WORLD_CONFIG.wallZ + 1.3);
        rafter.castShadow = true;
        scene.add(rafter);
    }
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.32, 0.34), planksMat);
    frontBeam.position.set(0, 7.45, WORLD_CONFIG.wallZ + 2.85);
    frontBeam.castShadow = true;
    scene.add(frontBeam);

    // Tuong lung bao 3 mat + mu tuong go soi
    const lowWallH = 1.45;
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.85, lowWallH, 22), lowWallMat);
    leftWall.position.set(-12, lowWallH / 2, 1);
    leftWall.receiveShadow = true; leftWall.castShadow = true;

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.85, lowWallH, 22), lowWallMat);
    rightWall.position.set(12, lowWallH / 2, 1);
    rightWall.receiveShadow = true; rightWall.castShadow = true;

    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(24.8, lowWallH, 0.85), lowWallMat);
    frontWall.position.set(0, lowWallH / 2, 11.6);
    frontWall.receiveShadow = true; frontWall.castShadow = true;

    const capL = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 22.2), planksMat);
    capL.position.set(-12, lowWallH + 0.09, 1);
    const capR = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 22.2), planksMat);
    capR.position.set(12, lowWallH + 0.09, 1);
    const capF = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.18, 1.05), planksMat);
    capF.position.set(0, lowWallH + 0.09, 11.6);
    scene.add(leftWall, rightWall, frontWall, capL, capR, capF);

    const propMeshes = [];
    function addPropMeshes(obj) {
        obj.traverse((child) => {
            if (child.isMesh) propMeshes.push(child);
        });
    }

    // 4 Cot tru go soi (Oak Log) co de da cuoi
    const pillarPositions = [[-11.8, -9.5], [11.8, -9.5], [-11.8, 11.4], [11.8, 11.4]];
    for (const [px, pz] of pillarPositions) {
        const pillarH = pz < 0 ? 7.8 : 2.8;
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 1.3), cobbleMat);
        base.position.set(px, 0.35, pz);
        base.castShadow = true; base.receiveShadow = true;

        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.05, pillarH, 1.05), logMat);
        pillar.position.set(px, pillarH / 2, pz);
        pillar.castShadow = true; pillar.receiveShadow = true;

        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.24, 1.28), darkWoodMat);
        cap.position.set(px, pillarH + 0.12, pz);
        cap.castShadow = true;

        scene.add(base, pillar, cap);
        propMeshes.push(base, pillar, cap);
    }

    // 6. Den long Lantern + 2 PointLight vang am (tiet kiem GPU, anh sang cuc co chieu sau)
    const flameSparks = [];
    const lanternPositions = [
        [-10.4, 6.65, -8.3],
        [-5.35, 6.65, -8.3],
        [ 2.65, 6.65, -8.3],
        [ 8.65, 6.65, -8.3],
    ];
    for (const [lx, ly, lz] of lanternPositions) {
        scene.add(createHangingLantern(lx, ly, lz, lanternMat, ironMat, flameSparks));
    }
    for (const sp of flameSparks) scene.add(sp.mesh);

    const warmLightLeft = new THREE.PointLight(0xffb85c, 4.5, 14, 1.6);
    warmLightLeft.position.set(-5.35, 6.1, -7.8);
    const warmLightRight = new THREE.PointLight(0xffb85c, 4.5, 14, 1.6);
    warmLightRight.position.set(2.65, 6.1, -7.8);
    scene.add(warmLightLeft, warmLightRight);

    // 7. HE THONG TRANG TRI MINECRAFT + COLLIDER LEO TREO (PARKOUR)
    const colliders = [];
    function addBoxCollider(cx, cy, cz, w, h, d) {
        colliders.push({
            minX: cx - w / 2, maxX: cx + w / 2,
            minY: cy - h / 2, maxY: cy + h / 2,
            minZ: cz - d / 2, maxZ: cz + d / 2,
        });
    }
    function addSolidBlock(w, h, d, cx, cy, cz, mat) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(cx, cy, cz);
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        addBoxCollider(cx, cy, cz, w, h, d);
        propMeshes.push(m);
        return m;
    }

    // 7A. Ke sach bac thang 3 tang o 2 ben (co the nhay leo len noc 3m!)
    const shelfMatList = [
        new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.85 }),
        planksMat,
        planksMat,
        new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ map: shelfTex, roughness: 0.85 }),
    ];
    const shelfCoords = [
        // Ben trai: bac 1 (z=-3.9) -> bac 2 (z=-4.9) -> bac 3 (z=-5.9)
        [-10.8, 0.5, -3.9],
        [-10.8, 0.5, -4.9], [-10.8, 1.5, -4.9],
        [-10.8, 0.5, -5.9], [-10.8, 1.5, -5.9], [-10.8, 2.5, -5.9],
        // Ben phai: bac thang doi xung
        [ 10.8, 0.5, -3.9],
        [ 10.8, 0.5, -4.9], [ 10.8, 1.5, -4.9],
        [ 10.8, 0.5, -5.9], [ 10.8, 1.5, -5.9], [ 10.8, 2.5, -5.9],
    ];
    for (const [sx, sy, sz] of shelfCoords) {
        addSolidBlock(1.0, 1.0, 1.0, sx, sy, sz, shelfMatList);
    }

    // 7B. Ban che tao (Crafting Table) + Ruong go (Chest) ben trai
    const craftTex = createCraftingTableTextures();
    const craftMats = [
        new THREE.MeshStandardMaterial({ map: craftTex.side, roughness: 0.84 }),
        new THREE.MeshStandardMaterial({ map: craftTex.side, roughness: 0.84 }),
        new THREE.MeshStandardMaterial({ map: craftTex.top,  roughness: 0.82 }),
        planksMat,
        new THREE.MeshStandardMaterial({ map: craftTex.side, roughness: 0.84 }),
        new THREE.MeshStandardMaterial({ map: craftTex.side, roughness: 0.84 }),
    ];
    addSolidBlock(1.0, 1.0, 1.0, -10.8, 0.5, -2.7, craftMats);

    const chestTex = createChestTextures();
    const chestSideMat = new THREE.MeshStandardMaterial({ map: chestTex.side, roughness: 0.8 });
    const chestFrontMat = new THREE.MeshStandardMaterial({ map: chestTex.front, roughness: 0.8 });
    const chestMats = [chestFrontMat, chestSideMat, chestSideMat, chestSideMat, chestSideMat, chestSideMat];
    addSolidBlock(0.9, 0.86, 0.9, -10.8, 0.43, -1.5, chestMats);

    // 7C. 2 Be doc sach (Lectern) co collider dung len duoc
    const lecternR = createLectern(9.2, -4.5, -Math.PI * 0.42, planksMat, darkWoodMat);
    scene.add(lecternR);
    addPropMeshes(lecternR);
    addBoxCollider(9.2, 0.55, -4.5, 0.85, 1.1, 0.85);
    const lecternL = createLectern(-9.2, -4.5, Math.PI * 0.42, planksMat, darkWoodMat);
    scene.add(lecternL);
    addPropMeshes(lecternL);
    addBoxCollider(-9.2, 0.55, -4.5, 0.85, 1.1, 0.85);

    // 7D. Ghe go dai (Oak Bench) ben trai & Ban pha mau ben phai
    // Ghe go: mat ghe cao 0.52m, de buoc/nhay len
    addSolidBlock(0.95, 0.16, 2.8, -10.3, 0.44, 2.2, planksMat);
    const benchLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.24), darkWoodMat);
    benchLeg1.position.set(-10.3, 0.18, 1.15);
    const benchLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.36, 0.24), darkWoodMat);
    benchLeg2.position.set(-10.3, 0.18, 3.25);
    benchLeg1.castShadow = benchLeg2.castShadow = true;
    scene.add(benchLeg1, benchLeg2);

    // Ban pha mau ben phai (1.1 x 0.95 x 2.2) + lo son mini phia tren
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 2.2), planksMat);
    tableTop.position.set(10.6, 0.87, -0.5);
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    scene.add(tableTop);
    propMeshes.push(tableTop);
    addBoxCollider(10.6, 0.475, -0.5, 1.1, 0.95, 2.2);
    for (const lz of [-1.4, 0.4]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.79, 0.2), darkWoodMat);
        leg.position.set(10.6, 0.395, lz);
        leg.castShadow = true;
        scene.add(leg);
    }
    const jarColors = [0xe63946, 0x2ec4b6, 0xffd166, 0x8b5cf6];
    jarColors.forEach((hex, idx) => {
        const jar = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.26, 0.22),
            new THREE.MeshStandardMaterial({ color: hex, roughness: 0.35 })
        );
        jar.position.set(10.55 + (idx % 2) * 0.14 - 0.07, 1.08, -1.1 + idx * 0.42);
        jar.castShadow = true;
        scene.add(jar);
    });

    // 7E. Thung go (Barrels) xep bac parkour o goc trai-sau (z = 7.4..9.6)
    const barrelTex = createBarrelTextures();
    const barrelSideMat = new THREE.MeshStandardMaterial({ map: barrelTex.side, roughness: 0.86 });
    const barrelTopMat = new THREE.MeshStandardMaterial({ map: barrelTex.top, roughness: 0.84 });
    const barrelMats = [barrelSideMat, barrelSideMat, barrelTopMat, barrelTopMat, barrelSideMat, barrelSideMat];
    addSolidBlock(1.0, 1.0, 1.0, -10.5, 0.5, 7.6, barrelMats);
    addSolidBlock(1.0, 1.0, 1.0, -10.5, 0.5, 8.7, barrelMats);
    addSolidBlock(1.0, 1.0, 1.0, -10.5, 1.5, 8.7, barrelMats);
    addSolidBlock(1.0, 1.0, 1.0,  -9.4, 0.5, 9.6, barrelMats);
    addSolidBlock(1.0, 1.0, 1.0,  -9.4, 1.5, 9.6, barrelMats);
    addSolidBlock(1.0, 1.0, 1.0,  -9.4, 2.5, 9.6, barrelMats);

    // 7F. Thap khoi Len 5 mau (Wool Parkour Tower) o goc phai-sau (leo len cao 3m!)
    const woolHexes = ['#d93b3b', '#3aa84d', '#3477d9', '#e8c435', '#8a4bc7'];
    const woolMats = woolHexes.map((hex, i) => new THREE.MeshStandardMaterial({
        map: createWoolTexture(hex, 850 + i),
        roughness: 0.94,
    }));
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 0.5, 5.4, woolMats[0]);
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 0.5, 6.5, woolMats[1]);
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 1.5, 6.5, woolMats[2]);
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 0.5, 7.6, woolMats[3]);
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 1.5, 7.6, woolMats[4]);
    addSolidBlock(1.0, 1.0, 1.0, 10.5, 2.5, 7.6, woolMats[1]);
    // Khoi vang thuong cho nguoi leo len dinh thap!
    addSolidBlock(0.95, 0.95, 0.95, 9.4, 0.475, 8.9, barrelMats);
    addSolidBlock(0.95, 0.95, 0.95, 9.4, 1.425, 8.9, barrelMats);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf7c948, roughness: 0.32, metalness: 0.55 });
    addSolidBlock(0.85, 0.85, 0.85, 9.4, 2.325, 8.9, goldMat);

    // 7G. Tuong Creeper Mini trang tri tren be da cuoi goc trai-sau
    addSolidBlock(1.2, 0.7, 1.2, -7.2, 0.35, 9.5, cobbleMat);
    const creeperGreen = new THREE.MeshStandardMaterial({ map: createWoolTexture('#47a83c', 891), roughness: 0.9 });
    const creeperFaceMat = new THREE.MeshStandardMaterial({ color: 0x171c15, roughness: 0.9 });
    addSolidBlock(0.65, 0.95, 0.5, -7.2, 1.18, 9.5, creeperGreen);
    const cHead = addSolidBlock(0.68, 0.68, 0.68, -7.2, 1.98, 9.5, creeperGreen);
    // Mat Creeper huong vao trong san (-Z)
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.04), creeperFaceMat);
    eyeL.position.set(-0.15, 0.08, -0.35);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.15;
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.04), creeperFaceMat);
    mouth.position.set(0, -0.11, -0.35);
    cHead.add(eyeL, eyeR, mouth);

    // 7H. 2 Chau cay & hoa tren be go o 2 ben san (khong chan tam ngam tranh)
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9c5534, roughness: 0.88 });
    const potCoords = [[-10.6, 5.2], [10.6, 2.4]];
    for (const [px, pz] of potCoords) {
        addSolidBlock(0.9, 0.72, 0.9, px, 0.36, pz, cobbleMat);
        const pot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.46), potMat);
        pot.position.set(px, 0.93, pz);
        pot.castShadow = true;
        const bush = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), leavesMat);
        bush.position.set(px, 1.5, pz);
        bush.castShadow = true;
        scene.add(pot, bush);
        propMeshes.push(pot, bush);
        addBoxCollider(px, 1.3, pz, 0.76, 1.15, 0.76);
    }

    // 7I. 2 Cot den da cuoi co den long phat sang am o phia sau san
    const postCoords = [[-5.0, 9.9], [5.0, 9.9]];
    for (const [px, pz] of postCoords) {
        addSolidBlock(0.9, 0.75, 0.9, px, 0.375, pz, cobbleMat);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.32), darkWoodMat);
        post.position.set(px, 1.52, pz);
        post.castShadow = true;
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), lanternMat);
        lamp.position.set(px, 2.52, pz);
        scene.add(post, lamp);
        propMeshes.push(post, lamp);
        addBoxCollider(px, 1.75, pz, 0.45, 2.0, 0.45);
    }

    // 8. BANG KY LUC 3D (Ben trai)
    const hf = WORLD_CONFIG.highscoreFrame;
    const hsFrameGroup = new THREE.Group();
    hsFrameGroup.position.set(hf.x, hf.y, hf.z);
    hsFrameGroup.add(createWoodFrame(hf.width, hf.height, planksMat, darkWoodMat, 0.24, 0.20));

    const hsBoardMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(hf.width, hf.height),
        new THREE.MeshBasicMaterial({ map: highscoreManager.boardTexture })
    );
    hsBoardMesh.name = 'HighscoreBoard';
    hsBoardMesh.position.z = 0.02;
    hsFrameGroup.add(hsBoardMesh);

    const hsSign = createSignPlaque('BẢNG KỶ LỤC', 3.3, 0.48, darkWoodMat);
    hsSign.mesh.position.set(0, hf.height / 2 + 0.56, 0.05);
    hsFrameGroup.add(hsSign.mesh);
    scene.add(hsFrameGroup);
    addPropMeshes(hsFrameGroup);

    // 9. KHUNG TRANH CHINH (Giua)
    const mf = WORLD_CONFIG.mainFrame;
    const mainFrameGroup = new THREE.Group();
    mainFrameGroup.position.set(mf.x, mf.y, mf.z);
    mainFrameGroup.add(createWoodFrame(mf.width, mf.height, planksMat, darkWoodMat, 0.32, 0.28));

    const mainCanvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(mf.width, mf.height),
        new THREE.MeshBasicMaterial({ map: canvasBoard.mainTexture })
    );
    mainCanvasMesh.name = 'MainPaintingCanvas';
    mainCanvasMesh.position.z = 0.02;
    mainFrameGroup.add(mainCanvasMesh);

    const mainSign = createSignPlaque('KHUNG TRANH CHÍNH', 4.4, 0.54, darkWoodMat);
    mainSign.mesh.position.set(0, mf.height / 2 + 0.66, 0.05);
    mainFrameGroup.add(mainSign.mesh);
    scene.add(mainFrameGroup);
    addPropMeshes(mainFrameGroup);

    // 10. KHUNG ANH MAU REFERENCE (Ben phai)
    const rf = WORLD_CONFIG.refFrame;
    const refFrameGroup = new THREE.Group();
    refFrameGroup.position.set(rf.x, rf.y, rf.z);
    refFrameGroup.add(createWoodFrame(rf.width, rf.height, planksMat, darkWoodMat, 0.24, 0.20));

    const refCanvasMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(rf.width, rf.height),
        new THREE.MeshBasicMaterial({ map: canvasBoard.refTexture })
    );
    refCanvasMesh.name = 'ReferencePaintingCanvas';
    refCanvasMesh.position.z = 0.02;
    refFrameGroup.add(refCanvasMesh);

    const refSign = createSignPlaque('ẢNH MẪU', 3.1, 0.48, darkWoodMat);
    refSign.mesh.position.set(0, rf.height / 2 + 0.56, 0.05);
    refFrameGroup.add(refSign.mesh);
    scene.add(refFrameGroup);
    addPropMeshes(refFrameGroup);

    // Tham len do-vang goi y vi tri dung ngam ban (thay cho vach vang troi)
    const carpetOuter = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 0.04, 1.15),
        new THREE.MeshStandardMaterial({ color: 0x9e322b, roughness: 0.95 })
    );
    carpetOuter.position.set(WORLD_CONFIG.mainFrame.x, 0.02, -1.5);
    carpetOuter.receiveShadow = true;
    const carpetInner = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 0.045, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xe6b83e, roughness: 0.95 })
    );
    carpetInner.position.set(WORLD_CONFIG.mainFrame.x, 0.022, -1.5);
    carpetInner.receiveShadow = true;
    scene.add(carpetOuter, carpetInner);

    // 6 Xo son trang tri doc chan tuong (co collider nho, khong di xuyen qua!)
    PAINT_PALETTE.forEach((p, idx) => {
        const bx = -4.2 + idx * 0.92;
        const bz = -8.2;
        const bucket = createPaintBucket(bx, bz, p.hex, ironMat);
        scene.add(bucket);
        addPropMeshes(bucket);
        addBoxCollider(bx, 0.315, bz, 0.60, 0.63, 0.60);
    });

    // 11. Canh quan cay soi & hoa voxel ngoai san
    populateOutdoorScenery(scene, logMat, leavesMat);

    // 12. May khoi Minecraft 2 tang
    const clouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 1.0,
        emissive: 0xdcecff,
        emissiveIntensity: 0.25,
    });
    const cloudSpecs = [
        [-22, 16, -24, 7.5, 1.1, 3.6],
        [  2, 18, -28, 9.5, 1.2, 4.4],
        [ 22, 15, -16, 6.5, 1.0, 3.2],
        [-14, 17,   8, 8.0, 1.1, 3.8],
        [ 14, 19,  16, 7.0, 1.0, 3.4],
        [ -2, 21, -10, 6.0, 0.9, 2.8],
    ];
    for (const [cx, cy, cz, w, h, d] of cloudSpecs) {
        const cloud = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cloudMat);
        cloud.position.set(cx, cy, cz);
        scene.add(cloud);
        clouds.push(cloud);
    }

    const collidableEnv = [backWall, backPlinth, floor, leftWall, rightWall, frontWall, ...propMeshes];

    let worldTime = 0;
    return {
        mainCanvasMesh,
        collidableEnv,
        colliders,
        setSignLanguage(t) {
            hsSign.setText(t.signHighscore);
            mainSign.setText(t.signMainCanvas);
            refSign.setText(t.signReference);
        },
        update(dt) {
            worldTime += dt;
            for (const c of clouds) {
                c.position.x += dt * 0.45;
                if (c.position.x > 42) c.position.x = -42;
            }
            // Dom lua bay nhe quanh den long + anh sang am nhap nhe
            for (const sp of flameSparks) {
                const cyc = (((worldTime * 0.8 + sp.phase) % 1) + 1) % 1;
                sp.mesh.position.x = sp.baseX + Math.sin(worldTime * 3 + sp.phase) * 0.08;
                sp.mesh.position.y = sp.baseY + cyc * 0.55;
                sp.mesh.scale.setScalar(Math.max(0.2, 1 - cyc));
            }
            const flicker = 4.3 + Math.sin(worldTime * 7.5) * 0.28 + Math.sin(worldTime * 13.1) * 0.14;
            warmLightLeft.intensity = flicker;
            warmLightRight.intensity = flicker;
        },
    };
}
