# gesture-tree-diy
# 🎄 手势控制 3D 主题树（DIY 版）

**挥挥手，让几千个粒子组成的树炸裂成星云。5 大场景、每场景 6 套配色、装饰物与顶饰自由搭配，还能挂上你自己的照片。**

> 本项目基于 [Timo8848/gesture-Christmas_tree-3d_with_photo](https://github.com/Timo8848/gesture-Christmas_tree-3d_with_photo) 改造，遵循其 MIT 协议。原作者版权归原作者所有。

纯前端、无框架、无构建步骤。**全部依赖已内置在 `vendor/`，运行时不请求任何外部 CDN**，断网可用（手势识别除外）。

## ✨ 功能

| 能力 | 说明 |
|---|---|
| **5 大场景** | 圣诞 / 生日 / 企业周年庆 / 婚礼 / 新年，一键切换 |
| **30 套配色** | 每场景 6 套专属配色，实时预览 |
| **28 种装饰物** | 金球、礼盒、拐杖糖、蛋糕、灯笼、爱心、戒指、奖杯、元宝等，可勾选组合 |
| **10 款顶饰** | 五角星、爱心、钻石、皇冠、玫瑰、戒指、灯笼、雪人、奖杯、气球 |
| **5 种氛围粒子** | 圣诞雪花、生日彩带、周年星屑、婚礼花瓣、新年金屑 |
| **照片回忆树** | 上传照片，沿树身螺旋排布；捏合手势随机放大一张 |
| **记忆与分享** | 选择自动存本地；URL 参数 `?theme=wedding` 分享指定场景 |
| **导出成品图** | 一键保存带标题与水印的图片 |

## 🎮 玩法

### 定制主题
点右上角 **定制主题** → 选场景 → 挑配色 → 勾选装饰 → 选顶饰 → **应用**。选择会记在本地，下次打开自动恢复。

### 手势（需摄像头）

| 手势 | 效果 |
|---|---|
| 握拳 ✊ | 粒子聚合成树 |
| 张开手掌 🖐 | 炸裂成星云，左右移动手掌转动视角 |
| 捏合 🤏 | 随机抓一张照片放大 |

识别用相对比例（手腕到中指指根为基准），手离摄像头远近都能稳定触发。按 `D` 看实时数值。

> 摄像头可选：拒绝授权、无摄像头、模型加载失败都不影响 3D 显示，鼠标键盘照常。

### 键鼠 / 快捷键

左键拖拽旋转 · 滚轮缩放

| 按键 | 作用 |
|---|---|
| `H` | 隐藏 / 显示界面 |
| `T` | 聚成树 |
| `S` | 散开 |
| `D` | 调试数值 |
| `Esc` | 关闭引导页 |

### 换成自己的照片
- 页面右上角 **选择照片** / **选择文件夹** 上传；或
- 放进 `images/`，建 `images/manifest.json` 列出文件名（参考 `images/manifest.example.json`）。
- 说明：`.gitignore` 默认忽略 `images/*`，个人照片不会被提交进仓库。

### 手机端
首次进入显示引导页；点开始后画面只保留树。右上角**齿轮图标**点开后弹出 5 个功能按钮（定制主题 / 选择照片 / 选择文件夹 / 保存图片 / 操作说明），不点时不遮挡画面。

## 🚀 本地运行

⚠️ 别直接双击 `index.html`（ES Modules 与摄像头都需要 HTTP 环境）。起本地服务：

```bash
python3 -m http.server 8000
# 或
npx http-server .
```

访问 `http://localhost:8000`。VS Code 用户可用 Live Server 插件。

### URL 参数

| 参数 | 作用 |
|---|---|
| `?theme=wedding` | 指定场景：`christmas` / `birthday` / `anniversary` / `wedding` / `newyear` |
| `?demo=1` | 演示模式：自动循环三种形态并隐藏 UI，适合录屏、投大屏 |
| `?quality=high\|medium\|low` | 强制画质档位 |

可组合：`?theme=wedding&demo=1`

## 🛠️ 技术栈

- **Three.js r160** — 3D 渲染、粒子系统、Bloom 后期
- **MediaPipe Tasks Vision** — 手势识别（GPU 优先，失败自动降级 CPU），WASM 与模型文件均在 `vendor/`
- **原生 JS ES Modules** — 无框架、无打包
- **InstancedMesh** — 装饰物与金尘批量绘制；按设备自动分性能档，移动端自动降档

## 📁 项目结构

```
index.html              入口 + 定制面板 + importmap
css/style.css           样式（含移动端设置抽屉）
js/
  main.js               启动 + 渲染主循环
  config.js             全局配置与画质档位
  themes.js             主题数据表（5 场景 × 6 配色 + 28 装饰 + 10 顶饰）
  decorations.js        程序化几何体工厂（不引外部模型）
  themeManager.js       主题切换总调度 + localStorage 记忆
  panel.js              定制面板逻辑
  scene.js              渲染器 / 相机 / 灯光 / 后期
  tree.js               装饰物 / 顶饰 / 金尘（含重建与销毁）
  particle.js           粒子三态运动
  photos.js             照片加载与螺旋排布
  snow.js               氛围粒子（雪花/彩带/花瓣/星屑/金屑）
  gestures.js           MediaPipe 手势识别
  capture.js            导出成品图
  demo.js               演示模式
  ui.js                 按钮 / 引导 / 快捷键
  utils.js              工具函数
vendor/                 本地依赖（Three.js / MediaPipe / WASM / 模型）
images/                 放你自己的照片（默认不提交）
assets/og-image.png     社交分享预览图
.github/workflows/      GitHub Pages 自动部署
```

想改效果：配色、装饰、场景集中在 `js/themes.js`；导出图水印在 `js/capture.js`。

## 🌐 GitHub Pages 部署

仓库已带 `.github/workflows/deploy-pages.yml`：推送到 `main` 分支自动部署。

启用方法：仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。

## 📄 License

本项目基于 Timo8848/gesture-Christmas_tree-3d_with_photo（原作者 Pan Wang，Copyright (c) 2025）改造。原项目 MIT 许可证原文与版权声明已完整保留在 LICENSE 文件中，并附本仓库改造说明。

---

**Merry Christmas & Happy Everything!**        阿杜
