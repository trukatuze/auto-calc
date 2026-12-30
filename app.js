'use strict';
// Ім'я в Telegram без @, куди клієнти надсилають авто на перевірку. Порожньо = кнопки немає.
const TELEGRAM = 'trikatize';

const $ = (id) => document.getElementById(id);

const STATE_UA = {
  Alabama: 'Алабама', Alaska: 'Аляска', Arizona: 'Аризона', Arkansas: 'Арканзас', California: 'Каліфорнія', Colorado: 'Колорадо', Connecticut: 'Коннектикут', Delaware: 'Делавер', Florida: 'Флорида', Georgia: 'Джорджія', Hawaii: 'Гаваї', Idaho: 'Айдахо', Illinois: 'Іллінойс', Indiana: 'Індіана', Iowa: 'Айова', Kansas: 'Канзас', Kentucky: 'Кентуккі', Louisiana: 'Луїзіана', Maine: 'Мен', Maryland: 'Меріленд', Massachusetts: 'Массачусетс', Michigan: 'Мічиган', Minnesota: 'Міннесота', Mississippi: 'Міссісіпі', Missouri: 'Міссурі', Montana: 'Монтана', Nebraska: 'Небраска', Nevada: 'Невада', 'New Hampshire': 'Нью-Гемпшир', 'New Jersey': 'Нью-Джерсі', 'New Mexico': 'Нью-Мексико', 'New York': 'Нью-Йорк', 'North Carolina': 'Північна Кароліна', 'North Dakota': 'Північна Дакота', Ohio: 'Огайо', Oklahoma: 'Оклахома', Oregon: 'Орегон', Pennsylvania: 'Пенсільванія', 'Rhode Island': 'Род-Айленд', 'South Carolina': 'Південна Кароліна', 'South Dakota': 'Південна Дакота', Tennessee: 'Теннессі', Texas: 'Техас', Utah: 'Юта', Vermont: 'Вермонт', Virginia: 'Вірджинія', Washington: 'Вашингтон', 'West Virginia': 'Західна Вірджинія', Wisconsin: 'Вісконсин', Wyoming: 'Вайомінг',
  Alberta: 'Альберта', Ontario: 'Онтаріо', Manitoba: 'Манітоба', 'Nova Scotia': 'Нова Шотландія', 'New Brunswick': 'Нью-Брансвік', Quebec: 'Квебек', 'Newfoundland and Lab': 'Ньюфаундленд і Лабрадор', 'British Columbia': 'Британська Колумбія'
};
const CITY_UA = {
  dallas: 'даллас далас', houston: "х'юстон хьюстон г'юстон", austin: 'остін', 'san antonio': 'сан-антоніо', 'los angeles': 'лос-анджелес', 'san diego': 'сан-дієго', sacramento: 'сакраменто', phoenix: 'фінікс', tucson: 'тусон', denver: 'денвер', chicago: 'чикаго', detroit: 'детройт', miami: 'маямі майамі', orlando: 'орландо', tampa: 'тампа', jacksonville: 'джексонвілл', atlanta: 'атланта', savannah: 'саванна', charlotte: 'шарлотт', philadelphia: 'філадельфія', pittsburgh: 'піттсбург', boston: 'бостон', baltimore: 'балтімор балтимор', cleveland: 'клівленд', columbus: 'колумбус', cincinnati: 'цинциннаті', indianapolis: 'індіанаполіс', milwaukee: 'мілуокі', minneapolis: 'міннеаполіс', 'st. louis': 'сент-луїс', 'kansas city': 'канзас-сіті', memphis: 'мемфіс', nashville: 'нашвілл', 'new orleans': 'новий орлеан', 'las vegas': 'лас-вегас', 'salt lake': 'солт-лейк-сіті', seattle: 'сіетл', portland: 'портленд', 'long island': 'лонг-айленд', newark: 'ньюарк', buffalo: 'баффало', albany: 'олбані', richmond: 'річмонд', norfolk: 'норфолк', honolulu: 'гонолулу', anchorage: 'анкоридж', toronto: 'торонто', montreal: 'монреаль', vancouver: 'ванкувер', calgary: 'калгарі', edmonton: 'едмонтон', ottawa: 'оттава', winnipeg: 'вінніпег', halifax: 'галіфакс'
};

const OPTIONS = {
  auction: Lot.AUCTIONS,
  doc: [['title', 'Title', 'Clean, Salvage або Rebuilt'], ['bill_of_sale', 'Bill of Sale', 'договір продажу'], ['parts_only', 'Parts Only', 'лише на запчастини'], ['junk', 'Junk, Scrap', 'на брухт'], ['destruction', 'Certificate of Destruction', 'на знищення'], ['non_repairable', 'Non-repairable', 'не підлягає ремонту'], ['unknown', 'Інший або не знаю', 'його треба перевірити']],
  type: [['Car', 'Легкове', 'седан, хетчбек'], ['SUV', 'SUV', 'кросовер'], ['PickupStd', 'Пікап', 'звичайний'], ['Pickup', 'Oversize', 'великий пікап, фургон'], ['Motorcycle', 'Мото', '']],
  fuel: [['petrol', 'Бензин', ''], ['diesel', 'Дизель', ''], ['hybrid', 'Гібрид', ''], ['electric', 'Електро', '']],
  damage: [['none', 'Немає', 'ціле авто'], ['body', 'Кузов', 'удар, подряпини'], ['flood', 'Вода', 'Water, Flood'], ['fire', 'Пожежа', 'Burn, Fire'], ['battery', 'Батарея або дно', 'Undercarriage'], ['unknown', 'Не знаю', '']],
  battery: [['clear', 'Ні', 'ці місця цілі'], ['hit', 'Так', 'є сліди удару'], ['unclear', 'Не видно', 'не можу визначити']],
  destination: Object.entries(Price.DESTINATIONS).map(([id, d]) => [id, d.name, id === 'klaipeda' ? 'порт у Литві' : 'Львівська обл.'])
};
const FLAGS = [['norun', 'Не заводиться'], ['heavy', 'Сильно розбите'], ['leak', 'Тече рідина'], ['pending', 'Title pending: документ ще не надійшов'], ['lien', 'Lien: на авто висить борг'], ['novin', 'VIN відсутній або змінений'], ['rhd', 'Кермо праворуч'], ['recall', 'Це Hyundai Santa Fe 2019–2023, Santa Cruz 2022–2023 або Kia Carnival 2022–2023']];

// ---------- Майданчики ----------
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s\-/(.&])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const norm = (s) => s.toLowerCase().normalize('NFC').replace(/[ʼ’`]/g, "'").replace(/[-\s]+/g, ' ').trim();
const PLACES = Object.entries(db).flatMap(([group, yards]) => Object.entries(yards).map(([key, tariff]) => {
  const parts = key.replace(/^- /, '').split(' - ');
  const state = parts.length > 1 ? parts[parts.length - 2] : '';
  const city = parts.slice(0, -2).join(' - ');
  const auction = /impact/i.test(parts[parts.length - 1]) ? 'IMPACT' : group === 'iaai' ? 'IAAI' : 'Copart';
  const cities = Object.keys(CITY_UA).filter((c) => key.toLowerCase().includes(c));
  const ua = cities.map((c) => CITY_UA[c]).join(' ');
  const starts = norm([city, ...cities.filter((c) => city.toLowerCase().startsWith(c)).map((c) => CITY_UA[c])].join(' | ')).split(/ \| | (?=\S)/);
  return { key, tariff, state, auction, country: group === 'canada' ? 'CA' : 'US', name: city ? titleCase(city) : 'Майданчик без назви', starts, search: norm([key, auction, STATE_UA[state] || '', ua].join(' ')) };
})).sort((a, b) => a.name.localeCompare(b.name, 'en'));

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
function findPlaces(text) {
  const words = norm(text).split(' ').filter(Boolean);
  if (!words.length) return [];
  const first = (p) => (norm(p.name).startsWith(words[0]) || p.starts.slice(1).some((w) => /[а-яіїєґ]/.test(w) && w.startsWith(words[0])) ? 0 : p.search.split(' ').some((w) => w.startsWith(words[0])) ? 1 : 2);
  const exact = PLACES.filter((p) => words.every((w) => p.search.includes(w)));
  if (exact.length) return exact.sort((a, b) => first(a) - first(b));
  // Одрук: до двох зайвих чи пропущених літер у кожному слові.
  return PLACES.map((p) => {
    const have = p.search.split(' ');
    const worst = Math.max(...words.map((w) => Math.min(...have.map((h) => distance(w, h.slice(0, w.length + 1)) / (w.length < 4 ? 0.5 : w.length < 6 ? 1 : 2)))));
    return { p, worst };
  }).filter((x) => x.worst <= 1).sort((a, b) => a.worst - b.worst).map((x) => x.p);
}

// ---------- Стан ----------
const state = { place: null, lot: null, vin: '' }; // lot: { auction, number } знайденого лота
const nbu = { usd: 38.5, eur: 42, live: false }; // запасний курс, як у чинному калькуляторі
const chosen = (name) => (document.querySelector(`input[name="${name}"]:checked`) || {}).value || '';
const number = (id) => { const n = parseFloat($(id).value.replace(/[\s\u00a0]/g, '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };

function volumeProblem(fuel, type, v) {
  if (!v) return '';
  if (fuel === 'electric') return v >= 1 && v <= 250 ? '' : 'Вкажіть ємність батареї в кВт·год, наприклад 75.';
  if (v < 20) return `Вкажіть об'єм у см³: ${String(v).replace('.', ',')} л — це ${Math.round(v * 1000)}.`;
  if (type !== 'Motorcycle' && v < 500 || v > 10000) return "Перевірте об'єм: у легкових це зазвичай від 900 до 6500 см³.";
  return '';
}

function readCar() {
  const car = { place: state.place, doc: chosen('doc'), type: chosen('type'), fuel: chosen('fuel'), damage: chosen('damage'), battery: chosen('battery'), destination: chosen('destination'), year: +$('year').value, volume: number('volume'), bid: Math.floor(number('bid')), insurance: $('insurance').checked, firm: $('firm').checked, flags: [...document.querySelectorAll('#flags input:checked')].map((i) => i.value) };
  car.noTariff = !!(car.place && Price.landPrice(car.place.tariff, car.type || 'Car') === null);
  return car;
}

const money = (n) => '$' + Math.ceil(n).toLocaleString('uk-UA');
const VERDICT = { ok: 'Можна везти морем і сушею', check: 'Перевірте до ставки', no: 'Не купуйте це авто' };

function render() {
  const fuelNow = chosen('fuel');
  const batteryCard = document.querySelector('input[name="damage"][value="battery"]');
  batteryCard.parentElement.hidden = !(fuelNow === 'electric' || fuelNow === 'hybrid');
  if (batteryCard.parentElement.hidden) batteryCard.checked = false;
  const askBattery = !batteryCard.parentElement.hidden && chosen('damage') === 'body';
  $('batteryBox').hidden = !askBattery;
  if (!askBattery) document.querySelectorAll('input[name="battery"]').forEach((i) => { i.checked = false; });
  $('volumeLabel').textContent = fuelNow === 'electric' ? 'Батарея, кВт·год' : "Об'єм двигуна, см³";
  $('volume').placeholder = fuelNow === 'electric' ? '75' : '2000';

  const car = readCar();
  const problem = volumeProblem(car.fuel, car.type, car.volume);
  $('volumeError').textContent = problem;
  $('placeClear').hidden = !$('place').value;
  const closed = car.place && Price.CLOSED_STATES.includes(car.place.state);
  $('placeNote').textContent = !car.place ? '' : `Порт відправки: ${car.place.tariff.port}.` + (closed ? ' Це закритий аукціон, доплату враховано в ціні.' : '');

  const missing = [[car.place, 'де стоїть авто'], [car.doc, 'документ'], [car.type, 'тип авто'], [car.fuel, 'пальне'], [car.year, 'рік випуску'], [car.volume && !problem, car.fuel === 'electric' ? 'ємність батареї' : "об'єм двигуна"], [car.damage, 'пошкодження'], [!askBattery || car.battery, 'стан батареї'], [car.destination, 'місце отримання'], [car.bid > 0, 'ставку']].filter(([v]) => !v).map(([, t]) => t);
  const verdict = Rules.check(car);
  car.docSurcharge = verdict.surcharge;
  // Попередження показуємо одразу, а "можна везти" лише коли відомо все.
  const status = missing.length && verdict.status === 'ok' ? 'wait' : verdict.status;
  const price = !missing.length && status !== 'no' ? Price.quote(car, seaRates, nbu, new Date().getFullYear()) : null;

  $('result').className = 'result ' + status;
  $('verdict').textContent = status === 'wait' ? (missing.length === 9 && !car.place ? 'Тут з’явиться відповідь і ціна' : 'Ще трохи даних') : VERDICT[status];
  const lines = status === 'wait' ? [] : verdict.reasons.map((r) => r.text);
  const reasons = [...new Set(lines)];
  if (missing.length && status !== 'no') reasons.push(`Для ${status === 'wait' ? 'відповіді' : 'ціни'} вкажіть: ${missing.join(', ')}.`);
  if (status === 'no') reasons.push('Пошукайте інший лот: ціну для цього не рахуємо, щоб ви не втратили гроші.');
  $('reasons').replaceChildren(...reasons.map((t) => Object.assign(document.createElement('li'), { textContent: t })));

  $('price').hidden = !price;
  if (price) {
    $('shipLabel').textContent = `Авто з доставкою: ${Price.DESTINATIONS[car.destination].name}`;
    $('shipped').textContent = money(price.shipped);
    $('customs').textContent = money(price.customs);
    $('registration').textContent = money(price.registration);
    $('total').textContent = money(price.total);
    $('fine').textContent = [
      car.docSurcharge ? `Доплату $${car.docSurcharge} за документ уже враховано.` : '',
      nbu.live ? `Курс НБУ: $1 = ${nbu.usd.toFixed(2)} ₴.` : 'Курс НБУ не завантажився, тому митниця й облік приблизні.'
    ].filter(Boolean).join(' ');
  }
  const done = !missing.length || status === 'no';
  $('share').hidden = !done;
  $('share').textContent = status === 'check' && !TELEGRAM ? 'Поділитися для перевірки' : 'Поділитися розрахунком';
  $('shareNote').textContent = '';
  $('bar').hidden = status === 'wait';
  $('bar').className = `bar ${status}${state.resultSeen ? ' seen' : ''}`;
  $('barText').textContent = VERDICT[status] || '';
  $('barTotal').textContent = price ? money(price.total) : '';
  state.summary = done ? summary(car, status, reasons, price) : '';
  save(car);
  // Після save: посилання в повідомленні вже містить цей розрахунок.
  const ask = done && status === 'check' && !!TELEGRAM;
  $('telegram').hidden = !ask;
  if (ask) $('telegram').href = `https://t.me/${TELEGRAM}?text=${encodeURIComponent('Перевірте, будь ласка, авто до ставки.\n' + state.summary + '\n' + location.href)}`;
}

// ---------- Посилання з розрахунком ----------
const FIELDS = ['doc', 'type', 'fuel', 'damage', 'battery', 'destination'];
function save(car) {
  const q = new URLSearchParams();
  if (state.lot) { q.set('auction', state.lot.auction); q.set('lot', state.lot.number); }
  if (state.vin) q.set('vin', state.vin);
  if (car.place) q.set('place', car.place.key);
  FIELDS.concat('year', 'volume', 'bid').forEach((f) => car[f] && q.set(f, car[f]));
  if (car.flags.length) q.set('flags', car.flags.join('.'));
  if (!car.insurance) q.set('insurance', '0');
  if (car.firm) q.set('firm', '1');
  history.replaceState(null, '', q.toString() ? '#' + q : location.pathname + location.search);
}
function load() {
  const q = new URLSearchParams(location.hash.slice(1));
  const known = Lot.AUCTIONS.some(([id]) => id === q.get('auction')) && /^\d{6,14}$/.test(q.get('lot') || '');
  state.lot = known ? { auction: q.get('auction'), number: q.get('lot') } : null;
  document.querySelectorAll('input[name="auction"]').forEach((i) => { i.checked = known && i.value === state.lot.auction; });
  $('lot').value = known ? state.lot.number : '';
  state.vin = Vin.clean(q.get('vin') || '');
  $('vin').value = state.vin;
  ['lot', 'vin'].forEach((id) => { $(id + 'Found').hidden = true; $(id + 'Note').textContent = ''; });
  state.place = PLACES.find((p) => p.key === q.get('place')) || null;
  $('place').value = state.place ? placeLabel(state.place) : '';
  FIELDS.forEach((f) => document.querySelectorAll(`input[name="${f}"]`).forEach((i) => { i.checked = i.value === q.get(f); }));
  $('year').value = q.get('year') || '';
  if ($('year').selectedIndex < 0) $('year').value = '';
  ['volume', 'bid'].forEach((f) => { $(f).value = q.get(f) || ''; });
  const flags = (q.get('flags') || '').split('.');
  document.querySelectorAll('#flags input').forEach((i) => { i.checked = flags.includes(i.value); });
  document.querySelector('details').open = flags.some(Boolean);
  $('insurance').checked = q.get('insurance') !== '0';
  $('firm').checked = q.get('firm') === '1';
}
function summary(car, status, reasons, price) {
  const label = (name) => (OPTIONS[name].find(([id]) => id === car[name]) || [])[1];
  return [
    `EM Shipping: ${VERDICT[status]}`,
    state.lot ? `Лот ${Lot.AUCTIONS.find(([id]) => id === state.lot.auction)[1]} ${state.lot.number}${Lot.live ? '' : ' (демо, вигаданий)'}` : '',
    state.vin ? `VIN ${state.vin}` : '',
    [car.place && placeLabel(car.place), label('doc'), [label('type'), label('fuel'), car.year || ''].filter(Boolean).join(' '), car.bid ? `ставка ${money(car.bid)}` : ''].filter(Boolean).join('; '),
    price ? `Усього: ${money(price.total)}` : '',
    ...(status === 'ok' ? [] : reasons)
  ].filter(Boolean).join('\n');
}
$('share').onclick = async () => {
  const text = state.summary, url = location.href;
  try {
    if (navigator.share) return await navigator.share({ text, url });
    await navigator.clipboard.writeText(text + '\n' + url);
    $('shareNote').textContent = 'Скопійовано разом із посиланням. Вставте в повідомлення.';
  } catch (e) {
    if (e.name !== 'AbortError') $('shareNote').textContent = 'Не вдалося скопіювати. Скопіюйте адресу сторінки: розрахунок збережено в ній.';
  }
};

// ---------- Пошук за номером лота ----------
const LOT_ROWS = [['place', 'Майданчик'], ['doc', 'Документ'], ['year', 'Рік'], ['type', 'Тип авто'], ['fuel', 'Пальне'], ['volume', "Об'єм двигуна"], ['damage', 'Пошкодження']];
const LOT_ERRORS = {
  missing: 'Не знайшли такого лота. Перевірте номер і аукціон або заповніть анкету нижче самі.',
  offline: 'Дані з аукціону зараз недоступні. Заповніть анкету нижче самі, розрахунок працює й так.'
};
const setRadio = (name, value) => document.querySelectorAll(`input[name="${name}"]`).forEach((i) => { i.checked = i.value === value; });
// Кнопка пошуку: блокує себе на час запиту, пізню відповідь на попередній запит відкидає.
async function lookup(id, idle, errors, load, fill) {
  const ask = state[id + 'Ask'] = {}, button = $(id + 'Find');
  button.disabled = true;
  button.textContent = 'Шукаємо…';
  try {
    const found = await load();
    if (state[id + 'Ask'] === ask) fill(found);
  } catch (e) {
    if (!errors[e.message]) console.error('Дані не підставилися', e);
    if (state[id + 'Ask'] === ask) $(id + 'Note').textContent = errors[e.message] || errors.offline;
  } finally {
    if (state[id + 'Ask'] === ask) { button.disabled = false; button.textContent = idle; }
  }
}
function showRows(id, names, fields, raw, source) {
  const shown = (f) => f === 'place' ? fields.place && placeLabel(fields.place) : f === 'volume' ? fields.volume && `${fields.volume} ${fields.fuel === 'electric' ? 'кВт·год' : 'см³'}` : f === 'year' ? $('year').value : (OPTIONS[f].find(([v]) => v === fields[f]) || [])[1];
  $(id).replaceChildren(...LOT_ROWS.filter(([f]) => names.includes(f)).map(([f, label]) => {
    const row = document.createElement('div'), dd = document.createElement('dd');
    const value = shown(f);
    dd.textContent = value || 'вкажіть самі';
    if (!value) dd.className = 'todo';
    if (raw[f] && raw[f] !== value) dd.append(Object.assign(document.createElement('small'), { textContent: `${source}: ${raw[f]}` }));
    row.append(Object.assign(document.createElement('dt'), { textContent: f === 'volume' && fields.fuel === 'electric' ? 'Батарея' : label }), dd);
    return row;
  }));
}
function fillCar(fields) {
  ['type', 'fuel'].forEach((f) => setRadio(f, fields[f]));
  state.electric = fields.fuel === 'electric';
  $('year').value = fields.year || '';
  if ($('year').selectedIndex < 0) $('year').value = '';
  $('volume').value = fields.volume || '';
}
function setFlags(flags) {
  document.querySelectorAll('#flags input').forEach((i) => { i.checked = flags.includes(i.value); });
  document.querySelector('details').open = flags.length > 0;
}
function findLot() {
  const auction = chosen('auction'), number = $('lot').value.replace(/[\s-]/g, '');
  $('lotFound').hidden = true;
  $('lotNote').textContent = !auction ? 'Оберіть аукціон.' : !/^\d{6,14}$/.test(number) ? 'Введіть номер лота: лише цифри, без посилання.' : '';
  if ($('lotNote').textContent) return;
  lookup('lot', 'Знайти', LOT_ERRORS, async () => Lot.toForm(await Lot.find(auction, number), auction, PLACES), (found) => fillFromLot(found, { auction, number }));
}
function fillFromLot({ title, vin, finished, unclearRun, raw, fields }, lot) {
  state.lot = lot;
  state.place = fields.place;
  $('place').value = fields.place ? placeLabel(fields.place) : '';
  // Дані попереднього авто стираємо повністю, щоб вони не змішалися з новими.
  ['doc', 'damage'].forEach((f) => setRadio(f, fields[f]));
  setRadio('battery', '');
  fillCar(fields);
  setFlags(fields.flags);
  state.vin = $('vin').value = Vin.clean(vin);
  $('vinFound').hidden = true;
  $('vinNote').textContent = '';
  $('lotTitle').textContent = [title || 'Авто знайдено', vin && `VIN ${vin}`].filter(Boolean).join(', ');
  $('lotCheck').textContent = [
    finished ? 'Торги за цим лотом уже завершилися.' : '',
    'Звірте з лотом, найперше двигун і документ. Помилку виправте в анкеті нижче.',
    unclearRun ? 'Аукціон не вказав, чи заводиться авто.' : ''
  ].filter(Boolean).join(' ');
  showRows('lotRows', LOT_ROWS.map(([f]) => f), fields, raw, 'у лоті');
  $('lotFound').hidden = false;
  render();
}
$('lotFind').onclick = findLot;
$('lot').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); findLot(); } };

// ---------- Пошук за VIN ----------
const VIN_ERRORS = {
  missing: 'Цього авто немає в базі США. Перевірте VIN або заповніть поля нижче самі.',
  offline: 'База зараз не відповідає. Заповніть поля нижче самі, розрахунок працює й так.'
};
function findVin() {
  const vin = Vin.clean($('vin').value);
  $('vinFound').hidden = true;
  $('vinNote').textContent = vin ? '' : 'Перевірте VIN: потрібно 17 знаків або перші 11, без літер I, O та Q.';
  if (vin) lookup('vin', 'Заповнити', VIN_ERRORS, () => Vin.find(vin), (found) => fillFromVin(found, vin));
}
function fillFromVin({ title, raw, fields }, vin) {
  // Інше авто, ніж щойно шукали: його документ, пошкодження й лот уже не підходять.
  const same = !state.vin || state.vin.slice(0, 11) === vin.slice(0, 11) && (state.vin.length < 17 || vin.length < 17 || state.vin === vin);
  if (!same || (state.lot && !state.vin)) {
    state.lot = state.place = null;
    $('lot').value = $('place').value = '';
    $('lotFound').hidden = true;
    ['auction', 'doc', 'damage', 'battery'].forEach((f) => setRadio(f, ''));
    setFlags([]);
  }
  state.vin = vin;
  fillCar(fields);
  const flags = readCar().flags.filter((f) => f !== 'recall');
  setFlags(fields.recall ? [...flags, 'recall'] : flags);
  $('vinTitle').textContent = title;
  $('vinCheck').textContent = (Vin.checksumOk(vin) ? '' : 'Схоже, у VIN є помилка: контрольна цифра не збігається. Перевірте його. ') + 'Звірте двигун і пальне з лотом. Майданчик, документ і пошкодження VIN не показує, їх оберіть самі.';
  showRows('vinRows', ['year', 'type', 'fuel', 'volume'], fields, raw, 'у базі');
  $('vinFound').hidden = false;
  render();
}
$('vinFind').onclick = findVin;
$('vin').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); findVin(); } };

// ---------- Вибір майданчика ----------
const placeLabel = (p) => `${p.name}, ${p.state} (${p.auction})`;
let found = [], active = -1;
function closeList() { $('placeList').hidden = true; $('place').setAttribute('aria-expanded', 'false'); $('place').removeAttribute('aria-activedescendant'); active = -1; }
function showList() {
  found = findPlaces($('place').value).slice(0, 40);
  active = -1;
  $('placeList').replaceChildren(...found.map((p, i) => {
    const li = Object.assign(document.createElement('li'), { id: 'p' + i, textContent: p.name });
    li.setAttribute('role', 'option');
    const more = document.createElement('small');
    more.textContent = `${STATE_UA[p.state] || ''} (${p.state}), ${p.auction}`;
    li.append(more);
    li.onpointerdown = (e) => e.preventDefault();
    li.onclick = () => pick(p);
    return li;
  }));
  $('placeList').hidden = !found.length;
  $('place').setAttribute('aria-expanded', String(!!found.length));
  if (!found.length && $('place').value.trim()) $('placeNote').textContent = 'Не знайшли такого майданчика. Спробуйте місто або штат, як у лоті.';
}
function pick(p) { state.place = p; $('place').value = placeLabel(p); closeList(); render(); }
$('place').oninput = () => { state.place = null; render(); showList(); };
$('place').onblur = closeList;
$('place').onkeydown = (e) => {
  if (e.key === 'Escape') return closeList();
  if (e.key === 'Enter') { e.preventDefault(); if (!$('placeList').hidden && found.length) pick(found[Math.max(active, 0)]); return; }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || !found.length || $('placeList').hidden) return;
  e.preventDefault();
  active = (active + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length;
  [...$('placeList').children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === active)); if (i === active) li.scrollIntoView({ block: 'nearest' }); });
  $('place').setAttribute('aria-activedescendant', 'p' + active);
};
$('placeClear').onclick = () => { state.place = null; $('place').value = ''; closeList(); render(); $('place').focus(); };

// ---------- Запуск ----------
document.querySelectorAll('[data-name]').forEach((box) => {
  const name = box.dataset.name;
  box.replaceChildren(...OPTIONS[name].map(([value, title, sub]) => {
    const label = document.createElement('label');
    label.append(Object.assign(document.createElement('input'), { type: 'radio', name, value }), Object.assign(document.createElement('strong'), { textContent: title }));
    if (sub) label.append(Object.assign(document.createElement('small'), { textContent: sub }));
    return label;
  }));
});
$('lotBox').hidden = !Lot.live && !new URLSearchParams(location.search).has('lot-demo');
$('lotDemo').hidden = Lot.live;
$('lotSamples').replaceChildren(...Lot.DEMO.map(({ auction, record }) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'plain', textContent: `${record.make} ${record.model}` });
  b.onclick = () => { setRadio('auction', auction); $('lot').value = record.lot_number; findLot(); };
  return b;
}));
$('flags').replaceChildren(...FLAGS.map(([value, text]) => {
  const label = document.createElement('label');
  label.append(Object.assign(document.createElement('input'), { type: 'checkbox', value }), Object.assign(document.createElement('span'), { textContent: text }));
  return label;
}));
for (let y = new Date().getFullYear() + 1; y >= 1980; y--) $('year').add(new Option(y, y));

$('form').addEventListener('submit', (e) => e.preventDefault());
$('form').addEventListener('change', (e) => {
  // Кубічні сантиметри й кіловат-години не взаємозамінні.
  if (e.target.name === 'fuel') {
    const electric = e.target.value === 'electric';
    if (electric !== !!state.electric) $('volume').value = '';
    state.electric = electric;
  }
  if (e.target.id !== 'place') render();
});
$('volume').oninput = $('bid').oninput = render;
$('restart').onclick = () => { history.replaceState(null, '', location.pathname + location.search); start(); scrollTo(0, 0); };
window.addEventListener('hashchange', () => { if (location.hash !== '#result') start(); });
$('bar').onclick = (e) => { e.preventDefault(); $('result').scrollIntoView(); };

function start() { load(); state.electric = chosen('fuel') === 'electric'; render(); }

async function loadRates() {
  try {
    const list = await (await fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json')).json();
    const rate = (cc) => list.find((c) => c.cc === cc).rate;
    Object.assign(nbu, { usd: rate('USD'), eur: rate('EUR'), live: true });
    render();
  } catch (e) { console.error('Курс НБУ не завантажився', e); }
}
// Нижня смужка зайва, коли сам результат уже на екрані.
new IntersectionObserver(([e]) => { state.resultSeen = e.isIntersecting; $('bar').classList.toggle('seen', e.isIntersecting); }, { threshold: 0.3 }).observe($('result'));
start();
loadRates();
