// ============================================================================
// PLAYER.JS - Nhan vat 3D kieu Minecraft + Sung son doi mau + Di chuyen WASD
// ============================================================================

import * as THREE from 'three';
import { PAINT_PALETTE, PLAYER_CONFIG, WORLD_CONFIG } from './config.js';

// Tao khau sung son voxel (dung chung cho ca 3rd-person va 1st-person viewmodel)
export function createPaintGunModel(initialHex) {
    const gun = new THREE.Group();

    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x2c3445 });
    const barrelMat = new THREE.MeshLambertMaterial({ color: 0x62708a });
    const gripMat = new THREE.MeshLambertMaterial({ color: 0x1a1f2b });
    const tankMat = new THREE.MeshLambertMaterial({ color: initialHex });

    // Than sung
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.44), bodyMat);
    receiver.position.set(0, 0, -0.18);
    receiver.castShadow = true;

    // Nong sung (chiu ve -Z)
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.34), barrelMat);
    barrel.position.set(0, 0.02, -0.52);
    barrel.castShadow = true;

    // Dau nong sung co vien mau son
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.06), tankMat);
    tip.position.set(0, 0.02, -0.69);

    // Tay cam
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.20, 0.12), gripMat);
    grip.position.set(0, -0.14, -0.05);
    grip.rotation.x = 0.2;

    // Binh chua son tren lung sung (doi mau khi bam phim 1-5)
    const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.22), tankMat);
    hopper.position.set(0, 0.15, -0.20);
    hopper.castShadow = true;

    // Diem mui nong de sau nay ban dan son 3D ra dung vi tri
    const muzzlePoint = new THREE.Object3D();
    muzzlePoint.position.set(0, 0.02, -0.74);

    gun.add(receiver, barrel, tip, grip, hopper, muzzlePoint);

    return {
        group: gun,
        muzzlePoint,
        setPaintColor(hex) {
            tankMat.color.set(hex);
        },
    };
}

// Tao texture mat nhan vat Minecraft don gian (ve len canvas)
function createFaceTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    // Da mat
    ctx.fillStyle = '#f2c19b';
    ctx.fillRect(0, 0, 16, 16);

    // Toc mai tren tran
    ctx.fillStyle = '#3a2618';
    ctx.fillRect(0, 0, 16, 4);
    ctx.fillRect(0, 4, 2, 2);
    ctx.fillRect(14, 4, 2, 2);

    // 2 Mat (trang + xanh dam)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 7, 3, 2);
    ctx.fillRect(10, 7, 3, 2);
    ctx.fillStyle = '#254a8a';
    ctx.fillRect(4, 7, 2, 2);
    ctx.fillRect(10, 7, 2, 2);

    // Mui & Mieng cuoi nhe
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
        this.yaw = 0;   // 0 = nhin thang ve -Z (phia khung tranh)
        this.pitch = 0;

        this.walkCycle = 0;
        this.recoilTimer = 0;
        this.colorIndex = 0;

        this.root = new THREE.Group();
        this.root.position.copy(this.position);

        this._buildVoxelCharacter();
        scene.add(this.root);
    }

    _buildVoxelCharacter() {
        const skinMat  = new THREE.MeshLambertMaterial({ color: 0xf2c19b });
        const hairMat  = new THREE.MeshLambertMaterial({ color: 0x3a2618 });
        const shirtMat = new THREE.MeshLambertMaterial({ color: 0x2d8cff });
        const pantsMat = new THREE.MeshLambertMaterial({ color: 0x33415c });
        const shoeMat  = new THREE.MeshLambertMaterial({ color: 0x1f2430 });

        // 1. Chan trai & phai (pivot o hong y = 0.72)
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

        // 2. Than (y tu 0.72 den 1.42)
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.70, 0.30), shirtMat);
        torso.position.y = 1.07;
        torso.castShadow = true;

        // Balo son nho sau lung (doi mau theo mau son dang cam)
        this.backpackMat = new THREE.MeshLambertMaterial({ color: PAINT_PALETTE[0].hex });
        const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.16), this.backpackMat);
        backpack.position.set(0, 1.10, 0.22);
        backpack.castShadow = true;

        // 3. Dau (pivot o co y = 1.42, mat quay ve -Z)
        this.headPivot = new THREE.Group();
        this.headPivot.position.set(0, 1.42, 0);
        const faceTex = createFaceTexture();
        const headMaterials = [
            hairMat, // +X
            hairMat, // -X
            hairMat, // +Y (dinh dau)
            skinMat, // -Y (cam)
            hairMat, // +Z (sau gay)
            new THREE.MeshLambertMaterial({ map: faceTex }), // -Z (mat truoc!)
        ];
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), headMaterials);
        head.position.y = 0.24;
        head.castShadow = true;
        this.headPivot.add(head);

        // 4. Tay trai (pivot o vai y = 1.38)
        this.leftArmPivot = new THREE.Group();
        this.leftArmPivot.position.set(-0.39, 1.38, 0);
        const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.24), shirtMat);
        leftSleeve.position.y = -0.13;
        leftSleeve.castShadow = true;
        const leftForearm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.42, 0.22), skinMat);
        leftForearm.position.y = -0.45;
        leftForearm.castShadow = true;
        this.leftArmPivot.add(leftSleeve, leftForearm);

        // 5. Tay phai cam sung son (pivot o vai y = 1.38)
        this.rightArmPivot = new THREE.Group();
        this.rightArmPivot.position.set(0.39, 1.38, 0);
        const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.24), shirtMat);
        rightSleeve.position.y = -0.13;
        rightSleeve.castShadow = true;
        const rightForearm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.42, 0.22), skinMat);
        rightForearm.position.y = -0.45;
        rightForearm.castShadow = true;

        this.gun = createPaintGunModel(PAINT_PALETTE[0].hex);
        // Dat sung o ban tay phai, giơ thang ve -Z
        this.gun.group.position.set(0, -0.58, -0.05);
        this.gun.group.rotation.x = -Math.PI / 2;
        this.rightArmPivot.add(rightSleeve, rightForearm, this.gun.group);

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

    update(dt, input, isAiming) {
        // 1. Tinh huong di chuyen theo yaw hien tai
        const forward = this.getForwardHorizontal();
        const right = this.getRightHorizontal();
        const moveDir = new THREE.Vector3();

        if (input.forward)  moveDir.add(forward);
        if (input.backward) moveDir.sub(forward);
        if (input.right)    moveDir.add(right);
        if (input.left)     moveDir.sub(right);

        const isMoving = moveDir.lengthSq() > 0.0001;
        if (isMoving) {
            moveDir.normalize();
            const speed = isAiming ? PLAYER_CONFIG.aimWalkSpeed : PLAYER_CONFIG.walkSpeed;
            this.position.x += moveDir.x * speed * dt;
            this.position.z += moveDir.z * speed * dt;
        }

        // 2. Nhay & Trong luc
        if (input.jump && this.isGrounded) {
            this.velocityY = PLAYER_CONFIG.jumpVelocity;
            this.isGrounded = false;
        }
        this.velocityY -= PLAYER_CONFIG.gravity * dt;
        this.position.y += this.velocityY * dt;

        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocityY = 0;
            this.isGrounded = true;
        }

        // 3. Gioi han trong san phong tranh (va cham tuong)
        const limitX = WORLD_CONFIG.halfWidth - PLAYER_CONFIG.radius;
        this.position.x = THREE.MathUtils.clamp(this.position.x, -limitX, limitX);
        this.position.z = THREE.MathUtils.clamp(
            this.position.z,
            WORLD_CONFIG.minZ + PLAYER_CONFIG.radius,
            WORLD_CONFIG.maxZ - PLAYER_CONFIG.radius
        );

        // 4. Cap nhat vi tri & huong xoay nhan vat
        this.root.position.copy(this.position);
        this.root.rotation.y = this.yaw;

        // Dau nhin theo pitch
        this.headPivot.rotation.x = this.pitch * 0.75;

        // 5. Hoat anh vung chan/tay kieu Minecraft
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

        // Tay phai luon gio sung ve truoc theo goc pitch (+ do giat khi ban)
        if (this.recoilTimer > 0) {
            this.recoilTimer = Math.max(0, this.recoilTimer - dt);
        }
        const recoilKick = (this.recoilTimer / 0.14) * 0.22;
        this.rightArmPivot.rotation.x = Math.PI / 2 + this.pitch + recoilKick;
    }
}
