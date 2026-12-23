/**
 * 把当前画面导出成一张可以直接发出去的图片。
 * 标题按当前场景动态生成；水印为项目地址（可在 WATERMARK 处修改）。
 */
import { composer, renderer } from './scene.js';
import { STATE } from './config.js';
import { getScene } from './themes.js';

// TODO: 上传到你的 GitHub 后，把下面改成你自己的仓库地址，导出的图片会带上它。
const WATERMARK = 'github.com/dq1419/dq1419.tree';

export async function saveImage() {
    const gl = renderer.domElement;
    composer.render();

    const canvas = document.createElement('canvas');
    canvas.width = gl.width;
    canvas.height = gl.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(gl, 0, 0);

    const title = getScene(STATE.theme.scene).title;
    const sceneId = STATE.theme.scene;
    drawTitle(ctx, canvas.width, canvas.height, title);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) return false;

    const url = URL.createObjectURL(blob);
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const filename = `${sceneId}-tree-${stamp}.png`;

    const opened = isIOS() ? window.open(url, '_blank') : clickDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return Boolean(opened);
}

function clickDownload(url, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    link.click();
    return true;
}

function isIOS() {
    const ua = navigator.userAgent;
    return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function drawTitle(ctx, width, height, title) {
    const scale = width / 1600;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(252, 238, 167, 0.5)';
    ctx.shadowBlur = 40 * scale;
    const size = Math.round(52 * scale);
    ctx.font = `400 ${size}px "Songti SC", "STSong", "SimSun", serif`;
    ctx.letterSpacing = `${Math.round(6 * scale)}px`;
    const gradient = ctx.createLinearGradient(0, 60 * scale, 0, 60 * scale + size);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#eebb66');
    ctx.fillStyle = gradient;
    ctx.fillText(title, width / 2, (60 + 52) * scale);
    ctx.shadowBlur = 0;
    ctx.letterSpacing = '0px';
    ctx.font = `400 ${Math.round(14 * scale)}px ui-monospace, Menlo, monospace`;
    ctx.fillStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.textAlign = 'right';
    ctx.fillText(WATERMARK, width - 28 * scale, height - 24 * scale);
}
