// ============================================================================
// HIGHSCORE.JS - Luu tru ky luc thoi gian (localStorage) & Bang Highscore 3D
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

        // Canvas 3D cho Bang Ky Luc treo ben trai Khung Tranh Chinh
        this.boardCanvas = document.createElement('canvas');
        this.boardCanvas.width = 480;
        this.boardCanvas.height = 370;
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
            // Bo qua neu trinh duyet chan localStorage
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
        const rank = trimmed.indexOf(entry) + 1; // 1..3 hoac 0 neu khong lot top 3

        return {
            isNewBest,
            rank,
            bestTimeMs: trimmed[0].timeMs,
            topList: trimmed,
        };
    }

    // Ve lai Bang Ky Luc 3D treo trong phong tranh
    renderBoardTexture(currentLevel) {
        const ctx = this.boardCtx;
        const w = this.boardCanvas.width;
        const h = this.boardCanvas.height;

        // Nen bang den/xanh kieu Minecraft
        ctx.fillStyle = '#151d2e';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#facc4b';
        ctx.lineWidth = 6;
        ctx.strokeRect(10, 10, w - 20, h - 20);

        // Tieu de
        ctx.fillStyle = '#facc4b';
        ctx.font = 'bold 26px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏆 BẢNG KỶ LỤC (HIGHSCORE)', w / 2, 48);

        // Phan 1: Top 3 cua man hien tai
        ctx.fillStyle = '#8ec5ff';
        ctx.font = 'bold 18px Segoe UI, sans-serif';
        ctx.fillText(currentLevel.isSandbox ? 'Tổng hợp kỷ lục 4 màn' : `Top 3 — ${currentLevel.name}`, w / 2, 82);

        let y = 112;
        if (!currentLevel.isSandbox) {
            const top = this.getTopScores(currentLevel.id);
            const medals = ['🥇', '🥈', '🥉'];
            ctx.textAlign = 'left';
            for (let i = 0; i < 3; i++) {
                ctx.fillStyle = i === 0 ? 'rgba(250, 204, 75, 0.16)' : 'rgba(255, 255, 255, 0.06)';
                ctx.fillRect(28, y - 22, w - 56, 30);

                if (top[i]) {
                    ctx.fillStyle = i === 0 ? '#ffe066' : '#e6eefc';
                    ctx.font = 'bold 17px Consolas, monospace';
                    ctx.fillText(
                        `${medals[i]} #${i + 1}   ${formatTimeMs(top[i].timeMs)}   (${top[i].shots} phát • ${top[i].mode})`,
                        40,
                        y
                    );
                } else {
                    ctx.fillStyle = '#6f7e99';
                    ctx.font = '16px Consolas, monospace';
                    ctx.fillText(`${medals[i]} #${i + 1}   --:--.-   (Chưa có kỷ lục)`, 40, y);
                }
                y += 36;
            }
        } else {
            ctx.fillStyle = '#cbd6ea';
            ctx.font = '16px Segoe UI, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Chế độ Sandbox không tính giờ.', w / 2, 122);
            ctx.fillText('Hoàn thành Màn 1–4 để ghi danh bên dưới!', w / 2, 148);
            y = 190;
        }

        // Duong ke ngan cach
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(28, y + 4);
        ctx.lineTo(w - 28, y + 4);
        ctx.stroke();

        // Phan 2: Kỷ lục nhanh nhất của cả 4 màn
        y += 30;
        ctx.fillStyle = '#65e891';
        ctx.font = 'bold 16px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KỶ LỤC NHANH NHẤT CÁC MÀN', w / 2, y);
        y += 28;

        const playableLevels = LEVELS.filter((l) => !l.isSandbox);
        ctx.textAlign = 'left';
        playableLevels.forEach((lvl, idx) => {
            const col = idx % 2;
            const row = Math.floor(idx / 2);
            const bx = 28 + col * 216;
            const by = y + row * 42;

            const best = this.getBestTime(lvl.id);
            ctx.fillStyle = lvl.id === currentLevel.id
                ? 'rgba(75, 163, 245, 0.24)'
                : 'rgba(255, 255, 255, 0.06)';
            ctx.fillRect(bx, by - 20, 204, 34);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px Segoe UI, sans-serif';
            ctx.fillText(`${lvl.shortName}:`, bx + 10, by + 2);

            ctx.fillStyle = best !== null ? '#ffe066' : '#7b8aa6';
            ctx.font = 'bold 15px Consolas, monospace';
            ctx.fillText(best !== null ? formatTimeMs(best) : '--:--.-', bx + 78, by + 2);
        });

        this.boardTexture.needsUpdate = true;
    }
}
