import { getApp } from './app';
import { audio } from '../core/audio';
import { addOwnedItem, getState, ownItem, spendCoins } from '../core/store';
import { burst } from './fx';

interface ShopItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: number;
  preview: string;
}

const ITEMS: ShopItem[] = [
  { id: 'decor_plant', name: 'Reception fern', description: 'A leafy fern for the lobby. Appears in the hospital map.', icon: '🪴', price: 40, preview: 'plant' },
  { id: 'decor_lamp', name: 'Warm floor lamp', description: 'Soft gold light in the corner of the ward.', icon: '🛋️', price: 60, preview: 'lamp' },
  { id: 'decor_fishtank', name: 'Waiting-room fish tank', description: 'Bubbles, a tiny fish, and instant calm.', icon: '🐠', price: 90, preview: 'tank' },
  { id: 'decor_banner', name: 'Get-well banner', description: 'A cheerful handmade banner across the hub.', icon: '🎏', price: 120, preview: 'banner' },
];

export function renderShop(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();

  body.innerHTML = `
    <div class="shop-wrap">
      <header class="page-head">
        <div>
          <p class="eyebrow">PENNY’S CORNER</p>
          <h1>Make the clinic yours</h1>
          <p>Cosmetic clinic decorations only. No loot boxes, no paid currency, no power-ups. Coins come from learning.</p>
        </div>
        <div class="page-head__stats">
          <span class="chip chip--gold">🪙 ${save.coins} coins</span>
          <span class="chip">🧾 ${save.ownedItems.length} owned</span>
        </div>
      </header>

      <div class="shop-layout">
        <section class="pxpanel shop-counter">
          <div class="penny">
            <div class="penny__counter">
              <div class="penny__bell">🔔</div>
              <div class="penny__avatar">🧑‍🎨</div>
              <div class="penny__speech">“Everything here is cosmetic — your learning is what makes you a better doctor.”</div>
            </div>
          </div>
          <div class="shop-grid">
            ${ITEMS.map((item) => {
              const owned = save.ownedItems.includes(item.id);
              return `<article class="shop-item ${owned ? 'is-owned' : ''}">
                <div class="shop-item__preview shop-item__preview--${item.preview}" aria-hidden="true">${item.icon}</div>
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="shop-item__foot">
                  <span class="shop-item__price">${owned ? 'Owned ✓' : `🪙 ${item.price}`}</span>
                  <button class="btn ${owned ? 'btn--ghost' : 'btn--primary'} btn--small" data-buy="${item.id}" ${owned ? 'disabled' : ''}>${owned ? 'Placed in clinic' : 'Buy'}</button>
                </div>
              </article>`;
            }).join('')}
          </div>
          <p class="fineprint">Decorations are saved locally and shown in the hospital map immediately. No real-money purchases exist in this build.</p>
        </section>

        <aside class="shop-side">
          <section class="pxpanel">
            <h2>Your clinic</h2>
            <div class="clinic-preview" id="clinic-preview">
              <div class="clinic-preview__sky"></div>
              <div class="clinic-preview__building">
                <span class="clinic-prop clinic-prop--plant">${ownItem('decor_plant') ? '🪴' : ''}</span>
                <span class="clinic-prop clinic-prop--lamp">${ownItem('decor_lamp') ? '🛋️' : ''}</span>
                <span class="clinic-prop clinic-prop--tank">${ownItem('decor_fishtank') ? '🐠' : ''}</span>
                <span class="clinic-prop clinic-prop--banner">${ownItem('decor_banner') ? '🎏' : ''}</span>
                <span class="clinic-preview__sign">PIXEL GENERAL</span>
              </div>
            </div>
            <p class="fineprint">Owned decorations are visible in the live hub map too.</p>
          </section>
          <section class="pxpanel">
            <h2>How to earn coins</h2>
            <ul class="coin-list">
              <li>🩺 Complete a patient case</li>
              <li>⭐ Earn 3 stars for a bonus</li>
              <li>🧠 Answer the Doctor’s Quiz</li>
              <li>♾️ Finish an Endless Ward run</li>
              <li>💡 Hints spend coins — use them wisely</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  `;

  body.querySelectorAll<HTMLElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.buy;
      const item = ITEMS.find((i) => i.id === id);
      if (!item) return;
      if (ownItem(item.id)) return;
      if (!spendCoins(item.price)) {
        audio.sfx('error');
        app.toast(`You need ${item.price} 🪙. Complete another case to earn coins.`, 'error');
        return;
      }
      addOwnedItem(item.id);
      audio.sfx('coin');
      const rect = btn.getBoundingClientRect();
      burst(rect.left + rect.width / 2, rect.top, { count: 10, symbols: ['🪙', '✦'] });
      app.toast(`${item.name} placed in the clinic!`, 'success');
      app.refreshHud();
      renderShop(params);
    });
  });
}
