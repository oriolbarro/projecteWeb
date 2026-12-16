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
  globe.width = globe.height = Math.round(52 * dpr * 1.25);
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

// Quanta «nit» hi ha a una alçada de la pantalla (0 = dia, 1 = nit).
function nightAt(y, bands, edges) {
  let v = 0;
  for (const [top, bottom] of bands) {
    const ft = edges(top), fb = bottom === Infinity ? 0 : edges(bottom);
    const rise = ft ? Math.min(1, Math.max(0, (y - (top - ft / 2)) / ft)) : (y >= top ? 1 : 0);
    const fall = bottom === Infinity ? 1 : fb ? Math.min(1, Math.max(0, ((bottom + fb / 2) - y) / fb)) : (y <= bottom ? 1 : 0);
    v = Math.max(v, Math.min(rise, fall));
  }
  return v;
}

function updateDayNight() {
  nightFrame = 0;
  const height = window.innerHeight;
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
  const maxFeather = Math.max(220, height * 0.45);
  const edges = (y) => featherAt(y, height, headerBottom, maxFeather);
  // Si una secció de nit ja ha arribat sota el menú, la nit també cobreix el menú.
  // Si una secció de nit ja ha deixat enrere el menú, tampoc no el cobreix.
  const bands = nightBandsOnScreen().filter(([, bottom]) => bottom > headerBottom + 1).map(([top, bottom]) => [top <= headerBottom + 1 ? -1e6 : top, bottom]);
  const stops = ['transparent 0px'];
  for (const [top, bottom] of bands) {
    const ft = edges(top), fb = bottom === Infinity ? 0 : edges(bottom);
    if (bottom !== Infinity && bottom + fb / 2 < 0) continue;
    if (top - ft / 2 > height) continue;
    stops.push(`transparent ${(top - ft / 2).toFixed(1)}px`, `#000 ${(top + ft / 2).toFixed(1)}px`);
    if (bottom === Infinity) stops.push('#000 100%');
    else stops.push(`#000 ${(bottom - fb / 2).toFixed(1)}px`, `transparent ${(bottom + fb / 2).toFixed(1)}px`);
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

// Imant suau entre seccions: quan deixes de fer scroll i la pàgina ha quedat a prop de l'inici
// d'una secció, hi llisca a poc a poc. Si et quedes lluny, no fa res. Qualsevol gest nou l'atura.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = [...document.querySelectorAll('main > section')];
  if (!sections.length) return;
  let idleTimer = 0, glideFrame = 0, gliding = false;

  const headerHeight = () => document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
  function targets() {
    const offset = headerHeight();
    const list = sections.map((section) => Math.round(section.getBoundingClientRect().top + window.scrollY - offset));
    list.push(document.documentElement.scrollHeight - window.innerHeight); // el final de la pàgina (peu)
    return list;
  }
  function stopGlide() { if (glideFrame) cancelAnimationFrame(glideFrame); glideFrame = 0; gliding = false; }
  function glideTo(target) {
    const start = window.scrollY, distance = target - start;
    if (Math.abs(distance) < 2) return;
    const duration = Math.min(1100, 520 + Math.abs(distance) * 0.9);
    const t0 = performance.now();
    gliding = true;
    const html = document.documentElement;
    const previous = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // surt de seguida i frena molt suau
      window.scrollTo(0, start + distance * eased);
      if (t < 1 && gliding) { glideFrame = requestAnimationFrame(step); return; }
      html.style.scrollBehavior = previous; glideFrame = 0; gliding = false;
    };
    glideFrame = requestAnimationFrame(step);
  }
  function settle() {
    if (gliding || reduce.matches || !document.documentElement.classList.contains('gate-skip') && document.querySelector('.gate:not([hidden])')) return;
    const y = window.scrollY, reach = window.innerHeight * 0.18;
    let best = null;
    for (const t of targets()) if (Math.abs(t - y) < reach && (best === null || Math.abs(t - y) < Math.abs(best - y))) best = t;
    if (best !== null) glideTo(best);
  }
  window.addEventListener('scroll', () => {
    if (gliding) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(settle, 160);
  }, { passive: true });
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => window.addEventListener(type, stopGlide, { passive: true }));
})();
