// El teu mapa: el visitant escriu origen, destinació i mitjà, i el recorregut es dibuixa
// amb el mateix llenguatge que «Els meus recorreguts». No es guarda res: tot viu en aquesta pàgina.
const { currentTheme, applyMapTheme, addPlaceLabels, setupThemeButton } = window.CaminsMapa;

const MODES = {
  walk:  { label: 'A peu',  badge: 'A PEU',  score: 5, osrm: 'foot', speed: 4.5 },
  bike:  { label: 'Bici',   badge: 'BICI',   score: 5, osrm: 'bike', speed: 14 },
  metro: { label: 'Metro',  badge: 'METRO',  score: 4, osrm: null,   speed: 24 },
  bus:   { label: 'Bus',    badge: 'BUS',    score: 3, osrm: 'car',  speed: 13 },
  car:   { label: 'Cotxe',  badge: 'COTXE',  score: 1, osrm: 'car',  speed: 27 }
};
const FREQUENCY = { daily: 'CADA DIA', weekly: 'CADA SETMANA', once: 'PUNTUAL' };
const SCORE_LABEL = { 5: 'Molt alta', 4: 'Alta', 3: 'Mitjana', 2: 'Baixa', 1: 'Baixa' };
const BARCELONA = [2.17, 41.395];

const mapElement = document.querySelector('#route-map');
const routeList = document.querySelector('#route-list');
const summary = document.querySelector('#trip-summary');
const caption = document.querySelector('#map-caption-text');
const planner = document.querySelector('#transit-planner');
const emptyNote = document.querySelector('#map-empty');
const form = document.querySelector('#trip-form');
const status = document.querySelector('#trip-status');
const mapLibreAvailable = typeof window.maplibregl !== 'undefined';

const trips = [];
let selectedId = null;
let map = null;
let mapReady = false;
let tripCounter = 0;

// ---------- Mapa ----------
if (mapLibreAvailable) {
  map = new maplibregl.Map({ container: mapElement, style: 'https://tiles.openfreemap.org/styles/positron', center: BARCELONA, zoom: 11.3, attributionControl: { compact: true } });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.on('load', () => {
    mapReady = true;
    applyMapTheme(map);
    addPlaceLabels(map, mapElement);
    addTripLayers();
    refreshMap();
  });
} else {
  mapElement.classList.add('map-unavailable');
  mapElement.innerHTML = '<p>El mapa no s\'ha pogut carregar ara mateix. Les targetes dels recorreguts sí que funcionen.</p>';
}
setupThemeButton(() => { if (mapReady) { const ready = applyMapTheme(map); colourTripLayers(); return ready; } });

function themeColours() {
  return currentTheme() === 'night' ? { ink: '#FFFCF5', paper: '#1C1917' } : { ink: '#1C1917', paper: '#FFFCF5' };
}

const LINE_STYLE = {
  walk:  { width: 5.5, dash: [0, 1.9], cap: 'round' },
  bike:  { width: 3.5, dash: [3, 1.2, 0.4, 1.2], cap: 'butt' },
  metro: { width: 4.5, dash: null, cap: 'round' },
  bus:   { width: 4, dash: [3, 2], cap: 'butt' },
  car:   { width: 2.2, dash: null, cap: 'round' }
};

function addTripLayers() {
  map.addSource('trips', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addSource('trip-ends', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'trip-halo', type: 'line', source: 'trips', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-width': ['case', ['get', 'selected'], 12, 8], 'line-opacity': ['case', ['get', 'selected'], .95, .6] } });
  for (const [mode, style] of Object.entries(LINE_STYLE)) {
    const paint = { 'line-width': ['case', ['get', 'selected'], style.width, style.width * .8], 'line-opacity': ['case', ['get', 'selected'], 1, .35] };
    if (style.dash) paint['line-dasharray'] = style.dash;
    map.addLayer({ id: `trip-${mode}`, type: 'line', source: 'trips', filter: ['==', ['get', 'mode'], mode], layout: { 'line-cap': style.cap, 'line-join': 'round' }, paint });
  }
  map.addLayer({ id: 'trip-start', type: 'circle', source: 'trip-ends', filter: ['==', ['get', 'end'], 'start'], paint: { 'circle-radius': ['case', ['get', 'selected'], 7, 5], 'circle-stroke-width': 3, 'circle-opacity': ['case', ['get', 'selected'], 1, .45], 'circle-stroke-opacity': ['case', ['get', 'selected'], 1, .45] } });
  map.addLayer({ id: 'trip-end', type: 'circle', source: 'trip-ends', filter: ['==', ['get', 'end'], 'end'], paint: { 'circle-radius': ['case', ['get', 'selected'], 8, 6], 'circle-stroke-width': 2.5, 'circle-opacity': ['case', ['get', 'selected'], 1, .45], 'circle-stroke-opacity': ['case', ['get', 'selected'], 1, .45] } });
  map.addLayer({ id: 'trip-end-dot', type: 'circle', source: 'trip-ends', filter: ['==', ['get', 'end'], 'end'], paint: { 'circle-radius': ['case', ['get', 'selected'], 2.5, 1.8], 'circle-opacity': ['case', ['get', 'selected'], 1, .45] } });
  ['trip-halo', ...Object.keys(LINE_STYLE).map((m) => `trip-${m}`), 'trip-start', 'trip-end', 'trip-end-dot'].forEach((id) => {
    map.on('click', id, (event) => { const id2 = event.features?.[0]?.properties?.id; if (id2) selectTrip(id2, true); });
    map.on('mouseenter', id, () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', id, () => { map.getCanvas().style.cursor = ''; });
  });
  colourTripLayers();
}

function colourTripLayers() {
  if (!mapReady || !map.getLayer('trip-halo')) return;
  const { ink, paper } = themeColours();
  const set = (layer, prop, value) => { map.setPaintProperty(layer, prop + '-transition', {duration:0, delay:0}); map.setPaintProperty(layer, prop, value); };
  set('trip-halo', 'line-color', paper);
  Object.keys(LINE_STYLE).forEach((mode) => set(`trip-${mode}`, 'line-color', ink));
  set('trip-start', 'circle-color', ink); set('trip-start', 'circle-stroke-color', paper);
  set('trip-end', 'circle-color', paper); set('trip-end', 'circle-stroke-color', ink);
  set('trip-end-dot', 'circle-color', ink);
}

function refreshMap() {
  emptyNote.hidden = trips.length > 0;
  if (!mapReady) return;
  map.getSource('trips').setData({ type: 'FeatureCollection', features: trips.map((trip) => ({ type: 'Feature', properties: { id: trip.id, mode: trip.mode, selected: trip.id === selectedId }, geometry: { type: 'LineString', coordinates: trip.coordinates } })) });
  map.getSource('trip-ends').setData({ type: 'FeatureCollection', features: trips.flatMap((trip) => [
    { type: 'Feature', properties: { id: trip.id, end: 'start', selected: trip.id === selectedId }, geometry: { type: 'Point', coordinates: trip.coordinates[0] } },
    { type: 'Feature', properties: { id: trip.id, end: 'end', selected: trip.id === selectedId }, geometry: { type: 'Point', coordinates: trip.coordinates.at(-1) } }
  ]) });
  // El recorregut seleccionat, per sobre dels altres.
  ['trip-halo', ...Object.keys(LINE_STYLE).map((m) => `trip-${m}`)].forEach((id) => map.setLayoutProperty(id, 'line-sort-key', ['case', ['get', 'selected'], 1, 0]));
}

function fitTrip(trip) {
  if (!mapReady) return;
  const bounds = new maplibregl.LngLatBounds();
  trip.coordinates.forEach((point) => bounds.extend(point));
  const mobile = window.innerWidth <= 850;
  map.fitBounds(bounds, { padding: mobile ? { top: 50, bottom: 70, left: 40, right: 40 } : { top: 90, bottom: 100, left: 80, right: 80 }, maxZoom: 15, duration: 900 });
}

// ---------- Cerca de llocs (Photon, dades d'OpenStreetMap) ----------
const placeCache = new Map();
async function searchPlaces(query) {
  const key = query.trim().toLowerCase();
  if (placeCache.has(key)) return placeCache.get(key);
  const params = new URLSearchParams({ q: query, limit: '10', lat: '41.395', lon: '2.17' });
  const response = await fetch(`https://photon.komoot.io/api/?${params}`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error('search');
  const data = await response.json();
  const places = (data.features || []).map((feature) => {
    const p = feature.properties || {};
    const street = p.street ? `${p.street}${p.housenumber ? ' ' + p.housenumber : ''}` : '';
    const name = p.name || street || p.city || query;
    const detail = [p.name && street ? street : '', p.district || p.locality || '', p.city && p.city !== name ? p.city : ''].filter(Boolean).join(', ');
    return { name, detail, coordinates: feature.geometry.coordinates };
  });
  const seen = new Set();
  const unique = places.filter((place) => { const id = `${place.name}|${place.detail}`.toLowerCase(); if (seen.has(id)) return false; seen.add(id); return true; }).slice(0, 5);
  placeCache.set(key, unique);
  return unique;
}

function setupAutocomplete(input, list) {
  let timer = 0, active = -1, options = [];
  input.chosen = null;
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); };
  const choose = (place) => { input.value = place.name; input.chosen = place; close(); };
  const render = () => {
    list.replaceChildren(...options.map((place, index) => {
      const item = document.createElement('li');
      item.role = 'option'; item.id = `${list.id}-${index}`;
      item.setAttribute('aria-selected', String(index === active));
      item.innerHTML = `<strong></strong><span></span>`;
      item.querySelector('strong').textContent = place.name;
      item.querySelector('span').textContent = place.detail;
      item.addEventListener('mousedown', (event) => { event.preventDefault(); choose(place); });
      return item;
    }));
    list.hidden = options.length === 0;
    input.setAttribute('aria-expanded', String(!list.hidden));
    input.setAttribute('aria-activedescendant', active >= 0 ? `${list.id}-${active}` : '');
  };
  input.addEventListener('input', () => {
    input.chosen = null;
    clearTimeout(timer);
    const query = input.value.trim();
    if (query.length < 3) { options = []; render(); return; }
    timer = setTimeout(async () => {
      try { options = await searchPlaces(query); active = -1; if (input.value.trim() === query) render(); } catch (e) { options = []; render(); }
    }, 350);
  });
  input.addEventListener('keydown', (event) => {
    if (list.hidden) return;
    if (event.key === 'ArrowDown') { active = Math.min(options.length - 1, active + 1); render(); event.preventDefault(); }
    else if (event.key === 'ArrowUp') { active = Math.max(0, active - 1); render(); event.preventDefault(); }
    else if (event.key === 'Enter' && active >= 0) { choose(options[active]); event.preventDefault(); }
    else if (event.key === 'Escape') close();
  });
  input.addEventListener('blur', () => setTimeout(close, 120));
}
const fromInput = document.querySelector('#trip-from');
const toInput = document.querySelector('#trip-to');
setupAutocomplete(fromInput, document.querySelector('#trip-from-list'));
setupAutocomplete(toInput, document.querySelector('#trip-to-list'));

async function resolvePlace(input) {
  if (input.chosen) return input.chosen;
  const query = input.value.trim();
  if (!query) return null;
  const [first] = await searchPlaces(query);
  return first || null;
}

// ---------- Camí i temps ----------
function distanceKm(a, b) {
  const rad = (v) => v * Math.PI / 180;
  const dLat = rad(b[1] - a[1]), dLon = rad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
function lineKm(coordinates) { let total = 0; for (let i = 1; i < coordinates.length; i++) total += distanceKm(coordinates[i - 1], coordinates[i]); return total; }

async function routeBetween(from, to, mode) {
  const info = MODES[mode];
  const straight = [from.coordinates, to.coordinates];
  if (mode === 'metro') {
    const km = distanceKm(from.coordinates, to.coordinates);
    return { coordinates: straight, km, minutes: Math.max(5, Math.round(km / info.speed * 60 + 8)), exact: false, note: 'línia recta orientativa' };
  }
  try {
    const coords = `${from.coordinates.join(',')};${to.coordinates.join(',')}`;
    const response = await fetch(`https://routing.openstreetmap.de/routed-${info.osrm}/route/v1/driving/${coords}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('route');
    const result = await response.json();
    const route = result.routes?.[0];
    if (result.code !== 'Ok' || !route) throw new Error('route');
    const km = route.distance / 1000;
    if (mode === 'bus') return { coordinates: route.geometry.coordinates, km, minutes: Math.max(5, Math.round(km / info.speed * 60 + 6)), exact: false, note: 'pels carrers, temps orientatiu' };
    return { coordinates: route.geometry.coordinates, km, minutes: Math.max(1, Math.round(route.duration / 60)), exact: true, note: 'camí pels carrers' };
  } catch (error) {
    const km = distanceKm(from.coordinates, to.coordinates) * 1.3;
    return { coordinates: straight, km, minutes: Math.max(2, Math.round(km / info.speed * 60)), exact: false, note: 'no s\'ha pogut calcular el camí; línia recta orientativa' };
  }
}

const formatTime = (minutes) => minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`;
const formatKm = (km) => `${km < 10 ? km.toFixed(1) : Math.round(km)} km`.replace('.', ',');

// ---------- Targetes i resum ----------
function buildCard(trip) {
  const info = MODES[trip.mode];
  const card = document.createElement('div');
  card.className = 'route-card trip-card'; card.dataset.id = trip.id; card.dataset.mode = trip.mode === 'bike' ? 'bike' : trip.mode;
  card.tabIndex = 0; card.setAttribute('role', 'button');
  card.innerHTML = `<span class="route-card-top"><span class="route-title"></span><span class="route-mode">${info.badge} · ${FREQUENCY[trip.frequency]}</span></span>
    <span class="route-card-meta"></span>
    <span class="route-line"><i></i><strong>${info.label} · ${formatKm(trip.km)}</strong><span class="route-time">${trip.exact ? '' : '≈ '}${formatTime(trip.minutes)}</span></span>
    <span class="route-sustainability"><span class="sustainability-score score-${info.score}">${info.score}/5</span><span><strong>Sostenibilitat ${SCORE_LABEL[info.score].toLowerCase()}</strong><span class="sustainability-meter" aria-hidden="true">${'<i></i>'.repeat(5)}</span></span></span>
    <button class="trip-remove" type="button" aria-label="Treu aquest recorregut">Treu ✕</button>`;
  card.querySelector('.route-title').textContent = `${trip.from.name} → ${trip.to.name}`;
  card.querySelector('.route-card-meta').textContent = `${trip.from.detail || trip.from.name} · ${trip.to.detail || trip.to.name} · ${trip.note}`;
  card.querySelectorAll('.sustainability-meter i').forEach((dot, index) => dot.classList.toggle('filled', index < info.score));
  card.addEventListener('click', (event) => { if (!event.target.closest('.trip-remove')) selectTrip(trip.id, true); });
  card.addEventListener('keydown', (event) => { if ((event.key === 'Enter' || event.key === ' ') && event.target === card) { event.preventDefault(); selectTrip(trip.id, true); } });
  card.querySelector('.trip-remove').addEventListener('click', () => removeTrip(trip.id));
  if (trip.id === selectedId) card.classList.add('selected');
  return card;
}

function renderList() {
  routeList.replaceChildren(...trips.slice().reverse().map(buildCard));
  if (!trips.length) { summary.hidden = true; return; }
  const perWeek = { daily: 5, weekly: 1, once: 0 };
  const average = trips.reduce((sum, trip) => sum + MODES[trip.mode].score, 0) / trips.length;
  const weeklyKm = trips.reduce((sum, trip) => sum + trip.km * perWeek[trip.frequency], 0);
  const greenKm = trips.reduce((sum, trip) => sum + (MODES[trip.mode].score >= 4 ? trip.km * perWeek[trip.frequency] : 0), 0);
  summary.hidden = false;
  summary.innerHTML = `<div><span class="summary-number">${trips.length}</span><span>${trips.length === 1 ? 'recorregut' : 'recorreguts'}</span></div>
    <div><span class="summary-number">${average.toFixed(1).replace('.', ',')}/5</span><span>sostenibilitat mitjana</span></div>
    <div><span class="summary-number">${weeklyKm ? Math.round(greenKm / weeklyKm * 100) + '%' : '—'}</span><span>dels km setmanals a peu, en bici o en metro</span></div>`;
}

function selectTrip(id, fit) {
  selectedId = id;
  const trip = trips.find((item) => item.id === id);
  routeList.querySelectorAll('.route-card').forEach((card) => card.classList.toggle('selected', card.dataset.id === id));
  refreshMap();
  if (!trip) { caption.textContent = trips.length ? 'Selecciona un recorregut' : 'El teu mapa encara és buit'; planner.hidden = true; return; }
  if (fit) fitTrip(trip);
  caption.textContent = `${trip.from.name} → ${trip.to.name} · ${trip.exact ? '' : '≈ '}${formatTime(trip.minutes)} · ${MODES[trip.mode].label.toLowerCase()} · ${formatKm(trip.km)}`;
  const transit = trip.mode === 'metro' || trip.mode === 'bus';
  planner.hidden = !transit;
  if (transit) {
    const [fLon, fLat] = trip.from.coordinates, [tLon, tLat] = trip.to.coordinates;
    planner.href = `https://www.tmb.cat/en/barcelona/journey-planner?${new URLSearchParams({ coords__ori: `${fLon},${fLat}`, name__ori: trip.from.name, coords__dest: `${tLon},${tLat}`, name__dest: trip.to.name, near: 'true' })}`;
  }
}

function removeTrip(id) {
  const index = trips.findIndex((trip) => trip.id === id);
  if (index < 0) return;
  trips.splice(index, 1);
  if (selectedId === id) selectedId = trips.at(-1)?.id ?? null;
  renderList();
  selectTrip(selectedId, false);
}

// ---------- Formulari ----------
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const mode = form.elements.mode.value;
  const frequency = form.elements.frequency.value;
  if (!fromInput.value.trim() || !toInput.value.trim()) { status.textContent = 'Escriu d\'on surts i on vas.'; (fromInput.value.trim() ? toInput : fromInput).focus(); return; }
  const button = form.querySelector('.trip-submit');
  button.disabled = true; status.textContent = 'Buscant els llocs…';
  try {
    const [from, to] = await Promise.all([resolvePlace(fromInput), resolvePlace(toInput)]);
    if (!from) { status.textContent = `No trobo «${fromInput.value.trim()}». Prova d'afegir el barri o la ciutat.`; fromInput.focus(); return; }
    if (!to) { status.textContent = `No trobo «${toInput.value.trim()}». Prova d'afegir el barri o la ciutat.`; toInput.focus(); return; }
    status.textContent = 'Dibuixant el recorregut…';
    const route = await routeBetween(from, to, mode);
    const trip = { id: `trip-${++tripCounter}`, from, to, mode, frequency, ...route };
    if (!trip.km) trip.km = lineKm(trip.coordinates);
    trips.push(trip);
    renderList();
    selectTrip(trip.id, true);
    status.textContent = `Afegit: ${from.name} → ${to.name}.`;
    fromInput.value = ''; toInput.value = ''; fromInput.chosen = toInput.chosen = null;
  } catch (error) {
    status.textContent = 'Ara mateix no es poden buscar llocs. Torna-ho a provar d\'aquí a una estona.';
  } finally {
    button.disabled = false;
  }
});

window.addEventListener('resize', () => map?.resize());
refreshMap();
