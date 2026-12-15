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
let nightAmount = 0;
let nightFromBottom = true;
let nightRadius = 0;
let nightShowsInside = true;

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

  if (nightAmount > 0.001) {
    // La nit entra pel mateix costat que a la pàgina (per sota en baixar, per dalt en pujar).
    ctx.save();
    ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2); ctx.clip();
    const feather = radius * 1.1;
    const reach = nightRadius * (radius * 2 + feather);
    const edge = nightFromBottom ? center + radius : center - radius;
    const sign = nightFromBottom ? -1 : 1;
    const y0 = edge + sign * Math.max(0, reach - feather), y1 = edge + sign * Math.max(reach, 0.01);
    const night = ctx.createLinearGradient(center, y0, center, y1);
    const inside = nightShowsInside ? 1 : 0;
    night.addColorStop(0, `rgba(8,6,7,${0.7 * inside})`);
    night.addColorStop(1, `rgba(8,6,7,${0.7 * (1 - inside)})`);
    ctx.fillStyle = night;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = nightAmount;
    ctx.fillStyle = 'rgba(255,236,170,.95)';
    for (let i = 0; i < smallCities.length; i += 3) {
      const p = project(smallCities, i);
      const along = sign * (p.y - edge); // distància des de la vora per on entra
      const lit = nightShowsInside ? along < reach - feather * .5 : along > reach;
      if (p.depth > 0 && lit) { ctx.beginPath(); ctx.arc(p.x, p.y, radius * 0.03, 0, Math.PI * 2); ctx.fill(); }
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



// Dia i nit: les seccions parells són de dia i les senars de nit. En canviar de secció,
// el nou estat surt del centre de la pantalla com un cercle difuminat que creix a poc a poc,
// i el globus fa el mateix al seu centre.
const nightLayers = [...document.querySelectorAll('.day-night')];
const globeOrb = document.querySelector('.globe-orb');
const daySections = [...document.querySelectorAll('main > section')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const NIGHT_DURATION = 3200;
let isNight = false;
let nightAnimation = 0;

function currentSectionIndex() {
  const line = window.innerHeight * 0.5;
  let index = 0;
  daySections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) index = i; });
  return index;
}

function setNightMask(progress, toNight) {
  // progress 0→1: fins on ha arribat el nou color, entrant per la vora d'on ve el scroll
  // (en baixar, per sota; en pujar, per dalt). toNight: la franja que entra és nit (si no, és dia).
  const height = window.innerHeight;
  const feather = Math.max(260, height * 0.7);
  const reach = progress * (height + feather);
  const a = Math.max(0, reach - feather), b = Math.max(reach, 0.01);
  const toward = maskFromBottom ? 'to top' : 'to bottom';
  const inner = toNight ? '#000' : 'transparent', outer = toNight ? 'transparent' : '#000';
  const mask = progress >= 1 ? (toNight ? 'linear-gradient(#000,#000)' : 'linear-gradient(transparent,transparent)')
    : `linear-gradient(${toward}, ${inner} ${a.toFixed(1)}px, ${outer} ${b.toFixed(1)}px)`;
  nightLayers.forEach((layer) => layer.style.setProperty('--night-mask', mask));
  nightRadius = progress;
  nightShowsInside = toNight;
  nightFromBottom = maskFromBottom;
  nightAmount = toNight ? Math.min(1, progress * 1.4) : Math.max(0, 1 - progress * 1.4);
  if (progress >= 1) { nightAmount = toNight ? 1 : 0; nightRadius = toNight ? 1 : 0; nightShowsInside = true; }
  globeOrb?.classList.toggle('is-night', toNight ? progress > .55 : progress < .55);
  drawGlobe();
}

// Estat visual de la transició: el cercle que surt del centre és «nit» (maskMode = true) o «dia»,
// i maskProgress diu quant ha crescut (0 = res, 1 = tota la pantalla).
let maskMode = false;
let maskProgress = 1;
let maskFromBottom = true;
let lastSection = 0;

function animateMask(target, mode, onEnd) {
  if (nightAnimation) cancelAnimationFrame(nightAnimation);
  const from = maskProgress;
  const duration = Math.max(700, NIGHT_DURATION * Math.abs(target - from));
  const startTime = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    maskProgress = from + (target - from) * eased;
    setNightMask(maskProgress, mode);
    if (t < 1) { nightAnimation = requestAnimationFrame(step); return; }
    nightAnimation = 0;
    onEnd?.();
  };
  nightAnimation = requestAnimationFrame(step);
}

function goToNight(toNight, scrollingDown = true) {
  if (toNight === isNight) return;
  isNight = toNight;
  if (reduceMotion.matches) {
    if (nightAnimation) cancelAnimationFrame(nightAnimation);
    nightAnimation = 0; maskMode = toNight; maskProgress = 1; setNightMask(1, toNight); return;
  }
  if (nightAnimation && maskMode !== toNight) {
    // Canvi de sentit a mitja transició (scroll ràpid): el cercle torna a encongir-se cap al centre,
    // sense salts. Fora del cercle ja hi ha l'estat al qual tornem.
    animateMask(0, maskMode, () => { maskMode = toNight; maskProgress = 1; setNightMask(1, toNight); });
    return;
  }
  if (!nightAnimation) { maskMode = toNight; maskProgress = 0; maskFromBottom = scrollingDown; }
  // Si el cercle s'estava encongint i es torna al mateix estat, continua creixent des d'on era.
  animateMask(1, maskMode);
}

function updateDayNight() {
  const index = currentSectionIndex();
  const scrollingDown = index >= lastSection;
  lastSection = index;
  goToNight(index % 2 === 1, scrollingDown);
}

window.addEventListener('scroll', updateDayNight, { passive: true });
window.addEventListener('resize', () => { if (!nightAnimation) setNightMask(1, isNight); });
isNight = currentSectionIndex() % 2 === 1;
maskMode = isNight;
lastSection = currentSectionIndex();
setNightMask(1, isNight);
