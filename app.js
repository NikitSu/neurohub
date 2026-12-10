'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (value = '') =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        ch
      ],
  );
const icon = (name) =>
  '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const models = [
  {
    id: 'gpt',
    name: 'GPT',
    provider: 'OpenAI',
    color: '#68dbbb',
    kind: 'Универсальная',
    tag: 'Универсальность',
    desc: 'Тексты, задачи, программирование',
    full: 'Универсальная модель для повседневных задач: структурирование информации, генерация идей и помощь с кодом.',
    rate: 20,
    style: 'balanced',
    glyph:
      '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9m-4-15 8 4.5v9m0-13.5-8 4.5v9"/>',
  },
  {
    id: 'claude',
    name: 'Claude',
    provider: 'Anthropic',
    color: '#efaa85',
    kind: 'Творческая',
    tag: 'Тексты и анализ',
    desc: 'Глубокий анализ, естественные тексты',
    full: 'Подходит для работы с длинным контекстом, редактирования текстов, анализа документов и продуманных ответов.',
    rate: 30,
    style: 'detailed',
    glyph:
      '<circle cx="12" cy="12" r="2"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6M4.9 4.9l4.2 4.2m5.8 5.8 4.2 4.2m0-14.2-4.2 4.2m-5.8 5.8-4.2 4.2"/>',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    provider: 'Google',
    color: '#a7a9ff',
    kind: 'Универсальная',
    tag: 'Исследования',
    desc: 'Идеи, исследования, мультимодальность',
    full: 'Модель для поиска идей, планирования и работы со сложной информацией. В прототипе доступны только текстовые сценарии.',
    rate: 12,
    style: 'creative',
    glyph:
      '<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z"/>',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    provider: 'DeepSeek',
    color: '#72b8ff',
    kind: 'Код и логика',
    tag: 'Логика и код',
    desc: 'Рассуждения, математика, разработка',
    full: 'Ориентирована на технические задачи, логические рассуждения и программирование. Пример экономичного технического ассистента.',
    rate: 8,
    style: 'technical',
    glyph:
      '<path d="M3 14c4.5 0 5-7 9-7 3 0 4 5 7 5h2c-2 4-5 6-10 6-4 0-7-1.5-8-4Z"/><path d="m17 12 3-5m-9 6h.01"/>',
  },
];
const model = (id) => models.find((m) => m.id === id) || models[0];
function mark(id) {
  const m = model(id);
  return (
    '<span class="model-mark" style="--model-color:' +
    m.color +
    '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
    m.glyph +
    '</svg></span>'
  );
}
const price = (m) => '$' + (m.rate / 1000).toFixed(3) + '/1K';
const fmt = (cents) => '$' + (cents / 100).toFixed(2);
const int = (n) => Number(n).toLocaleString('ru-RU');
const dateLabel = (stamp) =>
  new Date(stamp).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
const timeLabel = (stamp) =>
  new Date(stamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
const uid = () =>
  Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
const STORE = 'neurohub-workspace-v1';
const labels = {
  workspace: 'Обзор',
  chat: 'Диалоги',
  compare: 'Сравнение моделей',
  models: 'Каталог моделей',
  usage: 'Аналитика',
  billing: 'Баланс и тарифы',
  settings: 'Настройки',
};
const suggestions = [
  {
    icon: 'code',
    title: 'Написать код',
    desc: 'Создать чистую функцию на JavaScript',
    prompt:
      'Покажи пример функции debounce на JavaScript и объясни, как она работает.',
  },
  {
    icon: 'pen',
    title: 'Создать текст',
    desc: 'Составить отклик на фриланс-заказ',
    prompt:
      'Напиши короткий отклик на заказ по разработке сайта для ресторана.',
  },
  {
    icon: 'doc',
    title: 'Собрать план',
    desc: 'Разбить проект на понятные этапы',
    prompt: 'Составь план разработки лендинга для нового бизнеса.',
  },
];
function sampleAnswer(prompt, id, variant = 0) {
  const m = model(id),
    q = prompt.toLowerCase();
  const lead = {
    balanced: 'Вот практичный вариант.',
    detailed: 'Разберём задачу последовательно.',
    creative: 'Предлагаю начать с простого, но гибкого решения.',
    technical: 'Решение: сначала определим алгоритм и проверим ограничения.',
  }[m.style];
  let body = '';
  if (/debounce|дебаунс/.test(q)) {
    body =
      'Debounce откладывает вызов функции до тех пор, пока не пройдёт заданная пауза. Например, поиск можно запускать только после того, как пользователь перестал печатать.\n\n```javascript\nfunction debounce(fn, delay = 300) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  };\n}\n\nconst search = debounce(query => console.log(query), 400);\n```\n\nКаждый новый вызов отменяет предыдущий таймер. Последний вызов выполнится через 400 мс.';
    if (m.style === 'technical')
      body +=
        '\n\nСложность: O(1) на вызов. Для React важно очищать таймер при размонтировании.';
    if (m.style === 'detailed')
      body +=
        '\n\nПрактический нюанс: передавая метод объекта, сохраняйте контекст this. В примере это делает fn.apply.';
    if (m.style === 'creative')
      body +=
        '\n\nГде пригодится: автосохранение, изменение размеров окна и подсказки в поиске.';
  } else if (/отклик|фриланс|заказчик|предложение/.test(q)) {
    const drafts = {
      balanced:
        'Здравствуйте! Готов разработать адаптивный сайт для вашего ресторана. Соберу меню, удобную навигацию и форму бронирования, учту вашу стилистику. Могу показать примеры работ. Подскажите, есть ли готовый дизайн и материалы? После этого предложу срок и стоимость.',
      detailed:
        'Здравствуйте! Заинтересовал ваш проект. Предлагаю сделать сайт, на котором гостям будет удобно изучать меню и бронировать столик с телефона. Начну с обсуждения структуры и визуального стиля, затем соберу адаптивную версию. Если пришлёте материалы и пожелания, смогу оценить объём и сроки.',
      creative:
        'Здравствуйте! Хочу помочь сделать сайт, который передаёт атмосферу вашего ресторана и упрощает бронирование. Продуманные фотографии, понятное меню и мобильная версия будут в центре внимания. Расскажите, какой стиль вам ближе и есть ли уже контент?',
      technical:
        'Здравствуйте! Могу реализовать быстрый адаптивный сайт ресторана с каталогом блюд и формой бронирования. Уточните, нужен ли реальный backend для заявок, личный кабинет или интеграция с CRM. Это поможет точно оценить задачу.',
    };
    body =
      drafts[m.style] +
      '\n\nПеред отправкой проверьте требования заказчика и добавьте ссылку на релевантный проект.';
  } else if (/план|лендинг|сайт|этап|проект/.test(q)) {
    const variants = {
      balanced: [
        'Уточнить цель, аудиторию и основные действия посетителя.',
        'Собрать структуру: первый экран, услуги, преимущества, примеры работ, контакты.',
        'Подготовить дизайн и адаптировать его под телефон.',
        'Реализовать интерфейс и необходимые формы.',
        'Проверить скорость, доступность и мобильную версию.',
        'Опубликовать сайт и согласовать финальные правки.',
      ],
      detailed: [
        'Провести короткий бриф и зафиксировать критерии готовности.',
        'Составить сценарии пользователя и прототип ключевых экранов.',
        'Согласовать визуальную систему: шрифты, цвета, фото и компоненты.',
        'Реализовать проект с обработкой ошибок форм и валидацией.',
        'Проверить сценарии, браузеры, доступность и производительность.',
        'Подготовить инструкцию владельцу, опубликовать и принять обратную связь.',
      ],
      creative: [
        'Найти сильную идею и сформулировать ценность бизнеса в одном предложении.',
        'Создать настроение через визуал и хороший первый экран.',
        'Показать продукт в понятных блоках и добавить доверие.',
        'Сделать действие простым: заявка, звонок, заказ.',
        'Проверить восприятие на мобильном и исправить слабые места.',
        'Запустить проект и улучшать его по реальной обратной связи.',
      ],
      technical: [
        'Задать требования и список пользовательских сценариев.',
        'Выбрать архитектуру: статическая страница или приложение с API.',
        'Подготовить компоненты, структуру данных и дизайн-токены.',
        'Реализовать адаптивную вёрстку и управление состоянием.',
        'Провести функциональные тесты и проверить отсутствие секретов в клиентском коде.',
        'Настроить публикацию, HTTPS и документировать развёртывание.',
      ],
    };
    body = variants[m.style].map((v, i) => i + 1 + '. ' + v).join('\n\n');
  } else if (/код|функци|javascript|python|программ|алгоритм/.test(q)) {
    body =
      'Для технической задачи полезно сначала определить входные данные, ожидаемый результат и пограничные случаи.\n\n1. Сформулировать пример входа и выхода.\n2. Выбрать понятную структуру данных.\n3. Написать небольшую функцию.\n4. Проверить её на обычных и ошибочных данных.\n\nЭтот демо-сценарий не генерирует произвольный код. Попробуйте запрос «Покажи функцию debounce на JavaScript» для готового примера.';
  } else if (/сумм|резюме|перевод|анализ|текст/.test(q)) {
    body =
      'Для анализа текста сначала выделите главную мысль, затем ключевые факты и вывод. Хорошая структура: короткое резюме, 3–5 тезисов и следующие шаги.\n\nДемонстрационный режим использует готовые шаблоны и не анализирует произвольный текст. Для работы с реальными документами потребуется подключение модели через защищённый API.';
  } else {
    body =
      'Запрос принят в демонстрационном интерфейсе. Это готовый пример ответа, а не результат работы нейросети.\n\nДля знакомства с возможностями сервиса попробуйте сценарии «Написать код», «Создать текст» или «Собрать план». Вы можете сравнить стили ответов, посмотреть расход токенов и историю диалогов.';
  }
  if (variant > 0)
    body +=
      '\n\nДополнительный шаг: уточните критерии результата и проверьте решение на небольшом примере.';
  return lead + '\n\n' + body;
}
function highlight(code) {
  return code
    .split(
      /(\b(?:function|return|let|const|clearTimeout|setTimeout|console|this|fn|apply)\b|\b\d+\b)/g,
    )
    .map((part, i) =>
      i % 2
        ? '<span class="' +
          (/^\d+$/.test(part) ? 'token-number' : 'token-keyword') +
          '">' +
          esc(part) +
          '</span>'
        : esc(part),
    )
    .join('');
}
function answerMarkup(text) {
  return String(text)
    .split('```')
    .map((part, i) => {
      if (i % 2 === 0) return '<span>' + esc(part) + '</span>';
      const nl = part.indexOf('\n'),
        language = nl >= 0 ? part.slice(0, nl).trim() : 'code',
        code = nl >= 0 ? part.slice(nl + 1).replace(/\n$/, '') : part;
      return (
        '<div class="code-block"><div class="code-label">' +
        esc(language || 'code') +
        '</div><pre><code>' +
        highlight(code) +
        '</code></pre></div>'
      );
    })
    .join('');
}
function estimate(prompt, answer, id) {
  const tokens = Math.max(40, Math.ceil((prompt.length + answer.length) / 3.5));
  return {
    tokens,
    cost: Math.max(1, Math.round((tokens * model(id).rate) / 1000 / 10)),
  };
}
function seed() {
  const now = Date.now();
  const chats = suggestions.map((s, i) => {
    const id = ['gpt', 'claude', 'deepseek'][i],
      stamp = now - (i + 1) * 86400000,
      answer = sampleAnswer(s.prompt, id);
    return {
      id: 'sample-' + i,
      title: [
        'Функция debounce на JS',
        'Отклик на сайт ресторана',
        'План разработки проекта',
      ][i],
      model: id,
      messages: [
        { role: 'user', text: s.prompt, stamp },
        {
          role: 'assistant',
          text: answer,
          model: id,
          stamp,
          ...estimate(s.prompt, answer, id),
        },
      ],
      updated: stamp,
    };
  });
  const ledger = chats.map((c) => {
    const a = c.messages[1];
    return {
      id: uid(),
      kind: 'request',
      model: a.model,
      tokens: a.tokens,
      cost: a.cost,
      stamp: a.stamp,
      label: 'Пример запроса',
    };
  });
  ledger.push({
    id: 'initial-credit',
    kind: 'credit',
    cost: -1250 - ledger.reduce((s, x) => s + x.cost, 0),
    stamp: now - 5 * 86400000,
    label: 'Стартовый демо-баланс',
  });
  return {
    version: 1,
    name: 'Никита С.',
    theme: 'dark',
    selected: 'gpt',
    favorites: ['gpt', 'claude'],
    balance: 1250,
    plan: 'starter',
    chats,
    ledger,
    active: null,
  };
}
let storageOk = true,
  state;
try {
  const saved = localStorage.getItem(STORE);
  state = saved ? JSON.parse(saved) : seed();
  if (
    state.version !== 1 ||
    !Array.isArray(state.chats) ||
    !Array.isArray(state.ledger) ||
    !Number.isFinite(state.balance)
  )
    state = seed();
} catch {
  state = seed();
  storageOk = false;
}
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
}
let currentPage = 'workspace',
  draft = '',
  catalogFilter = 'all',
  catalogQuery = '',
  compareState = { a: 'gpt', b: 'claude', prompt: '', results: null },
  pending = null,
  toastTimer;
const view = $('#view'),
  context = $('#context'),
  modal = $('#modal');
const currentChat = () => state.chats.find((c) => c.id === state.active);
const sortedChats = () =>
  [...state.chats].sort((a, b) => b.updated - a.updated);
function toast(message) {
  const t = $('#toast');
  t.innerHTML = icon('check') + esc(message);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}
function closeMenu() {
  $('#sidebar').classList.remove('open');
  $('#mobile-overlay').classList.remove('show');
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
}
function go(page) {
  if (!labels[page]) page = 'workspace';
  closeMenu();
  if (location.hash === '#' + page) {
    currentPage = page;
    render();
  } else location.hash = page;
}
function selectChat(id) {
  const c = state.chats.find((c) => c.id === id);
  if (!c) return;
  state.active = id;
  state.selected = c.model;
  draft = '';
  save();
  closeModal();
  go('chat');
}
function newChat(id = state.selected, open = true) {
  const c = {
    id: uid(),
    title: 'Новый диалог',
    model: id,
    messages: [],
    updated: Date.now(),
  };
  state.chats.push(c);
  state.active = c.id;
  state.selected = id;
  save();
  if (open) {
    draft = '';
    go('chat');
  }
  return c;
}
function applyTheme() {
  document.body.classList.toggle('light', state.theme === 'light');
  $('#theme-toggle').innerHTML = icon(state.theme === 'light' ? 'moon' : 'sun');
}
function renderChrome() {
  applyTheme();
  $('#breadcrumb').textContent = labels[currentPage];
  $('#profile-name').textContent = state.name;
  $('#avatar').textContent =
    state.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'Н';
  $$('.nav-items a').forEach((a) => {
    const selected = a.dataset.page === currentPage;
    a.classList.toggle('active', selected);
    if (selected) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const recent = sortedChats().slice(0, 8);
  $('#recent-chats').innerHTML = recent.length
    ? recent
        .map(
          (c) =>
            '<button class="recent-chat ' +
            (state.active === c.id && currentPage === 'chat' ? 'active' : '') +
            '" data-action="open-chat" data-id="' +
            esc(c.id) +
            '" title="' +
            esc(c.title) +
            '">' +
            icon('chat') +
            '<span>' +
            esc(c.title) +
            '</span></button>',
        )
        .join('')
    : '<div class="recent-empty">Ваши диалоги появятся здесь.</div>';
}
const pageHeading = (k, title, subtitle, action = '') =>
  '<div class="page-title"><div><div class="page-kicker"><span class="status-dot"></span>' +
  esc(k) +
  '</div><h1>' +
  esc(title) +
  '</h1><p>' +
  esc(subtitle) +
  '</p></div>' +
  action +
  '</div>';
const button = (
  action,
  label,
  ico = 'arrow',
  cls = 'secondary-button',
  id = '',
) =>
  '<button class="' +
  cls +
  '" type="button" data-action="' +
  action +
  '"' +
  (id ? ' data-id="' + esc(id) + '"' : '') +
  '>' +
  icon(ico) +
  esc(label) +
  '</button>';
const sectionHead = (name, sub = '', right = '') =>
  '<div class="section-head"><div><h2>' +
  esc(name) +
  '</h2>' +
  (sub ? '<p>' + esc(sub) + '</p>' : '') +
  '</div>' +
  right +
  '</div>';
function composer(value = '') {
  return (
    '<form class="composer" id="composer"><textarea id="prompt" aria-label="Ваш запрос" placeholder="Спросите что-нибудь или выберите готовый сценарий…" maxlength="4000" required>' +
    esc(value) +
    '</textarea><div class="composer-bottom"><div class="composer-tools"><button type="button" class="composer-model" data-action="pick-model">' +
    mark(state.selected) +
    esc(model(state.selected).name) +
    icon('chevron') +
    '</button><span class="hint">' +
    icon('bolt') +
    ' Демо-режим</span></div><button class="send-btn" type="' +
    (pending ? 'button' : 'submit') +
    '" ' +
    (pending
      ? 'data-action="stop-generation" aria-label="Остановить генерацию"'
      : 'aria-label="Отправить запрос"') +
    '>' +
    icon(pending ? 'stop' : 'up') +
    '</button></div></form><div class="composer-foot"><span>' +
    icon('info') +
    ' Ответы имитируются локально</span><span>Enter — отправить · Shift Enter — строка</span></div>'
  );
}
function workspace() {
  const modelCards = models
    .map((item) => {
      const selected = state.selected === item.id;
      return `
      <button type="button" class="model-card${selected ? ' selected' : ''}"
        data-action="select-model" data-id="${item.id}" aria-pressed="${selected}">
        <div class="mark-line">
          ${mark(item.id)}
          ${selected ? '<span class="selected-dot">' + icon('check') + '</span>' : ''}
        </div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
      </button>`;
    })
    .join('');

  const prompts = suggestions
    .map(
      (suggestion, index) => `
    <button type="button" class="suggestion" data-action="suggest" data-id="${index}">
      <span class="suggest-icon">${icon(suggestion.icon)}</span>
      <h3>${suggestion.title}</h3>
      <p>${suggestion.desc}</p>
      ${icon('arrow')}
    </button>`,
    )
    .join('');

  const recent = sortedChats().slice(0, 3);
  const recentList = recent.length
    ? recent
        .map(
          (chat) => `
      <button type="button" data-action="open-chat" data-id="${esc(chat.id)}">
        ${mark(chat.model)}
        <strong>${esc(chat.title)}</strong>
        <small>${dateLabel(chat.updated)}</small>
        ${icon('arrow')}
      </button>`,
        )
        .join('')
    : '<p class="empty">Сохранённых диалогов пока нет.</p>';

  return `
    <div class="page">
      <section class="workspace-intro">
        <div>
          <p>Интерактивный прототип</p>
          <h1>Диалоги и сравнение моделей</h1>
          <p>Чаты остаются в браузере. Ответы в демо собраны из локальных примеров.</p>
        </div>
        <a class="secondary-button" href="#compare">Сравнить модели ${icon('arrow')}</a>
      </section>
      ${sectionHead('Модель для диалога', '', '<a class="text-button" href="#models">Каталог ' + icon('arrow') + '</a>')}
      <div class="model-grid">${modelCards}</div>
      ${sectionHead('Новый диалог')}
      ${composer(draft)}
      ${sectionHead('Примеры запросов')}
      <div class="suggest-grid">${prompts}</div>
      <div class="workspace-recent">
        ${sectionHead('Последние диалоги', '', '<a class="text-button" href="#chat">Все диалоги ' + icon('arrow') + '</a>')}
        <div class="recent-list">${recentList}</div>
      </div>
    </div>`;
}

function chatPage() {
  const c = currentChat() || sortedChats()[0];
  if (c && state.active !== c.id) {
    state.active = c.id;
    state.selected = c.model;
    save();
  }
  if (!c)
    return (
      '<div class="page">' +
      pageHeading(
        'Диалоги',
        'История диалогов',
        'Создайте новый диалог или откройте готовый сценарий.',
      ) +
      '<div class="card chat-empty">' +
      mark(state.selected) +
      '<h2>Начните разговор</h2><p>Создайте первый диалог. Все сообщения сохраняются в этом браузере.</p><br>' +
      button('new-chat', 'Новый диалог', 'plus', 'primary-button') +
      '</div></div>'
    );
  const messages = c.messages
    .map((msg, i) =>
      msg.role === 'user'
        ? '<div class="message user"><div class="message-meta"><span>Вы · ' +
          timeLabel(msg.stamp) +
          '</span></div><div class="bubble">' +
          esc(msg.text) +
          '</div></div>'
        : '<div class="message assistant"><div class="message-meta">' +
          mark(msg.model) +
          '<b>' +
          esc(model(msg.model).name) +
          '</b><span>' +
          timeLabel(msg.stamp) +
          '</span><span class="badge">ДЕМО</span></div><div class="bubble">' +
          answerMarkup(msg.text) +
          '</div><div class="message-actions"><span class="tiny">' +
          int(msg.tokens || 0) +
          ' токенов · ' +
          fmt(msg.cost || 0) +
          '</span>' +
          button(
            'copy-message',
            'Копировать',
            'copy',
            'text-button',
            String(i),
          ) +
          '</div></div>',
    )
    .join('');
  const processing = pending?.type === 'chat' && pending.chat === c.id;
  return (
    '<div class="page">' +
    pageHeading(
      'Рабочее пространство',
      'Диалоги',
      'История и ответы хранятся в вашем браузере.',
      button('new-chat', 'Новый диалог', 'plus', 'secondary-button'),
    ) +
    '<div class="chat-head">' +
    mark(c.model) +
    '<div><h2>' +
    esc(c.title) +
    '</h2><small>' +
    esc(model(c.model).name) +
    ' · Локальный диалог</small></div><div class="chat-actions"><button class="icon-button" data-action="rename-chat" aria-label="Переименовать диалог">' +
    icon('pen') +
    '</button><button class="icon-button" data-action="export-chat" aria-label="Скачать диалог">' +
    icon('download') +
    '</button><button class="icon-button" data-action="delete-chat" aria-label="Удалить диалог">' +
    icon('trash') +
    '</button></div></div>' +
    '<div class="chat-messages" id="chat-messages">' +
    (messages ||
      '<div class="chat-empty">' +
        mark(c.model) +
        '<h2>О чём поговорим?</h2><p>Введите запрос или попробуйте один из сценариев на главной странице.</p></div>') +
    (processing
      ? '<div class="message assistant"><div class="message-meta">' +
        mark(pending.model) +
        '<b>' +
        model(pending.model).name +
        '</b><span class="badge">ДЕМО</span></div><div class="bubble"><span class="typing"><i></i><i></i><i></i> Подготавливаем пример ответа…</span></div></div>'
      : '') +
    '</div>' +
    (c.messages.some((m) => m.role === 'assistant') && !processing
      ? '<div class="message-actions" style="margin-bottom:10px">' +
        button(
          'regenerate',
          'Повторить последний запрос',
          'refresh',
          'text-button',
        ) +
        '</div>'
      : '') +
    '<div class="chat-bottom">' +
    composer(draft) +
    '</div></div>'
  );
}
function modelOptions(selected) {
  return models
    .map(
      (m) =>
        '<option value="' +
        m.id +
        '" ' +
        (m.id === selected ? 'selected' : '') +
        '>' +
        m.name +
        ' · ' +
        m.provider +
        '</option>',
    )
    .join('');
}
function comparePage() {
  const r = compareState.results;
  return (
    '<div class="page">' +
    pageHeading(
      'Демо',
      'Сравнение моделей',
      'Один запрос, два демонстрационных ответа. Посмотрите различия в стиле и условной стоимости.',
    ) +
    '<form id="compare-form" class="card compare-form"><div class="compare-pickers"><label class="field-label">Модель A<select class="select-field" id="compare-a" ' +
    (pending?.type === 'compare' ? 'disabled' : '') +
    '>' +
    modelOptions(compareState.a) +
    '</select></label><label class="field-label">Модель B<select class="select-field" id="compare-b" ' +
    (pending?.type === 'compare' ? 'disabled' : '') +
    '>' +
    modelOptions(compareState.b) +
    '</select></label></div><label class="field-label">Общий запрос<textarea class="field" id="compare-prompt" ' +
    (pending?.type === 'compare' ? 'disabled' : '') +
    ' placeholder="Например: составь план разработки лендинга" maxlength="4000" required>' +
    esc(compareState.prompt) +
    '</textarea></label><div class="info-note">' +
    icon('info') +
    '<div>Для сравнения используются локальные примеры ответов. API моделей не подключено.</div></div><button type="' +
    (pending?.type === 'compare' ? 'button' : 'submit') +
    '" class="primary-button" ' +
    (pending?.type === 'compare' ? 'data-action="stop-generation"' : '') +
    '>' +
    icon(pending?.type === 'compare' ? 'stop' : 'compare') +
    (pending?.type === 'compare' ? 'Остановить' : 'Сравнить ответы') +
    '</button></form>' +
    '<div class="compare-results">' +
    (r
      ? r
          .map(
            (item, i) =>
              '<article class="card compare-result"><header><div class="context-model">' +
              mark(item.model) +
              '<div><h3>' +
              model(item.model).name +
              '</h3><span class="tiny">' +
              model(item.model).provider +
              '</span></div></div><span class="badge">DEMO</span></header><div class="answer">' +
              answerMarkup(item.text) +
              '</div><footer><small>' +
              int(item.tokens) +
              ' токенов · ' +
              fmt(item.cost) +
              '</small>' +
              button(
                'copy-compare',
                'Копировать',
                'copy',
                'text-button',
                String(i),
              ) +
              '</footer></article>',
          )
          .join('')
      : [compareState.a, compareState.b]
          .map(
            (id) =>
              '<article class="card compare-result"><header><div class="context-model">' +
              mark(id) +
              '<div><h3>' +
              model(id).name +
              '</h3><span class="tiny">' +
              model(id).provider +
              '</span></div></div><span class="badge">DEMO</span></header><p class="empty">' +
              (pending?.type === 'compare'
                ? 'Готовим пример ответа…'
                : 'Введите общий запрос, чтобы увидеть пример ответа.') +
              '</p></article>',
          )
          .join('')) +
    '</div></div>'
  );
}
function catalogCards() {
  const q = catalogQuery.trim().toLowerCase();
  const filtered = models.filter(
    (m) =>
      (catalogFilter === 'all' ||
        (catalogFilter === 'favorites' && state.favorites.includes(m.id)) ||
        m.kind === catalogFilter) &&
      (!q ||
        [m.name, m.provider, m.desc, m.kind]
          .join(' ')
          .toLowerCase()
          .includes(q)),
  );
  return filtered.length
    ? filtered
        .map(
          (m) =>
            '<article class="card catalog-card"><div class="catalog-head">' +
            mark(m.id) +
            '<div><h3>' +
            m.name +
            '</h3><p>' +
            m.provider +
            '</p></div><button class="icon-button ' +
            (state.favorites.includes(m.id) ? 'starred' : '') +
            '" data-action="favorite" data-id="' +
            m.id +
            '" aria-label="' +
            (state.favorites.includes(m.id)
              ? 'Убрать из избранного'
              : 'Добавить в избранное') +
            ' ' +
            m.name +
            '" aria-pressed="' +
            state.favorites.includes(m.id) +
            '">' +
            icon('star') +
            '</button></div><p>' +
            m.full +
            '</p><div class="catalog-badges"><span class="badge neutral">' +
            m.kind +
            '</span><span class="badge mint">Локальное демо</span></div><div class="catalog-metrics"><div><b>' +
            price(m) +
            '</b><small>Условный тариф</small></div><div><b>Текст</b><small>Доступный формат</small></div></div><div class="catalog-actions">' +
            button(
              'start-model',
              'Начать диалог',
              'chat',
              'primary-button',
              m.id,
            ) +
            button(
              'compare-model',
              'Сравнить',
              'compare',
              'secondary-button',
              m.id,
            ) +
            '</div></article>',
        )
        .join('')
    : '<div class="card empty">Ничего не найдено. Измените фильтр или поиск.</div>';
}
function modelsPage() {
  const filters = [
    ['all', 'Все модели'],
    ['favorites', 'Избранное'],
    ['Универсальная', 'Универсальные'],
    ['Творческая', 'Текст'],
    ['Код и логика', 'Код'],
  ];
  return (
    '<div class="page">' +
    pageHeading(
      'Каталог',
      'AI-модели',
      'Выберите подходящую модель. Цены и возможности показаны в демонстрационных целях.',
    ) +
    '<div class="filter-bar"><div class="tabs">' +
    filters
      .map(
        ([id, title]) =>
          '<button class="tab ' +
          (catalogFilter === id ? 'active' : '') +
          '" data-action="filter-models" data-id="' +
          esc(id) +
          '">' +
          esc(title) +
          '</button>',
      )
      .join('') +
    '</div><label class="filter-input">' +
    icon('search') +
    '<input id="catalog-search" placeholder="Поиск модели" aria-label="Поиск модели" value="' +
    esc(catalogQuery) +
    '"></label></div><div class="catalog-grid" id="catalog-list">' +
    catalogCards() +
    '</div></div>'
  );
}
function stats() {
  const requests = state.ledger.filter((x) => x.kind === 'request');
  return {
    requests,
    count: requests.length,
    tokens: requests.reduce((sum, x) => sum + x.tokens, 0),
    spent: requests.reduce((sum, x) => sum + x.cost, 0),
  };
}
const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: '$0',
    description: 'Для знакомства с платформой',
    features: [
      '4 модельных семейства',
      'Локальные диалоги',
      'Сравнение двух моделей',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$9',
    description: 'Концепт тарифа для работы',
    features: [
      'Все функции Starter',
      'Приоритетные сценарии',
      'Расширенная аналитика',
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    price: '$29',
    description: 'Концепт тарифа для команды',
    features: [
      'Все функции Pro',
      'Командное пространство (макет)',
      'Лимиты и отчёты (макет)',
    ],
  },
];
function ledgerTable(limit = 30) {
  const items = [...state.ledger]
    .sort((a, b) => b.stamp - a.stamp)
    .slice(0, limit);
  return (
    '<div class="table-scroll"><table><thead><tr><th>Дата</th><th>Операция</th><th>Модель</th><th>Токены</th><th>Сумма</th></tr></thead><tbody>' +
    items
      .map(
        (x) =>
          '<tr><td>' +
          dateLabel(x.stamp) +
          ' · ' +
          timeLabel(x.stamp) +
          '</td><td>' +
          esc(x.label) +
          '</td><td>' +
          (x.model ? esc(model(x.model).name) : '—') +
          '</td><td>' +
          (x.tokens ? int(x.tokens) : '—') +
          '</td><td class="' +
          (x.kind === 'credit' ? 'amount-positive' : '') +
          '">' +
          (x.kind === 'credit' ? '+' : '−') +
          fmt(Math.abs(x.cost)) +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table>' +
    (!items.length ? '<div class="empty">Операций пока нет.</div>' : '') +
    '</div>'
  );
}
function statCard(title, value, sub, ico) {
  return (
    '<article class="card stat"><div class="stat-title"><span>' +
    esc(title) +
    '</span>' +
    icon(ico) +
    '</div><strong>' +
    esc(value) +
    '</strong><small>' +
    esc(sub) +
    '</small></article>'
  );
}
function usagePage() {
  const s = stats(),
    days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 6 + i);
      const key = d.toDateString();
      return {
        label: d.toLocaleDateString('ru-RU', { weekday: 'short' }),
        value: s.requests
          .filter((x) => new Date(x.stamp).toDateString() === key)
          .reduce((v, x) => v + x.tokens, 0),
      };
    });
  const max = Math.max(1, ...days.map((d) => d.value));
  const breakdown = models.map((m) => {
    const total = s.requests
      .filter((x) => x.model === m.id)
      .reduce((n, x) => n + x.tokens, 0);
    return {
      m,
      total,
      pct: s.tokens ? Math.round((total / s.tokens) * 100) : 0,
    };
  });
  return (
    '<div class="page">' +
    pageHeading(
      'USAGE / LOCAL',
      'Аналитика',
      'Статистика тестовых запросов в вашем браузере. Токены и сумма рассчитываются приблизительно.',
      button('export-data', 'Экспорт JSON', 'download'),
    ) +
    '<div class="stats-grid">' +
    statCard('Демо-запросы', int(s.count), 'Всего в истории операций', 'chat') +
    statCard('Токены', int(s.tokens), 'Условный расход', 'bolt') +
    statCard('Расход', fmt(s.spent), 'Не реальные деньги', 'wallet') +
    '</div>' +
    '<div class="analytics-grid"><article class="card chart-wrap"><h2>Активность за 7 дней</h2><p>Расчётное количество токенов в день</p><div class="bars" aria-label="График количества токенов за семь дней">' +
    days
      .map(
        (d) =>
          '<div class="bar-col"><b>' +
          int(d.value) +
          '</b><div class="bar" style="height:' +
          Math.min(105, (d.value / max) * 105) +
          'px" aria-label="' +
          esc(d.label) +
          ' ' +
          d.value +
          ' токенов"></div><small>' +
          esc(d.label) +
          '</small></div>',
      )
      .join('') +
    '</div></article><article class="card chart-wrap"><h2>По моделям</h2><p>Распределение условных токенов</p><div class="breakdown">' +
    breakdown
      .map(
        ({ m, total, pct }) =>
          '<div class="breakdown-row"><div><span style="display:flex;align-items:center;gap:6px">' +
          mark(m.id) +
          m.name +
          '</span><b>' +
          pct +
          '% · ' +
          int(total) +
          '</b></div><div class="progress-line"><span style="width:' +
          pct +
          '%;background:' +
          m.color +
          '"></span></div></div>',
      )
      .join('') +
    '</div></article></div>' +
    '<article class="card ledger"><h2>История операций</h2><p>Примеры и ваши локальные операции, в том числе пополнения демо-баланса.</p>' +
    ledgerTable() +
    '</article></div>'
  );
}
function billingPage() {
  return (
    '<div class="page">' +
    pageHeading(
      'BILLING / DEMO',
      'Баланс и тарифы',
      'Управляйте тестовым балансом. Оплаты не производятся.',
    ) +
    '<div class="balance-hero"><div><p>Доступный демо-баланс</p><strong>' +
    fmt(state.balance) +
    '</strong><small>Условные средства · не деньги</small></div>' +
    button('refill', 'Пополнить демо-баланс', 'plus', 'primary-button') +
    '</div>' +
    sectionHead('Тарифные планы', 'Визуализация коммерческой модели') +
    '<div class="plan-grid">' +
    plans
      .map(
        (p) =>
          '<article class="card plan ' +
          (state.plan === p.id ? 'current' : '') +
          '"><span class="badge ' +
          (state.plan === p.id ? 'mint' : 'neutral') +
          '">' +
          (state.plan === p.id ? 'Выбран' : 'Демо-тариф') +
          '</span><h3>' +
          p.name +
          '</h3><strong>' +
          p.price +
          ' <small>/ мес.</small></strong><p>' +
          p.description +
          '</p><ul>' +
          p.features
            .map((f) => '<li>' + icon('check') + esc(f) + '</li>')
            .join('') +
          '</ul><button type="button" class="' +
          (state.plan === p.id ? 'secondary-button' : 'primary-button') +
          '" data-action="choose-plan" data-id="' +
          p.id +
          '" ' +
          (state.plan === p.id ? 'disabled' : '') +
          '>' +
          (state.plan === p.id ? 'Текущий план' : 'Выбрать план') +
          '</button></article>',
      )
      .join('') +
    '</div>' +
    '<div class="info-note" style="margin-bottom:17px">' +
    icon('info') +
    '<div><b>Это прототип платёжного интерфейса</b> Тарифы не оформляют подписку. Выбор плана не меняет доступ к функциям и ничего не списывает.</div></div><article class="card ledger"><h2>Последние операции</h2>' +
    ledgerTable(10) +
    '</article></div>'
  );
}
function settingsPage() {
  return (
    '<div class="page">' +
    pageHeading(
      'PREFERENCES',
      'Настройки',
      'Настройте персональное пространство. Изменения сохраняются только на этом устройстве.',
    ) +
    '<div class="settings-grid"><form class="card settings-card" id="profile-form"><h2>Профиль</h2><div class="setting-row"><div class="avatar">' +
    esc(
      state.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join(''),
    ) +
    '</div><div style="flex:1"><b>' +
    esc(state.name) +
    '</b><small>Локальный демо-профиль</small></div></div><label class="field-label">Отображаемое имя<input class="text-field" id="name-input" value="' +
    esc(state.name) +
    '" maxlength="40" required></label><button type="submit" class="primary-button">' +
    icon('check') +
    'Сохранить</button></form>' +
    '<article class="card settings-card"><h2>Внешний вид</h2><p>Переключайте тему под своё окружение.</p><div class="tabs"><button class="tab ' +
    (state.theme === 'dark' ? 'active' : '') +
    '" data-action="set-theme" data-id="dark">' +
    icon('moon') +
    ' Тёмная</button><button class="tab ' +
    (state.theme === 'light' ? 'active' : '') +
    '" data-action="set-theme" data-id="light">' +
    icon('sun') +
    ' Светлая</button></div><div class="setting-row"><div><b>Модель по умолчанию</b><small>Для новых запросов</small></div><button class="secondary-button" data-action="pick-model">' +
    mark(state.selected) +
    model(state.selected).name +
    icon('chevron') +
    '</button></div></article>' +
    '<article class="card settings-card"><h2>Данные и приватность</h2><p>История, настройки и демо-баланс остаются в localStorage. Никакие сообщения не отправляются на сервер.</p>' +
    button('export-data', 'Скачать данные', 'download') +
    button(
      'reset-demo',
      'Сбросить демонстрацию',
      'refresh',
      'secondary-button danger',
    ) +
    '</article>' +
    '<article class="card settings-card"><h2>О проекте</h2><span class="badge" style="align-self:flex-start">NEUROHUB / V1.0</span><p>Прототип платформы для AI-моделей. Автор дизайна и реализации: Никита Суслов.</p><a href="https://github.com/NikitSu/neurohub" target="_blank" rel="noopener noreferrer" class="secondary-button">Исходный код ' +
    icon('external') +
    '</a><a href="https://t.me/NiSuSe" target="_blank" rel="noopener noreferrer" class="secondary-button">Telegram @NiSuSe ' +
    icon('external') +
    '</a></article></div></div>'
  );
}
function renderContext() {
  const selected = model(state.selected);
  context.innerHTML = `
    <div class="context-block">
      <div class="context-title">Текущая модель</div>
      <div class="context-card">
        <div class="context-model">
          ${mark(selected.id)}
          <div><h3>${selected.name}</h3><span class="tiny">${selected.provider}</span></div>
        </div>
        <p>${selected.desc}</p>
        <button type="button" class="context-link" data-action="pick-model">
          Сменить модель ${icon('chevron')}
        </button>
      </div>
    </div>
    <div class="info-note">
      ${icon('info')}
      <div>Это прототип интерфейса. API моделей и оплата не подключены.</div>
    </div>`;
}
function render() {
  renderChrome();
  const wide = ['models', 'compare', 'usage', 'billing', 'settings'].includes(
    currentPage,
  );
  $('#layout').classList.toggle('wide', wide);
  const renderers = {
    workspace,
    chat: chatPage,
    compare: comparePage,
    models: modelsPage,
    usage: usagePage,
    billing: billingPage,
    settings: settingsPage,
  };
  view.innerHTML = (renderers[currentPage] || workspace)();
  renderContext();
  renderChrome();
}
function openModal(title, html) {
  $('#modal-title').textContent = title;
  $('#modal-content').innerHTML = html;
  if (!modal.open) modal.showModal();
  const first = $('#modal-content input');
  if (first) first.focus();
}
function closeModal() {
  if (modal.open) modal.close();
}
function chooseModel(id) {
  if (!models.some((m) => m.id === id)) return;
  state.selected = id;
  if (currentPage === 'chat' && currentChat()) currentChat().model = id;
  save();
  closeModal();
  render();
}
function modelModal() {
  openModal(
    'Выберите модель',
    '<p>Модель определяет стиль демонстрационного ответа.</p><div class="modal-models">' +
      models
        .map(
          (m) =>
            '<button data-action="select-model" data-id="' +
            m.id +
            '" class="' +
            (state.selected === m.id ? 'active' : '') +
            '">' +
            mark(m.id) +
            '<span>' +
            m.name +
            '<small style="display:block;color:var(--sub);font-weight:400">' +
            m.provider +
            '</small></span></button>',
        )
        .join('') +
      '</div>',
  );
}
function resultList(q = '') {
  const normalized = q.trim().toLowerCase(),
    results = sortedChats().filter((c) =>
      [c.title, ...c.messages.map((m) => m.text)].some((text) =>
        text.toLowerCase().includes(normalized),
      ),
    );
  return results.length
    ? results
        .map(
          (c) =>
            '<button data-action="open-chat" data-id="' +
            esc(c.id) +
            '">' +
            mark(c.model) +
            '<span>' +
            esc(c.title) +
            '</span></button>',
        )
        .join('')
    : '<p class="empty">Совпадений не найдено.</p>';
}
function searchModal() {
  openModal(
    'Поиск диалогов',
    '<label class="filter-input" style="width:100%">' +
      icon('search') +
      '<input id="search-query" placeholder="Название или текст диалога" aria-label="Поиск по истории"></label><div class="modal-list" id="search-results">' +
      resultList() +
      '</div>',
  );
}
function renameModal() {
  const c = currentChat();
  if (!c) return;
  openModal(
    'Переименовать диалог',
    '<form id="rename-form"><label class="field-label">Название<input class="text-field" id="rename-input" value="' +
      esc(c.title) +
      '" required maxlength="90"></label><div class="modal-buttons">' +
      button('close-modal', 'Отмена', 'close') +
      '<button class="primary-button" type="submit">' +
      icon('check') +
      'Сохранить</button></div></form>',
  );
}
function deleteModal() {
  const c = currentChat();
  if (!c) return;
  openModal(
    'Удалить диалог?',
    '<p>Диалог «' +
      esc(c.title) +
      '» будет удалён из локальной истории. Статистика расхода сохранится.</p><div class="modal-buttons">' +
      button('close-modal', 'Отмена', 'close') +
      button(
        'confirm-delete',
        'Удалить',
        'trash',
        'secondary-button danger',
        c.id,
      ) +
      '</div>',
  );
}
let refillAmount = 500;
function refillModal() {
  refillAmount = 500;
  openModal(
    'Пополнить демо-баланс',
    '<p>Выберите сумму тестового пополнения. Это не является платежом.</p><div class="amount-options">' +
      [500, 1000, 2500]
        .map(
          (n) =>
            '<button class="' +
            (n === refillAmount ? 'active' : '') +
            '" data-action="refill-amount" data-id="' +
            n +
            '">' +
            fmt(n) +
            '</button>',
        )
        .join('') +
      '</div><div class="modal-buttons">' +
      button('close-modal', 'Отмена', 'close') +
      button(
        'confirm-refill',
        'Добавить демо-средства',
        'plus',
        'primary-button',
      ) +
      '</div>',
  );
}
function download(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type: type + ';charset=utf-8' }),
    url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Скопировано');
  } catch {
    openModal(
      'Скопируйте текст',
      '<textarea class="field" rows="9" readonly>' +
        esc(text) +
        '</textarea><p>Выделите текст и скопируйте его вручную.</p>',
    );
    $('#modal-content textarea').select();
  }
}
function charge(items) {
  const cost = items.reduce((s, x) => s + x.cost, 0);
  if (state.balance < cost) return false;
  state.balance -= cost;
  items.forEach((x) =>
    state.ledger.push({
      id: uid(),
      kind: 'request',
      cost: x.cost,
      tokens: x.tokens,
      model: x.model,
      stamp: Date.now(),
      label: x.label || 'Демо-запрос',
    }),
  );
  return true;
}
function sendPrompt(text, again = false) {
  if (pending) {
    toast('Дождитесь завершения или остановите текущий запрос.');
    return;
  }
  const prompt = text.trim();
  if (!prompt) return;
  let c = currentPage === 'chat' ? currentChat() : null;
  const id = state.selected,
    answer = sampleAnswer(prompt, id, again ? 1 : 0),
    usage = estimate(prompt, answer, id);
  if (state.balance < usage.cost) {
    toast('Недостаточно демо-средств. Пополните баланс.');
    return;
  }
  if (!c) c = newChat(state.selected, false);
  if (!again) {
    c.messages.push({ role: 'user', text: prompt, stamp: Date.now() });
    if (c.messages.filter((m) => m.role === 'user').length === 1)
      c.title = prompt.length > 64 ? prompt.slice(0, 61) + '…' : prompt;
  }
  c.model = id;
  c.updated = Date.now();
  draft = '';
  state.active = c.id;
  save();
  const job = { type: 'chat', chat: c.id, model: id };
  pending = job;
  go('chat');
  render();
  job.timer = setTimeout(() => {
    if (pending !== job) return;
    const target = state.chats.find((c) => c.id === job.chat);
    if (target && charge([{ ...usage, model: id }])) {
      target.messages.push({
        role: 'assistant',
        text: answer,
        model: id,
        stamp: Date.now(),
        ...usage,
      });
      target.updated = Date.now();
      save();
    } else toast('Запрос не завершён.');
    pending = null;
    render();
    if (currentPage === 'chat' && state.active === job.chat) {
      const last = $('#chat-messages .message:last-child');
      last?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, 680);
}
function startComparison() {
  if (pending) {
    toast('Сначала завершите текущий запрос.');
    return;
  }
  const a = $('#compare-a').value,
    b = $('#compare-b').value,
    prompt = $('#compare-prompt').value.trim();
  if (!prompt) return;
  if (a === b) {
    toast('Выберите две разные модели.');
    return;
  }
  compareState = { a, b, prompt, results: null };
  const results = [a, b].map((id) => {
    const text = sampleAnswer(prompt, id);
    return {
      model: id,
      text,
      ...estimate(prompt, text, id),
      label: 'Сравнение моделей',
    };
  });
  if (state.balance < results.reduce((s, x) => s + x.cost, 0)) {
    toast('Недостаточно демо-средств.');
    return;
  }
  const job = { type: 'compare' };
  pending = job;
  render();
  job.timer = setTimeout(() => {
    if (pending !== job) return;
    if (charge(results)) {
      compareState.results = results;
      save();
    } else toast('Недостаточно демо-средств.');
    pending = null;
    render();
  }, 850);
}
function stopGeneration() {
  if (!pending) return;
  clearTimeout(pending.timer);
  pending = null;
  render();
  toast('Генерация остановлена. Средства не списаны.');
}
function exportData() {
  download(
    'neurohub-demo.json',
    JSON.stringify(state, null, 2),
    'application/json',
  );
  toast('Экспорт подготовлен');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  const action = b.dataset.action,
    id = b.dataset.id;
  const prompt = $('#prompt');
  if (prompt) draft = prompt.value;
  switch (action) {
    case 'select-model':
      chooseModel(id);
      break;
    case 'pick-model':
      modelModal();
      break;
    case 'suggest':
      {
        const s = suggestions[Number(id)];
        if (s) {
          draft = s.prompt;
          render();
          $('#prompt')?.focus();
        }
      }
      break;
    case 'open-chat':
      selectChat(id);
      break;
    case 'new-chat':
      newChat();
      break;
    case 'start-model':
      newChat(id);
      break;
    case 'compare-model':
      compareState = {
        a: id,
        b: models.find((m) => m.id !== id).id,
        prompt: '',
        results: null,
      };
      go('compare');
      break;
    case 'favorite':
      state.favorites = state.favorites.includes(id)
        ? state.favorites.filter((x) => x !== id)
        : [...state.favorites, id];
      save();
      render();
      toast(
        state.favorites.includes(id)
          ? 'Модель добавлена в избранное'
          : 'Модель убрана из избранного',
      );
      break;
    case 'filter-models':
      catalogFilter = id;
      render();
      break;
    case 'rename-chat':
      renameModal();
      break;
    case 'delete-chat':
      deleteModal();
      break;
    case 'confirm-delete':
      {
        if (pending?.chat === id) stopGeneration();
        state.chats = state.chats.filter((c) => c.id !== id);
        if (state.active === id) state.active = null;
        save();
        closeModal();
        render();
        toast('Диалог удалён');
      }
      break;
    case 'export-chat':
      {
        const c = currentChat();
        if (c) {
          download(
            'neurohub-dialog.txt',
            c.title +
              '\nДемо-диалог NEUROHUB\n\n' +
              c.messages
                .map(
                  (m) =>
                    (m.role === 'user'
                      ? 'Вы'
                      : model(m.model).name + ' (демо)') +
                    ':\n' +
                    m.text,
                )
                .join('\n\n'),
          );
          toast('Диалог экспортирован');
        }
      }
      break;
    case 'copy-message':
      {
        const msg = currentChat()?.messages[Number(id)];
        if (msg) copy(msg.text);
      }
      break;
    case 'copy-compare':
      {
        const res = compareState.results?.[Number(id)];
        if (res) copy(res.text);
      }
      break;
    case 'regenerate':
      {
        const c = currentChat(),
          last = c?.messages.filter((m) => m.role === 'user').at(-1);
        if (last) sendPrompt(last.text, true);
      }
      break;
    case 'stop-generation':
      stopGeneration();
      break;
    case 'refill':
      refillModal();
      break;
    case 'refill-amount':
      {
        const n = Number(id);
        if ([500, 1000, 2500].includes(n)) {
          refillAmount = n;
          $$('.amount-options button').forEach((el) =>
            el.classList.toggle('active', Number(el.dataset.id) === n),
          );
        }
      }
      break;
    case 'confirm-refill':
      state.balance += refillAmount;
      state.ledger.push({
        id: uid(),
        kind: 'credit',
        cost: -refillAmount,
        stamp: Date.now(),
        label: 'Демо-пополнение',
      });
      save();
      closeModal();
      render();
      toast('Добавлено ' + fmt(refillAmount) + ' демо-средств');
      break;
    case 'choose-plan':
      if (plans.some((p) => p.id === id)) {
        state.plan = id;
        save();
        render();
        toast('Демо-тариф выбран. Списаний нет.');
      }
      break;
    case 'set-theme':
      state.theme = id === 'light' ? 'light' : 'dark';
      save();
      render();
      break;
    case 'export-data':
      exportData();
      break;
    case 'reset-demo':
      openModal(
        'Сбросить демонстрацию?',
        '<p>Локальные диалоги, настройки и история операций будут заменены исходными демонстрационными данными.</p><div class="modal-buttons">' +
          button('close-modal', 'Отмена', 'close') +
          button(
            'confirm-reset',
            'Сбросить',
            'refresh',
            'secondary-button danger',
          ) +
          '</div>',
      );
      break;
    case 'confirm-reset':
      if (pending) stopGeneration();
      state = seed();
      draft = '';
      catalogFilter = 'all';
      catalogQuery = '';
      compareState = { a: 'gpt', b: 'claude', prompt: '', results: null };
      save();
      closeModal();
      go('workspace');
      toast('Демо-среда сброшена');
      break;
    case 'close-modal':
      closeModal();
      break;
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'prompt') draft = e.target.value;
  if (e.target.id === 'catalog-search') {
    catalogQuery = e.target.value;
    $('#catalog-list').innerHTML = catalogCards();
  }
  if (e.target.id === 'search-query')
    $('#search-results').innerHTML = resultList(e.target.value);
  if (e.target.id === 'compare-prompt') compareState.prompt = e.target.value;
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'compare-a' || e.target.id === 'compare-b') {
    compareState[e.target.id === 'compare-a' ? 'a' : 'b'] = e.target.value;
    compareState.results = null;
    render();
  }
});
document.addEventListener('submit', (e) => {
  if (
    !['composer', 'compare-form', 'profile-form', 'rename-form'].includes(
      e.target.id,
    )
  )
    return;
  e.preventDefault();
  if (e.target.id === 'composer') sendPrompt($('#prompt').value);
  if (e.target.id === 'compare-form') startComparison();
  if (e.target.id === 'profile-form') {
    const name = $('#name-input').value.trim();
    if (name) {
      state.name = name;
      save();
      render();
      toast('Профиль сохранён');
    }
  }
  if (e.target.id === 'rename-form') {
    const c = currentChat(),
      title = $('#rename-input').value.trim();
    if (c && title) {
      c.title = title;
      save();
      closeModal();
      render();
      toast('Название сохранено');
    }
  }
});
$('#new-chat').addEventListener('click', () => newChat());
$('#global-search').addEventListener('click', searchModal);
$('#history-search').addEventListener('click', searchModal);
$('#theme-toggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save();
  render();
});
$('#modal-close').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
$('#menu-toggle').addEventListener('click', () => {
  const open = $('#sidebar').classList.toggle('open');
  $('#mobile-overlay').classList.toggle('show', open);
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
});
$('#mobile-overlay').addEventListener('click', closeMenu);
$$('#sidebar a').forEach((a) => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchModal();
  }
  if (e.key === 'Escape') closeMenu();
  if (
    e.target.id === 'prompt' &&
    e.key === 'Enter' &&
    !e.shiftKey &&
    !e.isComposing
  ) {
    e.preventDefault();
    if (!pending) $('#composer').requestSubmit();
  }
});
function route() {
  const routeName = location.hash.slice(1);
  currentPage = labels[routeName] ? routeName : 'workspace';
  closeMenu();
  render();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
window.addEventListener('hashchange', route);
save();
route();
if (!storageOk)
  toast('Хранилище недоступно. Данные исчезнут при перезагрузке.');
