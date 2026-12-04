// ============================================================================
// CAMERA.JS - Dieu khien Camera muot TPS <-> FPS + Panorama Title Screen
// + Viewmodel 1st-person cho Sung Son, But Bresenham va 2 Quyen Sach 3D
// + Trauma-based micro screenshake cho cam giac ban suong tay
// ============================================================================

import * as THREE from 'three';
import { CAMERA_CONFIG, PAINT_PALETTE, WORLD_CONFIG } from './config.js';
import {
    createBookModel,
    createBresenhamPenModel,
    createPaintGunModel,
} from './player.js';

const FPS_BLEND_THRESHOLD = 0.68;

function pseudoNoise(t, seed) {
    const x = Math.sin(t * 12.9898 + seed * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
}

export class CameraController {
    constructor(scene, camera) {
        this.camera = camera;
        this.aimBlend = 0;
        this.recoilTimer = 0;
        this.bobTime = 0;
        this.heldKind = 'PAINT';

        // Trauma screenshake (rat nhe de tang cam giac ban ma khong lech tam ngam)
        this.trauma = 0;
        this.shakeTime = 0;

        scene.add(this.camera);
        this._buildFirstPersonViewmodel();

        this._eyePos = new THREE.Vector3();
        this._lookDir = new THREE.Vector3();
        this._right = new THREE.Vector3();
        this._tpsPos = new THREE.Vector3();
        this._fpsPos = new THREE.Vector3();
        this._tpsTarget = new THREE.Vector3();
        this._fpsTarget = new THREE.Vector3();
        this._finalPos = new THREE.Vector3();
        this._finalTarget = new THREE.Vector3();
        this._camRaycaster = new THREE.Raycaster();
        this._camRayDir = new THREE.Vector3();
    }

    _buildFirstPersonViewmodel() {
        this.viewmodelRoot = new THREE.Group();
        this.viewmodelRoot.visible = false;

        const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c19b, roughness: 0.85 });
        const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x2d8cff, roughness: 0.8 });

        const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.36), skinMat);
        forearm.position.set(0.06, -0.14, 0.12);
        forearm.rotation.set(0.15, -0.18, 0);

        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.24), sleeveMat);
        sleeve.position.set(0.10, -0.17, 0.34);
        sleeve.rotation.set(0.15, -0.18, 0);

        this.fpGun = createPaintGunModel(PAINT_PALETTE[0].hex);
        this.fpGun.group.scale.setScalar(0.88);
        this.fpGun.group.position.set(0, 0, -0.05);

        this.fpPen = createBresenhamPenModel();
        this.fpPen.scale.setScalar(0.95);
        this.fpPen.position.set(0.02, 0.01, -0.04);
        this.fpPen.rotation.set(0.12, 0.18, -0.1);
        this.fpPen.visible = false;

        this.fpBook = createBookModel('#2e6ec4', '#facc4b');
        this.fpBook.group.scale.setScalar(1.05);
        this.fpBook.group.position.set(-0.04, 0.01, -0.14);
        this.fpBook.group.rotation.set(0.68, -0.45, 0.18);
        this.fpBook.group.visible = false;

        this.viewmodelRoot.add(forearm, sleeve, this.fpGun.group, this.fpPen, this.fpBook.group);
        this.viewmodelRoot.traverse((obj) => {
            obj.castShadow = false;
        });
        this.viewmodelRoot.position.set(0.28, -0.24, -0.46);
        this.camera.add(this.viewmodelRoot);
    }

    setHeldSlot(slot, paintEntry = null) {
        this.heldKind = slot.kind;
        const isPaint = slot.kind === 'PAINT';
        const isPen = slot.kind === 'PEN';
        const isBook = slot.kind === 'LEVEL_BOOK' || slot.kind === 'GUIDE_BOOK';

        this.fpGun.group.visible = isPaint;
        this.fpPen.visible = isPen;
        this.fpBook.group.visible = isBook;

        if (isPaint && paintEntry) {
            this.fpGun.setPaintColor(paintEntry.hex);
        } else if (isBook) {
            this.fpBook.setColors(slot.hex, slot.accentHex || '#facc4b');
        }
    }

    triggerRecoil() {
        this.recoilTimer = 0.14;
    }

    addTrauma(amount) {
        this.trauma = Math.min(0.6, this.trauma + amount);
    }

    getLookDirection(player, out = new THREE.Vector3()) {
        const cosPitch = Math.cos(player.pitch);
        return out.set(
            -Math.sin(player.yaw) * cosPitch,
            Math.sin(player.pitch),
            -Math.cos(player.yaw) * cosPitch
        ).normalize();
    }

    // Panorama camera bay nhe quanh phong tranh khi o Title Screen (an player khoi khung hinh)
    updateTitlePanorama(dt, elapsed, player) {
        player.setVisible(false);
        this.viewmodelRoot.visible = false;

        const angle = Math.sin(elapsed * 0.22) * 0.45;
        const camX = -0.5 + Math.sin(angle) * 8.6;
        const camZ = 3.2 + Math.cos(angle) * 3.0;
        const camY = 4.45 + Math.sin(elapsed * 0.35) * 0.25;

        this.camera.position.set(camX, camY, camZ);
        this.camera.lookAt(-0.9, 2.35, -9.0);

        if (Math.abs(this.camera.fov - 62) > 0.1) {
            this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 62, Math.min(1, dt * 6));
            this.camera.updateProjectionMatrix();
        }
    }

    update(dt, player, isAiming, isMoving, collidableEnv = null) {
        const targetBlend = isAiming ? 1 : 0;
        const t = 1 - Math.exp(-CAMERA_CONFIG.blendSpeed * dt);
        this.aimBlend = THREE.MathUtils.lerp(this.aimBlend, targetBlend, t);
        if (Math.abs(this.aimBlend - targetBlend) < 0.002) {
            this.aimBlend = targetBlend;
        }

        player.getEyePosition(this._eyePos);
        this.getLookDirection(player, this._lookDir);
        player.getRightHorizontal(this._right);

        this._tpsPos.copy(this._eyePos)
            .addScaledVector(this._lookDir, -CAMERA_CONFIG.tpsDistance)
            .addScaledVector(this._right, CAMERA_CONFIG.tpsShoulderX);
        this._tpsPos.y += CAMERA_CONFIG.tpsHeightOffset;

        const camLimitX = WORLD_CONFIG.halfWidth - 0.15;
        this._tpsPos.x = THREE.MathUtils.clamp(this._tpsPos.x, -camLimitX, camLimitX);
        this._tpsPos.z = THREE.MathUtils.clamp(this._tpsPos.z, WORLD_CONFIG.minZ - 0.8, WORLD_CONFIG.maxZ + 0.6);
        this._tpsPos.y = Math.max(0.45, this._tpsPos.y);

        if (collidableEnv && this.aimBlend < FPS_BLEND_THRESHOLD) {
            this._camRayDir.subVectors(this._tpsPos, this._eyePos);
            const maxDist = this._camRayDir.length();
            if (maxDist > 0.001) {
                this._camRayDir.divideScalar(maxDist);
                this._camRaycaster.set(this._eyePos, this._camRayDir);
                this._camRaycaster.near = 0.05;
                this._camRaycaster.far = maxDist;
                const hits = this._camRaycaster.intersectObjects(collidableEnv, true);
                if (hits.length > 0 && hits[0].distance < maxDist) {
                    const safeDist = Math.min(maxDist, Math.max(0.45, hits[0].distance - 0.16));
                    this._tpsPos.copy(this._eyePos).addScaledVector(this._camRayDir, safeDist);
                }
            }
        }

        this._tpsTarget.copy(this._eyePos)
            .addScaledVector(this._right, 0.35)
            .addScaledVector(this._lookDir, 14);

        this._fpsPos.copy(this._eyePos);
        this._fpsTarget.copy(this._eyePos).addScaledVector(this._lookDir, 20);

        this._finalPos.lerpVectors(this._tpsPos, this._fpsPos, this.aimBlend);
        this._finalTarget.lerpVectors(this._tpsTarget, this._fpsTarget, this.aimBlend);

        this.camera.position.copy(this._finalPos);
        this.camera.lookAt(this._finalTarget);

        // Micro trauma shake (giam dan ve 0)
        if (this.trauma > 0) {
            this.shakeTime += dt;
            this.trauma = Math.max(0, this.trauma - dt * 2.2);
            const s = this.trauma * this.trauma;
            const freq = this.shakeTime * 36;
            this.camera.position.x += 0.08 * s * pseudoNoise(freq, 1);
            this.camera.position.y += 0.08 * s * pseudoNoise(freq, 2);
            this.camera.rotation.z += 0.018 * s * pseudoNoise(freq, 3);
        }

        const desiredFov = THREE.MathUtils.lerp(
            CAMERA_CONFIG.tpsFov,
            CAMERA_CONFIG.fpsFov,
            this.aimBlend
        );
        if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
            this.camera.fov = desiredFov;
            this.camera.updateProjectionMatrix();
        }

        const showFirstPerson = this.aimBlend > FPS_BLEND_THRESHOLD;
        player.setVisible(!showFirstPerson);
        this.viewmodelRoot.visible = showFirstPerson;

        if (this.recoilTimer > 0) {
            this.recoilTimer = Math.max(0, this.recoilTimer - dt);
        }
        const recoil = this.recoilTimer / 0.14;

        if (showFirstPerson) {
            this.bobTime += dt * (isMoving ? 9.0 : 2.2);
            const bobX = Math.cos(this.bobTime) * (isMoving ? 0.012 : 0.0025);
            const bobY = Math.abs(Math.sin(this.bobTime)) * (isMoving ? 0.014 : 0.0025);

            const isBook = this.heldKind === 'LEVEL_BOOK' || this.heldKind === 'GUIDE_BOOK';
            this.viewmodelRoot.position.set(
                (isBook ? 0.19 : 0.24) + bobX,
                (isBook ? -0.20 : -0.23) - bobY + recoil * 0.02,
                (isBook ? -0.42 : -0.44) + recoil * 0.075
            );
            this.viewmodelRoot.rotation.set(recoil * 0.16, 0, 0);
        }
    }

    isInFirstPerson() {
        return this.aimBlend > FPS_BLEND_THRESHOLD;
    }
}
