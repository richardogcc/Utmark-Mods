// Runs before the first paint, so that the page never flashes in the wrong theme. Dark is the default.
(function () {
  var wanted;
  try {
    wanted = localStorage.getItem('utmark-theme');
  } catch (e) {
    wanted = null;
  }
  var light = wanted === 'light' || (wanted === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.classList.add('js');
})();
