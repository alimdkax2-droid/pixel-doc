import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { CaseDraft } from '../src/systems/validation';

/** In-memory Studio state for the demo server. A production build uses a database. */
export const DEMO_PASSWORD = 'pixeldoc-demo';
export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? '';
}
export function providerName(): string {
  return process.env.OPENAI_API_KEY ? 'openai-compatible' : 'mock';
}
export const TOKEN_TTL_MS = 1000 * 60 * 60 * 4;

export const tokens = new Map<string, { expires: number; actor: string }>();
export const drafts = new Map<string, CaseDraft>();
export const audit: { at: string; action: string; actor: string; draftId?: string; result: string }[] = [];
const rate = new Map<string, { count: number; reset: number }>();

export interface JsonBody {
  [key: string]: unknown;
}

export function log(action: string, actor: string, result: string, draftId?: string): void {
  audit.unshift({ at: new Date().toISOString(), action, actor, result, draftId });
  if (audit.length > 200) audit.pop();
}

export function send(res: ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(data));
}

export function readBody(req: IncomingMessage): Promise<JsonBody> {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw) as JsonBody);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function issueToken(actor: string): string {
  const token = randomUUID();
  tokens.set(token, { expires: Date.now() + TOKEN_TTL_MS, actor });
  return token;
}

export function auth(req: IncomingMessage): { actor: string } | null {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const entry = tokens.get(token);
  if (!entry || entry.expires < Date.now()) return null;
  return { actor: entry.actor };
}

export function rateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rate.get(ip);
  if (!bucket || bucket.reset < now) {
    rate.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > 12;
}
