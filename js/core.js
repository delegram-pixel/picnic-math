/* ==========================================================================
   Picnic Math — core: state, goals, navigation, confetti, dialogs, home
   ========================================================================== */
(function () {
  'use strict';

  const Art = window.PicnicArt;
  const Audio = window.PicnicAudio;
  const { icon, fruitSVG, cookieSVG, pipsHTML, numWord, cap, rand, prefersReduced, FRUITS } = Art;
  const { Sound, speak, stopSpeech } = Audio;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const PM = window.PM = window.PM || {};
  PM.$ = $; PM.$$ = $$;

  const STORAGE_KEY = 'picnic-math-v1';

  const GOALS = [
    { id: 'fill', label: 'Fill the blanket to 10', short: 'Fill the blanket', speech: 'fill the blanket to ten', mark: '10' },
    { id: 'share', label: 'Share cookies fairly', short: 'Share it fair', speech: 'share cookies fairly', mark: 'cookie' },
    { id: 'rounds', label: 'Play 3 picnic rounds', short: '3 picnic rounds', speech: 'play three picnic rounds', mark: '3' }
  ];
  const GOAL_MAP = Object.fromEntries(GOALS.map(g => [g.id, g]));
  PM.GOALS = GOALS;
  PM.GOAL_MAP = GOAL_MAP;

  const SHARE_ROUNDS = [
    { plates: 2, per: 2 },
    { plates: 3, per: 2 },
    { plates: 2, per: 3 },
    { plates: 4, per: 2 },
    { plates: 3, per: 3 },
    { plates: 2, per: 4 },
    { plates: 3, per: 4 },
    { plates: 4, per: 3 }
  ];
  PM.SHARE_ROUNDS = SHARE_ROUNDS;

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function freshGoals() {
    return { date: todayKey(), fill: false, share: false, rounds: 0 };
  }

  const app = {
    screen: 'home',
    soundOn: true,
    dialog: null,
    goals: freshGoals(),
    nextShareIndex: 0,
    totalRounds: 0
  };
  PM.app = app;

  /* ---------------------------------------------------------------- storage */

  function loadState() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw) return;
      if (typeof raw.soundOn === 'boolean') app.soundOn = raw.soundOn;
      if (typeof raw.totalRounds === 'number') app.totalRounds = Math.max(0, raw.totalRounds);
      if (raw.goals && raw.goals.date === todayKey()) {
        app.goals = {
          date: raw.goals.date,
          fill: !!raw.goals.fill,
          share: !!raw.goals.share,
          rounds: Math.max(0, Number(raw.goals.rounds) || 0)
        };
      } else {
        app.goals = freshGoals();
      }
      if (typeof raw.nextShareIndex === 'number' && isFinite(raw.nextShareIndex)) {
        app.nextShareIndex = ((raw.nextShareIndex % SHARE_ROUNDS.length) + SHARE_ROUNDS.length) % SHARE_ROUNDS.length;
      }
    } catch (e) { /* private browsing or file:// storage quirks: play on without saving */ }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        soundOn: app.soundOn,
        totalRounds: app.totalRounds,
        nextShareIndex: app.nextShareIndex,
        goals: app.goals
      }));
    } catch (e) { /* ignore */ }
  }
  PM.saveState = saveState;

  /* ------------------------------------------------------------------ goals */

  function goalDone(id) {
    if (id === 'fill') return !!app.goals.fill;
    if (id === 'share') return !!app.goals.share;
    return app.goals.rounds >= 3;
  }
  function goalProgress(id) {
    if (id === 'rounds') return Math.min(app.goals.rounds, 3);
    return goalDone(id) ? 1 : 0;
  }
  function doneGoalCount() { return GOALS.filter(g => goalDone(g.id)).length; }
  function goalSealHTML(id, done, extraClass) {
    const g = GOAL_MAP[id];
    const visual = g.mark === 'cookie'
      ? '<span class="seal-visual">' + cookieSVG() + '</span>'
      : '<span class="seal-visual">' + g.mark + '</span>';
    return '<span class="seal goal-' + id + (done ? ' is-done' : '') + (extraClass ? ' ' + extraClass : '') + '" aria-hidden="true">' + visual + '</span>';
  }
  function goalTrackHTML() {
    const done = doneGoalCount();
    const pct = Math.round((done / GOALS.length) * 100);
    return '<span class="goal-track-fill ' + (pct === 0 ? 'is-zero' : '') + '" style="width:' + pct + '%"></span>';
  }
  function goalRowMeta(id) {
    if (id === 'rounds') return goalProgress('rounds') + '/3';
    return goalDone(id) ? 'Earned' : 'To do';
  }
  function goalModalDesc(id) {
    const done = goalDone(id);
    if (id === 'fill') return done ? 'Sticker earned — ten spots, all full!' : 'Roll, count, and fill all 10 spots on the blanket.';
    if (id === 'share') return done ? 'Sticker earned — fair and square!' : 'Give every plate the same number of cookies.';
    return done ? 'Sticker earned — three rounds done!' : goalProgress('rounds') + ' of 3 rounds played today.';
  }
  PM.goalSealHTML = goalSealHTML;
  PM.goalTrackHTML = goalTrackHTML;
  PM.goalDone = goalDone;
  PM.goalProgress = goalProgress;
  PM.goalModalDesc = goalModalDesc;
  PM.doneGoalCount = doneGoalCount;

  function recordRound(kind) {
    const before = {};
    GOALS.forEach(g => { before[g.id] = goalDone(g.id); });
    if (kind === 'fill') app.goals.fill = true;
    if (kind === 'share') app.goals.share = true;
    app.goals.rounds = Math.min(99, app.goals.rounds + 1);
    app.totalRounds += 1;
    const newly = GOALS.filter(g => !before[g.id] && goalDone(g.id)).map(g => g.id);
    saveState();
    updateTopbar();
    return newly;
  }
  PM.recordRound = recordRound;

  function newGoalsHTML(newGoals) {
    if (!newGoals || !newGoals.length) return '';
    const label = newGoals.length === 1
      ? 'New sticker unlocked!'
      : cap(numWord(newGoals.length)) + ' new stickers unlocked!';
    return '<div class="unlock-row">' +
      '<span class="unlock-label">' + label + '</span>' +
      '<div class="unlock-seals">' +
      newGoals.map(id => '<span class="unlock-seal">' + goalSealHTML(id, true) + '<span>' + GOAL_MAP[id].short + '</span></span>').join('') +
      '</div></div>';
  }
  PM.newGoalsHTML = newGoalsHTML;

  function stickerSpeechSuffix(newGoals) {
    if (!newGoals || !newGoals.length) return '';
    if (newGoals.length === 1) return ' You earned a sticker: ' + GOAL_MAP[newGoals[0]].speech + '.';
    return ' You earned ' + numWord(newGoals.length) + ' new stickers!';
  }
  PM.stickerSpeechSuffix = stickerSpeechSuffix;

  /* ----------------------------------------------------------------- topbar */

  function updateTopbar() {
    const done = doneGoalCount();
    const count = document.getElementById('goalChipCount');
    const chip = document.getElementById('goalsBtn');
    if (count) count.textContent = done + '/3';
    if (chip) {
      chip.classList.toggle('is-complete', done === 3);
      chip.setAttribute('aria-label', "Today's goals: " + done + ' of 3 done. Open goals.');
    }
    const sound = document.getElementById('soundBtn');
    if (sound) {
      sound.classList.toggle('is-muted', !app.soundOn);
      sound.setAttribute('aria-pressed', String(!!app.soundOn));
      sound.setAttribute('aria-label', app.soundOn ? 'Turn sound off' : 'Turn sound on');
    }
  }
  PM.updateTopbar = updateTopbar;

  function toggleSound() {
    app.soundOn = !app.soundOn;
    if (!app.soundOn) stopSpeech();
    saveState();
    updateTopbar();
    if (app.soundOn) {
      Sound.unlock();
      Sound.tap();
      speak('Sound is on.');
    }
  }

  /* ------------------------------------------------------------- confetti fx */

  const CONFETTI_COLORS = ['#EF5D46', '#FFD15C', '#5EA867', '#2A93A2', '#D65078', '#FFF7E2', '#F7A23B', '#7075DB'];
  const CONFETTI_SHAPES = ['rect', 'circle', 'leaf', 'ribbon'];
  let confettiRainTimer = null;

  function clearConfetti() {
    if (confettiRainTimer) { clearInterval(confettiRainTimer); confettiRainTimer = null; }
  }
  PM.clearConfetti = clearConfetti;

  function confettiPiece(x, y, opts) {
    const layer = document.getElementById('fxLayer');
    if (!layer) return;
    const o = opts || {};
    const piece = document.createElement('i');
    piece.className = 'confetti shape-' + (o.shape || 'rect');
    piece.style.background = o.color || CONFETTI_COLORS[rand(0, CONFETTI_COLORS.length - 1)];
    piece.style.left = x + 'px';
    piece.style.top = y + 'px';
    layer.appendChild(piece);
    const dx = o.dx || 0;
    const dy = o.dy || 0;
    const rot = o.rot || 360;
    const arc = o.arc || 0;
    const keyframes = [
      { transform: 'translate(-50%, -50%) translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1, offset: 0 },
      { transform: 'translate(-50%, -50%) translate(' + (dx * 0.55) + 'px, ' + (dy * 0.55 - arc) + 'px) rotate(' + (rot * 0.6) + 'deg) scale(1)', opacity: 1, offset: 0.55 },
      { transform: 'translate(-50%, -50%) translate(' + dx + 'px, ' + dy + 'px) rotate(' + rot + 'deg) scale(' + (o.endScale || 0.88) + ')', opacity: 0.88, offset: 1 }
    ];
    const anim = piece.animate(keyframes, {
      duration: o.duration || 1900,
      delay: o.delay || 0,
      easing: o.easing || 'cubic-bezier(.16,.72,.32,1)',
      fill: 'backwards'
    });
    anim.onfinish = () => piece.remove();
    anim.oncancel = () => piece.remove();
  }

  function celebrateConfetti() {
    if (prefersReduced()) return;
    clearConfetti();
    const W = window.innerWidth;
    const H = window.innerHeight;

    // Two corner poppers
    [[-20, H + 10, 1], [W + 20, H + 10, -1]].forEach((start, side) => {
      for (let i = 0; i < 16; i++) {
        confettiPiece(start[0], start[1], {
          dx: start[2] * rand(W * 0.12, W * 0.52) + rand(-30, 30),
          dy: -rand(H * 0.42, H * 0.82),
          rot: rand(360, 900) * (Math.random() < 0.5 ? -1 : 1),
          arc: rand(0, 30),
          shape: CONFETTI_SHAPES[rand(0, 3)],
          color: CONFETTI_COLORS[rand(0, CONFETTI_COLORS.length - 1)],
          duration: rand(1500, 2300),
          delay: side * 60 + rand(0, 180),
          endScale: 0.7
        });
      }
    });

    // Gentle fruit-and-leaf rain from the top
    let ticks = 0;
    confettiRainTimer = setInterval(() => {
      ticks += 1;
      for (let k = 0; k < 2; k++) {
        const x = rand(0, W);
        const y = -24;
        const isLeaf = Math.random() < 0.28;
        confettiPiece(x, y, {
          dx: rand(-130, 130),
          dy: H * rand(0.72, 1.02) + 40,
          rot: rand(180, 720) * (Math.random() < 0.5 ? -1 : 1),
          arc: rand(10, 45),
          shape: isLeaf ? 'leaf' : (Math.random() < 0.45 ? 'circle' : (Math.random() < 0.6 ? 'ribbon' : 'rect')),
          color: isLeaf ? (Math.random() < 0.5 ? '#5EA867' : '#9BCB52') : CONFETTI_COLORS[rand(0, CONFETTI_COLORS.length - 1)],
          duration: rand(1900, 2800),
          delay: rand(0, 60),
          endScale: 0.9
        });
      }
      if (ticks >= 28) clearConfetti();
    }, 55);
  }
  PM.celebrateConfetti = celebrateConfetti;

  /* ----------------------------------------------------------------- dialogs */

  let lastFocusEl = null;
  let dialogSeq = 0;

  function openDialog(html, opts) {
    const o = opts || {};
    if (!app.dialog) lastFocusEl = document.activeElement;
    dialogSeq += 1;
    app.dialog = { type: o.type || 'modal', dismissible: o.dismissible !== false, seq: dialogSeq };
    const root = document.getElementById('modalRoot');
    root.innerHTML = html;
    document.body.classList.add('modal-open');
    const id = dialogSeq;
    requestAnimationFrame(() => {
      if (!app.dialog || app.dialog.seq !== id) return;
      const auto = root.querySelector('[data-autofocus]') || root.querySelector('button, [href], [tabindex="0"]') || root.querySelector('[role="dialog"]');
      if (auto) {
        try { auto.focus({ preventScroll: true }); } catch (e) { auto.focus(); }
      }
    });
  }
  PM.openDialog = openDialog;

  function closeDialog(opts) {
    const o = opts || {};
    if (!app.dialog) return;
    app.dialog = null;
    const root = document.getElementById('modalRoot');
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    if (o.restore !== false && lastFocusEl && document.contains(lastFocusEl)) {
      try { lastFocusEl.focus({ preventScroll: true }); } catch (e) { /* no-op */ }
    }
    lastFocusEl = null;
  }
  PM.closeDialog = closeDialog;

  function trapFocus(e) {
    const root = document.getElementById('modalRoot');
    const focusables = $$('button, a[href], area[href], input, select, textarea, [tabindex]', root)
      .filter(el => {
        if (el.disabled) return false;
        if (el.getAttribute('tabindex') === '-1') return false;
        if (el.closest('svg')) return false; // icon <use href> is not a tab stop
        if (el.getAttribute('aria-hidden') === 'true') return false;
        return el.getClientRects().length > 0;
      });
    if (!focusables.length) { e.preventDefault(); return; }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (!root.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------- home */

  function homeHTML() {
    const fruitRow = ['strawberry', 'clementine', 'lime', 'blueberry', 'peach', 'strawberry'];
    let cells = '';
    for (let i = 0; i < 10; i++) {
      const type = fruitRow[i];
      cells += '<span class="mini-cell">' +
        (type ? '<span class="fruit-art" style="display:block;width:88%;height:88%;animation:artBob 3.2s ease-in-out infinite;animation-delay:' + (i * -0.35) + 's" aria-hidden="true">' + fruitSVG(type) + '</span>' : '') +
        '</span>';
    }
    const miniAdd = '<span class="card-art" aria-hidden="true">' +
      '<span class="mini-frame">' + cells + '</span>' +
      '<span class="mini-die">' + pipsHTML(3) + '</span>' +
      '<span class="art-spark s1">' + icon('spark') + '</span>' +
      '<span class="art-spark s2">' + icon('spark') + '</span>' +
      '<span class="art-spark s3">' + icon('spark') + '</span>' +
      '</span>';

    const plate = '<span class="mini-plate">' +
      '<span class="mini-cookie pos-a">' + cookieSVG() + '</span>' +
      '<span class="mini-cookie pos-b">' + cookieSVG() + '</span>' +
      '</span>';
    const miniShare = '<span class="card-art" aria-hidden="true">' +
      '<span class="mini-plates">' + plate + plate + plate +
      '<span class="art-spark s1">' + icon('spark') + '</span>' +
      '<span class="art-spark s2">' + icon('spark') + '</span>' +
      '</span>' +
      '</span>';

    const goalRows = GOALS.map(g => {
      const done = goalDone(g.id);
      return '<li class="goal-row' + (done ? ' is-done' : '') + '">' +
        goalSealHTML(g.id, done) +
        '<span class="goal-row-label">' + g.label + '</span>' +
        '<span class="goal-row-meta">' + goalRowMeta(g.id) + '</span>' +
        '</li>';
    }).join('');

    const done = doneGoalCount();

    return '' +
      '<section class="screen home" aria-labelledby="homeTitle">' +
        '<div class="home-grid">' +
          '<div class="intro-copy">' +
            '<p class="kicker reveal" style="--d:.02s">' + icon('spark') + ' A tiny numbers picnic</p>' +
            '<h1 class="hero-title reveal" id="homeTitle" tabindex="-1" style="--d:.08s">' +
              '<span class="title-line">Picnic</span>' +
              '<span class="title-line title-math">Math<span class="title-bang">!</span></span>' +
            '</h1>' +
            '<p class="tagline reveal" style="--d:.16s">Count it. Add it. Share it.</p>' +
            '<p class="lede reveal" style="--d:.22s">Two hands-on games for little number brains — with fruit, cookies, and no rush at all. Pick a picnic to begin.</p>' +
          '</div>' +

          '<div class="games" aria-label="Pick a game">' +
            '<button class="game-card card-add" type="button" data-action="open" data-game="add">' +
              '<span class="card-tag">' + icon('spark') + ' Counting + adding</span>' +
              miniAdd +
              '<span class="card-copy">' +
                '<span class="card-title">Make 10</span>' +
                '<span class="card-desc">Roll, count, and fill the blanket.</span>' +
                '<span class="cta">Let’s play<span class="cta-icon">' + icon('arrow') + '</span></span>' +
              '</span>' +
            '</button>' +

            '<button class="game-card card-share" type="button" data-action="open" data-game="share">' +
              '<span class="card-tag">' + icon('spark') + ' Fair sharing + equal groups</span>' +
              miniShare +
              '<span class="card-copy">' +
                '<span class="card-title">Share Fair</span>' +
                '<span class="card-desc">Give every plate the same.</span>' +
                '<span class="cta">Let’s share<span class="cta-icon">' + icon('arrow') + '</span></span>' +
              '</span>' +
            '</button>' +
          '</div>' +

          '<aside class="goals-card" aria-labelledby="homeGoalsTitle">' +
            '<div class="goals-head">' +
              '<h2 id="homeGoalsTitle">Today’s picnic goals</h2>' +
              '<span class="goals-count">' + done + ' of 3 stickers</span>' +
            '</div>' +
            '<div class="goal-track" role="progressbar" aria-label="Goals completed today" aria-valuemin="0" aria-valuemax="3" aria-valuenow="' + done + '">' + goalTrackHTML() + '</div>' +
            '<ul class="goal-list">' + goalRows + '</ul>' +
          '</aside>' +
        '</div>' +
      '</section>';
  }

  function renderHome() {
    const main = document.getElementById('main');
    main.innerHTML = homeHTML();
    main.dataset.screen = 'home';
    document.body.dataset.screen = 'home';
  }
  PM.renderHome = renderHome;

  function focusLater(sel) {
    requestAnimationFrame(() => {
      const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
      if (el && el.focus) {
        try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
      }
    });
  }
  PM.focusLater = focusLater;

  function goHome() {
    if (app.dialog) closeDialog({ restore: false });
    clearConfetti();
    if (PM.cancelAddAsync) PM.cancelAddAsync();
    if (PM.cancelShareAsync) PM.cancelShareAsync();
    stopSpeech();
    app.screen = 'home';
    renderHome();
    updateTopbar();
    window.scrollTo(0, 0);
    focusLater('#homeTitle');
    Sound.tap();
  }
  PM.goHome = goHome;

  function openGame(game) {
    if (game !== 'add' && game !== 'share') return;
    if (app.dialog) closeDialog({ restore: false });
    clearConfetti();
    stopSpeech();
    Sound.unlock();
    Sound.tap();
    app.screen = game;
    document.body.dataset.screen = game;
    if (game === 'add') {
      if (PM.startAddSession) PM.startAddSession();
    } else if (PM.startShareSession) {
      PM.startShareSession();
    }
    window.scrollTo(0, 0);
  }
  PM.openGame = openGame;

  /* ----------------------------------------------------- shared drag helpers */

  let drag = null;

  function clearDropHighlights() {
    $$('.is-drop-target').forEach(el => el.classList.remove('is-drop-target'));
  }

  /* FLIP helper: animate an element from a captured rect to where it now sits. */
  function flipElement(fromRect, el, opts) {
    if (!fromRect || !el || prefersReduced()) return false;
    const to = el.getBoundingClientRect();
    if (!to.width || !to.height) return false;
    const o = opts || {};
    const dx = (fromRect.left + fromRect.width / 2) - (to.left + to.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (to.top + to.height / 2);
    const sx = fromRect.width / to.width;
    const sy = fromRect.height / to.height;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.03 && Math.abs(sy - 1) < 0.03) return false;
    const lift = o.lift == null ? -22 : o.lift;
    const tilt = o.tilt == null ? 0 : o.tilt;
    const sMid = (sx + sy) / 2;
    const frames = o.arc === false
      ? [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 1, offset: 0 },
          { transform: 'translate(0px,0px) scale(1,1)', opacity: 1, offset: 1 }
        ]
      : [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 1, offset: 0 },
          { transform: 'translate(' + (dx * 0.4) + 'px,' + (dy * 0.4 + lift) + 'px) scale(' + sMid + ',' + sMid + ') rotate(' + tilt + 'deg)', opacity: 1, offset: 0.55 },
          { transform: 'translate(0px,0px) scale(1,1) rotate(0deg)', opacity: 1, offset: 1 }
        ];
    try {
      el.animate(frames, { duration: o.duration || 420, easing: o.easing || 'cubic-bezier(.22,.85,.3,1.05)' });
      return true;
    } catch (e) { return false; }
  }
  PM.flipElement = flipElement;

  function targetAt(x, y) {
    const under = document.elementFromPoint(x, y);
    if (!drag) return null;
    if (drag.kind === 'fruit') {
      const frame = document.getElementById('tenFrame');
      if (frame) {
        const r = frame.getBoundingClientRect();
        if (x >= r.left - 34 && x <= r.right + 34 && y >= r.top - 34 && y <= r.bottom + 34) {
          return { kind: 'frame', el: frame };
        }
      }
      return null;
    }
    if (!under || !under.closest) return null;
    const plate = under.closest('.plate');
    if (plate) return { kind: 'plate', index: Number(plate.dataset.plate), el: plate };
    const tray = under.closest('.cookie-tray');
    if (tray) return { kind: 'tray', el: tray };
    return null;
  }

  function moveGhost(x, y) {
    if (!drag || !drag.ghost) return;
    drag.ghost.style.left = x + 'px';
    drag.ghost.style.top = y + 'px';
  }

  function startDrag() {
    if (!drag) return;
    drag.dragging = true;
    drag.el.classList.add('is-dragging');
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.style.width = drag.width + 'px';
    ghost.style.height = drag.height + 'px';
    ghost.style.setProperty('--ghost-rot', drag.kind === 'cookie' ? '-7deg' : '-4deg');
    ghost.innerHTML = drag.el.innerHTML;
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    moveGhost(drag.lastX, drag.lastY);
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target && e.target.closest ? e.target.closest('.fruit-btn, .cookie') : null;
    if (!target) return;
    const isFruit = target.classList.contains('fruit-btn');
    if (isFruit) {
      if (app.screen !== 'add' || !PM.canPlaceFruit || !PM.canPlaceFruit()) return;
    } else {
      if (app.screen !== 'share' || !PM.canMoveCookie || !PM.canMoveCookie(Number(target.dataset.cid))) return;
    }
    e.preventDefault();
    Sound.unlock();
    const rect = target.getBoundingClientRect();
    drag = {
      kind: isFruit ? 'fruit' : 'cookie',
      el: target,
      pointerId: e.pointerId,
      cid: Number(target.dataset.cid),
      startX: e.clientX, startY: e.clientY,
      lastX: e.clientX, lastY: e.clientY,
      width: rect.width, height: rect.height,
      dragging: false, ghost: null
    };
    try { target.setPointerCapture(e.pointerId); } catch (err) { /* no-op */ }
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  }

  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    if (!drag.dragging) {
      const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (dist > 7) startDrag();
    }
    if (!drag.dragging) return;
    moveGhost(e.clientX, e.clientY);
    clearDropHighlights();
    const t = targetAt(e.clientX, e.clientY);
    if (t && t.el) t.el.classList.add('is-drop-target');
  }

  function finishDrag() {
    if (!drag) return;
    const d = drag;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    clearDropHighlights();
    try { d.el.releasePointerCapture(d.pointerId); } catch (err) { /* no-op */ }
    d.el.classList.remove('is-dragging');
    if (d.ghost) d.ghost.remove();
    drag = null;
  }

  function onPointerUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const d = drag;
    const wasDragging = d.dragging;
    const drop = wasDragging ? targetAt(e.clientX, e.clientY) : null;
    if (wasDragging && d.ghost) d.ghost.remove();
    finishDrag();
    const releaseRect = { left: e.clientX - d.width / 2, top: e.clientY - d.height / 2, width: d.width, height: d.height };
    if (!wasDragging) {
      if (d.kind === 'fruit') {
        if (PM.placeFruit) PM.placeFruit(d.cid);
      } else if (PM.handleCookieTap) {
        PM.handleCookieTap(d.cid);
      }
      return;
    }
    if (d.kind === 'fruit') {
      if (drop && drop.kind === 'frame') {
        if (PM.placeFruit) PM.placeFruit(d.cid, releaseRect);
      } else {
        Sound.tap();
      }
    } else if (drop && drop.kind === 'plate') {
      if (PM.handleCookieDrop) PM.handleCookieDrop(d.cid, { where: 'plate', index: drop.index }, releaseRect);
    } else if (drop && drop.kind === 'tray') {
      if (PM.handleCookieDrop) PM.handleCookieDrop(d.cid, { where: 'tray' }, releaseRect);
    } else {
      Sound.tap();
    }
  }

  function onPointerCancel() { finishDrag(); }

  /* ------------------------------------------------------ document handlers */

  function onDocumentClick(e) {
    const el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    if (action === 'tap-fruit') {
      if (e.detail === 0) {
        Sound.unlock();
        if (PM.placeFruit) PM.placeFruit(Number(el.dataset.cid), el.getBoundingClientRect());
      }
      return;
    }
    if (action === 'tap-cookie') {
      if (e.detail === 0) {
        Sound.unlock();
        if (PM.handleCookieTap) PM.handleCookieTap(Number(el.dataset.cid));
      }
      return;
    }
    switch (action) {
      case 'open': openGame(el.dataset.game); break;
      case 'go-home': goHome(); break;
      case 'close-dialog': closeDialog(); break;
      case 'tidy': if (PM.tidyShare) PM.tidyShare(); break;
      case 'reset-add': if (PM.resetAdd) PM.resetAdd(); break;
      case 'reset-share': if (PM.restartShareRound) PM.restartShareRound(); break;
      case 'replay-add': closeDialog({ restore: false }); if (PM.replayAdd) PM.replayAdd(); break;
      case 'share-another': closeDialog({ restore: false }); if (PM.shareAnother) PM.shareAnother(); break;
      default: break;
    }
  }

  function onDocumentKeydown(e) {
    if (!app.dialog) return;
    if (e.key === 'Escape' && app.dialog.dismissible) {
      e.preventDefault();
      closeDialog();
      return;
    }
    if (e.key === 'Tab') trapFocus(e);
  }

  /* ------------------------------------------------------------------- init */

  function init() {
    loadState();
    Audio.init(() => app.soundOn);
    updateTopbar();
    renderHome();

    document.getElementById('brandBtn').addEventListener('click', () => {
      if (app.screen === 'home') {
        Sound.unlock();
        Sound.tap();
        window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
      } else {
        goHome();
      }
    });
    document.getElementById('goalsBtn').addEventListener('click', () => {
      Sound.unlock();
      Sound.tap();
      if (PM.openGoalsDialog) PM.openGoalsDialog();
    });
    document.getElementById('grownupsBtn').addEventListener('click', () => {
      Sound.unlock();
      Sound.tap();
      if (PM.openGrownupsDialog) PM.openGrownupsDialog();
    });
    document.getElementById('soundBtn').addEventListener('click', toggleSound);

    const modalRoot = document.getElementById('modalRoot');
    modalRoot.addEventListener('click', (e) => {
      if (!app.dialog || !app.dialog.dismissible) return;
      if (e.target === modalRoot || (e.target.classList && e.target.classList.contains('overlay'))) closeDialog();
    });

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('pointerdown', onPointerDown);
  }

  PM.init = init;
})();
