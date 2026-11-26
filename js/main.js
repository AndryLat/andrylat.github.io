/* ===== Vertex blog — интерактив ===== */

// --- Переключатель темы (Vertex 2.0: data-theme + color-scheme, localStorage) ---
(function () {
  var root = document.documentElement;
  var mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  function resolvedTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit === 'dark' || explicit === 'light') return explicit;
    return mq && mq.matches ? 'dark' : 'light';
  }

  function paintIcons() {
    var theme = resolvedTheme();
    var sun = document.querySelector('.v-icon-sun');
    var moon = document.querySelector('.v-icon-moon');
    if (sun && moon) {
      sun.style.display = theme === 'dark' ? 'none' : '';
      moon.style.display = theme === 'dark' ? '' : 'none';
    }
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme-switching', '');
    if (theme === 'dark' || theme === 'light') root.setAttribute('data-theme', theme);
    else root.removeAttribute('data-theme');
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.removeAttribute('data-theme-switching');
      });
    });
    paintIcons();
  }

  paintIcons();
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () {
      if (!root.getAttribute('data-theme')) paintIcons();
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var next = resolvedTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('vertex-theme', next); } catch (err) {}
  });
})();

// --- Мобильное меню (бургер) ---
(function () {
  var toggle = document.querySelector('[data-menu-toggle]');
  var nav = document.querySelector('.v-header__nav');
  if (!toggle || !nav) return;
  function close() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // закрываем при клике по любой ссылке/языку/теме внутри меню
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a, [data-theme-toggle]')) close();
  });
})();

// --- Accordion ---
document.addEventListener('click', function (e) {
  var t = e.target.closest('.v-accordion__trigger');
  if (!t) return;
  var panel = t.nextElementSibling;
  var open = panel.hasAttribute('hidden');
  if (open) { panel.removeAttribute('hidden'); t.setAttribute('aria-expanded', 'true'); }
  else { panel.setAttribute('hidden', ''); t.setAttribute('aria-expanded', 'false'); }
});

// --- Tabs ---
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.v-tabs').forEach(function (tabs) {
    var panels = Array.prototype.slice.call(tabs.querySelectorAll('.v-tabs__panel'));
    if (!panels.length) return;
    var nav = document.createElement('div');
    nav.className = 'v-tabs__nav';
    panels.forEach(function (p, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'v-tabs__tab' + (i === 0 ? ' is-active' : '');
      btn.textContent = p.getAttribute('data-tab-title') || ('Tab ' + (i + 1));
      btn.addEventListener('click', function () {
        panels.forEach(function (x) { x.hidden = true; });
        nav.querySelectorAll('.v-tabs__tab').forEach(function (b) { b.classList.remove('is-active'); });
        p.hidden = false; btn.classList.add('is-active');
      });
      nav.appendChild(btn);
      if (i !== 0) p.hidden = true;
    });
    tabs.insertBefore(nav, tabs.firstChild);
  });
});

// --- Copy code ---
document.addEventListener('click', function (e) {
  var btn = e.target.closest('[data-copy]');
  if (!btn) return;
  var block = btn.closest('.v-codeblock');
  var text = block ? block.querySelector('.v-codeblock__body').innerText : '';
  navigator.clipboard.writeText(text).then(function () {
    var copied = btn.getAttribute('data-copied-label') || 'Скопировано';
    var label = btn.getAttribute('data-copy-label') || 'Копировать';
    btn.textContent = copied;
    btn.classList.add('is-done');
    setTimeout(function () { btn.textContent = label; btn.classList.remove('is-done'); }, 1500);
  });
});

// --- YouTube lite (клик по постеру → нативный плеер YouTube с controls) ---
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.v-yt-lite__btn');
  if (!btn) return;
  var wrap = btn.closest('.v-yt-lite');
  var id = wrap.getAttribute('data-yt-id');
  var title = wrap.getAttribute('data-yt-title') || 'video';
  var iframe = document.createElement('iframe');
  iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&controls=1&playsinline=1';
  iframe.title = title;
  iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen');
  iframe.setAttribute('allowfullscreen', '');
  iframe.frameBorder = '0';
  iframe.style.position = 'absolute';
  iframe.style.inset = '0';
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  wrap.innerHTML = '';
  wrap.appendChild(iframe);
  wrap.classList.add('is-playing');
});

// --- Mermaid ---
// --- Mermaid ---
document.addEventListener('DOMContentLoaded', function () {
  if (!window.VERTEX_MERMAID) return;
  document.querySelectorAll('[data-mermaid]').forEach(function (el) {
    var code = el.textContent.trim();
    el.removeAttribute('data-mermaid');
    try { window.VERTEX_MERMAID.run({ nodes: [el] }); }
    catch (err) { el.textContent = code; }
  });
});

// --- KaTeX auto-render ---
document.addEventListener('DOMContentLoaded', function () {
  if (!window.renderMathInElement) return;
  renderMathInElement(document.body, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false }
    ],
    throwOnError: false
  });
});

// --- Chart.js (надёжно: ждём загрузки библиотеки + двойной parse) ---
function vertexParseChart(text) {
  var cfg = JSON.parse(text.trim());
  // Hugo может обернуть JSON в ещё одну строку — парсим повторно
  if (typeof cfg === 'string') cfg = JSON.parse(cfg);
  return cfg;
}
function vertexInitCharts() {
  if (!window.VERTEX || !window.VERTEX.chart || !window.Chart) return false;
  var palette = ['#C9F23F', '#5BD0A0', '#74A8FF', '#E4B85C', '#F2685C', '#6E8C2E'];
  document.querySelectorAll('[data-chart]').forEach(function (el) {
    if (el.dataset.chartDone) return;
    try {
      var cfg = vertexParseChart(el.textContent);
      cfg.options = cfg.options || {};
      var muted = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim();
      cfg.options.color = muted;
      cfg.options.plugins = cfg.options.plugins || {};
      cfg.options.plugins.legend = cfg.options.plugins.legend || {};
      cfg.options.plugins.legend.labels = cfg.options.plugins.legend.labels || {};
      cfg.options.plugins.legend.labels.color = muted;
      cfg.options.maintainAspectRatio = false;
      cfg.options.responsive = true;
      var canvas = document.getElementById(el.getAttribute('data-chart'));
      if (!canvas) return;
      var ctx = canvas.getContext('2d');
      if (cfg.data && cfg.data.datasets) {
        cfg.data.datasets.forEach(function (ds, i) {
          if (!ds.borderColor && !ds.backgroundColor) {
            var c = palette[i % palette.length];
            ds.borderColor = c; ds.backgroundColor = c + '33';
          }
        });
      }
      new window.Chart(ctx, cfg);
      el.dataset.chartDone = '1';
    } catch (e) { console.error('chart error', e); }
  });
  return true;
}
document.addEventListener('DOMContentLoaded', function () {
  if (!vertexInitCharts()) {
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      if (vertexInitCharts() || tries > 50) clearInterval(iv);
    }, 100);
  }
});
window.addEventListener('load', vertexInitCharts);

// --- TOC scroll-spy ---
document.addEventListener('DOMContentLoaded', function () {
  var tocLinks = document.querySelectorAll('.v-toc a');
  if (!tocLinks.length) return;
  var targets = Array.prototype.slice.call(tocLinks).map(function (a) {
    var id = a.getAttribute('href');
    return id && id.startsWith('#') ? document.getElementById(id.slice(1)) : null;
  }).filter(Boolean);
  if (!targets.length) return;
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        tocLinks.forEach(function (l) { l.classList.remove('is-active'); });
        var active = document.querySelector('.v-toc a[href="#' + en.target.id + '"]');
        if (active) active.classList.add('is-active');
      }
    });
  }, { rootMargin: '0px 0px -70% 0px' });
  targets.forEach(function (t) { obs.observe(t); });
});

// --- Reading progress bar ---
document.addEventListener('DOMContentLoaded', function () {
  var bar = document.querySelector('[data-reading-progress]');
  if (!bar) return;
  function update() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? (doc.scrollTop || document.body.scrollTop) / max : 0;
    bar.style.width = (pct * 100).toFixed(2) + '%';
  }
  document.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
});

// --- Anchor links on headings (клик по # ведёт на секцию) ---
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.v-article-content h2, .v-article-content h3, .v-article-content h4').forEach(function (h) {
    if (!h.id) return;
    h.classList.add('v-heading-anchor');
    var a = document.createElement('a');
    a.className = 'v-heading-anchor__link';
    a.href = '#' + h.id;
    a.setAttribute('aria-label', 'Ссылка на раздел');
    a.textContent = '#';
    h.appendChild(a);
  });
});

// --- Search (Fuse.js по index.json текущего языка) ---
(function () {
  var toggle = document.querySelector('[data-search-toggle]');
  var overlay = document.querySelector('[data-search]');
  if (!toggle || !overlay) return;
  var input = overlay.querySelector('[data-search-input]');
  var results = overlay.querySelector('[data-search-results]');
  var empty = overlay.querySelector('[data-search-empty]');
  var fuse = null;
  var noResults = empty ? empty.textContent : 'Ничего не найдено';

  function open() {
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!fuse) loadIndex();
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() {
    overlay.hidden = true;
    document.body.style.overflow = '';
    input.value = '';
    results.innerHTML = '';
    empty.hidden = true;
  }
  function loadIndex() {
    var idx = overlay.getAttribute('data-search-index') || 'index.json';
    fetch(idx).then(function (r) { return r.json(); }).then(function (data) {
      fuse = new Fuse(data, { keys: ['title', 'description', 'tags', 'content'], threshold: 0.4, ignoreLocation: true });
      runSearch(input.value); // если запрос уже введён — ищем сразу
    }).catch(function () {});
  }
  function runSearch(q) {
    q = (q || '').trim();
    if (!q) { results.innerHTML = ''; empty.hidden = true; return; }
    if (!fuse) { loadIndex(); return; }
    var hits = fuse.search(q).slice(0, 10);
    results.innerHTML = '';
    if (!hits.length) { empty.hidden = false; return; }
    empty.hidden = true;
    hits.forEach(function (h) {
      var it = h.item;
      var li = document.createElement('li');
      li.className = 'v-search__item';
      li.innerHTML = '<a href="' + it.href + '"><span class="v-search__item-title">' + it.title +
        '</span>' + (it.description ? '<span class="v-search__item-desc">' + it.description + '</span>' : '') + '</a>';
      results.appendChild(li);
    });
  }

  toggle.addEventListener('click', open);
  overlay.querySelectorAll('[data-search-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });

  var t;
  input.addEventListener('input', function () {
    clearTimeout(t);
    t = setTimeout(function () { runSearch(input.value); }, 150);
  });
})();

