/* ==========================================================================
   Picnic Math — goals modal + grown-ups guide
   ========================================================================== */
(function () {
  'use strict';

  const { icon } = window.PicnicArt;
  const PM = window.PM;

  function goalsDialogHTML() {
    const done = PM.doneGoalCount();
    const pct = Math.round((done / PM.GOALS.length) * 100);
    const rows = PM.GOALS.map(g => {
      const isDone = PM.goalDone(g.id);
      return '' +
        '<li class="modal-goal' + (isDone ? ' is-done' : '') + '">' +
          PM.goalSealHTML(g.id, isDone) +
          '<div class="modal-goal-copy">' +
            '<h3>' + g.label + '</h3>' +
            '<p>' + PM.goalModalDesc(g.id) + '</p>' +
          '</div>' +
          (isDone ? '<span class="goal-check">' + icon('star') + ' Done</span>' : '') +
        '</li>';
    }).join('');

    return '' +
      '<div class="overlay modal-overlay" role="presentation">' +
        '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="goalsModalTitle">' +
          '<button class="modal-close" type="button" data-action="close-dialog" aria-label="Close goals">' + icon('close') + '</button>' +
          '<p class="modal-kicker">' + icon('spark') + ' Sticker sheet</p>' +
          '<h2 id="goalsModalTitle">Today’s picnic goals</h2>' +
          '<div class="modal-progress">' +
            '<span>' + done + ' of ' + PM.GOALS.length + ' stickers</span>' +
            '<div class="goal-track" role="progressbar" aria-label="Goals completed today" aria-valuemin="0" aria-valuemax="' + PM.GOALS.length + '" aria-valuenow="' + done + '">' +
              '<span class="goal-track-fill' + (pct === 0 ? ' is-zero' : '') + '" style="width:' + pct + '%"></span>' +
            '</div>' +
          '</div>' +
          '<ul class="modal-goal-list">' + rows + '</ul>' +
          '<p class="modal-note">Stickers are just for today — they reset each morning. There are no streaks to lose, no timers, and no scores. Come back whenever it feels fun.</p>' +
          '<button class="btn btn-butter btn-big" type="button" data-action="close-dialog" data-autofocus>Back to the picnic</button>' +
        '</div>' +
      '</div>';
  }

  function grownupsDialogHTML() {
    return '' +
      '<div class="overlay modal-overlay" role="presentation">' +
        '<div class="modal-card grownups-modal" role="dialog" aria-modal="true" aria-labelledby="grownModalTitle">' +
          '<button class="modal-close" type="button" data-action="close-dialog" aria-label="Close grown-ups guide">' + icon('close') + '</button>' +
          '<p class="modal-kicker">' + icon('book') + ' For grown-ups</p>' +
          '<h2 id="grownModalTitle">Little games, big number ideas</h2>' +
          '<p class="modal-lede">Picnic Math is a short, audio-first play space for a child who is just meeting addition and fair sharing. Everything runs on this device — nothing is tracked or sent anywhere.</p>' +

          '<div class="grown-grid">' +
            '<section>' +
              '<h3>' + icon('spark') + ' What he’s practicing</h3>' +
              '<ul>' +
                '<li><b>Counting &amp; cardinality.</b> One tap, one fruit — then finding “how many” without starting over.</li>' +
                '<li><b>Addition as joining.</b> Roll more fruit, add it to the blanket, and see the number sentence only after the action.</li>' +
                '<li><b>Making ten.</b> A ten-frame makes “how many more?” visible; the full top row anchors five and ten.</li>' +
                '<li><b>Equal sharing &amp; groups.</b> Share Fair asks for the same number on every plate, then names it as repeated addition and “groups of” — no times-table drills.</li>' +
              '</ul>' +
            '</section>' +

            '<section>' +
              '<h3>' + icon('spark') + ' How to help</h3>' +
              '<ul>' +
                '<li>Play alongside for <b>5–10 minutes</b>, then stop while it still feels like a treat.</li>' +
                '<li>Let him tap, drag, and count aloud. There’s no need to quiz or correct.</li>' +
                '<li>Wonder aloud: “How many more to make ten?” or “How many on each plate now?”</li>' +
                '<li>Try it at snack time with real plates, cookies, or berries.</li>' +
              '</ul>' +
            '</section>' +

            '<section>' +
              '<h3>' + icon('spark') + ' Made for little brains</h3>' +
              '<ul>' +
                '<li><b>No timers, scores, or streaks.</b> Goal stickers reset each morning.</li>' +
                '<li><b>Gentle feedback.</b> Nothing buzzes or says “wrong”; an uneven share gets a soft note and a “Tidy up” helper.</li>' +
                '<li><b>Audio-first.</b> Directions are spoken aloud, so reading isn’t required. Sound is in the top bar.</li>' +
                '<li><b>Big targets</b>, keyboard-friendly controls, and a calmer mode when your device asks for reduced motion.</li>' +
              '</ul>' +
            '</section>' +
          '</div>' +

          '<p class="modal-note">Narration uses the built-in voice on your device, so it may sound different from device to device. If it stays quiet, check the sound button in the top bar first. Research notes, credits, and offline tips are in <b>README.md</b>.</p>' +
          '<button class="btn btn-butter btn-big" type="button" data-action="close-dialog" data-autofocus>Got it</button>' +
        '</div>' +
      '</div>';
  }

  PM.openGoalsDialog = function openGoalsDialog() {
    if (PM.app && PM.app.dialog) return;
    PM.openDialog(goalsDialogHTML(), { type: 'goals', dismissible: true });
  };

  PM.openGrownupsDialog = function openGrownupsDialog() {
    if (PM.app && PM.app.dialog) return;
    PM.openDialog(grownupsDialogHTML(), { type: 'grownups', dismissible: true });
  };
})();
