import { getApp } from './app';
import { audio } from '../core/audio';
import { TRACKS } from '../core/tracks';
import { getIllness } from '../data/kb';
import { grantReward, update } from '../core/store';
import { coinBurst, confetti, popNumber, reduceMotion } from './fx';
import { openLearn } from './learnPanel';
import { buildQuiz, resultsActionsHtml, resultsGridHtml, resultsHeroHtml, runSummaryHtml, type ResultsData } from './resultsMarkup';

export function renderResults(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const data: ResultsData = {
    patientCase: params.patientCase as ResultsData['patientCase'],
    stats: params.stats as ResultsData['stats'],
    reward: params.reward as ResultsData['reward'],
    mission: params.mission as ResultsData['mission'],
    run: (params.run as ResultsData['run']) ?? null,
    encounterIndex: Number(params.encounterIndex ?? 0),
    freshWords: (params.freshWords as string[] | undefined) ?? [],
    firstTime: Boolean(params.firstTime),
  };
  const { patientCase, stats, reward, mission, run, encounterIndex } = data;
  const illness = getIllness(patientCase.illnessId);
  const quiz = buildQuiz(patientCase);
  const quizDone = { value: false };

  body.innerHTML = `
    <div class="results-wrap">
      ${resultsHeroHtml(data)}
      ${resultsGridHtml(data)}
      ${runSummaryHtml(data)}
      ${resultsActionsHtml(data)}
    </div>
  `;

  audio.playTrack(TRACKS.victory);
  if (stats.stars === 3) confetti();

  const scoreEl = body.querySelector<HTMLElement>('#score-num');
  if (scoreEl) popNumber(scoreEl, 0, stats.score);
  const xpEl = body.querySelector<HTMLElement>('#xp-num');
  if (xpEl) popNumber(xpEl, 0, reward.xp);
  const coinEl = body.querySelector<HTMLElement>('#coin-num');
  if (coinEl) popNumber(coinEl, 0, reward.coins);
  const gemEl = body.querySelector<HTMLElement>('#gem-num');
  if (gemEl) popNumber(gemEl, 0, reward.gems);

  body.querySelectorAll<HTMLElement>('[data-star]').forEach((star, i) => {
    if (!star.classList.contains('is-earned') || reduceMotion()) return;
    star.style.animationDelay = `${0.25 + i * 0.28}s`;
    star.classList.add('star--slam');
  });

  window.setTimeout(() => {
    const target = body.querySelector<HTMLElement>('#coin-target');
    if (target) {
      const rect = target.getBoundingClientRect();
      coinBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, Math.min(12, reward.coins));
    }
  }, 900);

  body.querySelector<HTMLElement>('#open-illness-card')?.addEventListener('click', () => {
    if (illness) openLearn({ kind: 'illness', id: illness.id }, false);
  });
  body.querySelectorAll<HTMLElement>('[data-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.word;
      if (id) openLearn({ kind: 'term', id });
    });
  });

  body.querySelectorAll<HTMLElement>('[data-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (quizDone.value) return;
      const picked = btn.dataset.quiz ?? '';
      const feedback = body.querySelector<HTMLElement>('#quiz-feedback');
      const correct = picked === quiz.correct;
      if (correct) {
        quizDone.value = true;
        audio.sfx('success');
        grantReward({ coins: 10 });
        update((s) => { s.quizStreak += 1; });
        body.querySelectorAll<HTMLElement>('[data-quiz]').forEach((b) => {
          b.classList.add(b.dataset.quiz === quiz.correct ? 'is-correct' : 'is-wrong');
          b.setAttribute('disabled', 'true');
        });
        if (feedback) {
          feedback.hidden = false;
          feedback.className = 'feedback feedback--good';
          feedback.innerHTML = `Correct! +10 🪙 · ${quiz.explanation}`;
        }
        app.refreshHud();
        const rect = btn.getBoundingClientRect();
        coinBurst(rect.left + rect.width / 2, rect.top, 8);
      } else {
        audio.sfx('error');
        btn.classList.add('is-wrong');
        btn.setAttribute('disabled', 'true');
        if (feedback) {
          feedback.hidden = false;
          feedback.className = 'feedback feedback--warn';
          feedback.textContent = 'Not that one — think about what helps without causing harm. Try again.';
        }
      }
    });
  });

  body.querySelector<HTMLElement>('#to-hub')?.addEventListener('click', () => {
    audio.sfx('back');
    app.go('hub');
  });
  body.querySelector<HTMLElement>('#next-case')?.addEventListener('click', () => {
    audio.sfx('confirm');
    app.go('case', { mission, encounterIndex: encounterIndex + 1, run });
  });
  body.querySelector<HTMLElement>('#finish-run')?.addEventListener('click', () => {
    audio.sfx('confirm');
    app.go('ward');
  });
  body.querySelector<HTMLElement>('#new-case')?.addEventListener('click', () => {
    audio.sfx('confirm');
    const nextSeed = patientCase.seed + 1;
    const base = mission.caseRequests[0];
    if (!base) return;
    const m: ResultsData['mission'] = {
      ...mission,
      seed: nextSeed,
      id: `${mission.id}_${nextSeed}`,
      caseRequests: [{ ...base, seed: nextSeed, forcedIllnessId: undefined }],
    };
    app.go('case', { mission: m, encounterIndex: 0, run: null });
  });

  app.refreshHud();
}
