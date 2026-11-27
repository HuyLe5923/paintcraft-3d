// ============================================================================
// CAMERA.JS - Dieu khien Camera chuyen muot giua:
//   - Goc nhin thu 3 (TPS): Sau lung + chech vai phai kieu Minecraft/Fortnite
//   - Goc nhin thu 1 (FPS): Khi giu Chuot Phai hoac bam 'V' de ngam ban
// Kem viewmodel tay + sung son gan truc tiep vao camera o che do FPS.
// ============================================================================

import * as THREE from 'three';
import { CAMERA_CONFIG, PAINT_PALETTE, WORLD_CONFIG } from './config.js';
import { createPaintGunModel } from './player.js';

export class CameraController {
    constructor(scene, camera) {
        this.camera = camera;
        this.aimBlend = 0; // 0 = TPS (Thu 3), 1 = FPS (Thu 1 khi ngam)
        this.recoilTimer = 0;
        this.bobTime = 0;

        // Gan camera vao scene de viewmodel (con cua camera) duoc render
        scene.add(this.camera);
        this._buildFirstPersonViewmodel();

        // Vector tam de tranh tao rac bo nho moi frame
        this._eyePos = new THREE.Vector3();
        this._lookDir = new THREE.Vector3();
        this._right = new THREE.Vector3();
        this._tpsPos = new THREE.Vector3();
        this._fpsPos = new THREE.Vector3();
        this._tpsTarget = new THREE.Vector3();
        this._fpsTarget = new THREE.Vector3();
        this._finalPos = new THREE.Vector3();
        this._finalTarget = new THREE.Vector3();
    }

    _buildFirstPersonViewmodel() {
        this.viewmodelRoot = new THREE.Group();
        this.viewmodelRoot.visible = false;

        // Canh tay voxel kieu Minecraft cam sung o goc duoi phai man hinh
        const skinMat = new THREE.MeshLambertMaterial({ color: 0xf2c19b });
        const sleeveMat = new THREE.MeshLambertMaterial({ color: 0x2d8cff });

        const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.36), skinMat);
        forearm.position.set(0.06, -0.14, 0.12);
        forearm.rotation.set(0.15, -0.18, 0);

        const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.24), sleeveMat);
        sleeve.position.set(0.10, -0.17, 0.34);
        sleeve.rotation.set(0.15, -0.18, 0);

        this.fpGun = createPaintGunModel(PAINT_PALETTE[0].hex);
        this.fpGun.group.scale.setScalar(0.88);
        this.fpGun.group.position.set(0, 0, -0.05);

        this.viewmodelRoot.add(forearm, sleeve, this.fpGun.group);
        this.viewmodelRoot.position.set(0.28, -0.24, -0.46);
        this.camera.add(this.viewmodelRoot);
    }

    setPaintColor(hex) {
        this.fpGun.setPaintColor(hex);
    }

    triggerRecoil() {
        this.recoilTimer = 0.14;
    }

    // Tinh vector huong nhin 3D tu yaw & pitch
    getLookDirection(player, out = new THREE.Vector3()) {
        const cosPitch = Math.cos(player.pitch);
        return out.set(
            -Math.sin(player.yaw) * cosPitch,
            Math.sin(player.pitch),
            -Math.cos(player.yaw) * cosPitch
        ).normalize();
    }

    update(dt, player, isAiming, isMoving) {
        // 1. Noi suy muot aimBlend giua 0 (TPS) va 1 (FPS)
        const targetBlend = isAiming ? 1 : 0;
        const t = 1 - Math.exp(-CAMERA_CONFIG.blendSpeed * dt);
        this.aimBlend = THREE.MathUtils.lerp(this.aimBlend, targetBlend, t);
        if (Math.abs(this.aimBlend - targetBlend) < 0.002) {
            this.aimBlend = targetBlend;
        }

        // 2. Tinh vi tri mat & huong nhin cua nhan vat
        player.getEyePosition(this._eyePos);
        this.getLookDirection(player, this._lookDir);
        player.getRightHorizontal(this._right);

        // 3. Vi tri Camera che do TPS (Thu 3 - sau lung va chech vai phai)
        this._tpsPos.copy(this._eyePos)
            .addScaledVector(this._lookDir, -CAMERA_CONFIG.tpsDistance)
            .addScaledVector(this._right, CAMERA_CONFIG.tpsShoulderX);
        this._tpsPos.y += CAMERA_CONFIG.tpsHeightOffset;

        // Khong cho camera chui xuong san hoac xuyen ra ngoai tuong
        const camLimitX = WORLD_CONFIG.halfWidth - 0.15;
        this._tpsPos.x = THREE.MathUtils.clamp(this._tpsPos.x, -camLimitX, camLimitX);
        this._tpsPos.z = THREE.MathUtils.clamp(this._tpsPos.z, WORLD_CONFIG.minZ - 0.8, WORLD_CONFIG.maxZ + 0.6);
        this._tpsPos.y = Math.max(0.45, this._tpsPos.y);

        this._tpsTarget.copy(this._eyePos)
            .addScaledVector(this._right, 0.35)
            .addScaledVector(this._lookDir, 14);

        // 4. Vi tri Camera che do FPS (Thu 1 - ngay tai mat nhan vat)
        this._fpsPos.copy(this._eyePos);
        this._fpsTarget.copy(this._eyePos).addScaledVector(this._lookDir, 20);

        // 5. Noi suy giua TPS va FPS
        this._finalPos.lerpVectors(this._tpsPos, this._fpsPos, this.aimBlend);
        this._finalTarget.lerpVectors(this._tpsTarget, this._fpsTarget, this.aimBlend);

        this.camera.position.copy(this._finalPos);
        this.camera.lookAt(this._finalTarget);

        // 6. Zoom FOV nhe khi ngam FPS cho cam giac nham ban chuan
        const desiredFov = THREE.MathUtils.lerp(
            CAMERA_CONFIG.tpsFov,
            CAMERA_CONFIG.fpsFov,
            this.aimBlend
        );
        if (Math.abs(this.camera.fov - desiredFov) > 0.05) {
            this.camera.fov = desiredFov;
            this.camera.updateProjectionMatrix();
        }

        // 7. An nhan vat 3rd-person & hien sung 1st-person khi camera tien sat mat
        const showFirstPerson = this.aimBlend > 0.68;
        player.setVisible(!showFirstPerson);
        this.viewmodelRoot.visible = showFirstPerson;

        // 8. Hieu ung nhip tho / di bo & giat sung o viewmodel 1st-person
        if (this.recoilTimer > 0) {
            this.recoilTimer = Math.max(0, this.recoilTimer - dt);
        }
        const recoil = this.recoilTimer / 0.14;

        if (showFirstPerson) {
            this.bobTime += dt * (isMoving ? 9.0 : 2.2);
            const bobX = Math.cos(this.bobTime) * (isMoving ? 0.012 : 0.0025);
            const bobY = Math.abs(Math.sin(this.bobTime)) * (isMoving ? 0.014 : 0.0025);

            // Dua sung sat vao giua hon mot chut khi aimBlend = 1
            this.viewmodelRoot.position.set(
                0.24 + bobX,
                -0.23 - bobY + recoil * 0.02,
                -0.44 + recoil * 0.075
            );
            this.viewmodelRoot.rotation.set(recoil * 0.16, 0, 0);
        }
    }

    isInFirstPerson() {
        return this.aimBlend > 0.5;
    }
}
