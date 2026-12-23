(() => {
  'use strict';

  /* =====================================================================
     1. The card: read from the link. Without one, the home screen opens.
        From there people play straight away (solo) or make a card.
        All words live in content.js, the form lives in setup.js.
     ===================================================================== */
  let card = Post.fromHash(location.hash);
  const challenge = Post.fromChallenge(location.hash);
  let lang = (card || challenge)?.lang || 'ar';
  const words = () => Post.words(lang, card ? card.relation : 'any');
  const tell = (line, values) => Post.fill(line, card?.gender, { from: card?.from, ...values });

  /* =====================================================================
     2. Constants and helpers
     ===================================================================== */
  const COLOR = {
    ink: '#161d42', cream: '#fff7ea', beak: '#f58a2c', blush: '#f6a5a0',
    berry: '#c41e3f', lamp: '#ffc154', ice: '#9fd0f2', pine: '#14524a',
  };
  // Opening line of Beethoven's "Ode to Joy" (1824). Every catch plays the next note.
  const NOTE = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
  const MELODY = ['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D', 'C', 'C', 'D', 'E', 'E', 'D', 'D'];
  const BEATS  = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, .5, 2.5];
  const GOAL = 17;                     // ornaments and things on a finished tree

  // Positions on the tree: [side from -1 to 1, height from 0 (top) to 1 (bottom)]
  const THING_SLOTS = [[0, .42], [-.34, .68], [.36, .7], [0, .2], [0, .57], [0, .93], [-.86, .95], [.86, .96]];
  const ORNAMENT_SLOTS = [[-.5, .33], [.55, .38], [-.7, .5], [.7, .54], [-.8, .7], [.82, .72], [0, .78], [-.52, .86], [.5, .88]];
  const SLIPPER_SLOTS = [[.32, .5], [-.4, .82], [.15, .3], [-.3, .5], [.6, .8], [.2, .9]];
  const LIVES = 3, BEST = 'penguin-best';
  const STREAK = 5;                                 // catches in a row that earn the sunglasses
  const GARLANDS = [.29, .455, .62, .785, .95];     // just above the edge of each branch tier

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const $ = id => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffled = list => {
    for (let i = list.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
    return list;
  };
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const follow = (from, to, speed, dt) => lerp(from, to, 1 - Math.exp(-speed * dt));

  const scene = $('scene'), ctx = scene.getContext('2d');
  const frost = $('frost'), fctx = frost.getContext('2d');

  /* =====================================================================
     3. State
     ===================================================================== */
  let W = 0, H = 0, dpr = 1, unit = 1;
  let phase = 'frost';                 // setup, then: frost > play > star > finale > done, or solo: play > over
  let time = 0, wind = 0, tilt = 0;
  let ground = 0, groundGoal = 0;      // y of the snow line
  let skyArt, orbArt, landArt, treeArt, crystalArt;
  // Day or night: the player's last choice, otherwise whatever their device uses
  const MODE = 'penguin-mode', prefersDark = matchMedia('(prefers-color-scheme: dark)');
  const savedMode = () => { try { return localStorage.getItem(MODE); } catch { return null; } };
  let mode = savedMode() || (prefersDark.matches ? 'dark' : 'light');
  const lookOf = w => ({ ...w, ...w[mode] });
  let world = WORLDS[0], view = lookOf(world);
  let formLine = '';                         // what the penguin says about the form on screen
  let leaving = null;                        // the scenery being faded out: { ground, sky, orb, land, left }
  let flash = 0, nextFlash = 4;              // lightning
  let tree, hero, mate, star;
  let snow = [], items = [], flying = [], hung = [], bits = [], drips = [];
  let caught = 0, spawnIn = 0, spawned = 0, lastX = 0, slippers = 0, dodges = 0;
  let streak = 0, things = [];         // things: what the sender likes or not, in falling order: { id, liked, right }
  let decided = 0;                     // how many of them were caught or dodged so far
  let solo = null;                     // quick play: { score, lives, pace }
  let wiped = new Set(), wipeCols = 12, wipeRows = 12;
  let paused = false, countdown = 0;         // countdown: 3, 2, 1 while a paused game is about to go on
  let bubbleTimer = 0, clearing = false;     // clearing: empty the sky after this frame
  const pointer = { x: -999, y: -999, vx: 0, seen: false };

  /* =====================================================================
     4. Sound (synthesised, no audio files)
     ===================================================================== */
  const sound = {
    ac: null, on: true,
    unlock() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ac ??= new AC();
      if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
    },
    tone(freq, { at = 0, length = 1, volume = .16, type = 'sine', slideTo } = {}) {
      if (!this.on || !this.ac || this.ac.state !== 'running') return;
      const start = this.ac.currentTime + at;
      const osc = this.ac.createOscillator(), gain = this.ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + length);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, start + length);
      osc.connect(gain).connect(this.ac.destination);
      osc.start(start); osc.stop(start + length + .05);
    },
    bell(freq, at = 0) {
      this.tone(freq, { at, length: 1.3 });
      this.tone(freq * 2.76, { at, length: .5, volume: .05 });
      this.tone(freq * 5.4, { at, length: .2, volume: .025 });
    },
    slipper(){ this.tone(300, { length: .3, slideTo: 90, type: 'triangle', volume: .2 }); },
    right()  { [1, 1.25, 1.5, 2].forEach((m, i) => this.bell(NOTE.C * m, i * .08)); },
    hit()    { this.tone(180, { length: .16, slideTo: 60, type: 'square', volume: .12 }); this.tone(900, { length: .07, volume: .08, type: 'triangle' }); },
    over()   { [NOTE.G, NOTE.E, NOTE.D, NOTE.C / 2].forEach((f, i) => this.bell(f, i * .17)); },
    freeze() { [1900, 2500, 3300].forEach((f, i) => this.tone(f, { at: i * .05, length: .35, volume: .05 })); },
    crack()  { [900, 2100, 3700, 2900].forEach((f, i) => this.tone(f, { at: i * .02, length: .1, volume: .07, type: 'square' })); },
    song() {
      let at = .1;
      MELODY.forEach((n, i) => {
        this.bell(NOTE[n], at);
        if (BEATS[i] >= 1.5) this.bell(NOTE[n] / 2, at);
        at += BEATS[i] * .27;
      });
    },
  };
  const buzz = ms => { if (navigator.vibrate) try { navigator.vibrate(ms); } catch { /* not allowed */ } };

  /* =====================================================================
     5. Layout and pre-rendered art
     ===================================================================== */
  const makeCanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  const onSheet = () => ['setup', 'finale', 'done', 'over'].includes(phase);     // the scene sits above a card
  const sceneryLeft = goal => Math.max(50 * unit, W / 2 - Math.min(goal * .8, W * 1.04) * .42);
  const treeHeight = () => onSheet()
    ? Math.min(ground * .8, W * 1.04)
    : Math.min(H * .58, W * 1.02);
  const playZone = () => { const half = Math.min(W, 760) / 2 - 50 * unit; return [W / 2 - half, W / 2 + half]; };
  const groundAt = x => ground - Math.sin((x / W) * Math.PI) * 14 * unit + Math.sin(x / W * 9) * 3 * unit;

  function layout() {
    const newW = innerWidth, newH = innerHeight;
    // Mobile browsers resize when the address bar or the keyboard moves: ignore those
    if (newW === W && Math.abs(newH - H) < 120 && phase === 'frost') return;
    if (newW === W && phase === 'setup' && document.activeElement?.matches('input, textarea')) return;
    W = newW; H = newH;
    dpr = Math.min(devicePixelRatio || 1, 2);
    unit = clamp(Math.min(W, H * .62) / 390, .62, 1.5);
    for (const c of [scene, frost]) { c.width = W * dpr; c.height = H * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    paintWorld();
    crystalArt = paintCrystal(64);
    setGroundGoal();
    ground = groundGoal;
    if (tree) { tree.h = treeHeight(); hero.x = hero.goal = onSheet() && phase !== 'done' ? sceneryLeft(groundGoal) : clamp(hero.x, 0, W); }
    makeSnow();
    if (phase === 'frost') paintFrost();
  }

  function setGroundGoal() {
    const sheet = [$('setup'), $('finale'), $('over')].find(el => !el.hidden);
    groundGoal = sheet ? Math.max(H * (sheet.id === 'setup' ? .29 : .34), H - sheet.offsetHeight - 16 * unit) : H * GROUND;
  }

  const GROUND = .84, HORIZON = .76;     // share of screen height while playing

  function paintWorld() {
    skyArt = paintSky(); orbArt = paintOrb(); landArt = paintLand();
    treeArt = paintTree(clamp(Math.min(H * .62, W * 1.04) * dpr, 300, 1300));
  }

  // Fades from the scenery on screen to another world, or to the other look of the same one
  function changeScenery(nextWorld, nextMode) {
    leaving = { ground: view.ground, sky: skyArt, orb: orbArt, land: landArt, left: 1 };
    world = nextWorld; mode = nextMode;
    view = lookOf(world);
    paintWorld();
    showMode();
  }

  function showMode() {
    document.documentElement.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]').content = view.sky[0];
  }

  /* ---------- The moon or the sun swings on a cord: a tap or a pull switches night and day ---------- */
  // x, y: how far it was pulled from its place.  swing, beat: size (radians) and progress of the swinging
  // held: { id, x, y, fromX, fromY, moved, done } while a finger has it
  const pull = { x: 0, y: 0, vx: 0, vy: 0, swing: 0, beat: 0, held: null, used: false };
  const CORD = () => [W * .2, H * .19];                        // where the cord hangs from, and how long it is

  function orbAt() {
    const [x, length] = CORD(), angle = pull.swing * Math.sin(pull.beat);
    return [x + Math.sin(angle) * length + pull.x, Math.cos(angle) * length + pull.y];
  }

  // Low sheets lift the pyramids  // Low sheets lift the pyramids in front of it, and the frost hides it
  function onOrb(e) {
    const [x, y] = orbAt();
    return phase !== 'frost' && CORD()[1] < ground - H * .15 && Math.hypot(e.clientX - x, e.clientY - y) < Math.max(36, orbArt.r * 1.4);
  }

  function grabOrb(e) {
    const [x, y] = orbAt(), [homeX, homeY] = CORD();
    Object.assign(pull, { x: x - homeX, y: y - homeY, vx: 0, vy: 0, swing: 0 });      // the hand stops the swinging
    pull.held = { id: e.pointerId, x: e.clientX, y: e.clientY, fromX: pull.x, fromY: pull.y, moved: 0 };
  }

  function dragOrb(e) {
    const { held } = pull;
    if (e.pointerId !== held.id || held.done) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    held.moved = Math.max(held.moved, Math.hypot(dx, dy));
    pull.x = held.fromX + clamp(dx * .35, -30 * unit, 30 * unit);
    pull.y = held.fromY + (dy > 0 ? dy : dy * .2);
    if (dy > 70 * unit) { held.done = true; flipMode(); }        // click! it jumps back up, and the finger does nothing until lifted
  }

  function dropOrb(e) {
    if (e.pointerId !== pull.held.id) return;
    const tapped = e.type === 'pointerup' && pull.held.moved < 8;
    pull.held = null;
    // While playing only a real pull counts, a tap could be a finger looking for the penguin
    if (tapped && phase !== 'play') { pull.vy = 420 * unit; flipMode(); }
  }

  function updateOrb(dt) {
    if (pull.held && !pull.held.done) return;
    // Wide swings invite the first touch, then it only sways
    const wide = calm ? 0 : phase === 'play' ? .08 : pull.used ? .12 : .25;
    pull.swing = follow(pull.swing, wide, 1.2, dt);
    pull.beat += dt * 2.7;
    for (const [at, v] of [['x', 'vx'], ['y', 'vy']]) {
      pull[v] += (-170 * pull[at] - 9 * pull[v]) * dt;
      pull[at] += pull[v] * dt;
    }
  }

  function drawOrb({ art, half, r }) {
    const [x0] = CORD(), [x, y] = orbAt(), angle = Math.atan2(x - x0, y);
    ctx.strokeStyle = mode === 'dark' ? 'rgb(255 243 214 / .45)' : 'rgb(255 255 255 / .75)'; ctx.lineWidth = 1.6 * unit;
    ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x - Math.sin(angle) * r, y - Math.cos(angle) * r); ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-angle);
    ctx.drawImage(art, -half, -half, half * 2, half * 2);
    ctx.restore();
  }

  function flipMode() {
    pull.used = true;
    setMode(mode === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem(MODE, mode); } catch { /* storage is off */ }
    sound.crack(); buzz(20);
    if (phase === 'setup' || phase === 'over' || (phase === 'play' && !hero.frozen && !items.some(it => it.kind === 'thing'))) {
      say(mode === 'dark' ? 'nightLines' : 'dayLines', 1500);
      if (phase === 'setup') { clearTimeout(pull.timer); pull.timer = setTimeout(() => { if (phase === 'setup') speak(formLine, 60000); }, 1500); }
    }
  }

  function paintSky() {
    const c = makeCanvas(W * dpr, H * dpr), g = c.getContext('2d');
    g.scale(dpr, dpr);
    const horizon = H * HORIZON;

    const sky = g.createLinearGradient(0, 0, 0, horizon);
    [0, .45, .78, 1].forEach((at, i) => sky.addColorStop(at, view.sky[i]));
    g.fillStyle = sky; g.fillRect(0, 0, W, H);

    for (let i = 0; i < W * H / 5200 * view.stars; i++) {
      const y = Math.random() ** 1.6 * horizon * .7;
      g.fillStyle = `rgb(255 255 255 / ${rand(.25, .9) * (1 - y / horizon)})`;
      g.beginPath(); g.arc(rand(0, W), y, rand(.5, 1.5), 0, TAU); g.fill();
    }

    if (view.aurora) paintAurora(g, horizon);
    if (view.clouds) paintClouds(g);
    if (view.orb === 'earth') paintRingedPlanet(g);
    return c;
  }

  // The moon, sun or earth is its own picture, because it hangs on a cord and can be pulled
  function paintOrb() {
    const r = { moon: 25, sun: 34, earth: 40 }[view.orb] * unit, half = r * (view.orb === 'moon' ? 1.1 : view.orb === 'sun' ? 5 : 2);
    const c = makeCanvas(half * 2 * dpr, half * 2 * dpr), g = c.getContext('2d');
    g.scale(dpr, dpr); g.translate(half, half);
    ({ moon: paintMoon, sun: paintSun, earth: paintEarth })[view.orb](g, r);
    return { art: c, half, r };
  }

  function paintMoon(g, r) {
    g.fillStyle = '#fff3d6';
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.arc(r * .5, -r * .2, r * .92, 0, TAU); g.fill();
  }

  // Curtains of light: thin vertical strokes that follow a wave
  function paintAurora(g, horizon) {
    g.save(); if (mode === 'dark') g.globalCompositeOperation = 'screen';
    view.aurora.forEach((color, k) => {
      const base = horizon * (.42 + k * .13), shift = rand(0, TAU);
      for (let x = -4; x < W + 4; x += 3) {
        const y = base + Math.sin(x / W * 5 + shift) * H * .06 + Math.sin(x / W * 13 + shift * 2) * H * .02;
        const tall = H * (.2 + .09 * Math.sin(x / W * 21 + shift));
        const beam = g.createLinearGradient(0, y - tall, 0, y);
        beam.addColorStop(0, `${color}00`); beam.addColorStop(.8, `${color}66`); beam.addColorStop(1, `${color}00`);
        g.fillStyle = beam; g.fillRect(x, y - tall, 3.500, tall);
      }
    });
    g.restore();
  }

  function paintClouds(g) {
    g.fillStyle = view.clouds;
    for (let i = 0; i < 16; i++) {
      const x = rand(-.1, 1.1) * W, y = rand(-.02, .24) * H, r = rand(34, 74) * unit;
      g.globalAlpha = rand(.35, .75);
      g.beginPath();
      for (const [dx, dy, s] of [[0, 0, 1], [-1, .25, .7], [1, .2, .75], [-1.8, .4, .45], [1.8, .4, .5]]) { g.moveTo(x + dx * r + r * s, y + dy * r); g.arc(x + dx * r, y + dy * r, r * s, 0, TAU); }
      g.fill();
    }
    g.globalAlpha = 1;
  }

  function paintSun(g, r) {
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, r * 5);
    glow.addColorStop(0, 'rgb(255 244 200 / .9)'); glow.addColorStop(.2, 'rgb(255 236 170 / .5)'); glow.addColorStop(1, 'rgb(255 236 170 / 0)');
    g.fillStyle = glow; g.fillRect(-r * 5, -r * 5, r * 10, r * 10);
    g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  }

  function paintEarth(g, r) {
    g.shadowColor = '#6fc3ff'; g.shadowBlur = 40 * dpr;
    g.fillStyle = '#2f7fd6'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.shadowBlur = 0; g.clip();
    g.fillStyle = '#4fae62';
    for (const [dx, dy, a, b] of [[-.35, -.3, .42, .3], [-.1, .35, .28, .42], [.55, .05, .3, .5]]) { g.beginPath(); g.ellipse(dx * r, dy * r, a * r, b * r, .4, 0, TAU); g.fill(); }
    g.fillStyle = 'rgb(4 3 15 / .45)'; g.beginPath(); g.arc(r * .5, r * .35, r * 1.15, 0, TAU); g.arc(-r * .25, -r * .2, r * 1.15, 0, TAU, true); g.fill();
  }

  function paintRingedPlanet(g) {
    const x = W * .84, y = H * .3, r = 17 * unit;
    g.fillStyle = '#e8a15a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.strokeStyle = '#f7d9a6'; g.lineWidth = 3 * unit; g.beginPath(); g.ellipse(x, y, r * 1.9, r * .5, -.35, -.3, Math.PI + .3); g.stroke();
  }

  // Alexandria: a rough sea and the Qaitbay citadel
  function paintSea(g, horizon) {
    const top = H * .6;
    const sea = g.createLinearGradient(0, top, 0, H * .86);
    sea.addColorStop(0, view.sea[0]); sea.addColorStop(1, view.sea[1]);
    g.fillStyle = sea; g.fillRect(0, top, W, H - top);

    const s = Math.min(W, 700) / 390, x = W * .5 - 150 * s, y = top + 10 * s;
    const block = (bx, by, w, h, color) => {
      g.fillStyle = color; g.fillRect(x + bx * s, y - (by + h) * s, w * s, h * s);
      for (let i = 0; i < w / 8 - .5; i++) g.fillRect(x + (bx + i * 8) * s, y - (by + h + 4) * s, 4.500 * s, 4.500 * s);
    };
    g.fillStyle = '#59636a'; g.beginPath(); g.ellipse(x + 55 * s, y + 2 * s, 96 * s, 11 * s, 0, 0, TAU); g.fill();
    block(-18, 0, 146, 22, '#b9ab8e'); block(16, 22, 80, 40, '#d2c4a3');
    block(8, 0, 18, 72, '#c4b594'); block(88, 0, 18, 72, '#a89a7c'); block(42, 62, 26, 14, '#c4b594');
    g.fillStyle = '#4e4a44';
    g.beginPath(); g.roundRect(x + 48 * s, y - 20 * s, 15 * s, 20 * s, [8 * s, 8 * s, 0, 0]); g.fill();
    for (const wx of [32, 53, 74]) g.fillRect(x + wx * s, y - 48 * s, 5 * s, 9 * s);

    g.lineCap = 'round';
    for (let i = 0; i < 46; i++) {
      const t = Math.random(), wy = lerp(top + 16 * unit, H * .84, t), w = lerp(8, 40, t) * unit, wx = rand(0, W);
      g.strokeStyle = `rgb(235 250 252 / ${rand(.25, .7)})`; g.lineWidth = lerp(1, 3, t) * unit;
      g.beginPath(); g.moveTo(wx - w, wy); g.quadraticCurveTo(wx - w / 2, wy - w * .3, wx, wy); g.quadraticCurveTo(wx + w / 2, wy - w * .3, wx + w, wy); g.stroke();
    }
  }

  function paintLand() {
    const c = makeCanvas(W * dpr, H * dpr), g = c.getContext('2d');
    g.scale(dpr, dpr);
    const horizon = H * HORIZON;

    // Snow-capped pyramids of Giza
    const base = Math.min(W, 900, H * 1.3);
    const pyramid = (cx, w, lit, shade) => {
      const h = w * .6, y = horizon + 6, top = y - h;
      const face = (dir, color) => {
        g.fillStyle = color; g.beginPath();
        g.moveTo(cx + w * .06, top); g.lineTo(cx + dir * w / 2, y); g.lineTo(cx + w * .16, y); g.fill();
      };
      face(-1, lit); face(1, shade);
      g.strokeStyle = 'rgb(92 62 110 / .22)'; g.lineWidth = Math.max(1, w * .004);
      const courses = Math.round(w / 15);
      for (let i = 2; i < courses; i++) {
        const t = i / courses, cy = lerp(top, y, t);
        g.beginPath();
        g.moveTo(lerp(cx + w * .06, cx - w / 2, t), cy);
        g.lineTo(lerp(cx + w * .06, cx + w * .16, t), cy);
        g.lineTo(lerp(cx + w * .06, cx + w / 2, t), cy);
        g.stroke();
      }
      // Ragged snow cap, following each face
      const at = (edge, t) => [lerp(cx + w * .06, edge, t), lerp(top, y, t)];
      const cap = (edge, color, depths) => {
        g.fillStyle = color; g.beginPath(); g.moveTo(cx + w * .06, top);
        depths.forEach((d, i) => {
          const a = at(edge, d), b = at(cx + w * .16, d), k = i / (depths.length - 1);
          g.lineTo(lerp(a[0], b[0], k), a[1]);
        });
        g.fill();
      };
      if (!view.caps) return;
      cap(cx - w / 2, view.caps[0], [.3, .25, .33, .24, .34, .27, .32]);
      cap(cx + w / 2, view.caps[1], [.26, .32, .24, .34, .26, .33, .29]);
    };
    if (view.land === 'sea') paintSea(g, horizon);
    else {
      pyramid(W / 2 + base * .43, base * .4, ...view.pyramids);
      pyramid(W / 2 - base * .36, base * .6, ...view.pyramids);
      pyramid(W / 2 + base * .22, base * .22, ...view.pyramids);
    }

    // Rolling snow, sand or waves behind the tree
    [[view.hills[0], .75, 12, 1.5, .4], [view.hills[1], .79, 14, 1.1, 2.4]].forEach(([color, at, amp, freq, shift]) => {
      g.fillStyle = color; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, H * at + Math.sin(x / W * Math.PI * 2 * freq + shift) * amp * unit);
      g.lineTo(W, H); g.fill();
    });

    // Palm trees that did not expect the weather
    const palm = (x, y, s) => {
      g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
      g.strokeStyle = view.palms[0]; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -34, 3, -66); g.stroke();
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + i / 8 * Math.PI, dx = Math.cos(a) * 31, dy = Math.sin(a) * 15;
        g.strokeStyle = view.palms[1]; g.lineWidth = 4;
        g.beginPath(); g.moveTo(3, -66); g.quadraticCurveTo(3 + dx * .6, -74 + dy * 1.5, 3 + dx, -55 + dy * .5); g.stroke();
        g.strokeStyle = view.palms[2]; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(3 + dx * .12, -69 + dy * .3); g.quadraticCurveTo(3 + dx * .55, -76 + dy * 1.4, 3 + dx * .8, -63 + dy * .8); g.stroke();
      }
      g.restore();
    };
    if (view.craters) {
      g.fillStyle = 'rgb(40 30 80 / .28)';
      for (let i = 0; i < 12; i++) { const r = rand(6, 20) * unit; g.beginPath(); g.ellipse(rand(0, W), H * rand(.79, .85), r, r * .3, 0, 0, TAU); g.fill(); }
    }
    if (!view.palms) return c;
    palm(W / 2 - base * .44, H * .775, .8 * unit);
    palm(W / 2 - base * .36, H * .79, 1.05 * unit);
    palm(W / 2 + base * .42, H * .785, .95 * unit);
    return c;
  }

  // Foliage half-width as a share of tree height, at v = 0 (top) .. 1 (bottom)
  const halfWidth = v => .035 + .34 * v;
  const foliageY = v => .04 + .85 * v;

  function paintTree(h) {
    const w = h * .92, cx = w / 2;
    const c = makeCanvas(w, h), g = c.getContext('2d');
    g.lineCap = g.lineJoin = 'round';

    g.fillStyle = '#6b4128';
    g.fillRect(cx - h * .032, h * .84, h * .064, h * .16);
    g.fillStyle = '#4d2d1c';
    g.fillRect(cx + h * .006, h * .84, h * .026, h * .16);

    const TIERS = 6;
    for (let i = TIERS - 1; i >= 0; i--) {
      const v0 = Math.max(0, i / TIERS - .06), v1 = (i + 1) / TIERS;
      const top = foliageY(v0) * h, bottom = foliageY(v1) * h - h * .02;
      const wide = (halfWidth(v1) + .025) * h, narrow = i ? wide * .3 : 1;
      const lobes = 3 + i, edge = [];
      for (let k = 0; k <= lobes; k++) {
        const t = k / lobes;
        edge.push([cx - wide + wide * 2 * t, bottom + Math.sin(t * Math.PI) * h * .035]);
      }
      const side = dir => [cx + dir * wide * .42, bottom - (bottom - top) * .3];

      const shape = new Path2D();
      shape.moveTo(cx - narrow, top);
      shape.quadraticCurveTo(...side(-1), ...edge[0]);
      for (let k = 1; k <= lobes; k++) {
        const [ax, ay] = edge[k - 1], [bx, by] = edge[k];
        shape.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + h * .034, bx, by);
      }
      shape.quadraticCurveTo(...side(1), cx + narrow, top);
      shape.closePath();

      g.save();
      g.shadowColor = 'rgb(3 28 34 / .55)'; g.shadowBlur = h * .02; g.shadowOffsetY = h * .012;
      const fill = g.createLinearGradient(0, top, 0, bottom + h * .04);
      fill.addColorStop(0, view.tree[0]); fill.addColorStop(1, view.tree[1]);
      g.fillStyle = fill; g.fill(shape);
      g.restore();

      // Needles
      g.save(); g.clip(shape);
      g.lineWidth = h * .0035;
      for (let n = 0; n < 90 + i * 60; n++) {
        const x = rand(cx - wide, cx + wide), y = rand(top, bottom + h * .05);
        const lean = (x - cx) / wide, len = h * rand(.014, .03);
        g.strokeStyle = pick(world === WORLDS[0] && mode === 'light' ? ['rgb(8 56 54 / .6)', 'rgb(66 158 122 / .55)', 'rgb(120 198 150 / .35)'] : [`${view.tree[0]}99`, `${view.tree[1]}99`, `${view.tree[2]}55`]);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + lean * len * 1.2, y + len); g.stroke();
      }
      g.restore();

      // Snow resting on the branch tips
      g.strokeStyle = view.tree[2];
      for (let k = 1; k <= lobes; k++) {
        const [ax, ay] = edge[k - 1], [bx, by] = edge[k];
        const a = rand(.14, .3), b = rand(.68, .88);
        g.lineWidth = h * rand(.011, .018);
        g.beginPath();
        g.moveTo(lerp(ax, bx, a), lerp(ay, by, a) + h * .002);
        g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + h * .012, lerp(ax, bx, b), lerp(ay, by, b) + h * .002);
        g.stroke();
      }
    }
    return c;
  }

  function paintCrystal(size) {
    const c = makeCanvas(size, size), g = c.getContext('2d');
    g.translate(size / 2, size / 2); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = size * .055;
    for (let i = 0; i < 6; i++) {
      g.rotate(TAU / 6);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -size * .43);
      for (const [y, l] of [[.18, .1], [.3, .12]]) {
        g.moveTo(-size * l, -size * (y + l * .8)); g.lineTo(0, -size * y); g.lineTo(size * l, -size * (y + l * .8));
      }
      g.stroke();
    }
    return c;
  }

  function makeSnow() {
    const count = Math.round(clamp(W * H / 5200, 60, 190) * (calm ? .4 : 1));
    snow = Array.from({ length: count }, (_, i) => {
      const depth = rand(.3, 1);
      return { x: rand(0, W), y: rand(-H, H), vx: 0, vy: 0, depth, crystal: i % 7 === 0, spin: rand(0, TAU), sway: rand(0, TAU) };
    });
  }

  /* =====================================================================
     6. Frosted window: painted once, then erased by hand
     ===================================================================== */
  function paintFrost() {
    const g = fctx;
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    const glass = g.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, Math.hypot(W, H) / 2);
    glass.addColorStop(0, mode === 'dark' ? 'rgb(120 146 200 / .94)' : 'rgb(214 231 246 / .95)');
    glass.addColorStop(1, mode === 'dark' ? 'rgb(150 174 218 / .99)' : 'rgb(236 246 253 / .99)');
    g.fillStyle = glass; g.fillRect(0, 0, W, H);

    g.lineCap = 'round';
    const fern = (x, y, angle, length, level) => {
      const steps = 9, step = length / steps, bend = rand(-.07, .07);
      for (let i = 0; i < steps; i++) {
        const nx = x + Math.cos(angle) * step, ny = y + Math.sin(angle) * step;
        g.strokeStyle = `rgb(255 255 255 / ${.85 - i * .06})`;
        g.lineWidth = Math.max(.6, (3 - level) * 1.1 * (1 - i / steps));
        g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        if (level < 2 && i > 0) for (const s of [-1, 1]) fern(nx, ny, angle + s * rand(.75, 1), length * .36 * (1 - i / steps), level + 1);
        x = nx; y = ny; angle += bend;
      }
    };
    const count = Math.round(clamp((W + H) / 58, 18, 40));
    for (let i = 0; i < count; i++) {
      const p = i / count * 2 * (W + H), reach = Math.min(W, H) * rand(.2, .46);
      let x, y, toCenter;
      if (p < W) [x, y] = [p, 0];
      else if (p < W + H) [x, y] = [W, p - W];
      else if (p < 2 * W + H) [x, y] = [2 * W + H - p, H];
      else [x, y] = [0, 2 * (W + H) - p];
      toCenter = Math.atan2(H * .5 - y, W / 2 - x);
      fern(x, y, toCenter + rand(-.6, .6), reach, 0);
    }

    // Their name is "written with a finger": letters are holes in the frost
    g.globalCompositeOperation = 'destination-out';
    let size = Math.min(W * .26, H * .18, 170);
    const setFont = () => { g.font = `500 ${size}px "Baloo Bhaijaan 2", sans-serif`; };
    setFont();
    size *= Math.min(1, W * .82 / g.measureText(card.to).width); setFont();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = lang === 'ar' ? 'rtl' : 'ltr';
    g.fillStyle = '#000';
    g.fillText(card.to, W / 2, H * .22);

    drips = Array.from({ length: 5 }, () => ({ x: W / 2 + rand(-.3, .3) * Math.min(W, size * 4), y: H * .22 + size * .1, v: rand(20, 50), left: rand(40, 110), w: rand(2, 4) }));
    wipeCols = 14; wipeRows = Math.max(6, Math.round(14 * H / W)); wiped = new Set();
  }

  function wipe(x0, y0, x1, y1) {
    const brush = clamp(Math.min(W, H) * .19, 62, 130);
    fctx.globalCompositeOperation = 'destination-out';
    for (const [grow, alpha] of [[1.35, .25], [1.15, .5], [.95, 1]]) {
      fctx.strokeStyle = `rgb(0 0 0 / ${alpha})`; fctx.lineWidth = brush * grow; fctx.lineCap = 'round';
      fctx.beginPath(); fctx.moveTo(x0, y0); fctx.lineTo(x1, y1 + .01); fctx.stroke();
    }
    if (Math.random() < .12) drips.push({ x: x1 + rand(-.4, .4) * brush, y: y1 + brush * .35, v: rand(40, 110), left: rand(40, 190), w: rand(2, 5) });

    const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 20) + 1;
    for (let s = 0; s <= steps; s++) {
      const x = lerp(x0, x1, s / steps), y = lerp(y0, y1, s / steps);
      for (const [dx, dy] of [[0, 0], [-.35, 0], [.35, 0], [0, -.35], [0, .35]]) {
        const col = Math.floor((x + dx * brush) / W * wipeCols), row = Math.floor((y + dy * brush) / H * wipeRows);
        if (col >= 0 && row >= 0 && col < wipeCols && row < wipeRows) wiped.add(row * wipeCols + col);
      }
    }
    if (wiped.size / (wipeCols * wipeRows) > .42) melt();
  }

  function updateDrips(dt) {
    fctx.globalCompositeOperation = 'destination-out';
    fctx.fillStyle = '#000';
    drips = drips.filter(d => {
      const move = Math.min(d.left, d.v * dt);
      fctx.beginPath(); fctx.arc(d.x, d.y, d.w, 0, TAU); fctx.fill();
      fctx.fillRect(d.x - d.w * .6, d.y, d.w * 1.2, move);
      d.y += move; d.left -= move;
      return d.left > .5 && d.y < H;
    });
  }

  function melt() {
    if (phase !== 'frost') return;
    phase = 'play';
    frost.classList.add('is-melting');
    $('intro').classList.add('is-leaving');
    setTimeout(() => { $('intro').hidden = true; frost.hidden = true; }, 900);
    $('garland').classList.add('is-on');
    hero.goal = W / 2;
    spawnIn = 3.4;
    say('hello', 1900);
    setTimeout(() => phase === 'play' && caught === 0 && say('how', 3200), 2100);
  }

  /* =====================================================================
     7. Game rules
     ===================================================================== */
  function reset(first = card ? 'frost' : 'setup') {
    phase = first;
    caught = 0; spawned = 0; slippers = 0; dodges = 0; decided = 0; streak = 0; solo = null;
    things = card ? shuffled([...[...card.likes].map(id => ({ id, liked: true })), ...[...card.hates].map(id => ({ id, liked: false }))]) : [];
    leaving = null; flash = 0;
    if (world !== WORLDS[0]) { world = WORLDS[0]; view = lookOf(world); paintWorld(); showMode(); }
    items = []; flying = []; hung = []; bits = [];
    tree = { h: 0, sway: 0, swayV: 0, lit: 0 };
    hero = { x: W / 2, goal: W / 2, vx: 0, lean: 0, hop: 0, close: card ? 1 : 0, frozen: 0, cracks: 0, shake: 0, crate: 0, slide: 0, cool: 0, mail: 1, scarf: COLOR.berry };
    mate = null;
    star = { x: 0, y: 0, t: 0, on: false };

    const no = $('noBtn');
    no.className = 'btn btn--no'; no.hidden = false; no.style.transform = '';
    $('choices').append(no);
    $('yesBtn').style.removeProperty('--grow');
    $('finale').hidden = true; $('finale').classList.remove('is-on');
    $('ask').hidden = false; $('after').hidden = true;
    $('starBtn').hidden = true;
    $('over').hidden = true; $('hud').hidden = true; $('garland').hidden = false;
    $('setup').hidden = phase !== 'setup';
    $('intro').hidden = !card; $('intro').classList.remove('is-leaving');
    $('garland').classList.remove('is-on');
    frost.hidden = !card; frost.classList.remove('is-melting');

    applyLanguage();
    setGroundGoal(); ground = groundGoal; tree.h = treeHeight();
    if (card) paintFrost();
    else hero.x = hero.goal = phase === 'setup' ? sceneryLeft(groundGoal) : W / 2;
  }

  // The things to judge are spread between the ornaments, one at a time
  const ornaments = () => caught - decided;
  const ornamentsLeft = () => solo ? Infinity : GOAL - things.length - ornaments();
  const thingDue = () => decided < things.length && ornaments() >= Math.round((decided + 1) * (GOAL - things.length) / (things.length + 1));

  function spawn() {
    const [left, right] = playZone();
    const falling = items.find(it => it.kind === 'thing');
    if (falling && falling.y > H * .22) return;          // leave room to decide
    let kind = 'good';
    const roll = Math.random();
    if (thingDue() && !falling && !hero.frozen) kind = 'thing';
    else if (ornamentsLeft() <= 0) return;
    else if (spawned === 3) kind = 'slipper';            // guarantee the joke early
    else if (spawned > 4 && !falling && roll < (solo ? .12 : .2)) kind = 'icicle';
    else if (spawned > 4 && roll < (solo ? .12 + Math.min(.26, .14 + caught * .002) : .35)) kind = 'slipper';
    spawned++;
    const next = kind === 'thing' ? things[decided] : null;
    if (next) { if (decided < 2) say('thingHow', 3200); else say('thing', 2600, undefined, named(next)); }

    const reach = (right - left) * .55;
    let x = clamp(rand(lastX - reach, lastX + reach), left, right);
    if (kind === 'icicle' || (solo && kind === 'slipper' && roll < .22)) x = clamp(hero.x + rand(-60, 60) * unit, left, right);
    else lastX = x;

    items.push({
      kind, x, y: kind === 'icicle' ? 0 : -40, r: (next ? 27 : 17) * unit, look: next ? { shape: 'thing', id: next.id } : makeLook(),
      vy: H * (next ? .23 : solo ? Math.min(1.3, .34 + solo.pace * .0075) * rand(.92, 1.1) : lerp(.27, .4, caught / GOAL) * rand(.9, 1.12)), wait: kind === 'icicle' ? .8 : 0,
      spin: rand(-.4, .4), phase: rand(0, TAU),
    });
  }

  const named = thing => ({ item: Post.thing(thing.id)[lang] });

  // Hearts are for couples, everyone else gets stars
  const treat = () => card?.relation === 'love' ? 'heart' : 'star';
  // Cycle through shapes and colours so no tree ends up all mittens
  const makeLook = () => ({
    shape: ['ball', treat(), 'ball', 'mitten', 'ball'][spawned % 5],
    color: [COLOR.berry, COLOR.ice, COLOR.lamp, '#e86f8b'][spawned % 4],
  });

  const heroSize = () => unit * (onSheet() ? .84 : 1);
  const heroY = () => groundAt(hero.x) + (onSheet() ? 12 : 34) * unit;
  const crateY = () => heroY() - 113 * heroSize();

  function updatePlay(dt) {
    if (phase === 'play') {
      spawnIn -= dt;
      if (spawnIn <= 0 && (solo || caught < GOAL)) { spawn(); spawnIn = solo ? Math.max(.24, .78 - solo.pace * .0075) : lerp(.8, .5, caught / GOAL); }
    }
    const size = heroSize(), top = crateY();
    items = items.filter(it => {
      if (it.wait > 0) { it.wait -= dt; return true; }
      if (it.kind === 'thing' && hero.frozen) return true;    // it waits: a frozen penguin cannot choose
      if (it.kind === 'icicle') it.vy += H * .9 * dt;
      const before = it.y;
      it.y += it.vy * dt;
      it.phase += dt * 2.4;
      if (it.kind !== 'icicle') {
        it.x += (Math.sin(it.phase) * view.sway + Math.sin(time * .8) * view.push) * unit * dt;
        if (solo || it.kind === 'thing') it.x = clamp(it.x, ...playZone());
      }

      const dx = Math.abs(it.x - hero.x);
      const crossed = it.y >= top - 8 * unit && before <= top + 26 * unit;
      if (crossed && dx < (it.kind === 'icicle' || (solo && it.kind === 'slipper') ? 36 : 50) * size && hero.close < .05) {
        if (it.kind === 'icicle') { freeze(); if (solo) loseLife(); return false; }
        if (!hero.frozen) { collect(it); return false; }
      }
      if (it.y > groundAt(it.x) + 40 * unit) {
        if (it.kind === 'good') dropped();
        if (it.kind === 'thing') decide(it, false);
        burst(it.x, it.y, 7, 'snow');
        return false;
      }
      return true;
    });
    if (clearing || phase === 'over' || (!solo && caught === GOAL)) clearSky();
    clearing = false;
  }

  function collect(it) {
    if (solo && it.kind === 'slipper') {
      sound.hit(); buzz([40, 30, 40]);
      burst(it.x, it.y, 14, 'ice');
      say('hit', 1300);
      loseLife();
      return;
    }
    const judging = items.some(i => i.kind === 'thing');   // its question stays in the bubble
    hero.hop = 1;
    burst(it.x, it.y, 6, 'spark');
    buzz(12);
    if (it.kind === 'slipper') {
      const slot = SLIPPER_SLOTS[slippers];
      sound.slipper();
      if (!judging) say('slipper', 1700, slippers);
      slippers++;
      if (slot) flying.push({ ...it, from: [it.x, it.y], slot, t: 0 });
      return;
    }
    if (it.kind === 'thing') { decide(it, true); return; }
    if (ornamentsLeft() <= 0) return;
    sound.bell(NOTE[MELODY[caught % MELODY.length]]);
    const slots = [...ORNAMENT_SLOTS, ...THING_SLOTS.slice(things.length)];
    flying.push({ ...it, from: [it.x, it.y], slot: slots[ornaments() % slots.length], t: 0 });
    caught++; streak++;
    if (solo) { solo.score += hero.cool ? 2 : 1; solo.pace++; showHud(); }
    if (streak === STREAK && !hero.cool) { hero.cool = .01; if (solo) showHud(); if (!judging) say('cool', 1900); burst(hero.x, crateY() + 20 * unit, 12, 'spark'); }
    else if (!judging && caught % (solo ? 6 : 3) === 1) say('good', 1100);
    if (solo) checkWorld();
  }

  function clearSky() {
    items.forEach(i => burst(i.x, i.y, 5, 'snow'));
    items = [];
  }

  /* ---------- Pause ---------- */
  function pauseGame() {
    if (phase !== 'play' || $('pause').open) return;
    stopPause();
    paused = true;
    pull.held = null; pointer.seen = false;
    $('pause').showModal();
  }

  function stopPause() {
    clearTimeout(pauseGame.timer);
    paused = false; countdown = 0;
    $('countdown').hidden = true;
    $('pause').close();
  }

  // Fingers need a moment to get back to the penguin
  function countIn(n) {
    if (!n) { stopPause(); return; }
    countdown = n;
    $('countdown').textContent = n;
    $('countdown').hidden = false;
    sound.bell(NOTE.C);
    pauseGame.timer = setTimeout(() => countIn(n - 1), 550);
  }

  function showPause() {
    const t = words();
    $('pauseBtn').setAttribute('aria-label', t.pause);
    $('pauseTitle').textContent = t.pauseTitle;
    $('pauseText').textContent = t.pauseText;
    $('resumeBtn').textContent = tell(t.resume);
    $('restartBtn').textContent = t.restart;
    $('leaveBtn').textContent = t.home;
    $('leaveBtn').hidden = Boolean(card);
  }

  /* ---------- Quick play: three lives, faster and faster ---------- */
  function startSolo() {
    Setup.close();
    reset('play');
    solo = { score: 0, lives: LIVES, pace: 0 };
    $('garland').hidden = true; $('hud').hidden = false;
    showHud();
    spawnIn = 1.3;
    say('soloHow', 2600);
  }

  // A new world every few dozen points. It starts a little slower, so there is time to look around.
  function checkWorld() {
    const next = WORLDS.findLast(w => solo.score >= w.at);
    if (next === world) return;
    const index = WORLDS.indexOf(next);
    changeScenery(next, mode);
    solo.pace = Math.max(0, solo.pace - 16);
    clearing = true; spawnIn = 1.2;
    const banner = $('banner');
    banner.textContent = words().worlds[index];
    banner.classList.remove('is-on'); void banner.offsetWidth; banner.classList.add('is-on');
    say('worldLines', 2300, index);
    sound.right(); buzz([20, 40, 60]);
    tree.swayV += .8;
  }

  function dropped() {
    streak = 0;
    if (!solo || hero.frozen) return;                    // being frozen already cost a life
    sound.slipper();
    say('drop', 1000);
    loseLife();
  }

  function loseLife() {
    if (phase !== 'play') return;
    solo.lives--; streak = 0; hero.cool = 0;
    scene.classList.remove('is-hit'); void scene.offsetWidth; scene.classList.add('is-hit');
    showHud();
    if (solo.lives <= 0) endSolo();
  }

  // GOAL ornaments finish a tree: it lights up, gives a life back, and a bare one takes its place
  function fullTree() {
    for (const o of hung) burst(...treePoint(o.slot), 3, 'star');
    hung = []; tree.lit = 1; tree.swayV += .6;
    solo.lives = Math.min(LIVES, solo.lives + 1);
    showHud();
    sound.right();
    say('full', 1700);
  }

  const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };

  function endSolo() {
    phase = 'over';
    hero.frozen = 0;
    solo.best = readBest();
    solo.record = solo.score > solo.best;
    if (solo.record) { try { localStorage.setItem(BEST, solo.score); } catch { /* storage is off */ } }
    $('over').hidden = false;
    applyLanguage();
    hero.goal = sceneryLeft(groundGoal);
    sound.over();
    if (solo.record && solo.score) setTimeout(() => phase === 'over' && burst(W / 2, groundGoal - 60 * unit, 26, 'star'), 700);
    // Fingers are still sliding around: ignore taps for a moment
    $('over').inert = true;
    setTimeout(() => { $('over').inert = false; $('retryBtn').focus({ preventScroll: true }); }, 600);
  }

  function showHud() {
    $('points').textContent = solo.score;
    $('points').classList.toggle('is-double', Boolean(hero.cool));
    $('lives').replaceChildren(...Array.from({ length: LIVES }, (_, i) => Object.assign(document.createElement('i'), { className: i < solo.lives ? 'is-lit' : '' })));
    $('hud').setAttribute('aria-label', tell(words().hud, { n: solo.score, all: solo.lives }));
  }

  function showOver() {
    const t = words(), { score: n, best, record } = solo;
    $('overTitle').textContent = tell(t.overTitle, { n });
    $('overLine').textContent = challenge && n > challenge.score ? tell(t.targetWon, { n: challenge.score })
      : challenge ? tell(t.targetLost, { n: challenge.score - n + 1 })
      : t.overLines[n < 15 ? 0 : n < 50 ? 1 : n < 110 ? 2 : 3];
    $('overBest').textContent = record && n ? t.overRecord : tell(t.overBest, { n: best });
    const at = WORLDS.indexOf(world), next = WORLDS[at + 1];
    $('overWorld').textContent = next ? tell(t.nextWorld, { n: next.at - n, world: t.worlds[at + 1] }) : t.lastWorld;
    $('retryBtn').textContent = t.retry;
    $('homeBtn').textContent = t.home;
    $('dareBtn').textContent = t.dare;
    $('dareBtn').hidden = !n;
    $('dareBtn').href = Post.whatsapp(`${tell(t.dareText, { n, world: t.worlds[at] })}\n${location.href.split('#')[0]}${Post.toChallenge(n, lang)}`);
    setGroundGoal();
  }

  /* ---------- Likes and dislikes: catch what the sender loves, dodge the rest ---------- */
  function decide(it, took) {
    const thing = things[decided];
    thing.right = took === thing.liked;
    if (took) flying.push({ ...it, look: { ...it.look, iced: !thing.right }, from: [it.x, it.y], slot: THING_SLOTS[decided], t: 0 });
    decided++; caught++;
    spawnIn = Math.max(spawnIn, .5);
    if (thing.right) {
      sound.right(); buzz([15, 30, 15]);
      if (took) burst(it.x, it.y, 14, treat()); else hero.hop = 1;
      say(took ? 'likeCaught' : 'hateDropped', 1900, undefined, named(thing));
    } else if (took) freeze('hateCaught', named(thing));
    else { sound.slipper(); say('likeDropped', 2000, undefined, named(thing)); }
    showProgress(caught - flying.filter(f => f.kind === 'good').length);
  }

  function updateFlying(dt) {
    flying = flying.filter(f => {
      f.t += dt / .75;
      if (f.t < 1) return true;
      hung.push({ kind: f.kind, look: f.look, slot: f.slot, angle: 0, spin: rand(-5, 5) });
      if (f.kind !== 'slipper') {
        if (!solo) showProgress(caught - flying.filter(o => o !== f && o.kind === 'good' && o.t < 1).length);
        else if (hungCount() === GOAL) fullTree();
      }
      return false;
    });
    if (phase === 'play' && !solo && caught === GOAL && !flying.length) startStar();
  }

  const hungCount = () => hung.filter(o => o.kind !== 'slipper').length;

  function freeze(line = 'frozen', values) {
    if (hero.frozen) return;
    streak = 0; hero.cool = 0;
    hero.frozen = solo ? 2.2 : 3.2; hero.cracks = 0; hero.shake = 0;
    sound.freeze(); buzz([20, 30, 40]);
    say(line, line === 'frozen' ? 3000 : 1700, undefined, values);
    if (line !== 'frozen') setTimeout(() => hero.frozen && say('frozen', 1500), 1700);
  }

  function crackIce(amount) {
    if (!hero.frozen) return;
    const before = Math.floor(hero.cracks);
    hero.cracks += amount;
    if (Math.floor(hero.cracks) > before) { sound.crack(); buzz(15); burst(hero.x, heroY() - 60 * unit, 4, 'ice'); }
    if (hero.cracks >= 3) thaw();
  }

  function thaw() {
    hero.frozen = 0; hero.hop = 1.3;
    burst(hero.x, heroY() - 60 * unit, 20, 'ice');
    sound.crack();
    if (phase === 'star' && !$('starBtn').hidden) say('star', 60000); else say('thawed', 1300);
  }

  /* ---------- The star and the ending ---------- */
  function startStar() {
    phase = 'star'; star.on = true; star.t = 0;
    setTimeout(() => {
      if (phase !== 'star') return;
      $('starBtn').hidden = false;
      say('star', 60000);
    }, 1300);
  }

  function lightTree() {
    if (phase !== 'star') return;
    phase = 'finale';
    $('starBtn').hidden = true;
    $('garland').classList.remove('is-on');
    say(null);
    sound.song(); buzz([30, 40, 60]);
    tree.swayV += .5;
    const sheet = $('finale');
    sheet.hidden = false;
    setGroundGoal();
    requestAnimationFrame(() => sheet.classList.add('is-on'));
    hero.goal = sceneryLeft(groundGoal);
  }

  function dodge() {
    if (phase !== 'finale' || dodges >= 5) return;
    const no = $('noBtn'), yes = $('yesBtn');
    const box = no.getBoundingClientRect();
    if (dodges === 0) {
      no.style.transform = `translate(${box.left}px, ${box.top}px)`;
      no.classList.add('is-loose');
      $('finale').after(no);            // leave the card so it can slide anywhere
      no.getBoundingClientRect();       // force a reflow so the first slide animates
    }
    dodges++;
    no.textContent = noText();
    yes.style.setProperty('--grow', 1 + dodges * .07);
    sound.tone(500 + dodges * 90, { length: .28, slideTo: 1300 + dodges * 90, volume: .07 });

    const keepOut = yes.getBoundingClientRect(), w = Math.max(box.width, 120), h = box.height;
    let x, y, tries = 0;
    do {
      x = rand(14, W - w - 14); y = rand(H * .3, H - h - 20); tries++;
    } while (tries < 40 && (
      Math.hypot(x + w / 2 - pointer.x, y + h / 2 - pointer.y) < Math.min(W, H) * .3 ||
      (x < keepOut.right + 26 && x + w > keepOut.left - 26 && y < keepOut.bottom + 26 && y + h > keepOut.top - 26)));
    const turn = calm ? 0 : pick([-1, 1]) * 360 * dodges + rand(-12, 12);
    no.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg)`;

    if (dodges === 5) {
      setTimeout(() => { no.classList.add('is-iced'); sound.freeze(); }, 700);
      setTimeout(() => {
        const r = no.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, 26, 'ice');
        sound.crack(); buzz(40);
        no.hidden = true;
        if (phase === 'finale') { $('question').textContent = words().shattered; yes.focus({ preventScroll: true }); }
      }, 1700);
    }
  }

  function sayYes() {
    if (phase !== 'finale') return;
    phase = 'done';
    $('noBtn').hidden = true;
    $('ask').hidden = true; $('after').hidden = false;
    applyLanguage();
    $('sendReply').focus({ preventScroll: true });
    sound.song(); buzz([30, 30, 30, 30, 80]);
    const gap = 33 * heroSize();
    hero.goal = W / 2 - gap;
    mate = { x: W + 90 * unit, goal: W / 2 + gap, vx: 0, lean: 0, hop: 0, close: 0, frozen: 0, crate: 0, slide: 1, cool: 0, mail: 1, scarf: COLOR.lamp };
    setTimeout(() => {
      if (phase !== 'done') return;
      burst(W / 2, groundGoal - 70 * unit, 26, treat());
      say('mate', 4000);
    }, 1500);
  }

  /* ---------- The reply that goes back to the sender ---------- */
  const percent = () => Math.round(things.filter(t => t.right).length / things.length * 100);

  function replyText() {
    const t = words(), n = percent(), missed = things.filter(x => !x.right).map(x => named(x).item);
    return [
      tell(t.replyHello),
      tell(t.replyScore, { n }) + (missed.length ? ' ' + tell(t.replyMissed, { list: missed.join(lang === 'ar' ? '، ' : ', ') }) : ''),
      tell(t.replyYes, { ask: card.ask }) + ' ' + tell(t.replyDodge[Math.min(dodges, t.replyDodge.length - 1)], { n: dodges }),
    ].join('\n');
  }

  function showResult() {
    const t = words(), n = percent();
    $('afterText').textContent = tell(n === 100 ? t.scoreAll : n >= 50 ? t.scoreSome : t.scoreLow, { n });
    // Likes in the first row, dislikes in the second
    $('recap').replaceChildren(...[...things].sort((a, b) => b.liked - a.liked).map(x => {
      const chip = Object.assign(document.createElement('li'), { className: x.right ? 'is-right' : 'is-wrong', textContent: Post.thing(x.id).emoji });
      chip.append(Object.assign(document.createElement('i'), { textContent: x.right ? '✓' : '✗' }));
      chip.setAttribute('aria-label', `${named(x).item}: ${x.liked ? t.liked : t.hated} ${x.right ? '✓' : '✗'}`);
      return chip;
    }));
  }

  // Whoever played can make one straight away, with the two names swapped
  function makeOwn() {
    const names = { from: card.to, to: card.from };
    card = null;
    history.pushState(null, '', location.pathname + location.search);
    reset();
    openSetup({ names });
  }

  function openSetup(options) {
    Setup.start({
      ...options,
      onPlay: startSolo, best: readBest, target: challenge?.score,
      onStep: line => { setGroundGoal(); hero.hop = 1; hero.goal = sceneryLeft(groundGoal); formLine = line; speak(line, 60000); },
      // Every pick hangs on the tree behind the form, dislikes frozen
      onPicks: (likes, hates) => {
        if (likes.length + hates.length > hung.length) { hero.hop = 1; sound.bell(NOTE.G); }
        hung = [...likes, ...hates].map((id, i) => ({ kind: 'thing', look: { shape: 'thing', id, iced: i >= likes.length }, slot: THING_SLOTS[i], angle: hung[i]?.angle || 0, spin: hung[i]?.spin ?? 5 }));
      },
    });
  }

  /* =====================================================================
     8. Speech bubble, language, progress
     ===================================================================== */
  function say(key, ms = 1500, index, values) {
    const line = key && words()[key];
    speak(Array.isArray(line) ? (index === undefined ? pick(line) : line[index % line.length]) : line, ms, values);
  }

  function speak(line, ms, values) {
    const bubble = $('bubble');
    clearTimeout(bubbleTimer);
    if (!line) { bubble.classList.remove('is-on'); return; }
    bubble.textContent = tell(line, values);
    bubble.classList.add('is-on');
    bubbleTimer = setTimeout(() => bubble.classList.remove('is-on'), ms);
  }

  function placeBubble() {
    const b = $('bubble');
    if (!b.classList.contains('is-on')) return;
    const x = clamp(hero.x, b.offsetWidth / 2 + 10, W - b.offsetWidth / 2 - 10);
    const y = Math.max(8, lerp(crateY(), H * .3, ease(hero.close)) - b.offsetHeight - 16 - hero.hop * 14);
    b.style.transform = `translate(${x - b.offsetWidth / 2}px, ${y}px)`;
    b.style.setProperty('--tail', `${clamp((hero.x - x) / b.offsetWidth * 100 + 50, 12, 88)}%`);
  }

  function showProgress(count) {
    const garland = $('garland');
    if (garland.children.length !== GOAL) garland.replaceChildren(...Array.from({ length: GOAL }, () => document.createElement('i')));
    [...garland.children].forEach((lamp, i) => lamp.classList.toggle('is-lit', i < count));
    garland.setAttribute('aria-label', tell(words().progress, { n: count, all: GOAL }));
  }

  function showSupport() {
    const t = words(), { number, amount, method } = Post.SUPPORT;
    for (const button of document.querySelectorAll('[data-support]')) {
      button.hidden = !number;
      button.textContent = tell(t.support, { n: amount });
    }
    $('supportTitle').textContent = t.supportTitle;
    $('supportText').textContent = tell(t.supportText, { n: amount, method: method[lang] });
    $('supportNumber').textContent = number;
    $('copyNumber').textContent = t.copyNumber;
    $('closeSupport').textContent = t.close;
  }

  const noText = () => { const { no } = words(); return tell(no[Math.min(dodges, no.length - 1)]); };

  function applyLanguage() {
    const t = words();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;
    $('pageTitle').textContent = t.title;
    $('langBtn').textContent = t.otherLang;
    $('langBtn').lang = lang === 'ar' ? 'en' : 'ar';
    $('soundBtn').setAttribute('aria-label', t.sound);
    say(null);
    showSupport(); showPause();
    Setup.translate(lang);
    if (phase === 'over') showOver();
    if (!card) return;

    $('introHint').textContent = tell(t.hint);
    $('meltBtn').textContent = tell(t.melt);
    $('starBtn').setAttribute('aria-label', tell(t.starLabel));
    $('greeting').textContent = tell(t.greeting);
    $('toName').textContent = card.to;
    $('message').textContent = card.message;
    $('signature').textContent = card.from;
    $('question').textContent = dodges >= 5 ? t.shattered : card.ask;
    $('yesBtn').textContent = t.yes;
    $('noBtn').textContent = noText();
    showResult();
    $('sendReply').textContent = tell(t.sendReply);
    $('sendReply').href = Post.whatsapp(replyText());
    $('copyReply').textContent = t.copyReply;
    $('makeOwn').textContent = tell(t.makeOwn);
    $('againBtn').textContent = t.again;
    showProgress(caught);
    setGroundGoal();
  }

  /* =====================================================================
     9. Small particles: snow puffs, sparks, ice shards, hearts, stars
     ===================================================================== */
  const floats = kind => kind === 'heart' || kind === 'star';

  function burst(x, y, count, kind) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), power = rand(40, kind === 'ice' ? 340 : 210) * unit;
      bits.push({ kind, x, y, vx: Math.cos(a) * power, vy: Math.sin(a) * power - (floats(kind) ? 190 : 80) * unit, life: rand(.5, 1) * (floats(kind) ? 2.4 : 1), age: 0, size: rand(3, 9) * unit, spin: rand(-6, 6), color: pick([COLOR.berry, '#e86f8b', COLOR.lamp]) });
    }
  }

  function updateBits(dt) {
    if (phase === 'done' && Math.random() < dt * 2.2) bits.push({ kind: treat(), x: W / 2 + rand(-60, 60) * unit, y: ground - 60 * unit, vx: rand(-14, 14), vy: -90 * unit, life: 2.6, age: 0, size: rand(5, 10) * unit, spin: 0, color: pick([COLOR.berry, '#e86f8b']) });
    bits = bits.filter(b => {
      b.age += dt;
      b.vy += (floats(b.kind) ? 70 : b.kind === 'spark' ? 120 : 620) * unit * dt;
      if (floats(b.kind)) b.vy = Math.max(b.vy - 130 * unit * dt, -120 * unit);
      b.x += b.vx * dt; b.y += b.vy * dt;
      return b.age < b.life;
    });
  }

  /* =====================================================================
     10. Drawing
     ===================================================================== */
  function heartPath(g, r) {
    g.beginPath(); g.moveTo(0, r * .95);
    g.bezierCurveTo(-r * 1.5, -r * .1, -r * .8, -r * 1.15, 0, -r * .4);
    g.bezierCurveTo(r * .8, -r * 1.15, r * 1.5, -r * .1, 0, r * .95);
  }

  function starPath(g, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .48 : r;
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    g.closePath();
  }

  // The sealed letter in the postman's bag
  function drawLetter(g, r) {
    const w = r * 1.35, h = r * .95;
    g.save(); g.lineJoin = 'round';
    g.fillStyle = COLOR.cream;
    g.beginPath(); g.roundRect(-w, -h, w * 2, h * 2, r * .16); g.fill();
    g.strokeStyle = '#d9a766'; g.lineWidth = r * .13; g.stroke();
    g.beginPath(); g.moveTo(-w, -h * .85); g.lineTo(0, h * .2); g.lineTo(w, -h * .85); g.stroke();
    g.fillStyle = COLOR.berry;
    g.beginPath(); g.arc(0, h * .15, r * .36, 0, TAU); g.fill();
    g.restore();
  }

  // Emoji are slow to draw as text, so each one is drawn once and kept
  const emojiArt = new Map();
  function emoji(id) {
    if (!emojiArt.has(id)) {
      const c = makeCanvas(128, 128), g = c.getContext('2d');
      g.font = '92px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(Post.thing(id).emoji, 64, 70);
      emojiArt.set(id, c);
    }
    return emojiArt.get(id);
  }

  function drawThing(g, look, r, outlined) {
    g.save();
    if (outlined) { g.shadowColor = COLOR.lamp; g.shadowBlur = 24 * dpr; }
    g.fillStyle = look.iced ? '#bfe0f6' : COLOR.cream;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.shadowBlur = 0;
    g.strokeStyle = look.iced ? '#6faede' : COLOR.lamp; g.lineWidth = r * .13; g.stroke();
    if (look.iced) g.globalAlpha = .6;
    g.drawImage(emoji(look.id), -r * .82, -r * .82, r * 1.64, r * 1.64);
    g.restore();
  }

  function drawFallingThing(it) {
    ctx.save(); ctx.translate(it.x, it.y);
    drawThing(ctx, it.look, it.r, true);
    ctx.font = `700 ${17 * unit}px "Baloo Bhaijaan 2", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.direction = lang === 'ar' ? 'rtl' : 'ltr';
    ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = COLOR.ink; ctx.fillStyle = '#fff';
    const { item } = named(it.look);
    ctx.strokeText(item, 0, it.r + 6 * unit); ctx.fillText(item, 0, it.r + 6 * unit);
    ctx.restore();
  }

  function drawOrnament(g, look, r, outlined) {
    if (look.shape === 'thing') { drawThing(g, look, r * 1.4, outlined); return; }
    g.save();
    if (outlined) { g.shadowColor = 'rgb(255 255 255 / .95)'; g.shadowBlur = 10 * dpr; }
    if (look.shape === 'mitten') {
      g.fillStyle = look.color;
      g.beginPath(); g.roundRect(-r * .75, -r * .7, r * 1.3, r * 1.8, r * .62); g.fill();
      g.save(); g.translate(r * .6, r * .25); g.rotate(.5);
      g.beginPath(); g.ellipse(0, 0, r * .3, r * .55, 0, 0, TAU); g.fill(); g.restore();
      g.shadowBlur = 0; g.fillStyle = '#fff';
      g.beginPath(); g.roundRect(-r * .9, -r * 1.1, r * 1.6, r * .6, r * .2); g.fill();
      g.drawImage(crystalArt, -r * .5, -r * .1, r * .8, r * .8);
    } else {
      const shine = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.2);
      shine.addColorStop(0, '#fff'); shine.addColorStop(.28, look.color); shine.addColorStop(1, look.color);
      g.fillStyle = shine;
      if (look.shape === 'heart') heartPath(g, r * 1.08);
      else if (look.shape === 'star') starPath(g, r * 1.25);
      else { g.beginPath(); g.arc(0, 0, r, 0, TAU); }
      g.fill();
      g.shadowBlur = 0;
      if (look.shape === 'ball') {
        g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
        g.strokeStyle = 'rgb(255 255 255 / .75)'; g.lineWidth = r * .16;
        g.beginPath();
        for (let i = 0; i <= 8; i++) g.lineTo(-r + i * r / 4, r * .22 + (i % 2 ? -r * .16 : r * .16));
        g.stroke(); g.restore();
      }
      g.fillStyle = '#e2b04a';
      g.fillRect(-r * .2, -r * (look.shape === 'heart' ? .72 : 1.2), r * .4, r * .28);
    }
    g.restore();
  }

  // The classic Egyptian flip-flop: blue sole, white top, blue straps
  function drawSlipper(g, r, outlined) {
    g.save(); g.rotate(.35);
    if (outlined) { g.shadowColor = 'rgb(255 255 255 / .95)'; g.shadowBlur = 10 * dpr; }
    const sole = grow => {
      g.beginPath(); g.moveTo(-r * .1, -r * 1.3 - grow);
      g.bezierCurveTo(r * .95 + grow, -r * 1.35 - grow, r * .75 + grow, -r * .1, r * .55 + grow, r * .7);
      g.bezierCurveTo(r * .4 + grow, r * 1.5 + grow, -r * .5 - grow, r * 1.5 + grow, -r * .55 - grow, r * .7);
      g.bezierCurveTo(-r * .55 - grow, 0, -r * 1.05 - grow, -r * 1.25 - grow, -r * .1, -r * 1.3 - grow);
      g.fill();
    };
    g.fillStyle = '#2f6fc4'; sole(r * .14);
    g.shadowBlur = 0; g.fillStyle = '#f4f8fc'; sole(0);
    g.strokeStyle = '#2f6fc4'; g.lineWidth = r * .24; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-r * .56, r * .25); g.quadraticCurveTo(-r * .5, -r * .45, 0, -r * .75); g.quadraticCurveTo(r * .55, -r * .45, r * .58, r * .25); g.stroke();
    g.restore();
  }

  function drawIcicle(it) {
    const r = it.r, shake = it.wait > 0 ? Math.sin(time * 60) * 2.4 : 0;
    ctx.save(); ctx.translate(it.x + shake, it.y);
    const fill = ctx.createLinearGradient(-r * .5, 0, r * .5, 0);
    fill.addColorStop(0, '#fff'); fill.addColorStop(.45, '#c7e6fa'); fill.addColorStop(1, '#6faede');
    ctx.fillStyle = fill; ctx.strokeStyle = mode === 'dark' ? '#fff' : '#3f7fb8'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * .62, -r * 2.6); ctx.lineTo(r * .62, -r * 2.6);
    ctx.quadraticCurveTo(r * .5, -r * .6, r * .06, r * 1.4);
    ctx.quadraticCurveTo(-r * .4, -r * .7, -r * .62, -r * 2.6);
    ctx.fill(); ctx.stroke(); ctx.restore();
  }

  const treeBase = () => groundAt(W / 2) + 10 * unit;
  function treePoint([u, v]) {
    const x = u * halfWidth(v) * tree.h, y = (foliageY(v) - 1) * tree.h, a = tree.sway;
    return [W / 2 + x * Math.cos(a) - y * Math.sin(a), treeBase() + x * Math.sin(a) + y * Math.cos(a)];
  }

  const LAMPS = GARLANDS.flatMap((v, row) => {
    const count = 4 + row * 2;
    return Array.from({ length: count }, (_, i) => {
      const u = lerp(-.82, .82, i / (count - 1));
      return { slot: [u, v + (1 - u * u) * .04 + u * .01], color: ['#ffd27a', '#ff8fa3', '#9fdcff', '#fff0c4'][(i + row) % 4], shift: rand(0, TAU) };
    });
  });

  function drawTree() {
    const w = tree.h * treeArt.width / treeArt.height, x = W / 2, y = treeBase();
    if (tree.lit > 0) {
      const glow = ctx.createRadialGradient(x, y - tree.h * .45, 0, x, y - tree.h * .45, tree.h * .95);
      glow.addColorStop(0, `rgb(255 150 96 / ${.75 * tree.lit})`); glow.addColorStop(1, 'rgb(255 150 96 / 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.fillStyle = 'rgb(70 96 160 / .28)';
    ctx.beginPath(); ctx.ellipse(x, y, tree.h * .3, tree.h * .028, 0, 0, TAU); ctx.fill();

    ctx.save(); ctx.translate(x, y); ctx.rotate(tree.sway);
    ctx.drawImage(treeArt, -w / 2, -tree.h, w, tree.h); ctx.restore();

    // Lamps switch on from the star downwards
    for (const lamp of LAMPS) {
      const [lx, ly] = treePoint(lamp.slot), r = tree.h * .0085;
      const on = clamp(tree.lit * 1.6 - lamp.slot[1] * .6, 0, 1);
      if (on > 0) {
        const pulse = calm ? 1 : .75 + Math.sin(time * 2.6 + lamp.shift) * .25;
        ctx.globalAlpha = on * pulse * .5; ctx.fillStyle = lamp.color;
        ctx.beginPath(); ctx.arc(lx, ly, r * 3, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = on > .4 ? lamp.color : '#5f8f8b';
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, TAU); ctx.fill();
    }

    for (const o of hung) {
      const [ox, oy] = treePoint(o.slot), r = tree.h * .034;
      ctx.save(); ctx.translate(ox, oy - r); ctx.rotate(o.angle); ctx.translate(0, r * 1.1);
      if (o.kind === 'slipper') drawSlipper(ctx, r * .92); else drawOrnament(ctx, o.look, r);
      ctx.restore();
    }
  }

  function drawStar() {
    if (!star.on) return;
    const [tx, ty] = treePoint([0, 0]);
    const drop = ease(clamp(star.t / 1.2, 0, 1)), placed = phase === 'finale' || phase === 'done';
    const goalY = ty - (placed ? 0 : 26 * unit + Math.sin(time * 3) * 5);
    star.x = tx; star.y = lerp(-60, goalY, drop);
    const r = tree.h * .062 * (placed ? 1 : 1.1);
    ctx.save(); ctx.translate(star.x, star.y); ctx.rotate(placed ? tree.sway : Math.sin(time * 2) * .14);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.4);
    glow.addColorStop(0, 'rgb(255 200 110 / .8)'); glow.addColorStop(1, 'rgb(255 200 110 / 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, r * 3.4, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineWidth = r * .22; ctx.strokeStyle = ctx.fillStyle = COLOR.lamp;
    starPath(ctx, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(-r * .12, -r * .14, r * .26, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawGround(colors) {
    const fill = ctx.createLinearGradient(0, ground - 20, 0, H);
    fill.addColorStop(0, colors[0]); fill.addColorStop(1, colors[1]);
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + 10; x += 10) ctx.lineTo(x, groundAt(x));
    ctx.lineTo(W, H); ctx.fill();
  }

  // Penguin is drawn in a 100-unit-tall box, with the origin between its feet
  function drawPenguin(p, x, y, size) {
    const near = ease(p.close);                       // 1 = face pressed on the window
    const lookX = clamp((pointer.seen ? pointer.x - x : 0) / 160, -1, 1) * 3.2;
    const lookY = clamp((pointer.seen ? pointer.y - (y - 73 * size) : 0) / 160, -1, 1) * 2.4;
    const walk = Math.sin(time * 17) * clamp(Math.abs(p.vx) / 160, 0, 1);
    const hop = Math.sin(Math.min(p.hop, 1) * Math.PI) * 9;
    const g = ctx;

    g.save(); g.translate(x, y); g.scale(size, size);
    if (near < .5) { g.fillStyle = 'rgb(70 96 160 / .25)'; g.beginPath(); g.ellipse(0, 0, 34, 6, 0, 0, TAU); g.fill(); }
    g.translate(0, -hop);
    if (p.slide > 0) { g.translate(0, -26 * p.slide); g.rotate(-1.35 * p.slide); g.translate(0, 26 * p.slide); }
    g.rotate(p.lean + walk * .05);
    g.scale(1 + near * .05, 1 - near * .02);

    // Feet
    g.fillStyle = COLOR.beak;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 15, -3 - Math.max(0, s * walk) * 6, 13, 6, 0, 0, TAU); g.fill(); }

    // Flippers
    g.fillStyle = COLOR.ink;
    for (const s of [-1, 1]) {
      const lift = p.frozen ? .35 : near > .5 ? 1.9 : .35 + hop * .09 + Math.abs(p.lean) * 1.4 + (phase === 'done' ? .5 + Math.sin(time * 8) * .25 : 0);
      g.save(); g.translate(s * 33, -50); g.rotate(-s * lift);
      g.beginPath(); g.ellipse(s * 2, 17, 8, 21, 0, 0, TAU); g.fill(); g.restore();
    }

    // Body, face and belly
    g.beginPath(); g.moveTo(0, -99);
    g.bezierCurveTo(34, -99, 35, -68, 39, -38); g.bezierCurveTo(43, -5, 24, -2, 0, -2);
    g.bezierCurveTo(-24, -2, -43, -5, -39, -38); g.bezierCurveTo(-35, -68, -34, -99, 0, -99); g.fill();
    g.fillStyle = COLOR.cream;
    g.beginPath(); g.ellipse(0, -30, 28, 27, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(-11.5, -72, 15, 16.5, .12, 0, TAU); g.ellipse(11.5, -72, 15, 16.5, -.12, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, -63, 20, 11, 0, 0, TAU); g.fill();

    // Cheeks (squashed flat while pressed on the glass)
    g.fillStyle = COLOR.blush;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * (19 + near), -62, 5 + near * 3, 3.6 + near * 2, 0, 0, TAU); g.fill(); }

    // Eyes
    const blink = Math.sin(time * 1.7) > .985 ? .12 : 1, happy = phase === 'done' && p.slide < .1;
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 11, -74);
      if (happy) {
        g.strokeStyle = COLOR.ink; g.lineWidth = 2.6; g.lineCap = 'round';
        g.beginPath(); g.arc(0, 2, 5, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      } else {
        g.scale(1, p.frozen ? 1.25 : blink);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 7 + near, 0, TAU); g.fill();
        g.fillStyle = COLOR.ink; g.beginPath(); g.arc(lookX * .8, lookY * .8, p.frozen ? 2.2 : 4.3, 0, TAU); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(lookX * .8 + 1.4, lookY * .8 - 1.5, 1.3, 0, TAU); g.fill();
      }
      g.restore();
    }

    // Beak: flattens against the window
    g.fillStyle = COLOR.beak;
    g.beginPath(); g.ellipse(0, -63, 7 + near * 5, 4.2 + near * 1.5, 0, 0, TAU); g.fill();
    g.fillStyle = '#c9621a';
    g.beginPath(); g.ellipse(0, -61.8, 4.6 + near * 4, 1.1 + near * .6, 0, 0, TAU); g.fill();

    // Sunglasses drop on after a good streak
    if (p.cool > 0) {
      g.save(); g.translate(0, -26 * (1 - ease(p.cool))); g.globalAlpha = p.cool;
      g.fillStyle = '#0b0f26';
      for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * 12 - 10.500, -82, 21, 15, [3, 3, 8, 8]); g.fill(); }
      g.fillRect(-26, -82, 52, 4);
      g.strokeStyle = 'rgb(255 255 255 / .75)'; g.lineWidth = 2; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 12 - 5, -72); g.lineTo(s * 12, -78); g.stroke(); }
      g.restore();
    }

    // Postman's bag, hanging from a strap across the belly
    if (p.mail) {
      g.strokeStyle = '#7d5128'; g.lineWidth = 3.500; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-31, -46); g.quadraticCurveTo(-8, -30, 22, -25); g.stroke();
      g.save(); g.translate(25, -17); g.rotate(-.08 - p.lean * .8);
      g.save(); g.translate(1, -11); g.rotate(.12); drawLetter(g, 7.500); g.restore();
      g.fillStyle = '#b98244'; g.beginPath(); g.roundRect(-13, -9, 26, 20, 4); g.fill();
      g.fillStyle = '#7d5128'; g.beginPath(); g.moveTo(-13, -7); g.lineTo(13, -7); g.lineTo(9, 2); g.lineTo(-9, 2); g.fill();
      g.fillStyle = COLOR.lamp; g.beginPath(); g.arc(0, 2, 2.400, 0, TAU); g.fill();
      g.restore();
    }

    // Scarf
    g.fillStyle = p.scarf;
    const tail = Math.sin(time * 3) * .08 - p.lean * 2.2;
    g.save(); g.translate(19, -47); g.rotate(tail - .12);
    g.beginPath(); g.roundRect(-6, 0, 12, 27, 3); g.fill();
    g.fillStyle = 'rgb(255 255 255 / .55)'; g.fillRect(-6, 15, 12, 3); g.fillRect(-6, 20.5, 12, 3); g.restore();
    g.strokeStyle = p.scarf; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-30, -52); g.quadraticCurveTo(0, -40, 30, -52); g.stroke();
    g.strokeStyle = 'rgb(255 255 255 / .28)'; g.lineWidth = 1.6;
    for (let i = -4; i <= 4; i++) { const sx = i * 6.6, sy = -46.3 - (i / 4) ** 2 * 5; g.beginPath(); g.moveTo(sx - 1, sy - 4); g.lineTo(sx + 1, sy + 4); g.stroke(); }

    // Palm-wood crate balanced on the head, like a Cairo bread seller
    if (p.crate > 0) {
      g.save(); g.translate(0, -97); g.scale(p.crate, p.crate); g.rotate(-p.lean * .6);
      g.fillStyle = '#7d5128'; g.beginPath(); g.moveTo(-41, -20); g.lineTo(41, -20); g.lineTo(35, 1); g.lineTo(-35, 1); g.fill();
      g.fillStyle = '#d9a766';
      for (const [yy, half] of [[-21, 43], [-12.500, 40.500], [-4, 38]]) { g.beginPath(); g.roundRect(-half, yy, half * 2, 5.500, 2.500); g.fill(); }
      g.fillStyle = '#b98244';
      for (let i = -3; i <= 3; i++) { g.beginPath(); g.roundRect(i * 12 - 2, -20, 4, 21, 2); g.fill(); }
      g.restore();
    }
    g.restore();

    if (p.frozen) drawIceBlock(p, x, y, size);
  }

  function drawIceBlock(p, x, y, size) {
    ctx.save(); ctx.translate(x + rand(-1, 1), y); ctx.scale(size, size);
    const ice = ctx.createLinearGradient(-50, -128, 50, 0);
    ice.addColorStop(0, 'rgb(255 255 255 / .85)'); ice.addColorStop(.4, 'rgb(170 216 245 / .5)'); ice.addColorStop(1, 'rgb(110 178 226 / .72)');
    ctx.fillStyle = ice; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-46, -124); ctx.lineTo(38, -128); ctx.lineTo(52, -112); ctx.lineTo(54, 2); ctx.lineTo(-52, 4); ctx.lineTo(-54, -108); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.4;
    const lines = [[[-20, -128], [-8, -96], [-26, -72], [-6, -48]], [[52, -80], [26, -70], [34, -44], [8, -30]], [[-52, -30], [-24, -34], [-10, -10], [12, 2]]];
    lines.slice(0, Math.floor(p.cracks) + (p.cracks % 1 > .5 ? 1 : 0)).forEach(points => { ctx.beginPath(); points.forEach(q => ctx.lineTo(...q)); ctx.stroke(); });
    ctx.restore();
  }

  function drawBits() {
    for (const b of bits) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.spin * b.age);
      ctx.globalAlpha = clamp((b.life - b.age) * 3, 0, 1);
      if (b.kind === 'heart') { ctx.fillStyle = b.color; heartPath(ctx, b.size); ctx.fill(); }
      else if (b.kind === 'star') { ctx.fillStyle = b.color; starPath(ctx, b.size * 1.2); ctx.fill(); }
      else if (b.kind === 'ice') {
        ctx.fillStyle = '#d6edfb'; ctx.strokeStyle = '#7fb6df'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(-b.size, b.size * .6); ctx.lineTo(0, -b.size); ctx.lineTo(b.size * .8, b.size * .3); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (b.kind === 'spark') ctx.drawImage(crystalArt, -b.size, -b.size, b.size * 2, b.size * 2);
      else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, b.size * .5, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
  }

  // A soft glow in the clouds, never a hard full-screen flash
  function drawLightning(dt) {
    nextFlash -= dt;
    if (nextFlash <= 0 && !calm) { flash = 1; nextFlash = rand(4, 8); }
    if (flash <= 0) return;
    flash -= dt / .7;
    const glow = ctx.createLinearGradient(0, 0, 0, H * .6);
    glow.addColorStop(0, `rgb(225 238 255 / ${clamp(flash, 0, 1) * .45})`); glow.addColorStop(1, 'rgb(225 238 255 / 0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H * .6);
  }

  function drawSnow(front) {
    const { flake } = world;
    ctx.fillStyle = flake === 'sand' ? '#ffe3a6' : flake === 'star' ? '#ffe9a8' : '#fff';
    if (flake === 'rain') { ctx.strokeStyle = '#dcecf4'; ctx.lineWidth = 1.6; }
    for (const s of snow) {
      if ((s.depth > .68) !== front) continue;
      ctx.globalAlpha = .35 + s.depth * .6;
      if (flake === 'rain') {
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + wind * .035, s.y - 17 * s.depth * unit); ctx.stroke();
      } else if (flake === 'sand') ctx.fillRect(s.x, s.y, (s.crystal ? 13 : 6) * s.depth * unit, 1.8 * s.depth * unit);
      else if (flake === 'star' && s.crystal) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.spin); starPath(ctx, 5 * s.depth * unit); ctx.fill(); ctx.restore(); }
      else if (s.crystal) {
        const r = 8 * s.depth * unit;
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.spin); ctx.drawImage(crystalArt, -r, -r, r * 2, r * 2); ctx.restore();
      } else { ctx.beginPath(); ctx.arc(s.x, s.y, 2.7 * s.depth * unit, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }

  /* =====================================================================
     11. Movement
     ===================================================================== */
  function updateSnow(dt) {
    wind = follow(wind, Math.sin(time * .23) * 16 + tilt * 130 + view.wind * (.7 + Math.sin(time * .8) * .3), 1.5, dt);
    for (const s of snow) {
      // Snow is pushed away by a hovering mouse or a finger
      const dx = s.x - pointer.x, dy = s.y - pointer.y, d = Math.hypot(dx, dy), reach = 110 * unit;
      if (d < reach && d > 1) { const push = (1 - d / reach) * 1500 * dt; s.vx += dx / d * push; s.vy += dy / d * push; }
      s.vx *= Math.exp(-2.2 * dt); s.vy *= Math.exp(-2.2 * dt);
      s.x += (wind * s.depth + Math.sin(time * 1.2 + s.sway) * 11 + s.vx) * dt;
      s.y += ((26 + 62 * s.depth) * unit * view.fall + s.vy) * dt;
      s.spin += dt * .7;
      if (s.y > H + 12) { s.y = -12; s.x = rand(0, W); s.vx = s.vy = 0; }
      if (s.x < -14) s.x = W + 12; else if (s.x > W + 14) s.x = -12;
    }
  }

  function updatePenguin(p, dt, speed = 11) {
    const before = p.x;
    if (!p.frozen) p.x = follow(p.x, p.goal, speed, dt);
    p.vx = (p.x - before) / Math.max(dt, .001);
    p.lean = follow(p.lean, clamp(p.vx / 2600, -.2, .2), 12, dt);
    p.hop = Math.max(0, p.hop - dt * 3.4);
    if (p.cool) p.cool = Math.min(1, p.cool + dt * 2.5);
    if (p.frozen) { p.frozen = Math.max(0, p.frozen - dt); if (!p.frozen) thaw(); }
  }

  function updateTree(dt) {
    tree.h = follow(tree.h, treeHeight(), 3.4, dt);
    if (phase === 'finale' || phase === 'done') tree.lit = Math.min(1, tree.lit + dt / 1.7);
    else tree.lit = Math.max(0, tree.lit - dt / 1.6);
    tree.swayV += (-tree.sway * 60 - tree.swayV * 4) * dt;
    tree.sway += tree.swayV * dt;
    for (const o of hung) {
      const [x, y] = treePoint(o.slot);
      if (Math.hypot(x - pointer.x, y - pointer.y) < tree.h * .07) o.spin += clamp(pointer.vx, -900, 900) * .02 * dt * 10;
      o.spin += (-o.angle * 55 - o.spin * 2.2) * dt - tree.swayV * dt * 14;
      o.angle = clamp(o.angle + o.spin * dt, -1.1, 1.1);
    }
  }

  let last = 0;
  function frame(now) {
    document.documentElement.toggleAttribute('data-playing', phase === 'play' || phase === 'star');
    $('pauseBtn').hidden = phase !== 'play';
    const dt = paused ? 0 : Math.min((now - last) / 1000 || 0, .04);
    last = now; time += dt;

    ground = follow(ground, groundGoal, 3.4, dt);
    updateSnow(dt);
    updateOrb(dt);
    updateTree(dt);
    updatePenguin(hero, dt, phase === 'play' || phase === 'star' ? 13 : 4);
    if (mate) { updatePenguin(mate, dt, 2.6); if (Math.abs(mate.x - mate.goal) < 46 * unit) { mate.slide = follow(mate.slide, 0, 6, dt); } }
    if (phase === 'frost') updateDrips(dt);
    else hero.close = Math.max(0, hero.close - dt / 1.15);
    const wantsCrate = (phase === 'play' || phase === 'star') && hero.close === 0;
    hero.crate = follow(hero.crate, wantsCrate ? 1 : 0, 9, dt);
    if (hero.crate < .02) hero.crate = 0;
    updatePlay(dt);
    updateFlying(dt);
    updateBits(dt);
    if (star.on) star.t += dt;
    pointer.vx *= Math.exp(-9 * dt);

    ctx.drawImage(skyArt, 0, 0, W, H);
    if (view.lightning) drawLightning(dt);
    drawOrb(orbArt);
    ctx.drawImage(landArt, 0, ground - H * GROUND, W, H);
    if (leaving) {
      leaving.left -= dt / .9;
      ctx.globalAlpha = clamp(leaving.left, 0, 1);
      ctx.drawImage(leaving.sky, 0, 0, W, H);
      drawOrb(leaving.orb);
      ctx.drawImage(leaving.land, 0, ground - H * GROUND, W, H);
      ctx.globalAlpha = 1;
    }
    drawSnow(false);
    drawGround(view.ground);
    if (leaving) {
      ctx.globalAlpha = clamp(leaving.left, 0, 1); drawGround(leaving.ground); ctx.globalAlpha = 1;
      if (leaving.left <= 0) leaving = null;
    }
    drawTree();
    drawStar();
    for (const it of items) {
      if (it.kind === 'icicle') { drawIcicle(it); continue; }
      if (it.kind === 'thing') { drawFallingThing(it); continue; }
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(solo && it.kind === 'slipper' ? it.phase * 3 : Math.sin(it.phase) * .3 + it.spin);
      if (it.kind === 'slipper') drawSlipper(ctx, it.r, true); else drawOrnament(ctx, it.look, it.r, true);
      ctx.restore();
    }
    for (const f of flying) {
      const t = ease(clamp(f.t, 0, 1)), [x1, y1] = treePoint(f.slot), [x0, y0] = f.from;
      const midX = (x0 + x1) / 2, midY = Math.min(y0, y1) - 90 * unit;
      const x = lerp(lerp(x0, midX, t), lerp(midX, x1, t), t), y = lerp(lerp(y0, midY, t), lerp(midY, y1, t), t);
      ctx.save(); ctx.translate(x, y); ctx.rotate((1 - t) * 5);
      const r = lerp(f.kind === 'thing' ? f.r / 1.4 : f.r, tree.h * .034, t);
      if (f.kind === 'slipper') drawSlipper(ctx, r); else drawOrnament(ctx, f.look, r);
      ctx.restore();
    }

    const near = ease(hero.close), bigSize = Math.min(W * .95 / 80, H * .74 / 100);
    if (mate) drawPenguin(mate, mate.x, groundAt(mate.x) + 12 * unit, heroSize() * .95);
    drawPenguin(hero, lerp(hero.x, W / 2, near), lerp(heroY(), H * 1.04, near), lerp(heroSize(), bigSize, near));
    drawBits();
    drawSnow(true);

    placeBubble();
    if (phase === 'star') $('starBtn').style.transform = `translate(${star.x}px, ${star.y}px)`;
    requestAnimationFrame(frame);
  }

  /* =====================================================================
     12. Input: mouse hover, touch, keyboard, phone tilt
     ===================================================================== */
  function onMove(e) {
    if (paused) {                            // only the countdown lets the finger call the penguin back
      if (countdown) hero.goal = clamp(e.clientX, ...playZone());
      return;
    }
    if (pull.held) { dragOrb(e); return; }
    scene.style.cursor = onOrb(e) ? 'grab' : '';
    const arriving = !pointer.seen && e.pointerType === 'mouse';     // mouse just entered: do not wipe yet
    const from = pointer.seen ? [pointer.x, pointer.y] : [e.clientX, e.clientY];
    const dx = e.clientX - from[0];
    pointer.vx = dx * 60; pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true;

    if (phase === 'frost') { if (!arriving && !e.target.closest?.('button')) wipe(...from, pointer.x, pointer.y); return; }
    if (phase === 'play' || phase === 'star') { const [a, b] = playZone(); hero.goal = clamp(pointer.x, a, b); }
    if (hero.frozen) {
      hero.shake += Math.abs(dx);
      if (hero.shake > 170 * unit) { hero.shake = 0; crackIce(1); }
    }
    if (!calm && phase !== 'setup' && Math.random() < .22) bits.push({ kind: 'spark', x: pointer.x, y: pointer.y, vx: rand(-30, 30), vy: rand(-30, 10), life: .7, age: 0, size: rand(3, 6) * unit, spin: 3 });
  }

  addEventListener('pointermove', onMove);
  addEventListener('pointerdown', e => {
    if (e.target.closest?.('button, a, form, dialog')) return;
    if (paused) { onMove(e); return; }
    if (onOrb(e)) { grabOrb(e); return; }
    if (e.pointerType !== 'mouse') pointer.seen = false;     // a new finger must not draw a line from the last one
    onMove(e);
    crackIce(1);
    const onTree = Math.abs(e.clientX - W / 2) < tree.h * .3 && e.clientY < treeBase() && e.clientY > treeBase() - tree.h;
    if (phase !== 'frost' && onTree && phase !== 'play') {   // tap the tree to shake the snow off
      tree.swayV += pick([-1, 1]) * .7;
      burst(e.clientX, e.clientY, 9, 'snow');
    }
  });
  const letGo = e => {
    sound.unlock();
    if (pull.held) dropOrb(e);
    if (e.pointerType !== 'mouse') { pointer.x = pointer.y = -999; pointer.seen = false; }
  };
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);
  addEventListener('click', () => sound.unlock());           // Safari only starts audio from a real tap
  document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = -999; pointer.seen = false; });

  addEventListener('keydown', e => {
    sound.unlock();
    if ((e.key === 'Escape' || e.code === 'KeyP') && !$('pause').open) {
      pauseGame();
      if (paused) e.preventDefault();          // or the same Escape would close it again
    }
    if (paused) return;
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || (phase !== 'play' && phase !== 'star')) return;
    e.preventDefault();
    const [a, b] = playZone();
    hero.goal = clamp(hero.goal + step * 62 * unit, a, b);
    crackIce(.5);
  });

  // Tilting the phone blows the snow. iPhones ask for permission first, so they are skipped.
  if (typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) {
    addEventListener('deviceorientation', e => { tilt = clamp((e.gamma || 0) / 35, -1, 1); });
  }

  $('meltBtn').addEventListener('click', () => { sound.unlock(); melt(); });
  $('starBtn').addEventListener('click', lightTree);
  $('yesBtn').addEventListener('click', sayYes);
  $('againBtn').addEventListener('click', () => reset());
  $('retryBtn').addEventListener('click', startSolo);
  const goHome = () => { reset(); openSetup(); };
  $('homeBtn').addEventListener('click', goHome);
  $('pauseBtn').addEventListener('click', pauseGame);
  $('resumeBtn').addEventListener('click', () => $('pause').close());
  $('restartBtn').addEventListener('click', () => { stopPause(); if (solo) startSolo(); else reset(); });
  $('leaveBtn').addEventListener('click', () => { stopPause(); goHome(); });
  $('pause').addEventListener('close', () => { if (paused) countIn(3); });      // also reached with Escape or the back gesture
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
  $('makeOwn').addEventListener('click', makeOwn);
  $('copyReply').addEventListener('click', async e => {
    const button = e.currentTarget;
    if (!await Post.copy(replyText())) return;
    button.textContent = words().copied;
    setTimeout(() => { button.textContent = words().copyReply; }, 1600);
  });
  for (const button of document.querySelectorAll('[data-support]')) button.addEventListener('click', () => $('support').showModal());
  $('closeSupport').addEventListener('click', () => $('support').close());
  $('copyNumber').addEventListener('click', async e => {
    const button = e.currentTarget;
    if (!await Post.copy(Post.SUPPORT.number)) return;       // the number can still be selected by hand
    button.textContent = words().copied;
    setTimeout(() => { button.textContent = words().copyNumber; }, 1600);
  });
  addEventListener('hashchange', () => location.reload());   // another card was opened in the same tab
  let lastDodge = 0;
  const tryDodge = e => { e.preventDefault(); if (performance.now() - lastDodge < 350) return; lastDodge = performance.now(); dodge(); };
  for (const type of ['pointerenter', 'pointerdown', 'click']) $('noBtn').addEventListener(type, tryDodge);
  $('langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    applyLanguage();
    if (phase === 'frost') paintFrost();
  });
  $('soundBtn').addEventListener('click', e => {
    sound.on = !sound.on;
    e.currentTarget.setAttribute('aria-pressed', sound.on);
  });
  function setMode(next) {
    changeScenery(world, next);
    if (phase === 'frost' && wiped.size < 12) paintFrost();
  }
  prefersDark.addEventListener?.('change', e => { if (!savedMode()) setMode(e.matches ? 'dark' : 'light'); });
  addEventListener('resize', layout);

  /* =====================================================================
     13. Start
     ===================================================================== */
  showMode();
  reset();
  W = 0; layout();
  lastX = W / 2;
  if (card) hero.x = hero.goal = W / 2;
  else openSetup({ broken: location.hash.length > 1 && !challenge });
  requestAnimationFrame(frame);
  // Canvas text needs the web font to be loaded first
  document.fonts?.load('500 80px "Baloo Bhaijaan 2"', card ? card.to : 'ا')
    .then(() => { if (phase === 'frost' && wiped.size < 12) paintFrost(); else if (phase === 'setup') setGroundGoal(); })
    .catch(() => {});
})();
