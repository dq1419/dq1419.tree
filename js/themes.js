/**
 * 主题配置中心：5 个场景的全部可变视觉参数。
 * 数据驱动 —— 面板只改这里的值，场景重建逻辑读这里的值。
 *
 * 结构：
 *   DECORATIONS  装饰物注册表（id → 名称/权重/几何体工厂标识）
 *   TOPPERS      顶饰注册表（可选范围，跨场景通用）
 *   SCENES       5 个场景：每场景 6 套配色 + 可用装饰 + 默认顶饰 + 氛围粒子
 *   AMBIENT      氛围粒子类型说明（生日彩带 / 婚礼花瓣 / …）
 */

/** 装饰物注册表。build 对应 decorations.js 中 builders 的键名。 */
export const DECORATIONS = {
    sphere:     { label: '金球',   weight: 0.20, build: 'sphere' },
    box:        { label: '礼盒',   weight: 0.16, build: 'box' },
    star:       { label: '星星',   weight: 0.10, build: 'star' },
    cane:       { label: '拐杖糖', weight: 0.08, build: 'cane' },
    pinecone:   { label: '松果',   weight: 0.06, build: 'pinecone' },
    bell:       { label: '铃铛',   weight: 0.06, build: 'bell' },
    gift:       { label: '礼物',   weight: 0.08, build: 'gift' },
    bauble:     { label: '彩球',   weight: 0.10, build: 'bauble' },
    snowflake:  { label: '雪花',   weight: 0.06, build: 'snowflake' },
    cake:       { label: '蛋糕',   weight: 0.08, build: 'cake' },
    candle:     { label: '蜡烛',   weight: 0.06, build: 'candle' },
    balloon:    { label: '气球',   weight: 0.10, build: 'balloon' },
    partyhat:   { label: '派对帽', weight: 0.06, build: 'partyhat' },
    candy:      { label: '糖果',   weight: 0.08, build: 'candy' },
    trophy:     { label: '奖杯',   weight: 0.06, build: 'trophy' },
    coin:       { label: '金币',   weight: 0.10, build: 'coin' },
    diamond:    { label: '钻石',   weight: 0.06, build: 'diamond' },
    medal:      { label: '勋章',   weight: 0.06, build: 'medal' },
    heart:      { label: '爱心',   weight: 0.10, build: 'heart' },
    ring:       { label: '戒指',   weight: 0.06, build: 'ring' },
    rose:       { label: '玫瑰',   weight: 0.06, build: 'rose' },
    pearl:      { label: '珍珠',   weight: 0.08, build: 'pearl' },
    champagne:  { label: '香槟杯', weight: 0.06, build: 'champagne' },
    lantern:    { label: '灯笼',   weight: 0.08, build: 'lantern' },
    redpacket:  { label: '红包',   weight: 0.08, build: 'redpacket' },
    ingot:      { label: '元宝',   weight: 0.06, build: 'ingot' },
    firecracker:{ label: '鞭炮',   weight: 0.06, build: 'firecracker' },
    knot:       { label: '中国结', weight: 0.06, build: 'knot' },
};

/** 顶饰注册表：用户可在面板里任选一个替换树顶。 */
export const TOPPERS = {
    star:     { label: '五角星' },
    heart:    { label: '爱心' },
    diamond:  { label: '钻石' },
    crown:    { label: '皇冠' },
    rose:     { label: '玫瑰' },
    ring:     { label: '戒指' },
    lantern:  { label: '灯笼' },
    snowman:  { label: '雪人' },
    trophy:   { label: '奖杯' },
    balloon:  { label: '气球' },
};

export const AMBIENT = {
    snow:    { label: '雪花' },
    ribbon:  { label: '彩带' },
    petal:   { label: '花瓣' },
    sparkle: { label: '星屑' },
    ember:   { label: '金屑' },
};

/**
 * 5 个场景。
 * palette: { name, bg, main, accent, glow, ambient }
 *   bg      背景/雾色
 *   main    装饰主色（暖金/粉/…）
 *   accent  点缀色
 *   glow    辉光与顶饰光色
 *   ambient 氛围粒子颜色
 */
export const SCENES = {
    christmas: {
        label: '圣诞',
        title: '圣诞快乐',
        ambient: 'snow',
        defaultTopper: 'star',
        decorations: ['sphere', 'box', 'star', 'cane', 'pinecone', 'bell', 'gift', 'bauble', 'snowflake'],
        defaultDecorations: ['sphere', 'box', 'cane', 'gift', 'bauble', 'bell'],
        palettes: [
            { name: '午夜蓝金', bg: 0x050d1a, main: 0xffd966, accent: 0x990000, glow: 0xffd966, ambient: 0xffffff },
            { name: '酒红鎏金', bg: 0x1a0508, main: 0xffd966, accent: 0xc8102e, glow: 0xffb84d, ambient: 0xffe4b5 },
            { name: '松绿鎏金', bg: 0x03180a, main: 0xffd966, accent: 0x0b4a2b, glow: 0xffdf80, ambient: 0xe8f5e9 },
            { name: '雪夜银蓝', bg: 0x0a1420, main: 0xc0c8d0, accent: 0x7fa8c9, glow: 0xdfe8f0, ambient: 0xffffff },
            { name: '曜石黑金', bg: 0x0a0a0a, main: 0xd4af37, accent: 0x8b6914, glow: 0xffd700, ambient: 0xfff8dc },
            { name: '深林古铜', bg: 0x041a10, main: 0xc8763c, accent: 0x1e5c3a, glow: 0xe8a060, ambient: 0xf0e6d2 },
        ],
    },
    birthday: {
        label: '生日',
        title: '生日快乐',
        ambient: 'ribbon',
        defaultTopper: 'crown',
        decorations: ['sphere', 'box', 'star', 'cake', 'candle', 'balloon', 'partyhat', 'candy', 'gift'],
        defaultDecorations: ['cake', 'candle', 'balloon', 'gift', 'candy', 'sphere'],
        palettes: [
            { name: '樱花粉金', bg: 0x1a0d14, main: 0xffb6c1, accent: 0xffd966, glow: 0xffc0cb, ambient: 0xffb6c1 },
            { name: '晴空蔚蓝', bg: 0x0a1428, main: 0x7ec8e3, accent: 0xffd166, glow: 0x90d5ff, ambient: 0xb3e5fc },
            { name: '薄荷清绿', bg: 0x0a1a14, main: 0x8ee6b8, accent: 0xffd966, glow: 0xa8f0c8, ambient: 0xc8f5dc },
            { name: '梦幻紫金', bg: 0x140a1f, main: 0xc9a3ff, accent: 0xffd966, glow: 0xd8b4fe, ambient: 0xe1d5f5 },
            { name: '珊瑚暖橙', bg: 0x1a0f0a, main: 0xff9e7d, accent: 0xffd166, glow: 0xffb08a, ambient: 0xffccb0 },
            { name: '奶油甜白', bg: 0x181510, main: 0xfff3d6, accent: 0xff8fa3, glow: 0xfff8e7, ambient: 0xfffaf0 },
        ],
    },
    anniversary: {
        label: '企业周年庆',
        title: '周年庆典',
        ambient: 'sparkle',
        defaultTopper: 'trophy',
        decorations: ['sphere', 'box', 'star', 'trophy', 'coin', 'diamond', 'medal', 'gift'],
        defaultDecorations: ['sphere', 'box', 'coin', 'trophy', 'diamond', 'star'],
        palettes: [
            { name: '藏青鎏金', bg: 0x0a1226, main: 0xd4af37, accent: 0x2a4a7f, glow: 0xffd966, ambient: 0xffe9a8 },
            { name: '曜石黑金', bg: 0x080808, main: 0xd4af37, accent: 0x7a7a7a, glow: 0xffd700, ambient: 0xfff8dc },
            { name: '酒红鎏金', bg: 0x1a0a0a, main: 0xd4af37, accent: 0x8b1a1a, glow: 0xffcc66, ambient: 0xffe0b2 },
            { name: '深绿鎏金', bg: 0x061a10, main: 0xd4af37, accent: 0x1e5c3a, glow: 0xffdf80, ambient: 0xf0e6c8 },
            { name: '铂金纯白', bg: 0x101418, main: 0xe6e8ea, accent: 0xd4af37, glow: 0xffffff, ambient: 0xf5f5f5 },
            { name: '钢蓝银辉', bg: 0x0a1016, main: 0xb0bec5, accent: 0x546e7a, glow: 0xcfd8dc, ambient: 0xeceff1 },
        ],
    },
    wedding: {
        label: '婚礼',
        title: '永结同心',
        ambient: 'petal',
        defaultTopper: 'heart',
        decorations: ['sphere', 'star', 'heart', 'ring', 'rose', 'pearl', 'champagne', 'diamond'],
        defaultDecorations: ['heart', 'rose', 'pearl', 'ring', 'sphere', 'star'],
        palettes: [
            { name: '象牙香槟', bg: 0x16120e, main: 0xf5e6d3, accent: 0xd4af37, glow: 0xfff5e6, ambient: 0xfffaf0 },
            { name: '玫瑰粉金', bg: 0x1a0f14, main: 0xf4b8c0, accent: 0xd4af37, glow: 0xffcdd2, ambient: 0xfce4ec },
            { name: '雾霾蓝灰', bg: 0x0e1418, main: 0xa8c0cc, accent: 0xe0c8a0, glow: 0xc5d9e0, ambient: 0xe3f2fd },
            { name: '香槟金辉', bg: 0x14100a, main: 0xe8d4a8, accent: 0xc8a45c, glow: 0xf5e6c8, ambient: 0xfff8e1 },
            { name: '淡紫罗兰', bg: 0x120e18, main: 0xd8c0e0, accent: 0xd4af37, glow: 0xe8d5f0, ambient: 0xf3e5f5 },
            { name: '墨绿描金', bg: 0x061410, main: 0xd4af37, accent: 0x2e5c48, glow: 0xe8d8a0, ambient: 0xe8f5e9 },
        ],
    },
    newyear: {
        label: '新年',
        title: '新年快乐',
        ambient: 'ember',
        defaultTopper: 'lantern',
        decorations: ['sphere', 'box', 'star', 'lantern', 'redpacket', 'ingot', 'firecracker', 'knot'],
        defaultDecorations: ['lantern', 'redpacket', 'ingot', 'sphere', 'box', 'knot'],
        palettes: [
            { name: '中国红金', bg: 0x1a0505, main: 0xffd966, accent: 0xd32f2f, glow: 0xff9800, ambient: 0xffcc80 },
            { name: '正红喜庆', bg: 0x120404, main: 0xff5252, accent: 0xffd966, glow: 0xff8a80, ambient: 0xffe0b2 },
            { name: '深红鎏金', bg: 0x140808, main: 0xe6b84d, accent: 0xa31515, glow: 0xffb300, ambient: 0xffd54f },
            { name: '金碧辉煌', bg: 0x14100a, main: 0xffd700, accent: 0xff8f00, glow: 0xffd54f, ambient: 0xfff59d },
            { name: '红白新雪', bg: 0x100808, main: 0xffffff, accent: 0xe53935, glow: 0xffcdd2, ambient: 0xffffff },
            { name: '陈酿绛红', bg: 0x140506, main: 0xc9a227, accent: 0x7b1e1e, glow: 0xe6b84d, ambient: 0xf8bbd0 },
        ],
    },
};

/** 取当前主题配置（含兜底）。 */
export function getScene(id) {
    return SCENES[id] || SCENES.christmas;
}

/** 取当前配色（含兜底）。 */
export function getPalette(sceneId, paletteIndex) {
    const scene = getScene(sceneId);
    return scene.palettes[paletteIndex] || scene.palettes[0];
}

/** 解析最终生效的装饰物 id 列表（用户选择优先，否则场景默认）。 */
export function resolveDecorations(theme) {
    const scene = getScene(theme.scene);
    const chosen = Array.isArray(theme.decorations) && theme.decorations.length
        ? theme.decorations.filter((id) => scene.decorations.includes(id))
        : [];
    return chosen.length ? chosen : scene.defaultDecorations;
}

/** 解析最终生效的顶饰 id。 */
export function resolveTopper(theme) {
    const scene = getScene(theme.scene);
    return theme.topper && TOPPERS[theme.topper] ? theme.topper : scene.defaultTopper;
}
