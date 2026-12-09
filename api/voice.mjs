import { get, head, put } from '@vercel/blob';
import { requireAccount } from '../server/accounts.mjs';
import { checkOrigin, editableLearners, errorResponse, headers, isCourseWeek, isKey, json, learnerForAccount, pairPath, RequestError, updateJson, workspaceVersion } from '../server/store.mjs';

const maxBytes = 4 * 1024 * 1024;
const voicePath = (pairId, learnerId, id) => `voices/${workspaceVersion}/${pairId}/${learnerId ? `${learnerId}/` : ''}${id}`;

function existingSubmission(voices, id, week) {
  const voice = voices.find(item => item.id === id);
  if (voice && (voice.week ?? 0) !== week) throw new RequestError(409, 'This voice note was submitted for a different lesson.');
  return voice;
}

function audioType(buffer) {
  const start = buffer.toString('ascii', 0, 4);
  if (start === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WAVE') return 'audio/wav';
  if (buffer.toString('ascii', 4, 8) === 'ftyp') return 'audio/mp4';
  if (start === 'OggS') return 'audio/ogg';
  if (buffer.readUInt32BE(0) === 0x1a45dfa3) return 'audio/webm';
  if (start.startsWith('ID3') || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0 && (buffer[1] & 0x06) !== 0)) return 'audio/mpeg';
  if (buffer[0] === 0xff && (buffer[1] & 0xf6) === 0xf0) return 'audio/aac';
  return null;
}

export async function GET(request) {
  try {
    const { account, pair } = await requireAccount(request);
    const params = new URL(request.url).searchParams;
    const id = params.get('id');
    const selected = learnerForAccount(pair, account, params.get('learner'));
    const voice = isKey(id) && selected?.progress.voices.find(voice => voice.id === id);
    if (!voice) throw new RequestError(404, 'This voice note could not be found.');
    const result = await get(voicePath(account.pairId, voice.legacyStorage ? null : selected.id, id), { access: 'private' });
    if (!result?.stream) throw new RequestError(404, 'This voice note could not be found.');
    return new Response(result.stream, { headers: { ...headers, 'Content-Type': voice.contentType, 'Content-Length': String(voice.size) } });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    checkOrigin(request);
    const { account, pair } = await requireAccount(request, 'learner');
    const params = new URL(request.url).searchParams;
    const id = params.get('id');
    const rawWeek = params.get('week') ?? '0';
    const week = Number(rawWeek);
    if (!isKey(id) || !isCourseWeek(week) || String(week) !== rawWeek) throw new RequestError(400, 'This voice submission was invalid.');
    const { progress } = learnerForAccount(pair, account);
    if (existingSubmission(progress.voices, id, week)) return json(200, { id });
    if (Number(request.headers.get('Content-Length')) > maxBytes) throw new RequestError(413, 'Choose a voice note up to 4 MB.');
    const buffer = Buffer.from(await request.arrayBuffer());
    if (buffer.length > maxBytes) throw new RequestError(413, 'Choose a voice note up to 4 MB.');
    const contentType = buffer.length >= 16 && audioType(buffer);
    if (!contentType) throw new RequestError(415, 'Choose an MP3, M4A, WAV, WebM, Ogg, or AAC audio file.');

    const path = voicePath(account.pairId, account.id, id);
    let voice = { id, week, contentType, size: buffer.length, submittedAt: new Date().toISOString() };
    try {
      await put(path, buffer, { access: 'private', contentType });
    } catch (error) {
      const previous = await head(path).catch(() => null);
      if (!previous || previous.size !== voice.size || previous.contentType !== voice.contentType) throw error;
      voice = { ...voice, submittedAt: previous.uploadedAt.toISOString() };
    }
    await updateJson(pairPath(account.pairId), state => {
      const learner = editableLearners(state)[account.id];
      if (existingSubmission(learner.voices, id, week)) return false;
      learner.voices.unshift(voice);
      learner.lastActivity = new Date().toISOString();
    });
    return json(201, { id });
  } catch (error) {
    return errorResponse(error);
  }
}
