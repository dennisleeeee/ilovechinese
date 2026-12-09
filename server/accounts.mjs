import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { del } from '@vercel/blob';
import { editableLearners, hash, initialPair, isToken, learnerForAccount, liveInvitations, pairPath, putJson, randomId, readJson, RequestError, sameHash, updateJson, workspaceVersion } from './store.mjs';

const derivePassword = promisify(scrypt);
const cookieName = 'ilovechinese_session_v2';
const cookiePattern = new RegExp(`(?:^|;\\s*)${cookieName}=([a-f0-9]{64})(?:;|$)`);
const sessionDays = 14;
const cooldown = 15 * 60 * 1000;
const reviewerPairId = hash(`ilovechinese reviewer workspace ${workspaceVersion}`).slice(0, 32);
const accountPath = id => `auth/${workspaceVersion}/accounts/${id}.json`;
const sessionPath = token => `auth/${workspaceVersion}/sessions/${hash(token)}.json`;

function username(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function passwordHash(password, salt) {
  return derivePassword(password, Buffer.from(salt, 'hex'), 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 });
}

async function verifyPassword(account, password) {
  const candidate = await passwordHash(password, account?.salt || '00000000000000000000000000000000');
  return Boolean(account && timingSafeEqual(candidate, Buffer.from(account.password, 'hex')));
}

function validPassword(password) {
  return typeof password === 'string' && Buffer.byteLength(password) <= 256;
}

function sessionToken(request) {
  return request.headers.get('Cookie')?.match(cookiePattern)?.[1];
}

function cookie(request, token, age) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${cookieName}=${token}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${secure}`;
}

export async function openSession(request, account) {
  const token = randomId(32);
  const { id, name, username, role, pairId } = account;
  await putJson(sessionPath(token), { id, name, username, role, pairId, until: Date.now() + sessionDays * 86400000 }, { ttlDays: sessionDays });
  return cookie(request, token, sessionDays * 86400);
}

export async function closeSession(request) {
  const token = sessionToken(request);
  if (token) await del(sessionPath(token));
  return cookie(request, '', 0);
}

function isMember(pair, account) {
  return account.role === 'viewer' ? pair?.accounts?.viewer === account.id : Boolean(learnerForAccount(pair, account));
}

export async function requireAccount(request, role) {
  const token = sessionToken(request);
  const session = token && (await readJson(sessionPath(token)))?.state;
  if (!session || session.until <= Date.now()) throw new RequestError(401, 'Sign in to your account first.');
  if (role && session.role !== role) throw new RequestError(403, 'This action requires a different account role.');
  const pair = (await readJson(pairPath(session.pairId)))?.state;
  if (!isMember(pair, session)) throw new RequestError(401, 'This account is no longer connected.');
  return { account: session, pair };
}

async function authenticate(id, account, password) {
  if (account?.blockedUntil > Date.now()) throw new RequestError(429, 'Too many attempts. Try again in 15 minutes.');
  if (await verifyPassword(account, password)) {
    if (account.failures) await updateJson(accountPath(id), current => {
      current.failures = 0;
      current.blockedUntil = 0;
    });
    return account;
  }
  if (account) await updateJson(accountPath(id), current => {
    const now = Date.now();
    if (current.blockedUntil > now) return false;
    current.failures = current.lastFailure + cooldown > now ? (current.failures || 0) + 1 : 1;
    current.lastFailure = now;
    current.blockedUntil = current.failures >= 6 ? now + cooldown : 0;
  });
  throw new RequestError(401, 'The username or password is incorrect.');
}

export async function signIn(input) {
  const login = username(input.username);
  if (!/^[a-z0-9_.-]{3,40}$/.test(login) || !validPassword(input.password)) {
    throw new RequestError(401, 'The username or password is incorrect.');
  }
  const id = hash(login);
  const state = (await readJson(accountPath(id)))?.state;
  const account = await authenticate(id, state, input.password);
  const pair = (await readJson(pairPath(account.pairId)))?.state;
  if (!isMember(pair, account)) throw new RequestError(409, 'Finish creating this account with the original registration details.');
  return { account, pair };
}

function mayJoin(pair, id, invitationHash) {
  if (learnerForAccount(pair, { role: 'learner', id })) return;
  if (!pair.accounts?.viewer || !Object.hasOwn(liveInvitations(pair), invitationHash)) {
    throw new RequestError(403, 'This invitation is invalid or expired. Ask the reviewer for a new one.');
  }
}

async function checkReviewerSetup(setup) {
  if (!isToken(setup) || !sameHash(hash(setup), process.env.ILOVECHINESE_REVIEWER_SETUP_SHA256)) {
    throw new RequestError(403, 'Open your private reviewer setup link to create the reviewer account.');
  }
  if (await readJson(pairPath(reviewerPairId))) {
    throw new RequestError(409, 'The reviewer account has already been created. Sign in instead.');
  }
}

export async function register(input) {
  const login = username(input.username);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const { role, password } = input;
  if ((role !== 'viewer' && role !== 'learner') || !name || name.length > 60 || !/^[a-z0-9_.-]{3,40}$/.test(login)) {
    throw new RequestError(400, 'Enter a name and a username of 3–40 letters, numbers, dots, dashes, or underscores.');
  }
  if (!validPassword(password) || password.length < 12) throw new RequestError(400, 'Use a password of at least 12 characters.');

  const token = input.invitation || '';
  if (role === 'viewer') await checkReviewerSetup(input.setup);
  else if (!isToken(token) || token.slice(0, 32) !== reviewerPairId) {
    throw new RequestError(403, 'Open a valid invitation from the reviewer to create a learner account.');
  }
  const id = hash(login);
  const invitationHash = role === 'learner' ? hash(token) : null;
  const path = accountPath(id);
  const existing = (await readJson(path))?.state;
  const pairId = reviewerPairId;
  if (existing && (existing.pairId !== pairId || existing.role !== role)) throw new RequestError(409, 'That username is already in use.');

  if (role === 'learner') {
    const pair = (await readJson(pairPath(pairId)))?.state;
    if (!pair) throw new RequestError(403, 'This invitation is invalid or expired.');
    mayJoin(pair, id, invitationHash);
  }

  let account;
  if (existing) {
    account = await authenticate(id, existing, password);
  } else {
    const salt = randomId();
    account = { id, username: login, name, role, pairId, salt, password: (await passwordHash(password, salt)).toString('hex') };
    try {
      await putJson(path, account);
    } catch (error) {
      if (await readJson(path)) throw new RequestError(409, 'That username is already in use.');
      throw error;
    }
  }

  let pair;
  if (role === 'learner') {
    pair = await updateJson(pairPath(pairId), state => {
      mayJoin(state, id, invitationHash);
      const learners = editableLearners(state);
      if (Object.hasOwn(learners, id)) return false;
      learners[id] = { name: account.name, username: account.username, weeks: [], eventKeys: [], voices: [], lastActivity: null };
      state.invites = liveInvitations(state);
      delete state.invites[invitationHash];
      delete state.inviteHash;
      delete state.inviteUntil;
    });
  } else {
    pair = { ...initialPair(), accounts: { viewer: id } };
    try {
      await putJson(pairPath(pairId), pair);
    } catch (error) {
      if (await readJson(pairPath(pairId))) throw new RequestError(409, 'The reviewer account has already been created. Sign in instead.');
      throw error;
    }
  }
  return { account, pair };
}
