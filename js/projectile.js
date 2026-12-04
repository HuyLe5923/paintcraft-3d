// ============================================================================
// PROJECTILE.JS - Dan son 3D + Hat vo voxel (Material Pool, 0 GC spike!)
// Bo sung: vet son bay theo dan + phao giay voxel khi hoan thanh 100% man choi
// ============================================================================

import * as THREE from 'three';

const BULLET_SPEED = 36.0;
const PARTICLE_GRAVITY = 14.5;
const MAX_PARTICLES = 180;
const CONFETTI_COLORS = ['#eb5757', '#4cc373', '#4ba3f5', '#facc4b', '#b076f0', '#ffffff'];

export class ProjectileSystem {
    constructor(scene) {
        this.scene = scene;
        this.bullets = [];
        this.particles = [];

        this.bulletGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
        this.particleGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);

        // Shared Material Pools theo mau de tranh tao/dispose moi lan ban
        this._bulletMats = new Map();
        this._particleMats = new Map();
    }

    _getBulletMat(hex) {
        if (!this._bulletMats.has(hex)) {
            this._bulletMats.set(hex, new THREE.MeshStandardMaterial({
                color: hex,
                emissive: hex,
                emissiveIntensity: 0.35,
                roughness: 0.35,
            }));
        }
        return this._bulletMats.get(hex);
    }

    _getParticleMat(hex) {
        if (!this._particleMats.has(hex)) {
            this._particleMats.set(hex, new THREE.MeshStandardMaterial({
                color: hex,
                roughness: 0.55,
            }));
        }
        return this._particleMats.get(hex);
    }

    clearBullets() {
        for (const b of this.bullets) {
            this.scene.remove(b.mesh);
        }
        this.bullets = [];
    }

    _addParticle(particle) {
        if (this.particles.length >= MAX_PARTICLES) {
            const oldest = this.particles.shift();
            this.scene.remove(oldest.mesh);
        }
        this.scene.add(particle.mesh);
        this.particles.push(particle);
    }

    spawnPaintball({ startPos, targetPos, colorHex, onImpact, hitNormal = null }) {
        const mesh = new THREE.Mesh(this.bulletGeo, this._getBulletMat(colorHex));
        mesh.position.copy(startPos);
        mesh.castShadow = true;
        this.scene.add(mesh);

        const dir = new THREE.Vector3().subVectors(targetPos, startPos);
        const totalDist = Math.max(0.01, dir.length());
        dir.normalize();

        this.bullets.push({
            mesh,
            dir,
            targetPos: targetPos.clone(),
            remainingDist: totalDist,
            colorHex,
            onImpact,
            hitNormal: hitNormal ? hitNormal.clone().normalize() : null,
            trailTimer: 0,
        });
    }

    spawnSplash(pos, colorHex, count = 14, hitNormal = null) {
        const mat = this._getParticleMat(colorHex);
        const nx = hitNormal ? hitNormal.x : 0;
        const ny = hitNormal ? hitNormal.y : 0;
        const nz = hitNormal ? hitNormal.z : 1;

        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(this.particleGeo, mat);
            mesh.position.set(
                pos.x + nx * 0.06,
                pos.y + ny * 0.06,
                pos.z + nz * 0.06
            );
            const initScale = 0.65 + Math.random() * 0.75;
            mesh.scale.setScalar(initScale);

            const normalSpeed = 1.2 + Math.random() * 2.8;
            const vel = hitNormal
                ? new THREE.Vector3(
                    nx * normalSpeed + (Math.random() - 0.5) * 3.8,
                    ny * normalSpeed + (Math.random() - 0.15) * 3.4,
                    nz * normalSpeed + (Math.random() - 0.5) * 3.8
                )
                : new THREE.Vector3(
                    (Math.random() - 0.5) * 4.4,
                    (Math.random() - 0.15) * 4.0,
                    normalSpeed
                );

            const maxLife = 0.34 + Math.random() * 0.28;
            this._addParticle({
                mesh,
                vel,
                life: maxLife,
                maxLife,
                baseScale: initScale,
                gravity: PARTICLE_GRAVITY,
            });
        }
    }

    // Phao giay voxel chuc mung khi hoan thanh 100% tranh
    spawnWinConfetti(centerPos, count = 36) {
        for (let i = 0; i < count; i++) {
            const hex = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
            const mesh = new THREE.Mesh(this.particleGeo, this._getParticleMat(hex));
            mesh.position.set(
                centerPos.x + (Math.random() - 0.5) * 5.2,
                centerPos.y + (Math.random() - 0.3) * 3.0,
                centerPos.z + 0.35 + Math.random() * 0.5
            );
            const initScale = 0.9 + Math.random() * 0.7;
            mesh.scale.setScalar(initScale);

            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 3.8,
                2.4 + Math.random() * 3.6,
                1.4 + Math.random() * 2.5
            );
            const maxLife = 1.1 + Math.random() * 0.7;
            this._addParticle({
                mesh,
                vel,
                life: maxLife,
                maxLife,
                baseScale: initScale,
                gravity: 6.2,
            });
        }
    }

    _spawnTrailDrop(pos, colorHex) {
        const mesh = new THREE.Mesh(this.particleGeo, this._getParticleMat(colorHex));
        mesh.position.copy(pos);
        mesh.scale.setScalar(0.45);
        this._addParticle({
            mesh,
            vel: new THREE.Vector3((Math.random() - 0.5) * 0.4, -0.3, (Math.random() - 0.5) * 0.4),
            life: 0.16,
            maxLife: 0.16,
            baseScale: 0.45,
            gravity: 3.0,
        });
    }

    update(dt) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            const step = BULLET_SPEED * dt;

            if (step >= b.remainingDist) {
                b.mesh.position.copy(b.targetPos);
                this.spawnSplash(b.targetPos, b.colorHex, 14, b.hitNormal);
                if (b.onImpact) b.onImpact();
                this.scene.remove(b.mesh);
                this.bullets.splice(i, 1);
            } else {
                b.mesh.position.addScaledVector(b.dir, step);
                b.mesh.rotation.x += dt * 12;
                b.mesh.rotation.y += dt * 9;
                b.remainingDist -= step;
                b.trailTimer += dt;
                if (b.trailTimer >= 0.025) {
                    b.trailTimer = 0;
                    this._spawnTrailDrop(b.mesh.position, b.colorHex);
                }
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= dt;
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                this.particles.splice(i, 1);
                continue;
            }
            p.vel.y -= p.gravity * dt;
            p.mesh.position.addScaledVector(p.vel, dt);
            if (p.mesh.position.y < 0.05) {
                p.mesh.position.y = 0.05;
                p.vel.y *= -0.35;
                p.vel.x *= 0.7;
                p.vel.z *= 0.7;
            }
            p.mesh.rotation.x += dt * 8;
            p.mesh.rotation.y += dt * 6;
            const scale = Math.max(0.05, (p.life / p.maxLife) * p.baseScale);
            p.mesh.scale.setScalar(scale);
        }
    }
}
