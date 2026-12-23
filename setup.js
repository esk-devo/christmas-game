/* The form that makes a card. The game (script.js) calls Setup.start and Setup.translate. */
const Setup = (() => {
  'use strict';

  const DRAFT = 'penguin-draft', LAST = 3;
  const $ = id => document.getElementById(id);
  const form = $('setup'), field = form.elements;
  const steps = [...form.querySelectorAll('[data-step]')];
  const numbers = Array.from({ length: Post.MAX_QUESTIONS }, (_, i) => i);
  let step = 0, lang = 'ar', hooks = {};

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
  const questionAt = i => ({ question: value(`q${i}`), right: value(`r${i}`), wrong: value(`w${i}`) });
  const isFull = q => Boolean(q.question && q.right && q.wrong);
  const isEmpty = q => !q.question && !q.right && !q.wrong;
  const card = () => ({
    lang, relation: value('relation'), gender: value('gender'), from: value('from'), to: value('to'),
    message: value('message'), ask: value('ask'), questions: numbers.map(questionAt).filter(isFull),
  });

  /* ---------- Suggestions ---------- */
  const listFor = name => Post.RELATION_TEXT[lang][value('relation') || 'any'][name === 'message' ? 'messages' : name === 'ask' ? 'asks' : 'questions']
    .map(line => Post.fill(line, value('gender')));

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

  // The last question starts filled in, and follows the relationship until somebody edits it
  function refreshAsk() {
    const known = Object.values(Post.RELATION_TEXT).flatMap(Object.values)
      .flatMap(r => r.asks.flatMap(line => [Post.fill(line, 'm'), Post.fill(line, 'f')]));
    const list = listFor('ask'), now = value('ask');
    if (!now || (known.includes(now) && !list.includes(now))) field.ask.value = list[0];
  }

  /* ---------- Checks: each returns [message, field to focus] or nothing ---------- */
  const checks = [
    () => {
      if (!value('from') || !value('to')) return ['errNames', value('from') ? field.to : field.from];
      if (!value('gender')) return ['errGender', field.gender[0]];
      if (!value('relation')) return ['errRelation', field.relation[0]];
    },
    () => {
      const all = numbers.map(questionAt);
      if (all.every(isEmpty)) return ['errFirst', field.q0];
      for (const i of numbers) {
        const q = all[i];
        if (isEmpty(q)) continue;
        if (!isFull(q)) return ['errPartial', field[!q.question ? `q${i}` : !q.right ? `r${i}` : `w${i}`]];
        if (q.right === q.wrong) return ['errSame', field[`w${i}`]];
      }
    },
    () => {
      if (!value('message')) return ['errMessage', field.message];
      if (!value('ask')) return ['errAsk', field.ask];
    },
  ];

  /* ---------- Steps ---------- */
  function show(next, focus = true) {
    step = next;
    steps.forEach((el, i) => { el.hidden = i !== step; });
    $('setupError').textContent = '';
    $('backBtn').hidden = step === 0;
    $('nextBtn').hidden = step === LAST;
    $('nextBtn').textContent = step === LAST - 1 ? text().finish : text().next;
    if (step === 2) refreshAsk();
    if (step === LAST) showLink();
    form.scrollTop = 0;
    if (focus) { const title = steps[step].querySelector('h2'); title.tabIndex = -1; title.focus({ preventScroll: true }); }
    hooks.onStep?.(text().stepSay[step]);
    changed();
  }

  function showLink() {
    const made = card(), link = location.href.split('#')[0] + Post.toHash(made);
    const invite = Post.fill(text().invite, made.gender, { from: made.from });
    $('sendInvite').href = Post.whatsapp(`${invite}\n${link}`);
    $('preview').href = $('linkBox').value = link;
    $('localNote').hidden = location.protocol !== 'file:' && !['localhost', '127.0.0.1'].includes(location.hostname);
  }

  // Keep a draft for this tab: phones often close a tab while its owner is in another app
  function changed() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify([...new FormData(form)])); } catch { /* storage is off */ }
    hooks.onQuestions?.(numbers.map(questionAt).filter(isFull).length);
  }

  function restore() {
    try {
      for (const [name, saved] of JSON.parse(sessionStorage.getItem(DRAFT)) || []) if (field[name]) field[name].value = saved;
    } catch { /* no draft */ }
  }

  function translate(newLang) {
    lang = newLang;
    for (const el of form.querySelectorAll('[data-t]')) {
      const [key, index] = el.dataset.t.split('.');
      el.textContent = index === undefined ? text()[key] : text()[key][index];
    }
    $('linkBox').setAttribute('aria-label', text().linkLabel);
    if (hooks.onStep && !form.hidden) show(step, false);        // before start() there is nothing to refresh
  }

  function start({ onStep, onQuestions, names, broken }) {
    hooks = { onStep, onQuestions };
    if (names) { form.reset(); field.from.value = names.from; field.to.value = names.to; } else restore();
    form.hidden = false;
    show(0, false);
    if (broken) $('setupError').textContent = text().broken;
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (step === LAST) return;
    const problem = checks[step]();
    if (!problem) { show(step + 1); return; }
    $('setupError').textContent = text()[problem[0]];
    problem[1].focus();
  });
  form.addEventListener('input', () => { $('setupError').textContent = ''; changed(); });
  $('backBtn').addEventListener('click', () => show(step - 1));
  for (const button of form.querySelectorAll('[data-suggest]')) button.addEventListener('click', () => suggest(button.dataset.suggest));
  $('linkBox').addEventListener('focus', e => e.target.select());
  $('copyLink').addEventListener('click', async e => {
    const button = e.currentTarget;
    if (await Post.copy($('linkBox').value)) button.textContent = text().copied;
    else { $('linkBox').focus(); return; }
    setTimeout(() => { button.textContent = text().copyLink; }, 1600);
  });

  return { start, translate };
})();
