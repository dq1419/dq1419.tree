/**
 * 主题切换总调度：把「用户选择」落地到场景。
 *
 * 流程：更新 STATE.theme → 持久化 → 更新场景配色 → 重建装饰物/顶饰 → 重建氛围粒子
 * → 更新页面标题 → 回调 UI 刷新。
 */
import { STATE } from './config.js';
import { getScene, getPalette } from './themes.js';
import { applyPaletteToScene } from './scene.js';
import { rebuildTree } from './tree.js';
import { rebuildAmbient } from './snow.js';
import { setTitle } from './ui.js';

const STORE_KEY = 'gesture-tree-diy:theme';

/** 从 localStorage 恢复主题；无记录则用 URL 参数或默认。 */
export function loadTheme() {
    let saved = null;
    try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) saved = JSON.parse(raw);
    } catch { /* 隐私模式忽略 */ }

    const params = new URLSearchParams(location.search);
    const urlScene = params.get('theme');

    const scene = urlScene && isValidScene(urlScene)
        ? urlScene
        : (saved?.scene && isValidScene(saved.scene) ? saved.scene : 'christmas');

    STATE.theme = {
        scene,
        paletteIndex: Number.isInteger(saved?.paletteIndex) ? saved.paletteIndex : 0,
        decorations: Array.isArray(saved?.decorations) ? saved.decorations : null,
        topper: saved?.topper || null,
    };
    return STATE.theme;
}

function isValidScene(id) {
    return ['christmas', 'birthday', 'anniversary', 'wedding', 'newyear'].includes(id);
}

/** 持久化当前主题。 */
export function saveTheme() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify(STATE.theme));
    } catch { /* 隐私模式忽略 */ }
}

/**
 * 应用主题到场景。sceneChanged 为 true 时重建装饰物和氛围粒子类型。
 * @param {object} patch 形如 { scene, paletteIndex, decorations, topper }
 * @param {object} opts  { full: true } 表示走完整重建（初始化时）
 */
export function applyTheme(patch = {}, opts = {}) {
    Object.assign(STATE.theme, patch);
    saveTheme();

    const scene = getScene(STATE.theme.scene);
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);

    // 1) 场景配色
    applyPaletteToScene(palette);

    // 2) 装饰物 + 顶饰（含配色变化也要重建材质）
    rebuildTree();

    // 3) 氛围粒子（类型 + 颜色）
    rebuildAmbient(scene.ambient, palette.ambient);

    // 4) 页面标题文字
    setTitle(scene.title);

    // 5) UI 同步
    if (typeof opts.onApplied === 'function') opts.onApplied();
}
