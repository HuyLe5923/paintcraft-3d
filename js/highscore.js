// ============================================================================
// HIGHSCORE.JS - Luu tru ky luc thoi gian (localStorage) & Bang Highscore 3D
// Ho tro da ngon ngu VI / EN dong bo theo I18nManager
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
            return parsed && typeof parsed === 'object' ? parsed : {};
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

        const now = new Date();
        const entry = {
            timeMs: Math.round(timeMs),
            shots,
            mode: modeShort,
            date: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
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

        ctx.fillStyle = '#151d2e';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#facc4b';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        ctx.fillStyle = '#facc4b';
        ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.hsTitle, w / 2, 50);

        ctx.fillStyle = '#8ec5ff';
        ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
        ctx.fillText(
            currentLevel.isSandbox ? t.hsSummaryHeader : `${t.hsTopPrefix} ${curLvlText.name}`,
            w / 2,
            84
        );

        let y = 118;
        if (!currentLevel.isSandbox) {
            const top = this.getTopScores(currentLevel.id);
            const medals = ['🥇', '🥈', '🥉'];
            ctx.textAlign = 'left';
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = i === 0 ? 'rgba(250, 204, 75, 0.16)' : 'rgba(255, 255, 255, 0.06)';
                ctx.fillRect(28, y - 22, w - 56, 32);

                if (top[i]) {
                    ctx.fillStyle = i === 0 ? '#ffe066' : '#e6eefc';
                    ctx.font = 'bold 17px Consolas, monospace';
                    ctx.fillText(
                        `${medals[i]} #${i + 1}  ${formatTimeMs(top[i].timeMs)}  (${top[i].shots} ${t.hsShotsUnit} • ${top[i].mode})`,
                        40,
                        y
                    );
                } else {
                    ctx.fillStyle = '#6f7e99';
                    ctx.font = '16px Consolas, monospace';
                    ctx.fillText(`${medals[i]} #${i + 1}  --:--.-  ${t.hsNoRecord}`, 40, y);
                }
                y += 38;
            }
        } else {
            ctx.fillStyle = '#cbd6ea';
            ctx.font = '17px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(t.hsSandboxNote1, w / 2, 130);
            ctx.fillText(t.hsSandboxNote2, w / 2, 158);
            y = 202;
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(28, y + 4);
        ctx.lineTo(w - 28, y + 4);
        ctx.stroke();

        y += 32;
        ctx.fillStyle = '#65e891';
        ctx.font = 'bold 16px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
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
                ? 'rgba(75, 163, 245, 0.24)'
                : 'rgba(255, 255, 255, 0.06)';
            ctx.fillRect(bx, by - 21, 220, 35);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
            ctx.fillText(`${lvlText.shortName}:`, bx + 10, by + 2);

            ctx.fillStyle = best !== null ? '#ffe066' : '#7b8aa6';
            ctx.font = 'bold 15px Consolas, monospace';
            ctx.fillText(best !== null ? formatTimeMs(best) : '--:--.-', bx + 86, by + 2);
        });

        this.boardTexture.needsUpdate = true;
    }
}
