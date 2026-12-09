'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const form = byId('account-form');
  const toggle = byId('account-toggle');
  const submit = byId('account-submit');
  const password = byId('account-password');
  const status = byId('account-status');
  const signout = byId('account-signout');
  const learnerSelect = byId('account-learner');
  const refresh = byId('account-refresh');
  const reviewWeek = byId('reviewer-quiz-week');
  const voiceForm = byId('voice-form');
  const voiceFile = byId('voice-file');
  const voiceStatus = byId('voice-status');
  const voicePreview = byId('voice-preview');
  const previewPlayer = byId('voice-preview-player');
  const fragment = new URLSearchParams(location.hash.slice(1));
  const isToken = token => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token);
  const reviewerSetup = fragment.get('setup');
  const learnerInvite = fragment.get('join');
  const learnerRole = !isToken(reviewerSetup) && isToken(learnerInvite);
  const registrationAllowed = learnerRole || isToken(reviewerSetup);
  const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  const audioUrls = new Set();
  let profile = null;
  let registerMode = registrationAllowed;
  let sendingWeeks = false;
  let pendingWeeks = [];
  let voiceKey;
  let voiceSignature;
  let previewUrl;

  function element(tag, message) {
    const node = document.createElement(tag);
    if (message !== undefined) node.textContent = message;
    return node;
  }

  function key() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');
  }

  async function request(path, options) {
    if (location.protocol === 'file:') throw new Error('Open the hosted ilovechinese site to sign in or submit a voice note.');
    const response = await fetch(path, { cache: 'no-store', signal: AbortSignal.timeout(20000), ...options });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      const error = new Error(data?.error || 'The account service is temporarily unavailable.');
      error.status = response.status;
      throw error;
    }
    return response;
  }

  async function accountRequest(body, learner) {
    const options = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    const path = learner ? `api/account?learner=${encodeURIComponent(learner)}` : 'api/account';
    return (await request(path, options)).json();
  }

  function accessMode() {
    const roleName = learnerRole ? 'learner' : 'reviewer';
    const create = `Create ${roleName} account`;
    byId('account-title').textContent = registerMode ? create : 'Sign in';
    byId('account-intro').textContent = registerMode
      ? (learnerRole ? 'Connect to share completed lessons and voice notes with your reviewer.' : 'Create an account to track practice and mark speaking quizzes.')
      : 'Sign in to ilovechinese.';
    byId('account-name-field').hidden = !registerMode;
    byId('account-name').disabled = !registerMode;
    byId('account-name').required = registerMode;
    byId('account-password-help').hidden = !registerMode;
    password.autocomplete = registerMode ? 'new-password' : 'current-password';
    password.minLength = registerMode ? 12 : 0;
    submit.textContent = registerMode ? create : 'Sign in';
    toggle.hidden = !registrationAllowed;
    toggle.textContent = registerMode ? 'Back to sign in' : create;
  }

  function pendingKey(username) {
    return `ilovechinese-v2-pending-weeks:${username}`;
  }

  function persistPending() {
    try { localStorage.setItem(pendingKey(profile.username), JSON.stringify(pendingWeeks)); } catch { /* Keep edits in memory. */ }
  }

  function fillList(list, values, empty) {
    list.replaceChildren(...(values.length ? values : [empty]).map(value => element('li', value)));
  }

  function voiceCard(voice, reviewer, learner) {
    const card = element('article');
    card.className = 'voice-card';
    const week = voice.week ?? 0;
    card.append(element('h5', `Lesson ${week + 1} · Submitted ${dateFormat.format(new Date(voice.submittedAt))}`));
    card.append(element('p', Number.isInteger(voice.score) ? `Score ${voice.score}/5` : 'Awaiting marking'));
    if (voice.feedback) card.append(element('p', voice.feedback));
    if (reviewer) {
      const questions = element('details');
      const prompts = element('ol');
      prompts.className = 'speaking-prompts';
      showQuizPrompts(prompts, week);
      questions.append(element('summary', `Lesson ${week + 1} quiz questions`), prompts);
      card.append(questions);
    }

    const play = element('button', 'Load voice note');
    play.className = 'secondary';
    play.type = 'button';
    const player = element('audio');
    player.controls = true;
    player.hidden = true;
    player.setAttribute('aria-label', `Lesson ${week + 1} voice note`);
    play.addEventListener('click', async () => {
      play.disabled = true;
      try {
        const response = await request(`api/voice?id=${voice.id}&learner=${encodeURIComponent(learner)}`);
        const audio = await response.blob();
        if (!card.isConnected) return;
        const url = URL.createObjectURL(audio);
        audioUrls.add(url);
        player.src = url;
        player.hidden = false;
        play.hidden = true;
        player.focus();
        status.textContent = '';
      } catch (error) {
        status.textContent = error.message;
      } finally {
        play.disabled = false;
      }
    });
    card.append(play, player);
    if (!reviewer) return card;

    const mark = element('form');
    mark.className = 'mark-form';
    mark.method = 'post';
    const scoreLabel = element('label', 'Score out of 5');
    const score = element('input');
    score.type = 'number';
    score.min = '0';
    score.max = '5';
    score.required = true;
    score.value = voice.score ?? '';
    scoreLabel.append(score);
    const feedbackLabel = element('label', 'Feedback');
    const feedback = element('textarea');
    feedback.rows = 2;
    feedback.maxLength = 1000;
    feedback.value = voice.feedback || '';
    feedbackLabel.append(feedback);
    const save = element('button', 'Save mark');
    save.type = 'submit';
    save.className = 'button';
    mark.append(scoreLabel, feedbackLabel, save);
    mark.addEventListener('submit', async event => {
      event.preventDefault();
      save.disabled = true;
      try {
        const updated = await accountRequest({ action: 'mark', id: voice.id, learner, score: score.valueAsNumber, feedback: feedback.value });
        if (profile?.learnerId === learner && learnerSelect.value === learner) showProfile(updated);
        status.textContent = 'Mark saved. The learner can see it in Progress.';
      } catch (error) {
        status.textContent = error.message;
      } finally {
        save.disabled = false;
      }
    });
    card.append(mark);
    return card;
  }

  function clearAudio() {
    for (const url of audioUrls) URL.revokeObjectURL(url);
    audioUrls.clear();
  }

  function showProfile(data) {
    const original = profile;
    profile = data;
    const reviewer = data.role === 'viewer';
    if (original?.username !== data.username) {
      pendingWeeks = [];
      try {
        const saved = JSON.parse(localStorage.getItem(pendingKey(data.username)));
        if (Array.isArray(saved)) pendingWeeks = saved;
      } catch { /* Start with an empty queue if storage is unavailable. */ }
    }
    const weeks = new Set(data.weeks);
    if (!reviewer) {
      for (const update of pendingWeeks) {
        if (update.value) weeks.add(update.week);
        else weeks.delete(update.week);
      }
      replaceCompletedWeeks(weeks);
    }
    byId('sign-in').hidden = true;
    byId('learner-nav').hidden = reviewer;
    byId('learner-course').hidden = reviewer;
    byId('progress').hidden = false;
    byId('progress-title').textContent = reviewer ? 'Reviewer dashboard' : 'Progress';
    byId('account-dashboard').append(status);
    byId('voice-sign-in').hidden = true;
    voiceForm.hidden = reviewer;
    byId('account-profile').textContent = reviewer ? (data.learnerName ? `${data.learnerName}’s progress` : 'Learner progress') : `${data.name}’s progress`;
    byId('account-invite-panel').hidden = !reviewer;
    byId('account-learner-field').hidden = !reviewer || !data.learners.length;
    byId('reviewer-quiz').hidden = !reviewer;
    if (reviewer) {
      learnerSelect.replaceChildren(...data.learners.map(learner => {
        const option = element('option', learner.username ? `${learner.name} (${learner.username})` : learner.name);
        option.value = learner.id;
        return option;
      }));
      learnerSelect.value = data.learnerId || '';
    }
    byId('account-week-count').textContent = `${weeks.size} of ${course.length} lessons practiced`;
    fillList(byId('account-weeks'), [...weeks].sort().map(week => `Lesson ${week + 1} · ${course[week][0]}`), 'No completed lessons yet');
    const signature = JSON.stringify([data.username, data.learnerId, data.voices]);
    if (signature !== voiceSignature) {
      voiceSignature = signature;
      clearAudio();
      byId('account-voices').replaceChildren(...(data.voices.length
        ? data.voices.map(voice => voiceCard(voice, reviewer, data.learnerId))
        : [element('p', 'No voice notes submitted yet.')]));
    }
  }

  async function syncWeeks() {
    if (sendingWeeks || !pendingWeeks.length || profile?.role !== 'learner') return;
    sendingWeeks = true;
    signout.disabled = true;
    try {
      while (pendingWeeks.length) {
        const data = await accountRequest({ ...pendingWeeks[0], action: 'week' });
        pendingWeeks.shift();
        persistPending();
        showProfile(data);
      }
      status.textContent = '';
    } catch (error) {
      status.textContent = `Your lesson update is waiting to sync. ${error.message}`;
    } finally {
      sendingWeeks = false;
      signout.disabled = false;
    }
  }

  window.accountProgress = {
    record(update) {
      if (profile?.role !== 'learner') return false;
      pendingWeeks.push({ ...update, key: key() });
      persistPending();
      void syncWeeks();
      return true;
    },
  };

  toggle.addEventListener('click', () => {
    registerMode = !registerMode;
    status.textContent = '';
    accessMode();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    toggle.disabled = true;
    status.textContent = '';
    const credentials = { username: byId('account-username').value, password: password.value };
    try {
      const data = await accountRequest(registerMode ? {
        ...credentials, action: 'register', name: byId('account-name').value,
        role: learnerRole ? 'learner' : 'viewer',
        invitation: learnerRole ? learnerInvite : undefined,
        setup: learnerRole ? undefined : reviewerSetup,
      } : { ...credentials, action: 'login' });
      form.reset();
      history.replaceState(null, '', location.pathname + location.search);
      showProfile(data);
      if (data.role === 'viewer') byId('account-refresh').focus();
      else {
        byId('main').scrollIntoView();
        byId('hero-title').focus({ preventScroll: true });
      }
      void syncWeeks();
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = false;
      toggle.disabled = false;
    }
  });

  byId('account-invite').addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const data = await accountRequest({ action: 'invite' });
      const url = new URL(location.href);
      url.hash = `join=${data.invitation}`;
      byId('account-invite-link').value = url.href;
      byId('account-invite-field').hidden = false;
      button.textContent = 'Create another invitation';
      byId('account-invite-link').focus();
      status.textContent = '';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  byId('account-invite-link').addEventListener('focus', event => event.target.select());

  async function refreshProgress(learner, announce) {
    refresh.disabled = true;
    learnerSelect.disabled = true;
    try {
      const data = await accountRequest(undefined, learner);
      if (!profile) return;
      showProfile(data);
      status.textContent = announce ? 'Progress refreshed.' : '';
      await syncWeeks();
    } catch (error) {
      learnerSelect.value = profile?.learnerId || '';
      status.textContent = error.message;
    } finally {
      refresh.disabled = false;
      learnerSelect.disabled = false;
    }
  }
  refresh.addEventListener('click', () => refreshProgress(profile?.role === 'viewer' ? profile.learnerId : undefined, true));
  learnerSelect.addEventListener('change', () => refreshProgress(learnerSelect.value, false));

  signout.addEventListener('click', async () => {
    signout.disabled = true;
    try {
      await accountRequest({ action: 'logout' });
      location.reload();
    } catch (error) {
      status.textContent = error.message;
      signout.disabled = false;
    }
  });

  function previewVoiceNote(file) {
    if (previewUrl) {
      previewPlayer.removeAttribute('src');
      previewPlayer.load();
      URL.revokeObjectURL(previewUrl);
      previewUrl = undefined;
    }
    voicePreview.hidden = !file;
    if (file) {
      previewUrl = URL.createObjectURL(file);
      previewPlayer.src = previewUrl;
    }
  }

  voiceFile.addEventListener('change', () => {
    voiceKey = undefined;
    voiceStatus.textContent = '';
    previewVoiceNote(voiceFile.files[0]);
  });
  voiceForm.addEventListener('reset', () => previewVoiceNote());
  document.addEventListener('quizweekchange', () => {
    if (voiceFile.disabled) return;
    const hadFile = voiceFile.files.length > 0;
    voiceForm.reset();
    voiceKey = undefined;
    voiceStatus.textContent = hadFile ? `Choose a voice note for the Lesson ${currentWeek + 1} quiz.` : '';
  });
  voiceForm.addEventListener('submit', async event => {
    event.preventDefault();
    const file = voiceFile.files[0];
    if (!file || file.size > 4 * 1024 * 1024) {
      voiceStatus.textContent = 'Choose an audio file up to 4 MB.';
      return;
    }
    const button = voiceForm.querySelector('button');
    const week = currentWeek;
    button.disabled = true;
    voiceFile.disabled = true;
    voiceStatus.textContent = `Uploading Lesson ${week + 1} voice note…`;
    voiceKey ||= key();
    try {
      await request(`api/voice?id=${voiceKey}&week=${week}`, { method: 'POST', body: file });
      voiceForm.reset();
      voiceKey = undefined;
      voiceStatus.textContent = `Lesson ${week + 1} voice note submitted for marking.`;
      const data = await accountRequest();
      if (profile) showProfile(data);
    } catch (error) {
      if (voiceKey) voiceStatus.textContent = error.message;
      else status.textContent = error.message;
    } finally {
      if (currentWeek !== week) {
        voiceForm.reset();
        voiceKey = undefined;
      }
      button.disabled = false;
      voiceFile.disabled = false;
    }
  });

  reviewWeek.append(...course.map(([topic], week) => {
    const option = element('option', `Lesson ${week + 1} · ${topic}`);
    option.value = week;
    return option;
  }));
  const reviewPrompts = byId('reviewer-quiz-prompts');
  showQuizPrompts(reviewPrompts, 0);
  reviewWeek.addEventListener('change', () => showQuizPrompts(reviewPrompts, Number(reviewWeek.value)));
  accessMode();
  if (location.protocol !== 'file:') {
    void accountRequest().then(data => {
      showProfile(data);
      void syncWeeks();
    }).catch(error => {
      if (error.status !== 401 && error.status !== 404) status.textContent = error.message;
    });
  }
  window.addEventListener('online', syncWeeks);
})();
