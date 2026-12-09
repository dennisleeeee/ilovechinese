import { closeSession, openSession, register, requireAccount, signIn } from '../server/accounts.mjs';
import { errorResponse, hash, isKey, json, pairPath, randomId, requestJson, RequestError, updateJson } from '../server/store.mjs';

function view(account, pair) {
  const { name, username, role } = account;
  const { weeks, quizzes, lastActivity, learnerName, accounts, voices } = pair;
  return { name, username, role, weeks, quizzes, lastActivity, learnerName, learnerConnected: Boolean(accounts?.learner), voices: voices || [] };
}

export async function GET(request) {
  try {
    const { account, pair } = await requireAccount(request);
    return json(200, view(account, pair));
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
        if (state.accounts.learner) throw new RequestError(409, 'A learner account is already connected.');
        state.inviteHash = hash(token);
        state.inviteUntil = Date.now() + 7 * 86400000;
      });
      return json(200, { invitation: token });
    }

    if (input.action === 'week') {
      const { account } = await requireAccount(request, 'learner');
      if (!Number.isInteger(input.week) || input.week < 0 || input.week >= 8 || ![0, 1].includes(input.value) || !isKey(input.key)) {
        throw new RequestError(400, 'Choose a valid practice week.');
      }
      const pair = await updateJson(pairPath(account.pairId), state => {
        if (state.eventKeys.includes(input.key)) return false;
        const weeks = new Set(state.weeks);
        if (input.value) weeks.add(input.week);
        else weeks.delete(input.week);
        state.weeks = [...weeks].sort();
        state.eventKeys.push(input.key);
        state.lastActivity = new Date().toISOString();
      });
      return json(200, view(account, pair));
    }

    if (input.action === 'mark') {
      const { account } = await requireAccount(request, 'viewer');
      if (!isKey(input.id) || !Number.isInteger(input.score) || input.score < 0 || input.score > 5 || typeof input.feedback !== 'string' || input.feedback.length > 1000) {
        throw new RequestError(400, 'Enter a score from 0 to 5 and feedback of up to 1,000 characters.');
      }
      const pair = await updateJson(pairPath(account.pairId), state => {
        const voice = state.voices?.find(voice => voice.id === input.id);
        if (!voice) throw new RequestError(404, 'This voice note could not be found.');
        voice.score = input.score;
        voice.feedback = input.feedback.trim();
        voice.markedAt = new Date().toISOString();
      });
      return json(200, view(account, pair));
    }

    throw new RequestError(400, 'Choose a valid account action.');
  } catch (error) {
    return errorResponse(error);
  }
}
