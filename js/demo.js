/**
 * 演示模式（?demo=1）：自动循环三种形态，隐藏 UI，用于录屏/大屏。
 */
import { STATE } from './config.js';

const SEQUENCE = [
    { mode: 'TREE', hold: 6 },
    { mode: 'SCATTER', hold: 5 },
    { mode: 'FOCUS', hold: 4 },
];
let active = false;
let step = 0;
let elapsed = 0;

export function isDemoMode() { return active; }

export function initDemo(pickFocusTarget) {
    active = new URLSearchParams(location.search).get('demo') === '1';
    if (!active) return false;
    document.body.classList.add('ui-hidden-all');
    STATE.mode = SEQUENCE[0].mode;
    onEnter(SEQUENCE[0].mode, pickFocusTarget);
    return true;
}

export function updateDemo(dt, pickFocusTarget) {
    if (!active) return;
    elapsed += dt;
    if (elapsed < SEQUENCE[step].hold) return;
    elapsed = 0;
    step = (step + 1) % SEQUENCE.length;
    STATE.mode = SEQUENCE[step].mode;
    onEnter(STATE.mode, pickFocusTarget);
}

function onEnter(mode, pickFocusTarget) {
    STATE.focusTarget = mode === 'FOCUS' ? pickFocusTarget() : null;
}
