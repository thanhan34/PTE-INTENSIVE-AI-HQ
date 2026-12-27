// Client-side protocol boundary. Never display raw proxy/HTML response bodies.
const jsonType = /^application\/(?:json|[a-z0-9!#$&^_.+-]+\+json)$/i;
const safeCode = /^[A-Z][A-Z0-9_]{0,63}$/;
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const mediaType = (response: Response) =>
  (response.headers.get('content-type') ?? '').split(';', 1)[0].trim();

function httpError(status: number): Error {
  if (status === 401) return Error('SESSION_REQUIRED');
  if (status === 403) return Error('FORBIDDEN');
  return Error(`HTTP_${status}`);
}

/** Accept only JSON objects on successful command responses, never a sign-in redirect. */
export async function readCeoCommand(response: Response): Promise<Record<string, unknown>> {
  if (response.redirected) throw Error('SESSION_REQUIRED');
  if (!jsonType.test(mediaType(response))) {
    throw response.ok ? Error('INVALID_CEO_RESPONSE') : httpError(response.status);
  }
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    throw response.ok ? Error('INVALID_CEO_RESPONSE') : httpError(response.status);
  }
  if (!response.ok) {
    // Session failures must retain their status even if an intermediary changes the body.
    if (response.status === 401 || response.status === 403) throw httpError(response.status);
    if (isObject(value) && typeof value.error === 'string' && safeCode.test(value.error)) {
      throw Error(value.error);
    }
    throw httpError(response.status);
  }
  if (!isObject(value) || 'error' in value) throw Error('INVALID_CEO_RESPONSE');
  return value;
}

/** Fail closed if an execution response is not the actual NDJSON stream. */
export async function requireCeoStream(response: Response): Promise<ReadableStream<Uint8Array>> {
  if (response.redirected) throw Error('SESSION_REQUIRED');
  if (!response.ok) {
    await readCeoCommand(response);
    throw httpError(response.status);
  }
  if (mediaType(response).toLowerCase() !== 'application/x-ndjson' || !response.body) {
    throw Error('INVALID_CEO_STREAM');
  }
  return response.body;
}

export type CeoStreamEvent = {
  delta?: string;
  mode?: string;
  state?: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  model?: string;
  usage?: {input?: number; output?: number};
  actual?: number | null;
  uncertain?: boolean;
};

function parseEvent(line: string): CeoStreamEvent {
  let value: unknown;
  try { value = JSON.parse(line); } catch { throw Error('INVALID_CEO_STREAM'); }
  if (!isObject(value)) throw Error('INVALID_CEO_STREAM');
  if ('error' in value) {
    throw Error(typeof value.error === 'string' && safeCode.test(value.error) ? value.error : 'INVALID_CEO_STREAM');
  }
  if ('delta' in value && typeof value.delta !== 'string') throw Error('INVALID_CEO_STREAM');
  if ('state' in value && (typeof value.state !== 'string' || !['RUNNING','COMPLETED','FAILED','CANCELLED'].includes(value.state))) {
    throw Error('INVALID_CEO_STREAM');
  }
  if (!('state' in value) && !('delta' in value)) throw Error('INVALID_CEO_STREAM');
  if ('mode' in value && typeof value.mode !== 'string') throw Error('INVALID_CEO_STREAM');
  if ('model' in value && typeof value.model !== 'string') throw Error('INVALID_CEO_STREAM');
  if ('uncertain' in value && typeof value.uncertain !== 'boolean') throw Error('INVALID_CEO_STREAM');
  if ('actual' in value && value.actual !== null && (typeof value.actual !== 'number' || !Number.isFinite(value.actual))) throw Error('INVALID_CEO_STREAM');
  if ('usage' in value) {
    if (!isObject(value.usage)) throw Error('INVALID_CEO_STREAM');
    for (const key of ['input','output']) {
      const n = value.usage[key];
      if (n !== undefined && (typeof n !== 'number' || !Number.isSafeInteger(n) || n < 0)) throw Error('INVALID_CEO_STREAM');
    }
  }
  return value as CeoStreamEvent;
}

/** A disconnected or truncated stream must not imply successful completion. */
export async function consumeCeoStream(response: Response, onEvent: (event: CeoStreamEvent) => void): Promise<void> {
  const stream = await requireCeoStream(response);
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let buffer = '';
  let terminal: CeoStreamEvent | undefined;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      try { buffer += decoder.decode(value, {stream: !done}); }
      catch { throw Error('INVALID_CEO_STREAM'); }
      let index: number;
      while ((index = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0,index);
        buffer = buffer.slice(index+1);
        if (!line.trim()) continue;
        if (terminal || line.length > 65536) throw Error('INVALID_CEO_STREAM');
        const event = parseEvent(line);
        if (event.state && event.state !== 'RUNNING') terminal = event;
        else onEvent(event);
      }
      if (buffer.length > 65536) throw Error('INVALID_CEO_STREAM');
      if (done) break;
    }
    if (buffer.trim() || !terminal) throw Error('INCOMPLETE_CEO_STREAM');
    onEvent(terminal);
  } finally {
    // Release the browser-side reader; this is not a promise of server-side cancellation.
    try { await reader.cancel(); } catch { /* preserve the original error */ }
    reader.releaseLock();
  }
}

