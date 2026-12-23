/* The home screen and the form that makes a card.
   The game (script.js) calls Setup.start, Setup.close and Setup.translate. */
const Setup = (() => {
  'use strict';

  const DRAFT = 'penguin-draft';
  const $ = id => document.getElementById(id);
  const form = $('setup'), field = form.elements;
  const steps = [...form.querySelectorAll('[data-step]')];
  // Two names, a relationship and eight taps. Writing your own words is a side trip from the link.
  const NEXT = { who: 'likes', likes: 'hates', hates: 'link', message: 'link' };
  const BACK = { who: 'home', likes: 'who', hates: 'likes', link: 'hates', message: 'link' };
  let step = 'home', lang = 'ar', hooks = {};

  $('relationPick').append(...Post.RELATIONS.map(key => {
    const label = document.createElement('label');
    label.append(Object.assign(document.createElement('input'), { type: 'radio', name: 'relation', value: key }), document.createElement('span'));
    label.lastChild.dataset.t = key;
    return label;
  }));
  for (const grid of form.querySelectorAll('[data-tiles]')) {
    grid.append(...Post.THINGS.map(({ emoji }, i) => {
      const tile = Object.assign(document.createElement('button'), { type: 'button', className: 'tile' });
      tile.dataset.id = Post.thingId(i);
      tile.append(Object.assign(document.createElement('b'), { textContent: emoji }), document.createElement('span'));
      tile.addEventListener('click', () => pickThing(grid.dataset.tiles, tile.dataset.id));
      return tile;
    }));
  }
  for (const [name, limit] of [['from', 'name'], ['to', 'name'], ['message', 'message'], ['ask', 'ask']]) {
    field[name].maxLength = Post.LIMIT[limit];
    field[name].dir = 'auto';
  }

  const value = name => Post.clean(field[name].value);
  const text = () => Post.TEXT[lang];
  const relationText = () => Post.RELATION_TEXT[lang][value('relation') || 'any'];
  const card = () => ({
    lang, relation: value('relation'), gender: value('gender'), from: value('from'), to: value('to'),
    message: value('message'), ask: value('ask'),
    likes: value('likes'), hates: value('hates'), photo: value('photo'),
  });

  /* ---------- Likes and dislikes ---------- */
  function pickThing(name, id) {
    const list = [...value(name)], other = name === 'likes' ? 'hates' : 'likes', adding = !list.includes(id);
    if (adding) list.push(id); else list.splice(list.indexOf(id), 1);
    field[name].value = list.join('');
    field[other].value = value(other).replace(id, '');
    $('setupError').textContent = '';
    showTiles();
    changed();
    // The last tap moves on by itself, after a moment to see it land
    if (adding && list.length === Post.PICKS) setTimeout(() => { if (step === name && value(name).length === Post.PICKS) show(NEXT[name]); }, 700);
  }

  function showTiles() {
    for (const tile of form.querySelectorAll('.tile')) {
      const name = tile.parentElement.dataset.tiles, { id } = tile.dataset, picked = value(name).includes(id);
      const locked = name === 'hates' && value('likes').includes(id);
      tile.setAttribute('aria-pressed', picked);
      tile.classList.toggle('is-locked', locked);
      tile.disabled = locked || (!picked && value(name).length >= Post.PICKS);      // four picked: the rest close
      tile.lastChild.textContent = Post.thing(id)[lang];
    }
    for (const el of form.querySelectorAll('[data-count]')) el.textContent = Post.fill(text().picked, 'm', { n: value(el.dataset.count).length, all: Post.PICKS });
  }

  /* ---------- The optional photo ---------- */
  let photosWork = false;
  fetch(Post.PHOTOS).then(r => { photosWork = r.status === 204; showPhoto(); }).catch(() => {});       // no server, no photos

  // Drawing it again makes it small and drops hidden details such as where it was taken
  async function shrink(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url;
      await img.decode();
      const scale = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * scale), height: Math.round(img.naturalHeight * scale) });
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      for (const quality of [.8, .6, .4]) {
        const blob = await new Promise(done => c.toBlob(done, 'image/jpeg', quality));
        if (blob && blob.size <= 390_000) return blob;
      }
      throw new Error('too big');
    } finally { URL.revokeObjectURL(url); }
  }

  let upload = 0;                                              // only the newest choice counts
  async function addPhoto(file) {
    const mine = ++upload;
    $('setupError').textContent = '';
    showPhoto(true);
    let id = '';
    try {
      const answer = await fetch(Post.PHOTOS, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: await shrink(file) });
      if (answer.ok) ({ id } = await answer.json());
    } catch { /* not a picture, or no connection */ }
    if (mine !== upload) return;
    if (Post.isPhoto(id)) field.photo.value = id; else $('setupError').textContent = text().errPhoto;
    changed();
    if (step === 'link') showLink(); else showPhoto();
  }

  function showPhoto(busy = false) {
    const id = value('photo');
    $('photoBox').hidden = !photosWork;
    $('photoBox').classList.toggle('is-busy', busy);
    $('photoLabel').textContent = busy ? text().photoBusy : text().addPhoto;
    $('photoPick').hidden = Boolean(id) && !busy;
    $('photoShown').hidden = !id || busy;
    if (id && !$('photoThumb').src.endsWith(id)) $('photoThumb').src = Post.photoUrl(id);
    $('photoThumb').alt = text().photoAlt;
    // Sending now would leave the photo behind
    for (const el of [$('sendInvite'), $('copyLink'), $('preview')]) el.inert = busy;
  }

  /* ---------- Suggestions ---------- */
  const LISTS = { message: 'messages', ask: 'asks' };
  const listFor = name => Post.readyLines({ lang, relation: value('relation') || 'any', gender: value('gender') }, LISTS[name]);
  const isSuggested = name => Object.values(Post.RELATION_TEXT).flatMap(Object.values)
    .some(r => r[LISTS[name]].some(line => [Post.fill(line, 'm'), Post.fill(line, 'f')].includes(value(name))));

  function suggest(name) {
    const list = listFor(name);
    field[name].value = list[(list.indexOf(value(name)) + 1) % list.length];
    $('setupError').textContent = '';
    changed();
  }

  // Ready-made words follow the relationship until somebody edits them
  function fillGaps() {
    for (const name of Object.keys(LISTS)) {
      const list = listFor(name);
      if (!value(name) || (isSuggested(name) && !list.includes(value(name)))) field[name].value = list[0];
    }
  }

  /* ---------- Checks: each returns [message, field to focus] or nothing ---------- */
  const checks = {
    who() {
      if (!value('from') || !value('to')) return ['errNames', value('from') ? field.to : field.from];
      if (!value('gender')) return ['errGender', field.gender[0]];
      if (!value('relation')) return ['errRelation', field.relation[0]];
    },
    likes: () => value('likes').length < Post.PICKS ? ['errPicks', form.querySelector('[data-tiles="likes"] .tile')] : null,
    hates: () => value('hates').length < Post.PICKS ? ['errPicks', form.querySelector('[data-tiles="hates"] .tile:enabled')] : null,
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
    if (value('likes') || step === 'likes' || step === 'hates') showTiles();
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

  let invite = '';                                             // the whole message, link included
  function showLink() {
    const made = card(), link = location.href.split('#')[0] + Post.toHash(made);
    invite = Post.toInvite(made, link);
    $('sendInvite').href = Post.whatsapp(invite);
    showPhoto();
    $('preview').href = $('linkBox').value = link;
    // The sender always sees what is about to be said in their name
    $('saysText').replaceChildren(...[made.message, made.ask]
      .map(line => Object.assign(document.createElement('span'), { textContent: line, dir: 'auto' })));
    $('shuffleBtn').hidden = !isSuggested('message');
    $('localNote').hidden = location.protocol !== 'file:' && !['localhost', '127.0.0.1'].includes(location.hostname);
  }

  function shuffle() {
    suggest('message');
    showLink();
  }

  // Keep a draft for this tab: phones often close a tab while its owner is in another app
  function changed() {
    try { sessionStorage.setItem(DRAFT, JSON.stringify([...new FormData(form)])); } catch { /* storage is off */ }
    hooks.onPicks?.(...(step === 'home' ? ['', ''] : [value('likes'), value('hates')]));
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

  /* options: onStep(line), onPicks(likes, hates), onPlay(), best(), target (score to beat), names, broken */
  function start(options) {
    hooks = options;
    if (options.names) { form.reset(); field.likes.value = field.hates.value = field.photo.value = ''; field.from.value = options.names.from; field.to.value = options.names.to; } else restore();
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
  $('customizeBtn').addEventListener('click', () => show('message'));
  for (const button of form.querySelectorAll('[data-suggest]')) button.addEventListener('click', () => suggest(button.dataset.suggest));
  $('photoInput').addEventListener('change', e => { const [file] = e.target.files; e.target.value = ''; if (file) addPhoto(file); });
  $('photoRemove').addEventListener('click', () => { field.photo.value = ''; changed(); showLink(); });
  $('linkBox').addEventListener('focus', e => e.target.select());
  $('copyLink').addEventListener('click', async e => {
    const button = e.currentTarget;
    if (await Post.copy(invite)) button.textContent = text().copied;
    else { $('linkBox').focus(); return; }
    setTimeout(() => { button.textContent = text().copyLink; }, 1600);
  });

  return { start, close, translate };
})();
