// Shared DOM helpers and per-browser preferences. Content is trusted build output.
// Never interpolate search strings, query parameters or storage values into markup.
(() => {
  'use strict';
  const { routes, refs, papers, bib } = window.EXC;
  const order = routes.flat();
  const nodes = new Map();
  routes.forEach((ids, r) => ids.forEach((id, i) => nodes.set(id, { id, r, i })));
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c]
    );
  const paths = {
    menu: 'M3 4h18v16H3ZM10 4v16M6 8h1m-1 4h1',
    reader: 'M12 6c-3-2-6-2.5-10-1v14c4-1.5 7-1 10 1 3-2 6-2.5 10-1V5c-4-1.5-7-1-10 1Zm0 0v14',
    index: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    lab: 'M3 20V4m0 16h18M5 16c3 0 3-10 6-10s3 9 5 9 3-5 5-5',
    compare: 'M3 4h7v16H3zM14 4h7v16h-7zM6 8h1m10 0h1',
    library: 'M3 4v16M7 4v16m4-16v16m3-15 4-1 4 15-4 1z',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5.5 5.5',
    globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20m-10 10q-9-10 0-20 9 10 0 20Z',
    auto: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 2v20A10 10 0 0 0 12 2Z',
    dark: 'M20.8 14.1A9 9 0 1 1 9.9 3.2a7.6 7.6 0 0 0 10.9 10.9Z',
    light:
      'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
    bookmark: 'M5 3h14v18l-7-5-7 5Z',
    share:
      'M10 13a4.5 4.5 0 0 0 6.5 0l4-4a4.6 4.6 0 0 0-6.5-6.5l-2.5 2.6m1.9 6a4.5 4.5 0 0 0-6.5 0l-4 4A4.6 4.6 0 0 0 9.4 21.6l2.5-2.6',
    focus: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    exit: 'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    close: 'M5 5l14 14M19 5 5 19',
    back: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    right: 'M4 12h16m-6-6 6 6-6 6',
    check: 'm4 12 5 5L20 6',
    down: 'm6 9 6 6 6-6',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    swap: 'M3 8h17l-4-4M21 16H4l4 4',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    formula: 'M17 3H7v17h10M7 3l8 8-8 9',
    circle: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    reset: 'M4 11a8 8 0 1 1 1.6 6M4 5v6h6',
  };
  function icon(name, size = 18, filled = false) {
    return (
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="' +
      (filled ? 'currentColor' : 'none') +
      '" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
      paths[name] +
      '"/></svg>'
    );
  }
  const t = (key) => A.L.ui.tools[key];
  const tool = (name, label, extra = '') =>
    '<button class="tool" title="' +
    esc(label) +
    '" aria-label="' +
    esc(label) +
    '" ' +
    extra +
    '>' +
    icon(name) +
    '</button>';
  function label(el, value) {
    el.title = value;
    el.setAttribute('aria-label', value);
  }
  const math = (el) => {
    if (!window.renderMathInElement) return;
    renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      strict: 'ignore',
      throwOnError: false,
      trust: false,
      ignoredClasses: ['katex'],
    });
  };
  function load(key, fallback) {
    try {
      return localStorage.getItem('exc-' + key) || fallback;
    } catch {
      return fallback;
    }
  }
  function readList(key) {
    try {
      const saved = JSON.parse(load(key, '[]'));
      return new Set(saved.filter((id) => nodes.has(id)));
    } catch {
      return new Set();
    }
  }
  function save(key, val) {
    try {
      localStorage.setItem('exc-' + key, val);
      return true;
    } catch {
      A.storage = false;
      return false;
    }
  }
  let timer;
  function toast(message) {
    clearTimeout(timer);
    $('toast').textContent = message;
    $('toast').classList.add('on');
    timer = setTimeout(() => $('toast').classList.remove('on'), 2300);
  }
  function dialog(title, html) {
    $('dialog-title').textContent = title;
    $('dialog-body').innerHTML = html;
    if (!$('viewer').open) $('viewer').showModal();
    $('dialog-body').scrollTop = 0;
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      dialog(t('manual'), '<textarea id="manual" readonly></textarea>');
      $('manual').value = value;
      $('manual').select();
      return;
    }
    toast(t('copied'));
  }
  function download(text, name, type) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([text], { type }));
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const A = (window.Atlas = {
    $,
    t,
    esc,
    tool,
    label,
    icon,
    math,
    copy,
    dialog,
    download,
    toast,
    load,
    save,
    roman: ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'],
    routes,
    refs,
    papers,
    bib,
    nodes,
    order,
    motion: matchMedia('(prefers-reduced-motion: reduce)'),
    L: EXC.zh,
    lang: 'zh',
    saved: readList('saved'),
    read: readList('read'),
    resume: load('last', ''),
    storage: true,
    state: { id: 'setup', view: 'reader' },
    views: ['reader', 'index', 'lab', 'compare', 'library'],
  });
})();
