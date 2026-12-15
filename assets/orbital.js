// Real hydrogen orbitals in the plane z=0. Each |ψ|² is divided by its
// own maximum. Zoom and height are for shape comparison, not a common scale.
(() => {
  const { $, t } = Atlas;
  let state = '2p';
  const orbitals = {
    '1s': [2.1, (x, y, r) => Math.exp(-2 * r)],
    '2p': [6.5, (x, y, r) => (x / 2) ** 2 * Math.exp(2 - r)],
    '3d': [12, (x, y, r) => ((x * y) / 18) ** 2 * Math.exp(4 - (2 * r) / 3)],
  };
  function draw() {
    const ctx = $('field').getContext('2d');
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 530, 210);
    const [zoom, density] = orbitals[state];
    const grid = 72;
    const vertex = (i, j) => {
      const u = (i / grid) * 2 - 1,
        v = (j / grid) * 2 - 1;
      const x = zoom * (u * 0.947 + v * 0.321),
        y = zoom * (v * 0.947 - u * 0.321);
      const z = density(x, y, Math.hypot(x, y));
      return [265 + u * 248 + v * 45, 139 + v * 45 - u * 8 - z * 104, z];
    };
    const surface = ctx.createLinearGradient(0, 28, 0, 183);
    surface.addColorStop(0, '#ffcf88');
    surface.addColorStop(0.23, '#f6df93');
    surface.addColorStop(0.49, '#6bdecc');
    surface.addColorStop(1, '#29747c');
    ctx.lineJoin = 'round';
    for (let j = 0; j <= grid; j++) {
      const row = Array.from({ length: grid + 1 }, (_, i) => vertex(i, j));
      ctx.beginPath();
      for (const [x, y] of row) ctx.lineTo(x, y);
      if (j < grid) {
        ctx.save();
        ctx.lineTo(row[grid][0], 210);
        ctx.lineTo(row[0][0], 210);
        ctx.fillStyle = '#0c353e';
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = surface;
      ctx.beginPath();
      for (const [x, y] of row) ctx.lineTo(x, y);
      ctx.lineWidth = 0.86;
      ctx.stroke();
      if (!j) continue;
      ctx.beginPath();
      row.forEach(([x, y], i) => {
        const [a, b] = vertex(i, j - 1);
        if (y > b) {
          ctx.moveTo(x, y);
          ctx.lineTo(a, b);
        }
      });
      ctx.lineWidth = 0.45;
      ctx.stroke();
    }
  }
  $('orbitals').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state = b.dataset.orbital;
    for (const btn of $('orbitals').children) btn.setAttribute('aria-pressed', btn === b);
    draw();
  });
  Atlas.orbital = () => {
    $('orbitals').setAttribute('aria-label', t('orbital'));
    $('density').title = t('orbital');
    draw();
  };
})();
