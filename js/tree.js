/**
 * 树身：装饰物（由当前主题决定）、顶饰（可更换）、悬浮金尘。
 *
 * 装饰物和金尘全部走 InstancedMesh：同一种「几何体 + 材质」只提交一次 draw call。
 * 主题切换时由 rebuildTree() 先销毁旧实例再按新主题重建，避免显存泄漏。
 */
import * as THREE from 'three';
import { CONFIG, STATE } from './config.js';
import { mainGroup, camera, clock } from './scene.js';
import { Particle, particleSystem, registerInstancedMesh, unregisterInstancedMesh } from './particle.js';
import { DECORATIONS, getPalette, resolveDecorations, resolveTopper } from './themes.js';
import { builders, buildTopper } from './decorations.js';

let star = null;

/** 当前已创建的装饰物 InstancedMesh 列表，供销毁用。 */
let decorationMeshes = [];
/** 当前装饰物对应的 Particle，供销毁用。 */
let decorationParticles = [];

export function createTree() {
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);
    const decoIds = resolveDecorations(STATE.theme);

    // 按权重把总名额分配给选中的装饰物
    const kinds = decoIds.map((id) => ({
        id,
        def: DECORATIONS[id],
        weight: DECORATIONS[id]?.weight ?? 0.1,
    })).filter((k) => k.def && builders[k.def.build]);

    const assignments = rollKinds(kinds, CONFIG.particles.count);

    kinds.forEach((kind, k) => {
        const total = assignments[k];
        if (!total) return;

        const built = builders[kind.def.build](palette);
        const instanced = makeInstancedMesh(built.geometry, built.material, total);

        for (let i = 0; i < total; i++) {
            const holder = new THREE.Object3D();
            holder.scale.setScalar(0.4 + Math.random() * 0.5);
            holder.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
            const p = new Particle(holder, kind.id, false, { mesh: instanced, index: i });
            particleSystem.push(p);
            decorationParticles.push(p);
        }
    });

    star = createTopperMesh();
    mainGroup.add(star);
}

/** 按权重把 total 个名额分配给各种装饰物。 */
function rollKinds(kinds, total) {
    const counts = new Array(kinds.length).fill(0);
    const sum = kinds.reduce((s, k) => s + k.weight, 0) || 1;
    for (let i = 0; i < total; i++) {
        let r = Math.random() * sum;
        let k = 0;
        while (k < kinds.length - 1 && (r -= kinds[k].weight) >= 0) k++;
        counts[k]++;
    }
    return counts;
}

function makeInstancedMesh(geometry, material, count, track = true) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mainGroup.add(mesh);
    registerInstancedMesh(mesh);
    if (track) decorationMeshes.push(mesh);
    return mesh;
}

/**
 * 销毁当前装饰物 + 顶饰，释放几何体/材质。
 * 只动装饰物相关对象，照片、金尘、雪花不受影响。
 */
export function disposeTree() {
    // 从粒子系统移除装饰物粒子
    for (const p of decorationParticles) {
        const idx = particleSystem.indexOf(p);
        if (idx !== -1) particleSystem.splice(idx, 1);
    }
    decorationParticles = [];

    // 销毁 InstancedMesh 及其几何体/材质
    for (const mesh of decorationMeshes) {
        unregisterInstancedMesh(mesh);
        mainGroup.remove(mesh);
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material?.dispose();
    }
    decorationMeshes = [];

    if (star) {
        mainGroup.remove(star);
        star.traverse((o) => {
            if (o.isMesh) {
                o.geometry?.dispose();
                if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
                else o.material?.dispose();
            }
        });
        star = null;
    }
}

/** 用当前主题重建装饰物 + 顶饰。 */
export function rebuildTree() {
    disposeTree();
    createTree();
}

/** 顶饰始终正对镜头 + 轻微呼吸。 */
export function updateStar() {
    if (!star) return;
    star.lookAt(camera.position);
    star.material && (star.material.emissiveIntensity = 1.0 + 0.35 * Math.sin(clock.elapsedTime * 1.6));

    // 顶饰是 Group 时，遍历子网格做呼吸
    if (star.isGroup) {
        star.traverse((o) => {
            if (o.isMesh && o.material?.emissiveIntensity !== undefined) {
                o.material.emissiveIntensity = 0.7 + 0.3 * Math.sin(clock.elapsedTime * 1.6);
            }
        });
    }
}

function createTopperMesh() {
    const palette = getPalette(STATE.theme.scene, STATE.theme.paletteIndex);
    const topperId = resolveTopper(STATE.theme);
    const group = buildTopper(topperId, palette);
    group.position.set(0, CONFIG.particles.treeHeight / 2 + 1.2, 0);
    return group;
}

/** 悬浮的金色尘埃，只在「散开」状态下可见（不随主题变化）。 */
export function createDust() {
    const count = CONFIG.particles.dustCount;
    if (!count) return;
    const geometry = new THREE.TetrahedronGeometry(0.08, 0);
    const material = new THREE.MeshBasicMaterial({ color: 0xffeebb, transparent: true, opacity: 0.8 });
    // 金尘不进 decorationMeshes，主题切换时保留
    const instanced = makeInstancedMesh(geometry, material, count, false);
    for (let i = 0; i < count; i++) {
        const holder = new THREE.Object3D();
        holder.scale.setScalar(0.5 + Math.random());
        particleSystem.push(new Particle(holder, 'DUST', true, { mesh: instanced, index: i }));
    }
}
