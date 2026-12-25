# 桌角微光 · 桌面生态瓶（Pocket Terrarium）

一款基于 **Tauri v2 + TypeScript + HTML5 Canvas 2D** 的跨平台（Windows / macOS）治愈系桌面透明生态瓶挂件。

🌐 **在线试玩（网页版）**：https://dawnflyme.github.io/pocket-terrarium/

## 功能特点
- **无打扰常驻桌面**：无边框透明置顶窗口，自动停靠屏幕右下角工作区；Windows 隐藏任务栏、macOS 隐藏 Dock 图标，仅保留托盘/菜单栏控制，支持一键鼠标穿透。
- **治愈收集与繁育**：6 个物种 × 4 种花色 = 24 格图鉴，支持喂食加速成长、擦除瓶壁青苔、轻敲玻璃水波互动、离线微光收益与同种成熟生物变异繁育。
- **通透水彩程序化渲染**：3 种玻璃瓶型、7 种水草/造景、随本地时间自动切换的 4 时段光影，闲置 10 秒自动降频至 30fps 低功耗运行。

## 开发与运行

### 1. 安装依赖
```bash
npm install
```

### 2. 浏览器快速预览
```bash
npm run dev
```

### 3. 启动桌面端（Windows & macOS）
- **Windows**：需要 Node.js、Rust (`rustup`) 与 Visual Studio C++ Build Tools。
- **macOS**：需要 Node.js、Rust (`rustup`) 与 Xcode Command Line Tools（`xcode-select --install`）。

```bash
npm run tauri dev
```

### 4. 打包安装包（`.msi`/`.exe` 或 `.app`/`.dmg`）
```bash
npm run tauri build
```
> Tauri 需在对应目标系统上原生构建（在 Windows 上打包 Windows 安装包，在 macOS 上打包 `.app` / `.dmg`，或通过 GitHub Actions `macos-latest` 自动构建）。

### macOS 首次打开提示说明（未签名版）
若从 GitHub Releases 下载的 `.dmg` 首次打开提示“无法验证开发者”或“已损坏”，将应用拖入「应用程序」后任选以下一种方式即可永久正常打开：
- **图形界面**：前往「系统设置 → 隐私与安全性」，点击底部的 **仍要打开**。
- **终端一行命令**：
  ```bash
  xattr -cr "/Applications/Pocket Terrarium.app"
  ```

## 许可证

本项目采用 **MIT + NO CLAUDE License (MITNC-1.0)**（`LicenseRef-MITNC-1.0`），详见 [LICENSE](./LICENSE)。

