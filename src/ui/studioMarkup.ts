import type { CaseDraft, DraftValidation } from '../systems/validation';
import { ILLNESSES } from '../data/kb';
import { escapeHtml } from './case';

export interface StudioStatus {
  ok: boolean;
  demoMode: boolean;
  provider: string;
  providerConfigured: boolean;
  illnessCount: number;
  reviewGate: string;
  note: string;
}

export interface AuditEntry {
  at: string;
  action: string;
  actor: string;
  draftId?: string;
  result: string;
}

export function studioShell(status: StudioStatus | null, offline: boolean): string {
  return `
    <div class="studio-wrap">
      <header class="page-head">
        <div>
          <p class="eyebrow">ADMIN CASE STUDIO</p>
          <h1>AI proposes. Rules decide.</h1>
          <p>Generate a structured fictional case draft, validate it against the curated knowledge base, then require a named human reviewer before anything reaches players.</p>
        </div>
        <div class="page-head__stats">
          <span class="chip ${status?.providerConfigured ? 'chip--teal' : 'chip--gold'}">provider: ${escapeHtml(status?.provider ?? 'local mock')}</span>
          <span class="chip chip--violet">🔒 server-only keys</span>
          ${offline ? '<span class="chip chip--red">offline fallback</span>' : ''}
        </div>
      </header>

      <div class="studio-banner pxpanel">
        <span>🛡️</span>
        <p><b>Review gate:</b> draft → validated → approved → published. A generated draft can never publish itself. Model output may only rewrite flavour (name, story, wording); symptoms, vitals, diagnosis, care actions and teaching content always come from the curated KB.</p>
      </div>

      <section id="studio-auth"></section>
      <section id="studio-workspace" hidden></section>
    </div>
  `;
}

export function loginHtml(status: StudioStatus | null, offline: boolean): string {
  return `
    <div class="pxpanel studio-login">
      <div class="studio-login__icon">🔐</div>
      <div>
        <h2>Admin sign-in</h2>
        <p>This area is protected by a server-side password. ${offline ? 'The API is unreachable, so a local demo provider will be used — clearly labelled as offline.' : 'API keys never enter this page.'}</p>
        <form id="studio-login-form" class="studio-login__form">
          <label>Admin password
            <input type="password" id="studio-password" autocomplete="current-password" placeholder="Enter admin password" required>
          </label>
          <button class="btn btn--primary" type="submit">Sign in →</button>
        </form>
        ${status?.demoMode || offline ? '<p class="fineprint">Demo mode password: <code>pixeldoc-demo</code> (set <code>ADMIN_PASSWORD</code> in the server environment to change it).</p>' : ''}
      </div>
    </div>
  `;
}

export function workspaceHtml(): string {
  return `
    <div class="studio-grid">
      <section class="pxpanel studio-generator">
        <h2>1 · Generate a draft</h2>
        <p class="fineprint">The provider receives only the approved illness id and curated fields. No player data is sent.</p>
        <label class="studio-field">Curated illness
          <select id="studio-illness">
            ${ILLNESSES.map((ill) => `<option value="${ill.id}">${escapeHtml(ill.name)} · ${ill.department} · D${ill.difficulty}</option>`).join('')}
          </select>
        </label>
        <label class="studio-field">Seed (reproducible)
          <input type="number" id="studio-seed" value="${Date.now() % 100000}" min="1" max="99999999">
        </label>
        <button class="btn btn--primary btn--full" id="studio-generate">✨ Generate structured draft</button>
        <p class="studio-hint" id="studio-generate-hint">The draft will be validated automatically.</p>
        <div class="studio-safety">
          <b>Hard rules enforced by the server</b>
          <ul>
            <li>Illness must exist in the curated KB.</li>
            <li>Age group must be approved for that illness.</li>
            <li>No dosing, prescriptions or “you have…” language.</li>
            <li>Generated drafts cannot be published directly.</li>
          </ul>
        </div>
      </section>

      <section class="pxpanel studio-inspector" id="studio-inspector">
        <h2>2 · Validate & review</h2>
        <p class="studio-empty" id="studio-empty">Generate a draft to inspect it here.</p>
        <div id="studio-draft" hidden></div>
      </section>

      <section class="pxpanel studio-audit">
        <h2>3 · Audit trail</h2>
        <div id="studio-audit-list" class="audit-list"><p class="fineprint">No events yet.</p></div>
      </section>
    </div>
  `;
}

export function draftHtml(draft: CaseDraft, validation: DraftValidation | null): string {
  const statusChip = draft.status === 'published' ? 'chip--teal' : draft.status === 'approved' ? 'chip--violet' : draft.status === 'rejected' ? 'chip--red' : 'chip--gold';
  return `
    <div class="draft-head">
      <div>
        <p class="eyebrow">DRAFT · ${escapeHtml(draft.illnessId)}</p>
        <h3>${escapeHtml(draft.title)}</h3>
      </div>
      <span class="chip ${statusChip}">${draft.status}</span>
    </div>
    <div class="draft-card">
      <div class="draft-card__patient">
        <span class="draft-avatar">🧑‍⚕️</span>
        <div><b>${escapeHtml(draft.patient.name)}</b><small>${escapeHtml(draft.patient.ageGroup)} · ${escapeHtml(draft.patient.pronouns)}</small></div>
      </div>
      <p class="draft-story">“${escapeHtml(draft.patient.complaint)}”</p>
      <p class="fineprint">${escapeHtml(draft.patient.backstory)}</p>
      <div class="draft-meta">
        <span>🎯 ${escapeHtml(draft.learningFocus)}</span>
        <span>🧪 ${escapeHtml(draft.department)} · D${draft.difficulty}</span>
        <span>🤖 ${escapeHtml(draft.provider)}</span>
      </div>
    </div>
    ${validation ? `
      <div class="validation ${validation.ok ? 'validation--ok' : 'validation--bad'}">
        <b>${validation.ok ? '✓ Validation passed' : '✕ Validation failed'}</b>
        ${validation.errors.length ? `<ul>${validation.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join('')}</ul>` : ''}
        ${validation.warnings.length ? `<ul class="warn">${validation.warnings.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>` : ''}
      </div>
    ` : ''}
    <details class="draft-json">
      <summary>Edit draft JSON</summary>
      <textarea id="studio-json" spellcheck="false">${escapeHtml(JSON.stringify(draft, null, 2))}</textarea>
      <button class="btn btn--tiny" id="studio-apply-json">Validate edited JSON</button>
    </details>
    <div class="draft-actions">
      <button class="btn btn--ghost btn--small" id="studio-validate">Re-validate on server</button>
      <button class="btn btn--ghost btn--small" id="studio-export">⬇ Export JSON</button>
    </div>
    <div class="review-form">
      <h4>Human review</h4>
      <label>Reviewer name <input type="text" id="reviewer-name" placeholder="e.g. Dr. A. Nurse" value="${escapeHtml(draft.reviewedBy ?? '')}"></label>
      <label>Review note <input type="text" id="reviewer-note" placeholder="What did you check?" value="${escapeHtml(draft.reviewNote ?? '')}"></label>
      <div class="review-actions">
        <button class="btn btn--danger btn--small" id="studio-reject">Reject</button>
        <button class="btn btn--ghost btn--small" id="studio-approve">Approve as reviewed</button>
        <button class="btn btn--primary btn--small" id="studio-publish" ${draft.status === 'approved' ? '' : 'disabled'}>Publish to ward</button>
      </div>
      <p class="fineprint">Publish is enabled only after a named human approval. Published cases appear as a Studio Case mission in the Endless Ward.</p>
    </div>
  `;
}

export function auditHtml(entries: AuditEntry[]): string {
  if (entries.length === 0) return '<p class="fineprint">No events yet.</p>';
  return entries.map((e) => `
    <div class="audit-row">
      <span class="audit-row__dot"></span>
      <div><b>${escapeHtml(e.action)}</b> · ${escapeHtml(e.result)}<small>${new Date(e.at).toLocaleTimeString()} · ${escapeHtml(e.actor)}${e.draftId ? ` · ${escapeHtml(e.draftId)}` : ''}</small></div>
    </div>
  `).join('');
}

