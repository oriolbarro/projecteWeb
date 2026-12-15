// Pàgina d'entrada: una bola del món gran que gira a poc a poc.
// En clicar-la, el globus s'acosta fins a omplir la pantalla i s'obre la web.
(() => {
  const root = document.documentElement;
  const gate = document.querySelector('.gate');
  if (!gate) return;
  if (root.classList.contains('gate-skip')) { gate.remove(); return; }

  const canvas = gate.querySelector('.gate-canvas');
  const button = gate.querySelector('.gate-enter');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dots = window.GLOBE_DOTS || [];
  const count = dots.length / 2;
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const lon = dots[i * 2] / 10 * Math.PI / 180;
    const lat = dots[i * 2 + 1] / 10 * Math.PI / 180;
    points[i * 3] = Math.cos(lat) * Math.sin(lon);
    points[i * 3 + 1] = Math.sin(lat);
    points[i * 3 + 2] = Math.cos(lat) * Math.cos(lon);
  }

  const tilt = 0.38;
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
  let rotation = -0.95; // Barcelona entra des de l'esquerra i passa pel centre
  let zoom = 1, hover = 0, hoverTarget = 0;
  let width = 0, height = 0, dpr = 1, baseRadius = 0;
  let entering = false, enterStart = 0, last = performance.now(), frame = 0;
  const ENTER_DURATION = reduceMotion ? 0 : 1700;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    baseRadius = Math.min(width, height) * (width < 640 ? 0.4 : 0.33);
    const size = baseRadius * 2;
    Object.assign(button.style, { width: size + 'px', height: size + 'px', left: (width / 2 - baseRadius) + 'px', top: (height / 2 - baseRadius) + 'px' });
  }

  function draw() {
    const r = baseRadius * zoom * (1 + hover * 0.025);
    const cx = width / 2, cy = height / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const sphere = ctx.createRadialGradient(cx - r * .32, cy - r * .38, r * .05, cx, cy, r * 1.05);
    sphere.addColorStop(0, '#5E5159'); sphere.addColorStop(.5, '#2A2126'); sphere.addColorStop(1, '#0F0B0D');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = sphere; ctx.fill();

    const cosR = Math.cos(rotation), sinR = Math.sin(rotation);
    const dotSize = Math.max(1, r * 0.0105);
    ctx.fillStyle = '#F4EEE6';
    for (let i = 0; i < count; i++) {
      const px = points[i * 3], py = points[i * 3 + 1], pz = points[i * 3 + 2];
      const x = px * cosR + pz * sinR;
      const z1 = -px * sinR + pz * cosR;
      const y = py * cosT - z1 * sinT;
      const z = py * sinT + z1 * cosT;
      if (z <= 0) continue;
      ctx.globalAlpha = 0.25 + 0.75 * z;
      const s = dotSize * (0.55 + 0.45 * z);
      ctx.beginPath(); ctx.arc(cx + x * r, cy - y * r, s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    const shine = ctx.createRadialGradient(cx - r * .35, cy - r * .42, r * .1, cx, cy, r * 1.02);
    shine.addColorStop(0, 'rgba(255,252,245,.18)'); shine.addColorStop(.6, 'rgba(255,252,245,0)'); shine.addColorStop(1, 'rgba(8,6,7,.35)');
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = shine; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(28,25,23,.35)'; ctx.stroke();
  }

  function tick(now) {
    const dt = Math.min(64, now - last); last = now;
    hover += (hoverTarget - hover) * Math.min(1, dt / 180);
    let speed = 0.00011; // una volta cada ~1 minut
    if (entering) {
      const t = ENTER_DURATION ? Math.min(1, (now - enterStart) / ENTER_DURATION) : 1;
      const eased = t * t * t * (t * (6 * t - 15) + 10);
      const target = Math.hypot(width, height) / (2 * baseRadius) * 1.25;
      zoom = 1 + (target - 1) * eased;
      speed *= 1 + eased * 3;
      if (t > 0.62) gate.classList.add('is-leaving');
      if (t >= 1) { finish(); return; }
    }
    rotation += speed * dt;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function enter() {
    if (entering) return;
    entering = true; enterStart = performance.now();
    gate.classList.add('is-entering');
    try { sessionStorage.setItem('camins-entered', '1'); } catch (e) {}
  }

  function finish() {
    cancelAnimationFrame(frame);
    root.classList.add('gate-skip');
    setTimeout(() => gate.remove(), reduceMotion ? 0 : 700);
    window.scrollTo(0, 0);
  }

  button.addEventListener('click', enter);
  button.addEventListener('pointerenter', () => { hoverTarget = 1; });
  button.addEventListener('pointerleave', () => { hoverTarget = 0; });
  window.addEventListener('resize', () => { resize(); draw(); });
  resize(); draw();
  frame = requestAnimationFrame(tick);
})();
