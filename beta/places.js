import { REVIEWS } from './reviews.js?v=23';
// Места из рилсов «Тушканчики Инстаграма». approx: true — координаты примерные, уточнить.
// shortcut: отзывы (pros/cons) заполнены только где были в комментариях; добрать из Google при поиске точек.
// icon — path для SVG 24×24, обводка currentColor
export const CATS = {
  night: { name: 'Тусовки', color: '#FF2E88', icon: 'M4 4h16l-8 9zM12 13v7M8 20h8M15 7l3-4' },
  food:  { name: 'Еда',     color: '#FF8A1F', icon: 'M5 3v5a3 3 0 0 0 6 0V3M8 3v18M18 21V3c-2.5 1.5-3.5 4.5-3.5 9H18' },
  market:{ name: 'Рынки',   color: '#FFE14D', icon: 'M4 8h16l-1.5 13h-13zM9 8V6a3 3 0 0 1 6 0v2' },
  trip:  { name: 'Экскурсии', color: '#19E3C4', icon: 'M2 15h20l-3 5H5zM12 3v12M12 4l7 9h-7' },
  sight: { name: 'Смотреть',color: '#B98CFF', icon: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
  chill: { name: 'Отходняк',color: '#FF9ED2', icon: 'M12 21V10M12 10C9 6 5 6 3 8M12 10c3-4 7-4 9-2M12 10c-1-4-4-6-7-6M12 10c1-4 4-6 7-6' },
  weed:  { name: 'Кофе-шопы',color: '#7CFF6B', icon: 'M12 21v-6M12 15c-4 0-8-3-9-7 3 0 6 1 9 4 0-4 1-8 0-10 2 2 3 6 0 10 3-3 6-4 9-4-1 4-5 7-9 7' },
  active:{ name: 'Адреналин',color: '#FF5A3C', icon: 'M13 2 4 14h7l-1 8 9-12h-7z' },
  shop:  { name: 'Шмот',    color: '#FFB23F', icon: 'M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z' },
  fish:  { name: 'Рыбалка', color: '#3FE0FF', icon: 'M3 12c3-4 8-5 12-3l4-3v12l-4-3c-4 2-9 1-12-3Zm11-1h.01' },
  life:  { name: 'Быт',     color: '#D8D2FF', icon: 'M12 3v18M3 12h18M7 7h10v10H7z' },
  beach: { name: 'Пляжи',   color: '#4FB8FF', icon: 'M3 12a9 9 0 0 1 18 0zM12 12v8M12 20h5' },
};
// Где живём: My Hotel, координаты из OpenStreetMap (Nominatim).
export const BASE = { city: 'phuket', name: 'База: My Hotel Phuket', ll: [7.89637, 98.29850] };
const WEED = 'Закон 2026: продают только по тайскому медрецепту PT 33 (оформляют в клинике по паспорту). Не курить на улице, не вывозить из страны.';
export const svg = (d, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export const PLACES = [
  // ── Пхукет
  { id: 'bangla', city: 'phuket', cat: 'night', name: 'Bangla Road', ll: [7.8936, 98.29656], reel: 'DeYYNlAyfbK',
    note: 'Главная тусовочная улица Патонга. Ставят новый въезд.' },
  { id: 'boa', city: 'phuket', cat: 'night', name: 'BOA Club', ll: [7.89373, 98.29617], g: '4.5 ★ · 383 отз.', reel: 'DZ2UhZOSLNz',
    note: 'Клуб на Bangla, хаус. Бронь столов: +66 63 109 2999.' },
  { id: 'brisket', city: 'phuket', cat: 'food', name: 'Jonny Brisket', ll: [7.99511, 98.30527], g: '4.6 ★ · 456 отз.', reel: 'DfRH6oKoDIo',
    note: 'Техасский брискет 16 часов копчения, рибай 2600 ฿. 15 Lagoon Rd, Банг Тао.' },
  { id: 'chillva', city: 'phuket', cat: 'market', name: 'Chillva Market', ll: [7.90734, 98.37348], reel: 'Dede3oXonFN', approx: true,
    note: 'Молодёжный рынок в цветных контейнерах: уличная еда, шмот.' },
  { id: 'naka', city: 'phuket', cat: 'market', name: 'Naka Weekend Market', ll: [7.8616, 98.3667], reel: 'Dede3oXonFN', approx: true,
    note: 'Большой рынок выходного дня: еда, сувениры, всё подряд.' },
  { id: 'lardyai', city: 'phuket', cat: 'market', name: 'Lard Yai (Старый город)', ll: [7.8850, 98.3890], reel: 'Dede3oXonFN', approx: true,
    note: 'Только по воскресеньям. Пешеходная улица, уличная еда, музыка.' },
  { id: 'bigc', city: 'phuket', cat: 'market', name: 'Big C', ll: [7.89600, 98.36740], g: '4.3 ★ · 6131 отз.', reel: 'DfeSX4phtwh',
    note: 'Сувениры и подарки домой без переплаты.' },
  { id: 'carnival', city: 'phuket', cat: 'sight', name: 'Carnival Magic', ll: [7.95701, 98.28799], reel: 'DfY-cnuI5kv', approx: true,
    note: 'Парк огней. Пн/ср/сб 17:30–23:30, шоу в 20:30. 2100 ฿, с буфетом 2500 ฿.' },
  { id: 'niramit', city: 'phuket', cat: 'sight', name: 'Сиам Нирамит', ll: [7.93223, 98.37570], g: '4.8 ★ · 13631 отз.', reel: 'DfZBmuST_vg',
    note: 'Большое шоу про историю Таиланда.' },
  { id: 'buddha', city: 'phuket', cat: 'sight', name: 'Большой Будда', ll: [7.8277, 98.3127], reel: 'DfZBmuST_vg',
    note: 'Вид на пол-острова. Плечи и колени закрыть.' },
  { id: 'chalong', city: 'phuket', cat: 'sight', name: 'Ват Чалонг', ll: [7.8469, 98.3367], reel: 'DfZBmuST_vg',
    note: 'Главный храм Пхукета.' },
  { id: 'spa', city: 'phuket', cat: 'chill', name: 'Спа-джунгли (название ?)', ll: [7.9300, 98.3300], reel: 'DeG_CBEIZuo', approx: true,
    note: '20 000 м² джунглей, травяные ванны, куркумовая и ледяная купель. Место на карте условное.',
    pros: 'Атмосфера джунглей, красивые купели', cons: 'Толпы с автобусов после 11:00, массаж в 2 раза дороже, куркума красит одежду, сухое полотенце 250 ฿' },
  { id: 'phiphi', city: 'phuket', cat: 'trip', name: 'Пхи-Пхи', ll: [7.75224, 98.77668], reel: 'DfZBmuST_vg',
    note: 'Морская экскурсия на день. Между морскими поездками — день на пляже.' },
  { id: 'phangnga', city: 'phuket', cat: 'trip', name: 'Залив Пханг-Нга', ll: [8.2747, 98.5013], reel: 'DfZBmuST_vg',
    note: 'Каноэ между скалами, остров Джеймса Бонда.' },
  { id: 'racha', city: 'phuket', cat: 'trip', name: 'Рача и Корал', ll: [7.6060, 98.3660], reel: 'DfZBmuST_vg',
    note: 'Пляжи и снорклинг рядом с Пхукетом.' },
  { id: 'similan', city: 'phuket', cat: 'trip', name: 'Симиланы', ll: [8.6533, 97.6450], reel: 'DfZBmuST_vg',
    note: 'Открыты 15 окт – 15 мая. Лучшая вода в регионе.' },
  { id: 'cheowlan', city: 'phuket', cat: 'trip', name: 'Озеро Чео Лан', ll: [8.9733, 98.8233], reel: 'DfZBmuST_vg',
    note: 'С ночёвкой в домиках на воде.' },
  // ── Пхукет: добавлено из открытых гайдов (без рилса). Координаты по памяти — все approx, сверить по Google Картам.
  // Тусовки
  { id: 'illuzion', city: 'phuket', cat: 'night', name: 'Illuzion', ll: [7.89369, 98.2978], note: 'Самый большой клуб Пхукета прямо на Bangla. Шоу, приезжие диджеи.' },
  { id: 'tiger', city: 'phuket', cat: 'night', name: 'Tiger Complex', ll: [7.89110, 98.30107], g: '3.5 ★ · 717 отз.', note: 'Огромный бар-комплекс на Bangla с живой музыкой, открыт до утра.' },
  { id: 'catch', city: 'phuket', cat: 'night', name: 'Catch Beach Club', ll: [7.98858, 98.28918], note: 'Пляжный клуб в Банг Тао: днём бассейн и коктейли, вечером диджеи.' },
  { id: 'cafedelmar', city: 'phuket', cat: 'night', name: 'Café del Mar Phuket', ll: [7.96209, 98.28432], note: 'Пляжный клуб в Камале, закаты под хаус.' },
  { id: 'baba', city: 'phuket', cat: 'night', name: 'Baba Beach Club', ll: [8.25030, 98.28177], g: '4.7 ★ · 588 отз.', note: 'Стильный бич-клуб на Натае, час к северу от аэропорта. Воскресные вечеринки.' },
  { id: 'kudo', city: 'phuket', cat: 'night', name: 'Kudo Beach Club', ll: [7.89499, 98.29529], note: 'Бассейн и шезлонги у пляжа Патонга, днём чилл, вечером тусовка.' },
  { id: 'paradise', city: 'phuket', cat: 'night', name: 'Paradise Beach Party', ll: [7.89105, 98.26515], g: '2.9 ★ · 1004 отз.', note: 'Пляжные «фулмун»-вечеринки к югу от Патонга. Расписание смотреть заранее.' },
  { id: 'ska', city: 'phuket', cat: 'night', name: 'Ska Bar', ll: [7.81383, 98.29828], note: 'Регги-бар на скалах в конце пляжа Ката. Культовое место на закат.' },
  { id: 'simon', city: 'phuket', cat: 'night', name: 'Simon Cabaret', ll: [7.87891, 98.29212], note: 'Знаменитое кабаре-шоу трансвеститов в Патонге.' },
  { id: 'babanest', city: 'phuket', cat: 'night', name: 'Baba Nest (Sri Panwa)', ll: [7.80122, 98.41135], note: 'Руфтоп с видом на 360° на мысе Панва. Бронь на закат обязательна.' },
  { id: 'timber', city: 'phuket', cat: 'night', name: 'Timber Hut', ll: [7.88762, 98.38758], note: 'Бар с живыми кавер-бандами в Пхукет-тауне, туда ходят местные.' },
  // Кофе-шопы
  { id: 'lokal', city: 'phuket', cat: 'weed', name: 'Lokal Apothecary', ll: [7.89427, 98.29835], g: '4.9 ★ · 329 отз.', note: '180 Rat-U-Thit Rd, Патонг. 10:00–00:00. ' + WEED },
  { id: 'wonka', city: 'phuket', cat: 'weed', name: 'Weedly Wonka', ll: [7.89326, 98.29829], note: '22 Bangla Road, 13:00–03:00. ' + WEED },
  { id: 'puff', city: 'phuket', cat: 'weed', name: 'Puff Puff', ll: [7.8933, 98.2975], approx: true, note: '54/9 Bangla Road, дизайнерский шоп. ' + WEED },
  { id: 'phkcannabis', city: 'phuket', cat: 'weed', name: 'Phuket Cannabis', ll: [7.88868, 98.30343], note: 'Рядом с Bangla, 08:00–02:00, большой выбор. ' + WEED },
  { id: 'greenspot', city: 'phuket', cat: 'weed', name: 'The Green Spot', ll: [7.88545, 98.29669], g: '5.0 ★ · 972 отз.', note: 'Soi Sai Kor, 09:00–03:00. ' + WEED },
  // Еда
  { id: 'onechun', city: 'phuket', cat: 'food', name: 'One Chun', ll: [7.88578, 98.39069], note: 'Южнотайская кухня в Старом городе, отмечен гидом Мишлен. Карри с крабом.' },
  { id: 'raya', city: 'phuket', cat: 'food', name: 'Raya', ll: [7.88593, 98.3909], note: 'Старый особняк, легендарное жёлтое карри с крабом.' },
  { id: 'meetonpoe', city: 'phuket', cat: 'food', name: 'Mee Ton Poe', ll: [7.88007, 98.39215], note: 'Хоккиенская лапша у часовой башни, с 1946 года. Дёшево.' },
  { id: 'tukab', city: 'phuket', cat: 'food', name: 'Tu Kab Khao', ll: [7.88369, 98.3882], note: 'Пхукетская кухня в колониальном доме на Phang Nga Rd.' },
  { id: 'kopitiam', city: 'phuket', cat: 'food', name: 'Kopitiam by Wilai', ll: [7.88478, 98.38808], note: 'Кафе в стиле старого Пхукета, лапша и местные завтраки.' },
  { id: 'kaneang', city: 'phuket', cat: 'food', name: 'Kan Eang @ Pier', ll: [7.82012, 98.34418], g: '4.5 ★ · 5170 отз.', note: 'Морепродукты на берегу у пирса Чалонг.' },
  { id: 'threemonkeys', city: 'phuket', cat: 'food', name: 'Three Monkeys', ll: [7.87630, 98.35159], g: '4.5 ★ · 16593 отз.', note: 'Ресторан на деревьях в джунглях Катху. Ехать вечером, на фото огни.' },
  { id: 'bampot', city: 'phuket', cat: 'food', name: 'Mrs B Bar & Table', ll: [7.9962, 98.3012], approx: true, note: 'Европейская кухня и стейки в Чернгталай.' },
  { id: 'momtri', city: 'phuket', cat: 'food', name: "Mom Tri's Kitchen", ll: [7.80992, 98.29718], note: 'Ресторан на скале над Ката Ной, вид на закат.' },
  { id: 'padthaishop', city: 'phuket', cat: 'food', name: 'Pad Thai Shop', ll: [7.83155, 98.30007], note: 'Простая кафешка в Кароне, известна супом с говядиной и пад-таем.' },
  { id: 'hardrock', city: 'phuket', cat: 'food', name: 'Hard Rock Cafe Phuket', ll: [7.88708, 98.29436], note: 'Бургеры и рок у пляжа Патонга.' },
  // Рынки и шопинг
  { id: 'banzaan', city: 'phuket', cat: 'market', name: 'Banzaan Fresh Market', ll: [7.89135, 98.3015], note: 'Рынок в Патонге: покупаешь морепродукты внизу, на втором этаже готовят.' },
  { id: 'malin', city: 'phuket', cat: 'market', name: 'Malin Plaza', ll: [7.8822, 98.29259], note: 'Вечерний фуд-рынок у южного края Патонга.' },
  { id: 'jungceylon', city: 'phuket', cat: 'market', name: 'Jungceylon', ll: [7.89114, 98.29981], note: 'Главный ТЦ Патонга, кондиционер и всё подряд.' },
  { id: 'floresta', city: 'phuket', cat: 'market', name: 'Central Phuket Floresta', ll: [7.88984, 98.36639], note: 'Самый большой ТЦ острова, внутри аквариум Aquaria.' },
  // Адреналин
  { id: 'banglaboxing', city: 'phuket', cat: 'active', name: 'Bangla Boxing Stadium', ll: [7.89148, 98.30114], note: 'Бои муай-тай несколько вечеров в неделю, рядом с Bangla.' },
  { id: 'tigermt', city: 'phuket', cat: 'active', name: 'Tiger Muay Thai', ll: [7.85641, 98.34352], note: 'Известный лагерь муай-тай в Чалонге, есть разовые тренировки.' },
  { id: 'shooting', city: 'phuket', cat: 'active', name: 'Phuket Shooting Range', ll: [7.90955, 98.32991], g: '3.7 ★ · 400 отз.', note: 'Тир с боевым оружием. Пакеты от пистолета до дробовика.' },
  { id: 'kart', city: 'phuket', cat: 'active', name: 'Patong Go-Kart Speedway', ll: [7.90678, 98.32946], g: '4.2 ★ · 1168 отз.', note: 'Картинг на холме между Патонгом и Катху. Гонки на время.' },
  { id: 'hanuman', city: 'phuket', cat: 'active', name: 'Hanuman World', ll: [7.87642, 98.35114], g: '4.7 ★ · 10474 отз.', note: 'Зиплайны и верёвочный парк в джунглях.' },
  { id: 'andamanda', city: 'phuket', cat: 'active', name: 'Andamanda Water Park', ll: [7.90256, 98.36326], note: 'Большой аквапарк с горками, на целый день.' },
  { id: 'bluetree', city: 'phuket', cat: 'active', name: 'Blue Tree', ll: [7.98982, 98.31991], note: 'Лагуна с горками, вейкборд и скалодром.' },
  { id: 'atv', city: 'phuket', cat: 'active', name: 'ATV на холмах Каты', ll: [7.8252, 98.3152], approx: true, note: 'Квадроциклы по грязи и джунглям, туры по 1–2 часа.' },
  { id: 'surfhouse', city: 'phuket', cat: 'active', name: 'Surf House Kata', ll: [7.81663, 98.29966], g: '4.3 ★ · 651 отз.', note: 'Искусственная волна для флоубординга у пляжа Ката, вечером бар.' },
  { id: 'chalongpier', city: 'phuket', cat: 'active', name: 'Дайвинг с пирса Чалонг', ll: [7.8162, 98.3642], approx: true, note: 'Отсюда уходят дайв-лодки на Рачу и Шарк-Пойнт.' },
  // Пляжи
  { id: 'freedom', city: 'phuket', cat: 'beach', name: 'Freedom Beach', ll: [7.87483, 98.27556], note: 'Дикий пляж к югу от Патонга, лучше всего на лодке-такси.' },
  { id: 'katanoi', city: 'phuket', cat: 'beach', name: 'Ката Ной', ll: [7.80745, 98.30049], note: 'Маленький тихий пляж, сёрф в сезон дождей.' },
  { id: 'naiharn', city: 'phuket', cat: 'beach', name: 'Най Харн', ll: [7.77679, 98.30577], note: 'Один из самых красивых пляжей юга, меньше толп.' },
  { id: 'banana', city: 'phuket', cat: 'beach', name: 'Banana Beach', ll: [8.04191, 98.27643], note: 'Спрятанный пляж на севере, спуск по тропе с дороги.' },
  { id: 'kata', city: 'phuket', cat: 'beach', name: 'Ката', ll: [7.82564, 98.29675], note: 'Широкий пляж с сёрфом в сезон дождей и барами на закат.' },
  { id: 'karon', city: 'phuket', cat: 'beach', name: 'Карон', ll: [7.84752, 98.29811], note: 'Длинный пляж с «поющим» песком, спокойнее Патонга.' },
  { id: 'surin', city: 'phuket', cat: 'beach', name: 'Сурин', ll: [7.97604, 98.27836], note: 'Чистый пляж с богатыми виллами вокруг.' },
  { id: 'maikhao', city: 'phuket', cat: 'beach', name: 'Май Кхао (самолёты над головой)', ll: [8.12557, 98.30803], note: 'Самолёты садятся прямо над пляжем. Смотреть расписание прилётов.' },
  // Отходняк
  { id: 'letsrelax', city: 'phuket', cat: 'chill', name: "Let's Relax Spa", ll: [7.89248, 98.30168], note: 'Сетевой спа с нормальным массажем после ночи на Bangla.' },
  { id: 'bangpae', city: 'phuket', cat: 'chill', name: 'Водопад Банг Пэ', ll: [8.03928, 98.39130], note: 'Водопад в нацпарке Кхао Пра Тхэу, купаться можно.' },
  // Смотреть
  { id: 'promthep', city: 'phuket', cat: 'sight', name: 'Мыс Промтеп', ll: [7.76169, 98.30580], g: '4.7 ★ · 19312 отз.', note: 'Главная точка заката на Пхукете. Приезжать за час.' },
  { id: 'karonview', city: 'phuket', cat: 'sight', name: 'Смотровая трёх пляжей', ll: [7.79732, 98.30215], g: '4.6 ★ · 15035 отз.', note: 'Видно Кату Ной, Кату и Карон сразу.' },
  { id: 'monkeyhill', city: 'phuket', cat: 'sight', name: 'Monkey Hill', ll: [7.89674, 98.39500], g: '4.4 ★ · 3676 отз.', note: 'Холм с сотнями обезьян и видом на город. Еду не доставать.' },
  { id: 'fantasea', city: 'phuket', cat: 'sight', name: 'Phuket FantaSea', ll: [7.95674, 98.28608], note: 'Тематический парк и шоу со слонами в Камале.' },
  { id: 'romanee', city: 'phuket', cat: 'sight', name: 'Soi Romanee', ll: [7.88517, 98.38911], note: 'Самая фотогеничная улочка Старого города, цветные дома.' },
  { id: 'elephant', city: 'phuket', cat: 'sight', name: 'Phuket Elephant Sanctuary', ll: [8.02070, 98.39844], g: '4.8 ★ · 3458 отз.', note: 'Заповедник для спасённых слонов, без катаний. Бронь заранее.' },
  // Экскурсии
  { id: 'khai', city: 'phuket', cat: 'trip', name: 'Острова Кхай', ll: [7.89118, 98.51546], g: '4.5 ★ · 1351 отз.', note: 'Полдня на катере: снорклинг и белый песок, близко и дёшево.' },
  { id: 'railay', city: 'phuket', cat: 'trip', name: 'Рейли (Краби)', ll: [8.01171, 98.83778], g: '4.4 ★ · 5210 отз.', note: 'Скалы и пляжи, куда только по воде. Можно на день.' },
  { id: 'kohyao', city: 'phuket', cat: 'trip', name: 'Ко Яо Ной', ll: [8.11730, 98.59320], note: 'Тихий остров в заливе Пханг-Нга, байк и виды на скалы.' },

  // ── Патонг вокруг базы и соседние городки. Всё approx — сверить в Google Картах.
  // Быт
  { id: 'patonghosp', city: 'phuket', cat: 'life', name: 'Patong Hospital', ll: [7.89588, 98.30144], note: 'Государственная больница Патонга, рядом с базой. Для серьёзного — частные в Пхукет-тауне.' },
  { id: 'siriroj', city: 'phuket', cat: 'life', name: 'Bangkok Hospital Siriroj', ll: [7.89784, 98.36735], note: 'Крупная частная больница с англоговорящими врачами. Держать страховку под рукой.' },
  { id: 'boots', city: 'phuket', cat: 'life', name: 'Аптека Boots (Jungceylon)', ll: [7.89165, 98.30041], note: 'Сетевая аптека в ТЦ. Аптеки поменьше есть на каждом углу.' },
  { id: 'police', city: 'phuket', cat: 'life', name: 'Туристическая полиция Патонга', ll: [7.8952, 98.2947], approx: true, note: 'Будка на пляжной дороге. Телефон туристической полиции: 1155.' },
  { id: 'exchange', city: 'phuket', cat: 'life', name: 'Обменники на Rat-U-Thit', ll: [7.8945, 98.2995], approx: true, note: 'Обменников много, курс разный — сравнить 2–3 рядом. В аэропорту курс хуже.' },
  { id: 'bikes', city: 'phuket', cat: 'life', name: 'Аренда байков у базы', ll: [7.8975, 98.3010], approx: true, note: 'Прокаты на Rat-U-Thit 200 Pi: ~250–300 ฿/день. Нужны права категории A, иначе страховка не покроет.' },
  { id: 'songthaew', city: 'phuket', cat: 'life', name: 'Сонгтэо в Пхукет-таун', ll: [7.8925, 98.2955], approx: true, note: 'Синий автобус-пикап до Старого города, ходит днём, дёшево. Вечером только такси/Grab.' },
  // Ночь Патонга
  { id: 'hollywood', city: 'phuket', cat: 'night', name: 'Hollywood Phuket', ll: [7.89384, 98.296], note: 'Клуб на Bangla с шоу и тайской публикой.' },
  { id: 'seadragon', city: 'phuket', cat: 'night', name: 'Soi Sea Dragon', ll: [7.89415, 98.29688], note: 'Переулок баров прямо от Bangla, громко до утра.' },
  // Еда Патонга
  { id: 'no6', city: 'phuket', cat: 'food', name: 'No.6 Restaurant', ll: [7.89390, 98.29843], g: '4.3 ★ · 5844 отз.', note: 'Дешёвая тайская классика, очередь вечером. Хорошо на каждый день.' },
  { id: 'savoey', city: 'phuket', cat: 'food', name: 'Savoey Seafood', ll: [7.89450, 98.29574], g: '4.0 ★ · 4664 отз.', note: 'Морепродукты на развес у пляжа. Цену спрашивать до заказа.' },
  { id: 'kaabgluay', city: 'phuket', cat: 'food', name: 'Kaab Gluay', ll: [7.90269, 98.3083], note: 'Тайское кафе для местных и экспатов, недорого.' },
  { id: 'baanrimpa', city: 'phuket', cat: 'food', name: 'Baan Rim Pa', ll: [7.90736, 98.29668], note: 'Ресторан на скале над морем в Калиме. Один ужин «по-взрослому».' },
  { id: 'joes', city: 'phuket', cat: 'food', name: "Joe's Downstairs", ll: [7.9072, 98.2968], approx: true, note: 'Бар-ресторан на воде, закат и коктейли.' },
  // Карон и Ката
  { id: 'karontemple', city: 'phuket', cat: 'market', name: 'Рынок у храма Карон', ll: [7.84799, 98.29792], note: 'Вечерний рынок еды пару раз в неделю, дни уточнить.' },
  { id: 'boathouse', city: 'phuket', cat: 'food', name: 'The Boathouse', ll: [7.81436, 98.29906], note: 'Ресторан на пляже Ката, ужин на закате.' },
  // Камала
  { id: 'kamalabeach', city: 'phuket', cat: 'beach', name: 'Камала', ll: [7.94993, 98.28276], note: 'Спокойный пляж, 15 минут на север от Патонга.' },
  { id: 'laemsingh', city: 'phuket', cat: 'beach', name: 'Лаем Синг', ll: [7.96836, 98.27962], note: 'Маленькая бухта между Камалой и Сурином, спуск по лестнице.' },
  // Катху
  { id: 'kathufall', city: 'phuket', cat: 'chill', name: 'Водопад Катху', ll: [7.93442, 98.32305], note: 'Небольшой водопад в лесу, 15 минут от базы. Лучше после дождей.' },
  { id: 'kathushrine', city: 'phuket', cat: 'sight', name: 'Китайский храм Катху', ll: [7.9102, 98.3332], approx: true, note: 'Старейший китайский храм острова, родина Вегетарианского фестиваля.' },
  // Пхукет-таун
  { id: 'khaorang', city: 'phuket', cat: 'sight', name: 'Смотровая Кхао Ранг', ll: [7.89238, 98.38019], note: 'Вид на город и залив, кафе наверху.' },
  { id: 'chinpracha', city: 'phuket', cat: 'sight', name: 'Chinpracha House', ll: [7.88583, 98.384], note: 'Старинный китайско-португальский особняк-музей.' },
  { id: 'dibuk', city: 'phuket', cat: 'night', name: 'Бары на Soi Dibuk', ll: [7.88599, 98.38919], note: 'Спокойные бары Старого города, вечер без Bangla.' },

  // ── Еда: сверено по Google Картам, декабрь 2026
  { id: 'siamthai', city: 'phuket', cat: 'food', name: 'Siam Thai Restaurant', ll: [7.88927, 98.29373], g: '4.7 ★ · 3545 отз.', note: 'Тайская классика в Патонге, открыто до часу ночи — ужин после пляжа.' },
  { id: 'eurothai', city: 'phuket', cat: 'food', name: 'Eurothai', ll: [7.89014, 98.29409], g: '4.7 ★ · 1313 отз.', note: 'Недорогая тайская кухня в переулке у пляжа.' },
  { id: 'tooktook', city: 'phuket', cat: 'food', name: 'Took Took Prime', ll: [7.89313, 98.30146], g: '4.6 ★ · 534 отз.', note: 'Тайская кухня в паре минут от базы.' },
  { id: 'pupa', city: 'phuket', cat: 'food', name: 'Pupa Cafe', ll: [7.89962, 98.30057], g: '4.8 ★ · 522 отз.', note: 'Завтраки рядом с базой, открыто допоздна.' },
  { id: 'suaycafe', city: 'phuket', cat: 'food', name: 'SUAY cafe', ll: [7.89483, 98.29563], g: '4.7 ★ · 516 отз.', note: 'Завтраки с 7:30 у пляжа Патонга.' },
  { id: 'bangladnight', city: 'phuket', cat: 'food', name: 'Bangla Night Market', ll: [7.89346, 98.29787], g: '4.3 ★ · 10116 отз.', note: 'Фудкорт у Bangla до 2 ночи: шашлычки, роти, фрукты между барами.' },
  { id: 'patongnight', city: 'phuket', cat: 'market', name: 'Night Market Patong', ll: [7.88262, 98.29307], g: '4.3 ★ · 1672 отз.', note: 'Ночной рынок еды на юге Патонга.' },
  { id: 'fire', city: 'phuket', cat: 'food', name: 'Fire Steakhouse & Grill', ll: [7.88609, 98.29796], g: '4.6 ★ · 662 отз.', note: 'Стейки в Патонге, до 2 ночи.' },
  { id: 'churrasco', city: 'phuket', cat: 'food', name: 'Churrasco Steakhouse', ll: [7.89085, 98.30069], g: '4.6 ★ · 1411 отз.', note: 'Бразильское мясо без ограничений в Jungceylon. Прийти голодными.' },
  { id: 'smokestack', city: 'phuket', cat: 'food', name: 'Smokestack BBQ & Grill', ll: [7.88738, 98.29166], g: '4.7 ★ · 305 отз.', note: 'Американское барбекю на пляжной дороге.' },
  { id: 'zuri', city: 'phuket', cat: 'food', name: 'Zuri', ll: [7.89032, 98.29340], g: '4.9 ★ · 8600+ отз.', note: 'Ужин на закате с коктейлями у пляжа.' },
  { id: 'kwong', city: 'phuket', cat: 'food', name: 'Kwong Shop Seafood', ll: [7.82679, 98.29860], g: '4.5 ★ · 1662 отз.', note: 'Морепродукты в Кате, без пафоса.' },
  { id: 'taina', city: 'phuket', cat: 'food', name: 'Taina Kata Market', ll: [7.82760, 98.29956], g: '4.3 ★ · 8378 отз.', note: 'Крытый рынок еды с баром в Кате.' },
  { id: 'rawaifish', city: 'phuket', cat: 'food', name: 'Fish Bar Rawai', ll: [7.77482, 98.32675], g: '4.4 ★ · 827 отз.', note: 'Морепродукты в Равае: выбираешь на рынке — готовят тут же.' },
  { id: 'localcanteen', city: 'phuket', cat: 'food', name: 'Local Canteen', ll: [7.88780, 98.38747], g: '4.9 ★ · 808 отз.', note: 'Пхукетская кухня в Старом городе.' },
  { id: 'tohdaeng', city: 'phuket', cat: 'food', name: 'Toh Daeng', ll: [7.88637, 98.38593], g: '4.9 ★ · 628 отз.', note: 'Нёня-кухня — местная тайско-китайская. Пн с 11.' },
  { id: 'punte', city: 'phuket', cat: 'food', name: 'Pun Te Food Center', ll: [7.88582, 98.38715], g: '4.9 ★ · 2266 отз.', note: 'Фудкорт местной еды в Старом городе, дёшево.' },
  { id: 'amritsr', city: 'phuket', cat: 'food', name: 'Amritsr Old Town', ll: [7.88529, 98.38922], g: '4.8 ★ · 9019 отз.', note: 'Индийская кухня на Soi Romanee, если надоест тайская.' },
  { id: 'numnum', city: 'phuket', cat: 'food', name: 'NumNum Old Town', ll: [7.88657, 98.38628], g: '4.8 ★ · 1952 отз.', note: 'Турецко-тайская кухня в Старом городе.' },
  { id: 'indy', city: 'phuket', cat: 'market', name: 'Phuket Indy Market', ll: [7.88627, 98.39166], g: '4.4 ★ · 1928 отз.', note: 'Молодёжный ночной рынок: еда и шмотки. Дни уточнить.' },
  // ── Шмот: винтаж, секонд и локальные бренды (сверено по Google Картам)
  { id: 'vvh', city: 'phuket', cat: 'shop', name: 'VVH Vintage & Second hand', ll: [7.88503, 98.39255], g: '4.9 ★ · 97 отз.', note: 'Винтаж и секонд на Thalang Rd, Старый город.' },
  { id: 'bbvintage', city: 'phuket', cat: 'shop', name: 'BB Vintage', ll: [7.88588, 98.39269], g: '4.6 ★ · 103 отз.', note: 'Винтажный магазин на Dibuk Rd.' },
  { id: 'vintagephk', city: 'phuket', cat: 'shop', name: 'Vintage_Phuket', ll: [7.88520, 98.38882], g: '5.0 ★ · 20 отз.', note: 'Маленький винтаж в галерее Dibuk Walkway.' },
  { id: 'chillhouse', city: 'phuket', cat: 'shop', name: 'Chill House Vintage', ll: [7.88215, 98.39134], g: '5.0 ★ · 34 отз.', note: 'Винтаж и секонд-хенд, Старый город.' },
  { id: 'studio90', city: 'phuket', cat: 'shop', name: "Studio 90's", ll: [7.88488, 98.39890], g: '4.7 ★ · 142 отз.', note: 'Секонд с вещами из 90-х, открыто до полуночи.' },
  { id: 'shawtyboy', city: 'phuket', cat: 'shop', name: 'Shawtyboy Studio', ll: [7.88015, 98.38518], g: '5.0 ★ · 291 отз.', note: 'Секонд-хенд и стритвир, пн с 12.' },
  { id: '1nonly', city: 'phuket', cat: 'shop', name: '1NONLY Store', ll: [7.88319, 98.38954], g: '5.0 ★ · 658 отз.', note: 'Стритвир-магазин в Старом городе.' },
  { id: 'goose', city: 'phuket', cat: 'shop', name: 'GOOSE! Store', ll: [7.88487, 98.39025], g: '5.0 ★ · 62 отз.', note: 'Локальный бренд одежды на Thalang Rd.' },
  { id: 'vneighbors', city: 'phuket', cat: 'shop', name: 'Vintage Neighbors', ll: [7.98437, 98.36705], g: '4.9 ★ · 27 отз.', note: 'Винтаж на севере острова, по пути к аэропорту. Пн с 13.' },

  // ── Рыбалка (Google Карты, декабрь 2026)
  { id: 'kathufish', city: 'phuket', cat: 'fish', name: '89 Kathu Fishing', ll: [7.89447, 98.33501], g: '4.9 ★ · 54 отз.', note: 'Рыболовный лагерь в Катху — ближайший к базе, ~15 минут. С 9:00.' },
  { id: 'seamonster', city: 'phuket', cat: 'fish', name: 'Sea Monster Fishing Park', ll: [7.84108, 98.37371], g: '4.9 ★ · 342 отз.', note: 'Рыболовный парк (пруд с крупной рыбой) у Чалонга. С 9:00.' },
  { id: 'monsterfish', city: 'phuket', cat: 'fish', name: 'Monster Fishing Park', ll: [7.78385, 98.32487], g: '4.9 ★ · 325 отз.', note: 'Рыболовный парк в Равае. С 8:30.' },
  { id: 'arapaima', city: 'phuket', cat: 'fish', name: 'Arapaima Fishing Park', ll: [7.83940, 98.35743], g: '4.9 ★ · 111 отз.', note: 'Пруд с арапаймой — одной из самых больших пресноводных рыб. С 8:30.' },
  { id: 'chalongfish', city: 'phuket', cat: 'fish', name: 'Chalong Fishing Park', ll: [7.81897, 98.33157], g: '4.5 ★ · 503 отз.', note: 'Самый популярный по отзывам рыболовный парк, у Чалонга. С 8:30.' },
  { id: 'tigermarine', city: 'phuket', cat: 'fish', name: 'Tiger Marine Charter', ll: [7.96438, 98.38788], g: '4.9 ★ · 151 отз.', note: 'Морская рыбалка на лодке: чартер с севера острова (Ко Кэу).' },
  { id: 'sabaifish', city: 'phuket', cat: 'fish', name: 'Sabai Tour Fishing Charter', ll: [7.82092, 98.35163], g: '4.7 ★ · 74 отз.', note: 'Морская рыбалка на лодке из Чалонга, выходы на тунца.' },
  { id: 'phkcharters', city: 'phuket', cat: 'fish', name: 'Phuket Fishing Charters', ll: [7.81924, 98.34946], g: '4.1 ★ · 83 отз.', note: 'Рыболовные чартеры с пирса Чалонг. С 7:30.' },

  // ── Бангкок
  { id: 'lumpini', city: 'bangkok', cat: 'chill', name: 'Парк Люмпини', ll: [13.7306, 100.54154], reel: 'Ddglk50qhd0',
    note: 'Зелень посреди небоскрёбов, вараны в прудах.' },
  { id: 'dusit', city: 'bangkok', cat: 'sight', name: 'Dusit Central Park (смотровая)', ll: [13.72832, 100.53781], reel: 'Ddglk50qhd0', approx: true,
    note: 'Терраса-сад с видом на Люмпини и небоскрёбы.' },
  { id: 'boat', city: 'bangkok', cat: 'trip', name: 'Речное такси (канал Саэн Саэп)', ll: [13.7510, 100.5405], reel: 'Dfcl9hKNJbp', approx: true,
    note: 'Быстро и дёшево мимо пробок. Причал Пратунам.' },
  { id: 'lux', city: 'bangkok', cat: 'market', name: 'Люксовые ТЦ Чидлом', ll: [13.7440, 100.5440], reel: 'Dfcl9hKNJbp', approx: true,
    note: 'Gaysorn, Central Embassy, бутик Louis Vuitton.' },
  { id: 'jones', city: 'bangkok', cat: 'food', name: "Jones' Salad", ll: [13.7455, 100.5345], reel: 'Dfcl9hKNJbp', approx: true,
    note: 'Сетевое кафе с салатами, адрес из влога не виден.' },
  { id: 'happitat', city: 'bangkok', cat: 'sight', name: 'Happitat Festie Town', ll: [13.65444, 100.66606], reel: 'DfJiGI9yNaf',
    note: '«Ожившая сказка». Где именно — уточнить.' },
];
// Отзывы и точные координаты из Google поверх ручных данных; у кофе-шопов оставляем предупреждение о законе.
for (const p of PLACES) {
  const r = REVIEWS[p.id]; if (!r) continue;
  if (r.note && p.cat === 'weed') r.note += ' ' + WEED;
  Object.assign(p, r); if (r.ll) delete p.approx;
}

export const CITIES = {
  phuket: { name: 'Пхукет', center: [7.93, 98.33], zoom: 11,
    labels: [['Патонг', [7.885, 98.235]], ['Старый город', [7.915, 98.385]], ['Банг Тао', [8.025, 98.262]], ['Карон / Ката', [7.815, 98.245]]] },
  bangkok: { name: 'Бангкок', center: [13.74, 100.54], zoom: 13,
    labels: [['Сиам', [13.746, 100.533]], ['Сукхумвит', [13.737, 100.560]], ['Силом', [13.727, 100.530]]] },
};

export const CREW = ['Миха', 'Некиш', 'Егиш', 'Саня', 'Ваня'];

export const TIPS = {
  'До вылета': [['Карта прибытия TDAC', 'DcN54SatLAG'], ['Районы Пхукета', 'DeLhMofhpdf'], ['Тайские фразы', 'DczyGDXhglo']],
  'Деньги': [['Банкоматы AEON и обмен', 'DgwkTY0hd0p'], ['Оплата Сбером по QR', 'DXcJc6VjJSm']],
  'Транспорт': [['Такси из аэропорта дешевле', 'DfKMi8OyLru'], ['Байк, машина или Grab', 'Desta8ShB1G'], ['Скайтрейн BTS в Бангкоке', 'Ddglk50qhd0']],
  'Здоровье': [['Денге: что пить нельзя', 'DerOCBsgO_0'], ['Аптечка', 'DevVsThhHrh']],
  'Еда': [['Что брать в 7-Eleven', 'DeZAUvWzwM6']],
};
