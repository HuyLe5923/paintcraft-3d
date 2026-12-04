// ============================================================================
// HIGHSCORE.JS - Luu tru ky luc thoi gian (localStorage) & Bang Highscore 3D
// Phong cach bang da den / vien vang Minecraft, dong bo VI / EN
// ============================================================================

import * as THREE from 'three';
import { LEVELS } from './levels.js';

const STORAGE_KEY = 'paintcraft3d_highscores_v1';
const MAX_ENTRIES_PER_LEVEL = 3;

export function formatTimeMs(ms) {
    const clamped = Math.max(0, Math.floor(ms));
    const totalTenths = Math.floor(clamped / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const secs = totalSec % 60;
    const mins = Math.floor(totalSec / 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export class HighscoreManager {
    constructor() {
        this.data = this._load();

        this.boardCanvas = document.createElement('canvas');
        this.boardCanvas.width = 512;
        this.boardCanvas.height = 390;
        this.boardCtx = this.boardCanvas.getContext('2d');

        this.boardTexture = new THREE.CanvasTexture(this.boardCanvas);
        this.boardTexture.colorSpace = THREE.SRGBColorSpace;
    }

    _load() {
        try {
            const raw = window.localStorage?.getItem(STORAGE_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            const clean = {};
            for (const [key, list] of Object.entries(parsed)) {
                if (!Array.isArray(list)) continue;
                const valid = [];
                for (const e of list) {
                    if (
                        e &&
                        typeof e === 'object' &&
                        Number.isFinite(e.timeMs) && e.timeMs >= 0 &&
                        Number.isInteger(e.shots) && e.shots >= 0 &&
                        typeof e.mode === 'string'
                    ) {
                        valid.push({
                            timeMs: Math.round(e.timeMs),
                            shots: e.shots,
                            mode: e.mode.slice(0, 12),
                        });
                    }
                }
                if (valid.length > 0) {
                    valid.sort((a, b) => a.timeMs - b.timeMs);
                    clean[key] = valid.slice(0, MAX_ENTRIES_PER_LEVEL);
                }
            }
            return clean;
        } catch (_err) {
            return {};
        }
    }

    _save() {
        try {
            window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(this.data));
        } catch (_err) {
            // ignore
        }
    }

    getTopScores(levelId) {
        const list = this.data[String(levelId)];
        return Array.isArray(list) ? list : [];
    }

    getBestTime(levelId) {
        const list = this.getTopScores(levelId);
        return list.length > 0 ? list[0].timeMs : null;
    }

    recordScore(levelId, timeMs, shots, modeShort) {
        const key = String(levelId);
        const list = [...this.getTopScores(levelId)];
        const prevBest = list.length > 0 ? list[0].timeMs : Infinity;

        const entry = {
            timeMs: Math.round(timeMs),
            shots,
            mode: modeShort,
        };

        list.push(entry);
        list.sort((a, b) => a.timeMs - b.timeMs);
        const trimmed = list.slice(0, MAX_ENTRIES_PER_LEVEL);

        this.data[key] = trimmed;
        this._save();

        const isNewBest = entry.timeMs < prevBest;
        const rank = trimmed.indexOf(entry) + 1;

        return {
            isNewBest,
            rank,
            bestTimeMs: trimmed[0].timeMs,
            topList: trimmed,
        };
    }

    renderBoardTexture(currentLevel, i18n) {
        const ctx = this.boardCtx;
        const w = this.boardCanvas.width;
        const h = this.boardCanvas.height;
        const t = i18n.t;
        const curLvlText = i18n.getLevelText(currentLevel.id);

        // Nen bang da phien / bang den kieu Minecraft
        ctx.fillStyle = '#201c18';
        ctx.fillRect(0, 0, w, h);

        // Luoi pixel nhe o nen
        ctx.fillStyle = 'rgba(255, 240, 210, 0.03)';
        for (let gy = 16; gy < h - 16; gy += 16) {
            for (let gx = 16; gx < w - 16; gx += 16) {
                if (((gx + gy) / 16) % 2 === 0) ctx.fillRect(gx, gy, 16, 16);
            }
        }

        ctx.strokeStyle = '#c89b46';
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        ctx.fillStyle = '#ffd859';
        ctx.font = '700 23px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`★ ${t.hsTitle} ★`, w / 2, 50);

        ctx.fillStyle = '#9be870';
        ctx.font = '600 14.5px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText(
            currentLevel.isSandbox ? t.hsSummaryHeader : `${t.hsTopPrefix} ${curLvlText.name}`,
            w / 2,
            84
        );

        let y = 118;
        if (!currentLevel.isSandbox) {
            const top = this.getTopScores(currentLevel.id);
            const badges = ['#1', '#2', '#3'];
            const badgeColors = ['#ffd859', '#d5dde8', '#e09b63'];
            ctx.textAlign = 'left';
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = i === 0 ? 'rgba(255, 216, 89, 0.14)' : 'rgba(255, 255, 255, 0.05)';
                ctx.fillRect(28, y - 22, w - 56, 32);

                ctx.fillStyle = badgeColors[i];
                ctx.font = '700 15px "MinecraftPixel", Consolas, monospace';
                ctx.fillText(badges[i], 40, y);

                if (top[i]) {
                    ctx.fillStyle = i === 0 ? '#ffe787' : '#f0e9db';
                    ctx.fillText(
                        `${formatTimeMs(top[i].timeMs)} (${top[i].shots} ${t.hsShotsUnit} • ${top[i].mode})`,
                        80,
                        y
                    );
                } else {
                    ctx.fillStyle = '#7e7568';
                    ctx.font = '500 14px "MinecraftPixel", Consolas, monospace';
                    ctx.fillText(`--:--.-  ${t.hsNoRecord}`, 80, y);
                }
                y += 38;
            }
        } else {
            ctx.fillStyle = '#dfd5c3';
            ctx.font = '500 14.5px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(t.hsSandboxNote1, w / 2, 130);
            ctx.fillText(t.hsSandboxNote2, w / 2, 158);
            y = 202;
        }

        ctx.strokeStyle = 'rgba(200, 155, 70, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(28, y + 4);
        ctx.lineTo(w - 28, y + 4);
        ctx.stroke();

        y += 32;
        ctx.fillStyle = '#9be870';
        ctx.font = '700 14px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.hsBestAllTitle, w / 2, y);
        y += 28;

        const playableLevels = LEVELS.filter((l) => !l.isSandbox);
        ctx.textAlign = 'left';
        playableLevels.forEach((lvl, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const bx = 28 + col * 230;
            const by = y + row * 44;

            const best = this.getBestTime(lvl.id);
            const lvlText = i18n.getLevelText(lvl.id);
            ctx.fillStyle = lvl.id === currentLevel.id
                ? 'rgba(126, 242, 65, 0.18)'
                : 'rgba(255, 255, 255, 0.05)';
            ctx.fillRect(bx, by - 21, 220, 35);

            ctx.fillStyle = '#fff5df';
            ctx.font = '600 13px "MinecraftPixel", "Be Vietnam Pro", Arial, sans-serif';
            ctx.fillText(`${lvlText.shortName}:`, bx + 10, by + 2);

            ctx.fillStyle = best !== null ? '#ffd859' : '#7e7568';
            ctx.font = '700 13.5px "MinecraftPixel", Consolas, monospace';
            ctx.fillText(best !== null ? formatTimeMs(best) : '--:--.-', bx + 94, by + 2);
        });

        this.boardTexture.needsUpdate = true;
    }
}
