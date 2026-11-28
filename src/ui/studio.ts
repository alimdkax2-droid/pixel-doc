import { getApp } from './app';
import { audio } from '../core/audio';
import { addPublishedDraft } from '../core/store';
import { makeMockDraft, validateCaseDraft, type CaseDraft, type DraftValidation } from '../systems/validation';
import { confetti } from './fx';
import { auditHtml, draftHtml, loginHtml, studioShell, workspaceHtml, type AuditEntry, type StudioStatus } from './studioMarkup';

let token: string | null = null;
let status: StudioStatus | null = null;
let offline = false;

async function api<T>(path: string, init: RequestInit = {}): Promise<{ status: number; data: T }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(path, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers ?? {}),
      },
    });
    const data = (await res.json()) as T;
    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export function renderStudio(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  let draft: CaseDraft | null = null;
  let validation: DraftValidation | null = null;
  let audit: AuditEntry[] = [];
  let authed = Boolean(token);

  function draw(): void {
    body.innerHTML = studioShell(status, offline);
    const authSlot = body.querySelector<HTMLElement>('#studio-auth');
    const workspace = body.querySelector<HTMLElement>('#studio-workspace');
    if (!authSlot || !workspace) return;
    if (authed) {
      authSlot.hidden = true;
      workspace.hidden = false;
      workspace.innerHTML = workspaceHtml();
      wireWorkspace(workspace);
    } else {
      authSlot.innerHTML = loginHtml(status, offline);
      wireLogin(authSlot);
    }
  }

  function wireLogin(slot: HTMLElement): void {
    slot.querySelector<HTMLFormElement>('#studio-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const password = slot.querySelector<HTMLInputElement>('#studio-password')?.value ?? '';
      void login(password);
    });
  }

  async function login(password: string): Promise<void> {
    audio.sfx('click');
    if (offline) {
      if (password === 'pixeldoc-demo') {
        authed = true;
        audit.unshift({ at: new Date().toISOString(), action: 'login', actor: 'offline-demo', result: 'success (local)' });
        app.toast('Signed in with the offline demo provider. Server validation is simulated locally.', 'info');
        draw();
      } else {
        app.toast('Wrong demo password. Use pixeldoc-demo while offline.', 'error');
      }
      return;
    }
    try {
      const { status: code, data } = await api<{ ok: boolean; token?: string; error?: string; demoMode?: boolean }>('/api/studio/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      if (code !== 200 || !data.ok || !data.token) {
        app.toast(data.error ?? 'Sign-in failed.', 'error');
        return;
      }
      token = data.token;
      authed = true;
      audio.sfx('unlock');
      app.toast(data.demoMode ? 'Signed in. Demo admin mode — set ADMIN_PASSWORD for production.' : 'Signed in as admin.', 'success');
      draw();
    } catch {
      offline = true;
      app.toast('Studio API unreachable. Switched to the offline demo provider.', 'error');
      draw();
    }
  }

  function wireWorkspace(workspace: HTMLElement): void {
    const draftSlot = workspace.querySelector<HTMLElement>('#studio-draft');
    const empty = workspace.querySelector<HTMLElement>('#studio-empty');
    const auditSlot = workspace.querySelector<HTMLElement>('#studio-audit-list');
    const hint = workspace.querySelector<HTMLElement>('#studio-generate-hint');

    const renderDraft = (): void => {
      if (!draftSlot || !draft) return;
      if (empty) empty.hidden = true;
      draftSlot.hidden = false;
      draftSlot.innerHTML = draftHtml(draft, validation);
      wireDraft(draftSlot);
      if (auditSlot) auditSlot.innerHTML = auditHtml(audit);
    };

    workspace.querySelector<HTMLElement>('#studio-generate')?.addEventListener('click', () => {
      void generate();
    });

    async function generate(): Promise<void> {
      const illnessId = workspace.querySelector<HTMLSelectElement>('#studio-illness')?.value ?? '';
      const seed = Number(workspace.querySelector<HTMLInputElement>('#studio-seed')?.value ?? Date.now());
      if (hint) hint.textContent = 'Generating a structured draft…';
      audio.sfx('tool');
      if (offline) {
        const local = makeMockDraft(seed, illnessId);
        validation = validateCaseDraft(local);
        draft = validation.draft ?? local;
        audit.unshift({ at: new Date().toISOString(), action: 'generate', actor: 'offline-demo', result: validation.ok ? 'valid draft (local)' : 'invalid draft (local)', draftId: draft.id });
        if (hint) hint.textContent = 'Draft generated with the offline mock provider and validated locally.';
        renderDraft();
        audio.sfx('success');
        return;
      }
      try {
        const { status: code, data } = await api<{ ok: boolean; draft?: CaseDraft; validation?: DraftValidation; audit?: AuditEntry[]; error?: string }>('/api/studio/generate', {
          method: 'POST',
          body: JSON.stringify({ illnessId, seed }),
        });
        if (data.audit) audit = data.audit;
        if (code !== 200 || !data.draft || !data.validation) {
          app.toast(data.error ?? 'Generation failed.', 'error');
          if (hint) hint.textContent = data.error ?? 'Generation failed.';
          if (data.draft) {
            draft = data.draft;
            validation = data.validation ?? null;
            renderDraft();
          }
          return;
        }
        draft = data.draft;
        validation = data.validation;
        if (hint) hint.textContent = `Draft generated by ${status?.provider ?? 'provider'} and validated on the server.`;
        audio.sfx('success');
        renderDraft();
      } catch {
        offline = true;
        app.toast('API unreachable mid-request. Falling back to the local mock provider.', 'error');
        draw();
      }
    }


    function wireDraft(slot: HTMLElement): void {
      slot.querySelector<HTMLElement>('#studio-validate')?.addEventListener('click', () => {
        void validateDraft();
      });
      slot.querySelector<HTMLElement>('#studio-apply-json')?.addEventListener('click', () => {
        void applyJson();
      });
      slot.querySelector<HTMLElement>('#studio-export')?.addEventListener('click', () => {
        if (!draft) return;
        const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${draft.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
        audio.sfx('confirm');
        app.toast('Draft exported as JSON.', 'success');
      });
      slot.querySelector<HTMLElement>('#studio-approve')?.addEventListener('click', () => {
        void review('approve');
      });
      slot.querySelector<HTMLElement>('#studio-reject')?.addEventListener('click', () => {
        void review('reject');
      });
      slot.querySelector<HTMLElement>('#studio-publish')?.addEventListener('click', () => {
        void review('publish');
      });
    }

    async function validateDraft(): Promise<void> {
      if (!draft) return;
      const local = validateCaseDraft(draft);
      validation = local;
      if (!local.ok) {
        audio.sfx('error');
        app.toast(local.errors[0] ?? 'Draft failed validation.', 'error');
        renderDraft();
        return;
      }
      if (offline) {
        audit.unshift({ at: new Date().toISOString(), action: 'validate', actor: 'offline-demo', result: 'pass (local)', draftId: draft.id });
        draft = { ...draft, status: draft.status === 'approved' ? 'approved' : 'validated' };
        audio.sfx('success');
        app.toast('Validation passed locally.', 'success');
        renderDraft();
        return;
      }
      try {
        const { status: code, data } = await api<{ ok: boolean; validation?: DraftValidation; audit?: AuditEntry[]; error?: string }>('/api/studio/validate', {
          method: 'POST',
          body: JSON.stringify({ draft }),
        });
        if (data.audit) audit = data.audit;
        if (data.validation) validation = data.validation;
        if (data.validation?.draft) draft = data.validation.draft;
        if (code === 200) {
          audio.sfx('success');
          app.toast('Server validation passed. Status: validated.', 'success');
        } else {
          audio.sfx('error');
          app.toast(data.error ?? data.validation?.errors[0] ?? 'Validation failed.', 'error');
        }
        renderDraft();
      } catch {
        offline = true;
        app.toast('Server unreachable — validated locally instead.', 'error');
        draw();
      }
    }

    async function applyJson(): Promise<void> {
      const raw = workspace.querySelector<HTMLTextAreaElement>('#studio-json')?.value;
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as unknown;
        const local = validateCaseDraft(parsed);
        validation = local;
        if (!local.ok || !local.draft) {
          audio.sfx('error');
          app.toast(local.errors[0] ?? 'Edited JSON is invalid.', 'error');
          renderDraft();
          return;
        }
        draft = local.draft;
        audio.sfx('confirm');
        app.toast('Edited JSON is valid. Validate on the server before approval.', 'success');
        renderDraft();
      } catch {
        audio.sfx('error');
        app.toast('That is not valid JSON.', 'error');
      }
    }


    async function review(action: 'approve' | 'reject' | 'publish'): Promise<void> {
      if (!draft) return;
      const reviewer = workspace.querySelector<HTMLInputElement>('#reviewer-name')?.value.trim() ?? '';
      const note = workspace.querySelector<HTMLInputElement>('#reviewer-note')?.value.trim() ?? '';
      if ((action === 'approve' || action === 'publish') && reviewer.length < 2) {
        audio.sfx('error');
        app.toast('Enter a human reviewer name before approving.', 'error');
        return;
      }
      if (action === 'publish' && draft.status !== 'approved') {
        audio.sfx('error');
        app.toast('Approve the draft before publishing.', 'error');
        return;
      }
      if (offline) {
        if (action === 'approve') draft.status = 'approved';
        else if (action === 'reject') draft.status = 'rejected';
        else draft.status = 'published';
        draft.reviewedBy = reviewer || 'reviewer';
        draft.reviewNote = note;
        audit.unshift({ at: new Date().toISOString(), action, actor: 'offline-demo', result: 'success (local)', draftId: draft.id });
        if (action === 'publish') {
          addPublishedDraft({
            id: draft.id,
            title: draft.title,
            illnessId: draft.illnessId,
            patientName: draft.patient.name,
            publishedAt: new Date().toISOString(),
            reviewedBy: draft.reviewedBy,
          });
          confetti();
          app.toast('Published locally. Find it as a Studio Case in the Endless Ward.', 'reward');
        } else {
          app.toast(action === 'approve' ? 'Draft approved. Publish is now available.' : 'Draft rejected.', 'info');
        }
        renderDraft();
        return;
      }
      try {
        const { status: code, data } = await api<{
          ok: boolean;
          draft?: CaseDraft;
          audit?: AuditEntry[];
          summary?: { id: string; title: string; illnessId: string; patientName: string; publishedAt: string; reviewedBy: string };
          error?: string;
        }>('/api/studio/review', {
          method: 'POST',
          body: JSON.stringify({ draftId: draft.id, action, reviewer, note }),
        });
        if (data.audit) audit = data.audit;
        if (data.draft) draft = data.draft;
        if (code !== 200) {
          audio.sfx('error');
          app.toast(data.error ?? 'Review action failed.', 'error');
          renderDraft();
          return;
        }
        if (action === 'publish' && data.summary) {
          addPublishedDraft(data.summary);
          confetti();
          audio.sfx('levelup');
          app.toast('Published. The player game can now offer it as a Studio Case.', 'reward');
        } else {
          audio.sfx('success');
          app.toast(action === 'approve' ? 'Approved by a named reviewer. Publish is now available.' : 'Draft rejected.', 'success');
        }
        renderDraft();
      } catch {
        offline = true;
        app.toast('Server unreachable during review. No changes were published.', 'error');
        draw();
      }
    }
  }

  void (async () => {
    try {
      const { data } = await api<StudioStatus>('/api/studio/status');
      status = data;
      offline = false;
    } catch {
      offline = true;
      status = {
        ok: false,
        demoMode: true,
        provider: 'local mock',
        providerConfigured: false,
        illnessCount: 0,
        reviewGate: 'local simulation',
        note: 'Server API unreachable.',
      };
    }
    draw();
  })();
}

