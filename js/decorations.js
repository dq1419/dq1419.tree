/**
 * 装饰物几何体工厂。
 *
 * 所有造型都用 Three.js 基础几何体组合而成，不加载任何外部 glTF/OBJ 模型 ——
 * 这样项目仍然是纯前端、零额外资源、CDN importmap 即可运行。
 *
 * 每个 builder 返回 { geometry, material, extra }：
 *   geometry  THREE.BufferGeometry（会交给 InstancedMesh 复用）
 *   material  THREE.Material
 *   extra     可选，需要多个部件叠加时给出额外的 { geometry, material } 数组
 *             （顶饰用；InstancedMesh 装饰物只用主 geometry）
 *
 * 颜色由传入的 palette 决定，不写死色值。
 */
import * as THREE from 'three';

const std = (color, opts = {}) => new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metalness ?? 0.6,
    roughness: opts.roughness ?? 0.3,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0.2,
    map: opts.map ?? null,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
});

/**
 * 程序化贴图缓存：拐杖糖条纹、红包福字等。
 * 用 key 缓存，避免每个装饰物都新建 canvas 纹理。
 */
const textureCache = new Map();
function caneTexture() {
    if (textureCache.has('cane')) return textureCache.get('cane');
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#c8102e';
    for (let i = -128; i < 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 32, 128);
        ctx.lineTo(i + 16, 128); ctx.lineTo(i - 16, 0);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    textureCache.set('cane', tex);
    return tex;
}

/** 金色星光贴图（顶饰辉光用）。 */
function sparkTexture() {
    if (textureCache.has('spark')) return textureCache.get('spark');
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.6)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    textureCache.set('spark', tex);
    return tex;
}

/**
 * 装饰物 builders。键名与 themes.js 的 DECORATIONS[].build 对应。
 * 全部返回单几何体 + 材质（供 InstancedMesh），顶饰另见 buildTopper。
 */
export const builders = {
    sphere: (p) => ({
        geometry: new THREE.SphereGeometry(0.5, 24, 24),
        material: std(p.main, { metalness: 0.95, roughness: 0.12, emissive: p.main, emissiveIntensity: 0.12 }),
    }),
    box: (p) => ({
        geometry: new THREE.BoxGeometry(0.55, 0.55, 0.55),
        material: std(p.main, { metalness: 0.9, roughness: 0.2 }),
    }),
    star: (p) => starShape(p.main, 0.5),
    cane: (p) => ({
        geometry: new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
                new THREE.Vector3(-0.25, -0.5, 0),
                new THREE.Vector3(-0.25, 0.2, 0),
                new THREE.Vector3(-0.1, 0.45, 0),
                new THREE.Vector3(0.2, 0.4, 0),
                new THREE.Vector3(0.32, 0.2, 0),
            ]), 16, 0.1, 8, false),
        material: std(0xffffff, { map: caneTexture(), metalness: 0.2, roughness: 0.4 }),
    }),
    pinecone: (p) => ({
        geometry: new THREE.ConeGeometry(0.32, 0.8, 10),
        material: std(p.accent, { metalness: 0.1, roughness: 0.85 }),
    }),
    bell: (p) => ({
        geometry: new THREE.CylinderGeometry(0.15, 0.38, 0.5, 16, 1, true),
        material: std(p.main, { metalness: 1, roughness: 0.15, side: THREE.DoubleSide }),
    }),
    gift: (p) => ({
        geometry: new THREE.BoxGeometry(0.6, 0.6, 0.6),
        material: std(p.accent, { metalness: 0.4, roughness: 0.35 }),
    }),
    bauble: (p) => ({
        geometry: new THREE.SphereGeometry(0.42, 20, 20),
        material: std(p.accent, { metalness: 0.5, roughness: 0.2, emissive: p.accent, emissiveIntensity: 0.15 }),
    }),
    snowflake: (p) => ({
        geometry: new THREE.OctahedronGeometry(0.4, 0),
        material: std(0xffffff, { metalness: 0.1, roughness: 0.5, transparent: true, opacity: 0.9 }),
    }),
    cake: (p) => ({
        geometry: new THREE.CylinderGeometry(0.4, 0.4, 0.45, 20),
        material: std(0xfff3d6, { metalness: 0.05, roughness: 0.7 }),
    }),
    candle: (p) => ({
        geometry: new THREE.CylinderGeometry(0.09, 0.09, 0.6, 12),
        material: std(p.main, { metalness: 0.1, roughness: 0.6 }),
    }),
    balloon: (p) => ({
        geometry: new THREE.SphereGeometry(0.42, 20, 20),
        material: std(p.main, { metalness: 0.15, roughness: 0.25 }),
    }),
    partyhat: (p) => ({
        geometry: new THREE.ConeGeometry(0.3, 0.65, 16),
        material: std(p.accent, { metalness: 0.3, roughness: 0.4 }),
    }),
    candy: (p) => ({
        geometry: new THREE.TorusGeometry(0.25, 0.12, 10, 16),
        material: std(p.main, { metalness: 0.2, roughness: 0.3 }),
    }),
    trophy: (p) => ({
        geometry: new THREE.CylinderGeometry(0.32, 0.18, 0.55, 16),
        material: std(p.main, { metalness: 1, roughness: 0.15 }),
    }),
    coin: (p) => ({
        geometry: new THREE.CylinderGeometry(0.35, 0.35, 0.08, 24),
        material: std(p.main, { metalness: 1, roughness: 0.2 }),
    }),
    diamond: (p) => ({
        geometry: new THREE.OctahedronGeometry(0.42, 0),
        material: std(p.glow, { metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.85 }),
    }),
    medal: (p) => ({
        geometry: new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24),
        material: std(p.main, { metalness: 1, roughness: 0.25 }),
    }),
    heart: (p) => heartShape(p.main, 0.5),
    ring: (p) => ({
        geometry: new THREE.TorusGeometry(0.32, 0.1, 12, 24),
        material: std(p.main, { metalness: 1, roughness: 0.1 }),
    }),
    rose: (p) => ({
        geometry: new THREE.DodecahedronGeometry(0.38, 0),
        material: std(p.main, { metalness: 0.1, roughness: 0.6 }),
    }),
    pearl: (p) => ({
        geometry: new THREE.SphereGeometry(0.35, 20, 20),
        material: std(0xfffaf0, { metalness: 0.1, roughness: 0.15 }),
    }),
    champagne: (p) => ({
        geometry: new THREE.CylinderGeometry(0.22, 0.12, 0.5, 16, 1, true),
        material: std(0xffffff, { metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
    }),
    lantern: (p) => ({
        geometry: new THREE.SphereGeometry(0.45, 20, 16),
        material: std(p.accent, { metalness: 0.2, roughness: 0.5, emissive: p.accent, emissiveIntensity: 0.3 }),
    }),
    redpacket: (p) => ({
        geometry: new THREE.BoxGeometry(0.35, 0.5, 0.06),
        material: std(p.accent, { metalness: 0.3, roughness: 0.4 }),
    }),
    ingot: (p) => ({
        geometry: new THREE.TorusGeometry(0.28, 0.16, 8, 16, Math.PI),
        material: std(p.main, { metalness: 1, roughness: 0.2 }),
    }),
    firecracker: (p) => ({
        geometry: new THREE.CylinderGeometry(0.12, 0.12, 0.55, 12),
        material: std(p.accent, { metalness: 0.2, roughness: 0.4 }),
    }),
    knot: (p) => ({
        geometry: new THREE.TorusKnotGeometry(0.25, 0.08, 48, 8),
        material: std(p.accent, { metalness: 0.5, roughness: 0.3 }),
    }),
};

/** 五角星挤出几何体。 */
function starShape(color, size) {
    const shape = new THREE.Shape();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts + Math.PI / 2;
        const r = i % 2 === 0 ? size : size * 0.45;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: size * 0.3, bevelEnabled: true,
        bevelThickness: size * 0.08, bevelSize: size * 0.08, bevelSegments: 2,
    });
    geometry.center();
    return { geometry, material: std(color, { metalness: 0.9, roughness: 0.1, emissive: color, emissiveIntensity: 0.3 }) };
}

/** 爱心挤出几何体。 */
function heartShape(color, size) {
    const s = new THREE.Shape();
    const x = 0, y = 0;
    s.moveTo(x, y + size * 0.3);
    s.bezierCurveTo(x, y + size * 0.6, x - size, y + size * 0.9, x - size, y + size * 0.2);
    s.bezierCurveTo(x - size, y - size * 0.4, x, y - size * 0.5, x, y - size);
    s.bezierCurveTo(x, y - size * 0.5, x + size, y - size * 0.4, x + size, y + size * 0.2);
    s.bezierCurveTo(x + size, y + size * 0.9, x, y + size * 0.6, x, y + size * 0.3);
    const geometry = new THREE.ExtrudeGeometry(s, {
        depth: size * 0.35, bevelEnabled: true,
        bevelThickness: size * 0.06, bevelSize: size * 0.06, bevelSegments: 2,
    });
    geometry.center();
    geometry.scale(0.55, 0.55, 0.55);
    return { geometry, material: std(color, { metalness: 0.4, roughness: 0.25, emissive: color, emissiveIntensity: 0.15 }) };
}

/**
 * 顶饰工厂。顶饰只有一个，可以用多部件组合，返回 THREE.Group。
 * billboard（始终正对镜头）由 tree.js 的 updateStar 统一处理。
 */
export function buildTopper(type, p) {
    const group = new THREE.Group();
    const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); group.add(m); return m; };
    const gold = std(p.glow, { metalness: 0.95, roughness: 0.1, emissive: p.glow, emissiveIntensity: 0.9 });

    switch (type) {
        case 'star': {
            const s = starShape(p.glow, 1.5);
            add(s.geometry, s.material);
            break;
        }
        case 'heart': {
            const h = heartShape(p.main, 1.6);
            add(h.geometry, h.material);
            break;
        }
        case 'diamond': {
            add(new THREE.OctahedronGeometry(1.2, 0),
                std(p.glow, { metalness: 0.3, roughness: 0.02, transparent: true, opacity: 0.85, emissive: p.glow, emissiveIntensity: 0.4 }));
            break;
        }
        case 'crown': {
            const ring = add(new THREE.CylinderGeometry(0.9, 1.0, 0.5, 16, 1, true), gold);
            ring.material.side = THREE.DoubleSide;
            for (let i = 0; i < 5; i++) {
                const a = (i / 5) * Math.PI * 2;
                const spike = add(new THREE.ConeGeometry(0.18, 0.7, 8), gold);
                spike.position.set(Math.cos(a) * 0.9, 0.55, Math.sin(a) * 0.9);
            }
            break;
        }
        case 'rose': {
            add(new THREE.DodecahedronGeometry(1.1, 1),
                std(p.main, { metalness: 0.1, roughness: 0.55, emissive: p.main, emissiveIntensity: 0.2 }));
            break;
        }
        case 'ring': {
            add(new THREE.TorusGeometry(0.9, 0.22, 16, 32), gold);
            add(new THREE.OctahedronGeometry(0.35, 0),
                std(p.glow, { metalness: 0.3, roughness: 0.05, emissive: p.glow, emissiveIntensity: 0.5 }))
                .position.set(0, 1.05, 0);
            break;
        }
        case 'lantern': {
            const body = add(new THREE.SphereGeometry(1.0, 24, 16),
                std(p.accent, { metalness: 0.2, roughness: 0.5, emissive: p.accent, emissiveIntensity: 0.4 }));
            body.scale.set(1, 0.85, 1);
            add(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 16), gold).position.y = 1.0;
            add(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 16), gold).position.y = -1.0;
            break;
        }
        case 'snowman': {
            add(new THREE.SphereGeometry(0.7, 20, 20), std(0xffffff, { metalness: 0, roughness: 0.8 })).position.y = -0.5;
            add(new THREE.SphereGeometry(0.5, 20, 20), std(0xffffff, { metalness: 0, roughness: 0.8 })).position.y = 0.55;
            add(new THREE.ConeGeometry(0.42, 0.8, 16), std(p.accent, { metalness: 0.2, roughness: 0.5 })).position.y = 1.4;
            break;
        }
        case 'trophy': {
            add(new THREE.CylinderGeometry(0.75, 0.4, 1.1, 20), gold).position.y = 0.2;
            add(new THREE.TorusGeometry(0.45, 0.12, 8, 20, Math.PI), gold).position.set(-0.75, 0.5, 0);
            add(new THREE.TorusGeometry(0.45, 0.12, 8, 20, Math.PI), gold).position.set(0.75, 0.5, 0);
            add(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 20), gold).position.y = -0.6;
            break;
        }
        case 'balloon': {
            add(new THREE.SphereGeometry(0.9, 20, 20),
                std(p.main, { metalness: 0.15, roughness: 0.25 })).scale.set(0.9, 1.1, 0.9);
            add(new THREE.ConeGeometry(0.12, 0.25, 8), gold).position.y = -1.0;
            break;
        }
        default: {
            const s = starShape(p.glow, 1.5);
            add(s.geometry, s.material);
        }
    }
    return group;
}

/** 供氛围粒子使用的贴图：不同造型的软形状。 */
export function ambientTexture(kind) {
    const key = `ambient-${kind}`;
    if (textureCache.has(key)) return textureCache.get(key);
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 64, 64);

    if (kind === 'ribbon') {
        // 细长彩带
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(24, 6, 16, 52);
    } else if (kind === 'petal') {
        // 花瓣：椭圆
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(32, 32, 12, 24, Math.PI / 5, 0, Math.PI * 2);
        ctx.fill();
    } else if (kind === 'sparkle' || kind === 'ember') {
        // 四角星屑
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.4, 'rgba(255,255,255,0.5)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
    } else {
        // 默认软圆点（雪花）
        const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.6)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(c);
    textureCache.set(key, tex);
    return tex;
}
