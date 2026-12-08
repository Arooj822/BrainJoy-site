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

// Dashboard tab next to Profile in the Teacher home tab bar
(function () {
  function addDash() {
    var nav = document.querySelector('.teacher-main-nav');
    if (!nav || nav.querySelector('a[data-bj-dash]')) return;
    var a = document.createElement('a');
    a.href = 'teacher-portal-dashboard.html';
    a.textContent = 'Dashboard';
    a.setAttribute('data-bj-dash', '1');
    nav.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addDash); else addDash();
})();
