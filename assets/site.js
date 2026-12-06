/* Höhenlinien – Rennmodus, Countdown und Karten
   Termine und Farben stehen hier gesammelt, damit sie leicht anzupassen sind. */
const SITE = {
  diaryFrom: '2027-06-27T00:00:00+02:00',   // ab hier Renntagebuch hervorgehoben
  diaryUntil: '2027-07-31T00:00:00+02:00',
  raceStart: '2027-07-03T13:00:00+02:00',   // Countdown und Live-Tracking
  trackingUntil: '2027-07-20T00:00:00+02:00',
  trackingUrl: 'https://www.adventurebikeracing.com/threepeaksbikerace/', // echten Tracking-Link eintragen, sobald bekannt
  routeColor: '#E0662E'
};

(function raceMode() {
  const now = Date.now();
  const q = new URLSearchParams(location.search).get('rennmodus'); // ?rennmodus=an zum Testen
  const diary = q === 'an' || (q !== 'aus' && now >= Date.parse(SITE.diaryFrom) && now <= Date.parse(SITE.diaryUntil));
  const live = q === 'an' || (q !== 'aus' && now >= Date.parse(SITE.raceStart) && now <= Date.parse(SITE.trackingUntil));
  if (diary) document.documentElement.classList.add('race');
  document.addEventListener('DOMContentLoaded', () => {
    const d = document.querySelector('[data-diary-link]');
    if (d && diary) d.classList.add('diary-live');
    const t = document.querySelector('[data-tracking]');
    if (t) {
      if (live) { t.classList.add('live'); t.textContent = 'Live-Tracking'; t.setAttribute('href', SITE.trackingUrl); t.removeAttribute('aria-disabled'); }
      else { t.removeAttribute('href'); }
    }
    document.querySelectorAll('[data-countdown]').forEach(el => {
      el.textContent = Math.max(0, Math.ceil((Date.parse(SITE.raceStart) - Date.now()) / 86400000));
    });
    document.documentElement.style.setProperty('--rc', SITE.routeColor);
    const maps = document.querySelectorAll('.karte[data-track]');
    if (maps.length) loadMaps(maps);
  });
})();

const PROFILE_COLORS = ['#ECEBE6', '#E3EDD9', '#CFE3B8', '#F4E39E', '#F5BD86', '#EC8B7C'];
const gradeBin = g => g < 0.5 ? 0 : g < 3 ? 1 : g < 6 ? 2 : g < 9 ? 3 : g < 12 ? 4 : 5;
const RACE_TRACKS = ['start', 'peak1', 'peak2', 'peak3'];

async function loadMaps(nodes) {
  const res = await fetch('assets/strecken.json');
  const DATA = await res.json();
  nodes.forEach(node => buildMap(node, DATA));
}

function buildMini(node, DATA) {
  node.innerHTML = '<div class="map mini"></div>';
  const map = L.map(node.querySelector('.map'), { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false, tap: false, zoomSnap: 0.1 });
  map.attributionControl.setPrefix(false);
  L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '© OpenStreetMap · OpenTopoMap' }).addTo(map);
  const P = [['Wien', 48.1847, 16.3122, 'r'], ['Passo Giau', 46.4833, 12.0539, 't'], ['Furkapass', 46.5727, 8.4152, 't'], ['Col du Galibier', 45.0637, 6.4088, 'l'], ['Nizza', 43.6950, 7.2650, 'r']];
  L.polyline(P.map(p => [p[1], p[2]]), { color: '#1C1C1A', weight: 1.5, opacity: .55, dashArray: '3 6', interactive: false }).addTo(map);
  RACE_TRACKS.forEach(r => {
    L.polyline(DATA[r].lat.map((a, i) => [a, DATA[r].lon[i]]), { color: '#FFFFFF', weight: 6, opacity: .9, interactive: false }).addTo(map);
    L.polyline(DATA[r].lat.map((a, i) => [a, DATA[r].lon[i]]), { color: SITE.routeColor, weight: 3.5, interactive: false }).addTo(map);
  });
  P.forEach((p, i) => {
    const peak = i > 0 && i < 4;
    L.marker([p[1], p[2]], { interactive: false, icon: L.divIcon({ className: '', iconSize: [0, 0], html: '<div class="mini-pin ' + p[3] + (peak ? ' peak' : '') + '"><i></i><span>' + p[0] + '</span></div>' }) }).addTo(map);
  });
  map.fitBounds(P.map(p => [p[1], p[2]]), { paddingTopLeft: [100, 34], paddingBottomRight: [44, 26] });
}

function buildMap(node, DATA) {
  const id = node.dataset.track;
  if (id === 'mini') return buildMini(node, DATA);
  const all = id === 'all';
  const T = all ? null : DATA[id];
  const RC = SITE.routeColor;
  node.innerHTML = '<div class="map' + (id === 'peak3' || all ? ' tall' : '') + '"></div>' +
    (all ? '' : '<p class="info"></p><div class="prof"><svg viewBox="0 0 800 190" role="img" aria-label="Höhenprofil mit Steigungen"></svg>' +
    '<div class="legend"><span><i style="background:#E3EDD9"></i>bis 3 %</span><span><i style="background:#CFE3B8"></i>3–6 %</span><span><i style="background:#F4E39E"></i>6–9 %</span><span><i style="background:#F5BD86"></i>9–12 %</span><span><i style="background:#EC8B7C"></i>über 12 %</span><span><i style="background:#ECEBE6"></i>bergab</span></div></div>') +
    '<p class="note">Kartendaten © OpenStreetMap-Mitwirkende, SRTM · Darstellung © OpenTopoMap (CC-BY-SA)</p>';
  const map = L.map(node.querySelector('.map'), { scrollWheelZoom: false });
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
  L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, attribution: '© OpenStreetMap · OpenTopoMap' }).addTo(map);
  L.control.scale({ imperial: false }).addTo(map);
  const line = (D, opts) => L.polyline(D.lat.map((a, i) => [a, D.lon[i]]), opts);

  if (all) {
    let b = null;
    RACE_TRACKS.forEach(r => {
      line(DATA[r], { color: '#FFFFFF', weight: 7, opacity: .9 }).addTo(map);
      const pl = line(DATA[r], { color: RC, weight: 4 }).bindTooltip(DATA[r].title, { sticky: true }).addTo(map);
      const sec = document.getElementById(r);
      if (sec) pl.on('click', () => sec.scrollIntoView({ behavior: 'smooth' }));
      b = b ? b.extend(pl.getBounds()) : pl.getBounds();
    });
    map.fitBounds(b, { padding: [24, 24] });
    return;
  }

  line(T, { color: '#FFFFFF', weight: 8, opacity: .95 }).addTo(map);
  const main = line(T, { color: RC, weight: 4.5 }).addTo(map);
  T.hl.forEach(h => L.marker([h.lat, h.lon], { icon: L.divIcon({ className: '', html: '<div class="hl-pin">' + h.n + '</div>', iconSize: [24, 24] }), title: h.name }).addTo(map));
  const cur = L.marker([T.lat[0], T.lon[0]], { icon: L.divIcon({ className: '', html: '<div class="cur-pin"></div>', iconSize: [16, 16] }), interactive: false, opacity: 0 }).addTo(map);
  map.fitBounds(main.getBounds(), { padding: [24, 24] });

  const info = node.querySelector('.info');
  const svg = node.querySelector('.prof svg');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, txt) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; };
  const km = T.ele.map((_, i) => Math.min(i * 0.1, T.km));
  const mx = Math.max(...T.ele), mn = Math.min(...T.ele);
  const top = Math.ceil((mx + 100) / 500) * 500, bot = Math.max(0, Math.floor((mn - 100) / 500) * 500);
  const X0 = 58, X1 = 784, base = 168;
  const PX = km.map(k => X0 + k / T.km * (X1 - X0));
  const PY = T.ele.map(e => 12 + (top - e) / (top - bot) * (base - 12));
  for (let i = 0, n = PX.length; i < n - 1;) {
    const b = gradeBin(T.gr[i]); let j = i;
    while (j < n - 1 && gradeBin(T.gr[j]) === b) j++;
    let d = 'M' + PX[i] + ' ' + base;
    for (let q = i; q <= j; q++) d += ' L' + PX[q].toFixed(1) + ' ' + PY[q].toFixed(1);
    el('path', { d: d + ' L' + PX[j] + ' ' + base + ' Z', fill: PROFILE_COLORS[b] });
    i = j;
  }
  for (let a = bot + 500; a < top; a += 500) {
    const y = 12 + (top - a) / (top - bot) * (base - 12);
    el('path', { d: 'M44 ' + y + ' H800', stroke: '#CFCDC4', 'stroke-dasharray': '3 4' });
    el('text', { x: 0, y: y + 4, 'font-family': 'IBM Plex Mono, monospace', 'font-size': 11, fill: '#8A887F' }, a + ' m');
  }
  el('path', { d: 'M' + PX.map((x, q) => x.toFixed(1) + ' ' + PY[q].toFixed(1)).join(' L'), fill: 'none', stroke: '#45443F', 'stroke-width': 1.4 });
  const st = T.km < 60 ? 10 : T.km < 200 ? 20 : 50;
  for (let k = 0; k <= T.km; k += st) el('text', { x: X0 + k / T.km * (X1 - X0) - 8, y: 186, 'font-family': 'IBM Plex Mono, monospace', 'font-size': 11, fill: '#8A887F' }, k + ' km');
  const nearest = p => { let bi = 0, bd = 1e9; const c = Math.cos(p.lat * Math.PI / 180);
    for (let i = 0; i < T.lat.length; i++) { const dx = (T.lon[i] - p.lng) * c, dy = T.lat[i] - p.lat, q = dx * dx + dy * dy; if (q < bd) { bd = q; bi = i; } } return bi; };
  T.hl.forEach(h => { const i = nearest(L.latLng(h.lat, h.lon)); const y = Math.max(30, PY[i]) - 16;
    el('circle', { cx: PX[i], cy: y, r: 10, fill: '#FFFFFF', stroke: RC, 'stroke-width': 2 });
    el('text', { x: PX[i], y: y + 4.5, 'text-anchor': 'middle', 'font-family': 'Inter, sans-serif', 'font-size': 12, 'font-weight': 600, fill: RC }, h.n); });
  const vl = el('path', { d: 'M0 0', stroke: '#1C1C1A', 'stroke-width': 1, visibility: 'hidden' });
  const pd = el('circle', { r: 5, fill: RC, stroke: '#FFFFFF', 'stroke-width': 2, visibility: 'hidden' });
  const idle = 'Mit der Maus oder dem Finger über die Strecke oder das Höhenprofil fahren · in die Karte klicken, dann mit dem Mausrad zoomen';
  info.textContent = idle;
  const hover = i => {
    cur.setLatLng([T.lat[i], T.lon[i]]); cur.setOpacity(1);
    vl.setAttribute('d', 'M' + PX[i] + ' 12 V168'); vl.setAttribute('visibility', 'visible');
    pd.setAttribute('cx', PX[i]); pd.setAttribute('cy', PY[i]); pd.setAttribute('visibility', 'visible');
    const g = Math.round(T.gr[i]);
    info.textContent = 'km ' + km[i].toFixed(1).replace('.', ',') + ' · ' + T.ele[i].toLocaleString('de-AT') + ' m · ' + (g > 0 ? '+' : '') + g + ' % Steigung';
  };
  const clear = () => { cur.setOpacity(0); vl.setAttribute('visibility', 'hidden'); pd.setAttribute('visibility', 'hidden'); info.textContent = idle; };
  line(T, { color: '#000', weight: 22, opacity: 0 }).on('mousemove', e => hover(nearest(e.latlng))).on('mouseout', clear).addTo(map);
  const profIndex = x => { const r = svg.getBoundingClientRect(); const v = (x - r.left) / r.width * 800; let bi = 0, bd = 1e9; PX.forEach((p, i) => { const q = Math.abs(p - v); if (q < bd) { bd = q; bi = i; } }); return bi; };
  svg.addEventListener('mousemove', e => hover(profIndex(e.clientX)));
  svg.addEventListener('touchmove', e => { if (e.touches[0]) hover(profIndex(e.touches[0].clientX)); }, { passive: true });
  svg.addEventListener('mouseleave', clear);
}
