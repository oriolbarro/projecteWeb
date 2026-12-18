// Peces compartides pels dos mapes (el meu i el teu): paleta, etiquetes en serif i botó de dia/nit.
(() => {
// Paleta del mapa base: la mateixa que la web (crema i tinta). De nit s'intercanvia.
const MAP_THEMES = {
  day:{background:'#FFFCF5',park:'#EFEBDF',residential:'#FCF8F0',water:'#E7E1D6',waterway:'#DAD3C7',building:'#F3EDE3',buildingOutline:'#E9E2D6',aeroway:'#F4EFE6',minor:'#EAE3D8',major:'#DFD7CA',motorway:'#D3CABB',casing:'#FFFCF5',rail:'#D8D0C3'},
  night:{background:'#1C1917',park:'#22201C',residential:'#1E1B18',water:'#12100F',waterway:'#2B2623',building:'#25211E',buildingOutline:'#2D2825',aeroway:'#221F1C',minor:'#2E2925',major:'#3A3430',motorway:'#4A433D',casing:'#1C1917',rail:'#3A3430'}
};
function currentTheme() { return document.body.classList.contains('map-night') ? 'night' : 'day'; }
function applyMapTheme(map) {
  if (!map || !map.getStyle()) return Promise.resolve();
  const c = MAP_THEMES[currentTheme()];
  // Canvi immediat (sense la transició pròpia del mapa): l'animació la fa tota la pàgina alhora.
  const paint = (id, prop, value) => { try { map.setPaintProperty(id, prop + '-transition', {duration:0, delay:0}); map.setPaintProperty(id, prop, value); } catch (e) {} };
  for (const layer of map.getStyle().layers) {
    const id = layer.id;
    if (layer.type === 'symbol' || id.startsWith('boundary')) { try { map.setLayoutProperty(id, 'visibility', 'none'); } catch (e) {} continue; }
    if (layer.type === 'background') paint(id, 'background-color', c.background);
    else if (layer.type === 'fill') {
      const color = id === 'water' ? c.water : id === 'park' || id === 'landcover_wood' ? c.park : id === 'landuse_residential' ? c.residential : id === 'building' ? c.building : id.startsWith('aeroway') || id.startsWith('road_area') ? c.aeroway : c.background;
      paint(id, 'fill-color', color);
      if (id === 'building') paint(id, 'fill-outline-color', c.buildingOutline);
    } else if (layer.type === 'line') {
      const color = id === 'waterway' ? c.waterway : id.includes('casing') ? c.casing : id.startsWith('railway') ? c.rail : id.includes('motorway') ? c.motorway : id.includes('major') || id.startsWith('aeroway') ? c.major : c.minor;
      paint(id, 'line-color', color);
    }
  }
  // Es resol quan el mapa ja s'ha dibuixat amb els colors nous (o al cap de poc, per si de cas).
  return new Promise(resolve => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    map.once('render', () => requestAnimationFrame(finish));
    map.triggerRepaint();
    setTimeout(finish, 250);
  });
}

// Etiquetes pròpies amb la serif de la web (el mapa base no en mostra cap).
const PLACE_LABELS = [
  ['Vallcarca',2.1412,41.4152,1],['Gràcia',2.1565,41.4025,1],['Eixample',2.1620,41.3905,1],['Ciutat Vella',2.1760,41.3830,1],
  ['Barceloneta',2.1905,41.3792,0],['Sants',2.1350,41.3765,0],['Montjuïc',2.1580,41.3640,1],['Les Corts',2.1240,41.3860,0],
  ['Sarrià',2.1200,41.3995,0],['Horta',2.1590,41.4310,0],['Sant Andreu',2.1890,41.4365,0],['Poblenou',2.2000,41.4010,0],
  ['Collserola',2.1050,41.4260,1],['Badalona',2.2460,41.4500,1],['El Prat',2.0900,41.3050,1],['Sitges',1.8110,41.2370,1],['Mediterrània',2.2300,41.3450,2]
];
function addPlaceLabels(map, mapElement) {
  PLACE_LABELS.forEach(([name, lon, lat, level]) => {
    const el = document.createElement('span');
    el.className = `place-label level-${level}`;
    el.textContent = name;
    new maplibregl.Marker({element:el, anchor:'center'}).setLngLat([lon, lat]).addTo(map);
  });
  const updateZoomClass = () => {
    const z = map.getZoom();
    mapElement.classList.toggle('zoom-far', z < 10.6);
    mapElement.classList.toggle('zoom-near', z >= 12.2);
  };
  map.on('zoom', updateZoomClass); updateZoomClass();
}

// Botó de dia/nit del mapa.
const themeButton = document.querySelector('.map-theme');
function syncThemeButton() {
  const night = currentTheme() === 'night';
  themeButton?.setAttribute('aria-pressed', String(night));
  const label = themeButton?.querySelector('.map-theme-label');
  if (label) label.textContent = night ? 'Dia' : 'Nit';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', night ? '#1C1917' : '#FFFCF5');
}
// El canvi de dia a nit (i al revés) es fa d'un sol cop a tota la pàgina: el color nou
// s'obre en un cercle des del botó i ho cobreix tot, panell i mapa alhora, sense parpelleig.
function setupThemeButton(onChange) {
  const swap = () => {
    document.body.classList.toggle('map-night');
    try { localStorage.setItem('camins-map-theme', currentTheme()); } catch (e) {}
    syncThemeButton();
    return Promise.resolve(onChange?.());
  };
  themeButton?.addEventListener('click', () => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { swap(); return; }
    const r = themeButton.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.classList.add('theme-switching');
    const vt = document.startViewTransition(swap);
    vt.ready.then(() => root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(.6,0,.25,1)', pseudoElement: '::view-transition-new(root)' }
    )).catch(() => {});
    vt.finished.finally(() => root.classList.remove('theme-switching'));
  });
  syncThemeButton();
}

window.CaminsMapa = { MAP_THEMES, currentTheme, applyMapTheme, addPlaceLabels, setupThemeButton };
})();
