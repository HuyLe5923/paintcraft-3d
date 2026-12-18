// ============================================================================
// BOOKS.JS - He thong 2 Quyen Sach dung tinh than Minecraft Written Book
//   - Kho doc 1 trang lon (portrait book.png), chu Minecraft TO ro, lat trang!
//   - Slot 8 (LEVEL_BOOK - 3 trang):
//       Trang 1: Chon Man Choi | Trang 2: Thuat toan & Toc do | Trang 3: Cai dat
//   - Slot 9 (GUIDE_BOOK - 5 trang):
//       Trang 1: Cach choi | Trang 2-3: Phim tat | Trang 4: Ly thuyet | Trang 5: Ky luc
// ============================================================================

import { FILL_MODES, FILL_SPEEDS } from './config.js';
import { LEVELS } from './levels.js';
import { formatTimeMs } from './highscore.js';

export class BookController {
    constructor(callbacks) {
        this.cb = callbacks;
        this.activeBook = null; // null | 'LEVEL_BOOK' | 'GUIDE_BOOK'
        this.pageIndex = 0;

        this.backdropEl = document.getElementById('book-overlay');
        this.frameEl = document.getElementById('book-frame');
        this.pageContentEl = document.getElementById('book-page-content');
        this.bookTitleEl = document.getElementById('book-header-title');
        this.pageIndicatorEl = document.getElementById('book-page-indicator');
        this.btnPrevEl = document.getElementById('btn-book-prev');
        this.btnNextEl = document.getElementById('btn-book-next');
        this.btnCloseEl = document.getElementById('btn-book-close');

        this.btnPrevEl.addEventListener('click', (e) => {
            e.stopPropagation();
            this.prevPage();
        });
        this.btnNextEl.addEventListener('click', (e) => {
            e.stopPropagation();
            this.nextPage();
        });
        this.btnCloseEl.addEventListener('click', (e) => {
            e.stopPropagation();
            this.close(true);
        });

        // Dung 'click' (khong phai mousedown) de dong sach sach se, khong nuot user activation
        this.backdropEl.addEventListener('click', (e) => {
            if (e.target === this.backdropEl || e.target.classList.contains('book-stage')) {
                e.stopPropagation();
                this.close(true);
            }
        });
    }

    isOpen() {
        return this.activeBook !== null;
    }

    open(bookKind, page = 0) {
        this.activeBook = bookKind;
        this.pageIndex = page;
        this.frameEl.dataset.book = bookKind;
        this.backdropEl.classList.remove('hidden');
        this.render();
    }

    close(resumeGameplay = true) {
        if (!this.activeBook) return;
        const prev = this.activeBook;
        this.activeBook = null;
        // Goi onClose (bao gom requestPointerLock) TRUOC khi an backdrop de giu nguyen user activation tren Chromium
        this.cb.onClose?.(prev, resumeGameplay);
        document.activeElement?.blur?.();
        this.backdropEl.classList.add('hidden');
    }

    getTotalPages() {
        return this.activeBook === 'LEVEL_BOOK' ? 4 : 6;
    }

    prevPage() {
        if (this.pageIndex > 0) {
            this.frameEl.dataset.turn = 'back';
            this.pageIndex--;
            this.cb.onPageFlip?.();
            this.render(true);
        }
    }

    nextPage() {
        if (this.pageIndex < this.getTotalPages() - 1) {
            this.frameEl.dataset.turn = 'forward';
            this.pageIndex++;
            this.cb.onPageFlip?.();
            this.render(true);
        }
    }

    render(animateTurn = false) {
        if (!this.activeBook) return;
        const i18n = this.cb.getI18n();
        const t = i18n.t;
        const total = this.getTotalPages();

        this.btnCloseEl.textContent = t.bookCloseBtn;
        this.btnPrevEl.title = t.bookPrevTitle;
        this.btnNextEl.title = t.bookNextTitle;
        const canPrev = this.pageIndex > 0;
        const canNext = this.pageIndex < total - 1;
        this.btnPrevEl.disabled = !canPrev;
        this.btnNextEl.disabled = !canNext;
        this.btnPrevEl.style.visibility = canPrev ? 'visible' : 'hidden';
        this.btnNextEl.style.visibility = canNext ? 'visible' : 'hidden';
        this.pageContentEl.scrollTop = 0;
        this.pageIndicatorEl.textContent = t.bookPageIndicator(this.pageIndex + 1, total);

        if (animateTurn) {
            this.pageContentEl.classList.remove('page-flip-in');
            void this.pageContentEl.offsetWidth;
            this.pageContentEl.classList.add('page-flip-in');
        }

        if (this.activeBook === 'LEVEL_BOOK') {
            this.bookTitleEl.textContent = t.slotLevelBookFull;
            this._renderLevelBookPage(i18n);
        } else {
            this.bookTitleEl.textContent = t.slotGuideBookFull;
            this._renderGuideBookPage(i18n);
        }
    }

    // ==================== SLOT 8: SACH MAN CHOI & CAI DAT (3 TRANG) ====================
    _renderLevelBookPage(i18n) {
        const t = i18n.t;
        const state = this.cb.getState();

        // TRANG 1: CHON MAN CHOI
        if (this.pageIndex < 2) {
            const start = this.pageIndex * 5;
            const levelItemsHtml = LEVELS.slice(start, start + 5).map((lvl, offset) => {
                const idx = start + offset;
                const lvlText = i18n.getLevelText(lvl.id);
                const bestMs = !lvl.isSandbox ? state.highscore.getBestTime(lvl.id) : null;
                const isSelected = idx === state.levelIndex;
                const badge = bestMs !== null
                    ? `<span class="book-record-tag">★ ${formatTimeMs(bestMs)}</span>`
                    : (lvl.isSandbox ? `<span class="book-sandbox-tag">SANDBOX</span>` : '');
                return `
                    <button type="button" class="book-level-item ${isSelected ? 'selected' : ''} ${lvl.isSandbox ? 'is-sandbox' : ''}" data-level-idx="${idx}">
                        <div class="book-level-top">
                            <span>${isSelected ? '▶ ' : ''}${lvlText.name}</span>
                            ${badge}
                        </div>
                        <div class="book-level-sub">${lvlText.subtitle}</div>
                    </button>
                `;
            }).join('');

            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.bookLevelsHeading}</div>
                <div class="book-level-list">${levelItemsHtml}</div>
            `;

            this.pageContentEl.querySelectorAll('.book-level-item').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const idx = Number(btn.dataset.levelIdx);
                    this.cb.onSelectLevel?.(idx);
                    this.close(true);
                });
            });
            return;
        }

        // TRANG 2: THUAT TOAN & TOC DO
        if (this.pageIndex === 2) {
            const algoButtonsHtml = Object.values(FILL_MODES).map((m) => {
                const info = i18n.getAlgoInfo(m.id);
                const active = state.fillMode === m.id;
                return `
                    <button type="button" class="book-choice-btn ${active ? 'active' : ''}" data-fill-mode="${m.id}">
                        <span class="book-key-chip">${m.key}</span>
                        <span><strong>${info.label}</strong><small>${info.desc}</small></span>
                    </button>
                `;
            }).join('');

            const speedButtonsHtml = FILL_SPEEDS.map((sp, idx) => {
                const active = state.speedIndex === idx;
                return `
                    <button type="button" class="book-speed-btn ${active ? 'active' : ''}" data-speed-idx="${idx}">
                        ${i18n.getSpeedLabel(sp.id)}
                    </button>
                `;
            }).join('');

            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.bookAlgoLabel}</div>
                <div class="book-algo-list">${algoButtonsHtml}</div>
                <div class="book-section-label">${t.bookSpeedLabel}</div>
                <div class="book-speed-row">${speedButtonsHtml}</div>
            `;

            this.pageContentEl.querySelectorAll('[data-fill-mode]').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.cb.onSelectFillMode?.(btn.dataset.fillMode);
                    this.render();
                });
            });
            this.pageContentEl.querySelectorAll('[data-speed-idx]').forEach((btn) => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.cb.onSelectSpeed?.(Number(btn.dataset.speedIdx));
                    this.render();
                });
            });
            return;
        }

        // TRANG 3: TUY CHON HIEN THI & XOA TRANH
        this.pageContentEl.innerHTML = `
            <div class="book-page-heading">${t.bookTogglesLabel}</div>
            <div class="book-toggle-stack">
                <button type="button" class="book-toggle-btn ${state.showFrontier ? 'on' : ''}" id="bk-toggle-frontier">
                    <span>${t.bookToggleFrontier}</span>
                    <strong>${state.showFrontier ? t.stateOn : t.stateOff}</strong>
                </button>
                <button type="button" class="book-toggle-btn ${state.showSeed ? 'on' : ''}" id="bk-toggle-seed">
                    <span>${t.bookToggleSeed}</span>
                    <strong>${state.showSeed ? t.stateOn : t.stateOff}</strong>
                </button>
                <button type="button" class="book-toggle-btn ${!state.muted ? 'on' : ''}" id="bk-toggle-sound">
                    <span>${t.bookToggleSound}</span>
                    <strong>${!state.muted ? t.stateOn : t.stateOff}</strong>
                </button>
                <button type="button" class="book-toggle-btn" id="bk-toggle-lang">
                    <span>${t.langLabel}</span>
                    <strong>${t.langToggleBtn}</strong>
                </button>
            </div>
            <button type="button" class="book-action-btn" id="bk-reset-canvas">${t.bookResetCanvasBtn}</button>
        `;

        this.pageContentEl.querySelector('#bk-toggle-frontier')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cb.onToggleFrontier?.();
            this.render();
        });
        this.pageContentEl.querySelector('#bk-toggle-seed')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cb.onToggleSeed?.();
            this.render();
        });
        this.pageContentEl.querySelector('#bk-toggle-sound')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cb.onToggleSound?.();
            this.render();
        });
        this.pageContentEl.querySelector('#bk-toggle-lang')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cb.onToggleLang?.();
            this.render();
        });
        this.pageContentEl.querySelector('#bk-reset-canvas')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.cb.onResetCanvas?.();
            this.close(true);
        });
    }

    // ==================== SLOT 9: SO TAY HUONG DAN & LY THUYET (5 TRANG) ====================
    _renderGuideBookPage(i18n) {
        const t = i18n.t;
        const state = this.cb.getState();

        // TRANG 1: CACH CHOI
        if (this.pageIndex === 0) {
            const stepsHtml = t.guideSteps.map((s, i) => `
                <li><span class="book-step-num">${i + 1}</span><span>${s}</span></li>
            `).join('');
            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.guideHowToTitle}</div>
                <p class="book-page-note">${t.guideIntro}</p>
                <ol class="book-step-list">${stepsHtml}</ol>
            `;
            return;
        }

        // TRANG 2: PHIM CO BAN (6 phim dau)
        if (this.pageIndex === 1) {
            const rows = t.guideKeyRows.slice(0, 6).map(([k, desc]) => `
                <div class="book-key-line"><kbd>${k}</kbd><span>${desc}</span></div>
            `).join('');
            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.guideControlsTitle} (1/2)</div>
                <div class="book-key-list">${rows}</div>
            `;
            return;
        }

        // TRANG 3: PHIM THUAT TOAN & MEO THUYET TRINH
        if (this.pageIndex === 2) {
            const rows = t.guideKeyRows.slice(6).map(([k, desc]) => `
                <div class="book-key-line"><kbd>${k}</kbd><span>${desc}</span></div>
            `).join('');
            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.guideControlsTitle} (2/2)</div>
                <div class="book-key-list">${rows}</div>
                <div class="book-tip-box">${t.guidePresentationTip}</div>
            `;
            return;
        }

        // TRANG 4: LY THUYET DO HOA MAY TINH
        if (this.pageIndex === 3) {
            const theoryHtml = t.guideTheoryCards.map((card) => `
                <div class="book-theory-card">
                    <div class="book-theory-title">${card.title}</div>
                    <div class="book-theory-body">${card.body}</div>
                </div>
            `).join('');
            this.pageContentEl.innerHTML = `
                <div class="book-page-heading">${t.guideTheoryTitle}</div>
                <div class="book-theory-list">${theoryHtml}</div>
            `;
            return;
        }

        // TRANG 5: BANG VANG KY LUC
        const playable = LEVELS.filter((l) => !l.isSandbox);
        const recordsHtml = playable.slice((this.pageIndex - 4) * 4, (this.pageIndex - 3) * 4).map((lvl) => {
            const lvlText = i18n.getLevelText(lvl.id);
            const top = state.highscore.getTopScores(lvl.id);
            const bestText = top.length > 0
                ? `${formatTimeMs(top[0].timeMs)} (${Number(top[0].shots) || 0} ${t.hsShotsUnit})`
                : t.hsNoRecord;
            return `
                <div class="book-score-row">
                    <strong>${lvlText.shortName}</strong>
                    <span>${bestText}</span>
                </div>
            `;
        }).join('');

        this.pageContentEl.innerHTML = `
            <div class="book-page-heading">${t.guideRecordsTitle}</div>
            <p class="book-page-note">${t.guideRecordsNote}</p>
            <div class="book-score-list">${recordsHtml}</div>
        `;
    }
}
