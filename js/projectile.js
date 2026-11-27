// ============================================================================
// PROJECTILE.JS - Dan son 3D bay tu nong sung + Hieu ung hat son vo voxel
// Khi dan cham Khung Tranh Chinh se goi callback onHit de kich hoat Boundary Fill
// ============================================================================

import * as THREE from 'three';

const BULLET_SPEED = 36.0; // m/s (du nhanh de suong tay, van thay vien dan bay)
const PARTICLE_GRAVITY = 14.0;

export class ProjectileSystem {
    constructor(scene) {
        this.scene = scene;
        this.bullets = [];
        this.particles = [];

        this.bulletGeo = new THREE.SphereGeometry(0.085, 10, 10);
        this.particleGeo = new THREE.BoxGeometry(0.07, 0.07, 0.07);
    }

    // Ban 1 vien dan son 3D tu startPos -> targetPos
    spawnPaintball({ startPos, targetPos, colorHex, onImpact }) {
        const mat = new THREE.MeshLambertMaterial({
            color: colorHex,
            emissive: colorHex,
            emissiveIntensity: 0.25,
        });
        const mesh = new THREE.Mesh(this.bulletGeo, mat);
        mesh.position.copy(startPos);
        mesh.castShadow = true;
        this.scene.add(mesh);

        const dir = new THREE.Vector3().subVectors(targetPos, startPos);
        const totalDist = Math.max(0.01, dir.length());
        dir.normalize();

        this.bullets.push({
            mesh,
            mat,
            dir,
            targetPos: targetPos.clone(),
            remainingDist: totalDist,
            colorHex,
            onImpact,
        });
    }

    // No hat son voxel tai diem va cham (bat nguoc lai theo phap tuyen +Z)
    spawnSplash(pos, colorHex, count = 14) {
        for (let i = 0; i < count; i++) {
            const mat = new THREE.MeshLambertMaterial({ color: colorHex });
            const mesh = new THREE.Mesh(this.particleGeo, mat);
            mesh.position.copy(pos);
            mesh.position.z += 0.05;
            this.scene.add(mesh);

            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 4.2,
                (Math.random() - 0.2) * 3.8,
                1.2 + Math.random() * 2.6
            );

            this.particles.push({
                mesh,
                mat,
                vel,
                life: 0.35 + Math.random() * 0.28,
                maxLife: 0.63,
            });
        }
    }

    update(dt) {
        // 1. Cap nhat vien dan dang bay
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            const step = BULLET_SPEED * dt;

            if (step >= b.remainingDist) {
                b.mesh.position.copy(b.targetPos);
                this.spawnSplash(b.targetPos, b.colorHex);

                if (b.onImpact) b.onImpact();

                this.scene.remove(b.mesh);
                b.mat.dispose();
                this.bullets.splice(i, 1);
            } else {
                b.mesh.position.addScaledVector(b.dir, step);
                b.remainingDist -= step;
            }
        }

        // 2. Cap nhat cac hat son voxel tung toe
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                p.mat.dispose();
                this.particles.splice(i, 1);
                continue;
            }
            p.vel.y -= PARTICLE_GRAVITY * dt;
            p.mesh.position.addScaledVector(p.vel, dt);
            p.mesh.rotation.x += dt * 8;
            p.mesh.rotation.y += dt * 6;
            const scale = Math.max(0.05, p.life / p.maxLife);
            p.mesh.scale.setScalar(scale);
        }
    }
}
