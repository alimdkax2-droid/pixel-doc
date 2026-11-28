import { getApp } from './app';
import { audio } from '../core/audio';
import { getRank, getState, grantReward, setEndlessRun, update } from '../core/store';
import { generateMission, missionWithDraft, startRun } from '../systems/missions';
import type { EndlessRun, Mission } from '../types';
import { daySeed } from './hubContent';
import { confetti } from './fx';
import { wardHtml } from './wardMarkup';

function missionForRun(run: EndlessRun): Mission {
  const base = generateMission(run.seed, {
    typeId: run.typeId,
    runLength: run.encounterCount >= 5 ? 5 : 3,
    difficulty: 2,
  });
  const requests = base.caseRequests.slice(0, run.encounterCount).map((r, i) => ({
    ...r,
    forcedIllnessId: run.illnessIds[i] ?? r.forcedIllnessId,
  }));
  return { ...base, caseRequests: requests };
}

export function renderWard(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();
  const seed = daySeed() + new Date().getHours();
  const weak = Object.entries(save.mastery).filter(([, v]) => v < 3).map(([id]) => id);
  const missions = [
    generateMission(seed + 3, { typeId: 'quick_check', runLength: 3, difficulty: 2, weakIllnessIds: weak }),
    generateMission(seed + 17, { typeId: 'clue_hunter', runLength: 3, difficulty: 2, weakIllnessIds: weak }),
    generateMission(seed + 29, { typeId: 'safe_hands', runLength: 3, difficulty: 3, weakIllnessIds: weak }),
    generateMission(seed + 41, { typeId: 'bedside_hero', runLength: 3, difficulty: 2, weakIllnessIds: weak }),
  ];
  const map = new Map(missions.map((m) => [m.id, m]));
  const run = save.endless;
  const resumeMission = run && !run.completed ? missionForRun(run) : null;

  body.innerHTML = wardHtml(save, missions, run, resumeMission, seed, getRank().name);

  body.querySelectorAll<HTMLElement>('[data-draft-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const draft = save.publishedDrafts.find((d) => d.id === btn.dataset.draftId);
      if (draft) {
        const m = missionWithDraft(seed + draft.id.length, draft);
        map.set(m.id, m);
        start(m);
      }
    });
  });

  function start(mission: Mission): void {
    const current = getState().endless;
    if (current && current.missionId !== mission.id && (!current.completed || !current.rewarded)) {
      const layer = document.createElement('div');
      layer.className = 'modal-layer';
      layer.innerHTML = `
        <div class="modal pxpanel" role="dialog" aria-modal="true">
          <h2>You have a ward run open</h2>
          <p>Starting a new mission will abandon the current run. Case rewards you already earned are kept; the run bonus is not.</p>
          <div class="modal__actions">
            <button class="btn btn--primary" data-new-run="yes">Start new run</button>
            <button class="btn btn--ghost" data-new-run="no">Keep current run</button>
          </div>
        </div>`;
      document.getElementById('overlays')?.appendChild(layer);
      layer.querySelector<HTMLElement>('[data-new-run="yes"]')?.addEventListener('click', () => {
        layer.remove();
        launch(mission);
      });
      layer.querySelector<HTMLElement>('[data-new-run="no"]')?.addEventListener('click', () => layer.remove());
      layer.addEventListener('click', (e) => { if (e.target === layer) layer.remove(); });
      return;
    }
    launch(mission);
  }

  function launch(mission: Mission): void {
    audio.sfx('whoosh');
    const freshRun = startRun(mission);
    setEndlessRun(freshRun);
    app.go('case', { mission, encounterIndex: 0, run: freshRun });
  }

  body.querySelectorAll<HTMLElement>('[data-mission]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = map.get(btn.dataset.mission ?? '');
      if (m) start(m);
    });
  });

  body.querySelector<HTMLElement>('#resume-run')?.addEventListener('click', () => {
    if (!run || !resumeMission) return;
    audio.sfx('confirm');
    app.go('case', { mission: resumeMission, encounterIndex: run.encounterIndex, run });
  });

  body.querySelector<HTMLElement>('#claim-run')?.addEventListener('click', () => {
    if (!run) return;
    if (!run.rewarded) {
      const m = missionForRun(run);
      grantReward({ coins: m.rewardCoins, xp: m.rewardXp, gems: m.rewardGems });
      update((s) => {
        if (s.endless) {
          s.endless.rewarded = true;
          s.endless.completed = true;
        }
      });
      audio.sfx('levelup');
      confetti();
      app.toast(`Run reward claimed: 🪙 ${m.rewardCoins} · ⚡ ${m.rewardXp} XP${m.rewardGems ? ` · 💎 ${m.rewardGems}` : ''}`, 'reward');
      app.refreshHud();
      return;
    }
    setEndlessRun(null);
    audio.sfx('click');
    app.go('ward');
  });

  body.querySelector<HTMLElement>('#abandon-run')?.addEventListener('click', () => {
    const layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.innerHTML = `
      <div class="modal pxpanel" role="dialog" aria-modal="true">
        <h2>Abandon this run?</h2>
        <p>You will keep every case reward you have already earned. Only the run bonus is lost.</p>
        <div class="modal__actions">
          <button class="btn btn--primary" data-abandon="yes">Abandon run</button>
          <button class="btn btn--ghost" data-abandon="no">Keep playing</button>
        </div>
      </div>`;
    document.getElementById('overlays')?.appendChild(layer);
    layer.querySelector<HTMLElement>('[data-abandon="yes"]')?.addEventListener('click', () => {
      setEndlessRun(null);
      layer.remove();
      audio.sfx('back');
      app.go('ward');
    });
    layer.querySelector<HTMLElement>('[data-abandon="no"]')?.addEventListener('click', () => layer.remove());
    layer.addEventListener('click', (e) => { if (e.target === layer) layer.remove(); });
  });
}
