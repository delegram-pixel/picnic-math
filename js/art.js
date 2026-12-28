/* ==========================================================================
   Picnic Math — hand-built SVG art + shared number words
   Everything here is original inline art, so the game works offline.
   ========================================================================== */
(function () {
  'use strict';

  const FRUITS = [
    { id: 'strawberry', one: 'strawberry', many: 'strawberries', fill: '#F25B50', ink: '#B72E2A' },
    { id: 'clementine', one: 'clementine', many: 'clementines', fill: '#F7A23B', ink: '#A35700' },
    { id: 'lime', one: 'lime', many: 'limes', fill: '#9BCB52', ink: '#4D7C14' },
    { id: 'blueberry', one: 'blueberry', many: 'blueberries', fill: '#7075DB', ink: '#4548A8' },
    { id: 'peach', one: 'peach', many: 'peaches', fill: '#F79886', ink: '#B24737' }
  ];
  const FRUIT_MAP = Object.fromEntries(FRUITS.map(f => [f.id, f]));

  const WORDS = [
    'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'
  ];

  const FRUIT_SVG = {
    strawberry: `
      <svg viewBox="0 0 64 64" class="fruit-art" aria-hidden="true" focusable="false">
        <path d="M32 58C24 53 12 42 13 29c.6-6.4 6.6-9 12.2-7.2C27 18 32 16.4 35.6 19c3.6-2.7 8.6-1.1 10.4 2.6C51.6 20 57.6 22.6 58.2 29 59.2 42 47.2 53 32 58Z" fill="#F25B50" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M20 22c-2.6-4.6-7.4-6.2-11.4-4.6 1.6 4.8 6.2 7.6 11.4 4.6ZM44 22c2.6-4.6 7.4-6.2 11.4-4.6-1.6 4.8-6.2 7.6-11.4 4.6Z" fill="#4C9C58" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M32 15c-2.2 4.2-2 8-1.2 11.2" fill="none" stroke="#21372D" stroke-width="3.2" stroke-linecap="round"/>
        <g fill="#FFE7A8">
          <ellipse cx="25" cy="34" rx="1.6" ry="2.2" transform="rotate(-18 25 34)"/>
          <ellipse cx="35" cy="32" rx="1.6" ry="2.2" transform="rotate(14 35 32)"/>
          <ellipse cx="44" cy="35" rx="1.6" ry="2.2" transform="rotate(22 44 35)"/>
          <ellipse cx="29" cy="44" rx="1.6" ry="2.2" transform="rotate(-8 29 44)"/>
          <ellipse cx="39" cy="44" rx="1.6" ry="2.2" transform="rotate(10 39 44)"/>
          <ellipse cx="33" cy="51" rx="1.5" ry="2"/>
        </g>
        <path d="M19 32c.6-3.6 2.8-6.2 5.8-7.4" fill="none" stroke="#FFD8CC" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      </svg>`,
    clementine: `
      <svg viewBox="0 0 64 64" class="fruit-art" aria-hidden="true" focusable="false">
        <circle cx="31" cy="36" r="21" fill="#F7A23B" stroke="#21372D" stroke-width="3.2"/>
        <path d="M35 17c2-5 6.8-7.6 11.8-6.2-1 5-5.6 8.4-11.8 6.2Z" fill="#4C9C58" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M35 17c-1-4-1-6 .6-9" fill="none" stroke="#21372D" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M20 34c.8-6 4.8-10.4 9.6-12" fill="none" stroke="#FFE0A6" stroke-width="3.2" stroke-linecap="round"/>
        <g fill="#D9821D" opacity=".55">
          <circle cx="39" cy="28" r="1.3"/><circle cx="46" cy="38" r="1.3"/><circle cx="38" cy="49" r="1.3"/>
          <circle cx="22" cy="45" r="1.2"/><circle cx="29" cy="52" r="1.1"/>
        </g>
      </svg>`,
    lime: `
      <svg viewBox="0 0 64 64" class="fruit-art" aria-hidden="true" focusable="false">
        <circle cx="30" cy="37" r="20" fill="#9BCB52" stroke="#21372D" stroke-width="3.2"/>
        <path d="M35 18c2-5 6.8-7.4 11.6-6-1 5-5.4 8.2-11.6 6Z" fill="#4C9C58" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M35 18c-1-4-1.2-6-.2-9" fill="none" stroke="#21372D" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M19 35c.8-5.8 4.6-10 9.4-11.8" fill="none" stroke="#E7F3BF" stroke-width="3.2" stroke-linecap="round"/>
        <g fill="#6F9E2B" opacity=".55">
          <circle cx="37" cy="30" r="1.3"/><circle cx="44" cy="40" r="1.3"/><circle cx="35" cy="50" r="1.2"/>
          <circle cx="21" cy="45" r="1.2"/><circle cx="28" cy="52" r="1.1"/>
        </g>
      </svg>`,
    blueberry: `
      <svg viewBox="0 0 64 64" class="fruit-art" aria-hidden="true" focusable="false">
        <circle cx="32" cy="38" r="19" fill="#7075DB" stroke="#21372D" stroke-width="3.2"/>
        <path d="M24.5 22.5l4.6 4.3L32 20l2.9 6.8 4.6-4.3-1.3 8.2H25.8l-1.3-8.2Z" fill="#4C50B8" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M21 37c.8-5.8 4.4-9.8 9-11.4" fill="none" stroke="#C8CAFF" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="40" cy="44" r="2" fill="#4C50B8" opacity=".55"/>
        <circle cx="29" cy="49" r="1.5" fill="#4C50B8" opacity=".45"/>
      </svg>`,
    peach: `
      <svg viewBox="0 0 64 64" class="fruit-art" aria-hidden="true" focusable="false">
        <path d="M32 18c-11 0-20.5 8.4-20.5 20.4C11.5 50 20.7 59 32 59s20.5-9 20.5-20.6C52.5 26.4 43 18 32 18Z" fill="#F79886" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M32 21c-4.6 8.2-5.2 22.4 0 34" fill="none" stroke="#C5524A" stroke-width="3" stroke-linecap="round" opacity=".72"/>
        <path d="M34 18c2-5 7-7.2 12-5.8-1 5-6 8-12 5.8Z" fill="#4C9C58" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M20 32c1-4.6 3.8-8 7.4-9.8" fill="none" stroke="#FFD4CA" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`
  };

  const COOKIE = `
    <svg viewBox="0 0 64 64" class="cookie-art" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="25" fill="#E9B36B" stroke="#21372D" stroke-width="3.2"/>
      <path d="M17 24c2.6-5.6 7-9.6 12.6-11.2" fill="none" stroke="#F8D9A3" stroke-width="3.2" stroke-linecap="round"/>
      <g fill="#6B4428" stroke="#21372D" stroke-width="2">
        <circle cx="24" cy="26" r="3.2"/>
        <circle cx="39" cy="23" r="2.8"/>
        <circle cx="44" cy="37" r="3.3"/>
        <circle cx="31" cy="39" r="3.4"/>
        <circle cx="21" cy="42" r="2.8"/>
        <circle cx="35" cy="50" r="2.7"/>
      </g>
    </svg>`;

  const BASKET = `
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path d="M10 26h44l-5 25a6 6 0 0 1-6 5H21a6 6 0 0 1-6-5L10 26Z" fill="#E9B36B" stroke="#21372D" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M20 26c0-9 5-15 12-15s12 6 12 15" fill="none" stroke="#21372D" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M20 37h24M22 46h20M27 26l2 28M37 26l-2 28" fill="none" stroke="#A7682F" stroke-width="2.4" stroke-linecap="round" opacity=".65"/>
    </svg>`;

  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };

  function icon(name, extraClass) {
    return '<svg class="icon ' + (extraClass || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }

  function fruitSVG(type) { return FRUIT_SVG[type] || FRUIT_SVG.strawberry; }
  function cookieSVG() { return COOKIE; }
  function basketSVG() { return BASKET; }

  function pipsHTML(n) {
    const pos = PIPS[n] || PIPS[3];
    return '<span class="die-pips" aria-hidden="true">' +
      pos.map(p => '<i class="pip pos-' + p + (n === 1 ? ' is-one' : '') + '"></i>').join('') +
      '</span>';
  }

  function fruitWord(type, n) {
    const f = FRUIT_MAP[type] || FRUITS[0];
    return n === 1 ? f.one : f.many;
  }
  function numWord(n) { return WORDS[n] || String(n); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function wait(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
  function prefersReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  window.PicnicArt = {
    FRUITS, FRUIT_MAP, icon, fruitSVG, cookieSVG, basketSVG, pipsHTML,
    fruitWord, numWord, cap, rand, wait, prefersReduced
  };
})();
