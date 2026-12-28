/* ==========================================================================
   Picnic Math — start the picnic once the page is ready
   ========================================================================== */
(function () {
  'use strict';

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    // Service workers need https (or localhost). Opening index.html from a
    // file, or from a plain-http LAN address, still plays fine online.
    const proto = window.location.protocol;
    const host = window.location.hostname;
    const secure = proto === 'https:' || host === 'localhost' || host === '127.0.0.1';
    if (!secure) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline install is optional */ });
    });
  }

  function boot() {
    if (window.PM && typeof window.PM.init === 'function') window.PM.init();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
