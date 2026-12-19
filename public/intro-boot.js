// Landing page: decide before the first paint whether the intro plays, so
// returning visitors never see a flash (loaded by pages/index.astro).
// A file of its own so the Content Security Policy ('self') allows it.
(function () {
  var seen = false;
  try {
    seen = sessionStorage.getItem('tewrite:intro') === '1';
  } catch (e) {}
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!seen && !reduced) document.documentElement.classList.add('intro-on');
})();
