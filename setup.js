/* The home screen and the form that makes a card.
   The game (script.js) calls Setup.start, Setup.close and Setup.translate. */
const Setup = (() => {
  'use strict';

  const DRAFT = 'penguin-draft';
  const $ = id => document.getElementById(id);
  const form = $('setup'), field = form.elements;
  const steps = [...form.querySelectorAll('[data-step]')];
  const numbers = Array.from({ length: Post.MAX_QUESTIONS }, (_, i) => i);
  // Two names and a relationship are enough for a link. Writing your own words is a side trip from there.
  const NEXT = { who: 'link', questions: 'message', message: 'link' };
  const BACK = { who: 'home', questions: 'link', message: 'questions', link: 'who' };
  let step = 'home', lang = 'ar', hooks = {}, ready = [];     // ready: the penguin's own questions

  $('relationPick').append(...Post.RELATIONS.map(key => {
    const label = document.createElement('label');
    label.append(Object.assign(document.createElement('input'), { type: 'radio', name: 'relation', value: key }), document.createElement('span'));
    label.lastChild.dataset.t = key;
    return label;
  }));
  for (const [name, limit] of [['from', 'name'], ['to', 'name'], ['message', 'message'], ['ask', 'ask'],
    ...numbers.flatMap(i => [[`q${i}`, 'question'], [`r${i}`, 'answer'], [`w${i}`, 'answer']])]) {
    field[name].maxLength = Post.LIMIT[limit];
    field[name].dir = 'auto';
  }

  const value = name => Post.clean(field[name].value);
  const text = () => Post.TEXT[lang];
  const relationText = () => Post.RELATION_TEXT[lang][value('relation') || 'any'];
  const questionAt = i => ({ question: value(`q${i}`), right: value(`r${i}`), wrong: value(`w${i}`) });
  const isFull = q => Boolean(q.question && q.right && q.wrong);
  const isEmpty = q => !q.question && !q.right && !q.wrong;
  const written = () => numbers.map(questionAt).filter(isFull);
  const card = () => ({
    lang, relation: value('relation'), gender: value('gender'), from: value('from'), to: value('to'),
    message: value('message'), ask: value('ask'),
    questions: [...written(), ...ready.map(question => ({ question, right: '', wrong: '' }))].slice(0, Post.MAX_QUESTIONS),
  });

  /* ---------- Suggestions and the penguin's own words ---------- */
  const LISTS = { message: 'messages', ask: 'asks' };
  const listFor = name => relationText()[LISTS[name] || 'questions'].map(line => Post.fill(line, value('gender')));
  const isSuggested = name => Object.values(Post.RELATION_TEXT).flatMap(Object.values)
    .some(r => r[LISTS[name]].some(line => [Post.fill(line, 'm'), Post.fill(line, 'f')].includes(value(name))));

  function suggest(name) {
    const list = listFor(name), used = numbers.map(i => value(`q${i}`)), now = list.indexOf(value(name));
    for (let i = 1; i <= list.length; i++) {
      const next = list[(now + i) % list.length];
      if (name[0] === 'q' && used.includes(next)) continue;
      field[name].value = next;
      break;
    }
    // A new question makes the old answers wrong
    if (name[0] === 'q') { field[`r${name[1]}`].value = field[`w${name[1]}`].value = ''; field[`r${name[1]}`].focus(); }
    $('setupError').textContent = '';
    changed();
  }

  function pickQuestions() {
    const list = relationText().who, start = Math.floor(Math.random() * list.length);
    const before = ready;
    ready = numbers.map(i => list[(start + i) % list.length]);
    if (ready[0] === before[0]) ready = numbers.map(i => list[(start + 1 + i) % list.length]);
  }

  // Ready-made words follow the relationship until somebody edits them
  function fillGaps() {
    for (const name of Object.keys(LISTS)) {
      const list = listFor(name);
      if (!value(name) || (isSuggested(name) && !list.includes(value(name)))) field[name].value = list[0];
    }
    if (!ready.every(q => relationText().who.includes(q)) || !ready.length) pickQuestions();
  }

  /* ---------- Checks: each returns [message, field to focus] or nothing ---------- */
  const checks = {
    who() {
      if (!value('from') || !value('to')) return ['errNames', value('from') ? field.to : field.from];
      if (!value('gender')) return ['errGender', field.gender[0]];
      if (!value('relation')) return ['errRelation', field.relation[0]];
    },
    questions() {
      for (const i of numbers) {
        const q = questionAt(i);
        if (isEmpty(q)) continue;
        if (!isFull(q)) return ['errPartial', field[!q.question ? `q${i}` : !q.right ? `r${i}` : `w${i}`]];
        if (q.right === q.wrong) return ['errSame', field[`w${i}`]];
      }
    },
    message() {
      if (!value('message')) return ['errMessage', field.message];
      if (!value('ask')) return ['errAsk', field.ask];
    },
  };

  /* ---------- Steps ---------- */
  function show(next, focus = true) {
    step = next;
    for (const el of steps) el.hidden = el.dataset.step !== step;
    $('setupError').textContent = '';
    $('setupError').hidden = step === 'home';
    $('backBtn').hidden = step === 'home';
    $('nextBtn').hidden = !NEXT[step];
    $('nextBtn').textContent = NEXT[step] === 'link' ? text().finish : text().next;
    if (step === 'link') { fillGaps(); showLink(); }
    if (step === 'home') showHome();
    form.scrollTop = 0;
    if (focus) { const title = form.querySelector(`[data-step="${step}"] h2`); title.tabIndex = -1; title.focus({ preventScroll: true }); }
    hooks.onStep?.(step === 'home' && hooks.target ? Post.fill(text().homeTarget, 'm', { n: hooks.target }) : text().stepSay[step]);
    changed();
  }

  function showHome() {
    $('playBtn').textContent = hooks.target ? text().playTarget : text().play;
    const best = hooks.best?.() || 0;
    $('bestLine').hidden = !best;
    $('bestLine').textContent = Post.fill(text().overBest, 'm', { n: best });
  }

  function showLink() {
    const made = card(), link = location.href.split('#')[0] + Post.toHash(made);
    const invite = Post.fill(text().invite, made.gender, { from: made.from });
    $('sendInvite').href = Post.whatsapp(`${invite}\n${link}`);
    $('preview').href = $('linkBox').value = link;
    // The sender always sees what is about to be said in their name
    $('saysText').replaceChildren(...[...made.questions.map(q => q.question), made.message, made.ask]
      .map(line => Object.assign(document.createElement('span'), { textContent: line, dir: 'auto' })));
    $('shuffleBtn').hidden = !isSuggested('message') && written().length === Post.MAX_QUESTIONS;
    $('localNote').hidden = location.protocol !== 'file:' && !['localhost', '127.0.0.1'].includes(location.hostname);
  }

  function shuffle() {
    pickQuestions();
    if (isSuggested('message')) suggest('message');
    showLink();
  }

  // Keep a draft for this tab: phones often close a tab while its owner is in another app
  function changed() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify([...new FormData(form)])); } catch { /* storage is off */ }
    hooks.onQuestions?.(step === 'link' ? Post.MAX_QUESTIONS : step === 'questions' || step === 'message' ? written().length : 0);
  }

  function restore() {
    try {
      for (const [name, saved] of JSON.parse(sessionStorage.getItem(DRAFT)) || []) if (field[name]) field[name].value = saved;
    } catch { /* no draft */ }
  }

  function translate(newLang) {
    lang = newLang;
    for (const el of form.querySelectorAll('[data-t]')) {
      const [key, part] = el.dataset.t.split('.');
      el.textContent = part === undefined ? text()[key] : text()[key][part];
    }
    $('linkBox').setAttribute('aria-label', text().linkLabel);
    if (hooks.onStep && !form.hidden) show(step, false);        // before start() there is nothing to refresh
  }

  /* options: onStep(line), onQuestions(count), onPlay(), best(), target (score to beat), names, broken */
  function start(options) {
    hooks = options;
    if (options.names) { form.reset(); field.from.value = options.names.from; field.to.value = options.names.to; } else restore();
    form.hidden = false;
    show(options.names ? 'who' : 'home', false);
    if (options.broken) { $('setupError').hidden = false; $('setupError').textContent = text().broken; }
  }

  const close = () => { form.hidden = true; };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!NEXT[step]) return;
    const problem = checks[step]();
    if (!problem) { show(NEXT[step]); return; }
    $('setupError').textContent = text()[problem[0]];
    problem[1].focus();
  });
  form.addEventListener('input', () => { $('setupError').textContent = ''; changed(); });
  $('backBtn').addEventListener('click', () => show(BACK[step]));
  $('playBtn').addEventListener('click', () => hooks.onPlay());
  $('sendBtn').addEventListener('click', () => show('who'));
  $('shuffleBtn').addEventListener('click', shuffle);
  $('customizeBtn').addEventListener('click', () => show('questions'));
  for (const button of form.querySelectorAll('[data-suggest]')) button.addEventListener('click', () => suggest(button.dataset.suggest));
  $('linkBox').addEventListener('focus', e => e.target.select());
  $('copyLink').addEventListener('click', async e => {
    const button = e.currentTarget;
    if (await Post.copy($('linkBox').value)) button.textContent = text().copied;
    else { $('linkBox').focus(); return; }
    setTimeout(() => { button.textContent = text().copyLink; }, 1600);
  });

  return { start, close, translate };
})();
