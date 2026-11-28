import { getAction } from '../data/actions';
import { getIllness, getTerm } from '../data/kb';
import type { CaseReward } from '../systems/scoring';
import type { CaseStats, EndlessRun, Mission, PatientCase } from '../types';
import { createRng, shuffle } from '../core/rng';
import { escapeHtml } from './case';

export interface ResultsData {
  patientCase: PatientCase;
  stats: CaseStats;
  reward: CaseReward;
  mission: Mission;
  run: EndlessRun | null;
  encounterIndex: number;
  freshWords: string[];
  firstTime: boolean;
}

export interface Quiz {
  question: string;
  options: string[];
  correct: string;
  explanation: string;
}

export function buildQuiz(patientCase: PatientCase): Quiz {
  const illness = getIllness(patientCase.illnessId);
  const correct = patientCase.correctCare[0] ?? 'rest';
  const wrong = [...patientCase.harmfulCare, ...patientCase.unnecessaryCare].filter((id) => id !== correct);
  const rng = createRng(patientCase.seed + 99);
  const options = shuffle(rng, [correct, ...shuffle(rng, wrong).slice(0, 2)]);
  return {
    question: `For ${illness?.name ?? patientCase.illnessName}, which step is part of safe, approved care?`,
    options,
    correct,
    explanation: illness?.teaching.simple ?? 'Safe care comes from the reviewed knowledge base.',
  };
}

export function breakdownRow(label: string, value: number, icon: string): string {
  return `<div class="breakdown__row"><span class="breakdown__label">${icon} ${label}</span><span class="breakdown__bar"><i style="width:${Math.max(2, Math.min(100, value))}%"></i></span><b>${value}</b></div>`;
}

export function resultsHeroHtml(d: ResultsData): string {
  const { stats, patientCase } = d;
  const outcome = stats.stars === 3 ? 'Fully recovered' : stats.stars === 2 ? 'Improving' : 'Needs more care';
  const outcomeIcon = stats.stars === 3 ? '⭐' : stats.stars === 2 ? '🌤️' : '🩹';
  return `
    <div class="results-hero pxpanel">
      <div class="results-hero__stamp">
        <span class="results-hero__outcome">${outcomeIcon} ${outcome}</span>
        <div class="stars" id="stars">
          ${[1, 2, 3].map((n) => `<span class="star ${stats.stars >= n ? 'is-earned' : ''}" data-star="${n}">★</span>`).join('')}
        </div>
        <p class="results-hero__patient">${escapeHtml(patientCase.patient.name)} · ${escapeHtml(patientCase.illnessName)}</p>
      </div>
      <div class="results-hero__score">
        <p class="eyebrow">CASE SCORE</p>
        <div class="score-big"><b id="score-num">0</b><span>/100</span></div>
        <p class="results-hero__grade">${stats.sRank ? 'S-RANK · flawless calibration' : stats.stars === 3 ? 'Excellent clinical reasoning' : stats.stars === 2 ? 'Solid work — keep refining' : 'A learning case. You still gained XP.'}</p>
      </div>
    </div>
  `;
}

export function resultsGridHtml(d: ResultsData): string {
  const { patientCase, stats, reward, freshWords, firstTime } = d;
  const illness = getIllness(patientCase.illnessId);
  const quiz = buildQuiz(patientCase);
  return `
    <div class="results-grid">
      <section class="pxpanel">
        <h2>How you did</h2>
        <div class="breakdown">
          ${breakdownRow('Diagnosis', stats.diagnosisScore, '🧠')}
          ${breakdownRow('Examination', stats.examScore, '🩺')}
          ${breakdownRow('Care', stats.treatmentScore, '💚')}
          ${breakdownRow('Bedside manner', stats.bedsideScore, '🤝')}
          ${breakdownRow('Efficiency', stats.efficiencyScore, '⚡')}
        </div>
        <div class="reward-row">
          <div class="reward reward--xp"><span>⚡</span><b id="xp-num">0</b><small>XP</small></div>
          <div class="reward reward--coin" id="coin-target"><span>🪙</span><b id="coin-num">0</b><small>coins</small></div>
          <div class="reward reward--gem"><span>💎</span><b id="gem-num">0</b><small>gems</small></div>
        </div>
        ${reward.failed ? '<p class="fineprint">Failed cases still teach: half XP and a “Learn from this” coin reward.</p>' : ''}
        ${firstTime ? '<p class="chip chip--violet">New illness discovered!</p>' : ''}
      </section>

      <section class="pxpanel learn-recap">
        <h2>Learned today</h2>
        <ul class="learnbullets">
          <li><b>${escapeHtml(patientCase.illnessName)}</b> — ${escapeHtml(illness?.teaching.simple ?? '')}</li>
          <li>🔍 Key clues: ${stats.keyCluesFound}/${stats.keyCluesTotal}${stats.hintsUsed ? ` · ${stats.hintsUsed} hint${stats.hintsUsed === 1 ? '' : 's'}` : ''}</li>
          <li>💡 ${escapeHtml(illness?.teaching.didYouKnow ?? '')}</li>
          <li>🛡️ Prevention: ${escapeHtml((illness?.prevention ?? []).slice(0, 2).join(' · '))}</li>
        </ul>
        <button class="btn btn--tiny" id="open-illness-card">Open illness card →</button>
        ${freshWords.length ? `<div class="newwords"><h3>New dictionary words</h3><div>${freshWords.map((id) => `<button class="wordchip" data-word="${id}">📖 ${escapeHtml(getTerm(id)?.term ?? id)}</button>`).join('')}</div></div>` : ''}
      </section>

      <section class="pxpanel quiz-card" id="quiz-card">
        <h2>Doctor’s quiz <span class="chip chip--gold">+10 🪙</span></h2>
        <p class="quiz-card__q">${escapeHtml(quiz.question)}</p>
        <div class="quiz-options">
          ${quiz.options.map((id) => `<button class="quiz-option" data-quiz="${id}">${getAction(id).icon} ${escapeHtml(getAction(id).label)}</button>`).join('')}
        </div>
        <div id="quiz-feedback" class="feedback" hidden></div>
        <div class="care-review">
          <h3>The safe care plan</h3>
          <ul>
            ${patientCase.correctCare.slice(0, 4).map((id) => {
              const a = getAction(id);
              return `<li><span>${a.icon}</span><div><b>${escapeHtml(a.label)}</b><small>${escapeHtml(a.detail)}</small></div></li>`;
            }).join('')}
          </ul>
          <p class="fineprint">Doses and prescriptions are never shown: this game teaches concepts, not treatment instructions.</p>
        </div>
      </section>
    </div>
  `;
}

export function runSummaryHtml(d: ResultsData): string {
  if (!d.run) return '';
  const { run, mission } = d;
  return `
    <div class="pxpanel run-summary" id="run-summary">
      <h2>Ward run · ${escapeHtml(mission.title)}</h2>
      <div class="run-objectives">
        ${mission.objectives.map((o) => {
          const value = run.objectiveProgress[o.id] ?? 0;
          const done = value >= o.target;
          return `<div class="objective ${done ? 'is-done' : ''}"><span>${o.icon}</span><b>${escapeHtml(o.label)}</b><span>${Math.min(value, o.target)}/${o.target}</span><em>${done ? '✓ complete' : 'in progress'}</em></div>`;
        }).join('')}
      </div>
      <p class="fineprint">Encounter ${Math.min(run.encounterIndex, run.encounterCount)}/${run.encounterCount} · harmful choices: ${run.harmfulCount}</p>
    </div>
  `;
}

export function resultsActionsHtml(d: ResultsData): string {
  const { run, mission, encounterIndex } = d;
  return `
    <div class="results-actions">
      <button class="btn btn--ghost" id="to-hub">🏥 Back to hub</button>
      ${run && encounterIndex + 1 < mission.caseRequests.length
        ? `<button class="btn btn--primary" id="next-case">Next patient → (${encounterIndex + 2}/${mission.caseRequests.length})</button>`
        : run
          ? '<button class="btn btn--primary" id="finish-run">Finish the run →</button>'
          : '<button class="btn btn--primary" id="new-case">New patient →</button>'}
    </div>
    <p class="fineprint">Fictional educational case. Not medical advice. No personal health data was collected.</p>
  `;
}

