// Synthetic LiDAR-style point cloud: a river valley whose water level can be raised.
{
  const canvas = document.getElementById('terrain');
  const ctx = canvas.getContext('2d');
  const slider = document.getElementById('level');
  const count = document.getElementById('count');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // Seeded random numbers, so the landscape is the same on every visit.
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const river = x => 0.22 * Math.sin(x * 2.6);
  const ground = (x, z) => {
    const d = Math.abs(z - river(x));
    const bank = Math.min(1, d / 0.95);
    return 0.62 * bank * bank * (3 - 2 * bank)
      + 0.035 * Math.sin(x * 7 + z * 3) * bank + 0.03 * Math.cos(z * 9 - x * 4) * bank;
  };

  const buildings = [];
  for (let tries = 0; buildings.length < 26 && tries < 2000; tries++) {
    const b = { x: rand() * 1.7 - 0.85, z: rand() * 1.7 - 0.85, w: 0.045 + rand() * 0.03, h: 0.09 + rand() * 0.12 };
    if (Math.abs(b.z - river(b.x)) < 0.2) continue;
    if (buildings.some(o => Math.hypot(o.x - b.x, o.z - b.z) < 0.2)) continue;
    b.base = ground(b.x, b.z);
    buildings.push(b);
  }

  // Each point is [x, height, z, building or null, is roof].
  const points = [];
  const n = innerWidth < 700 ? 90 : 125;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = ((i + rand() * 0.8) / n) * 2 - 1;
    const z = ((j + rand() * 0.8) / n) * 2 - 1;
    if (buildings.some(b => Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.w)) continue;
    points.push([x, ground(x, z), z, null]);
  }
  for (const b of buildings) {
    for (let k = 0; k < 90; k++) {
      points.push([b.x + (rand() * 2 - 1) * b.w, b.base + b.h, b.z + (rand() * 2 - 1) * b.w, b, true]);
    }
    for (let k = 0; k < 260; k++) {
      const t = (rand() * 2 - 1) * b.w, side = k % 2 ? b.w : -b.w, y = b.base - 0.02 + rand() * (b.h + 0.02);
      points.push(k % 4 < 2 ? [b.x + t, y, b.z + side, b] : [b.x + side, y, b.z + t, b]);
    }
  }

  const land = ['#4f8f86', '#6fa58c', '#97ba93', '#bfcd9f', '#e2dbb0', '#f6ead0'];
  let angle = 0.6, level = 0, width = 0, height = 0, dragX = null, visible = true, frame = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const scale = Math.min(width * 0.36, height * 0.66);
    const s = Math.sin(angle), c = Math.cos(angle);
    for (const [x, y, z, b, roof] of points) {
      const wet = y < level;
      const top = wet ? level : y;
      const depth = x * s + z * c;
      const p = scale * 3.4 / (3.4 - depth);
      const size = p / scale * (b ? 2.1 : 1.8);
      ctx.fillStyle = wet ? '#58c4dc'
        : b ? (b.base < level ? (roof ? '#ff8d70' : '#c9533a') : (roof ? '#ffffff' : '#8fb0b5'))
        : land[Math.max(0, Math.min(5, Math.floor(y / 0.68 * 6)))];
      ctx.fillRect(width / 2 + (x * c - z * s) * p, height * 0.62 + (depth * 0.48 - top * 0.8) * p, size, size);
    }
  }

  function tick() {
    frame = 0;
    if (dragX === null) angle += 0.0016;
    draw();
    play();
  }
  function play() {
    if (!frame && visible && !still.matches) frame = requestAnimationFrame(tick);
  }

  function setLevel() {
    level = 0.012 + slider.value / 100 * 0.5;
    const flooded = buildings.filter(b => b.base < level).length;
    count.textContent = `${flooded} of ${buildings.length} buildings flooded`;
    draw();
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  canvas.addEventListener('pointerdown', e => { dragX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (dragX === null) return;
    angle -= (e.clientX - dragX) * 0.006;
    dragX = e.clientX;
    draw();
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { dragX = null; });
  slider.addEventListener('input', setLevel);
  still.addEventListener('change', play);

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const views = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); });
  views.observe(canvas);
  setLevel();
}
