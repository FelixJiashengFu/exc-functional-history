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

  const clamp = (x) => Math.min(1, Math.max(0, x));
  const shine = (x) => 1 / (1 + x * x);

  // Compensate for foreshortening. Let the grid fade where it becomes subpixel.
  function line(x, slope) {
    const width = Math.max(0.04, slope);
    return clamp(1 - Math.abs(x - Math.round(x)) / width) * clamp(0.092 / width);
  }

  // Sample the normalized density on a rotated disk. Only the surface
  // height represents density. Colour and highlights describe the glass.
  function surface(frame) {
    const { width, data } = frame;
    const [zoom, density] = orbitals[state];
    const angle = state === '3d' ? 0.43 : -0.28;
    const c = Math.cos(angle), s = Math.sin(angle);
    const rise = state === '3d' ? 103 : 120;
    const depth = state === '3d' ? 60 : 46;
    const step = 1 / 96;

    function sample(u, v) {
      const x = zoom * (c * u + s * v);
      const y = zoom * (c * v - s * u);
      return density(x, y, Math.sqrt(x * x + y * y));
    }
    function shade(offset, u, v, tint) {
      // Finite differences give the local normal for the reflected strip lights.
      const dx = (sample(u + step / 2, v) - sample(u - step / 2, v)) / step;
      const dy = (sample(u, v + step / 2) - sample(u, v - step / 2)) / step;
      const len = Math.sqrt(dx * dx + dy * dy + 4);
      const nx = -dx / len, ny = -dy / len;
      const reflection = 0.42 * nx + ny;
      const glint =
        0.86 * shine((reflection - 0.23) * 25) +
        0.65 * shine((reflection - 0.81) * 50) +
        0.72 * shine((nx + 0.64) * 15) +
        0.4 * shine((ny + 0.1) * 15);
      const light = 0.76 - nx * 0.58 - 0.79 * shine((reflection - 0.51) * 6.4);
      const red = 9 + light * 12;
      const green = 21 + 122 * tint + 90 * light;
      const blue = 138 + 117 * light + 5 * tint;
      const slope = 9 / Math.max(1, Math.abs(depth - rise * dy));
      const grid = Math.max(
        line(12 * (c * u + s * v), slope * Math.abs(s)),
        line(12 * (c * v - s * u), slope * c)
      );
      const spec = clamp(glint + 0.58 * grid);
      data[offset] = red + (255 - red) * spec;
      data[offset + 1] = green + (255 - green) * spec;
      data[offset + 2] = blue + (255 - blue) * spec;
      data[offset + 3] = 255 * clamp(0.67 + 0.75 * sample(u, v) + 0.55 * spec);
    }

    // Project front to back along vertical strips. Each strip paints only
    // newly exposed pixels above and below its silhouette, no depth buffer.
    for (let i = 0; i < width; i++) {
      const u = (i - width / 2) / 480;
      if (Math.abs(u) >= 1) continue;
      const edge = Math.sqrt(1 - u * u);
      const tint = 0.5 + 0.5 * Math.tanh(u * 5);
      const yAt = (v) => 2 * (141 + v * depth - u * 13 - rise * sample(u, v));
      let lastY = yAt(edge);
      let top = Math.floor(lastY), bottom = top;
      for (let v = edge - step; v >= -edge; v -= step) {
        const y = yAt(v);
        const end = Math.floor(y);
        const start = end < top ? end + 1 : bottom + 1;
        const stop = end < top ? top : end;
        for (let row = start; row <= stop; row++) {
          const w = v + (step * (row - y)) / (lastY - y);
          shade((row * width + i) * 4, u, w, tint);
        }
        top = Math.min(top, end);
        bottom = Math.max(bottom, end);
        lastY = y;
      }

      // The lower silhouette catches a narrow band of reflected light.
      for (let k = 1; k <= 8; k++) {
        const offset = ((bottom + k) * width + i) * 4;
        const spec = k < 3 ? 1 : k === 7 ? 0.5 : 0.09;
        data[offset] = 220 * spec;
        data[offset + 1] = 39 + 105 * tint + 167 * spec;
        data[offset + 2] = 132 + 40 * tint + 210 * spec;
        data[offset + 3] = 210;
      }
    }
  }

  let rendered;
  function draw() {
    if (rendered === state) return;
    const canvas = $('field');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const frame = ctx.createImageData(canvas.width, canvas.height);
    surface(frame);
    ctx.putImageData(frame, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.translate(canvas.width / 2, 359);
    ctx.scale(430, 41);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, '#0056be69');
    shadow.addColorStop(1, '#006aca00');
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    rendered = state;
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
