import { PLACES, CATS, CITIES, CREW, TIPS, BASE, svg } from './places.js?v=18';
import { SEVEN } from './seven.js?v=18';
import { ADDR } from './addresses.js?v=18';
import { initExtras, onState, cardExtras, bindCardExtras } from './extras.js?v=18';
import { initStore, toggleVote, setDay, addPlace, removePlace } from './store.js?v=18';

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
// До 16 зума — Esri Canvas + её слой подписей, глубже — OSM (у Esri там нет тайлов). Всё перекрашено фильтром в ночной неон.
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
const neon = L.layerGroup([
  L.tileLayer(ESRI + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { attribution: '© Esri', maxZoom: 16, className: 'esri' }),
  L.tileLayer(ESRI + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, className: 'esri-ref' }),
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap', minZoom: 17, maxZoom: 19, className: 'osm' })]);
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
  if (BASE.city === city && map.getZoom() >= 15) [[400, '5 мин'], [1200, '15 мин']].forEach(([r, t]) => {
    L.circle(BASE.ll, { radius: r, interactive: false, className: 'walk-ring', fill: false }).addTo(labels);
    L.marker([BASE.ll[0] + r / 111320, BASE.ll[1]], { interactive: false, keyboard: false,
      icon: L.divIcon({ className: '', html: `<span class="walk-t">${t} пешком</span>`, iconSize: [0, 0] }) }).addTo(labels);
  });
  if (BASE.city === city) L.marker(BASE.ll, { title: BASE.name, zIndexOffset: 900, icon: L.divIcon({ className: '',
    html: `<div class="base">${svg('M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5', 16)}<span>База</span></div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(labels);
  stacks(PLACES.filter(p => p.city === city && shown.has(p.cat))).forEach(({ items }) => {
    if (items.length > 1) {
      const cnt = {}; items.forEach(p => cnt[p.cat] = (cnt[p.cat] || 0) + 1);
      let acc = 0; const ring = Object.entries(cnt).map(([k, n]) => `${CATS[k].color} ${acc / items.length * 360}deg ${(acc += n) / items.length * 360}deg`).join(',');
      const html = `<div class="mark stack" style="--c:${CATS[items[0].cat].color};--ring:conic-gradient(${ring})">${items.length}</div>`;
      return L.marker(items[0].ll, { title: items.map(p => p.name).join(', '), icon: L.divIcon({ className: '', html, iconSize: [44, 44], iconAnchor: [22, 22] }) })
        .on('click', () => map.getZoom() >= 17 ? pickFrom(items)
          : map.fitBounds(L.latLngBounds(items.map(p => p.ll)), { padding: [90, 90], maxZoom: 18 })).addTo(marks);
    }
    const p = items[0], n = Object.keys(state.votes[p.id] || {}).length;
    const html = `<div class="mark ${p.approx ? 'approx' : ''} ${n === CREW.length ? 'all' : n >= 3 ? 'hot' : n ? '' : 'cold'} ${p.id === openId ? 'on' : ''} ${Object.keys(state.been?.[p.id] || {}).length ? 'been' : ''}" style="--c:${CATS[p.cat].color}">${svg(CATS[p.cat].icon)}${n ? stars(n) : ''}<span class="nm">${esc(p.name)}</span></div>`;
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
  const card = $('#card');
  pushOv('#p=' + id);
  const size = id === openId && !card.hidden ? card.dataset.size : 'peek'; // перерисовка не сворачивает шторку
  openId = id;
  const p = PLACES.find(x => x.id === id), c = p && CATS[p.cat];
  if (!p) return closeCard(); // место удалили, пока карточка была открыта
  const fans = Object.keys(state.votes[id] || {});
  const mine = fans.includes(me);
  const day = state.plan[id] || 0;
  const far = p.city === BASE.city ? (p.cat === 'trip' ? 'На лодке с пирса' : fromBase(p.ll)) : '';
  card.style.setProperty('--c', c.color);
  card.dataset.size = size;
  card.innerHTML = `
    <button class="grip" aria-label="${size === 'full' ? 'Свернуть' : 'Развернуть'} карточку"></button>
    <button class="x" aria-label="Закрыть">✕</button>
    ${fans.length === CREW.length ? '<div class="gang">Вся банда в деле</div>' : ''}
    <span class="tag">${svg(c.icon, 18)} ${c.name}</span>
    <h2>${esc(p.name)}</h2>
    <p class="meta">${[p.g && `Google ${p.g}`, far].filter(Boolean).join(' · ')}</p>
    <div class="row">
      <button class="vote" aria-pressed="${mine}">${mine ? 'Я в деле' : 'Хочу'}</button>
      <button class="go">Маршрут</button>
    </div>
    <p class="who-in">${stars(fans.length)} ${fans.length ? esc(fans.join(', ')) : 'Пока никто не вписался'}</p>
    <button class="more-btn">Подробнее</button>
    <div class="more">
      <p class="note">${esc(p.note)}</p>
      ${ADDR[p.id] ? `<div class="addr"><span>${esc(p.name)}, ${esc(ADDR[p.id])}</span><button class="copy">Скопировать</button></div><button class="taxi">Показать таксисту</button>` : ''}
      ${p.approx ? '<p class="warn">Точка примерная — проверь перед поездкой</p>' : ''}
      ${p.pros || p.cons ? `<div class="pc">${p.pros ? `<span><b>Хвалят:</b> ${esc(p.pros)}</span>` : ''}${p.cons ? `<span><b>Жалуются:</b> ${esc(p.cons)}</span>` : ''}</div>` : ''}
      ${cardExtras(p)}
      <details class="plan-d"><summary>${day ? `В плане: день ${day}` : 'Добавить в план'}</summary>
        <div class="days" role="group" aria-label="День в плане">${Array.from({ length: DAYS }, (_, i) =>
          `<button data-d="${i + 1}" aria-pressed="${day === i + 1}">${i + 1}</button>`).join('')}</div></details>
      <div class="row links"><button class="share">Поделиться</button>
        ${p.reel ? `<a href="${reelUrl(p.reel)}" target="_blank" rel="noopener">Открыть рилс</a>` : ''}
        ${/^https:\/\//.test(p.link || '') ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">Google Карты</a>` : ''}
      </div>
      ${p.custom ? `<p class="by">Добавил ${esc(p.by)} · <button class="del">Удалить место</button></p>` : ''}
    </div>`;
  card.classList.remove('out'); card.hidden = false;
  document.body.classList.add('card-open');
  card.querySelector('.x').onclick = closeCard;
  card.querySelector('.grip').onclick = () => sheet(card.dataset.size === 'full' ? 'peek' : 'full');
  card.querySelector('.more-btn').onclick = () => sheet('full');
  card.querySelector('.vote').onclick = () => {
    openCard.boom = !mine; toggleVote(id, me);
    toast(mine ? 'Убрал из «Хочу»' : 'Ты вписался', null, !mine);
  };
  // Большой штамп на весь экран: когда банда только что собралась или впервые открыл такое место.
  if (fans.length === CREW.length && (openCard.boom || !bigStamp.seen.has(id))) bigStamp(id);
  if (openCard.boom) { card.querySelector('.vote').classList.add('boom'); openCard.boom = false; }
  card.querySelector('.days').onclick = e => {
    const d = +e.target.dataset.d; if (!d) return;
    e.target.classList.add('stick'); setDay(id, d === day ? 0 : d); toast(d === day ? 'Убрано из плана' : `Добавлено в план: день ${d}`);
  };
  card.querySelector('.go').onclick = () => route(p);
  card.querySelector('.share').onclick = async () => {
    const url = location.origin + location.pathname + '#p=' + id;
    try { await navigator.share({ title: p.name, text: `${p.name} — глянь на карте банды`, url }); }
    catch (e) { if (e.name === 'AbortError') return; try { await navigator.clipboard.writeText(url); toast('Ссылка скопирована'); } catch { prompt('Ссылка на место:', url); } }
  };
  bindCardExtras(card, p);
  const del = card.querySelector('.del');
  if (del) del.onclick = () => { const was = state.custom[id]; closeCard(); removePlace(id); toast(`«${p.name}» удалено`, () => addPlace(id, was)); };
  const cp = card.querySelector('.copy');
  const tx = card.querySelector('.taxi');
  if (tx) tx.onclick = () => {
    const el = document.createElement('div'); el.className = 'show-phrase taxi-big';
    el.innerHTML = `<p>${esc(p.name)}</p><p class="ad">${esc(ADDR[p.id])}</p><p lang="th">ไปที่นี่ครับ</p>
      <small>«Пожалуйста, сюда» · тапни, чтобы закрыть</small><a href="https://www.google.com/maps/search/?api=1&query=${p.ll.join(',')}" target="_blank" rel="noopener">Открыть в Google Картах</a>`;
    el.onclick = e => { if (!e.target.closest('a')) el.remove(); }; document.body.append(el);
  };
  if (cp) cp.onclick = async () => {
    const t = cp.previousElementSibling.textContent;
    try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents(cp.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); }
    cp.textContent = 'Скопировано'; cp.classList.add('done'); setTimeout(() => { cp.textContent = 'Скопировать'; cp.classList.remove('done'); }, 1800);
  };
  if (!localStorage.getItem('tush-hint-swipe') && matchMedia('(pointer: coarse)').matches) {
    localStorage.setItem('tush-hint-swipe', '1'); toast('Свайп влево-вправо — соседние места');
  }
}
function sheet(size) {
  const card = $('#card'); card.dataset.size = size; card.scrollTop = 0;
  card.querySelector('.grip')?.setAttribute('aria-label', `${size === 'full' ? 'Свернуть' : 'Развернуть'} карточку`);
}
// Соседи — места той же категории, по порядку с запада на восток: свайп влево ведёт восточнее.
function neighbour(step) {
  const p = PLACES.find(x => x.id === openId); if (!p) return;
  const list = PLACES.filter(x => x.city === p.city && x.cat === p.cat).sort((a, b) => a.ll[1] - b.ll[1]);
  const n = list[(list.indexOf(p) + step + list.length) % list.length];
  if (n === p) return;
  const card = $('#card'), size = card.dataset.size;
  card.classList.remove('swap-l', 'swap-r'); void card.offsetWidth; card.classList.add(step > 0 ? 'swap-l' : 'swap-r');
  openCard(n.id); sheet(size); map.panTo(n.ll); draw();
}
{ // жесты на шторке: вверх — развернуть, вниз — свернуть/закрыть, вбок — соседнее место
  const card = $('#card'); let x0, y0, top0;
  card.addEventListener('touchstart', e => { if (e.target.closest('.days, .photos')) return (x0 = null);
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; top0 = card.scrollTop; }, { passive: true });
  card.addEventListener('touchend', e => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) return neighbour(dx < 0 ? 1 : -1);
    if (dy < -50 && card.dataset.size === 'peek') return sheet('full');
    if (dy > 60 && top0 <= 0) card.dataset.size === 'full' ? sheet('peek') : closeCard();
  }, { passive: true });
}
// Подтверждение снизу: короткое сообщение, а для удаления — кнопка «Вернуть».
function toast(msg, undo, party) {
  const t = $('#toast'); clearTimeout(toast.t);
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Вернуть</button>' : ''}`;
  t.classList.toggle('party', !!party);
  t.hidden = false; t.classList.remove('in'); void t.offsetWidth; t.classList.add('in');
  if (undo) t.querySelector('button').onclick = () => { undo(); t.hidden = true; };
  toast.t = setTimeout(() => (t.hidden = true), undo ? 5000 : 2200);
  navigator.vibrate?.(12);
}
function bigStamp(id) {
  bigStamp.seen.add(id);
  const el = document.createElement('div'); el.className = 'big-stamp'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span>Вся банда<br>в деле</span>';
  el.onclick = () => el.remove(); document.body.append(el); setTimeout(() => el.remove(), 1900);
}
bigStamp.seen = new Set();
function closeCard() {
  const c = $('#card'); openId = null; if (location.hash) history.replaceState(history.state, '', location.pathname); document.body.classList.remove('card-open'); $('.mark.on')?.classList.remove('on');
  if (c.hidden) return;
  c.classList.add('out'); setTimeout(() => { if (c.classList.contains('out')) { c.hidden = true; c.classList.remove('out'); } }, 180);
}

// ── Маршрут внутри приложения: геолокация + публичный OSRM.
// shortcut: демо-сервер OSRM без гарантий и только машина; если упрётся в лимиты — свой ключ (GraphHopper/ORS).
const routeLayer = L.layerGroup().addTo(map);
function routeBar(html) { const b = $('#route'); b.innerHTML = html; b.hidden = !html; b.querySelector('.r-x')?.addEventListener('click', clearRoute); }
function clearRoute() { stopNav(); routeLayer.clearLayers(); routeBar(''); }
function drawRoute(rt, p, mode) {
  const line = rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
  routeLayer.clearLayers();
  const col = CATS[p.cat]?.color || '#00A862';
  L.polyline(line, { color: col, weight: 18, opacity: .22, className: 'rt-glow' }).addTo(routeLayer);
  L.polyline(line, { color: '#1A0B33', weight: 9, opacity: .9 }).addTo(routeLayer);
  L.polyline(line, { color: col, weight: 5, lineCap: 'round' }).addTo(routeLayer);
  L.polyline(line, { color: '#fff', weight: 3, opacity: .9, lineCap: 'round', dashArray: mode === 'walk' ? '1 14' : '2 22', className: 'rt-flow' }).addTo(routeLayer);
  return line;
}

// ── Навигатор: ведёт по шагам OSRM, держит экран включённым, перестраивает при сходе с маршрута.
// shortcut: только пока сайт открыт; пробок и фона нет — для такси есть Grab.
const TURN = { left: ['налево', '←'], right: ['направо', '→'], 'slight left': ['плавно налево', '↖'], 'slight right': ['плавно направо', '↗'],
  'sharp left': ['резко налево', '↙'], 'sharp right': ['резко направо', '↘'], straight: ['прямо', '↑'], uturn: ['разворот', '↶'] };
let nav = null;
function say(s) {
  const m = s.maneuver, [w, a] = TURN[m.modifier] || TURN.straight, road = s.name ? ` на ${s.name}` : '';
  if (m.type === 'arrive') return ['Финиш', '★'];
  if (m.type === 'roundabout' || m.type === 'rotary') return [`На круге — ${m.exit || 1}-й съезд${road}`, '↻'];
  return [`${w[0].toUpperCase() + w.slice(1)}${road}`, a];
}
async function startNav(p, mode, rt) {
  stopNav();
  nav = { p, mode, steps: rt.legs[0].steps, i: 1, line: drawRoute(rt, p, mode), busy: false };
  document.body.classList.add('navigating');
  try { nav.wake = await navigator.wakeLock?.request('screen'); } catch {}
  routeBar(`<div class="nav-turn"><i>↑</i><b>Ищу тебя…</b></div><button class="r-x" aria-label="Завершить">✕</button>`);
  nav.watch = navigator.geolocation.watchPosition(pos => tick([pos.coords.latitude, pos.coords.longitude]),
    () => toast('Потерял геопозицию'), { enableHighAccuracy: true, maximumAge: 2000 });
}
async function tick(ll) {
  if (!nav) return;
  youLayer.clearLayers(); L.marker(ll, { interactive: false, zIndexOffset: 1000, icon: youIcon }).addTo(youLayer);
  map.setView(ll, Math.max(map.getZoom(), 17), { animate: true });
  if (map.distance(ll, nav.p.ll) < 25) { stopNav(); routeBar(''); routeLayer.clearLayers(); toast('Прибыли', null, true); navigator.vibrate?.([80, 60, 80]); return; }
  const off = Math.min(...nav.line.map(q => map.distance(ll, q)));
  if (off > 60 && !nav.busy) { // сошёл с маршрута — перестраиваем от текущей точки
    nav.busy = true;
    const url = (nav.mode === 'walk' ? 'https://routing.openstreetmap.de/routed-foot' : 'https://router.project-osrm.org')
      + `/route/v1/driving/${ll[1]},${ll[0]};${nav.p.ll[1]},${nav.p.ll[0]}?overview=full&geometries=geojson&steps=true`;
    const rt = await fetch(url).then(r => r.json()).then(r => r.routes?.[0]).catch(() => null);
    if (nav && rt) { nav.steps = rt.legs[0].steps; nav.i = 1; nav.line = drawRoute(rt, nav.p, nav.mode); toast('Маршрут перестроен'); }
    if (nav) nav.busy = false;
  }
  const loc = s => [s.maneuver.location[1], s.maneuver.location[0]];
  while (nav.i < nav.steps.length - 1 && map.distance(ll, loc(nav.steps[nav.i])) < 20) nav.i++;
  const s = nav.steps[nav.i], d = map.distance(ll, loc(s)), rest = d + nav.steps.slice(nav.i).reduce((a, x) => a + x.distance, 0);
  const mins = Math.max(1, Math.round(rest / (nav.mode === 'walk' ? 1.3 : 7) / 60));
  const at = new Date(Date.now() + mins * 60000).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  const [text, arrow] = say(s);
  routeBar(`<div class="nav-turn"><i>${arrow}</i><div><em>${m2(d)}</em><b>${esc(text)}</b></div></div>
    <span class="nav-rest">${m2(rest)} · ${mins < 60 ? mins + ' мин' : `${Math.floor(mins / 60)} ч ${mins % 60} мин`} · будешь в ${at}</span><button class="r-x" aria-label="Завершить">✕</button>`);
}
function stopNav() {
  if (!nav) return;
  navigator.geolocation.clearWatch(nav.watch); nav.wake?.release?.(); nav = null;
  document.body.classList.remove('navigating');
}
function route(p) {
  closeCard();
  const gmaps = `<a href="https://www.google.com/maps/dir/?api=1&destination=${p.ll.join(',')}" target="_blank" rel="noopener">Google Maps</a>`;
  if (!navigator.geolocation) return routeBar(`<span>Телефон не отдаёт геопозицию.</span>${gmaps}<button class="r-x" aria-label="Закрыть">✕</button>`);
  routeBar(`<span>Ищу, где ты…</span><button class="r-x" aria-label="Закрыть">✕</button>`);
  navigator.geolocation.getCurrentPosition(async pos => {
    const me = [pos.coords.latitude, pos.coords.longitude];
    try {
      // Пешком — отдельный OSRM с профилем foot; машина — демо-сервер OSRM.
      const get = url => fetch(url).then(r => r.json()).then(r => r.routes?.[0]).catch(() => null);
      const pts = `${me[1]},${me[0]};${p.ll[1]},${p.ll[0]}?overview=full&geometries=geojson&steps=true`;
      const [walk, car] = await Promise.all([
        get(`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${pts}`),
        get(`https://router.project-osrm.org/route/v1/driving/${pts}`)]);
      const ok = rt => rt && rt.distance < 300000; // дальше 300 км — ты ещё не в Таиланде
      if (!ok(walk) && !ok(car)) throw 0;
      const min = rt => { const m = Math.round(rt.duration / 60); return m < 60 ? `${m} мин` : `${Math.floor(m / 60)} ч ${m % 60} мин`; };
      const show = mode => {
        const rt = mode === 'walk' ? walk : car;
        const line = drawRoute(rt, p, mode);
        L.marker(me, { zIndexOffset: 1000, interactive: false, icon: L.divIcon({ className: '', html: '<div class="you">Ты</div>', iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(routeLayer);
        map.fitBounds(L.latLngBounds(line), { paddingTopLeft: [40, 260], paddingBottomRight: [150, 40] });
        const btn = (m, rt, label) => ok(rt) ? `<button class="mode" data-m="${m}" aria-pressed="${mode === m}">${label} · ${min(rt)}</button>` : '';
        routeBar(`<b>${esc(p.name || '7-Eleven')}</b><span>${(rt.distance / 1000).toFixed(1)} км</span>
          <div class="modes">${btn('walk', walk, 'Пешком')}${btn('car', car, 'На машине')}</div><button class="nav-go">Поехали</button>${gmaps}<button class="r-x" aria-label="Убрать маршрут">✕</button>`);
        $('#route').querySelectorAll('.mode').forEach(b => b.onclick = () => show(b.dataset.m));
        $('#route .nav-go').onclick = () => startNav(p, mode, rt);
      };
      show(ok(walk) && walk.distance <= 3000 || !ok(car) ? 'walk' : 'car');
    } catch {
      routeBar(`<span>Отсюда дорогу не построить: ты далеко или туда только по воде.</span>${gmaps}<button class="r-x" aria-label="Закрыть">✕</button>`);
    }
  }, () => routeBar(`<span>Разреши доступ к геопозиции, чтобы построить маршрут.</span>${gmaps}<button class="r-x" aria-label="Закрыть">✕</button>`),
  { enableHighAccuracy: true, timeout: 10000 });
}

// ── Где я
const youLayer = L.layerGroup().addTo(map);
let myLL = null;
const youIcon = L.divIcon({ className: '', html: '<div class="you">Ты</div>', iconSize: [44, 44], iconAnchor: [22, 22] });
const nearThai = ll => Object.values(CITIES).some(c => map.distance(ll, c.center) < 150000);
function locate(then) {
  if (!navigator.geolocation) return toast('Телефон не отдаёт геопозицию');
  $('#locate').classList.add('busy');
  navigator.geolocation.getCurrentPosition(pos => {
    $('#locate').classList.remove('busy');
    myLL = [pos.coords.latitude, pos.coords.longitude];
    youLayer.clearLayers(); L.marker(myLL, { interactive: false, zIndexOffset: 1000, icon: youIcon }).addTo(youLayer);
    then(myLL);
  }, () => { $('#locate').classList.remove('busy'); toast('Разреши геопозицию в настройках браузера'); },
  { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
}
$('#locate').onclick = () => locate(ll => {
  if (!nearThai(ll)) return toast('Ты пока далеко от Таиланда');
  const c = ll[0] > 10 ? 'bangkok' : 'phuket';
  if (c !== city) document.querySelector(`.city button[data-city="${c}"]`).click();
  map.setView(ll, 16);
});

// ── Поиск и «Рядом»: пустой запрос — ближайшие места, иначе — поиск по всем городам
const m2 = m => m < 1000 ? `${Math.round(m / 10) * 10} м` : `${(m / 1000).toFixed(1)} км`;
function openFind() {
  closeCard(); pushOv(); $('#find').hidden = false; const q = $('#find input'); q.value = ''; renderFind();
  setTimeout(() => q.focus(), 50);
  if (!myLL) locate(() => renderFind());
}
function renderFind() {
  const q = $('#find input').value.trim().toLowerCase();
  const from = myLL && nearThai(myLL) ? myLL : city === BASE.city ? BASE.ll : CITIES[city].center;
  const label = from === myLL ? 'от тебя' : from === BASE.ll ? 'от базы' : 'от центра';
  let list = q ? PLACES.filter(p => (p.name + ' ' + p.note + ' ' + CATS[p.cat].name).toLowerCase().includes(q))
    : PLACES.filter(p => p.city === city);
  list = list.map(p => [p, map.distance(from, p.ll)]).sort((a, b) => a[1] - b[1]).slice(0, q ? 30 : 15);
  $('#find .find-h').textContent = q ? (list.length ? `Нашлось: ${list.length}` : 'Ничего не нашлось. Попробуй по-английски: «beach», «market»')
    : `Ближе всего ${label}`;
  $('#find ul').innerHTML = list.map(([p, d]) => `<li style="--c:${CATS[p.cat].color}"><button data-id="${p.id}">${svg(CATS[p.cat].icon, 20)}
    <span><b>${esc(p.name)}</b><small>${CATS[p.cat].name}${p.city !== city ? ` · ${CITIES[p.city].name}` : ''}</small></span><em>${m2(d)}</em></button></li>`).join('');
}
$('#find input').oninput = renderFind;
$('#find .find-x').onclick = () => ($('#find').hidden = true);
$('#find ul').onclick = e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  const p = PLACES.find(x => x.id === b.dataset.id);
  $('#find').hidden = true;
  if (p.city !== city) document.querySelector(`.city button[data-city="${p.city}"]`).click();
  if (!shown.has(p.cat)) { shown.add(p.cat); syncCats(); }
  map.setView(p.ll, 16); openCard(p.id); draw();
};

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
$('#cats').innerHTML = `<button class="find-btn" aria-label="Поиск и места рядом">${svg('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', 20)}</button>` + Object.entries(CATS).map(([k, c]) =>
  `<button data-k="${k}" aria-pressed="true" style="--c:${c.color}">${svg(c.icon, 18)} ${c.name}</button>`).join('');
let pressT, longDone = false;
const syncCats = () => document.querySelectorAll('#cats [data-k]').forEach(b => b.setAttribute('aria-pressed', shown.has(b.dataset.k)));
function solo(k) {
  const back = shown.size === 1 && shown.has(k);
  shown = back ? new Set(Object.keys(CATS)) : new Set([k]);
  syncCats(); draw(); toast(back ? 'Снова все категории' : `Только «${CATS[k].name}». Удержи ещё раз — вернуть все`);
}
$('#cats').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return;
  longDone = false; pressT = setTimeout(() => { longDone = true; solo(b.dataset.k); }, 450); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => $('#cats').addEventListener(ev, () => clearTimeout(pressT)));
$('#cats').oncontextmenu = e => e.preventDefault();
$('#cats').onclick = e => {
  if (e.target.closest('.find-btn')) return openFind();
  const b = e.target.closest('[data-k]'); if (!b) return;
  if (longDone) return (longDone = false);
  const k = b.dataset.k; shown.has(k) ? shown.delete(k) : shown.add(k);
  b.setAttribute('aria-pressed', shown.has(k)); draw();
  if (!localStorage.getItem('tush-hint-solo')) { localStorage.setItem('tush-hint-solo', '1'); toast('Совет: удержи категорию — останется только она'); }
};
document.querySelectorAll('.city button').forEach(b => b.onclick = () => {
  if (b.dataset.city === city) return;
  city = b.dataset.city;
  document.querySelectorAll('.city button').forEach(x => x.setAttribute('aria-selected', x === b));
  closeCard(); clearRoute(); map.setView(CITIES[city].center, CITIES[city].zoom); draw(); intro();
});

// ── «Назад» на телефоне закрывает открытое окно, а не уводит с сайта
function pushOv(hash) {
  if (!history.state?.ov) history.pushState({ ov: 1 }, '', hash || location.pathname);
  else if (hash) history.replaceState({ ov: 1 }, '', hash);
}
// Escape на компьютере — то же, что «Назад» на телефоне
addEventListener('keydown', e => { if (e.key === 'Escape' && (!$('#card').hidden || !$('#panel').hidden || !$('#find').hidden || $('.show-phrase, .show-photo'))) {
  document.querySelectorAll('.show-phrase, .show-photo').forEach(x => x.remove()); closeCard(); $('#panel').hidden = true; $('#find').hidden = true; } });
addEventListener('popstate', () => {
  const open = !$('#card').hidden || !$('#panel').hidden || !$('#find').hidden;
  if (!open) return history.back(); // закрывать нечего — уходим, как обычно
  closeCard(); $('#panel').hidden = true; $('#find').hidden = true;
});

// ── Панели
const panel = (html, view = '') => { closeCard(); pushOv(); const b = $('#panelBody'); b.innerHTML = html; b.dataset.view = view; b.onclick = null; $('#panel').hidden = false; b.parentElement.scrollTop = 0;
  const h = b.querySelector('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }; // фокус в открытую панель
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
  draw(); intro(); setTimeout(openWanted, 300);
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

initExtras({ map, $, esc, svg, panel, showPlan, showTips, openCard, toast, openFind, PLACES, CATS, CREW,
  getState: () => state, getMe: () => me, getCity: () => city });
let wanted = location.hash.match(/p=([\w-]+)/)?.[1]; // открыли по ссылке на место
function openWanted() {
  const p = wanted && PLACES.find(x => x.id === wanted); if (!p || $('#app').hidden) return;
  wanted = null;
  if (p.city !== city) document.querySelector(`.city button[data-city="${p.city}"]`).click();
  map.setView(p.ll, 16); openCard(p.id); draw();
}
setTimeout(() => $('#skel')?.remove(), 6000);
initStore(s => { $('#skel')?.remove(); state = s; syncCustom(); draw(); openWanted(); if (openId) openCard(openId); if (!$('#panel').hidden && $('#panelBody').dataset.view === 'plan') showPlan(); onState(); });
if (me && CREW.includes(me)) start();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
