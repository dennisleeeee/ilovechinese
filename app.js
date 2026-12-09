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
    ['Lovey Dovey edition', couple],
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
    ['Lovey Dovey edition', couple],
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

const completed = new Set();

const completionQuotes = [
  'Every phrase you say out loud is one you can use tomorrow.',
  'Practice turns a familiar sound into a phrase you can say with confidence.',
  'One good question can start a whole conversation.',
  'The next time you order something, you already know what to say.',
  'A few words can make someone feel understood.',
  'Every sentence you build gives you more ways to say what you mean.',
  'A little practice today makes the next conversation feel easier.',
  'The Mandarin you practiced here can help someone feel welcome.',
];

const quizPrompts = [
  [
    'Greet someone in the morning.', 'Tell someone you’re hungry.', 'Thank someone.',
    'Tell someone you miss them.', 'Ask for a hug.',
  ],
  [
    'Say the number seven.', 'Ask what time it is.', 'Say it’s two o’clock.',
    'Ask what today’s date is.', 'Say today is the fifth.',
  ],
  [
    'Ask someone their name.', 'Introduce yourself as Anna.', 'Ask what something is.',
    'Say this is your phone.', 'Ask someone to say that again.',
  ],
  [
    'Ask for some water.', 'Order a cup of tea.', 'Ask if there is a menu.',
    'Ask politely if a dish is spicy.', 'Ask for the bill.',
  ],
  [
    'Say you’re happy.', 'Say you’re a little nervous.', 'Ask someone if they’re okay.',
    'Tell someone not to worry.', 'Tell someone you’re glad you have them.',
  ],
  [
    'Say you like drinking tea.', 'Say you want to go eat.', 'Say you’re busy today.',
    'Say you’re free tomorrow.', 'Say you’re learning Chinese.',
  ],
  [
    'Ask if someone is free today.', 'Suggest eating together.', 'Ask what time to meet.',
    'Ask if six o’clock works.', 'Say okay and that you’ll see them in a bit.',
  ],
  [
    'Welcome a passenger aboard.', 'Politely ask for a passenger’s seat number.',
    'Ask a passenger to fasten their seat belt.', 'Ask a passenger what they’d like to drink.',
    'Ask a passenger if they need any help.',
  ],
];

const quizDialogues = [
  ['Greet someone in the morning', [
    ['Partner', '早安！', 'zǎo ān!', 'Good morning!'],
    ['You', '早安！', 'zǎo ān!', 'Good morning!'],
  ]],
  ['Ask what time it is', [
    ['Partner', '现在几点？', 'xiàn zài jǐ diǎn?', 'What time is it?'],
    ['You', '现在两点。', 'xiàn zài liǎng diǎn.', 'It’s two o’clock.'],
  ]],
  ['Introduce yourself', [
    ['Partner', '你叫什么名字？', 'nǐ jiào shén me míng zi?', 'What’s your name?'],
    ['You', '我叫安娜。', 'wǒ jiào ān nà.', 'My name is Anna.'],
  ]],
  ['Order a drink', [
    ['Partner', '你想喝什么？', 'nǐ xiǎng hē shén me?', 'What would you like to drink?'],
    ['You', '我想喝水。', 'wǒ xiǎng hē shuǐ.', 'I’d like some water.'],
  ]],
  ['Talk about how you feel', [
    ['Partner', '你还好吗？', 'nǐ hái hǎo ma?', 'Are you okay?'],
    ['You', '我有点紧张。', 'wǒ yǒu diǎn jǐn zhāng.', 'I’m a little nervous.'],
    ['Partner', '别担心。', 'bié dān xīn.', 'Don’t worry.'],
  ]],
  ['Say what you like', [
    ['Partner', '你喜欢喝什么？', 'nǐ xǐ huan hē shén me?', 'What do you like to drink?'],
    ['You', '我喜欢喝茶。', 'wǒ xǐ huan hē chá.', 'I like drinking tea.'],
  ]],
  ['Make plans to meet', [
    ['Partner', '我们几点见？', 'wǒ men jǐ diǎn jiàn?', 'What time shall we meet?'],
    ['You', '六点可以吗？', 'liù diǎn kě yǐ ma?', 'Does six o’clock work?'],
    ['Partner', '可以，六点见。', 'kě yǐ, liù diǎn jiàn.', 'Yes, see you at six.'],
  ]],
  ['Welcome a passenger aboard', [
    ['Partner', '您好！', 'nín hǎo!', 'Hello!'],
    ['You', '欢迎登机！', 'huān yíng dēng jī!', 'Welcome aboard!'],
    ['Partner', '谢谢！', 'xiè xie!', 'Thank you!'],
  ]],
];

let currentWeek = 0;
let currentLesson = 0;
const weeks = document.querySelector('#weeks');
const lesson = document.querySelector('#lesson');
const progress = document.querySelector('#course-progress');
const progressBar = document.querySelector('#course-progress-bar');
progressBar.max = course.length;
const practiceTitle = document.querySelector('#practice-title');

function updateRoadmap() {
  for (const [index, button] of [...weeks.querySelectorAll('button')].entries()) {
    button.setAttribute('aria-pressed', String(index === currentWeek));
    button.querySelector('small').textContent = `Lesson ${index + 1}${completed.has(index) ? ' · Complete' : ''}`;
  }
  progress.textContent = `${completed.size} of ${course.length} lessons practiced`;
  progressBar.value = completed.size;
  progressBar.setAttribute('aria-valuetext', progress.textContent);
}

function replaceCompletedWeeks(weeks) {
  completed.clear();
  for (const week of weeks) completed.add(week);
  updateRoadmap();
  lesson.querySelector('#week-complete').textContent = completed.has(currentWeek)
    ? 'Undo lesson completion' : 'Mark lesson practiced';
}

function showQuizPrompts(list, week) {
  const items = quizPrompts[week].map(prompt => {
    const item = document.createElement('li');
    item.textContent = prompt;
    return item;
  });
  list.replaceChildren(...items);
}

function renderQuiz() {
  document.querySelector('#quiz-title').textContent = `Lesson ${currentWeek + 1} speaking quiz`;
  document.querySelector('#quiz-topic').textContent = course[currentWeek][0];
  showQuizPrompts(document.querySelector('#quiz-prompts'), currentWeek);
  const [title, turns] = quizDialogues[currentWeek];
  document.querySelector('#quiz-dialogue-title').textContent = title;
  document.querySelector('#quiz-dialogue-status').textContent = '';
  document.querySelector('#quiz-dialogue-lines').innerHTML = turns.map(([speaker, hanzi, pinyin, english], index) => `
    <li class="dialogue-turn${speaker === 'You' ? ' your-turn' : ''}">
      <div class="dialogue-line">
        <span class="dialogue-speaker">${speaker}</span>
        <strong class="pinyin" lang="zh-Latn">${pinyin}</strong>
        <span class="translation">${english}</span>
      </div>
      <button class="listen" type="button" data-say="${hanzi}" aria-label="Listen to line ${index + 1}, ${speaker.toLowerCase()}">Listen</button>
    </li>`).join('');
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
          <strong class="pinyin" lang="zh-Latn">${pinyin}</strong>
          <span class="translation">${english}</span>
          <button class="listen" type="button" data-say="${hanzi}" aria-label="Listen to ${pinyin}">Listen</button>
        </li>
      `).join('')}
    </ul>
    <p class="lesson-quote" id="lesson-quote" role="status"></p>
    <div class="lesson-footer">
      <button class="secondary" type="button" id="week-complete">${isComplete ? 'Undo lesson completion' : 'Mark lesson practiced'}</button>
      <a href="#quiz">Take Lesson ${currentWeek + 1} quiz</a>
    </div>`;
}

weeks.innerHTML = course.map(([title], index) => `
  <li><button class="week" type="button" data-week="${index}" aria-controls="lesson"><small></small>${title}</button></li>
`).join('');

weeks.addEventListener('click', (event) => {
  const button = event.target.closest('[data-week]');
  if (!button) return;
  const weekChanged = currentWeek !== Number(button.dataset.week);
  currentWeek = Number(button.dataset.week);
  currentLesson = 0;
  updateRoadmap();
  renderLesson();
  if (weekChanged) {
    renderQuiz();
    document.dispatchEvent(new Event('quizweekchange'));
  }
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
    const update = {type: 'week', week: currentWeek, value};
    window.accountProgress?.record(update);
    updateRoadmap();
    event.target.textContent = value ? 'Undo lesson completion' : 'Mark lesson practiced';
    lesson.querySelector('#lesson-quote').textContent = value ? `“${completionQuotes[currentWeek]}”` : '';
  }
});

document.querySelector('#tones').innerHTML = tones.map(([hanzi, pinyin, meaning]) => `
  <button class="tone" type="button" data-say="${hanzi}">
    <strong class="pinyin" lang="zh-Latn">${pinyin}</strong>
    <span>${meaning}</span>
  </button>
`).join('');

function listenToMandarin(event) {
  const button = event.target.closest('[data-say]');
  if (!button) return;
  const speechStatus = event.currentTarget.querySelector('[data-speech-status]');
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
}

document.querySelector('#practice').addEventListener('click', listenToMandarin);
document.querySelector('#quiz-dialogue').addEventListener('click', listenToMandarin);

updateRoadmap();
renderLesson();
renderQuiz();
