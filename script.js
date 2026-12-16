const menuButton = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('#mobile-nav');

menuButton?.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Obre el menú' : 'Tanca el menú');
  mobileNav.hidden = isOpen;
});

mobileNav?.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    mobileNav.hidden = true;
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Obre el menú');
  }
});

const progressBar = document.querySelector('#scroll-progress');
let progressFrame = 0;

function updateScrollProgress() {
  if (progressFrame || !progressBar) return;
  progressFrame = window.requestAnimationFrame(() => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    progressFrame = 0;
  });
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

const globe = document.querySelector('#globe-spin');
let previousScrollY = window.scrollY;
let globeRotation = 0;
let globeFrame = 0;
let nightProfile = () => 0; // quanta nit hi ha a cada alçada de la pantalla (0–1)

const continents = [
  [[-168,70],[-145,62],[-132,52],[-124,42],[-117,32],[-108,27],[-98,18],[-91,20],[-83,9],[-78,9],[-81,25],[-97,30],[-105,48],[-123,50],[-129,61],[-150,65]],
  [[-81,12],[-70,9],[-61,-2],[-50,-2],[-49,-12],[-54,-23],[-60,-34],[-68,-55],[-74,-44],[-78,-22]],
  [[-11,36],[-9,44],[2,50],[13,55],[25,60],[33,70],[48,67],[42,55],[31,46],[22,38],[10,36],[2,42]],
  [[-17,35],[1,37],[14,33],[31,30],[42,12],[50,10],[43,-12],[34,-28],[19,-35],[11,-25],[3,-5],[-7,5],[-16,16]],
  [[35,35],[50,45],[70,53],[90,55],[110,50],[128,43],[145,48],[160,60],[177,52],[155,40],[135,35],[121,22],[108,8],[99,5],[89,22],[75,8],[58,18],[48,28]],
  [[112,-11],[133,-12],[151,-24],[145,-39],[128,-43],[115,-31]],
  [[-52,82],[-25,78],[-18,65],[-40,58],[-55,65]]
];

const cityLights = [[2.17,41.39],[-3.7,40.4],[2.35,48.86],[-0.13,51.5],[13.4,52.5],[12.5,41.9],[-74,40.7],[-87.6,41.9],[-118.2,34],[-99.1,19.4],[-46.6,-23.5],[-58.4,-34.6],[31.2,30],[3.4,6.5],[28,-26.2],[37.6,55.8],[55.3,25.2],[77.2,28.6],[72.8,19],[116.4,39.9],[121.5,31.2],[139.7,35.7],[126.9,37.5],[103.8,1.35],[151.2,-33.9],[144.9,-37.8],[-79.4,43.7],[-122.4,37.8],[-43.2,-22.9],[18.4,-33.9]];

// Boleta del món: la mateixa esfera de punts que la pàgina d'entrada, en petit.
const smallDots = (() => {
  const raw = window.GLOBE_DOTS || [];
  const out = [];
  for (let i = 0; i < raw.length; i += 4) { // un de cada dos punts: en petit es llegeix millor
    const lon = raw[i] / 10 * Math.PI / 180, lat = raw[i + 1] / 10 * Math.PI / 180;
    out.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
  }
  return new Float32Array(out);
})();
const smallCities = new Float32Array(cityLights.flatMap(([lon, lat]) => {
  const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
  return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)];
}));
const GLOBE_TILT = 0.38, COS_T = Math.cos(GLOBE_TILT), SIN_T = Math.sin(GLOBE_TILT);
let globeIdle = -0.95;

function drawGlobe() {
  if (!globe) return;
  const ctx = globe.getContext('2d');
  const size = globe.width;
  const center = size / 2;
  const radius = size * 0.47;
  const rotation = globeIdle + globeRotation;
  const cosR = Math.cos(rotation), sinR = Math.sin(rotation);
  const project = (data, i) => {
    const px = data[i], py = data[i + 1], pz = data[i + 2];
    const x = px * cosR + pz * sinR;
    const z1 = -px * sinR + pz * cosR;
    return { x: center + x * radius, y: center - (py * COS_T - z1 * SIN_T) * radius, depth: py * SIN_T + z1 * COS_T };
  };
  ctx.clearRect(0, 0, size, size);

  const sphere = ctx.createRadialGradient(center - radius * .32, center - radius * .38, radius * .05, center, center, radius * 1.05);
  sphere.addColorStop(0, '#5E5159'); sphere.addColorStop(.5, '#2A2126'); sphere.addColorStop(1, '#0F0B0D');
  ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2); ctx.fillStyle = sphere; ctx.fill();

  ctx.fillStyle = '#F4EEE6';
  const dot = radius * 0.022;
  for (let i = 0; i < smallDots.length; i += 3) {
    const p = project(smallDots, i);
    if (p.depth <= 0) continue;
    ctx.globalAlpha = 0.3 + 0.7 * p.depth;
    ctx.beginPath(); ctx.arc(p.x, p.y, dot * (0.6 + 0.4 * p.depth), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  const samples = 24;
  const profile = [];
  for (let k = 0; k <= samples; k++) profile.push(nightProfile(k / samples));
  if (profile.some((v) => v > 0.001)) {
    // La mateixa franja de nit que es veu a la pàgina, en petit: la part de dalt del globus
    // correspon a la part de dalt de la pantalla.
    ctx.save();
    ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2); ctx.clip();
    const night = ctx.createLinearGradient(center, center - radius, center, center + radius);
    profile.forEach((v, k) => night.addColorStop(k / samples, `rgba(8,6,7,${(0.7 * v).toFixed(3)})`));
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,236,170,.95)';
    for (let i = 0; i < smallCities.length; i += 3) {
      const p = project(smallCities, i);
      const v = nightProfile(Math.min(1, Math.max(0, (p.y - (center - radius)) / (radius * 2))));
      if (p.depth > 0 && v > 0.5) { ctx.globalAlpha = v; ctx.beginPath(); ctx.arc(p.x, p.y, radius * 0.03, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  const shine = ctx.createRadialGradient(center - radius * .35, center - radius * .42, radius * .1, center, center, radius * 1.02);
  shine.addColorStop(0, 'rgba(255,252,245,.18)'); shine.addColorStop(.6, 'rgba(255,252,245,0)'); shine.addColorStop(1, 'rgba(8,6,7,.35)');
  ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2); ctx.fillStyle = shine; ctx.fill();
}

// Gira a poc a poc, com el gran (una volta cada ~1 minut); el scroll l'empeny una mica més.
if (globe) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // Resolució segons la mida real de la boleta (més gran en pantalles grans) i la densitat de la pantalla.
  const sizeGlobe = () => { const px = Math.round((globe.clientWidth || 52) * dpr * 1.25); if (globe.width !== px) { globe.width = globe.height = px; drawGlobe(); } };
  sizeGlobe();
  window.addEventListener('resize', sizeGlobe);
  let lastSpin = performance.now();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const idleSpin = (now) => {
    const dt = Math.min(64, now - lastSpin); lastSpin = now;
    if (!document.hidden && !reduce) globeIdle += 0.00011 * dt;
    drawGlobe();
    requestAnimationFrame(idleSpin);
  };
  drawGlobe();
  if (!reduce) requestAnimationFrame(idleSpin);
}

function spinGlobeWithScroll() {
  if (!globe || globeFrame) return;
  globeFrame = window.requestAnimationFrame(() => {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - previousScrollY;
    if (Math.abs(scrollDelta) > 0.25) {
      globeRotation += scrollDelta * 0.0025;
      drawGlobe();
    }
    previousScrollY = currentScrollY;
    globeFrame = 0;
  });
}

window.addEventListener('scroll', spinGlobeWithScroll, { passive: true });
window.addEventListener('resize', drawGlobe);

const sectionsToReveal = [...document.querySelectorAll('main > section:not(.hero)')];
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });

  sectionsToReveal.forEach((section) => {
    section.classList.add('scroll-reveal');
    revealObserver.observe(section);
  });
  document.body.classList.add('has-scroll-reveal');
}



// Dia i nit lligats al scroll: les seccions senars (la recerca, la conclusió) són de nit.
// La capa que inverteix els colors dibuixa exactament la posició d'aquestes seccions a la pantalla,
// amb una vora difuminada, de manera que el dia i la nit pugen i baixen amb la pàgina.
const nightLayers = [...document.querySelectorAll('.day-night')];
const globeOrb = document.querySelector('.globe-orb');
const daySections = [...document.querySelectorAll('main > section')];
let nightFrame = 0;

function nightBandsOnScreen() {
  const bands = [];
  daySections.forEach((section, i) => {
    if (i % 2 !== 1) return;
    const r = section.getBoundingClientRect();
    const last = i === daySections.length - 1;
    bands.push([r.top, last ? Infinity : r.bottom]); // la nit de la conclusió continua pel peu
  });
  return bands;
}

// Amplada del difuminat d'una junta: màxima al mig de la pantalla i zero quan la junta toca la vora
// (o el menú), perquè amb la secció quieta el color quedi net.
function featherAt(y, height, top, max) {
  return Math.max(0, Math.min(max, 2 * Math.min(y - top, height - y)));
}

// Corba suau (smoothstep): el canvi comença i acaba molt a poc a poc, sense vores marcades.
const smooth = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };

// Quanta «nit» hi ha a una alçada de la pantalla (0 = dia, 1 = nit).
function nightAt(y, bands, edges) {
  let v = 0;
  for (const [top, bottom] of bands) {
    const ft = edges(top), fb = bottom === Infinity ? 0 : edges(bottom);
    const rise = ft ? smooth((y - (top - ft / 2)) / ft) : (y >= top ? 1 : 0);
    const fall = bottom === Infinity ? 1 : fb ? smooth(((bottom + fb / 2) - y) / fb) : (y <= bottom ? 1 : 0);
    v = Math.max(v, Math.min(rise, fall));
  }
  return v;
}

// Passos del degradat amb la mateixa corba suau (de dia a nit, o al revés).
function rampStops(from, to, rising) {
  const out = [];
  for (const f of [0, .12, .25, .38, .5, .62, .75, .88, 1]) {
    const a = rising ? smooth(f) : 1 - smooth(f);
    out.push(`rgba(0,0,0,${a.toFixed(3)}) ${(from + (to - from) * f).toFixed(1)}px`);
  }
  return out;
}

function updateDayNight() {
  nightFrame = 0;
  const height = window.innerHeight;
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
  const maxFeather = height * 0.95; // al mig de la pantalla, el canvi ocupa gairebé tota l'alçada
  const edges = (y) => featherAt(y, height, headerBottom, maxFeather);
  // Si una secció de nit ja ha arribat sota el menú, la nit també cobreix el menú.
  // Si una secció de nit ja ha deixat enrere el menú, tampoc no el cobreix.
  const bands = nightBandsOnScreen().filter(([, bottom]) => bottom > headerBottom + 1).map(([top, bottom]) => [top <= headerBottom + 1 ? -1e6 : top, bottom]);
  const stops = ['transparent 0px'];
  for (const [top, bottom] of bands) {
    const ft = edges(top), fb = bottom === Infinity ? 0 : edges(bottom);
    if (bottom !== Infinity && bottom + fb / 2 < 0) continue;
    if (top - ft / 2 > height) continue;
    if (ft) stops.push(...rampStops(top - ft / 2, top + ft / 2, true));
    else stops.push(`transparent ${top.toFixed(1)}px`, `#000 ${top.toFixed(1)}px`);
    if (bottom === Infinity) stops.push('#000 100%');
    else if (fb) stops.push(...rampStops(bottom - fb / 2, bottom + fb / 2, false));
    else stops.push(`#000 ${bottom.toFixed(1)}px`, `transparent ${bottom.toFixed(1)}px`);
  }
  if (!stops.at(-1).endsWith('100%')) stops.push('transparent 100%');
  const mask = stops.length > 2 ? `linear-gradient(to bottom, ${stops.join(', ')})` : 'linear-gradient(transparent, transparent)';
  nightLayers.forEach((layer) => layer.style.setProperty('--night-mask', mask));

  // El globus fa servir el mateix perfil, reduït a la seva alçada.
  nightProfile = (t) => nightAt(t * height, bands, edges);
  if (globeOrb) {
    const box = globeOrb.getBoundingClientRect();
    globeOrb.classList.toggle('is-night', nightAt(box.top + box.height / 2, bands, edges) > .5);
  }
  drawGlobe();
}

function requestDayNight() { if (!nightFrame) nightFrame = requestAnimationFrame(updateDayNight); }
window.addEventListener('scroll', updateDayNight, { passive: true }); // al mateix moment del scroll, sense retard
window.addEventListener('resize', requestDayNight);
updateDayNight();

// Scroll fluid i imant suau entre seccions.
// · Amb ratolí o trackpad: la roda no fa salts; la pàgina persegueix l'objectiu amb inèrcia i frena a poc a poc.
//   Quan pares, si l'objectiu ha quedat a prop d'una secció, la mateixa inèrcia l'hi porta.
// · En pantalles tàctils: scroll natiu del sistema i, en aturar-se a prop d'una secció, hi llisca suaument.
// · Amb «reduir el moviment», scroll natiu sense imant.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touch = window.matchMedia('(pointer: coarse)');
  const sections = [...document.querySelectorAll('main > section')];
  if (!sections.length || reduce.matches) return;

  const gateOpen = () => !root.classList.contains('gate-skip') && !!document.querySelector('.gate:not([hidden])');
  const headerHeight = () => document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
  const maxScroll = () => root.scrollHeight - window.innerHeight;
  const clamp = (v) => Math.max(0, Math.min(maxScroll(), v));
  function stops() {
    const offset = headerHeight();
    // offsetTop no té en compte el petit desplaçament de l'animació d'aparició, així que la posició és l'exacta.
    const pageTop = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
    const list = sections.map((section) => Math.round(pageTop(section) - offset));
    list.push(maxScroll());
    return list;
  }
  // Tria la secció on ha d'acabar el gest: si t'has mogut una mica (més d'un 10 % de la pantalla)
  // cap avall o cap amunt, la següent en aquella direcció (la més propera a on anaves);
  // si gairebé no t'has mogut, la mateixa d'on has sortit.
  function chooseStop(from, to) {
    const list = stops();
    const delta = to - from, threshold = window.innerHeight * 0.1;
    const nearest = (y, pool) => pool.reduce((best, t) => (best === null || Math.abs(t - y) < Math.abs(best - y) ? t : best), null);
    if (delta > threshold) return nearest(to, list.filter((t) => t > from + 4)) ?? nearest(to, list);
    if (delta < -threshold) return nearest(to, list.filter((t) => t < from - 4)) ?? nearest(to, list);
    return nearest(from, list);
  }

  let target = window.scrollY, current = window.scrollY, frame = 0, last = 0, idle = 0, engineScroll = false;
  let gestureStart = null; // on era la pàgina quan ha començat el gest
  root.style.scrollBehavior = 'auto';

  function tick(now) {
    const dt = Math.min(48, now - (last || now)); last = now;
    const ease = 1 - Math.pow(1 - 0.085, dt / 16.67 || 1);
    current += (target - current) * ease;
    if (Math.abs(target - current) < 0.4) current = target;
    engineScroll = true; window.scrollTo(0, current); engineScroll = false;
    if (current !== target) { frame = requestAnimationFrame(tick); return; }
    frame = 0; last = 0;
  }
  function run() { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } }
  function beginGesture() { if (gestureStart === null) gestureStart = window.scrollY; }
  function settleSoon(delay) {
    clearTimeout(idle);
    idle = setTimeout(() => {
      const from = gestureStart ?? target;
      gestureStart = null;
      const stop = chooseStop(from, target);
      if (stop !== null && Math.abs(stop - target) > 1) { if (!frame) current = window.scrollY; target = stop; run(); }
    }, delay);
  }

  if (!touch.matches) {
    window.addEventListener('wheel', (event) => {
      if (event.ctrlKey || gateOpen() || event.defaultPrevented) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? window.innerHeight : 1;
      if (!frame) { current = window.scrollY; target = current; }
      beginGesture();
      target = clamp(target + event.deltaY * unit);
      run();
      settleSoon(200);
    }, { passive: false });
    // Enllaços interns (#seccio): també amb el mateix moviment fluid.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.hasAttribute('data-to-gate') || event.defaultPrevented) return;
      const section = document.querySelector(link.getAttribute('href'));
      if (!section) return;
      event.preventDefault();
      if (!frame) current = window.scrollY;
      let y = 0; for (let n = section; n; n = n.offsetParent) y += n.offsetTop;
      target = clamp(y - headerHeight());
      run();
      history.replaceState(null, '', link.getAttribute('href'));
    });
  }

  // Qualsevol altre scroll (teclat, barra, dit): el motor se sincronitza i, en aturar-se, imant suau.
  window.addEventListener('scroll', () => {
    // Els scrolls que fa el motor arriben una mica després: si la posició és la que el motor ha posat, s'ignoren.
    if (engineScroll || Math.abs(window.scrollY - current) < 2) return;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    beginGesture();
    current = target = window.scrollY;
    settleSoon(touch.matches ? 160 : 240);
  }, { passive: true });
  ['touchstart', 'keydown', 'pointerdown'].forEach((type) => window.addEventListener(type, () => {
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    clearTimeout(idle);
    gestureStart = null;
    current = target = window.scrollY;
  }, { passive: true }));
})();
