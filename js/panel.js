/**
 * 主题定制面板：场景 / 配色 / 装饰物 / 顶饰 的选择与实时预览。
 *
 * 交互原则：所有选择先写进 STATE.theme 的「临时副本」，点「应用」才真正
 * 调用 applyTheme 重建场景；这样可以勾选多个装饰、挑好配色一次性生效，
 * 避免每点一下就重建几百个粒子造成卡顿。
 */
import { STATE } from './config.js';
import { SCENES, DECORATIONS, TOPPERS, AMBIENT, resolveDecorations, resolveTopper } from './themes.js';
import { applyTheme } from './themeManager.js';

let draft = null;
let panelEl = null;

const hex = (n) => '#' + n.toString(16).padStart(6, '0');

export function initPanel() {
    panelEl = document.getElementById('theme-panel');
    const toggleBtn = document.getElementById('theme-toggle');
    const closeBtn = document.getElementById('theme-close');
    const applyBtn = document.getElementById('theme-apply');
    const resetBtn = document.getElementById('theme-reset');

    toggleBtn.addEventListener('click', openPanel);
    closeBtn.addEventListener('click', closePanel);
    applyBtn.addEventListener('click', onApply);
    resetBtn.addEventListener('click', onReset);

    // 点遮罩关闭
    panelEl.querySelector('.panel-backdrop').addEventListener('click', closePanel);

    // Esc 关闭
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panelEl.hidden) closePanel();
    });

    // 场景切换是委托事件：重绘场景卡片时不重复绑定
    document.getElementById('scene-grid').addEventListener('click', onSceneClick);
    document.getElementById('palette-grid').addEventListener('click', onPaletteClick);
    document.getElementById('deco-grid').addEventListener('click', onDecoClick);
    document.getElementById('topper-grid').addEventListener('click', onTopperClick);
}

function openPanel() {
    draft = {
        scene: STATE.theme.scene,
        paletteIndex: STATE.theme.paletteIndex,
        decorations: [...resolveDecorations(STATE.theme)],
        topper: resolveTopper(STATE.theme),
    };
    renderAll();
    panelEl.hidden = false;
}

function closePanel() {
    panelEl.hidden = true;
}

/** 草稿是否与当前生效主题一致。 */
function isDirty() {
    if (draft.scene !== STATE.theme.scene) return true;
    if (draft.paletteIndex !== STATE.theme.paletteIndex) return true;
    if (draft.topper !== resolveTopper(STATE.theme)) return true;
    const cur = resolveDecorations(STATE.theme).slice().sort();
    const dft = draft.decorations.slice().sort();
    return cur.length !== dft.length || cur.some((v, i) => v !== dft[i]);
}

function onApply() {
    if (!draft.decorations.length) {
        flash('至少选一个装饰物');
        return;
    }
    applyTheme({
        scene: draft.scene,
        paletteIndex: draft.paletteIndex,
        decorations: draft.decorations,
        topper: draft.topper,
    });
    closePanel();
}

function onReset() {
    const defaults = SCENES[draft.scene];
    draft.paletteIndex = 0;
    draft.decorations = [...defaults.defaultDecorations];
    draft.topper = defaults.defaultTopper;
    renderAll();
}

function onSceneClick(e) {
    const card = e.target.closest('[data-scene]');
    if (!card) return;
    draft.scene = card.dataset.scene;
    const s = SCENES[draft.scene];
    draft.paletteIndex = 0;
    draft.decorations = [...s.defaultDecorations];
    draft.topper = s.defaultTopper;
    renderAll();
}

function onPaletteClick(e) {
    const card = e.target.closest('[data-palette]');
    if (!card) return;
    draft.paletteIndex = Number(card.dataset.palette);
    renderPalettes();
    updatePreview();
}

function onDecoClick(e) {
    const card = e.target.closest('[data-deco]');
    if (!card) return;
    const id = card.dataset.deco;
    const idx = draft.decorations.indexOf(id);
    if (idx >= 0) draft.decorations.splice(idx, 1);
    else draft.decorations.push(id);
    renderDecorations();
}

function onTopperClick(e) {
    const card = e.target.closest('[data-topper]');
    if (!card) return;
    draft.topper = card.dataset.topper;
    renderToppers();
    updatePreview();
}

/** 渲染全部区块。 */
function renderAll() {
    renderScenes();
    renderPalettes();
    renderDecorations();
    renderToppers();
    updatePreview();
    updateApplyBtn();
}

function renderScenes() {
    const grid = document.getElementById('scene-grid');
    grid.innerHTML = Object.entries(SCENES).map(([id, s]) => `
        <button class="scene-card ${id === draft.scene ? 'selected' : ''}" data-scene="${id}" type="button">
            <span class="scene-emoji">${sceneEmoji(id)}</span>
            <span class="scene-name">${s.label}</span>
        </button>
    `).join('');
}

function renderPalettes() {
    const scene = SCENES[draft.scene];
    const grid = document.getElementById('palette-grid');
    grid.innerHTML = scene.palettes.map((p, i) => `
        <button class="palette-card ${i === draft.paletteIndex ? 'selected' : ''}" data-palette="${i}" type="button" title="${p.name}">
            <span class="swatch" style="background:${hex(p.bg)}"></span>
            <span class="swatch" style="background:${hex(p.main)}"></span>
            <span class="swatch" style="background:${hex(p.accent)}"></span>
            <span class="palette-name">${p.name}</span>
        </button>
    `).join('');
}

function renderDecorations() {
    const scene = SCENES[draft.scene];
    const grid = document.getElementById('deco-grid');
    grid.innerHTML = scene.decorations.map((id) => {
        const def = DECORATIONS[id];
        const on = draft.decorations.includes(id);
        return `
        <button class="deco-chip ${on ? 'selected' : ''}" data-deco="${id}" type="button">
            <span class="chip-dot" style="background:${hex(currentPalette().main)}"></span>
            ${def?.label || id}
        </button>`;
    }).join('');
    updateApplyBtn();
}

function renderToppers() {
    const grid = document.getElementById('topper-grid');
    grid.innerHTML = Object.entries(TOPPERS).map(([id, t]) => `
        <button class="deco-chip ${id === draft.topper ? 'selected' : ''}" data-topper="${id}" type="button">${t.label}</button>
    `).join('');
}

function updatePreview() {
    const p = currentPalette();
    const badge = document.getElementById('preview-badge');
    if (!badge) return;
    badge.style.background = `linear-gradient(135deg, ${hex(p.bg)} 0%, ${hex(p.main)} 100%)`;
    const label = document.getElementById('preview-label');
    if (label) label.textContent = `${SCENES[draft.scene].label} · ${p.name} · ${AMBIENT[SCENES[draft.scene].ambient]?.label || ''}`;
}

function updateApplyBtn() {
    const btn = document.getElementById('theme-apply');
    if (!btn) return;
    btn.disabled = !draft.decorations.length;
    btn.textContent = isDirty() ? '应用 ✓' : '应用';
}

function currentPalette() {
    return SCENES[draft.scene].palettes[draft.paletteIndex];
}

function sceneEmoji(id) {
    return { christmas: '🎄', birthday: '🎂', anniversary: '🏆', wedding: '💍', newyear: '🧧' }[id] || '✨';
}

function flash(msg) {
    const el = document.getElementById('panel-flash');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 1600);
}
