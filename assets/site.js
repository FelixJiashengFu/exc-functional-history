(() => {
  'use strict';
  const A = Atlas,
    { $, t, esc, icon, label, nodes, routes, order, views } = A;
  const root = document.documentElement;
  // Keep one set of controls and one tab order. A native dialog handles
  // modal focus, Escape and returning to the menu button on small screens.
  const compact = matchMedia('(max-width: 980px)');
  const drawer = $('drawer');
  const languagePicker = $('langs').closest('.lang');
  function arrangeNavigation() {
    drawer.close();
    if (compact.matches) {
      drawer.append($('sidebar'));
      $('mobile-search').before(languagePicker);
    } else {
      $('dock').append($('sidebar'));
      $('theme').before(languagePicker);
    }
  }
  arrangeNavigation();
  compact.addEventListener('change', arrangeNavigation);
  $('menu').onclick = () => {
    drawer.showModal();
    $('menu').setAttribute('aria-expanded', 'true');
    $('dismiss').focus();
  };
  drawer.onclose = () => $('menu').setAttribute('aria-expanded', 'false');
  drawer.addEventListener('click', (event) => {
    const control = event.target.closest('button,a');
    if (event.target === drawer || (control && control.id !== 'theme')) drawer.close();
  }, true);
  const languages = [...$('langs').options].map((o) => o.value);
  const getLanguage = (q) =>
    [
      q.get('lang'),
      A.load('lang'),
      ...navigator.languages.map((l) => l.slice(0, 2).toLowerCase()),
      'en',
    ].find((l) => languages.includes(l));
  const themes = ['auto', 'light', 'dark'];
  let theme = themes.includes(root.dataset.theme) ? root.dataset.theme : 'auto';
  const params = () => new URLSearchParams(location.search);
  A.readUrl = (id) => {
    const q = new URLSearchParams({ lang: A.lang });
    if (root.dataset.embed === '1') q.set('embed', '1');
    if (root.dataset.theme) q.set('theme', root.dataset.theme);
    return '?' + q + '#' + id;
  };
  function parse() {
    const q = params(),
      view = views.includes(q.get('view')) ? q.get('view') : 'reader';
    const id = location.hash.slice(1);
    const filters = view === 'library' ? ['doi', 'arxiv'] : ['steps', 'read', 'saved', 'lab'];
    const lab = Object.hasOwn(A.models, q.get('lab')) ? q.get('lab') : 'enhance';
    const p = q.get('p');
    return {
      view,
      id: nodes.has(id) ? id : order[0],
      q: (q.get('q') || '').slice(0, 200),
      filter: filters.includes(q.get('filter')) ? q.get('filter') : 'all',
      route: routes[q.get('route')] instanceof Array ? q.get('route') : '',
      by: q.get('by') === 'year' ? 'year' : 'route',
      lab,
      p: p ? String(A.valueFor(A.models[lab].input, p)) : '',
      pair: A.validPair(q.get('pair')),
    };
  }
  const keys = ['view', 'q', 'filter', 'route', 'by', 'lab', 'p', 'pair'];
  function urlFor(share = false) {
    const s = A.state;
    const url = new URL(location.href);
    const q = url.searchParams;
    for (const key of keys) q.delete(key);
    if (s.view !== 'reader') q.set('view', s.view);
    if (['index', 'library'].includes(s.view)) {
      if (s.q) q.set('q', s.q);
      if (s.filter !== 'all') q.set('filter', s.filter);
      if (s.route !== '') q.set('route', s.route);
      if (s.by === 'year' && s.view === 'index') q.set('by', s.by);
    }
    if (s.view === 'lab') {
      q.set('lab', s.lab);
      if (s.p !== '') q.set('p', s.p);
    }
    if (s.view === 'compare') q.set('pair', s.pair);
    if (share) {
      for (const k of [...q.keys()]) if (![...keys, 'theme'].includes(k)) q.delete(k);
      q.set('lang', A.lang);
      if (location.protocol === 'file:') {
        // Never put a reader's local file path on the clipboard.
        return 'https://felixjiashengfu.github.io/exc-functional-history/?' + q + '#' + s.id;
      }
    }
    url.hash = s.id;
    return url.href;
  }
  // History on some file:// implementations permits hash changes only.
  A.sync = (replace = false) => {
    const url = urlFor();
    if (location.href === url) return;
    const method = replace ? 'replaceState' : 'pushState';
    try {
      history[method](null, '', url);
    } catch {
      try {
        history[method](null, '', '#' + A.state.id);
      } catch {}
    }
  };
  function notify() {
    if (parent === window || location.origin === 'null') return;
    parent.postMessage(
      { type: 'exc-state', node: A.state.id, route: nodes.get(A.state.id).r, lang: A.lang },
      location.origin
    );
  }
  function applyTheme(next, persist = false) {
    theme = themes.includes(next) ? next : 'auto';
    if (theme === 'auto') delete root.dataset.theme;
    else root.dataset.theme = theme;
    $('theme').innerHTML = icon(theme, 19, theme === 'auto');
    label(
      $('theme'),
      t('theme') + ' · ' + t(theme) + ' → ' + t(themes[(themes.indexOf(theme) + 1) % themes.length])
    );
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.body).backgroundColor;
    if (persist) A.save('theme', theme);
    if (params().has('theme')) updateParameter('theme', theme);
  }
  function updateParameter(name, value) {
    const u = new URL(location.href);
    u.searchParams.set(name, value);
    try {
      history.replaceState(null, '', u.href);
    } catch {}
  }
  function labels() {
    const ui = A.L.ui;
    root.lang = ui.htmlLang;
    for (const brand of document.querySelectorAll('.brand')) brand.href = A.readUrl('setup');
    $('menu').innerHTML = icon('menu');
    $('dismiss').innerHTML = icon('close');
    label($('menu'), t('navigation'));
    label($('dismiss'), t('close'));
    drawer.setAttribute('aria-label', t('navigation'));
    $('views').setAttribute('aria-label', t('navigation'));
    $('langs').value = A.lang;
    $('langs').setAttribute('aria-label', t('language'));
    $('globe').innerHTML = icon('globe', 16);
    $('views').innerHTML = views
      .map(
        (view) =>
          '<button data-view="' + view + '">' + icon(view, 17) + '<span>' + t(view) + '</span></button>'
      )
      .join('');
    const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
    $('search').innerHTML = icon('search', 17) + esc(t('search')) + '<kbd>' + shortcut + '</kbd>';
    $('mobile-search').innerHTML = icon('search');
    $('search').title = t('search') + ' (' + shortcut + ', /)';
    $('search').setAttribute('aria-keyshortcuts', 'Control+k Meta+k /');
    label($('mobile-search'), t('search'));
    $('read-here').innerHTML = icon('reader') + esc(t('readHere'));
    $('try-lab').innerHTML = esc(t('openLab')) + icon('right', 16);
    $('close').innerHTML = icon('close');
    label($('close'), t('close'));
    $('top').textContent = t('top') + ' ↑';
    $('foot').textContent = ui.footer;
    $('skip').textContent = t('skip');
    $('title').textContent = ui.headline;
    $('lede').textContent = ui.lede;
    A.math($('lede'));
    const count = Object.values(A.L.sections).reduce(
      (n, s) => n + (s.html.match(/<details/g) || []).length,
      0
    );
    $('stats').innerHTML = [
      [routes.length, 'routes', 'data-go="routes"'],
      [order.length, 'nodes', 'data-view="index"'],
      [count, 'steps', 'data-filter="steps"'],
      [Object.keys(A.bib).length, 'records', 'data-view="library"'],
    ]
      .map(([n, key, action]) => '<button ' + action + '><b>' + n + '</b> ' + esc(t(key)) + '</button>')
      .join('');
    A.orbital();
    A.dial.label();
    applyTheme(theme);
  }
  const scrollCSS = CSS.supports('animation-timeline: scroll(root)');
  function line() {
    if (scrollCSS) return;
    const card = $('card');
    const ratio =
      (scrollY + $('bar').offsetHeight - card.offsetTop) /
      Math.max(1, card.offsetHeight - innerHeight + $('bar').offsetHeight);
    $('reading-line').style.transform =
      'scaleX(' + (A.state.view === 'reader' ? Math.max(0, Math.min(1, ratio)) : 0) + ')';
  }
  A.scrollTo = (name) => {
    const el = $(name);
    if (el?.offsetHeight)
      window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top + scrollY - $('bar').offsetHeight - 12));
    else window.scrollTo(0, 0);
  };
  function render(animate = false) {
    const { id, view } = A.state,
      reader = view === 'reader';
    document.body.dataset.r = reader ? nodes.get(id).r : 0;
    if (!reader) document.body.classList.remove('focused');
    $('reader').hidden = !reader;
    $('reading-line').hidden = !reader;
    $('workspace').hidden = reader;
    if ($('viewer').open) $('viewer').close();
    for (const b of $('views').children)
      b.setAttribute('aria-current', b.dataset.view === view ? 'page' : 'false');
    document.title =
      (reader ? A.L.ui.short[id] : t(view)) + ' · ' + A.L.ui.title.replace(/\$[^$]*\$/g, 'E_xc[ρ]');
    if (!reader) {
      for (const tab of $('tabs').children) tab.removeAttribute('aria-current');
      A.sidebarProgress();
    }
    if (reader) {
      $('workspace').replaceChildren();
      A.dial.activate(animate);
      A.article(id, animate);
      if (animate || !nodes.has(A.resume)) A.save('last', id);
    } else if (view === 'lab') A.lab();
    else if (view === 'compare') A.compare();
    else A.explore();
    notify();
    line();
  }
  function navigate(patch, mode) {
    const readerBefore = A.state.view === 'reader';
    const last = A.state.id;
    const wasOnWheel = $('wheel').contains(document.activeElement);
    const inArticle = $('card').contains(document.activeElement);
    const deep = $('card').getBoundingClientRect().top < $('bar').offsetHeight - 20;
    const focused = document.body.classList.contains('focused');
    Object.assign(A.state, patch);
    A.sync();
    render(readerBefore && A.state.view === 'reader');
    if (A.state.view === 'reader') {
      if (!readerBefore || last !== A.state.id) A.save('last', A.state.id);
      const target = focused ? 'card' : 'stage';
      if (mode === 'top') window.scrollTo(0, 0);
      else if (mode === 'article' || !readerBefore || deep) A.scrollTo(target);
      if (wasOnWheel) nodes.get(A.state.id).el.focus({ preventScroll: true });
      else if (inArticle || !readerBefore || mode === 'article') $('card').focus({ preventScroll: true });
    } else if (mode !== 'keep') window.scrollTo(0, 0);
    line();
  }
  A.go = (id, mode = 'article') => {
    if (!nodes.has(id)) return;
    navigate({ id, view: 'reader' }, mode);
  };
  function viewPage(view, extra = {}) {
    navigate(
      { view, filter: 'all', q: '', route: '', by: 'route', ...extra },
      view === 'reader' ? 'top' : ''
    );
    if (view === 'index' || view === 'library') $('query').focus({ preventScroll: true });
  }
  $('read-here').onclick = () => {
    $('card').focus({ preventScroll: true });
    A.scrollTo('card');
  };
  $('try-lab').onclick = () => viewPage('lab', { lab: A.labFor(A.state.id) || 'enhance', p: '' });
  function search() {
    drawer.close();
    if (!$('query')) viewPage('index');
    window.scrollTo(0, 0);
    $('query').select();
  }
  A.toggle = (key, id) => {
    const items = A[key];
    if (items.has(id)) items.delete(id);
    else items.add(id);
    const ok = A.save(key, JSON.stringify([...items]));
    A.toast(
      ok
        ? t(key === 'saved' ? (items.has(id) ? 'saved' : 'unsave') : items.has(id) ? 'read' : 'undo')
        : t('noStorage')
    );
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('a,button');
    if (!b || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const d = b.dataset;
    const hash = b.getAttribute('href') || '';
    if (b.id === 'skip') {
      e.preventDefault();
      const el = A.state.view === 'reader' ? $('card') : $('main');
      el.focus({ preventScroll: true });
      A.scrollTo(el.id);
    } else if (d.go || (hash.startsWith('#') && nodes.has(hash.slice(1)))) {
      e.preventDefault();
      A.go(
        d.go || hash.slice(1),
        b.classList.contains('brand') ? 'top' : b.closest('#instrument') ? 'stage' : 'article'
      );
    } else if (d.pair) {
      navigate({ view: 'compare', pair: A.validPair(d.pair) }, A.state.view === 'compare' ? 'keep' : '');
    } else if (d.lab) {
      const switching = A.state.view === 'lab';
      navigate({ view: 'lab', lab: d.lab, p: '' }, switching ? 'keep' : '');
      if (switching) document.querySelector('.lab-tabs [aria-current=true]').focus({ preventScroll: true });
    } else if (d.view) viewPage(d.view);
    else if (d.filter) viewPage('index', { filter: d.filter });
    else if (d.share != null) A.copy(urlFor(true));
    else if (d.bibNode) A.copy(A.bibText(A.papers[d.bibNode]));
    else if (b.id === 'search' || b.id === 'mobile-search') search();
    else if (b.id === 'theme') applyTheme(themes[(themes.indexOf(theme) + 1) % themes.length], true);
    else if (b.id === 'close') $('viewer').close();
    else if (b.id === 'top') window.scrollTo(0, 0);
  });
  $('viewer').addEventListener('click', (e) => {
    if (e.target !== $('viewer')) return;
    const rect = $('viewer').getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      $('viewer').close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.isComposing || $('viewer').open || e.altKey) return;
    const typing = e.target.closest('input,select,textarea,[contenteditable="true"]');
    if ((e.key === '/' && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      search();
      return;
    }
    if (drawer.open || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === 'Escape') {
      if ($('query')?.value) return;
      if (document.body.classList.contains('focused')) A.focusReading(false);
      else if (A.state.view !== 'reader') viewPage('reader');
      return;
    }
    if (typing || A.state.view !== 'reader' || e.target.closest('.tbl,.katex-display,.katex[tabindex]'))
      return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      A.step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  const loading = new Map();
  let epoch = 0;
  async function language(code, initial = false) {
    const seq = ++epoch;
    if (!languages.includes(code)) return;
    try {
      if (!EXC[code]) {
        if (!loading.has(code))
          loading.set(
            code,
            new Promise((resolve, reject) => {
              const script = document.createElement('script');
              script.src = 'content/' + code + '.js?v=' + EXC.versions[code];
              script.onload = () => (EXC[code] ? resolve() : reject());
              script.onerror = reject;
              document.head.append(script);
            })
          );
        await loading.get(code);
      }
    } catch {
      loading.delete(code);
      if (seq === epoch) {
        $('langs').value = A.lang;
        A.toast(t('error'));
        if (params().has('lang')) updateParameter('lang', A.lang);
      }
      return;
    }
    if (seq !== epoch) return;
    const open = [...document.querySelectorAll('#card details')].map((el) => el.open);
    A.lang = code;
    A.L = EXC[code];
    if (!initial) {
      A.save('lang', code);
      updateParameter('lang', code);
    }
    labels();
    render();
    document.querySelectorAll('#card details').forEach((el, i) => {
      if (i < open.length) el.open = open[i];
    });
  }
  $('langs').onchange = (e) => language(e.target.value);
  window.addEventListener('message', (e) => {
    if (parent === window || e.source !== parent || e.origin !== location.origin || e.origin === 'null')
      return;
    const d = e.data;
    if (!d || d.type !== 'exc-host') return;
    if (typeof d.theme === 'string') applyTheme(d.theme);
    if (nodes.has(d.node)) {
      Object.assign(A.state, { id: d.node, view: 'reader' });
      render();
      A.sync(true);
    }
    if (languages.includes(d.lang)) language(d.lang);
  });
  function restore() {
    const next = parse();
    const changed = next.id !== A.state.id || next.view !== A.state.view;
    A.state = next;
    const lang = getLanguage(params());
    if (lang !== A.lang) language(lang, true);
    else render();
    if (changed) window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', () => {
    if (A.state.id !== location.hash.slice(1)) restore();
  });
  let raf = 0;
  if (!scrollCSS)
    window.addEventListener(
      'scroll',
      () => {
        if (!raf)
          raf = requestAnimationFrame(() => {
            raf = 0;
            line();
          });
      },
      { passive: true }
    );
  window.addEventListener('resize', line);
  // Draw immediately, then replace the text in place if another locale is requested.
  A.state = parse();
  const first = getLanguage(params());
  if (location.hash && A.state.view === 'reader') A.save('last', A.state.id);
  labels();
  render();
  A.sync(true);
  A.ready = true;
  if (first !== 'zh') language(first, true);
})();
