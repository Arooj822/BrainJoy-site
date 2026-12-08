(function () {
  'use strict';
  var root = document.getElementById('my-work');
  if (!root) return;
  var TYPES = [
    { k: 'quiz', label: 'Quizzes', one: 'Quiz', make: '+ New quiz', href: 'quiz-builder.html', get: function () { return window.bjQuizStore.listQuizzes(); } },
    { k: 'slide', label: 'Slide lessons', one: 'Slide lesson', make: '+ Make a lesson', href: 'lesson-studio.html', get: function () { return window.bjSlideStore.list(); } },
    { k: 'plan', label: 'Lesson plans', one: 'Lesson plan', make: '+ Plan a lesson', href: 'lesson-planner.html', get: function () { return window.bjLessonStore.list(); } },
    { k: 'video', label: 'Videos', one: 'Video', make: '+ Add a video', href: 'video-studio.html', get: function () { return window.bjVideoStore.list(); } },
    { k: 'draw', label: 'Drawings', one: 'Drawing', make: '+ New drawing', href: 'drawing-studio.html', get: function () { return window.bjDrawingStore.list(); } }
  ];
  var items = [], filter = 'all', query = '', showAll = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var css = '#my-work h2{margin:0}#my-work .mwsub{margin:4px 0 0;color:#5b6472;font-size:15px}' +
    '#my-work .mwnote{margin:16px 0;padding:12px 16px;border-radius:12px;background:#fff6e0;border:1px solid #ffd98a;font-size:14px;color:#5a4300}' +
    '#my-work .mwcounts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:0 0 18px}' +
    '#my-work .mwc{background:#f5f1ff;border:1px solid #e8deff;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px}' +
    '#my-work .mwc b{font-size:15px;color:#4a148c}#my-work .mwc .n{font-size:28px;font-weight:800;color:#1a1a2e;line-height:1}' +
    '#my-work .mwc a{display:inline-block;text-align:center;padding:9px 12px;border-radius:12px;border:2px solid #6a0dad;color:#6a0dad;font-weight:600;font-size:14px;text-decoration:none;background:#fff}' +
    '#my-work .mwc a.p{background:#6a0dad;color:#fff}' +
    '#my-work .mwtools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}' +
    '#my-work .mwtools input{flex:1 1 240px;min-height:44px;padding:8px 14px;border:1px solid #d9c9ff;border-radius:12px;font:inherit;font-size:15px}' +
    '#my-work .chip{min-height:40px;padding:6px 16px;border-radius:999px;border:1px solid #d9c9ff;background:#fff;color:#4a148c;font:inherit;font-size:14px;font-weight:600;cursor:pointer}' +
    '#my-work .chip[aria-pressed=true]{background:#6a0dad;color:#fff;border-color:#6a0dad}' +
    '#my-work ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
    '#my-work li{display:flex;gap:12px;align-items:center;padding:12px 14px;background:#f5f1ff;border-radius:14px;flex-wrap:wrap}' +
    '#my-work li .tag{font-size:12px;font-weight:700;color:#a33f69;background:#fff0f5;padding:4px 10px;border-radius:999px}' +
    '#my-work li .t{flex:1 1 220px;min-width:0}#my-work li .t b{display:block;font-size:16px;color:#1a1a2e;overflow-wrap:anywhere}#my-work li .t span{font-size:13px;color:#5b6472}' +
    '#my-work li a{padding:8px 16px;border-radius:12px;background:#6a0dad;color:#fff;font-weight:600;font-size:14px;text-decoration:none}' +
    '#my-work .mwempty{padding:18px;border-radius:14px;background:#faf8ff;border:1px dashed #d9c9ff;color:#5b6472;font-size:15px}' +
    '#my-work .mwmore{margin-top:10px;background:none;border:0;color:#6a0dad;font:inherit;font-weight:600;font-size:15px;cursor:pointer;padding:6px 0}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function when(v) { var d = v ? new Date(v) : null; return d && !isNaN(d) ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
  function norm(t, r) {
    var p = (r && r.plan) || {};
    return { type: t, title: String(r.title || r.name || p.title || p.topic || p.name || 'Untitled').slice(0, 160), meta: [r.subject || p.subject, r.grade || p.grade || p.year].filter(Boolean).join(' · '), at: r.updated_at || r.updated || r.savedAt || '' };
  }
  function render() {
    var counts = {}; TYPES.forEach(function (t) { counts[t.k] = 0; });
    items.forEach(function (i) { counts[i.type.k]++; });
    var q = query.trim().toLowerCase();
    var list = items.filter(function (i) { return (filter === 'all' || i.type.k === filter) && (!q || (i.title + ' ' + i.meta).toLowerCase().indexOf(q) >= 0); });
    list.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    var shown = showAll ? list : list.slice(0, 8);
    var h = '<div class="cardhead"><div><h2 id="mw-h">My Work</h2><p class="mwsub">Everything you have created, in one place.</p></div><a class="more" href="teacher-studio.html#my-work">Manage saved work →</a></div>';
    h += '<div class="mwnote"><b>Saved in this browser only.</b> If you clear your browser data or switch computers, your work will not come with you. Use each tool\'s backup option to keep a copy.</div>';
    h += '<div class="mwcounts">' + TYPES.map(function (t, i) { return '<div class="mwc"><b>' + esc(t.label) + '</b><span class="n">' + counts[t.k] + '</span><a' + (i === 0 ? ' class="p"' : '') + ' href="' + t.href + '">' + esc(t.make) + '</a></div>'; }).join('') + '</div>';
    if (!items.length) {
      h += '<div class="mwempty">Nothing saved in this browser yet. Create a quiz, lesson, video or drawing above and it will appear here.</div>';
    } else {
      h += '<div class="mwtools"><input id="mwq" type="search" placeholder="Search by name, subject or grade" aria-label="Search your work" value="' + esc(query) + '">' +
        '<button class="chip" data-f="all" aria-pressed="' + (filter === 'all') + '" type="button">All · ' + items.length + '</button>' +
        TYPES.map(function (t) { return '<button class="chip" data-f="' + t.k + '" aria-pressed="' + (filter === t.k) + '" type="button">' + esc(t.label) + ' · ' + counts[t.k] + '</button>'; }).join('') + '</div>';
      h += '<h3 style="margin:8px 0;font-size:17px;color:#4a148c">Recently edited</h3>';
      h += list.length ? '<ul>' + shown.map(function (i) { return '<li><span class="tag">' + esc(i.type.one) + '</span><div class="t"><b>' + esc(i.title) + '</b><span>' + esc([i.meta, when(i.at)].filter(Boolean).join(' · ')) + '</span></div><a href="' + i.type.href + '">Open ' + esc(i.type.one.toLowerCase()) + ' tool</a></li>'; }).join('') + '</ul>' : '<div class="mwempty">No saved work matches your search.</div>';
      if (list.length > 8 && !showAll) h += '<button class="mwmore" id="mwall" type="button">Show all ' + list.length + '</button>';
    }
    root.setAttribute('aria-labelledby', 'mw-h');
    root.innerHTML = h;
    var qi = document.getElementById('mwq');
    if (qi) qi.addEventListener('input', function () { var pos = qi.selectionStart; query = qi.value; render(); var n = document.getElementById('mwq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} });
    root.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { filter = b.getAttribute('data-f'); render(); }); });
    var all = document.getElementById('mwall'); if (all) all.addEventListener('click', function () { showAll = true; render(); });
  }
  function load() {
    Promise.all(TYPES.map(function (t) {
      return Promise.resolve().then(function () { return t.get(); }).then(function (rows) { return (Array.isArray(rows) ? rows : []).map(function (r) { return norm(t, r || {}); }); }).catch(function () { return []; });
    })).then(function (all) { items = [].concat.apply([], all); render(); });
  }
  render();
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
})();
