/**
 * 界面：加载遮罩、上传按钮、首次引导、保存图片、快捷键、状态条、主题面板。
 */
import { STATE } from './config.js';
import { handleImageUpload, updateFrameColor } from './photos.js';
import { saveImage } from './capture.js';
import { isDemoMode } from './demo.js';
import { getPalette } from './themes.js';
import { initPanel } from './panel.js';

const SEEN_KEY = 'grand-luxury-tree:onboarded';
let statusEl = null;
let debugEl = null;
let onboardingEl = null;
let titleEl = null;

export function initUI() {
    statusEl = document.getElementById('status-info');
    debugEl = document.getElementById('debug-info');
    onboardingEl = document.getElementById('onboarding');
    titleEl = document.getElementById('scene-title');

    document.getElementById('file-input').addEventListener('change', handleImageUpload);
    document.getElementById('folder-input').addEventListener('change', handleImageUpload);
    document.getElementById('save-btn').addEventListener('click', onSave);
    document.getElementById('help-btn').addEventListener('click', () => toggleOnboarding(true));
    document.getElementById('onboarding-close').addEventListener('click', () => toggleOnboarding(false));

    // 手机端：设置按钮控制侧边抽屉；选中任一功能后自动收起
    const controlsWrapper = document.getElementById('controls-wrapper');
    const settingsToggle = document.getElementById('settings-toggle');
    const controlsMenu = document.getElementById('controls-menu');
    if (settingsToggle && controlsWrapper) {
        settingsToggle.addEventListener('click', () => {
            const open = controlsWrapper.classList.toggle('menu-open');
            settingsToggle.setAttribute('aria-expanded', String(open));
        });
        if (controlsMenu) {
            controlsMenu.querySelectorAll('button, label').forEach((el) => {
                el.addEventListener('click', () => {
                    controlsWrapper.classList.remove('menu-open');
                    settingsToggle.setAttribute('aria-expanded', 'false');
                });
            });
        }
    }

    window.addEventListener('keydown', onKeyDown);
    initPanel();

    // 初始标题与照片框颜色跟随主题
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);
    setTitleFromState();
    updateFrameColor(palette.main);

    if (!isDemoMode() && !hasSeenOnboarding()) toggleOnboarding(true);
}

function hasSeenOnboarding() {
    try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
}

function toggleOnboarding(show) {
    if (!onboardingEl) return;
    onboardingEl.hidden = !show;
    if (show) return;
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* 忽略 */ }
}

/** 供 themeManager 调用：切换主题时同步标题 + 照片框颜色。 */
export function setTitle(text) {
    if (titleEl) titleEl.textContent = text;
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);
    updateFrameColor(palette.main);
}

function setTitleFromState() {
    import('./themes.js').then(({ getScene }) => {
        setTitle(getScene(STATE.theme.scene).title);
    });
}

async function onSave(e) {
    const btn = e.currentTarget;
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '保存中…';
    try {
        const ok = await saveImage();
        btn.textContent = ok ? '已保存' : '失败';
    } catch (err) {
        console.error('[tree] 保存图片失败', err);
        btn.textContent = '失败';
    }
    setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 1600);
}

function onKeyDown(e) {
    if (e.target instanceof HTMLInputElement) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isDemoMode()) return;
    if (e.key === 'Escape') { toggleOnboarding(false); return; }
    switch (e.key.toLowerCase()) {
        case 'h': document.body.classList.toggle('ui-hidden-all'); break;
        case 'd': document.body.classList.toggle('debug-visible'); break;
        case 't': STATE.mode = 'TREE'; STATE.focusTarget = null; break;
        case 's': STATE.mode = 'SCATTER'; STATE.focusTarget = null; break;
    }
}

export function setStatus(text) { if (statusEl) statusEl.textContent = text; }
export function setDebug(text) { if (debugEl) debugEl.textContent = text; }
export function hideLoader() {
    if (typeof window.__hideLoaderFallback === 'function') {
        window.__hideLoaderFallback();
        return;
    }
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 800);
}
