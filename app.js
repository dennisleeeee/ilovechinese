'use strict';

const greetings = [
  ['你好', 'nǐ hǎo', 'Hello'],
  ['早安', 'zǎo ān', 'Good morning'],
  ['晚安', 'wǎn ān', 'Good night'],
  ['谢谢', 'xiè xie', 'Thank you'],
  ['不客气', 'bú kè qi', 'You’re welcome'],
  ['对不起', 'duì bu qǐ', 'Sorry'],
  ['没关系', 'méi guān xi', 'It’s okay'],
  ['再见', 'zài jiàn', 'Goodbye'],
];

const everyday = [
  ['吃了吗？', 'chī le ma', 'Have you eaten?'],
  ['你在哪里？', 'nǐ zài nǎ lǐ', 'Where are you?'],
  ['你在干嘛？', 'nǐ zài gàn má', 'What are you doing?'],
  ['我饿了', 'wǒ è le', 'I’m hungry'],
  ['我累了', 'wǒ lèi le', 'I’m tired'],
  ['我不知道', 'wǒ bù zhī dào', 'I don’t know'],
  ['我听不懂', 'wǒ tīng bu dǒng', 'I don’t understand'],
  ['等一下', 'děng yí xià', 'Wait a moment'],
];

const couple = [
  ['我想你', 'wǒ xiǎng nǐ', 'I miss you'],
  ['我喜欢你', 'wǒ xǐ huan nǐ', 'I like you'],
  ['抱抱', 'bào bao', 'Huggies'],
  ['亲亲', 'qīn qin', 'Kiss kiss'],
  ['你好可爱', 'nǐ hǎo kě ài', 'You’re so cute'],
  ['我爱你', 'wǒ ài nǐ', 'I love you'],
];

const tones = [
  ['妈', 'mā', 'Mother · high and level'],
  ['麻', 'má', 'Hemp · rising'],
  ['马', 'mǎ', 'Horse · dipping'],
  ['骂', 'mà', 'Scold · falling'],
];

const course = [
  ['Greetings and everyday expressions', [
    ['Basic greetings', greetings],
    ['Everyday Chinese', everyday],
    ['Couple edition', couple],
  ]],
  ['Numbers, time and dates', [
    ['Numbers 1 to 5', [
      ['一', 'yī', 'One'], ['二', 'èr', 'Two'], ['三', 'sān', 'Three'],
      ['四', 'sì', 'Four'], ['五', 'wǔ', 'Five'],
    ]],
    ['Numbers 6 to 10', [
      ['六', 'liù', 'Six'], ['七', 'qī', 'Seven'], ['八', 'bā', 'Eight'],
      ['九', 'jiǔ', 'Nine'], ['十', 'shí', 'Ten'],
    ]],
    ['Time and dates', [
      ['现在几点？', 'xiàn zài jǐ diǎn', 'What time is it?'],
      ['现在两点', 'xiàn zài liǎng diǎn', 'It’s two o’clock'],
      ['今天几号？', 'jīn tiān jǐ hào', 'What’s today’s date?'],
      ['今天五号', 'jīn tiān wǔ hào', 'Today is the fifth'],
      ['明天见', 'míng tiān jiàn', 'See you tomorrow'],
    ]],
  ]],
  ['Basic questions and answers', [['Questions and answers', [
    ['你叫什么名字？', 'nǐ jiào shén me míng zi', 'What’s your name?'],
    ['我叫安娜', 'wǒ jiào ān nà', 'My name is Anna'],
    ['这是什么？', 'zhè shì shén me', 'What is this?'],
    ['这是我的手机', 'zhè shì wǒ de shǒu jī', 'This is my phone'],
    ['可以再说一遍吗？', 'kě yǐ zài shuō yí biàn ma', 'Could you say that again?'],
  ]]]],
  ['Food, drinks and ordering', [['Ordering something to eat', [
    ['我想喝水', 'wǒ xiǎng hē shuǐ', 'I’d like some water'],
    ['我要一杯茶', 'wǒ yào yì bēi chá', 'I’d like a cup of tea'],
    ['有菜单吗？', 'yǒu cài dān ma', 'Do you have a menu?'],
    ['请问，这个辣吗？', 'qǐng wèn, zhè ge là ma', 'Excuse me, is this spicy?'],
    ['请买单', 'qǐng mǎi dān', 'The bill, please'],
  ]]]],
  ['Feelings and romantic expressions', [
    ['How are you feeling?', [
      ['我很开心', 'wǒ hěn kāi xīn', 'I’m happy'],
      ['我有点紧张', 'wǒ yǒu diǎn jǐn zhāng', 'I’m a little nervous'],
      ['你还好吗？', 'nǐ hái hǎo ma', 'Are you okay?'],
      ['别担心', 'bié dān xīn', 'Don’t worry'],
      ['有你真好', 'yǒu nǐ zhēn hǎo', 'I’m glad I have you'],
    ]],
    ['Couple edition', couple],
  ]],
  ['Building simple sentences', [['Talking about yourself', [
    ['我喜欢喝茶', 'wǒ xǐ huan hē chá', 'I like drinking tea'],
    ['我想去吃饭', 'wǒ xiǎng qù chī fàn', 'I want to go eat'],
    ['我今天很忙', 'wǒ jīn tiān hěn máng', 'I’m busy today'],
    ['我明天有空', 'wǒ míng tiān yǒu kòng', 'I’m free tomorrow'],
    ['我在学中文', 'wǒ zài xué zhōng wén', 'I’m learning Chinese'],
  ]]]],
  ['Everyday conversations', [
    ['Making plans together', [
      ['你今天有空吗？', 'nǐ jīn tiān yǒu kòng ma', 'Are you free today?'],
      ['我们一起吃饭吧', 'wǒ men yì qǐ chī fàn ba', 'Let’s eat together'],
      ['我们几点见？', 'wǒ men jǐ diǎn jiàn', 'What time shall we meet?'],
      ['六点可以吗？', 'liù diǎn kě yǐ ma', 'Does six o’clock work?'],
      ['好，一会儿见', 'hǎo, yí huìr jiàn', 'Okay, see you in a bit'],
    ]],
    ['Everyday Chinese', everyday],
  ]],
  ['Basic Mandarin for cabin crew', [['Helping passengers', [
    ['欢迎登机', 'huān yíng dēng jī', 'Welcome aboard'],
    ['请问，您的座位号是多少？', 'qǐng wèn, nín de zuò wèi hào shì duō shao', 'May I ask your seat number?'],
    ['请系好安全带', 'qǐng jì hǎo ān quán dài', 'Please fasten your seat belt'],
    ['您想喝点什么？', 'nín xiǎng hē diǎn shén me', 'What would you like to drink?'],
    ['您需要帮忙吗？', 'nín xū yào bāng máng ma', 'Do you need any help?'],
  ]]]],
];

const questions = [
  ['What does <span lang="zh-Hans">早安</span> mean?', ['Good night', 'Good morning', 'Thank you'], 1],
  ['How do you say “I’m hungry”?', ['我累了', '我想你', '我饿了'], 2, 'zh-Hans'],
  ['What does <span lang="zh-Hans">谢谢</span> mean?', ['Thank you', 'Sorry', 'Goodbye'], 0],
  ['How do you say “I miss you”?', ['我不知道', '我想你', '我听不懂'], 1, 'zh-Hans'],
  ['What does <span lang="zh-Hans">抱抱</span> mean?', ['Huggies', 'Good morning', 'Wait a moment'], 0],
];

const progressKey = 'mandarin-with-anna-progress';
const completed = new Set();
function localWeeks() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(saved)) {
      return saved.filter(week => Number.isInteger(week) && week >= 0 && week < course.length);
    }
  } catch {
    // Keep the current session usable if storage is unavailable.
  }
  return [];
}
for (const week of localWeeks()) completed.add(week);

let currentWeek = 0;
let currentLesson = 0;
const weeks = document.querySelector('#weeks');
const lesson = document.querySelector('#lesson');
const progress = document.querySelector('#course-progress');
const practiceTitle = document.querySelector('#practice-title');
const speechStatus = document.querySelector('#speech-status');

function updateRoadmap() {
  for (const [index, button] of [...weeks.querySelectorAll('button')].entries()) {
    button.setAttribute('aria-pressed', String(index === currentWeek));
    button.querySelector('small').textContent = `Week ${index + 1}${completed.has(index) ? ' · Complete' : ''}`;
  }
  progress.textContent = `${completed.size} of ${course.length} weeks practiced`;
}

function replaceCompletedWeeks(weeks) {
  completed.clear();
  for (const week of weeks) completed.add(week);
  updateRoadmap();
  lesson.querySelector('#week-complete').textContent = completed.has(currentWeek)
    ? 'Undo week completion' : 'Mark week practiced';
}

function renderLesson() {
  const [, lessons] = course[currentWeek];
  const [title, phrases] = lessons[currentLesson];
  const tabs = lessons.length > 1 ? `
    <div class="lesson-tabs" role="group" aria-label="Practice sets">
      ${lessons.map(([name], index) => `
        <button class="lesson-tab" type="button" data-lesson="${index}" aria-pressed="${index === currentLesson}">${name}</button>
      `).join('')}
    </div>` : '';
  const isComplete = completed.has(currentWeek);

  lesson.innerHTML = `
    <h3>${title}</h3>
    ${tabs}
    <ul class="phrases">
      ${phrases.map(([hanzi, pinyin, english]) => `
        <li class="phrase">
          <div class="phrase-word"><span class="hanzi" lang="zh-Hans">${hanzi}</span><span class="pinyin" lang="zh-Latn">${pinyin}</span></div>
          <span class="translation">${english}</span>
          <button class="listen" type="button" data-say="${hanzi}" aria-label="Listen to ${pinyin}">Listen</button>
        </li>
      `).join('')}
    </ul>
    <div class="lesson-footer">
      <button class="secondary" type="button" id="week-complete">${isComplete ? 'Undo week completion' : 'Mark week practiced'}</button>
    </div>`;
}

weeks.innerHTML = course.map(([title], index) => `
  <li><button class="week" type="button" data-week="${index}" aria-controls="lesson"><small></small>${title}</button></li>
`).join('');

weeks.addEventListener('click', (event) => {
  const button = event.target.closest('[data-week]');
  if (!button) return;
  currentWeek = Number(button.dataset.week);
  currentLesson = 0;
  updateRoadmap();
  renderLesson();
  practiceTitle.focus({ preventScroll: true });
  document.querySelector('#practice').scrollIntoView();
});

lesson.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-lesson]');
  if (tab) {
    currentLesson = Number(tab.dataset.lesson);
    renderLesson();
    lesson.querySelector('[aria-pressed="true"]').focus();
  }
  if (event.target.id === 'week-complete') {
    if (completed.has(currentWeek)) completed.delete(currentWeek);
    else completed.add(currentWeek);
    const value = Number(completed.has(currentWeek));
    if (!window.progressSharing?.record({type: 'week', week: currentWeek, value})) {
      try {
        localStorage.setItem(progressKey, JSON.stringify([...completed]));
      } catch {
        // The progress indicator still works until the page closes.
      }
    }
    updateRoadmap();
    event.target.textContent = completed.has(currentWeek) ? 'Undo week completion' : 'Mark week practiced';
  }
});

document.querySelector('#tones').innerHTML = tones.map(([hanzi, pinyin, meaning]) => `
  <button class="tone" type="button" data-say="${hanzi}">
    <span><strong class="hanzi" lang="zh-Hans">${hanzi}</strong> <span lang="zh-Latn">${pinyin}</span></span>
    <span>${meaning}</span>
  </button>
`).join('');

document.querySelector('#practice').addEventListener('click', (event) => {
  const button = event.target.closest('[data-say]');
  if (!button) return;
  const synthesizer = window.speechSynthesis;
  if (!synthesizer || !window.SpeechSynthesisUtterance) {
    speechStatus.textContent = 'Speech playback is unavailable in this browser.';
    return;
  }

  const voices = synthesizer.getVoices();
  const isMandarin = ({ lang }) => /^(?:zh(?:$|[-_](?:cn|sg|tw|hans|hant)(?:$|[-_]))|cmn(?:$|[-_]))/i.test(lang);
  const voice = voices.find(({ lang }) => /^(zh|cmn)[-_](hans[-_])?cn$/i.test(lang)) || voices.find(isMandarin);
  if (voices.length && !voice) {
    speechStatus.textContent = 'Add a Mandarin voice in your device’s speech settings to use Listen.';
    return;
  }

  synthesizer.cancel();
  const utterance = new SpeechSynthesisUtterance(button.dataset.say);
  utterance.lang = voice?.lang || 'zh-CN';
  utterance.rate = 0.8;
  if (voice) utterance.voice = voice;
  speechStatus.textContent = '';
  utterance.onerror = ({ error }) => {
    if (error === 'canceled' || error === 'interrupted') return;
    speechStatus.textContent = 'Mandarin audio could not play. Check your device’s speech settings.';
  };
  synthesizer.speak(utterance);
});

const quiz = document.querySelector('#quiz-form');
quiz.innerHTML = `
  <p class="quiz-count" aria-live="polite" id="quiz-count">0/${questions.length} answered</p>
  ${questions.map(([question, options, , language], index) => `
    <fieldset class="question" aria-describedby="feedback-${index}">
      <legend>${index + 1}. ${question}</legend>
      <div class="answers">
        ${options.map((option, optionIndex) => `
          <label class="option">
            <input type="radio" name="answer-${index}" value="${optionIndex}" required>
            <span lang="${language || 'en'}">${option}</span>
          </label>`).join('')}
      </div>
      <p class="feedback" id="feedback-${index}" hidden></p>
    </fieldset>`).join('')}
  <div class="quiz-actions">
    <button class="button" type="submit">Check answers</button>
    <button class="secondary" type="reset">Try again</button>
  </div>
  <p class="quiz-result" role="status" id="quiz-result"></p>`;

const quizCount = document.querySelector('#quiz-count');
const quizResult = document.querySelector('#quiz-result');
const feedback = [...quiz.querySelectorAll('.feedback')];

function clearScore() {
  quizResult.textContent = '';
  for (const message of feedback) {
    message.hidden = true;
    message.replaceChildren();
  }
}

quiz.addEventListener('change', () => {
  quizCount.textContent = `${quiz.querySelectorAll('input:checked').length}/${questions.length} answered`;
  clearScore();
});

quiz.addEventListener('submit', (event) => {
  event.preventDefault();
  const answers = new FormData(quiz);
  let score = 0;
  for (const [index, [, options, correct, language]] of questions.entries()) {
    const message = feedback[index];
    if (answers.get(`answer-${index}`) === String(correct)) {
      score++;
      message.textContent = 'Correct';
    } else {
      const answer = document.createElement('span');
      answer.lang = language || 'en';
      answer.textContent = options[correct];
      message.replaceChildren('Correct answer: ', answer);
    }
    message.hidden = false;
  }
  if (!quizResult.textContent) window.progressSharing?.record({type: 'quiz', value: score});
  quizResult.textContent = `You got ${score} out of ${questions.length} correct.`;
});

quiz.addEventListener('reset', () => {
  quizCount.textContent = `0/${questions.length} answered`;
  clearScore();
  quiz.querySelector('input').focus();
});

updateRoadmap();
renderLesson();
