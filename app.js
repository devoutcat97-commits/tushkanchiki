import { PLACES, CATS, CITIES, CREW, TIPS, BASE, svg } from './places.js?v=14';
import { SEVEN } from './seven.js?v=14';
import { ADDR } from './addresses.js?v=14';
import { initExtras, onState, cardExtras, bindCardExtras } from './extras.js?v=14';
import { initStore, toggleVote, setDay, addPlace, removePlace } from './store.js?v=14';

const $ = s => document.querySelector(s);
const DAYS = 16; // ~1,5 недели Пхукет + 5 дней Бангкок
const STACK_PX = 44; // метки ближе этого на экране собираются в стопку
const reelUrl = code => `https://www.instagram.com/p/${code}/`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stars = n => `<span class="stars" aria-label="Хотят ${n} из ${CREW.length}">${CREW.map((_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let me = localStorage.getItem('tush-me');
let city = 'phuket';
let shown = new Set(Object.keys(CATS));
let state = { votes: {}, plan: {} };
let openId = null;

// ── Выбор персонажа
$('#crew').innerHTML = CREW.map((n, i) => `<button data-n="${n}">${n}</button>`).join('');
$('#crew').onclick = e => { const n = e.target.closest('button')?.dataset.n; if (n) { me = n; localStorage.setItem('tush-me', n); start(); } };
$('#who').onclick = () => { $('#app').hidden = true; $('#pick').hidden = false; };

// ── Карта
const map = L.map('map', { zoomControl: false, attributionControl: true });
map.attributionControl.setPrefix(false);
// До 16 зума — чистая Esri Canvas (без границ и паромных пунктиров), глубже — OSM: у Esri там нет тайлов.
const neon = L.layerGroup([
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    { attribution: '© Esri', maxZoom: 16, className: 'esri' }),
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    { attribution: '© OpenStreetMap', minZoom: 17, maxZoom: 19, className: 'osm' })]);
const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { attribution: '© Esri', maxZoom: 19 });
neon.addTo(map);
$('#map').classList.add('neon');
$('#layer').onclick = () => {
  const toSat = map.hasLayer(neon);
  map.removeLayer(toSat ? neon : sat); (toSat ? sat : neon).addTo(map);
  $('#map').classList.toggle('neon', !toSat);
  $('#layer').textContent = toSat ? 'Неон' : 'Спутник';
};
const marks = L.layerGroup().addTo(map);
const labels = L.layerGroup().addTo(map);
// 7-Eleven — мелкие точки, только с 16-го зума, чтобы не засорять общий вид.
const seven = L.layerGroup(SEVEN.map(ll => L.circleMarker(ll, { radius: 9, weight: 2, color: '#fff', fillColor: '#00A862', fillOpacity: 1 })
  .bindTooltip('7-Eleven', { direction: 'top', offset: [0, -6] }).on('click', () => openSeven(ll))));
function openSeven(ll) {
  closeCard();
  const card = $('#card');
  card.style.setProperty('--c', '#00A862');
  card.innerHTML = `<button class="x" aria-label="Закрыть">✕</button>
    <span class="tag">${svg(CATS.life.icon, 18)} Магазин у дома</span>
    <h2>7-Eleven</h2>
    <p>Круглосуточный магазин: вода, пиво, снеки, тосты, сим-карты, пополнение баланса.</p>
    <p class="dist">${fromBase(ll)}</p>
    <div class="row links"><button class="go">Проложить маршрут</button></div>`;
  card.classList.remove('out'); card.hidden = false; document.body.classList.add('card-open');
  card.querySelector('.x').onclick = closeCard;
  card.querySelector('.go').onclick = () => route({ ll });
}
map.on('zoomend', () => {
  const close = map.getZoom() >= 16;
  $('#map').classList.toggle('close-zoom', close);
  close ? seven.addTo(map) : seven.remove();
  draw();
});

// Жадная группировка по экранному расстоянию: для 20–30 точек проще и легче плагина кластеров.
function stacks(list) {
  const out = [];
  list.forEach(p => {
    const pt = map.latLngToLayerPoint(p.ll);
    const s = out.find(s => s.pt.distanceTo(pt) < STACK_PX);
    s ? s.items.push(p) : out.push({ pt, items: [p] });
  });
  return out;
}

function draw() {
  if (!map._loaded) return;
  marks.clearLayers(); labels.clearLayers();
  CITIES[city].labels.forEach(([t, ll]) =>
    L.marker(ll, { interactive: false, keyboard: false, icon: L.divIcon({ className: '', html: `<div class="area-label">${t}</div>` }) }).addTo(labels));
  if (BASE.city === city) L.marker(BASE.ll, { title: BASE.name, zIndexOffset: 900, icon: L.divIcon({ className: '',
    html: `<div class="base">${svg('M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5', 16)}<span>База</span></div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(labels);
  stacks(PLACES.filter(p => p.city === city && shown.has(p.cat))).forEach(({ items }) => {
    if (items.length > 1) {
      const html = `<div class="mark stack" style="--c:${CATS[items[0].cat].color}">${items.length}</div>`;
      return L.marker(items[0].ll, { title: items.map(p => p.name).join(', '), icon: L.divIcon({ className: '', html, iconSize: [44, 44], iconAnchor: [22, 22] }) })
        .on('click', () => map.getZoom() >= 17 ? pickFrom(items)
          : map.fitBounds(L.latLngBounds(items.map(p => p.ll)), { padding: [90, 90], maxZoom: 18 })).addTo(marks);
    }
    const p = items[0], n = Object.keys(state.votes[p.id] || {}).length;
    const html = `<div class="mark ${p.approx ? 'approx' : ''} ${n === CREW.length ? 'all' : ''} ${p.id === openId ? 'on' : ''} ${Object.keys(state.been?.[p.id] || {}).length ? 'been' : ''}" style="--c:${CATS[p.cat].color}">${svg(CATS[p.cat].icon)}${n ? stars(n) : ''}</div>`;
    L.marker(p.ll, { title: p.name, icon: L.divIcon({ className: '', html, iconSize: [44, 44], iconAnchor: [22, 22] }) })
      .on('click', e => { $('.mark.on')?.classList.remove('on'); e.target.getElement().firstChild.classList.add('on'); openCard(p.id); }).addTo(marks);
  });
}

// По прямой ×1.3 ≈ по улицам. Пешком 5 км/ч, дальше 2 км — уже байк/такси ~25 км/ч.
function fromBase(ll) {
  const km = map.distance(BASE.ll, ll) / 1000 * 1.3;
  return km < 2 ? `От базы ~${Math.max(1, Math.round(km / 5 * 60))} мин пешком` : `От базы ~${km.toFixed(0)} км, ~${Math.round(km / 25 * 60) + 5} мин на байке`;
}

// Стопка, которую уже не раздвинуть зумом (точки почти в одном здании) — выбор списком.
function pickFrom(items) {
  closeCard();
  const card = $('#card');
  card.style.setProperty('--c', CATS[items[0].cat].color);
  card.innerHTML = `<button class="x" aria-label="Закрыть">✕</button><h2>Здесь ${items.length} ${items.length < 5 ? 'места' : 'мест'}</h2>
    <ul class="pick-list">${items.map(p => `<li style="--c:${CATS[p.cat].color}"><button data-id="${p.id}">${svg(CATS[p.cat].icon, 18)} ${esc(p.name)}</button></li>`).join('')}</ul>`;
  card.hidden = false; document.body.classList.add('card-open');
  card.querySelector('.x').onclick = closeCard;
  card.querySelector('.pick-list').onclick = e => { const b = e.target.closest('button[data-id]'); if (b) openCard(b.dataset.id); };
}

// ── Карточка: досье миссии
function openCard(id) {
  openId = id;
  const p = PLACES.find(x => x.id === id), c = p && CATS[p.cat];
  if (!p) return closeCard(); // место удалили, пока карточка была открыта
  const fans = Object.keys(state.votes[id] || {});
  const mine = fans.includes(me);
  const day = state.plan[id] || 0;
  const card = $('#card');
  card.style.setProperty('--c', c.color);
  card.innerHTML = `
    <button class="x" aria-label="Закрыть">✕</button>
    ${fans.length === CREW.length ? '<div class="gang">Вся банда в деле</div>' : ''}
    <span class="tag">${svg(c.icon, 18)} ${c.name}</span>
    <h2>${esc(p.name)}</h2>
    <p>${esc(p.note)}</p>
    ${p.g ? `<p class="dist">Google: ${p.g}</p>` : ''}
    ${p.city === BASE.city ? `<p class="dist">${p.cat === "trip" ? "Добираться на лодке: трансфер от отеля до пирса и катер" : fromBase(p.ll)}</p>` : ''}
    ${ADDR[p.id] ? `<div class="addr"><span>${esc(p.name)}, ${esc(ADDR[p.id])}</span><button class="copy">Скопировать</button></div>` : ''}
    ${p.approx ? '<p class="warn">Точка примерная — проверь перед поездкой</p>' : ''}
    ${p.pros || p.cons ? `<div class="pc">${p.pros ? `<span><b>Хвалят:</b> ${esc(p.pros)}</span>` : ''}${p.cons ? `<span><b>Жалуются:</b> ${esc(p.cons)}</span>` : ''}</div>` : ''}
    <div class="row">
      <button class="vote" aria-pressed="${mine}">${mine ? 'Я в деле' : 'Хочу'}</button>
      <span class="who-in">${stars(fans.length)} ${fans.length ? esc(fans.join(', ')) : 'Пока никто не вписался'}</span>
    </div>
    ${cardExtras(p)}
    <p class="days-l">День в плане</p>
    <div class="days" role="group" aria-label="День в плане">${Array.from({ length: DAYS }, (_, i) =>
      `<button data-d="${i + 1}" aria-pressed="${day === i + 1}">${i + 1}</button>`).join('')}</div>
    <div class="row links">
      <button class="go">Проложить маршрут</button>
      ${p.reel ? `<a href="${reelUrl(p.reel)}" target="_blank" rel="noopener">Открыть рилс</a>` : ''}
      ${/^https:\/\//.test(p.link || "") ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Google Карты</a>` : ''}
    </div>
    ${p.custom ? `<p class="by">Добавил ${esc(p.by)} · <button class="del">Удалить место</button></p>` : ''}`;
  card.classList.remove('out'); card.hidden = false;
  document.body.classList.add('card-open');
  card.querySelector('.x').onclick = closeCard;
  card.querySelector('.vote').onclick = () => { openCard.boom = !mine; toggleVote(id, me); };
  // Большой штамп на весь экран: когда банда только что собралась или впервые открыл такое место.
  if (fans.length === CREW.length && (openCard.boom || !bigStamp.seen.has(id))) bigStamp(id);
  if (openCard.boom) { card.querySelector('.vote').classList.add('boom'); openCard.boom = false; }
  card.querySelector('.days').onclick = e => { const d = +e.target.dataset.d; if (d) setDay(id, d === day ? 0 : d); };
  card.querySelector('.go').onclick = () => route(p);
  bindCardExtras(card, p);
  const del = card.querySelector('.del');
  if (del) del.onclick = () => { if (confirm(`Удалить «${p.name}» с карты у всех?`)) { closeCard(); removePlace(id); } };
  const cp = card.querySelector('.copy');
  if (cp) cp.onclick = async () => {
    const t = cp.previousElementSibling.textContent;
    try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents(cp.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); }
    cp.textContent = 'Скопировано'; cp.classList.add('done'); setTimeout(() => { cp.textContent = 'Скопировать'; cp.classList.remove('done'); }, 1800);
  };
  card.querySelector(`.days [aria-pressed="true"]`)?.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function bigStamp(id) {
  bigStamp.seen.add(id);
  const el = document.createElement('div'); el.className = 'big-stamp'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span>Вся банда<br>в деле</span>';
  el.onclick = () => el.remove(); document.body.append(el); setTimeout(() => el.remove(), 1900);
}
bigStamp.seen = new Set();
function closeCard() {
  const c = $('#card'); openId = null; document.body.classList.remove('card-open'); $('.mark.on')?.classList.remove('on');
  if (c.hidden) return;
  c.classList.add('out'); setTimeout(() => { if (c.classList.contains('out')) { c.hidden = true; c.classList.remove('out'); } }, 180);
}

// ── Маршрут внутри приложения: геолокация + публичный OSRM.
// shortcut: демо-сервер OSRM без гарантий и только машина; если упрётся в лимиты — свой ключ (GraphHopper/ORS).
const routeLayer = L.layerGroup().addTo(map);
function routeBar(html) { const b = $('#route'); b.innerHTML = html; b.hidden = !html; b.querySelector('.r-x')?.addEventListener('click', clearRoute); }
function clearRoute() { routeLayer.clearLayers(); routeBar(''); }
function route(p) {
  closeCard();
  const gmaps = `<a href="https://www.google.com/maps/dir/?api=1&destination=${p.ll.join(',')}" target="_blank" rel="noopener">Google Maps</a>`;
  if (!navigator.geolocation) return routeBar(`<span>Телефон не отдаёт геопозицию.</span>${gmaps}<button class="r-x">✕</button>`);
  routeBar(`<span>Ищу, где ты…</span><button class="r-x">✕</button>`);
  navigator.geolocation.getCurrentPosition(async pos => {
    const me = [pos.coords.latitude, pos.coords.longitude];
    try {
      // Пешком — отдельный OSRM с профилем foot; машина — демо-сервер OSRM.
      const get = url => fetch(url).then(r => r.json()).then(r => r.routes?.[0]).catch(() => null);
      const pts = `${me[1]},${me[0]};${p.ll[1]},${p.ll[0]}?overview=full&geometries=geojson`;
      const [walk, car] = await Promise.all([
        get(`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${pts}`),
        get(`https://router.project-osrm.org/route/v1/driving/${pts}`)]);
      const ok = rt => rt && rt.distance < 300000; // дальше 300 км — ты ещё не в Таиланде
      if (!ok(walk) && !ok(car)) throw 0;
      const min = rt => { const m = Math.round(rt.duration / 60); return m < 60 ? `${m} мин` : `${Math.floor(m / 60)} ч ${m % 60} мин`; };
      const show = mode => {
        const rt = mode === 'walk' ? walk : car;
        const line = rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        routeLayer.clearLayers();
        L.polyline(line, { color: '#1A0B33', weight: 10, opacity: .8 }).addTo(routeLayer);
        L.polyline(line, { color: CATS[p.cat]?.color || '#00A862', weight: 5, dashArray: mode === 'walk' ? '1 10' : '12 8', lineCap: 'round' }).addTo(routeLayer);
        L.marker(me, { zIndexOffset: 1000, interactive: false, icon: L.divIcon({ className: '', html: '<div class="you">Ты</div>', iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(routeLayer);
        map.fitBounds(L.latLngBounds(line), { paddingTopLeft: [40, 260], paddingBottomRight: [150, 40] });
        const btn = (m, rt, label) => ok(rt) ? `<button class="mode" data-m="${m}" aria-pressed="${mode === m}">${label} · ${min(rt)}</button>` : '';
        routeBar(`<b>${esc(p.name || '7-Eleven')}</b><span>${(rt.distance / 1000).toFixed(1)} км</span>
          <div class="modes">${btn('walk', walk, 'Пешком')}${btn('car', car, 'На машине')}</div>${gmaps}<button class="r-x" aria-label="Убрать маршрут">✕</button>`);
        $('#route').querySelectorAll('.mode').forEach(b => b.onclick = () => show(b.dataset.m));
      };
      show(ok(walk) && walk.distance <= 3000 || !ok(car) ? 'walk' : 'car');
    } catch {
      routeBar(`<span>Отсюда дорогу не построить: ты далеко или туда только по воде.</span>${gmaps}<button class="r-x">✕</button>`);
    }
  }, () => routeBar(`<span>Разреши доступ к геопозиции, чтобы построить маршрут.</span>${gmaps}<button class="r-x">✕</button>`),
  { enableHighAccuracy: true, timeout: 10000 });
}

// ── Заставка миссии при смене города
function intro() {
  $('#map').classList.add('fresh'); setTimeout(() => $('#map').classList.remove('fresh'), 1400);
  if (calm.matches) return;
  const el = $('#intro');
  el.innerHTML = `<b>${CITIES[city].name}</b>`;
  el.hidden = false; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  clearTimeout(intro.t); intro.t = setTimeout(() => (el.hidden = true), 1600);
}

// ── Фильтры и город
$('#cats').innerHTML = Object.entries(CATS).map(([k, c]) =>
  `<button data-k="${k}" aria-pressed="true" style="--c:${c.color}">${svg(c.icon, 18)} ${c.name}</button>`).join('');
$('#cats').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k; shown.has(k) ? shown.delete(k) : shown.add(k);
  b.setAttribute('aria-pressed', shown.has(k)); draw();
};
document.querySelectorAll('.city button').forEach(b => b.onclick = () => {
  if (b.dataset.city === city) return;
  city = b.dataset.city;
  document.querySelectorAll('.city button').forEach(x => x.setAttribute('aria-selected', x === b));
  closeCard(); clearRoute(); map.setView(CITIES[city].center, CITIES[city].zoom); draw(); intro();
});

// ── Панели
const panel = (html, view = '') => { closeCard(); const b = $('#panelBody'); b.innerHTML = html; b.dataset.view = view; b.onclick = null; $('#panel').hidden = false; b.parentElement.scrollTop = 0; };
$('.panel-x').onclick = () => { $('#panel').hidden = true; };
const showTips = () => { panel(`<button class="back" data-back>← Меню</button><h2>Инструктаж</h2><p class="hint">Из ваших же рилсов</p>
  ${Object.entries(TIPS).map(([g, list]) => `<section class="day"><h3>${g}</h3><ul class="tips">${list.map(([t, c]) =>
    `<li><a href="${reelUrl(c)}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></section>`).join('')}`, 'tips');
  $('#panelBody').onclick = e => { if (e.target.closest('[data-back]')) $('#openMenu').click(); }; };
function showPlan() {
  const byDay = {};
  PLACES.forEach(p => { const d = state.plan[p.id]; if (d) (byDay[d] ??= []).push(p); });
  const days = Object.keys(byDay).sort((a, b) => a - b);
  panel(`<button class="back" data-back>← Меню</button><h2>План</h2><p class="hint">Открой место на карте и выбери день</p>
    ${days.length ? days.map(d => `<section class="day"><h3>День ${d}</h3><ul>${byDay[d].map(p =>
      `<li style="--c:${CATS[p.cat].color}"><button data-id="${p.id}" data-city="${p.city}">${svg(CATS[p.cat].icon, 18)} ${esc(p.name)}</button></li>`).join('')}</ul></section>`).join('')
      : '<p>План пустой. Начните с мест, где горит больше всего звёзд.</p>'}`, 'plan');
  $('#panelBody').onclick = e => {
    if (e.target.closest('[data-back]')) return $('#openMenu').click();
    const b = e.target.closest('button[data-id]'); if (!b) return;
    if (b.dataset.city !== city) document.querySelector(`.city button[data-city="${b.dataset.city}"]`).click();
    $('#panel').hidden = true; map.setView(PLACES.find(p => p.id === b.dataset.id).ll, 15); openCard(b.dataset.id);
  };
}

// ── Старт
function start() {
  $('#pick').hidden = true; $('#app').hidden = false;
  $('#who').textContent = me;
  map.invalidateSize(); map.setView(CITIES[city].center, CITIES[city].zoom);
  draw(); intro();
}
const BUILTIN = PLACES.length;
function syncCustom() {
  PLACES.length = BUILTIN;
  for (const [id, c] of Object.entries(state.custom || {}))
    PLACES.push({ ...c, id, custom: true, city: c.ll[0] > 10 ? 'bangkok' : 'phuket' });
}

// ── Добавить место своими руками
// Ссылка Google Карт: координаты из !3d..!4d, @lat,lng или ?q=lat,lng; название из /place/Название/.
function parseLink(url) {
  const m = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)
    || url.match(/[?&](?:q|query|ll|destination)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/);
  const n = url.match(/\/place\/([^/@?]+)/);
  return { ll: m ? [+m[1], +m[2]] : null, name: n ? decodeURIComponent(n[1].replace(/\+/g, ' ')) : '' };
}
let picking = null;
$('#addPlace').onclick = () => addForm();
function addForm(draft = {}) {
  panel(`<h2>Новое место</h2><p class="hint">Попадёт на карту у всей банды</p>
    <form class="add">
      <label>Ссылка из Google Карт<input name="link" inputmode="url" placeholder="https://www.google.com/maps/place/…" value="${esc(draft.link || '')}"></label>
      <p class="tip">Открой место в Google Картах → «Поделиться» → «Копировать ссылку». Если точку из ссылки не достать, просто тапнешь по карте.</p>
      <label>Название<input name="name" required maxlength="60" value="${esc(draft.name || '')}"></label>
      <label>Категория<select name="cat">${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${draft.cat === k ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <label>Зачем туда<textarea name="note" rows="3" maxlength="300" placeholder="Например: лучший пад-тай, советовал бармен">${esc(draft.note || '')}</textarea></label>
      ${draft.ll ? '<p class="tip ok">Точка на карте выбрана ✓</p>' : ''}
      <button class="go">${draft.ll ? 'Добавить на карту' : 'Дальше'}</button>
    </form>`);
  const f = $('#panelBody form');
  f.link.oninput = () => { const { name } = parseLink(f.link.value); if (name && !f.name.value) f.name.value = name; };
  f.onsubmit = e => {
    e.preventDefault();
    const d = { link: f.link.value.trim(), name: f.name.value.trim(), cat: f.cat.value, note: f.note.value.trim(), ll: draft.ll };
    if (!d.name) return;
    d.ll ||= parseLink(d.link).ll;
    if (!d.ll) { // ссылка короткая или без координат — ставим точку тапом
      $('#panel').hidden = true; picking = d; document.body.classList.add('picking');
      return routeBar(`<span>Тапни по карте там, где «${esc(d.name)}»</span><button class="r-x" aria-label="Отмена">✕</button>`);
    }
    const id = 'u' + Date.now().toString(36);
    addPlace(id, { name: d.name, cat: d.cat, note: d.note || 'Добавлено бандой.', ll: d.ll, link: /^https:\/\//.test(d.link) ? d.link : '', by: me });
    $('#panel').hidden = true; map.setView(d.ll, Math.max(map.getZoom(), 15));
    setTimeout(() => openCard(id), 600);
  };
}
map.on('click', e => {
  if (!picking) return;
  const d = { ...picking, ll: [+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)] };
  picking = null; document.body.classList.remove('picking'); routeBar(''); addForm(d);
});
$('#route').addEventListener('click', e => { if (e.target.closest('.r-x') && picking) { picking = null; document.body.classList.remove('picking'); } });

initExtras({ map, $, esc, svg, panel, showPlan, showTips, openCard, PLACES, CATS, CREW,
  getState: () => state, getMe: () => me, getCity: () => city });
initStore(s => { state = s; syncCustom(); draw(); if (openId) openCard(openId); if (!$('#panel').hidden && $('#panelBody').dataset.view === 'plan') showPlan(); onState(); });
if (me && CREW.includes(me)) start();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
