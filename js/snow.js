/**
 * 氛围粒子（飘雪 / 彩带 / 花瓣 / 星屑 / 金屑）。
 * 挂在 scene 而非 mainGroup 上，所以树旋转时粒子不会跟着转。
 * 主题切换时 rebuildAmbient() 先销毁旧系统再按当前主题重建。
 */
import * as THREE from 'three';
import { CONFIG, STATE } from './config.js';
import { scene, clock } from './scene.js';
import { ambientTexture } from './decorations.js';
import { getPalette } from './themes.js';

const AREA = { x: 100, y: 60, z: 60 };
const RESET_BELOW = -30;
const RESET_TO = 30;

let ambientSystem = null;
let fallSpeeds = null;
let swayAmounts = null;
let spinAxes = null;

export function createSnow() {
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);
    const kind = STATE.ambientKind || 'snow';
    rebuildAmbient(kind, palette.ambient);
}

/** 按类型 + 颜色重建氛围粒子。 */
export function rebuildAmbient(kind = 'snow', color = 0xffffff) {
    disposeAmbient();
    STATE.ambientKind = kind;

    const count = CONFIG.particles.snowCount;
    const positions = new Float32Array(count * 3);
    fallSpeeds = new Float32Array(count);
    swayAmounts = new Float32Array(count);
    spinAxes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = THREE.MathUtils.randFloatSpread(AREA.x);
        positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(AREA.y);
        positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(AREA.z);
        const speedBase = kind === 'ribbon' ? 4 : kind === 'petal' ? 5 : 6;
        fallSpeeds[i] = speedBase + Math.random() * 12;
        swayAmounts[i] = 0.1 + Math.random() * 0.6;
        spinAxes[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // 彩带/花瓣稍大，星屑金屑偏小
    const size = kind === 'ribbon' ? 0.9 : kind === 'petal' ? 0.7 : kind === 'sparkle' || kind === 'ember' ? 0.45 : 0.4;
    const material = new THREE.PointsMaterial({
        color,
        size,
        map: ambientTexture(kind),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
    });

    ambientSystem = new THREE.Points(geometry, material);
    ambientSystem.frustumCulled = false;
    scene.add(ambientSystem);
}

export function disposeAmbient() {
    if (!ambientSystem) return;
    scene.remove(ambientSystem);
    ambientSystem.geometry?.dispose();
    ambientSystem.material?.dispose();
    ambientSystem = null;
}

export function updateSnow(dt) {
    if (!ambientSystem) return;
    const positions = ambientSystem.geometry.attributes.position.array;
    const t = clock.elapsedTime;
    const kind = STATE.ambientKind || 'snow';

    for (let i = 0; i < CONFIG.particles.snowCount; i++) {
        positions[i * 3 + 1] -= fallSpeeds[i] * dt;
        // 彩带/花瓣摆动更明显，模拟飘落
        const sway = kind === 'ribbon' || kind === 'petal' ? 1.8 : 1.0;
        positions[i * 3] += Math.sin(t * 2 + spinAxes[i]) * swayAmounts[i] * sway * dt;

        if (positions[i * 3 + 1] < RESET_BELOW) {
            positions[i * 3] = THREE.MathUtils.randFloatSpread(AREA.x);
            positions[i * 3 + 1] = RESET_TO;
            positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(AREA.z);
        }
    }
    ambientSystem.geometry.attributes.position.needsUpdate = true;
}
