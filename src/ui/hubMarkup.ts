import { DEPARTMENTS, DEPARTMENT_LABEL } from '../data/kb';
import { FLOOR_LABEL } from '../data/rooms';
import type { Mission, PlayerSave } from '../types';
import { missionCard, nextMilestone } from './hubContent';

export function hubHeaderHtml(rankName: string, save: PlayerSave, xpToNext: number | null): string {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  return `
    <header class="hub-head">
      <div>
        <p class="eyebrow">PIXEL GENERAL HOSPITAL</p>
        <h1>Good ${greeting}, Doctor!</h1>
        <p class="hub-head__sub">Dr. Byte has left your shift notes. Ten minutes of curiosity can teach you something that lasts.</p>
      </div>
      <div class="hub-head__side">
        <div class="hub-chip"><span>🎓</span><div><b>${rankName}</b><small>${xpToNext ? `${Math.max(0, xpToNext - save.xp)} XP to next rank` : 'Top rank reached'}</small></div></div>
        <div class="hub-chip"><span>🩺</span><div><b>${save.casesCompleted}</b><small>cases completed</small></div></div>
        <div class="hub-chip"><span>📖</span><div><b>${save.words.length}</b><small>words collected</small></div></div>
      </div>
    </header>
  `;
}

/** The hospital cross-section: three floors, each holding room cards. */
export function hubHospitalHtml(): string {
  const floors: (1 | 2 | 3)[] = [3, 2, 1];
  return `
    <section class="pxpanel hospital" aria-label="Pixel General Hospital map">
      <div class="hospital__bar">
        <span class="chip chip--gold">🏥 Live hospital map</span>
        <span class="hospital__hint">Click a room · rooms unlock as you rank up</span>
      </div>
      <div class="hospital__body">
        <div class="hospital__roof" aria-hidden="true">
          <span class="hospital__sign">PIXEL GENERAL HOSPITAL</span>
          <span class="hospital__cross">＋</span>
        </div>
        ${floors.map((floor) => `
          <div class="hospital__floor" data-floor="${floor}">
            <span class="hospital__floorlabel">${FLOOR_LABEL[floor]}</span>
            <div class="hospital__rooms" id="floor-${floor}"></div>
            <span class="hospital__shaft" aria-hidden="true"><i></i></span>
          </div>
        `).join('')}
        <div class="hospital__ground" aria-hidden="true">
          <span class="hospital__tree"></span>
          <span class="hospital__door">EMERGENCY</span>
          <span class="hospital__tree hospital__tree--small"></span>
        </div>
      </div>
    </section>
  `;
}

export function hubBoardHtml(missions: Mission[], daily: Mission, seed: number): string {
  return `
    <section class="pxpanel hub-board" id="mission-board">
      <div class="panel-head">
        <div><p class="eyebrow">RECEPTION</p><h2>Mission board</h2></div>
        <span class="chip chip--violet">fresh choices</span>
      </div>
      <div class="mission-list">
        ${missions.map((m) => missionCard(m)).join('')}
      </div>
      <div class="daily-card">
        <div>
          <p class="eyebrow">TODAY’S FEATURED CASE</p>
          <h3>${daily.title}</h3>
          <p>${daily.description}</p>
          <p class="daily-card__note">Same case for everyone today · seed ${seed}</p>
        </div>
        <button class="btn btn--primary" data-mission="${daily.id}">Play today’s shift →</button>
      </div>
    </section>
  `;
}

export function hubSideHtml(save: PlayerSave): string {
  return `
    <div class="hub-lower">
      <section class="pxpanel drbyte">
        <div class="drbyte__avatar" aria-hidden="true">🤖</div>
        <div>
          <p class="eyebrow">DR. BYTE SAYS</p>
          <p id="drbyte-line">“Start with what you can see. Then ask the patient what you cannot.”</p>
          <button class="btn btn--tiny btn--ghost" id="drbyte-next">Another tip</button>
        </div>
      </section>
      <section class="pxpanel">
        <h2>Departments</h2>
        <div class="deptlist">
          ${DEPARTMENTS.slice(0, 6).map((d) => `<button class="dept" data-dept-start="${d}"><span>${iconFor(d)}</span>${DEPARTMENT_LABEL[d] ?? d}</button>`).join('')}
        </div>
        <p class="fineprint">Cases are generated from a curated, review-gated knowledge base. AI never changes medical truth.</p>
      </section>
      <section class="pxpanel progress-card">
        <h2>Your next reward</h2>
        ${nextMilestone(save.casesCompleted)}
        <div class="progress-card__bar"><i style="width:${Math.min(100, (save.casesCompleted % 5) * 20)}%"></i></div>
        <p class="fineprint">No streaks to lose. No timers. Play when you want to learn.</p>
      </section>
    </div>
  `;
}

function iconFor(d: string): string {
  const map: Record<string, string> = {
    general: '🩺', respiratory: '🫁', endocrine: '🧪', ent: '👂', allergy: '🌾',
    gi: '🍽️', surgery: '🏥', firstaid: '🩹', skin: '🧴', pediatrics: '🧒',
    neuro: '🧠', eye: '👁️', cardiac: '❤️',
  };
  return map[d] ?? '🩺';
}

export function hubFootHtml(): string {
  return `
    <footer class="hub-foot">
      <span>Educational fiction · content marked <b>DRAFT</b> awaits clinician review</span>
      <button class="linkbtn" id="admin-link">🛠️ Admin Case Studio</button>
    </footer>
  `;
}
