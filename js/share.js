/* ==========================================================================
   Picnic Math — Share Fair: share cookies fairly, see equal groups
   ========================================================================== */
(function () {
  'use strict';

  const Art = window.PicnicArt;
  const Audio = window.PicnicAudio;
  const PM = window.PM;
  const { icon, cookieSVG, numWord, cap } = Art;
  const { Sound, speak, stopSpeech } = Audio;
  const $ = PM.$;

  let runSeq = 0;
  let share = null;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function freshShare(index) {
    runSeq += 1;
    const round = PM.SHARE_ROUNDS[index];
    const total = round.plates * round.per;
    const tray = [];
    for (let i = 1; i <= total; i++) tray.push(i);
    return {
      run: runSeq,
      index: index,
      plates: round.plates,
      per: round.per,
      total: total,
      tray: tray,                                           // cookie ids waiting in the tray
      plateCookies: Array.from({ length: round.plates }, () => []),
      phase: 'sharing',                                     // sharing | uneven | done
      lastMoved: null                                       // { cid, to: plateIndex | 'tray' }
    };
  }

  /* Cookie layouts on a plate: evenly placed for 1–4, a sunny spiral after. */
  const SLOTS = {
    1: [[50, 50, 0]],
    2: [[38, 51, -9], [62, 49, 8]],
    3: [[50, 35, 0], [35, 62, -10], [65, 62, 9]],
    4: [[37, 36, -8], [63, 36, 8], [37, 65, 8], [63, 65, -8]]
  };
  const GOLDEN_ANGLE = 137.508;

  function slotSpec(n, i) {
    if (SLOTS[n]) {
      const s = SLOTS[n][i] || SLOTS[n][SLOTS[n].length - 1];
      return { x: s[0], y: s[1], r: s[2], cs: 34 };
    }
    const rr = 6 + 19 * Math.sqrt((i + 0.5) / n);
    const a = (i * GOLDEN_ANGLE - 90) * Math.PI / 180;
    return {
      x: 50 + rr * Math.cos(a),
      y: 50 + rr * Math.sin(a),
      r: (i % 2 ? 1 : -1) * (7 + (i % 3) * 2),
      cs: 30
    };
  }

  function slotStyle(pos) {
    return '--x:' + pos.x.toFixed(2) + '%;--y:' + pos.y.toFixed(2) + '%;--r:' + pos.r + 'deg;--cs:' + pos.cs + '%';
  }

  /* ------------------------------------------------------------- rendering */

  function shellHTML() {
    return '' +
      '<section class="screen game game-share" aria-labelledby="gameTitle">' +
        '<div class="game-panel">' +
          '<div class="panel-ribbon top" aria-hidden="true"></div>' +
          '<div class="panel-ribbon bottom" aria-hidden="true"></div>' +
          '<header class="game-head">' +
            '<div class="game-title-wrap">' +
              '<span class="game-kicker">Fair sharing + equal groups</span>' +
              '<h1 class="game-title" id="gameTitle" tabindex="-1">Share Fair</h1>' +
            '</div>' +
            '<div class="prompt-bubble">' +
              '<span class="prompt-bee" aria-hidden="true">' + icon('bee') + '</span>' +
              '<div class="prompt-content">' +
                '<p id="promptText" role="status" aria-live="polite"></p>' +
                '<span id="promptAction"></span>' +
              '</div>' +
            '</div>' +
            '<div class="game-tools">' +
              '<button class="icon-btn" type="button" data-action="reset-share" aria-label="Start this sharing round over">' + icon('refresh') + '</button>' +
            '</div>' +
          '</header>' +
          '<div class="share-layout" id="shareLayout" data-phase="sharing">' +
            '<div class="plate-row" id="plateRow"></div>' +
            '<div class="share-tray-wrap">' +
              '<div class="tray-label">Cookies to share</div>' +
              '<div class="cookie-tray" id="cookieTray"></div>' +
              '<p class="share-hint" id="shareHint"></p>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function renderPlates() {
    const row = $('#plateRow');
    if (!row) return;
    row.classList.toggle('plates-4', share.plates === 4);
    let html = '';
    for (let p = 0; p < share.plates; p++) {
      const cookies = share.plateCookies[p];
      const count = cookies.length;
      const slots = cookies.map((cid, i) =>
        '<span class="cookie-slot" style="' + slotStyle(slotSpec(count, i)) + '">' +
          '<button class="cookie plate-cookie" type="button" data-cid="' + cid + '" data-from="plate" data-action="tap-cookie" aria-label="Cookie on plate ' + (p + 1) + '">' + cookieSVG() + '</button>' +
        '</span>'
      ).join('');
      const pop = share.lastMoved && share.lastMoved.to === p ? ' is-pop' : '';
      html += '<div class="plate-wrap">' +
        '<div class="plate" data-plate="' + p + '" role="group" aria-label="Plate ' + (p + 1) + ', ' + count + (count === 1 ? ' cookie' : ' cookies') + '">' + slots + '</div>' +
        '<span class="plate-count' + (count === 0 ? ' is-zero' : '') + pop + '" aria-hidden="true">' + count + '</span>' +
        '</div>';
    }
    row.innerHTML = html;
  }

  function renderTray() {
    const trayEl = $('#cookieTray');
    if (!trayEl) return;
    if (!share.tray.length) {
      trayEl.innerHTML = '<div class="cookie-tray-empty">' + icon('spark') + '<span>All shared!</span></div>';
      return;
    }
    trayEl.innerHTML = share.tray.map((cid, i) =>
      '<span class="tray-slot" style="--i:' + i + '">' +
        '<button class="cookie tray-cookie" type="button" data-cid="' + cid + '" data-from="tray" data-action="tap-cookie" aria-label="Cookie in the tray">' + cookieSVG() + '</button>' +
      '</span>'
    ).join('');
  }

  function promptInfo() {
    if (share.phase === 'done') {
      return { text: 'Fair share! Every plate has the same.', action: '' };
    }
    if (share.phase === 'uneven') {
      return {
        text: 'Not fair yet — every plate needs the same.',
        action: '<button class="mini-btn" type="button" data-action="tidy">Tidy up</button>'
      };
    }
    if (!share.plateCookies.some(cookies => cookies.length > 0)) {
      return {
        text: share.plates + ' plates, ' + share.total + ' cookies. Share them fairly — every plate gets the same.',
        action: ''
      };
    }
    return { text: 'Keep going! Every plate needs the same number.', action: '' };
  }

  function hintInfo() {
    if (share.phase === 'done') return 'Everyone got the same — that’s fair!';
    if (share.phase === 'uneven') return 'Tap a cookie on a plate to put it back in the tray.';
    return 'Tap a cookie to deal it out. Or drag it to a plate.';
  }

  function renderUI() {
    const layout = $('#shareLayout');
    if (!layout) return;
    layout.dataset.phase = share.phase;
    renderPlates();
    renderTray();
    const info = promptInfo();
    const text = $('#promptText');
    if (text && text.textContent !== info.text) text.textContent = info.text;
    const action = $('#promptAction');
    if (action) action.innerHTML = info.action;
    const hint = $('#shareHint');
    const hintText = hintInfo();
    if (hint && hint.textContent !== hintText) hint.textContent = hintText;
  }

  /* ---------------------------------------------------------- move plumbing */

  function locateCookie(cid) {
    const ti = share.tray.indexOf(cid);
    if (ti !== -1) return { where: 'tray', index: ti };
    for (let p = 0; p < share.plateCookies.length; p++) {
      const pi = share.plateCookies[p].indexOf(cid);
      if (pi !== -1) return { where: 'plate', index: p, pos: pi };
    }
    return null;
  }

  function computePhase() {
    if (share.tray.length > 0) return 'sharing';
    const counts = share.plateCookies.map(cookies => cookies.length);
    const same = counts.every(c => c === counts[0]);
    return same && counts[0] > 0 ? 'done' : 'uneven';
  }

  function captureRects() {
    const map = new Map();
    document.querySelectorAll('.cookie[data-cid]').forEach(el => {
      map.set(Number(el.dataset.cid), el.getBoundingClientRect());
    });
    return map;
  }

  function animateReflow(before, movedCid) {
    document.querySelectorAll('.cookie[data-cid]').forEach(el => {
      const cid = Number(el.dataset.cid);
      if (cid === movedCid) return;
      const old = before.get(cid);
      if (!old) return;
      PM.flipElement(old, el, { arc: false, duration: 300, lift: 0 });
    });
  }

  function afterPhaseChange(prev, next) {
    if (next === 'done' && prev !== 'done') {
      const run = share.run;
      later(() => {
        if (run === share.run && share.phase === 'done') finishShare();
      }, 480);
    } else if (next === 'uneven' && prev !== 'uneven') {
      Sound.oops();
      speak('Almost! Every plate needs the same number. Tap a cookie on a plate to put it back.');
    } else if (next === 'sharing' && prev === 'uneven') {
      speak('Keep sharing! Every plate needs the same number.');
    }
  }

  function applyMove(cid, dest, srcRect) {
    if (!share || share.phase === 'done') return false;
    const loc = locateCookie(cid);
    if (!loc) return false;
    if (dest.where === 'tray' && loc.where === 'tray') return false;
    if (dest.where === 'plate') {
      if (dest.index < 0 || dest.index >= share.plates) return false;
      if (loc.where === 'plate' && loc.index === dest.index) return false;
    }

    const before = captureRects();
    const src = srcRect || before.get(cid) || null;
    const prevPhase = share.phase;

    if (loc.where === 'tray' && dest.where === 'plate') {
      share.tray.splice(loc.index, 1);
      share.plateCookies[dest.index].push(cid);
      share.lastMoved = { cid: cid, to: dest.index };
      Sound.cookie(share.plateCookies[dest.index].length - 1);
    } else if (loc.where === 'plate' && dest.where === 'tray') {
      share.plateCookies[loc.index].splice(loc.pos, 1);
      share.tray.push(cid);
      share.lastMoved = { cid: cid, to: 'tray' };
      Sound.returnNote();
    } else if (loc.where === 'plate' && dest.where === 'plate') {
      share.plateCookies[loc.index].splice(loc.pos, 1);
      share.plateCookies[dest.index].push(cid);
      share.lastMoved = { cid: cid, to: dest.index };
      Sound.cookie(share.plateCookies[dest.index].length - 1);
    }

    share.phase = computePhase();
    renderUI();

    const movedEl = document.querySelector('.cookie[data-cid="' + cid + '"]');
    if (movedEl) {
      PM.flipElement(src, movedEl, {
        lift: dest.where === 'tray' ? -34 : -28,
        tilt: dest.where === 'tray' ? 10 : -12,
        duration: 420
      });
      PM.focusLater(movedEl);
    }
    animateReflow(before, cid);
    afterPhaseChange(prevPhase, share.phase);
    return true;
  }

  function handleCookieTap(cid) {
    if (!canMoveCookie(cid)) return;
    const loc = locateCookie(cid);
    if (!loc) return;
    if (loc.where === 'tray') {
      // Deal to the emptiest plate, leftmost on a tie.
      const counts = share.plateCookies.map(cookies => cookies.length);
      let target = 0;
      for (let p = 1; p < counts.length; p++) {
        if (counts[p] < counts[target]) target = p;
      }
      applyMove(cid, { where: 'plate', index: target }, null);
    } else {
      applyMove(cid, { where: 'tray' }, null);
    }
  }

  function handleCookieDrop(cid, dest, releaseRect) {
    if (!canMoveCookie(cid) || !dest) return;
    const loc = locateCookie(cid);
    if (!loc) return;
    if (dest.where === 'plate') {
      if (loc.where === 'plate' && loc.index === dest.index) { Sound.tap(); return; }
      applyMove(cid, { where: 'plate', index: Number(dest.index) }, releaseRect);
    } else if (dest.where === 'tray') {
      if (loc.where === 'tray') { Sound.tap(); return; }
      applyMove(cid, { where: 'tray' }, releaseRect);
    }
  }

  function canMoveCookie(cid) {
    if (!share || share.phase === 'done') return false;
    if (PM.app.screen !== 'share') return false;
    return !!locateCookie(cid);
  }

  function tidyShare() {
    if (!share || share.phase === 'done') return;
    const before = captureRects();
    for (let p = 0; p < share.plates; p++) {
      while (share.plateCookies[p].length) share.tray.push(share.plateCookies[p].pop());
    }
    share.tray.sort((a, b) => a - b);
    share.lastMoved = null;
    share.phase = computePhase();
    renderUI();
    animateReflow(before, -1);
    Sound.returnNote();
    speak('All back in the tray. Share them fairly.');
    PM.focusLater('#cookieTray .cookie');
  }

  /* ------------------------------------------------------------- celebration */

  function repeatedAddition(plates, per, total) {
    const parts = [];
    for (let i = 0; i < plates; i++) parts.push(numWord(per));
    return cap(parts.join(' plus ')) + ' makes ' + numWord(total) + '.';
  }

  function groupsSpeech(plates, per, total) {
    return cap(numWord(plates)) + ' groups of ' + numWord(per) + ' make ' + numWord(total) + '.';
  }

  function groupsSentence(plates, per, total) {
    return plates + ' groups of ' + per + ' make ' + total + '.';
  }

  function finishShare() {
    if (!share || share.phase !== 'done') return;
    const run = share.run;
    const plates = share.plates;
    const per = share.per;
    const total = share.total;
    const newGoals = PM.recordRound('share');
    PM.app.nextShareIndex = (share.index + 1) % PM.SHARE_ROUNDS.length;
    PM.saveState();
    Sound.success();
    speak('Fair share! ' + repeatedAddition(plates, per, total) + ' ' + groupsSpeech(plates, per, total) + PM.stickerSpeechSuffix(newGoals));
    PM.celebrateConfetti();
    if (newGoals.length) later(() => { if (run === share.run) Sound.sticker(); }, 560);
    later(() => {
      if (run === share.run) openCelebration(per, newGoals);
    }, 700);
  }

  function openCelebration(per, newGoals) {
    const plates = share.plates;
    const total = share.total;
    const chips = [];
    for (let i = 0; i < plates; i++) {
      chips.push(
        '<span class="fair-addend">' +
          '<span class="fair-cookies">' +
            Array.from({ length: per }, () => '<span class="mini-cookie">' + cookieSVG() + '</span>').join('') +
          '</span>' +
          '<b>' + per + '</b>' +
        '</span>'
      );
    }
    const fairRow = chips.join('<span class="fair-op" aria-hidden="true">+</span>') +
      '<span class="fair-op eq" aria-hidden="true">=</span>' +
      '<span class="fair-total" aria-hidden="true">' + total + '</span>';

    const html = '' +
      '<div class="overlay celebrate-overlay celebrate-share" role="presentation">' +
        '<div class="celebration-rays" aria-hidden="true"></div>' +
        '<div class="celebration-card celebrate-share" role="dialog" aria-modal="true" aria-labelledby="celebTitle" aria-describedby="celebCaption celebSub">' +
          '<div class="celebrate-seal is-cookie" aria-hidden="true">' +
            '<span class="seal-spark s1">' + icon('spark') + '</span>' +
            '<span class="seal-spark s2">' + icon('spark') + '</span>' +
            cookieSVG() +
          '</div>' +
          '<p class="celebrate-kicker">Everyone got the same!</p>' +
          '<h2 id="celebTitle">Fair share!</h2>' +
          '<p class="sr-only" id="celebEquation">' + repeatedAddition(plates, per, total) + '</p>' +
          '<div class="fair-row" aria-hidden="true">' + fairRow + '</div>' +
          '<p class="celebrate-caption" id="celebCaption">' + plates + ' plates with ' + per + ' cookies each.</p>' +
          '<p class="celebrate-sub" id="celebSub">' + groupsSentence(plates, per, total) + '</p>' +
          PM.newGoalsHTML(newGoals) +
          '<div class="celebrate-actions">' +
            '<button class="btn btn-butter btn-big" type="button" data-action="share-another" data-autofocus>' + icon('spark') + ' Share again</button>' +
            '<button class="btn" type="button" data-action="go-home">' + icon('star') + ' All games</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    PM.celebrateConfetti();
    PM.openDialog(html, { type: 'celebrate-share', dismissible: false });
  }

  /* ----------------------------------------------------------- public hooks */

  function cancelShareAsync() {
    runSeq += 1;
    if (share) share.run = -1;
    timers.forEach(id => clearTimeout(id));
    timers.clear();
  }

  function beginRound(index, opts) {
    cancelShareAsync();
    stopSpeech();
    const len = PM.SHARE_ROUNDS.length;
    const idx = ((index % len) + len) % len;
    share = freshShare(idx);
    const main = $('#main');
    main.innerHTML = shellHTML();
    main.dataset.screen = 'share';
    document.body.dataset.screen = 'share';
    renderUI();
    PM.focusLater(opts && opts.focus === 'tray' ? '#cookieTray .cookie' : '#gameTitle');
    const s = share;
    speak(cap(numWord(s.plates)) + ' plates, ' + numWord(s.total) + ' cookies. Share them fairly. Every plate gets the same number.');
  }

  function startShareSession() {
    beginRound(PM.app.nextShareIndex, { focus: 'title' });
  }

  function shareAnother() {
    beginRound(PM.app.nextShareIndex, { focus: 'title' });
  }

  function restartShareRound() {
    const idx = share ? share.index : PM.app.nextShareIndex;
    Sound.tap();
    beginRound(idx, { focus: 'tray' });
  }

  PM.startShareSession = startShareSession;
  PM.cancelShareAsync = cancelShareAsync;
  PM.tidyShare = tidyShare;
  PM.restartShareRound = restartShareRound;
  PM.shareAnother = shareAnother;
  PM.canMoveCookie = canMoveCookie;
  PM.handleCookieTap = handleCookieTap;
  PM.handleCookieDrop = handleCookieDrop;
})();
