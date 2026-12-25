import './styles.css';
import { isPointInsideWater } from './engine/bounds';
import { TerrariumSimulation } from './engine/simulation';
import { isPointOnCork } from './render/bottle';
import { TerrariumRenderer } from './render/renderer';
import { GameStore } from './state/store';
import type { ToolMode } from './state/types';
import {
  isTauriRuntime,
  onClickThroughChanged,
  setClickThrough,
  startWindowDrag,
} from './tauriBridge';
import { ActivePanel, TerrariumHud } from './ui/hud';
import { TerrariumPanels } from './ui/panels';

function bootstrap(): void {
  const stage = document.getElementById('terrarium-stage') as HTMLDivElement;
  const canvas = document.getElementById('terrarium-canvas') as HTMLCanvasElement;
  const hudBar = document.getElementById('hud-bar') as HTMLDivElement;
  const toastLayer = document.getElementById('toast-layer') as HTMLDivElement;
  const panelLayer = document.getElementById('panel-layer') as HTMLDivElement;

  const isDesktop = isTauriRuntime();
  if (!isDesktop) {
    document.body.classList.add('browser-preview');
    const hint = document.createElement('div');
    hint.className = 'preview-hint';
    hint.textContent = '浏览器预览模式 · 悬停瓶身展开工具条 · 装好 Rust 后运行 npm run tauri dev 启动桌面透明挂件';
    document.body.appendChild(hint);
  }

  const store = new GameStore();
  let mode: ToolMode = 'interact';
  let activePanel: ActivePanel = 'none';
  let clickThrough = false;
  let corkHover = false;
  let isScrubbing = false;
  let lastInteractionAt = performance.now();

  const markActive = () => {
    lastInteractionAt = performance.now();
  };

  let hud: TerrariumHud;
  let panels: TerrariumPanels;

  const sim = new TerrariumSimulation(store, {
    onToast: (msg) => hud.showToast(msg),
  });
  const renderer = new TerrariumRenderer(canvas);

  const syncUi = () => {
    hud.sync(store.dew, mode, activePanel, clickThrough);
    stage.classList.toggle('panel-open', activePanel !== 'none');
    canvas.classList.toggle('mode-feed', mode === 'feed');
    canvas.classList.toggle('mode-scrub', mode === 'scrub');
    canvas.classList.toggle('mode-drag', corkHover && mode === 'interact');
  };

  hud = new TerrariumHud(hudBar, toastLayer, {
    onSelectMode: (nextMode) => {
      markActive();
      mode = mode === nextMode ? 'interact' : nextMode;
      activePanel = 'none';
      panels.setPanel('none');
      if (mode === 'feed') hud.showToast('🫧 点击水面撒鱼食（再点一次退出）');
      if (mode === 'scrub') hud.showToast('🧽 按住拖动擦拭瓶壁绿苔');
      syncUi();
    },
    onTogglePanel: (panel) => {
      markActive();
      mode = 'interact';
      activePanel = activePanel === panel ? 'none' : panel;
      panels.setPanel(activePanel);
      syncUi();
    },
    onToggleClickThrough: async () => {
      markActive();
      if (!isDesktop) {
        hud.showToast('📌 鼠标穿透仅在 Tauri 桌面端生效');
        return;
      }
      const next = !clickThrough;
      const ok = await setClickThrough(next);
      if (ok) {
        clickThrough = next;
        activePanel = 'none';
        panels.setPanel('none');
        syncUi();
      }
    },
  });

  panels = new TerrariumPanels(panelLayer, store, {
    onClose: () => {
      activePanel = 'none';
      panels.setPanel('none');
      syncUi();
    },
    onToast: (msg) => hud.showToast(msg),
  });

  store.subscribe(() => {
    syncUi();
    if (activePanel !== 'none') {
      panels.render();
    }
  });

  void onClickThroughChanged((enabled) => {
    clickThrough = enabled;
    syncUi();
    if (!enabled) {
      hud.showToast('✨ 已恢复生态瓶交互');
    }
  });

  const getLocalPos = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    markActive();
    const { x, y } = getLocalPos(e);

    // 按住软木塞瓶盖拖拽窗口
    if (isPointOnCork(x, y)) {
      void startWindowDrag();
      return;
    }

    if (mode === 'scrub') {
      isScrubbing = true;
      canvas.setPointerCapture(e.pointerId);
      const reward = sim.scrubAlgaeAt(x, y);
      if (reward > 0) hud.showToast(`✨ 擦净青苔 +${reward} 微光`);
      return;
    }

    if (!isPointInsideWater(store.bottle, x, y)) return;

    if (mode === 'feed') {
      sim.feedAt(x, y);
      return;
    }

    // 普通交互模式：优先收集微光露珠，否则轻敲玻璃
    const collected = sim.particles.collectDewAt(x, y);
    if (collected > 0) {
      store.addDew(collected);
      hud.showToast(`✦ 收集微光 +${collected}`);
    } else {
      sim.tapGlass(x, y);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    markActive();
    const { x, y } = getLocalPos(e);
    const nextHover = isPointOnCork(x, y);
    if (nextHover !== corkHover) {
      corkHover = nextHover;
      syncUi();
    }
    if (isScrubbing && mode === 'scrub') {
      const reward = sim.scrubAlgaeAt(x, y);
      if (reward > 0) hud.showToast(`✨ 擦净青苔 +${reward} 微光`);
    }
  });

  const stopScrub = () => {
    isScrubbing = false;
  };
  canvas.addEventListener('pointerup', stopScrub);
  canvas.addEventListener('pointercancel', stopScrub);
  canvas.addEventListener('pointerleave', () => {
    corkHover = false;
    isScrubbing = false;
    syncUi();
  });

  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('beforeunload', () => store.save());

  if (store.offlineReward > 0) {
    hud.showToast(`💧 欢迎回来！离线凝结了 +${store.offlineReward} 微光`);
  }

  syncUi();

  // 自适应省电主循环：交互时 60fps，闲置 10 秒后平滑降至 30fps
  let lastTick = performance.now();
  let lastRender = lastTick;

  const frame = (now: number) => {
    const idleMs = now - lastInteractionAt;
    const minFrameInterval = idleMs > 10_000 ? 1000 / 30 : 1000 / 60;

    if (now - lastRender >= minFrameInterval - 1) {
      const dt = Math.min(0.1, (now - lastTick) / 1000);
      lastTick = now;
      lastRender = now;
      sim.update(dt);
      renderer.render(sim, corkHover);
    }

    window.requestAnimationFrame(frame);
  };

  window.requestAnimationFrame(frame);
}

bootstrap();
