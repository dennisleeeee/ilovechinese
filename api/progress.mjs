import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { BlobPreconditionFailedError, get, put } from '@vercel/blob';

const blobOptions = { access: 'private', contentType: 'application/json' };
const jsonHeaders = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const matches = (hash, expected) => typeof expected === 'string' && timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expected, 'hex'));
const pairPath = id => `progress/v1/${id}.json`;

function json(status, payload) {
  return Response.json(payload, { status, headers: jsonHeaders });
}

function snapshot(role, state) {
  const { weeks, quizzes, lastActivity } = state;
  return json(200, { role, weeks, quizzes, lastActivity });
}

async function createPair() {
  const id = randomBytes(16).toString('hex');
  const viewer = id + randomBytes(16).toString('hex');
  const learner = id + randomBytes(16).toString('hex');
  const state = {
    viewerHash: tokenHash(viewer),
    learnerHash: tokenHash(learner),
    weeks: [],
    quizzes: [],
    lastActivity: null,
    eventKeys: [],
  };
  await put(pairPath(id), JSON.stringify(state), blobOptions);
  return json(201, { viewer, learner });
}

function validUpdate(event) {
  const { key, type, value, week } = event;
  if (typeof key !== 'string' || !/^[a-f0-9]{32}$/.test(key) || !Number.isInteger(value)) return false;
  if (type === 'week') return Number.isInteger(week) && week >= 0 && week < 8 && (value === 0 || value === 1);
  return type === 'quiz' && week == null && value >= 0 && value <= 5;
}

async function handle(request, event) {
  if (event?.type === 'create') return createPair();

  const match = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '');
  if (!match) return json(401, { error: 'Open a valid progress link first.' });
  const token = match[1];
  const pathname = pairPath(token.slice(0, 32));
  const hash = tokenHash(token);

  for (let attempt = 0; attempt < 4; attempt++) {
    const blob = await get(pathname, { access: 'private', useCache: false });
    const state = blob?.statusCode === 200 ? await new Response(blob.stream).json() : null;
    const learner = state && matches(hash, state.learnerHash);
    if (!learner && (!state || !matches(hash, state.viewerHash))) {
      return json(404, { error: 'This progress link could not be found.' });
    }
    const role = learner ? 'learner' : 'viewer';
    if (!event) return snapshot(role, state);
    if (!learner) return json(403, { error: 'The dashboard link has read access only.' });
    if (!validUpdate(event)) return json(400, { error: 'The progress update was invalid.' });
    if (state.eventKeys.includes(event.key)) return snapshot(role, state);

    state.lastActivity = new Date().toISOString();
    state.eventKeys.push(event.key);
    if (event.type === 'week') {
      const weeks = new Set(state.weeks);
      if (event.value) weeks.add(event.week);
      else weeks.delete(event.week);
      state.weeks = [...weeks].sort((left, right) => left - right);
    } else {
      state.quizzes.unshift({ score: event.value, date: state.lastActivity });
      state.quizzes = state.quizzes.slice(0, 10);
    }

    try {
      await put(pathname, JSON.stringify(state), { ...blobOptions, allowOverwrite: true, ifMatch: blob.blob.etag });
      return snapshot(role, state);
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError)) throw error;
    }
  }
  return json(503, { error: 'Another progress update is in flight. Please retry.' });
}

function unavailable(error) {
  // Storage error messages can include service URLs or object names.
  console.error('ilovechinese progress storage request failed', error?.name);
  return json(503, { error: 'Shared progress is temporarily unavailable.' });
}

export async function GET(request) {
  try {
    return await handle(request);
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(request) {
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json(415, { error: 'Send JSON for progress updates.' });
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw) > 4096) return json(413, { error: 'The progress update was too large.' });
  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return json(400, { error: 'The progress update was invalid.' });
  }
  if (!event || typeof event !== 'object' || Array.isArray(event)) {
    return json(400, { error: 'The progress update was invalid.' });
  }
  try {
    return await handle(request, event);
  } catch (error) {
    return unavailable(error);
  }
}
