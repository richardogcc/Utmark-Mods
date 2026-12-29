// Runs before the first paint, so that the page never flashes in the wrong theme. Dark is the default.
(function () {
  var wanted;
  var spoilers;
  try {
    wanted = localStorage.getItem('utmark-theme');
    spoilers = localStorage.getItem('utmark-spoilers');
  } catch (e) {
    wanted = null;
  }
  var light = wanted === 'light' || (wanted === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.dataset.spoilers = spoilers === 'hints' || spoilers === 'all' ? spoilers : 'none';
  document.documentElement.classList.add('js');
})();
