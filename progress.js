'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const section = byId('progress');
  const status = byId('progress-status');
  const setup = byId('progress-setup');
  const links = byId('progress-links');
  const consent = byId('progress-consent');
  const connected = byId('progress-connected');
  const dashboard = byId('progress-dashboard');
  const retry = byId('progress-retry');
  const createButton = byId('create-dashboard');
  const connectButton = byId('connect-learner');
  const refreshButton = byId('refresh-dashboard');
  const stateKey = 'ilovechinese-learner';
  const dashboardKey = 'ilovechinese-dashboard';
  const validToken = token => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
  const hash = new URLSearchParams(location.hash.slice(1));
  const learnerLink = hash.get('learn');
  let viewer = hash.get('view');
  let savedDashboard = null;
  let learner = null;
  let syncing = false;
  let endpoint = 'api/progress';

  try {
    const saved = JSON.parse(localStorage.getItem(stateKey));
    if (saved && validToken(saved.token) && Array.isArray(saved.weeks) && Array.isArray(saved.pending)) {
      learner = saved;
    }
  } catch {
    // Sharing can still work for the duration of an open page.
  }
  try {
    const saved = JSON.parse(localStorage.getItem(dashboardKey));
    if (validToken(saved?.viewer)) savedDashboard = saved;
  } catch {
    // A dashboard URL can still be bookmarked when storage is unavailable.
  }

  function saveLearner() {
    try {
      if (learner) localStorage.setItem(stateKey, JSON.stringify(learner));
      else localStorage.removeItem(stateKey);
    } catch {
      // Pending updates stay in memory if storage is unavailable.
    }
  }

  async function request(token, event) {
    if (location.protocol === 'file:') {
      throw new Error('Open ilovechinese through its PHP server to use shared progress.');
    }
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (event) headers['Content-Type'] = 'application/json';
    const options = {
      method: event ? 'POST' : 'GET',
      headers,
      body: event ? JSON.stringify(event) : undefined,
      cache: 'no-store',
    };
    const send = path => fetch(path, { ...options, signal: AbortSignal.timeout(8000) });
    let response = await send(endpoint);
    let data = await response.json().catch(() => null);
    if (!data && endpoint !== 'progress.php' && response.status === 404) {
      response = await send('progress.php');
      data = await response.json().catch(() => null);
      if (data) endpoint = 'progress.php';
    }
    if (!data || !response.ok) {
      throw new Error(data?.error || 'Shared progress is unavailable on this site. Open the deployed ilovechinese site and try again.');
    }
    return data;
  }

  function shareUrl(role, token) {
    const url = new URL(location.href);
    url.hash = `${role}=${token}`;
    return url.href;
  }

  function rememberDashboard(token, invitation) {
    savedDashboard = { viewer: token, learner: invitation };
    try {
      localStorage.setItem(dashboardKey, JSON.stringify(savedDashboard));
    } catch {
      // Keep the links visible even when storage is unavailable.
    }
  }

  function showSavedDashboard() {
    if (!savedDashboard) return;
    const open = byId('open-saved-dashboard');
    open.href = shareUrl('view', savedDashboard.viewer);
    open.hidden = false;
    createButton.hidden = true;
    byId('progress-setup-text').textContent = 'Open your dashboard to see completed weeks and recent quiz scores.';
    open.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      viewer = savedDashboard.viewer;
      history.replaceState(null, '', open.href);
      showDashboard();
      byId('dashboard-link').focus();
    });
  }

  function eventKey() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function applyLearnerWeeks() {
    if (window.accountProgress?.signedIn()) return;
    const weeks = new Set(learner.weeks);
    for (const event of learner.pending) {
      if (event.type === 'week') {
        if (event.value) weeks.add(event.week);
        else weeks.delete(event.week);
      }
    }
    replaceCompletedWeeks(weeks);
  }

  async function sync() {
    if (!learner || syncing || validToken(viewer)) return;
    const active = learner;
    syncing = true;
    byId('disconnect-learner').disabled = true;
    retry.hidden = true;
    status.textContent = active.pending.length ? 'Syncing progress…' : '';
    try {
      if (!active.pending.length) active.weeks = (await request(active.token)).weeks;
      while (active.pending.length) {
        active.weeks = (await request(active.token, active.pending[0])).weeks;
        active.pending.shift();
        saveLearner();
      }
      saveLearner();
      applyLearnerWeeks();
      status.textContent = 'Progress is up to date.';
    } catch (error) {
      status.textContent = active.pending.length ? `Progress is waiting to sync. ${error.message}` : error.message;
      retry.hidden = false;
    } finally {
      syncing = false;
      byId('disconnect-learner').disabled = false;
    }
  }

  window.progressSharing = {
    previousLink(role) {
      return role === 'learner' ? (validToken(learnerLink) ? learnerLink : learner?.token) : (validToken(viewer) ? viewer : savedDashboard?.viewer);
    },
    record(event) {
      if (!learner || validToken(viewer)) return false;
      learner.pending.push({...event, key: eventKey()});
      saveLearner();
      void sync();
      return true;
    },
  };

  function showLearner() {
    setup.hidden = true;
    consent.hidden = true;
    connected.hidden = false;
    applyLearnerWeeks();
    void sync();
  }

  function fillList(id, items, empty) {
    const list = byId(id);
    list.replaceChildren();
    for (const item of items.length ? items : [empty]) {
      const row = document.createElement('li');
      row.textContent = item;
      list.append(row);
    }
  }

  const dateFormat = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium', timeStyle: 'short'});
  const formatDate = date => dateFormat.format(new Date(date));

  async function refreshDashboard() {
    if (refreshButton.disabled) return;
    refreshButton.disabled = true;
    try {
      const data = await request(viewer);
      if (data.role !== 'viewer') throw new Error('Open the dashboard link to view shared progress.');
      if (savedDashboard?.viewer !== viewer) rememberDashboard(viewer);
      byId('dashboard-summary').textContent = `${data.weeks.length} of ${course.length} weeks practiced`;
      byId('dashboard-activity').textContent = data.lastActivity ? `Last update ${formatDate(data.lastActivity)}` : 'Waiting for the first shared practice or quiz result.';
      fillList('dashboard-weeks', data.weeks.map(week => `Week ${week + 1} · ${course[week][0]}`), 'No completed weeks yet');
      fillList('dashboard-quizzes', data.quizzes.map(({score, date}) => `${score}/5 · ${formatDate(date)}`), 'No quiz scores yet');
      status.textContent = '';
    } catch (error) {
      if (byId('dashboard-summary').textContent === 'Loading progress…') {
        byId('dashboard-summary').textContent = 'Progress unavailable';
      }
      status.textContent = error.message;
    } finally {
      refreshButton.disabled = false;
    }
  }

  function showDashboard() {
    setup.hidden = true;
    dashboard.hidden = false;
    const url = shareUrl('view', viewer);
    byId('dashboard-link').value = url;
    byId('progress-nav').href = url;
    const invitation = savedDashboard?.viewer === viewer ? savedDashboard.learner : null;
    if (validToken(invitation)) {
      byId('learner-link').value = shareUrl('learn', invitation);
      byId('progress-learner-link').hidden = false;
    }
    links.hidden = false;
    void refreshDashboard();
    setInterval(() => { if (!document.hidden) void refreshDashboard(); }, 120_000);
  }

  createButton.addEventListener('click', async () => {
    createButton.disabled = true;
    status.textContent = '';
    try {
      const data = await request(null, {type: 'create'});
      viewer = data.viewer;
      rememberDashboard(viewer, data.learner);
      history.replaceState(null, '', shareUrl('view', viewer));
      showDashboard();
      byId('learner-link').focus();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      createButton.disabled = false;
    }
  });

  connectButton.addEventListener('click', async () => {
    if (learner && learner.token !== learnerLink) {
      status.textContent = 'Stop sharing with your current dashboard before connecting to a different one.';
      return;
    }
    connectButton.disabled = true;
    status.textContent = '';
    try {
      const data = await request(learnerLink);
      if (data.role !== 'learner') throw new Error('Open the learner link to share your progress.');
      const pending = (learner?.pending || []).slice();
      if (!learner && !data.lastActivity) {
        for (const week of localWeeks()) pending.push({type: 'week', week, value: 1, key: eventKey()});
      }
      learner = {token: learnerLink, weeks: data.weeks, pending};
      saveLearner();
      history.replaceState(null, '', '#progress');
      showLearner();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      connectButton.disabled = false;
    }
  });

  byId('disconnect-learner').addEventListener('click', () => {
    learner = null;
    saveLearner();
    replaceCompletedWeeks(localWeeks());
    connected.hidden = true;
    retry.hidden = true;
    setup.hidden = !consent.hidden;
    status.textContent = 'Sharing stopped on this browser. Previously shared results are still on the dashboard.';
  });
  byId('retry-progress').addEventListener('click', sync);
  refreshButton.addEventListener('click', refreshDashboard);
  window.addEventListener('online', sync);
  for (const id of ['learner-link', 'dashboard-link']) byId(id).addEventListener('focus', event => event.target.select());
  showSavedDashboard();
  const legacy = byId('legacy-progress');
  if (legacy && (validToken(viewer) || validToken(learnerLink))) legacy.open = true;

  if (validToken(viewer)) {
    showDashboard();
    section.scrollIntoView();
  } else if (validToken(learnerLink) && learner?.token !== learnerLink) {
    setup.hidden = true;
    consent.hidden = false;
    if (learner) {
      connected.hidden = false;
      applyLearnerWeeks();
    }
    section.scrollIntoView();
  } else if (learner) {
    if (learner.token === learnerLink) history.replaceState(null, '', '#progress');
    showLearner();
  }
})();
