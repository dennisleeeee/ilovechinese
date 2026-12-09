import { closeSession, openSession, register, requireAccount, signIn } from '../server/accounts.mjs';
import { editableLearners, errorResponse, hash, isKey, json, learnerForAccount, learnerRecords, liveInvitations, pairPath, randomId, requestJson, RequestError, updateJson } from '../server/store.mjs';

function view(account, pair, requestedId) {
  const { name, username, role } = account;
  const roster = role === 'viewer' ? Object.entries(learnerRecords(pair)) : [];
  const selected = learnerForAccount(pair, account, requestedId || roster[0]?.[0]);
  if (requestedId && !selected) throw new RequestError(404, 'This learner could not be found.');
  const { weeks = [], lastActivity = null, voices = [], name: learnerName } = selected?.progress || {};
  const learners = roster.map(([id, learner]) => ({ id, name: learner.name, username: learner.username }));
  return { name, username, role, weeks, lastActivity, learnerName, learnerConnected: Boolean(selected), learnerId: selected?.id, learners, voices };
}

export async function GET(request) {
  try {
    const { account, pair } = await requireAccount(request);
    return json(200, view(account, pair, new URL(request.url).searchParams.get('learner')));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const input = await requestJson(request);
    if (input.action === 'register' || input.action === 'login') {
      const { account, pair } = input.action === 'register' ? await register(input) : await signIn(input);
      return json(200, view(account, pair), { 'Set-Cookie': await openSession(request, account) });
    }
    if (input.action === 'logout') return json(200, {}, { 'Set-Cookie': await closeSession(request) });

    if (input.action === 'invite') {
      const { account } = await requireAccount(request, 'viewer');
      const token = account.pairId + randomId();
      await updateJson(pairPath(account.pairId), state => {
        state.invites = liveInvitations(state);
        state.invites[hash(token)] = Date.now() + 7 * 86400000;
        delete state.inviteHash;
        delete state.inviteUntil;
      });
      return json(200, { invitation: token });
    }

    if (input.action === 'week') {
      const { account } = await requireAccount(request, 'learner');
      if (!Number.isInteger(input.week) || input.week < 0 || input.week >= 8 || ![0, 1].includes(input.value) || !isKey(input.key)) {
        throw new RequestError(400, 'Choose a valid practice week.');
      }
      const pair = await updateJson(pairPath(account.pairId), state => {
        const learner = editableLearners(state)[account.id];
        if (learner.eventKeys.includes(input.key)) return false;
        const weeks = new Set(learner.weeks);
        if (input.value) weeks.add(input.week);
        else weeks.delete(input.week);
        learner.weeks = [...weeks].sort();
        learner.eventKeys.push(input.key);
        learner.lastActivity = new Date().toISOString();
      });
      return json(200, view(account, pair));
    }

    if (input.action === 'mark') {
      const { account, pair: workspace } = await requireAccount(request, 'viewer');
      if (!isKey(input.id) || !Number.isInteger(input.score) || input.score < 0 || input.score > 5 || typeof input.feedback !== 'string' || input.feedback.length > 1000) {
        throw new RequestError(400, 'Enter a score from 0 to 5 and feedback of up to 1,000 characters.');
      }
      const selected = learnerForAccount(workspace, account, input.learner);
      if (!selected) throw new RequestError(404, 'Choose a learner to mark this voice note.');
      const pair = await updateJson(pairPath(account.pairId), state => {
        const voice = editableLearners(state)[selected.id]?.voices.find(voice => voice.id === input.id);
        if (!voice) throw new RequestError(404, 'This voice note could not be found.');
        voice.score = input.score;
        voice.feedback = input.feedback.trim();
        voice.markedAt = new Date().toISOString();
      });
      return json(200, view(account, pair, selected.id));
    }

    throw new RequestError(400, 'Choose a valid account action.');
  } catch (error) {
    return errorResponse(error);
  }
}
