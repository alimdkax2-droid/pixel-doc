import type { IncomingMessage, ServerResponse } from 'node:http';
import { ILLNESSES, getIllness } from '../src/data/kb';
import { validateCaseDraft, type CaseDraft } from '../src/systems/validation';
import { providerDraft } from './provider';
import {
  DEMO_PASSWORD, TOKEN_TTL_MS, adminPassword, audit, auth, drafts,
  issueToken, log, providerName, rateLimited, readBody, send,
} from './state';

/** Demo Studio API. Production should use Fastify + a database + real sessions. */
export async function handleStudioApi(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (!url.pathname.startsWith('/api/studio')) return false;
  const method = req.method ?? 'GET';
  const ip = req.socket.remoteAddress ?? 'unknown';
  const admin = adminPassword();
  const provider = providerName();

  if (method === 'GET' && url.pathname === '/api/studio/status') {
    send(res, 200, {
      ok: true,
      demoMode: !admin,
      provider,
      providerConfigured: provider !== 'mock',
      illnessCount: ILLNESSES.length,
      reviewGate: 'draft → validated → approved → published',
      note: 'API keys are server-only. Generated cases never auto-publish.',
    });
    return true;
  }

  if (method === 'POST' && url.pathname === '/api/studio/login') {
    try {
      const body = await readBody(req);
      const password = typeof body.password === 'string' ? body.password : '';
      const expected = admin || DEMO_PASSWORD;
      if (password !== expected) {
        log('login', ip, 'denied');
        send(res, 401, { ok: false, error: 'Invalid admin password.' });
        return true;
      }
      const actor = admin ? 'admin' : 'demo-admin';
      const token = issueToken(actor);
      log('login', actor, 'success');
      send(res, 200, {
        ok: true,
        token,
        actor,
        demoMode: !admin,
        provider,
        expiresIn: TOKEN_TTL_MS / 1000,
      });
      return true;
    } catch (err) {
      send(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
      return true;
    }
  }

  const session = auth(req);
  if (!session) {
    send(res, 401, { ok: false, error: 'Admin authentication required.' });
    return true;
  }

  if (method === 'POST' && url.pathname === '/api/studio/generate') {
    if (rateLimited(ip)) {
      send(res, 429, { ok: false, error: 'Too many generations. Wait a minute and try again.' });
      return true;
    }
    try {
      const body = await readBody(req);
      const illnessId = typeof body.illnessId === 'string' ? body.illnessId : '';
      const seed = Number.isFinite(Number(body.seed)) ? Math.abs(Number(body.seed)) : Math.floor(Math.random() * 1_000_000);
      if (!getIllness(illnessId)) {
        send(res, 422, { ok: false, error: 'Choose a valid illness from the curated knowledge base.' });
        return true;
      }
      const draft = await providerDraft(illnessId, seed);
      const validation = validateCaseDraft(draft);
      if (validation.draft) drafts.set(validation.draft.id, validation.draft);
      log('generate', session.actor, validation.ok ? 'valid draft' : 'invalid draft', validation.draft?.id);
      send(res, validation.ok ? 200 : 422, {
        ok: validation.ok,
        draft: validation.draft ?? draft,
        validation,
        provider,
        audit: audit.slice(0, 8),
      });
      return true;
    } catch (err) {
      log('generate', session.actor, 'error');
      send(res, 502, {
        ok: false,
        error: 'The provider did not return a usable draft. The player game is unaffected.',
        detail: err instanceof Error ? err.message : 'Unknown error',
      });
      return true;
    }
  }

  if (method === 'POST' && url.pathname === '/api/studio/validate') {
    try {
      const body = await readBody(req);
      const validation = validateCaseDraft(body.draft);
      if (validation.draft && validation.ok) {
        const existing = drafts.get(validation.draft.id);
        const updated: CaseDraft = { ...validation.draft, status: existing?.status === 'approved' ? 'approved' : 'validated' };
        drafts.set(updated.id, updated);
        validation.draft = updated;
      }
      log('validate', session.actor, validation.ok ? 'pass' : 'fail', validation.draft?.id);
      send(res, validation.ok ? 200 : 422, { ok: validation.ok, validation, audit: audit.slice(0, 8) });
      return true;
    } catch (err) {
      send(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
      return true;
    }
  }

  if (method === 'POST' && url.pathname === '/api/studio/review') {
    try {
      const body = await readBody(req);
      const draftId = typeof body.draftId === 'string' ? body.draftId : '';
      const action = body.action;
      const reviewer = typeof body.reviewer === 'string' ? body.reviewer.trim() : '';
      const note = typeof body.note === 'string' ? body.note.slice(0, 300) : '';
      const draft = drafts.get(draftId);
      if (!draft) {
        send(res, 404, { ok: false, error: 'Draft not found. Generate it first.' });
        return true;
      }
      if (action !== 'approve' && action !== 'reject' && action !== 'publish') {
        send(res, 422, { ok: false, error: 'action must be approve, reject or publish.' });
        return true;
      }
      if ((action === 'approve' || action === 'publish') && reviewer.length < 2) {
        send(res, 422, { ok: false, error: 'A human reviewer name is required.' });
        return true;
      }
      if (action === 'publish' && draft.status !== 'approved') {
        send(res, 409, { ok: false, error: 'Only human-approved drafts can be published.' });
        return true;
      }
      if (action === 'approve') {
        const check = validateCaseDraft(draft);
        if (!check.ok) {
          send(res, 422, { ok: false, error: 'Draft failed validation and cannot be approved.', validation: check });
          return true;
        }
        draft.status = 'approved';
        draft.reviewedBy = reviewer;
        draft.reviewNote = note;
      } else if (action === 'reject') {
        draft.status = 'rejected';
        draft.reviewedBy = reviewer || 'reviewer';
        draft.reviewNote = note;
      } else {
        draft.status = 'published';
      }
      drafts.set(draft.id, draft);
      log(action, session.actor, 'success', draft.id);
      send(res, 200, {
        ok: true,
        draft,
        audit: audit.slice(0, 8),
        summary: draft.status === 'published' ? {
          id: draft.id,
          title: draft.title,
          illnessId: draft.illnessId,
          patientName: draft.patient.name,
          publishedAt: new Date().toISOString(),
          reviewedBy: draft.reviewedBy ?? reviewer,
        } : undefined,
      });
      return true;
    } catch (err) {
      send(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Bad request' });
      return true;
    }
  }

  if (method === 'GET' && url.pathname === '/api/studio/drafts') {
    send(res, 200, { ok: true, drafts: [...drafts.values()], audit: audit.slice(0, 20) });
    return true;
  }

  send(res, 404, { ok: false, error: 'Unknown Studio endpoint.' });
  return true;
}

export const studioInternals = { drafts, audit };

