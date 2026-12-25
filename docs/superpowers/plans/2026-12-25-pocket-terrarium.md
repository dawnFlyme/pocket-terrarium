# 桌角微光 · 桌面生态瓶（Pocket Terrarium）实现计划

**目标：** 构建一个基于 Tauri v2 + TypeScript + HTML5 Canvas 2D 的治愈系透明桌面生态瓶，支持真透明置顶窗口、系统托盘与鼠标穿透，同时支持浏览器直接预览与完整交互。

**架构：**
- `src-tauri/` 提供 Tauri v2 Rust 桌面壳（无边框透明置顶窗口、系统托盘菜单、鼠标穿透切换、窗口位置恢复）。
- `src/` 按数据（`data/`）、状态（`state/`）、模拟引擎（`engine/`）、分层 Canvas 渲染器（`render/`）和悬浮交互 UI（`ui/`）解耦，纯逻辑全部通过 Vitest 单元测试验证。

**技术栈：** Tauri v2, Rust, Vite, TypeScript, HTML5 Canvas 2D, Vitest

---

## 任务拆解

- [ ] **任务 1：项目脚手架与 Tauri v2 配置**
  - 创建 `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/styles.css`。
  - 创建 `src-tauri/Cargo.toml`, `src-tauri/build.rs`, `src-tauri/tauri.conf.json`, `src-tauri/capabilities/default.json`, `src-tauri/src/lib.rs`, `src-tauri/src/main.rs`。
  - 安装依赖（`vite`, `typescript`, `vitest`, `@tauri-apps/api`, `@tauri-apps/cli`）。

- [ ] **任务 2：物种/造景/日夜主题数据与状态管理（TDD）**
  - 创建 `src/data/species.ts`（6 物种 × 4 花色 = 24 图鉴条目）、`src/data/decor.ts`（水草/造景/3 种瓶型）、`src/data/timeTheme.ts`（4 时段光影调色板）。
  - 创建 `src/state/types.ts`、`src/state/store.ts`（存档持久化、离线收益、购买、图鉴解锁）。
  - 创建 `src/state/__tests__/store.test.ts` 并运行 `npm.cmd test`。

- [ ] **任务 3：生态模拟引擎与粒子系统（TDD）**
  - 创建 `src/engine/particles.ts`（露珠微光、鱼食、气泡、水波、爱心、深夜萤火）。
  - 创建 `src/engine/simulation.ts`（平滑游动 AI、觅食、成长、稀有花色繁育、青苔生成与擦除）。
  - 创建 `src/engine/__tests__/simulation.test.ts` 并运行 `npm.cmd test`。

- [ ] **任务 4：通透水彩 Canvas 2D 分层渲染器**
  - 创建 `src/render/bottle.ts`（圆肚瓶、三角烧瓶、六角缸裁剪路径与玻璃高光/软木塞）。
  - 创建 `src/render/plants.ts`（摇曳水草与底砂造景）。
  - 创建 `src/render/creatures.ts`（脊柱曲线鱼类摆尾绘制、水晶虾、苹果螺）。
  - 创建 `src/render/renderer.ts`（整合多层景深、青苔层、日夜光影与粒子）。

- [ ] **任务 5：极简悬停 HUD、透明浮层面板与 Tauri 桥接**
  - 创建 `src/tauriBridge.ts`（Tauri 环境与浏览器预览环境无缝适配）。
  - 创建 `src/ui/hud.ts`（悬停淡入工具条、微光提示、吐司通知）。
  - 创建 `src/ui/panels.ts`（商店/造景面板、24 格图鉴面板）。
  - 创建 `src/main.ts`（60/30fps 自适应主循环与事件绑定）。

- [ ] **任务 6：全面验证**
  - 运行 `npm.cmd test` 确认全部单测通过。
  - 运行 `npm.cmd run build` 确认 TypeScript 类型检查与生产构建零报错。
  - 启动 Vite 本地预览并检查运行效果。
