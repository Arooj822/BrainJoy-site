(function () {
  function back() {
    if (document.querySelector('.bjback')) return;
    var r = document.getElementById('roadmap');
    if (!r || !r.parentNode) return;
    var d = document.createElement('div');
    d.className = 'bjback';
    d.innerHTML = '<a href="#manage">\u2190 Back to teacher home</a>';
    r.parentNode.insertBefore(d, r);
  }
  function sync() {
    var on = location.hash === '#roadmap';
    document.body.classList.toggle('bj-more', on);
    if (on) { back(); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', sync);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync); else sync();
})();
