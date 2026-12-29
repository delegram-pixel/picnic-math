/* ==========================================================================
   Picnic Math — Make 10: roll, count fruit onto a ten-frame, make ten
   ========================================================================== */
(function () {
  'use strict';

  const Art = window.PicnicArt;
  const Audio = window.PicnicAudio;
  const PM = window.PM;
  const { FRUITS, FRUIT_MAP, icon, fruitSVG, basketSVG, pipsHTML, fruitWord, numWord, cap, rand, prefersReduced } = Art;
  const { Sound, speak, speakAsync, stopSpeech } = Audio;
  const $ = PM.$;

  const ROLL_MS = 680;
  const SETTLE_MS = 400;
  const CELEBRATE_DELAY = 700;

  let runSeq = 0;
  let add = null;
  let tumbleTimer = null;
  const timers = new Set();

  function freshAdd() {
    runSeq += 1;
    return {
      run: runSeq,
      phase: 'ready',
      filled: [],       // [{ cid, type }] in blanket order
      groups: [],       // [{ type, count }] one per roll
      tray: [],         // [{ cid, type, isNew }]
      die: 0,
      rollFace: 0,
      counting: false,
      lastEquation: null, // { prev, add, total, type }
      groupSeq: 0,
      itemSeq: 0,
      lastPlaced: -1,
      prompt: 'Roll the die, then count out fruit onto the blanket.',
      promptAction: ''
    };
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearTimers() {
    timers.forEach(id => clearTimeout(id));
    timers.clear();
    if (tumbleTimer) {
      clearInterval(tumbleTimer);
      tumbleTimer = null;
    }
  }

  /* ------------------------------------------------------------- rendering */

  function shellHTML() {
    let cells = '';
    for (let i = 0; i < 10; i++) cells += '<div class="cell" data-index="' + i + '"></div>';
    return '' +
      '<section class="screen game game-add" aria-labelledby="gameTitle">' +
        '<div class="game-panel">' +
          '<div class="panel-ribbon top" aria-hidden="true"></div>' +
          '<div class="panel-ribbon bottom" aria-hidden="true"></div>' +
          '<header class="game-head">' +
            '<div class="game-title-wrap">' +
              '<span class="game-kicker">Counting + adding to 10</span>' +
              '<h1 class="game-title" id="gameTitle" tabindex="-1">Make 10</h1>' +
            '</div>' +
            '<div class="prompt-bubble">' +
              '<span class="prompt-bee" aria-hidden="true">' + icon('bee') + '</span>' +
              '<div class="prompt-content">' +
                '<p id="promptText" role="status" aria-live="polite">' + add.prompt + '</p>' +
                '<span id="promptAction"></span>' +
              '</div>' +
            '</div>' +
            '<div class="game-tools">' +
              '<button class="tool-btn" id="countBtn" type="button" data-action="count" aria-label="Count with me">' + icon('volume') + ' Count with me</button>' +
              '<button class="icon-btn" type="button" data-action="reset-add" aria-label="Start over with a new blanket">' + icon('refresh') + '</button>' +
            '</div>' +
          '</header>' +
          '<div class="add-layout">' +
            '<div class="roll-station station">' +
              '<button class="die is-idle" id="dieBtn" type="button" aria-label="Roll the die"><span class="die-q" aria-hidden="true">?</span></button>' +
              '<button class="btn btn-tomato btn-big roll-btn" id="rollBtn" type="button">' + icon('spark') + ' Roll the die</button>' +
              '<p class="roll-hint">Roll, then tap or drag each fruit onto the blanket.</p>' +
            '</div>' +
            '<div class="frame-station station">' +
              '<div class="ten-frame" id="tenFrame" role="group" aria-label="Ten-frame blanket, 0 of 10 filled">' + cells + '</div>' +
              '<div class="equation-card is-empty" id="addEquation"></div>' +
            '</div>' +
            '<div class="tray-station station">' +
              '<div class="tray-label">Fruit to add</div>' +
              '<div class="fruit-tray" id="fruitTray"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function renderPrompt() {
    const t = $('#promptText');
    if (t) t.textContent = add.prompt;
    const a = $('#promptAction');
    if (a) a.innerHTML = add.promptAction || '';
  }

  function dieMode() {
    if (add.phase === 'rolling') return 'rolling';
    if (add.phase === 'ready') return 'idle';
    return 'settled';
  }

  function renderDie() {
    const die = $('#dieBtn');
    if (!die) return;
    const mode = dieMode();
    if (die.dataset.mode !== mode) {
      die.dataset.mode = mode;
      die.classList.remove('is-idle', 'is-rolling', 'is-settled');
      die.classList.add('is-' + mode);
      if (mode === 'idle') die.innerHTML = '<span class="die-q" aria-hidden="true">?</span>';
      else if (mode === 'settled') die.innerHTML = pipsHTML(add.rollFace);
    }
    if (add.phase === 'ready') die.setAttribute('aria-label', 'Roll the die');
    else if (add.phase === 'rolling') die.setAttribute('aria-label', 'Rolling the die');
    else if (add.phase === 'placing' || add.phase === 'settling') die.setAttribute('aria-label', 'Die shows ' + add.rollFace + '. Add the fruit first.');
    else die.setAttribute('aria-label', 'Die shows ' + add.rollFace + '. Blanket is full.');
  }

  function renderFrame() {
    const frame = $('#tenFrame');
    if (!frame) return;
    let html = '';
    for (let i = 0; i < 10; i++) {
      const item = add.filled[i];
      const isNew = i === add.lastPlaced;
      html += '<div class="cell' + (item ? ' is-filled' : '') + '" data-index="' + i + '"' +
        (item ? ' data-fruit="' + item.type + '"' : '') + '>' +
        (item
          ? '<span class="fruit-tile' + (isNew ? ' is-new' : '') + '">' + fruitSVG(item.type) + '</span>'
          : '') +
        '</div>';
    }
    frame.innerHTML = html;
    frame.setAttribute('aria-label', 'Ten-frame blanket, ' + add.filled.length + ' of 10 filled');
    add.lastPlaced = -1;
  }

  function renderTray() {
    const tray = $('#fruitTray');
    if (!tray) return;
    if (!add.tray.length) {
      let msg = 'Roll the die for more fruit.';
      if (add.phase === 'rolling') msg = 'Rolling the die…';
      else if (add.phase === 'placing' || add.phase === 'settling') msg = 'All added!';
      else if (add.phase === 'full') msg = 'Ten on the blanket!';
      tray.innerHTML = '<div class="tray-empty">' + basketSVG() + '<span>' + msg + '</span></div>';
      return;
    }
    tray.innerHTML = add.tray.map((item, i) => {
      const f = FRUIT_MAP[item.type] || FRUITS[0];
      return '<button class="fruit-btn' + (item.isNew ? ' is-new' : '') + '" type="button" data-cid="' + item.cid +
        '" data-fruit="' + item.type + '" data-action="tap-fruit" style="--i:' + i +
        '" aria-label="Add a ' + f.one + ' to the blanket">' + fruitSVG(item.type) + '</button>';
    }).join('');
    add.tray.forEach(item => { item.isNew = false; });
  }

  function equationInner(eq) {
    const f = FRUIT_MAP[eq.type] || FRUITS[0];
    const word = eq.total === 1 ? 'fruit' : 'fruits';
    return '' +
      '<span class="sr-only">' + eq.prev + ' plus ' + eq.add + ' equals ' + eq.total + ' ' + word + '.</span>' +
      '<span class="eq-num" aria-hidden="true" style="--eq-color:' + f.ink + '">' + eq.prev + '</span>' +
      '<span class="eq-op" aria-hidden="true">+</span>' +
      '<span class="eq-num" aria-hidden="true" style="--eq-color:' + f.ink + '">' + eq.add + '</span>' +
      '<span class="eq-op" aria-hidden="true">=</span>' +
      '<span class="eq-total' + (eq.total === 10 ? ' is-ten' : '') + '" aria-hidden="true">' + eq.total + '</span>' +
      '<span class="eq-word" aria-hidden="true">' + word + '</span>';
  }

  function renderEquation(fresh) {
    const card = $('#addEquation');
    if (!card) return;
    if (!add.lastEquation) {
      card.className = 'equation-card is-empty';
      card.innerHTML = '<span class="equation-empty">' + icon('spark') + ' Your number sentence will appear here</span>';
      return;
    }
    card.className = 'equation-card';
    card.innerHTML = equationInner(add.lastEquation);
    if (fresh) {
      // restart the pop even when the class was already present
      card.classList.remove('is-fresh');
      void card.offsetWidth;
      card.classList.add('is-fresh');
    }
  }

  function syncTools() {
    const die = $('#dieBtn');
    const roll = $('#rollBtn');
    const count = $('#countBtn');
    const ready = add.phase === 'ready' && !add.counting;
    if (die) die.disabled = !ready;
    if (roll) roll.disabled = !ready;
    if (count) count.disabled = !(add.phase === 'ready' && add.filled.length > 0) || add.counting;
  }

  function bindShell() {
    const roll = $('#rollBtn');
    const die = $('#dieBtn');
    const count = $('#countBtn');
    if (roll) roll.addEventListener('click', () => { startRoll(); });
    if (die) die.addEventListener('click', () => { startRoll(); });
    if (count) count.addEventListener('click', () => { countWithMe(); });
    renderDie();
    renderFrame();
    renderTray();
    renderEquation(false);
    renderPrompt();
    syncTools();
  }

  /* -------------------------------------------------------------- game flow */

  function canPlaceFruit() {
    return !!add && add.phase === 'placing' && add.tray.length > 0 && add.filled.length < 10;
  }

  function startRoll() {
    if (!add || add.phase !== 'ready' || add.tray.length || add.filled.length >= 10) return;
    const run = add.run;
    const max = Math.min(3, 10 - add.filled.length);
    const value = rand(1, max);

    add.phase = 'rolling';
    add.rollFace = value;
    add.prompt = 'Rolling…';
    renderPrompt();
    syncTools();
    Sound.roll();

    const die = $('#dieBtn');
    if (die) {
      die.dataset.mode = 'rolling';
      die.classList.remove('is-idle', 'is-settled');
      die.classList.add('is-rolling');
      die.innerHTML = pipsHTML(rand(1, 6));
    }
    if (tumbleTimer) clearInterval(tumbleTimer);
    tumbleTimer = setInterval(() => {
      const d = $('#dieBtn');
      if (d) d.innerHTML = pipsHTML(rand(1, 6));
    }, 70);

    later(() => {
      if (run !== add.run) return;
      if (tumbleTimer) { clearInterval(tumbleTimer); tumbleTimer = null; }
      add.groupSeq += 1;
      const type = FRUITS[(add.groupSeq - 1) % FRUITS.length].id;
      add.tray = [];
      for (let i = 0; i < value; i++) {
        add.itemSeq += 1;
        add.tray.push({ cid: add.itemSeq, type: type, isNew: true });
      }
      add.groups.push({ type: type, count: value });
      add.phase = 'placing';
      add.prompt = 'You rolled ' + numWord(value) + '! ' + (value === 1
        ? 'Tap the fruit to add it to the blanket.'
        : 'Tap or drag each fruit onto the blanket.');
      renderDie();
      renderTray();
      renderPrompt();
      syncTools();
      Sound.land();
      if (value === 1) speak('You rolled one. Tap the fruit to add it to the blanket.');
      else speak('You rolled ' + numWord(value) + '. Tap or drag each fruit onto the blanket.');
      PM.focusLater('#fruitTray .fruit-btn');
    }, ROLL_MS);
  }

  function placeFruit(cid, releaseRect) {
    if (!canPlaceFruit()) return;
    const idx = add.tray.findIndex(item => item.cid === cid);
    if (idx === -1) return;
    const targetIndex = add.filled.length;
    const srcBtn = document.querySelector('.fruit-btn[data-cid="' + cid + '"]');
    const srcRect = releaseRect || (srcBtn ? srcBtn.getBoundingClientRect() : null);
    const item = add.tray.splice(idx, 1)[0];
    add.filled.push({ cid: item.cid, type: item.type });

    const willFlip = !prefersReduced() && !!srcRect;
    add.lastPlaced = willFlip ? -1 : targetIndex;
    const trayEmpty = add.tray.length === 0;
    if (trayEmpty) add.phase = 'settling';

    renderFrame();
    renderTray();
    renderDie();
    syncTools();

    if (willFlip) {
      const tile = document.querySelector('#tenFrame .cell[data-index="' + targetIndex + '"] .fruit-tile');
      PM.flipElement(srcRect, tile, { lift: -26, tilt: -10, duration: 420 });
    }
    Sound.fruit(targetIndex);

    if (trayEmpty) {
      const run = add.run;
      later(() => {
        if (run === add.run && add.phase === 'settling') finishGroup();
      }, SETTLE_MS);
    } else {
      PM.focusLater('#fruitTray .fruit-btn');
    }
  }

  function finishGroup() {
    if (!add || add.phase !== 'settling') return;
    const run = add.run;
    const total = add.filled.length;
    const lastGroup = add.groups[add.groups.length - 1];
    const count = lastGroup.count;
    const type = lastGroup.type;
    const prev = total - count;
    add.lastEquation = { prev: prev, add: count, total: total, type: type };
    renderEquation(true);

    if (total >= 10) {
      add.phase = 'full';
      add.prompt = 'Ten! You filled the blanket!';
      renderPrompt();
      renderTray();
      renderDie();
      syncTools();
      const newGoals = PM.recordRound('fill');
      Sound.success();
      const words = cap(numWord(prev)) + ' and ' + numWord(count) + ' make ten.';
      speak('Ten! You made ten! ' + words + PM.stickerSpeechSuffix(newGoals));
      PM.celebrateConfetti();
      if (newGoals.length) later(() => { if (run === add.run) Sound.sticker(); }, 520);
      later(() => {
        if (run === add.run) openCelebration(newGoals, prev, count);
      }, CELEBRATE_DELAY);
      return;
    }

    add.phase = 'ready';
    add.prompt = prev > 0
      ? cap(numWord(prev)) + ' and ' + numWord(count) + ' make ' + numWord(total) + '. Roll again!'
      : cap(numWord(count)) + ' ' + fruitWord(type, count) + ' on the blanket. Roll again!';
    renderPrompt();
    renderTray();
    renderDie();
    syncTools();
    Sound.chime();
    speak(add.prompt);
    PM.focusLater('#rollBtn');
  }

  async function countWithMe() {
    if (!add || add.counting || add.phase !== 'ready' || add.filled.length === 0) return;
    const run = add.run;
    const total = add.filled.length;
    const cells = Array.from(document.querySelectorAll('#tenFrame .cell'));
    add.counting = true;
    syncTools();
    stopSpeech();

    let prevCell = null;
    for (let i = 0; i < total; i++) {
      if (run !== add.run || !add.counting) return;
      if (prevCell) prevCell.classList.remove('is-counting');
      const cell = cells[i];
      if (cell) cell.classList.add('is-counting');
      prevCell = cell;
      Sound.fruit(i);
      await speakAsync(numWord(i + 1), { fallbackMs: 520, maxMs: 1500, rate: 0.82 });
    }
    if (run !== add.run) return;
    if (prevCell) prevCell.classList.remove('is-counting');
    add.counting = false;
    syncTools();
  }

  function openCelebration(newGoals, prev, count) {
    if (!add) return;
    const eq = add.lastEquation;
    const f = FRUIT_MAP[eq.type] || FRUITS[0];
    const html = '' +
      '<div class="overlay celebrate-overlay" role="presentation">' +
        '<div class="celebration-rays" aria-hidden="true"></div>' +
        '<div class="celebration-card celebrate-add" role="dialog" aria-modal="true" aria-labelledby="celebTitle" aria-describedby="celebCaption">' +
          '<div class="celebrate-seal" aria-hidden="true">' +
            '<span class="seal-spark s1">' + icon('spark') + '</span>' +
            '<span class="seal-spark s2">' + icon('spark') + '</span>' +
            '10' +
          '</div>' +
          '<p class="celebrate-kicker">Blanket full!</p>' +
          '<h2 id="celebTitle">You made ten!</h2>' +
          '<div class="celeb-equation">' +
            '<span class="sr-only">' + prev + ' plus ' + count + ' equals 10.</span>' +
            '<span class="celeb-num" aria-hidden="true" style="--eq-color:' + f.ink + '">' + prev + '</span>' +
            '<span class="celeb-op" aria-hidden="true">+</span>' +
            '<span class="celeb-num" aria-hidden="true" style="--eq-color:' + f.ink + '">' + count + '</span>' +
            '<span class="celeb-op" aria-hidden="true">=</span>' +
            '<span class="celeb-total" aria-hidden="true">10</span>' +
          '</div>' +
          '<p class="celebrate-caption" id="celebCaption">' + cap(numWord(prev)) + ' and ' + numWord(count) + ' make ten.</p>' +
          PM.newGoalsHTML(newGoals) +
          '<div class="celebrate-actions">' +
            '<button class="btn btn-butter btn-big" type="button" data-action="replay-add" data-autofocus>' + icon('refresh') + ' Play again</button>' +
            '<button class="btn" type="button" data-action="go-home">' + icon('star') + ' All games</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    PM.celebrateConfetti();
    PM.openDialog(html, { type: 'celebrate-add', dismissible: false });
  }

  /* ----------------------------------------------------------- public hooks */

  function cancelAddAsync() {
    runSeq += 1;
    clearTimers();
    if (add) {
      add.run = -1;
      add.counting = false;
    }
  }

  function startFresh(firstLine) {
    cancelAddAsync();
    stopSpeech();
    add = freshAdd();
    const main = $('#main');
    main.innerHTML = shellHTML();
    main.dataset.screen = 'add';
    document.body.dataset.screen = 'add';
    bindShell();
    PM.focusLater('#gameTitle');
    if (firstLine) speak(firstLine);
  }

  function startAddSession() {
    startFresh('Make ten. Roll the die, then add fruit to the blanket.');
  }

  function resetAdd() {
    Sound.tap();
    startFresh('New blanket! Roll the die.');
  }

  function replayAdd() {
    startFresh('New blanket! Roll the die.');
  }

  add = freshAdd();

  PM.startAddSession = startAddSession;
  PM.cancelAddAsync = cancelAddAsync;
  PM.resetAdd = resetAdd;
  PM.replayAdd = replayAdd;
  PM.canPlaceFruit = canPlaceFruit;
  PM.placeFruit = placeFruit;
})();
