/**
 * 全局配置与运行时状态。
 * 想调效果基本只改这一个文件就够了。
 */

export const CONFIG = {
    quality: {
        high:   { count: 1500, dustCount: 2000, snowCount: 1000, pixelRatio: 2 },
        medium: { count: 1000, dustCount: 1200, snowCount: 600,  pixelRatio: 1.5 },
        low:    { count: 700,  dustCount: 700,  snowCount: 400,  pixelRatio: 1 },
    },

    particles: {
        treeHeight: 24,
        treeRadius: 8,
    },

    render: {},

    camera: {
        z: 50,
        minDistance: 15,
        maxDistance: 120,
    },

    photos: {
        maxCount: 120,
        loops: 3,
        placeholderCount: 5,
    },

    preload: {
        manifest: './images/manifest.json',
        // 默认示例图留空：无本地照片时走程序化占位图（零境外依赖、加载更快）
        fallbackImages: [],
    },

    gestures: {
        fistExtensionRatio: 1.5,
        openExtensionRatio: 1.7,
        pinchRatio: 0.35,
        minHandSize: 0.02,
    },
};

/** 运行时状态，模块之间共享读写。 */
export const STATE = {
    mode: 'TREE',                  // TREE | SCATTER | FOCUS
    focusTarget: null,
    hand: { detected: false, x: 0, y: 0 },
    rotation: { x: 0, y: 0 },
    userControllingCamera: false,

    /**
     * 当前主题选择。decorations / topper 为 null 表示用场景默认值。
     * 由 themes.js 的 applyTheme 填充，localStorage 记忆。
     */
    theme: {
        scene: 'christmas',
        paletteIndex: 0,
        decorations: null,
        topper: null,
    },
};

/** 按设备能力挑一档画质。 */
export function applyQuality() {
    const forced = new URLSearchParams(location.search).get('quality');
    const valid = forced !== null && Object.prototype.hasOwnProperty.call(CONFIG.quality, forced);
    const tier = valid ? forced : detectTier();

    const { count, dustCount, snowCount, pixelRatio } = CONFIG.quality[tier];
    Object.assign(CONFIG.particles, { count, dustCount, snowCount });
    Object.assign(CONFIG.render, { pixelRatio });
    CONFIG.activeQuality = tier;
    return tier;
}

function detectTier() {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 4;
    const narrow = Math.min(window.innerWidth, window.innerHeight) < 500;

    if (isTouch && (narrow || cores <= 4)) return 'low';
    if (isTouch || cores <= 4) return 'medium';
    return 'high';
}
