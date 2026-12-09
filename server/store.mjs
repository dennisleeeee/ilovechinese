import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';

export const hash = value => createHash('sha256').update(value).digest('hex');
export const randomId = (bytes = 16) => randomBytes(bytes).toString('hex');
export const isKey = value => typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
export const isToken = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
export const workspaceVersion = 'v2';
export const pairPath = id => `progress/${workspaceVersion}/${id}.json`;

export function sameHash(actual, expected) {
  return isToken(expected) && timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
export const json = (status, data, extraHeaders) => Response.json(data, { status, headers: { ...headers, ...extraHeaders } });

export function errorResponse(error) {
  if (error instanceof RequestError) return json(error.status, { error: error.message });
  console.error('ilovechinese service request failed', error?.name);
  return json(503, { error: 'The progress service is temporarily unavailable. Please try again.' });
}

export async function readJson(path) {
  const blob = await get(path, { access: 'private', useCache: false });
  if (!blob) return null;
  return { state: await new Response(blob.stream).json(), etag: blob.blob.etag };
}

export function putJson(path, state, options) {
  return put(path, JSON.stringify(state), { access: 'private', contentType: 'application/json', ...options });
}

export async function updateJson(path, change) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const record = await readJson(path);
    if (!record) throw new RequestError(404, 'This progress record could not be found.');
    if (change(record.state) === false) return record.state;
    try {
      await putJson(path, record.state, { allowOverwrite: true, ifMatch: record.etag });
      return record.state;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError)) throw error;
    }
  }
  throw new RequestError(409, 'Another update is in progress. Please try again.');
}

export function initialPair() {
  return { weeks: [], lastActivity: null, eventKeys: [], accounts: {}, voices: [] };
}

export function checkOrigin(request) {
  if (request.headers.get('Origin') !== new URL(request.url).origin) {
    throw new RequestError(403, 'Open the ilovechinese site to send this request.');
  }
}

export async function requestJson(request) {
  checkOrigin(request);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, 'Send a JSON request.');
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 4096) throw new RequestError(413, 'This request was too large.');
  let data;
  try { data = JSON.parse(raw); } catch { /* Invalid JSON is handled below. */ }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new RequestError(400, 'This request was invalid.');
  }
  return data;
}
