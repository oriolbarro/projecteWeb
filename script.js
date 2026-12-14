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
let nightStart = 0;
let nightEnd = 0;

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

function drawGlobe() {
  if (!globe) return;
  const ctx = globe.getContext('2d');
  const size = globe.width;
  const center = size / 2;
  const radius = size * 0.44;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.clip();

  const ocean = ctx.createRadialGradient(center * .72, center * .68, 2, center, center, radius * 1.3);
  ocean.addColorStop(0, '#79A98A'); ocean.addColorStop(.5, '#2E7D5B'); ocean.addColorStop(1, '#123E2D');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, size, size);

  const project = ([longitude, latitude]) => {
    const lat = latitude * Math.PI / 180;
    const lon = longitude * Math.PI / 180 + globeRotation;
    const depth = Math.cos(lat) * Math.cos(lon);
    return { x: center + radius * Math.cos(lat) * Math.sin(lon), y: center - radius * Math.sin(lat), depth };
  };

  continents.forEach((land) => {
    const points = land.map(project);
    ctx.beginPath();
    let drawing = false;
    points.forEach((point) => {
      if (point.depth > 0) {
        if (!drawing) { ctx.moveTo(point.x, point.y); drawing = true; }
        else ctx.lineTo(point.x, point.y);
      } else drawing = false;
    });
    if (drawing) { ctx.closePath(); ctx.fillStyle = '#DDEBDD'; ctx.fill(); }
  });

  ctx.strokeStyle = 'rgba(247,251,246,.45)';
  ctx.lineWidth = 1.2;
  for (const latitude of [-55, 0, 55]) {
    ctx.beginPath();
    for (let longitude = -90; longitude <= 90; longitude += 3) {
      const point = project([longitude, latitude]);
      if (longitude === -90) ctx.moveTo(point.x, point.y); else ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(center, center, radius * .48, radius, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (nightEnd > nightStart) {
    const left = center - radius, width = radius * 2;
    const x0 = left + nightStart * width, x1 = left + nightEnd * width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, 0, x1 - x0, size);
    ctx.clip();
    ctx.fillStyle = 'rgba(6,20,14,.78)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(255,224,150,.95)';
    for (const [lon, lat] of cityLights) {
      const point = project([lon, lat]);
      if (point.depth > 0) { ctx.beginPath(); ctx.arc(point.x, point.y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  const shine = ctx.createRadialGradient(center * .65, center * .58, radius * .12, center, center, radius * 1.12);
  shine.addColorStop(0, 'rgba(255,253,248,.28)'); shine.addColorStop(.55, 'rgba(255,253,248,.03)'); shine.addColorStop(1, 'rgba(10,38,26,.4)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,253,248,.92)'; ctx.lineWidth = 3; ctx.stroke();
}
drawGlobe();

function spinGlobeWithScroll() {
  if (!globe || globeFrame) return;
  globeFrame = window.requestAnimationFrame(() => {
    const currentScrollY = window.scrollY;
    const scrollDelta = currentScrollY - previousScrollY;
    if (Math.abs(scrollDelta) > 0.25) {
      globeRotation += scrollDelta * 0.006;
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



// Dia i nit: cada secció alterna dia (parell) i nit (senar). La fase avança d'una secció a l'altra
// i la mateixa franja de nit es dibuixa a la pàgina i al globus.
const dayNight = document.querySelector('#day-night');
const globeOrb = document.querySelector('.globe-orb');
const daySections = [...document.querySelectorAll('main > section')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let nightPhase = 0;
let nightTarget = 0;
let nightAnimation = 0;

function currentSectionIndex() {
  const line = window.innerHeight * 0.5;
  let index = 0;
  daySections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) index = i; });
  return index;
}

function applyNightPhase() {
  const turn = ((nightPhase % 2) + 2) % 2;
  if (turn <= 1) { nightStart = 0; nightEnd = turn; }
  else { nightStart = turn - 1; nightEnd = 1; }
  if (nightEnd - nightStart < 0.0005) { nightStart = 0; nightEnd = 0; }
  if (dayNight) dayNight.style.clipPath = `inset(0 ${((1 - nightEnd) * 100).toFixed(3)}% 0 ${(nightStart * 100).toFixed(3)}%)`;
  globeOrb?.classList.toggle('is-night', nightEnd >= 0.9 && nightStart <= 0.9);
  document.documentElement.classList.toggle('is-night', nightEnd - nightStart > 0.5);
  drawGlobe();
}

function animateNight() {
  if (nightAnimation) cancelAnimationFrame(nightAnimation);
  const from = nightPhase, to = nightTarget;
  if (reduceMotion.matches || from === to) { nightPhase = to; applyNightPhase(); return; }
  const duration = 1100 * Math.min(2, Math.abs(to - from));
  const startTime = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    nightPhase = from + (to - from) * eased;
    applyNightPhase();
    nightAnimation = t < 1 ? requestAnimationFrame(step) : 0;
  };
  nightAnimation = requestAnimationFrame(step);
}

function updateDayNight() {
  const index = currentSectionIndex();
  if (index !== nightTarget) { nightTarget = index; animateNight(); }
}

window.addEventListener('scroll', updateDayNight, { passive: true });
window.addEventListener('resize', updateDayNight);
nightTarget = nightPhase = currentSectionIndex();
applyNightPhase();
