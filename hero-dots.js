// Títol principal: en passar el cursor per sobre, les lletres que hi ha a prop
// es desfan en punts, com els del globus, i tornen a lloc quan el cursor marxa.
(() => {
  const title = document.getElementById('hero-title');
  if (!title || !window.matchMedia) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // El text va dins d'un bloc que es pot emmascarar; el llenç de punts va a sobre.
  const text = document.createElement('span');
  text.className = 'hero-title-text';
  while (title.firstChild) text.appendChild(title.firstChild);
  title.appendChild(text);
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-dots';
  canvas.setAttribute('aria-hidden', 'true');
  title.appendChild(canvas);
  title.classList.add('has-dots');
  const ctx = canvas.getContext('2d');

  const PAD = 70; // marge perquè els punts puguin sortir de la caixa del títol
  let dots = [], w = 0, h = 0, dpr = 1, gap = 5, radius = 120;
  let mouse = { x: -1e4, y: -1e4, inside: false };
  let strength = 0, running = false, last = 0;

  // Dibuixa cada lletra en un llenç auxiliar, al seu lloc exacte, i en treu una graella de punts.
  function build() {
    const box = text.getBoundingClientRect();
    const cs = getComputedStyle(title);
    const size = parseFloat(cs.fontSize);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = box.width + PAD * 2; h = box.height + PAD * 2;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    canvas.style.left = (box.left - title.getBoundingClientRect().left - PAD) + 'px';
    canvas.style.top = (box.top - title.getBoundingClientRect().top - PAD) + 'px';
    gap = Math.max(2.6, size / 30);
    radius = size * 1.15;

    const off = document.createElement('canvas');
    off.width = Math.ceil(w); off.height = Math.ceil(h);
    const o = off.getContext('2d');
    o.fillStyle = '#000';
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    o.textBaseline = 'alphabetic';
    const m = o.measureText('Hg');
    const asc = m.fontBoundingBoxAscent || size * .8, desc = m.fontBoundingBoxDescent || size * .2;
    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (let i = 0; i < node.length; i++) {
        const ch = node.data[i];
        if (!ch.trim()) continue;
        range.setStart(node, i); range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (!r.width) continue;
        const x = r.left - box.left + PAD;
        const y = r.top - box.top + PAD + (r.height - (asc + desc)) / 2 + asc;
        o.fillText(ch, x, y);
      }
    }
    const data = o.getImageData(0, 0, off.width, off.height).data;
    dots = [];
    let row = 0;
    for (let y = gap / 2; y < off.height; y += gap * .87, row++) {
      for (let x = (row % 2 ? gap / 2 : 0) + gap / 4; x < off.width; x += gap) {
        const a = data[((y | 0) * off.width + (x | 0)) * 4 + 3];
        if (a > 70) dots.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, s: .75 + Math.random() * .5, p: Math.random() * 6.28 });
      }
    }
    draw();
  }

  function setMask(r) {
    const box = text.getBoundingClientRect();
    text.style.setProperty('--mx', (mouse.x - box.left) + 'px');
    text.style.setProperty('--my', (mouse.y - box.top) + 'px');
    text.style.setProperty('--mr', Math.max(0, r) + 'px');
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (strength < .005) return;
    const cb = canvas.getBoundingClientRect();
    const mx = mouse.x - cb.left, my = mouse.y - cb.top;
    const R = radius * strength;
    ctx.fillStyle = getComputedStyle(title).color;
    const dotR = gap * .38;
    for (const d of dots) {
      const dist = Math.hypot(d.hx - mx, d.hy - my);
      // Complementari a la màscara del text: on el text desapareix, apareixen els punts.
      const a = 1 - Math.min(1, Math.max(0, (dist - R * .55) / (R * .45)));
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(d.x, d.y, dotR * d.s, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function step(now) {
    const dt = last ? Math.min(3, (now - last) / 16.67) : 1; last = now;
    strength += ((mouse.inside ? 1 : 0) - strength) * (1 - Math.pow(mouse.inside ? .88 : .92, dt));
    const cb = canvas.getBoundingClientRect();
    const mx = mouse.x - cb.left, my = mouse.y - cb.top;
    const R = radius * strength;
    let moving = strength > .005 || mouse.inside;
    for (const d of dots) {
      const dx = d.hx - mx, dy = d.hy - my, dist = Math.hypot(dx, dy) || 1;
      let tx = d.hx, ty = d.hy;
      if (dist < R) {
        // Empenta cap enfora, més forta al centre, amb una mica d'onada perquè sembli viu.
        const f = Math.pow(1 - dist / R, 1.6) * radius * .42 * strength;
        d.p += .03 * dt;
        tx += dx / dist * f + Math.cos(d.p) * f * .18;
        ty += dy / dist * f + Math.sin(d.p) * f * .18;
      }
      d.vx = (d.vx + (tx - d.x) * .09 * dt) * Math.pow(.78, dt);
      d.vy = (d.vy + (ty - d.y) * .09 * dt) * Math.pow(.78, dt);
      d.x += d.vx * dt; d.y += d.vy * dt;
      if (Math.abs(d.vx) + Math.abs(d.vy) > .02) moving = true;
    }
    setMask(R);
    draw();
    if (moving) requestAnimationFrame(step); else { running = false; last = 0; setMask(0); }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(step); } }

  function near(e) {
    const b = text.getBoundingClientRect(), m = radius * .35;
    return e.clientX > b.left - m && e.clientX < b.right + m && e.clientY > b.top - m && e.clientY < b.bottom + m;
  }
  const section = title.closest('section') || title;
  section.addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.inside = near(e);
    if (mouse.inside || strength > .005) kick();
  }, { passive: true });
  section.addEventListener('pointerleave', () => { mouse.inside = false; kick(); });
  window.addEventListener('scroll', () => { if (mouse.inside) { mouse.inside = false; kick(); } }, { passive: true });

  let t;
  const rebuild = () => { clearTimeout(t); t = setTimeout(build, 120); };
  window.addEventListener('resize', rebuild);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(build);
  // El títol entra amb una petita animació: es torna a mesurar quan ha acabat.
  setTimeout(build, 1200);
})();
