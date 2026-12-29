// Sends each reader to their language: the one they chose before, or the one of their browser.
(function () {
  var kept = null;
  try {
    kept = localStorage.getItem('utmark-lang');
  } catch (e) {
    kept = null;
  }
  var first = kept || (navigator.languages || [navigator.language || 'en'])[0];
  location.replace(/^es/i.test(first) ? '/es/' : '/en/');
})();
