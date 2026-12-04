// ============================================================================
// PLAYER.JS - Nhan vat 3D kieu Minecraft + 3 loai vat pham cam tay:
//   - Sung Son (o 1-6) | But Bien Bresenham (o 7) | Quyen Sach 3D (o 8, 9)
// ============================================================================

import * as THREE from 'three';
import { PAINT_PALETTE, PLAYER_CONFIG, WORLD_CONFIG } from './config.js';

// 1. Sung son voxel (dung chung 3rd-person & 1st-person)
export function createPaintGunModel(initialHex) {
    const gun = new THREE.Group();

    const bodyMat   = new THREE.MeshStandardMaterial({ color: 0x343d4f, roughness: 0.72, metalness: 0.25 });
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x76859e, roughness: 0.45, metalness: 0.55 });
    const gripMat   = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.85, metalness: 0.1 });
    const tankMat   = new THREE.MeshStandardMaterial({ color: initialHex, roughness: 0.35, metalness: 0.08 });
    const capMat    = new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.6, metalness: 0.3 });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.44), bodyMat);
    receiver.position.set(0, 0, -0.18);
    receiver.castShadow = true;

    const sight = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.12), capMat);
    sight.position.set(0, 0.09, -0.34);

    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.34), barrelMat);
    barrel.position.set(0, 0.02, -0.52);
    barrel.castShadow = true;

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.06), tankMat);
    tip.position.set(0, 0.02, -0.69);

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.12), gripMat);
    grip.position.set(0, -0.14, -0.05);
    grip.rotation.x = 0.2;

    const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.22), tankMat);
    hopper.position.set(0, 0.15, -0.20);
    hopper.castShadow = true;

    const hopperCap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.14), capMat);
    hopperCap.position.set(0, 0.24, -0.20);

    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0.02, -0.75);

    gun.add(receiver, sight, barrel, tip, grip, hopper, hopperCap, muzzlePoint);

    return {
        group: gun,
        muzzlePoint,
        setPaintColor(hex) {
            tankMat.color.set(hex);
        },
    };
}

// 2. But ve bien Bresenham (But long / But muc voxel)
export function createBresenhamPenModel() {
    const pen = new THREE.Group();

    const woodMat    = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 });
    const nibMat     = new THREE.MeshStandardMaterial({ color: 0x8899b0, roughness: 0.35, metalness: 0.7 });
    const inkMat     = new THREE.MeshStandardMaterial({ color: 0x142346, roughness: 0.3 });
    const featherMat = new THREE.MeshStandardMaterial({ color: 0xffa042, roughness: 0.65 });
    const tipFMat    = new THREE.MeshStandardMaterial({ color: 0xfff5db, roughness: 0.6 });

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.44), woodMat);
    shaft.position.set(0, 0, -0.22);
    shaft.castShadow = true;

    const nib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.11), nibMat);
    nib.position.set(0, 0, -0.49);

    const ink = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.05), inkMat);
    ink.position.set(0, 0, -0.56);

    const plume1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.22), featherMat);
    plume1.position.set(0, 0.04, 0.02);
    plume1.rotation.x = 0.22;

    const plume2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.03, 0.15), tipFMat);
    plume2.position.set(0, 0.07, 0.11);
    plume2.rotation.x = 0.25;

    pen.add(shaft, nib, ink, plume1, plume2);
    return pen;
}

// 3. Quyen sach voxel 3D kieu Minecraft (dung cho Slot 8 & Slot 9)
export function createBookModel(coverHex = '#2e6ec4', accentHex = '#facc4b') {
    const book = new THREE.Group();

    const coverMat  = new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.72 });
    const spineMat  = new THREE.MeshStandardMaterial({ color: coverHex, roughness: 0.85 });
    spineMat.color.multiplyScalar(0.65);
    const pagesMat  = new THREE.MeshStandardMaterial({ color: 0xf4e7c6, roughness: 0.9 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4, metalness: 0.35 });

    // Ruot giay
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.31), pagesMat);
    pages.castShadow = true;

    // Bia tren & bia duoi
    const topCover = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.018, 0.34), coverMat);
    topCover.position.y = 0.038;
    topCover.castShadow = true;

    const botCover = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.018, 0.34), coverMat);
    botCover.position.y = -0.038;

    // Gay sach ben trai
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.094, 0.34), spineMat);
    spine.position.x = -0.125;

    // Huy hieu vang tren bia
    const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.08), accentMat);
    emblem.position.set(0.01, 0.05, 0);

    // Dai danh dau trang
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.08), accentMat);
    ribbon.position.set(0.04, 0, 0.18);

    book.add(pages, topCover, botCover, spine, emblem, ribbon);
    return {
        group: book,
        setColors(newCoverHex, newAccentHex) {
            coverMat.color.set(newCoverHex);
            spineMat.color.set(newCoverHex).multiplyScalar(0.65);
            accentMat.color.set(newAccentHex);
        },
    };
}

// Texture mat nhan vat Minecraft 16x16
function createFaceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f2c19b';
    ctx.fillRect(0, 0, 16, 16);

    ctx.fillStyle = '#3a2618';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillRect(0, 4, 2, 2);
    ctx.fillRect(14, 4, 2, 2);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 7, 3, 2);
    ctx.fillRect(10, 7, 3, 2);
    ctx.fillStyle = '#254a8a';
    ctx.fillRect(4, 7, 2, 2);
    ctx.fillRect(10, 7, 2, 2);

    ctx.fillStyle = '#d99e77';
    ctx.fillRect(7, 9, 2, 2);
    ctx.fillStyle = '#7a4434';
    ctx.fillRect(6, 12, 4, 1);

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

export class Player {
    constructor(scene) {
        this.position = new THREE.Vector3(
            PLAYER_CONFIG.spawnX,
            PLAYER_CONFIG.spawnY,
            PLAYER_CONFIG.spawnZ
        );
        this.velocityY = 0;
        this.isGrounded = true;
        this.yaw = 0;
        this.pitch = 0;

        this.walkCycle = 0;
        this.recoilTimer = 0;
        this.colorIndex = 0;
        this.heldKind = 'PAINT'; // 'PAINT' | 'PEN' | 'LEVEL_BOOK' | 'GUIDE_BOOK'

        this._forward = new THREE.Vector3();
        this._right = new THREE.Vector3();
        this._moveDir = new THREE.Vector3();

        this.root = new THREE.Group();
        this.root.position.copy(this.position);

        this._buildVoxelCharacter();
        scene.add(this.root);
    }

    _buildVoxelCharacter() {
        const skinMat  = new THREE.MeshStandardMaterial({ color: 0xf2c19b, roughness: 0.85 });
        const hairMat  = new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.9 });
        const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2d8cff, roughness: 0.8 });
        const pantsMat = new THREE.MeshStandardMaterial({ color: 0x33415c, roughness: 0.85 });
        const shoeMat  = new THREE.MeshStandardMaterial({ color: 0x1f2430, roughness: 0.9 });

        // 1. Chan
        this.leftLegPivot = new THREE.Group();
        this.leftLegPivot.position.set(-0.14, 0.72, 0);
        const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.26), pantsMat);
        leftLeg.position.y = -0.36;
        leftLeg.castShadow = true;
        const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.29), shoeMat);
        leftShoe.position.set(0, -0.65, -0.01);
        this.leftLegPivot.add(leftLeg, leftShoe);

        this.rightLegPivot = new THREE.Group();
        this.rightLegPivot.position.set(0.14, 0.72, 0);
        const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, 0.26), pantsMat);
        rightLeg.position.y = -0.36;
        rightLeg.castShadow = true;
        const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 0.29), shoeMat);
        rightShoe.position.set(0, -0.65, -0.01);
        this.rightLegPivot.add(rightLeg, rightShoe);

        // 2. Than + Balo son
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.70, 0.30), shirtMat);
        torso.position.y = 1.07;
        torso.castShadow = true;

        this.backpackMat = new THREE.MeshStandardMaterial({ color: PAINT_PALETTE[0].hex, roughness: 0.55 });
        const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), this.backpackMat);
        backpack.position.set(0, 1.10, 0.22);
        backpack.castShadow = true;

        // 3. Dau
        this.headPivot = new THREE.Group();
        this.headPivot.position.set(0, 1.42, 0);
        const faceTex = createFaceTexture();
        const headMaterials = [
            hairMat, hairMat, hairMat, skinMat, hairMat,
            new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.85 }),
        ];
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), headMaterials);
        head.position.y = 0.24;
        head.castShadow = true;
        this.headPivot.add(head);

        // 4. Tay trai
        this.leftArmPivot = new THREE.Group();
        this.leftArmPivot.position.set(-0.39, 1.38, 0);
        const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.24), shirtMat);
        leftSleeve.position.y = -0.13;
        leftSleeve.castShadow = true;
        const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.42, 0.22), skinMat);
        leftForearm.position.y = -0.45;
        leftForearm.castShadow = true;
        this.leftArmPivot.add(leftSleeve, leftForearm);

        // 5. Tay phai cam vat pham (Sung son / But / Sach)
        this.rightArmPivot = new THREE.Group();
        this.rightArmPivot.position.set(0.39, 1.38, 0);
        const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.24), shirtMat);
        rightSleeve.position.y = -0.13;
        rightSleeve.castShadow = true;
        const rightForearm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.42, 0.22), skinMat);
        rightForearm.position.y = -0.45;
        rightForearm.castShadow = true;

        this.gun = createPaintGunModel(PAINT_PALETTE[0].hex);
        this.gun.group.position.set(0, -0.58, -0.05);
        this.gun.group.rotation.x = -Math.PI / 2;

        this.penMesh = createBresenhamPenModel();
        this.penMesh.position.set(0, -0.58, -0.05);
        this.penMesh.rotation.x = -Math.PI / 2;
        this.penMesh.visible = false;

        this.bookModel = createBookModel('#2e6ec4', '#facc4b');
        this.bookModel.group.position.set(-0.04, -0.58, -0.12);
        this.bookModel.group.rotation.set(-Math.PI / 2 + 0.35, 0.25, 0.12);
        this.bookModel.group.visible = false;

        this.rightArmPivot.add(
            rightSleeve,
            rightForearm,
            this.gun.group,
            this.penMesh,
            this.bookModel.group
        );

        this.root.add(
            this.leftLegPivot,
            this.rightLegPivot,
            torso,
            backpack,
            this.headPivot,
            this.leftArmPivot,
            this.rightArmPivot
        );
    }

    setColorIndex(idx) {
        this.colorIndex = idx;
        const hex = PAINT_PALETTE[idx].hex;
        this.gun.setPaintColor(hex);
        this.backpackMat.color.set(hex);
    }

    setHeldSlot(slot, paintEntry = null) {
        this.heldKind = slot.kind;
        const isPaint = slot.kind === 'PAINT';
        const isPen = slot.kind === 'PEN';
        const isBook = slot.kind === 'LEVEL_BOOK' || slot.kind === 'GUIDE_BOOK';

        this.gun.group.visible = isPaint;
        this.penMesh.visible = isPen;
        this.bookModel.group.visible = isBook;

        if (isPaint && paintEntry) {
            this.setColorIndex(slot.paintIndex);
        } else if (isBook) {
            this.bookModel.setColors(slot.hex, slot.accentHex || '#facc4b');
        }
    }

    triggerRecoil() {
        this.recoilTimer = 0.14;
    }

    setVisible(visible) {
        this.root.visible = visible;
    }

    getEyePosition(out = new THREE.Vector3()) {
        return out.set(this.position.x, this.position.y + PLAYER_CONFIG.eyeHeight, this.position.z);
    }

    getForwardHorizontal(out = new THREE.Vector3()) {
        return out.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    }

    getRightHorizontal(out = new THREE.Vector3()) {
        return out.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    }

    _hasOverlap(x, y, z, r, h, colliders, ignore) {
        const eps = 0.002;
        for (const c of colliders) {
            if (c === ignore) continue;
            if (x + r <= c.minX + eps || x - r >= c.maxX - eps) continue;
            if (z + r <= c.minZ + eps || z - r >= c.maxZ - eps) continue;
            if (y + h <= c.minY + eps || y >= c.maxY - eps) continue;
            return true;
        }
        return false;
    }

    update(dt, input, isAiming, colliders = []) {
        const forward = this.getForwardHorizontal(this._forward);
        const right = this.getRightHorizontal(this._right);
        const moveDir = this._moveDir.set(0, 0, 0);

        if (input.forward)  moveDir.add(forward);
        if (input.backward) moveDir.sub(forward);
        if (input.right)    moveDir.add(right);
        if (input.left)     moveDir.sub(right);

        const r = PLAYER_CONFIG.radius;
        const playerH = 1.82;
        const stepUpMax = 0.34;
        const eps = 0.002;

        const isMoving = moveDir.lengthSq() > 0.0001;
        if (isMoving) {
            moveDir.normalize();
            const speed = isAiming ? PLAYER_CONFIG.aimWalkSpeed : PLAYER_CONFIG.walkSpeed;
            const dx = moveDir.x * speed * dt;
            const dz = moveDir.z * speed * dt;

            // 1. Di chuyen & xu ly va cham truc X (co auto step-up bac thap <= 0.34m)
            this.position.x += dx;
            for (const c of colliders) {
                if (this.position.z + r <= c.minZ + eps || this.position.z - r >= c.maxZ - eps) continue;
                if (this.position.y + playerH <= c.minY + eps || this.position.y >= c.maxY - eps) continue;
                if (this.position.x + r > c.minX && this.position.x - r < c.maxX) {
                    const stepHeight = c.maxY - this.position.y;
                    if (
                        this.isGrounded &&
                        stepHeight > 0 &&
                        stepHeight <= stepUpMax &&
                        !this._hasOverlap(this.position.x, c.maxY, this.position.z, r, playerH, colliders, c)
                    ) {
                        this.position.y = c.maxY;
                    } else if (dx > 0) {
                        this.position.x = c.minX - r;
                    } else if (dx < 0) {
                        this.position.x = c.maxX + r;
                    }
                }
            }

            // 2. Di chuyen & xu ly va cham truc Z
            this.position.z += dz;
            for (const c of colliders) {
                if (this.position.x + r <= c.minX + eps || this.position.x - r >= c.maxX - eps) continue;
                if (this.position.y + playerH <= c.minY + eps || this.position.y >= c.maxY - eps) continue;
                if (this.position.z + r > c.minZ && this.position.z - r < c.maxZ) {
                    const stepHeight = c.maxY - this.position.y;
                    if (
                        this.isGrounded &&
                        stepHeight > 0 &&
                        stepHeight <= stepUpMax &&
                        !this._hasOverlap(this.position.x, c.maxY, this.position.z, r, playerH, colliders, c)
                    ) {
                        this.position.y = c.maxY;
                    } else if (dz > 0) {
                        this.position.z = c.minZ - r;
                    } else if (dz < 0) {
                        this.position.z = c.maxZ + r;
                    }
                }
            }
        }

        // 3. Nhay, trong luc & dap len noc vat the / coc dau (truc Y)
        if (input.jump && this.isGrounded) {
            this.velocityY = PLAYER_CONFIG.jumpVelocity;
            this.isGrounded = false;
        }
        const prevY = this.position.y;
        this.velocityY -= PLAYER_CONFIG.gravity * dt;
        this.position.y += this.velocityY * dt;

        let grounded = false;
        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocityY = 0;
            grounded = true;
        }

        for (const c of colliders) {
            if (this.position.x + r <= c.minX + eps || this.position.x - r >= c.maxX - eps) continue;
            if (this.position.z + r <= c.minZ + eps || this.position.z - r >= c.maxZ - eps) continue;

            if (this.velocityY <= 0 && prevY >= c.maxY - 0.14 && this.position.y <= c.maxY) {
                this.position.y = c.maxY;
                this.velocityY = 0;
                grounded = true;
            } else if (this.velocityY > 0 && prevY + playerH <= c.minY + 0.14 && this.position.y + playerH >= c.minY) {
                this.position.y = c.minY - playerH;
                this.velocityY = 0;
            }
        }
        this.isGrounded = grounded;

        const limitX = WORLD_CONFIG.halfWidth - r;
        this.position.x = THREE.MathUtils.clamp(this.position.x, -limitX, limitX);
        this.position.z = THREE.MathUtils.clamp(
            this.position.z,
            WORLD_CONFIG.minZ + r,
            WORLD_CONFIG.maxZ - r
        );

        this.root.position.copy(this.position);
        this.root.rotation.y = this.yaw;
        this.headPivot.rotation.x = this.pitch * 0.75;

        if (isMoving && this.isGrounded) {
            this.walkCycle += dt * (isAiming ? 6.5 : 10.5);
            const swing = Math.sin(this.walkCycle) * (isAiming ? 0.35 : 0.65);
            this.leftLegPivot.rotation.x = swing;
            this.rightLegPivot.rotation.x = -swing;
            this.leftArmPivot.rotation.x = -swing * 0.8;
        } else {
            this.leftLegPivot.rotation.x = THREE.MathUtils.lerp(this.leftLegPivot.rotation.x, 0, dt * 10);
            this.rightLegPivot.rotation.x = THREE.MathUtils.lerp(this.rightLegPivot.rotation.x, 0, dt * 10);
            this.leftArmPivot.rotation.x = THREE.MathUtils.lerp(this.leftArmPivot.rotation.x, 0, dt * 10);
        }

        if (this.recoilTimer > 0) {
            this.recoilTimer = Math.max(0, this.recoilTimer - dt);
        }
        const recoilKick = (this.recoilTimer / 0.14) * 0.22;
        const isBook = this.heldKind === 'LEVEL_BOOK' || this.heldKind === 'GUIDE_BOOK';
        const baseArmX = isBook ? Math.PI * 0.36 : Math.PI / 2;
        this.rightArmPivot.rotation.x = baseArmX + this.pitch * (isBook ? 0.45 : 1) + recoilKick;
    }
}
