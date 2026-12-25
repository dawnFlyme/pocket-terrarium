import type { ToolMode } from '../state/types';

export type ActivePanel = 'none' | 'shop' | 'dex';

export interface HudHandlers {
  onSelectMode: (mode: ToolMode) => void;
  onTogglePanel: (panel: ActivePanel) => void;
  onToggleClickThrough: () => void;
}

export class TerrariumHud {
  private dewEl: HTMLSpanElement;
  private feedBtn: HTMLButtonElement;
  private scrubBtn: HTMLButtonElement;
  private shopBtn: HTMLButtonElement;
  private dexBtn: HTMLButtonElement;
  private passBtn: HTMLButtonElement;

  constructor(
    private container: HTMLElement,
    private toastLayer: HTMLElement,
    private handlers: HudHandlers
  ) {
    this.container.innerHTML = '';

    const dewBadge = document.createElement('div');
    dewBadge.className = 'dew-badge';
    dewBadge.title = '露珠微光（用于购买生物、造景和瓶型）';
    dewBadge.innerHTML = '<span>✦</span>';
    this.dewEl = document.createElement('span');
    this.dewEl.textContent = '0';
    dewBadge.appendChild(this.dewEl);
    this.container.appendChild(dewBadge);

    this.feedBtn = this.makeBtn('🫧', '撒鱼食（喂食模式）', () =>
      this.handlers.onSelectMode('feed')
    );
    this.scrubBtn = this.makeBtn('🧽', '擦青苔（擦苔模式）', () =>
      this.handlers.onSelectMode('scrub')
    );
    this.shopBtn = this.makeBtn('🌿', '商店与造景', () =>
      this.handlers.onTogglePanel('shop')
    );
    this.dexBtn = this.makeBtn('📖', '生物图鉴', () =>
      this.handlers.onTogglePanel('dex')
    );
    this.passBtn = this.makeBtn('📌', '锁定鼠标穿透（托盘/菜单栏可解锁）', () =>
      this.handlers.onToggleClickThrough()
    );

    this.container.append(
      this.feedBtn,
      this.scrubBtn,
      this.shopBtn,
      this.dexBtn,
      this.passBtn
    );
  }

  private makeBtn(icon: string, title: string, onClick: () => void): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hud-btn';
    btn.textContent = icon;
    btn.title = title;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  sync(dew: number, mode: ToolMode, panel: ActivePanel, clickThrough: boolean): void {
    this.dewEl.textContent = String(Math.floor(dew));
    this.feedBtn.classList.toggle('active', mode === 'feed');
    this.scrubBtn.classList.toggle('active', mode === 'scrub');
    this.shopBtn.classList.toggle('active', panel === 'shop');
    this.dexBtn.classList.toggle('active', panel === 'dex');
    this.passBtn.classList.toggle('active', clickThrough);
  }

  showToast(message: string): void {
    const pill = document.createElement('div');
    pill.className = 'toast-pill';
    pill.textContent = message;
    this.toastLayer.appendChild(pill);
    while (this.toastLayer.children.length > 2) {
      this.toastLayer.firstElementChild?.remove();
    }
    window.setTimeout(() => {
      pill.remove();
    }, 2600);
  }
}
