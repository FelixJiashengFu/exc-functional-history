// A single continuous circular scale. One angular unit per topic and
// a small gap between routes. Keep the text in real HTML buttons.
(() => {
  'use strict';
  const A = Atlas,
    { $, nodes, roman, order, routes, icon, t, esc } = A;
  const wheel = $('wheel'),
    instrument = $('instrument'),
    tabs = $('tabs');
  const gap = 0.58,
    step = 360 / (order.length + routes.length * gap);
  const signed = (angle) => (((angle % 360) + 540) % 360) - 180;
  let rot = 0,
    radius = 0,
    last,
    drag,
    suppress = false;
  const stops = [];
  let pos = gap / 2;
  routes.forEach((route, r) => {
    const start = (pos - 0.46) * step;
    route.forEach((id) => {
      const node = nodes.get(id);
      node.angle = pos++ * step;
      const b = document.createElement('button');
      b.className = 'nd';
      b.dataset.r = r;
      b.dataset.go = id;
      b.innerHTML = '<span class="year"></span><span class="dot"></span><span class="short"></span>';
      wheel.append(b);
      node.el = b;
    });
    const end = (pos - 0.54) * step;
    stops.push(
      'transparent ' + start + 'deg',
      'var(--r' + (r + 1) + ') ' + start + 'deg ' + end + 'deg',
      'transparent ' + end + 'deg'
    );
    pos += gap;
  });
  $('arcs').style.background = 'conic-gradient(' + stops.join(',') + ')';
  $('ticks').style.background =
    'repeating-conic-gradient(var(--tick) 0deg .06deg,transparent .06deg ' + step / 6 + 'deg)';
  $('prev').innerHTML = icon('back', 21);
  $('next').innerHTML = icon('next', 21);
  function position(animate = false) {
    wheel.style.transition =
      animate && !A.motion.matches ? 'transform .65s cubic-bezier(.23,.88,.29,1.04)' : 'none';
    wheel.style.transform = 'rotate(' + rot + 'deg)';
  }
  function layout() {
    if (!instrument.clientWidth) return;
    const spacing = instrument.clientWidth < 600 ? 96 : 132;
    const next = (spacing * 180) / (step * Math.PI);
    if (radius !== next) {
      radius = next;
      wheel.style.setProperty('--radius', radius + 'px');
      wheel.style.setProperty('--space', spacing - 5 + 'px');
      nodes.forEach(
        (n) => (n.el.style.transform = 'rotate(' + n.angle + 'deg) translateY(-' + radius + 'px)')
      );
      position();
    }
    const half = instrument.clientWidth / 2 - 32;
    nodes.forEach((n) => {
      const diff = (signed(n.angle + rot) * Math.PI) / 180;
      const x = Math.abs(Math.sin(diff) * radius);
      const visible = Math.abs(diff) < Math.PI / 2 && x < half;
      // Leave only the ticks for edge positions where a caption could be cut in half.
      const room = instrument.clientHeight - (radius * (1 - Math.cos(diff)) + (spacing === 96 ? 45 : 52));
      n.el.classList.toggle('edge', Math.abs(diff) < 1 && (room < 58 || half + 24 - x < spacing * 0.46));
      n.el.setAttribute('aria-hidden', String(!visible));
      n.el.tabIndex = n.id === A.state.id ? 0 : -1;
    });
  }
  function labelDial() {
    const ui = A.L.ui;
    $('prev').setAttribute('aria-label', ui.prev);
    $('next').setAttribute('aria-label', ui.next);
    $('stage').setAttribute('aria-label', ui.hint);
    $('hint').textContent = ui.hint;
    $('route-heading').textContent = t('chapters');
    tabs.innerHTML = routes
      .map(
        (route, r) =>
          '<button class="tab" data-r="' +
          r +
          '" data-route="' +
          r +
          '"><span class="roman">' +
          roman[r] +
          '</span><span>' +
          esc(ui.routes[r].tab) +
          '</span><small>' +
          String(route.length).padStart(2, '0') +
          '</small></button>'
      )
      .join('');
    nodes.forEach((n) => {
      const year = A.L.sections[n.id].y;
      const short = ui.short[n.id];
      n.el.querySelector('.year').textContent = year.match(/\d{4}/)?.[0] || year;
      n.el.querySelector('.short').textContent = short;
      n.el.querySelector('.dot').textContent = ' ';
      n.el.title = ui.routes[n.r].tab + ' · ' + short;
    });
  }
  function activate(animate) {
    const active = nodes.get(A.state.id),
      ui = A.L.ui;
    const { r, i } = active;
    rot += signed(-active.angle - rot);
    position(animate && !!last);
    last = active.id;
    nodes.forEach((n) => {
      n.el.classList.toggle('other', n.r !== r);
      n.el.setAttribute('aria-current', n === active ? 'step' : 'false');
    });
    [...tabs.children].forEach((b, k) => b.setAttribute('aria-current', k === r ? 'true' : 'false'));
    const btn = $('contents');
    btn.innerHTML =
      '<strong>' +
      roman[r] +
      '</strong><span>' +
      esc(ui.routes[r].name) +
      '</span>' +
      icon('down', 16) +
      '<small>' +
      (i + 1) +
      ' / ' +
      routes[r].length +
      '</small>';
    btn.title = t('toc');
    btn.setAttribute('aria-haspopup', 'dialog');
    layout();
    if (tabs.scrollWidth > tabs.clientWidth && tabs.clientWidth) {
      const b = tabs.children[r];
      tabs.scrollLeft = b.offsetLeft - (tabs.clientWidth - b.clientWidth) / 2;
    }
  }
  A.dial = { label: labelDial, activate, layout };
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('[data-route]');
    if (!b) return;
    const r = Number(b.dataset.route);
    if (A.state.view === 'reader' && r === nodes.get(A.state.id).r) $('contents').click();
    else A.go(routes[r][0], 'stage');
  });
  A.step = (delta) => {
    const i = (order.indexOf(A.state.id) + delta + order.length) % order.length;
    A.go(order[i], 'step');
  };
  $('prev').onclick = () => A.step(-1);
  $('next').onclick = () => A.step(1);
  instrument.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary || e.target.closest('.arrow')) return;
    suppress = false;
    drag = { x: e.clientX, rot, id: e.pointerId, on: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 7) return;
      drag.on = true;
      instrument.classList.add('drag');
      instrument.setPointerCapture(e.pointerId);
    }
    rot = drag.rot + ((dx / radius) * 180) / Math.PI;
    position();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { on } = drag;
    drag = null;
    if (!on) return;
    instrument.classList.remove('drag');
    suppress = true;
    let best = nodes.get(A.state.id);
    if (e.type === 'pointerup') {
      for (const n of nodes.values()) {
        if (Math.abs(signed(n.angle + rot)) < Math.abs(signed(best.angle + rot))) best = n;
      }
    }
    if (best.id === A.state.id) activate(true);
    else A.go(best.id, 'stage');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  wheel.addEventListener('click', (e) => {
    if (suppress && e.detail) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(instrument);
  else window.addEventListener('resize', layout);
})();
