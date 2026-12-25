import { BOTTLE_LIST, DECOR_LIST } from '../data/decor';
import {
  getDiscoveryKey,
  SPECIES_LIST,
  TOTAL_DISCOVERABLE_COUNT,
} from '../data/species';
import { GameStore, MAX_CREATURES } from '../state/store';
import type { ActivePanel } from './hud';

type ShopTab = 'creatures' | 'decor' | 'bottles';

export interface PanelCallbacks {
  onClose: () => void;
  onToast: (msg: string) => void;
}

export class TerrariumPanels {
  private currentPanel: ActivePanel = 'none';
  private shopTab: ShopTab = 'creatures';

  constructor(
    private container: HTMLElement,
    private store: GameStore,
    private callbacks: PanelCallbacks
  ) {}

  setPanel(panel: ActivePanel): void {
    this.currentPanel = panel;
    if (panel === 'none') {
      this.container.hidden = true;
      this.container.innerHTML = '';
      return;
    }
    this.container.hidden = false;
    this.render();
  }

  render(): void {
    if (this.currentPanel === 'none') return;
    this.container.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'panel-header';

    const title = document.createElement('div');
    title.className = 'panel-title';
    title.textContent =
      this.currentPanel === 'shop'
        ? `🌿 生态商店 · ✦ ${Math.floor(this.store.dew)}`
        : `📖 生物图鉴 (${this.store.discovered.size}/${TOTAL_DISCOVERABLE_COUNT})`;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'panel-close';
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => this.callbacks.onClose());

    header.append(title, closeBtn);
    this.container.appendChild(header);

    if (this.currentPanel === 'shop') {
      this.renderShopTabs();
      this.renderShopBody();
    } else {
      this.renderDexBody();
    }
  }

  private renderShopTabs(): void {
    const tabs = document.createElement('div');
    tabs.className = 'panel-tabs';
    const items: Array<{ id: ShopTab; label: string }> = [
      { id: 'creatures', label: `生物 (${this.store.creatures.length}/${MAX_CREATURES})` },
      { id: 'decor', label: '水草造景' },
      { id: 'bottles', label: '玻璃瓶型' },
    ];
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `panel-tab${this.shopTab === item.id ? ' active' : ''}`;
      btn.textContent = item.label;
      btn.addEventListener('click', () => {
        this.shopTab = item.id;
        this.render();
      });
      tabs.appendChild(btn);
    }
    this.container.appendChild(tabs);
  }

  private renderShopBody(): void {
    const body = document.createElement('div');
    body.className = 'panel-body';

    if (this.shopTab === 'creatures') {
      const isFull = this.store.creatures.length >= MAX_CREATURES;
      for (const spec of SPECIES_LIST) {
        const card = this.makeCard(
          spec.name,
          `${spec.description} (+${spec.dewRate}/分)`,
          isFull ? '已满' : `✦ ${spec.cost}`,
          isFull || this.store.dew < spec.cost,
          false,
          () => {
            const res = this.store.buyCreature(spec.id);
            if (!res.ok) {
              this.callbacks.onToast(res.reason ?? '无法放入');
            } else if (res.isNew) {
              this.callbacks.onToast(`✨ 新图鉴点亮：${spec.name}！`);
            } else {
              this.callbacks.onToast(`🫧 放入了新的 ${spec.name}`);
            }
            this.render();
          }
        );
        body.appendChild(card);
      }
    } else if (this.shopTab === 'decor') {
      for (const decor of DECOR_LIST) {
        const owned = this.store.ownedDecor.includes(decor.id);
        const active = this.store.activeDecor.includes(decor.id);
        const label = owned ? (active ? '已摆放' : '放进瓶') : `✦ ${decor.cost}`;
        const card = this.makeCard(
          decor.name,
          `${decor.description} (+${decor.dewBonus}/分)`,
          label,
          !owned && this.store.dew < decor.cost,
          active,
          () => {
            const res = this.store.buyOrToggleDecor(decor.id);
            if (!res.ok) {
              this.callbacks.onToast(res.reason ?? '微光不足');
            } else {
              this.callbacks.onToast(res.active ? `🌿 已摆放 ${decor.name}` : `已收起 ${decor.name}`);
            }
            this.render();
          }
        );
        body.appendChild(card);
      }
    } else {
      for (const bottle of BOTTLE_LIST) {
        const owned = this.store.ownedBottles.includes(bottle.id);
        const current = this.store.bottle === bottle.id;
        const label = current ? '使用中' : owned ? '切换' : `✦ ${bottle.cost}`;
        const card = this.makeCard(
          bottle.name,
          bottle.description,
          label,
          current || (!owned && this.store.dew < bottle.cost),
          current,
          () => {
            const res = this.store.buyOrSelectBottle(bottle.id);
            if (!res.ok) {
              this.callbacks.onToast(res.reason ?? '微光不足');
            } else {
              this.callbacks.onToast(`🫙 已更换为 ${bottle.name}`);
            }
            this.render();
          }
        );
        body.appendChild(card);
      }
    }

    this.container.appendChild(body);
  }

  private renderDexBody(): void {
    const body = document.createElement('div');
    body.className = 'panel-body';

    const progress = document.createElement('div');
    progress.className = 'dex-progress';
    progress.textContent = '同种成熟生物自然繁育时，有几率诞生稀有与神话花色 ✨';
    body.appendChild(progress);

    for (const spec of SPECIES_LIST) {
      const block = document.createElement('div');
      block.className = 'dex-species-block';

      const title = document.createElement('div');
      title.className = 'dex-species-title';
      title.textContent = spec.name;
      block.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'dex-variant-grid';

      for (const variant of spec.variants) {
        const unlocked = this.store.discovered.has(getDiscoveryKey(spec.id, variant.id));
        const chip = document.createElement('div');
        chip.className = `dex-chip${unlocked ? '' : ' locked'}`;

        const swatch = document.createElement('span');
        swatch.className = 'dex-swatch';
        swatch.style.background = unlocked
          ? `linear-gradient(135deg, ${variant.primary}, ${variant.secondary})`
          : 'rgba(255,255,255,0.16)';

        const text = document.createElement('span');
        const badge = variant.rarity === 'mythic' ? '★ ' : variant.rarity === 'rare' ? '✦ ' : '';
        text.textContent = unlocked ? `${badge}${variant.name}` : '???';

        chip.append(swatch, text);
        grid.appendChild(chip);
      }

      block.appendChild(grid);
      body.appendChild(block);
    }

    this.container.appendChild(body);
  }

  private makeCard(
    name: string,
    desc: string,
    actionLabel: string,
    disabled: boolean,
    equipped: boolean,
    onAction: () => void
  ): HTMLElement {
    const card = document.createElement('div');
    card.className = 'shop-card';

    const info = document.createElement('div');
    info.className = 'shop-card-info';
    const titleEl = document.createElement('div');
    titleEl.className = 'shop-card-name';
    titleEl.textContent = name;
    const descEl = document.createElement('div');
    descEl.className = 'shop-card-desc';
    descEl.textContent = desc;
    info.append(titleEl, descEl);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `shop-action-btn${equipped ? ' equipped' : ''}`;
    btn.textContent = actionLabel;
    btn.disabled = disabled;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      onAction();
    });

    card.append(info, btn);
    return card;
  }
}
