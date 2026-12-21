// Меню и всё, что в нём: касса, «мы здесь», разговорник, колесо, миссии; плюс «был здесь» и фото в карточке.
import { put, savePhoto, loadPhoto, deletePhoto } from './store.js?v=25';

let X; // контекст из app.js: { map, $, esc, svg, panel, getState, getMe, getCity, openCard, PLACES, CATS, CREW }
const ago = t => { const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'только что' : m < 60 ? `${m} мин назад` : m < 1440 ? `${Math.round(m / 60)} ч назад` : `${Math.round(m / 1440)} дн назад`; };
const baht = n => Math.round(n).toLocaleString('ru-RU') + ' ฿';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

export function initExtras(ctx) {
  X = ctx;
  trails.addTo(X.map);
  X.$('#openMenu').onclick = showMenu;
  mates.addTo(X.map);
  if (localStorage.getItem('tush-live') === '1') startLive();
  if (localStorage.getItem('tush-t') && localStorage.getItem('tush-key')) unlock(localStorage.getItem('tush-key')).then(m => { secretMod ??= m; }).catch(() => {});
}

// Вызывается на каждое изменение общей базы.
export function onState() {
  drawMates(); badge();
  if (!onState.started) { onState.started = true; loadTrails(); setInterval(loadTrails, 60000); } // после подключения к базе
  if (!X.$('#panel').hidden && X.$('#panelBody').dataset.view === 'menu') showMenu();
  const h = X.$('#panel').hidden ? '' : X.$('#panelBody').dataset.view;
  secretMod?.refresh();
  if (h === 'drinks') showDrinks(); if (h === 'paper') showPaper();
  if (h === 'kassa') showKassa(); if (h === 'here') showHere(); if (h === 'missions') showMissions();
}

// ── Меню
const TILES = [
  ['plan', 'План', 'По дням'], ['kassa', 'Касса', 'Кто кому должен'], ['here', 'Мы здесь', 'Где банда'],
  ['wheel', 'Куда сегодня?', 'Крутануть'], ['missions', 'Миссии', 'Ачивки банды'], ['phrases', 'Разговорник', 'Тайский для выживания'],
  ['drinks', 'Счётчик', 'Сколько выпито'], ['layer', 'Спутник', 'Снимок вместо неона'], ['paper', 'Газета дня', 'Первая полоса'],
  ['tips', 'Лайфхаки', 'Из рилсов'], ['locked', 'Для своих', 'Вход по паролю']];
// Что нового от других: самое свежее время по разделу (свои действия не считаем)
function fresh() {
  const st = X.getState(), me = X.getMe(), out = {};
  out.kassa = Math.max(0, ...Object.values(st.kassa || {}).filter(e => e.by !== me).map(e => e.t));
  out.missions = Math.max(0, ...Object.values(st.missions || {}).flatMap(m => Object.entries(m).filter(([n]) => n !== me).map(([, t]) => t)));
  out.here = Math.max(0, ...Object.entries(st.here || {}).filter(([n, h]) => n !== me && h?.t).map(([, h]) => h.t));
  return out;
}
const seen = () => JSON.parse(localStorage.getItem('tush-seen') || '{}');
const markSeen = k => localStorage.setItem('tush-seen', JSON.stringify({ ...seen(), [k]: Date.now() }));
const isNew = (k, f = fresh(), s = seen()) => f[k] > (s[k] || 0);
function badge() { const f = fresh(), s = seen(); X.$('#openMenu').classList.toggle('dot', Object.keys(f).some(k => isNew(k, f, s))); }
// Подписи плиток считаются из общих данных: меню работает как мини-сводка
function live(k) {
  const st = X.getState(), me = X.getMe();
  if (k === 'kassa') { const v = balances()[me] || 0;
    return Math.abs(v) < 1 ? (Object.keys(st.kassa || {}).length ? 'Ты в расчёте' : 'Кто кому должен') : v < 0 ? `Ты должен ${baht(-v)}` : `Тебе должны ${baht(v)}`; }
  if (k === 'missions') { const n = MISSIONS.filter(([id]) => st.missions?.[id]?.[me]).length; return `${n}/${MISSIONS.length} · ${rank(n)}`; }
  if (k === 'here') { const n = Object.entries(st.here || {}).filter(([, h]) => h?.t && Date.now() - h.t < FRESH).length; return n ? `${n} на карте` : 'Никто не делится'; }
  if (k === 'drinks') { const d = st.drinks?.[me]?.[today()] || {}, n = Object.entries(d).filter(([k]) => k !== 'water').reduce((s, [, v]) => s + v, 0);
    return n ? `Сегодня у тебя: ${n}` : 'Сколько выпито'; }
  if (k === 'layer') return X.isSat() ? 'Вернуть неон' : 'Снимок вместо неона';
  if (k === 'plan') { const n = Object.keys(st.plan || {}).length; return n ? `${n} в плане` : 'По дням'; }
  return TILES.find(t => t[0] === k)[2];
}
function balances() {
  const bal = Object.fromEntries(X.CREW.map(n => [n, 0]));
  for (const e of Object.values(X.getState().kassa || {})) {
    bal[e.by] = (bal[e.by] || 0) + e.amt;
    for (const n of e.split) bal[n] = (bal[n] || 0) - e.amt / e.split.length;
  }
  return bal;
}
function showMenu() {
  const f = fresh(), s = seen();
  X.panel(`<h2>Меню</h2><div class="tiles">${TILES.map(([k, t]) =>
    `<button data-k="${k}" class="${isNew(k, f, s) ? 'new' : ''}"><b>${k === 'layer' && X.isSat() ? 'Неон' : t}</b><small>${live(k)}</small></button>`).join('')}</div>`, 'menu');
  X.$('#panelBody').onclick = e => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
    markSeen(k); badge();
    if (k === 'layer') { X.toggleLayer(); X.$('#panel').hidden = true; return X.toast(X.isSat() ? 'Включён спутник' : 'Снова неон'); }
    if (k === 'near') { X.$('#panel').hidden = true; return X.openFind(); }
    ({ plan: X.showPlan, tips: X.showTips, kassa: showKassa, here: showHere, wheel: showWheel, missions: showMissions, phrases: showPhrases, drinks: showDrinks, paper: showPaper, locked: showLocked })[k]();
  };
}
const back = '<button class="back" data-back>← Меню</button>';
function backHandler(extra) {
  X.$('#panelBody').onclick = e => { if (e.target.closest('[data-back]')) return showMenu(); extra?.(e); };
}

// ── Раздел для своих: лежит зашифрованным, пароль знает банда. Исходник вне репозитория.
const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const normPass = p => p.normalize('NFC').toLowerCase().replaceAll('ё', 'е').replace(/[^a-zа-я0-9]/g, '');
async function unlock(pass) {
  const res = await fetch('./locked.json?v=25'); if (!res.ok) throw new Error('net');
  const f = await res.json(), sub = crypto.subtle;
  const base = await sub.importKey('raw', new TextEncoder().encode(normPass(pass)), 'PBKDF2', false, ['deriveKey']);
  const key = await sub.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(f.salt), iterations: f.iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const code = await sub.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, key, unb64(f.data)); // чужой пароль здесь падает с OperationError
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  try { const mod = await import(url); mod.init({ X, back, backHandler, bigPhrase, put, key, ready: () => !!onState.started }); return mod; } finally { URL.revokeObjectURL(url); }
}
let secretMod = null;
async function showLocked() {
  const open = () => secretMod.show();
  if (secretMod) return open();
  X.panel(`${back}<h2>Для своих</h2><form class="lock"><label>Пароль банды
    <input name="p" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="lockMsg" required></label>
    <button>Открыть</button><p id="lockMsg" role="status"></p></form>`, 'locked');
  backHandler();
  const form = X.$('.lock'), msg = X.$('#lockMsg');
  const attempt = async pass => {
    msg.textContent = 'Открываю…';
    try { secretMod = await unlock(pass); localStorage.setItem('tush-key', pass); if (form.isConnected && !X.$('#panel').hidden) open(); }
    catch (e) {
      if (e.name === 'OperationError') { localStorage.removeItem('tush-key'); msg.textContent = 'Пароль не подошёл. Проверь и введи ещё раз'; form.p.setAttribute('aria-invalid', 'true'); form.p.focus(); }
      else msg.textContent = 'Не загрузилось. Проверь интернет и попробуй ещё раз';
    }
  };
  form.onsubmit = e => { e.preventDefault(); attempt(form.p.value); };
  const saved = localStorage.getItem('tush-key'); if (saved) attempt(saved);
}

// ── Касса: кто платил, сколько, на кого делим; в конце — минимум переводов
function showKassa() {
  const st = X.getState(), me = X.getMe(), list = Object.entries(st.kassa || {}).sort((a, b) => b[1].t - a[1].t);
  const bal = Object.fromEntries(X.CREW.map(n => [n, 0]));
  let total = 0;
  for (const [, e] of list) {
    total += e.amt; bal[e.by] = (bal[e.by] || 0) + e.amt;
    for (const n of e.split) bal[n] = (bal[n] || 0) - e.amt / e.split.length;
  }
  // Должники платят кредиторам, начиная с самых крупных сумм.
  const debt = Object.entries(bal).filter(([, v]) => v < -1).map(([n, v]) => [n, -v]).sort((a, b) => b[1] - a[1]);
  const cred = Object.entries(bal).filter(([, v]) => v > 1).sort((a, b) => b[1] - a[1]);
  const moves = [];
  for (const d of debt) for (const c of cred) {
    const x = Math.min(d[1], c[1]); if (x < 1) continue;
    moves.push(`<li><b>${X.esc(d[0])}</b> → <b>${X.esc(c[0])}</b><span>${baht(x)}</span></li>`); d[1] -= x; c[1] -= x;
  }
  X.panel(`${back}<h2>Касса</h2><p class="hint">Всего потрачено ${baht(total)}</p>
    <form class="add kassa-form">
      <div class="two"><label>Кто платил<select name="by">${X.CREW.map(n => `<option ${n === me ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Сколько, ฿<input name="amt" type="number" inputmode="decimal" min="1" step="any" required></label></div>
      <label>За что<input name="what" maxlength="40" placeholder="Такси, ужин, лодка…"></label>
      <fieldset class="who-split"><legend>Делим на</legend>${X.CREW.map(n =>
        `<label><input type="checkbox" name="s" value="${n}" checked><span>${n}</span></label>`).join('')}</fieldset>
      <button class="go">Записать</button>
    </form>
    ${moves.length ? `<h3 class="sub">Кто кому переводит</h3><ul class="moves">${moves.join('')}</ul>` : list.length ? '<p class="sub">Все в расчёте</p>' : ''}
    ${list.length ? `<h3 class="sub">Траты</h3><ul class="spent">${list.map(([id, e]) =>
      `<li><div><b>${X.esc(e.what || 'Без названия')}</b><small>${X.esc(e.by)} · на ${e.split.length === X.CREW.length ? 'всех' : e.split.map(X.esc).join(', ')} · ${ago(e.t)}</small></div>
       <span>${baht(e.amt)}</span><button data-del="${id}" aria-label="Удалить трату">✕</button></li>`).join('')}</ul>` : ''}`, 'kassa');
  const f = X.$('.kassa-form');
  f.onsubmit = e => {
    e.preventDefault();
    const split = [...f.querySelectorAll('[name=s]:checked')].map(i => i.value), amt = +f.amt.value;
    if (!split.length || !(amt > 0)) return;
    put(['kassa', uid()], { by: f.by.value, amt, what: f.what.value.trim(), split, t: Date.now() });
    X.toast(`Трата записана: ${baht(amt)}`);
  };
  backHandler(e => { const id = e.target.closest('[data-del]')?.dataset.del;
    if (!id) return; const was = X.getState().kassa[id];
    put(['kassa', id], undefined); X.toast(`Трата «${was.what || 'без названия'}» удалена`, () => put(['kassa', id], was)); });
}

// ── Мы здесь: точки банды на карте
const mates = L.layerGroup();
const FRESH = 12 * 3600e3; // старше 12 часов не показываем
function drawMates() {
  mates.clearLayers();
  const me = X.getMe();
  for (const [n, h] of Object.entries(X.getState().here || {})) {
    if (!h?.ll || Date.now() - h.t > FRESH) continue;
    L.marker(h.ll, { zIndexOffset: 950, title: `${n}, ${ago(h.t)}`, icon: L.divIcon({ className: '', iconSize: [40, 40], iconAnchor: [20, 20],
      html: `<div class="mate ${n === me ? 'self' : ''}"><b>${X.esc(n[0])}</b><span>${X.esc(n)} · ${ago(h.t)}</span></div>` }) }).addTo(mates);
  }
}
let watch = null, lastSent = 0;
function send(pos) {
  if (Date.now() - lastSent < 30000) return; // не чаще раза в 30 секунд
  lastSent = Date.now();
  const ll = [+pos.coords.latitude.toFixed(5), +pos.coords.longitude.toFixed(5)];
  put(['here', X.getMe()], { ll, t: Date.now() });
  addTrail(ll);
}
function startLive() {
  if (!navigator.geolocation || watch !== null) return;
  watch = navigator.geolocation.watchPosition(send, () => {}, { enableHighAccuracy: true, maximumAge: 20000 });
}
function stopLive() { if (watch !== null) navigator.geolocation.clearWatch(watch); watch = null; }
function showHere() {
  const st = X.getState(), me = X.getMe(), live = localStorage.getItem('tush-live') === '1';
  X.panel(`${back}<h2>Мы здесь</h2><p class="hint">Видно, пока сайт открыт у того, кто делится</p>
    <label class="switch"><input type="checkbox" id="liveSw" ${live ? 'checked' : ''}><span>Показывать меня банде</span></label>
    <button class="go wide" id="onceBtn">Отметиться один раз</button>
    <ul class="mates-list">${X.CREW.map(n => { const h = st.here?.[n], fresh = h && Date.now() - h.t < FRESH;
      return `<li><b>${X.esc(n)}${n === me ? ' (ты)' : ''}</b><span>${fresh ? ago(h.t) : 'не делится'}</span>${fresh ? `<button data-show="${n}">На карте</button>` : ''}</li>`; }).join('')}</ul>
    ${st.here?.[me] ? '<button class="link" id="hideMe">Убрать мою точку</button>' : ''}`, 'here');
  X.$('#liveSw').onchange = e => {
    localStorage.setItem('tush-live', e.target.checked ? '1' : '0');
    if (e.target.checked) { lastSent = 0; startLive(); } else { stopLive(); put(['here', me], undefined); }
  };
  X.$('#onceBtn').onclick = () => navigator.geolocation?.getCurrentPosition(p => { lastSent = 0; send(p); X.$('#onceBtn').textContent = 'Отметился ✓'; X.toast('Банда видит тебя на карте'); },
    () => X.toast('Разреши геопозицию в настройках браузера'), { enableHighAccuracy: true, timeout: 10000 });
  backHandler(e => {
    if (e.target.id === 'hideMe') { localStorage.setItem('tush-live', '0'); stopLive(); put(['here', me], undefined); }
    const n = e.target.closest('[data-show]')?.dataset.show;
    if (n) { X.$('#panel').hidden = true; X.map.setView(st.here[n].ll, 17); }
  });
}

// ── Разговорник: тап по фразе — показать крупно собеседнику
const PHRASES = [
  ['Базовое', [['Здравствуйте', 'สวัสดีครับ', 'сауатди кхрап'], ['Спасибо', 'ขอบคุณครับ', 'кхоп кхун кхрап'],
    ['Я не понимаю', 'ไม่เข้าใจครับ', 'май кхау джай кхрап'], ['Сколько стоит?', 'ราคาเท่าไหร่ครับ', 'ракха тхау рай кхрап'],
    ['Дорого. Можно дешевле?', 'แพงไป ลดได้ไหมครับ', 'пхэнг пай, лот дай май кхрап']]],
  ['Еда', [['Не острое, пожалуйста', 'ไม่เผ็ดครับ', 'май пхет кхрап'], ['Чуть-чуть острое', 'เผ็ดนิดหน่อยครับ', 'пхет нит ной кхрап'],
    ['Счёт, пожалуйста', 'เช็คบิลครับ', 'чек бин кхрап'], ['Вода без газа', 'น้ำเปล่าครับ', 'нам плау кхрап'],
    ['Холодное пиво', 'เบียร์เย็นครับ', 'бия йен кхрап'], ['У меня аллергия на арахис', 'ผมแพ้ถั่วลิสงครับ', 'пхом пхэ тхуа лисонг кхрап']]],
  ['Такси', [['Отвезите в отель', 'ไปโรงแรม My Hotel Phuket ซอยราษฎร์อุทิศ 200 ปี 2 ป่าตอง ครับ', 'пай ронгрэм май хотел пхукет, сой ратсадо-утит 200 пи 2, патонг'],
    ['Включите счётчик', 'เปิดมิเตอร์ด้วยครับ', 'пыт митэ дуай кхрап'], ['Остановите здесь', 'จอดตรงนี้ครับ', 'джот тронг ни кхрап']]],
  ['Если плохо', [['Где туалет?', 'ห้องน้ำอยู่ที่ไหนครับ', 'хонг нам ю тхи най кхрап'], ['Где аптека?', 'ร้านขายยาอยู่ที่ไหนครับ', 'ран кхай я ю тхи най кхрап'],
    ['Вызовите скорую!', 'เรียกรถพยาบาลด้วยครับ', 'рияк рот пхаябан дуай кхрап'], ['Помогите!', 'ช่วยด้วยครับ', 'чуай дуай кхрап']]],
];
function showPhrases() {
  X.panel(`${back}<h2>Разговорник</h2><p class="hint">Тапни фразу — покажешь крупно</p>
    ${PHRASES.map(([g, list]) => `<section class="day"><h3>${g}</h3><ul class="phrases">${list.map(([ru, th, tr]) =>
      `<li><button data-th="${X.esc(th)}" data-ru="${X.esc(ru)}"><b>${ru}</b><span lang="th">${th}</span><small>${tr}</small></button></li>`).join('')}</ul></section>`).join('')}`, 'phrases');
  backHandler(e => {
    const b = e.target.closest('[data-th]'); if (b) bigPhrase(b);
  });
}
function bigPhrase(b) {
  const el = document.createElement('div'); el.className = 'show-phrase';
  el.innerHTML = `<p lang="th">${X.esc(b.dataset.th)}</p><small>${X.esc(b.dataset.ru)} · тапни, чтобы закрыть</small>`;
  el.onclick = () => el.remove(); document.body.append(el);
}

// ── Куда сегодня: барабан по местам, где кто-то хочет; если таких нет — по всем местам города
function showWheel() {
  const st = X.getState(), city = X.getCity();
  const here = X.PLACES.filter(p => p.city === city);
  const wanted = here.filter(p => Object.keys(st.votes[p.id] || {}).length);
  const pool = wanted.length >= 3 ? wanted : here;
  X.panel(`${back}<h2>Куда сегодня?</h2><p class="hint">${wanted.length >= 3 ? `Из ${pool.length} мест, где кто-то нажал «Хочу»` : 'Пока мало «Хочу» — крутим по всем местам'}</p>
    <div class="reel"><div class="reel-win"><span id="reelName">???</span></div></div>
    <button class="go wide" id="spin">Крутануть</button><button class="go wide ghost" id="goThere" hidden>Открыть место</button>`, 'wheel');
  let pick = null;
  X.$('#spin').onclick = () => {
    const btn = X.$('#spin'); btn.disabled = true; X.$('#goThere').hidden = true;
    const name = X.$('#reelName'); let i = 0, delay = 40;
    const tick = () => {
      pick = pool[Math.floor(Math.random() * pool.length)];
      name.textContent = pick.name; name.style.color = X.CATS[pick.cat].color;
      name.classList.remove('flick'); void name.offsetWidth; name.classList.add('flick');
      if (++i < 22) { delay *= 1.12; setTimeout(tick, delay); }
      else { name.classList.add('win'); btn.disabled = false; btn.textContent = 'Ещё раз'; X.$('#goThere').hidden = false; }
    };
    name.classList.remove('win'); tick();
  };
  X.$('#goThere').onclick = () => { X.$('#panel').hidden = true; X.map.setView(pick.ll, 16); setTimeout(() => X.openCard(pick.id), 400); };
  backHandler();
}

// ── Миссии и ачивки
const MISSIONS = [
  ['bug', 'Съесть жука на ночном рынке'], ['sunset', 'Встретить закат на мысе Промтеп'], ['beaches', 'Искупаться на трёх разных пляжах'],
  ['bangla4', 'Продержаться на Bangla до 4 утра'], ['buddha', 'Добраться до Большого Будды'], ['coco', 'Выпить коктейль прямо из кокоса'],
  ['tuk', 'Прокатиться на тук-туке'], ['haggle', 'Сторговаться на рынке вдвое'], ['spicy', 'Съесть острое блюдо и не запить'],
  ['muay', 'Сходить на тайский бокс'], ['massage', 'Пережить тайский массаж'], ['fish', 'Поймать рыбу'],
  ['durian', 'Попробовать дуриан'], ['thai', 'Сказать «кхоп кхун кхрап» продавцу'], ['gang', 'Общее фото всей банды'],
];
const RANKS = [[0, 'Новичок'], [3, 'Турист'], [7, 'Местный'], [11, 'Легенда Пхукета']];
const rank = n => RANKS.filter(([k]) => n >= k).at(-1)[1];
function showMissions() {
  const st = X.getState(), me = X.getMe(), done = st.missions || {};
  const score = X.CREW.map(n => [n, MISSIONS.filter(([id]) => done[id]?.[n]).length]).sort((a, b) => b[1] - a[1]);
  const sec = secretOf(me), secDone = st.secret?.[today()]?.[me], open = revealed();
  X.panel(`${back}<h2>Миссии</h2><p class="hint">Отмечай, что сделал. Ты: ${rank(score.find(s => s[0] === me)?.[1] || 0)}</p>
    <section class="secret"><h3>Тайная миссия на сегодня</h3><p>${X.esc(sec)}</p>
      <small>Видишь только ты. Задания всей банды вскроются после 21:00</small>
      <button class="go wide ${secDone ? 'ghost' : ''}" data-sec>${secDone ? 'Выполнено ✓' : 'Выполнил'}</button></section>
    ${open ? `<h3 class="sub">Вскрытие</h3><ul class="spent">${X.CREW.filter(n => n !== me).map(n =>
      `<li><div><b>${X.esc(n)} ${st.secret?.[today()]?.[n] ? '✓' : '✗'}</b><small>${X.esc(secretOf(n))}</small></div></li>`).join('')}</ul>` : ''}
    <ol class="board">${score.map(([n, k], i) => `<li class="${n === me ? 'me' : ''}"><span>${i + 1}</span><b>${X.esc(n)}</b><small>${rank(k)}</small><em>${k}/${MISSIONS.length}</em></li>`).join('')}</ol>
    <ul class="missions">${MISSIONS.map(([id, t]) => { const who = Object.keys(done[id] || {}), mine = who.includes(me);
      return `<li><button data-m="${id}" aria-pressed="${mine}"><i>${mine ? '✓' : ''}</i><span>${t}${who.length ? `<small>${who.map(X.esc).join(', ')}</small>` : ''}</span></button></li>`; }).join('')}</ul>`, 'missions');
  backHandler(e => {
    if (e.target.closest('[data-sec]')) { put(['secret', today(), me], secDone ? undefined : Date.now());
      return X.toast(secDone ? 'Отметка снята' : 'Тайная миссия выполнена. Тссс', null, !secDone); }
    const id = e.target.closest('[data-m]')?.dataset.m;
    if (!id) return; const off = done[id]?.[me];
    put(['missions', id, me], off ? undefined : Date.now()); X.toast(off ? 'Отметка снята' : 'Миссия выполнена', null, !off); });
}

// ── Карточка места: «Был здесь» и фото
export function cardExtras(p) {
  const st = X.getState(), me = X.getMe(), been = Object.keys(st.been?.[p.id] || {}), ph = Object.entries(st.photos?.[p.id] || {});
  return `<div class="been-row">
      <button class="been-btn" aria-pressed="${been.includes(me)}">${been.includes(me) ? 'Был здесь ✓' : 'Был здесь'}</button>
      <label class="ph-add">+ Фото<input type="file" accept="image/*" hidden></label>
      ${been.length ? `<small>Были: ${been.map(X.esc).join(', ')}</small>` : ''}
    </div>
    ${ph.length ? `<div class="photos">${ph.sort((a, b) => a[1].t - b[1].t).map(([id, m]) => `<button data-ph="${id}" data-by="${X.esc(m.by)}" aria-label="Фото от ${X.esc(m.by)}"></button>`).join('')}</div>` : ''}`;
}
export function bindCardExtras(card, p) {
  const me = X.getMe(), st = X.getState();
  card.querySelector('.been-btn').onclick = () => { const off = st.been?.[p.id]?.[me];
    put(['been', p.id, me], off ? undefined : Date.now()); X.toast(off ? 'Отметка снята' : 'Отмечено: ты здесь был'); };
  card.querySelector('.ph-add input').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const lbl = card.querySelector('.ph-add'); lbl.firstChild.textContent = 'Загружаю…';
    try {
      const img = await shrink(f), id = 'ph_' + uid();
      await savePhoto(id, img);
      await put(['photos', p.id, id], { by: me, t: Date.now() });
      X.toast('Фото добавлено');
    } catch (err) { X.toast('Фото не загрузилось: ' + err.message); lbl.firstChild.textContent = '+ Фото'; }
  };
  card.querySelectorAll('[data-ph]').forEach(async b => {
    const src = photoCache[b.dataset.ph] ??= await loadPhoto(b.dataset.ph); if (src) b.style.backgroundImage = `url(${src})`;
    b.onclick = () => src && viewPhoto(src, b.dataset.ph, b.dataset.by, p.id);
  });
}
const photoCache = {};
function viewPhoto(src, id, by, placeId) {
  const el = document.createElement('div'); el.className = 'show-photo';
  el.innerHTML = `<img src="${src}" alt="Фото от ${X.esc(by)}"><div><small>Фото: ${X.esc(by)}</small><button class="del">Удалить</button></div>`;
  el.onclick = e => {
    if (e.target.closest('.del')) {
      const meta = X.getState().photos[placeId][id];
      deletePhoto(id); put(['photos', placeId, id], undefined);
      X.toast('Фото удалено', () => savePhoto(id, src).then(() => put(['photos', placeId, id], meta)));
    }
    el.remove();
  };
  document.body.append(el);
}
// Сжимаем до 1000 px по длинной стороне и JPEG: документ Firestore не больше 1 МБ.
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [.75, .6, .45]) { const d = c.toDataURL('image/jpeg', q); if (d.length < 900000) return d; }
  throw new Error('фото слишком большое');
}

// ── Общий день: местная дата телефона
const today = () => new Date().toLocaleDateString('sv').replaceAll('-', '');
const TRIP0 = new Date(2027, 0, 25); // первый день на Пхукете
const tripDay = () => Math.max(1, Math.floor((Date.now() - TRIP0) / 864e5) + 1);

// ── Счётчик выпитого: общий рейтинг за всю поездку
const DRINKS = [['beer', 'Пиво'], ['cocktail', 'Коктейль'], ['shot', 'Шот'], ['bucket', 'Ведёрко'], ['water', 'Вода']];
const DICON = {"beer": "M6 6h9v14H6zM15 9h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M9 10v6M12 10v6", "cocktail": "M4 4h16l-8 9zM12 13v7M8 20h8", "shot": "M6 5h12l-2 15H8zM7 10h10", "bucket": "M4 8h16l-2 12H6zM7 8a5 5 0 0 1 10 0", "water": "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"};
const dIcon = (k, s = 26) => X.svg(DICON[k], s);
const total = (n, kind) => Object.values(X.getState().drinks?.[n] || {}).reduce((s, d) => s + (kind ? d[kind] || 0 : Object.entries(d).filter(([k]) => k !== 'water').reduce((a, [, v]) => a + v, 0)), 0);
function showDrinks() {
  const st = X.getState(), me = X.getMe(), day = st.drinks?.[me]?.[today()] || {};
  const board = X.CREW.map(n => [n, total(n)]).sort((a, b) => b[1] - a[1]);
  X.panel(`${back}<h2>Счётчик</h2><p class="hint">Тапни, когда выпил. Минус — если промахнулся</p>
    <div class="drinks">${DRINKS.map(([k, t]) => `<div class="drink"><button data-d="${k}" aria-label="Плюс ${t}"><span>${dIcon(k)}</span><b>${t}</b><em>${day[k] || 0}</em></button>
      <button class="minus" data-m="${k}" aria-label="Минус ${t}" ${day[k] ? '' : 'disabled'}>−</button></div>`).join('')}</div>
    <h3 class="sub">Рейтинг за поездку</h3>
    <ol class="board">${board.map(([n, k], i) => `<li class="${n === me ? 'me' : ''}"><span>${i + 1}</span><b>${X.esc(n)}</b>
      <small>${DRINKS.slice(0, 4).map(([d, t]) => total(n, d) ? `${t.toLowerCase()} ${total(n, d)}` : '').filter(Boolean).join(', ')}</small><em>${k}</em></li>`).join('')}</ol>
    <p class="hint small">Вода в рейтинг не идёт, но за неё уважение: ${board.map(([n]) => `${X.esc(n)} ${total(n, 'water')}`).join(' · ')}</p>`, 'drinks');
  backHandler(e => {
    const plus = e.target.closest('[data-d]')?.dataset.d, minus = e.target.closest('[data-m]')?.dataset.m, k = plus || minus;
    if (!k) return; const v = (day[k] || 0) + (plus ? 1 : -1);
    put(['drinks', me, today(), k], v > 0 ? v : undefined);
    if (plus) { e.target.closest('.drink').classList.remove('bump'); void e.target.offsetWidth; e.target.closest('.drink').classList.add('bump'); navigator.vibrate?.(15); }
  });
}

// ── Пройденный путь: точки «Мы здесь», раз в 40 м. Хранятся отдельными документами, чтобы не раздувать общий.
const trails = L.layerGroup(), COLORS = ['#FF2E88', '#19E3C4', '#FFE14D', '#FF8A1F', '#B98CFF'];
const trailId = (n, d = today()) => `ph_trl${X.CREW.indexOf(n)}d${d}`;
let myTrail = null, trailData = {};
async function loadTrails() {
  await Promise.all(X.CREW.map(async n => { const s = await loadPhoto(trailId(n)).catch(() => null); trailData[n] = s ? JSON.parse(s) : []; }));
  if (myTrail === null) myTrail = trailData[X.getMe()] || [];
  drawTrails();
}
function addTrail(ll) {
  if (myTrail === null) return;
  const last = myTrail.at(-1);
  if (last && X.map.distance(last, ll) < 40) return;
  myTrail.push(ll); trailData[X.getMe()] = myTrail;
  savePhoto(trailId(X.getMe()), JSON.stringify(myTrail)).catch(() => {});
  drawTrails();
}
const km = pts => pts.reduce((s, p, i) => i ? s + X.map.distance(pts[i - 1], p) : 0, 0) / 1000;
function drawTrails() {
  trails.clearLayers();
  X.CREW.forEach((n, i) => { const pts = trailData[n]; if (!pts || pts.length < 2) return;
    L.polyline(pts, { color: COLORS[i], weight: 10, opacity: .18, interactive: false }).addTo(trails);
    L.polyline(pts, { color: COLORS[i], weight: 3, opacity: .85, dashArray: '2 7', lineCap: 'round', interactive: false })
      .bindTooltip(`${n}: ${km(pts).toFixed(1)} км сегодня`, { sticky: true }).addTo(trails); });
}

// ── Тайные миссии: каждому по одной в день, у всех разные. Раздаются детерминированно по дате.
const SECRETS = [
  'Убедить компанию иностранцев, что вы русский бойз-бэнд, и раздать автографы',
  'Получить в баре бесплатный шот, ничего не заказывая',
  'Выпить шот без рук на спор с барменом',
  'Сфоткаться с людьми из 5 разных стран за вечер',
  'Выдать себя иностранцу за кого-то другого и продержаться 15 минут',
  'Заказать на всю банду самый мерзкий шот без спроса',
  'Сделать тату хной там, где придётся объяснять дома',
  'Уговорить ледибоя-зазывалу на медленный танец или фото у неё на руках',
  'Прыгнуть в бассейн в одежде',
  'Сыграть в бильярд на шот с незнакомцем и выиграть',
  'Весь вечер называть Егиша «шеф» и добиться, чтобы официант тоже так его назвал',
  'Незаметно сделать с каждым из банды фото, где у него дурацкое лицо',
  'Убедить кого-то из банды в тайском законе, которого не существует, и чтобы он его соблюдал',
  'Подложить другу нелепую вещь, чтобы он таскал её весь день, не заметив',
  'Весь ужин повторять последнее слово за одним человеком. Заметит до десерта — провал',
  'Заставить друга заказать самое странное блюдо в меню — твой выбор',
];
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
function secretOf(n) {
  const order = SECRETS.map((s, i) => [hash(today() + s), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return SECRETS[order[X.CREW.indexOf(n) % order.length]];
}
const revealed = () => new Date().getHours() >= 21;

// ── Газета дня: первая полоса из реальных цифр
async function showPaper() {
  const st = X.getState(), d = today(), me = X.getMe();
  const drunk = n => Object.entries(st.drinks?.[n]?.[d] || {}).filter(([k]) => k !== 'water').reduce((s, [, v]) => s + v, 0);
  const shots = n => st.drinks?.[n]?.[d]?.shot || 0;
  const lead = [...X.CREW].sort((a, b) => shots(b) - shots(a) || drunk(b) - drunk(a))[0];
  const sumDrunk = X.CREW.reduce((s, n) => s + drunk(n), 0), sumKm = X.CREW.reduce((s, n) => s + km(trailData[n] || []), 0);
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const been = X.PLACES.filter(p => Object.values(st.been?.[p.id] || {}).some(t => t >= +start));
  const heads = [['Патонг не спал', `Пятеро, ${sumKm.toFixed(1)} км, ${sumDrunk} порций. Свидетели молчат`],
    [`День ${tripDay()}. Без комментариев`, 'Редакция получила материалы, но публиковать их не решилась'],
    ['Полиция Пхукета просит не беспокоиться', 'Ситуация под контролем. Чьим — уточняется'],
    ['Ущерб подсчитывается', `Предварительно: ${sumDrunk} порций и ${been.length} мест`],
    [`Источники: это был ${lead}`, `${lead} от комментариев отказался`],
    ['Пятеро вошли. Пятеро вышли. Почти', 'Подробности — в следующем номере']];
  if (!shots(lead) && !drunk(lead)) heads.splice(4, 1); // «это был …» — только если есть кого обвинить
  const [h, sub] = heads[hash(d) % heads.length];
  const ph = Object.entries(st.photos || {}).flatMap(([pid, m]) => Object.entries(m).map(([id, x]) => ({ id, pid, ...x }))).filter(x => x.t >= +start).sort((a, b) => b.t - a.t)[0];
  X.panel(`${back}<article class="paper">
    <header><b>Тушканчик Таймс</b><small>${new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} · Выпуск №${tripDay()}</small></header>
    <h2>${X.esc(h)}</h2><p class="lead">${X.esc(sub)}</p>
    <figure class="ph">${ph ? `<img alt="Фото дня" id="paperImg"><figcaption>Фото: ${X.esc(ph.by)} · ${X.esc(X.PLACES.find(p => p.id === ph.pid)?.name || '')}</figcaption>` : '<div class="noph">Фото дня нет. Редакция ждёт снимки через «+ Фото» в карточке места</div>'}</figure>
    <div class="cols">
      <section><h3>Сводка</h3>${X.CREW.map(n => `<p><b>${X.esc(n)}</b> — ${drunk(n)} порц., ${km(trailData[n] || []).toFixed(1)} км</p>`).join('')}</section>
      <section><h3>Где замечены</h3>${been.length ? been.map(p => `<p>${X.esc(p.name)}</p>`).join('') : '<p>Местонахождение банды не установлено</p>'}</section>
    </div>
    ${revealed() ? `<section class="crime"><h3>Криминальная хроника</h3>${X.CREW.map(n => `<p><b>${X.esc(n)}</b>: ${X.esc(secretOf(n))} — ${st.secret?.[d]?.[n] ? 'выполнено' : 'провалено'}</p>`).join('')}</section>`
      : '<section class="crime"><h3>Криминальная хроника</h3><p>Материалы засекречены до 21:00</p></section>'}
    <p class="fine">Сделай скриншот и кинь в чат</p></article>`, 'paper');
  backHandler();
  if (ph) { const src = await loadPhoto(ph.id); const img = X.$('#paperImg'); if (img && src) img.src = src; }
}
