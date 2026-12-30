/* Дані лота з аукціону -> поля анкети.
   Формат запису: apibara.tech, GET /vehicles/{lot}. Інше джерело = переписати лише цей файл.
   Правило: чого не розпізнали напевно, лишаємо клієнтові. Документ, якого не знаємо, стає 'unknown' (перевірити). */
(function (root) {
'use strict';
// Адреса нашого сервера з ключем до джерела. Порожньо = працює лише демонстрація (?lot-demo).
// Ключ сюди не вписувати: файл публічний.
const LOT_SOURCE = '';
const AUCTIONS = [['Copart', 'Copart'], ['IAAI', 'IAAI'], ['IMPACT', 'Impact', 'тепер IAA Canada']];
const PLATFORM = { Copart: 'copart', IAAI: 'iaai', IMPACT: 'iaai' };

const STATE_CODES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Lab', NS: 'Nova Scotia', ON: 'Ontario', QC: 'Quebec' };

const yardName = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/^[a-z]{2} - /, '').replace(/\bft\b\.?/g, 'fort').replace(/\bst\b\.?/g, 'saint').replace(/'/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// "Dallas (TX)" або "TX - DALLAS". Лише точний збіг: сусідній майданчик має іншу ціну.
function findYard(display, auction, places) {
  const tail = /^(.+?)\s*\(([A-Z]{2})\)$/.exec(display);
  const head = /^([A-Z]{2})\s*-\s*(.+)$/.exec(display);
  const [city, code] = tail ? [tail[1], tail[2]] : head ? [head[2], head[1]] : [];
  if (!city) return null;
  const hits = places.filter((p) => p.auction === auction && p.state === STATE_CODES[code] && yardName(p.name) === yardName(city));
  return hits.length === 1 ? hits[0] : null;
}

function readDoc(doc) {
  const name = ((doc && doc.name) || '').toUpperCase().replace(/[-_/]+/g, ' ');
  if (!name) return '';
  if (/LIEN|MISSING|ALTERED|NO VIN|WITHOUT VIN|NOT ELIGIBLE|NO TITLE/.test(name)) return 'unknown';
  if (/PARTS ONLY/.test(name)) return 'parts_only';
  if (/DESTRUCTION/.test(name)) return 'destruction';
  if (/NON ?REPAIR|IRREPARABLE|NON ?REBUILD/.test(name)) return 'non_repairable';
  if (/JUNK|SCRAP/.test(name)) return 'junk';
  if (/BILL OF SALE/.test(name)) return 'bill_of_sale';
  if (doc.export === false) return 'unknown';
  return /^(CLEAN|CLEAR|SALVAGE|REBUILT|RECONSTRUCTED|CERTIFICATE OF TITLE|CERT OF TITLE)( TITLE| CERTIFICATE| SALVAGE| CLEAN| CLEAR| REBUILT)*( \([A-Z ]+\))?$/.test(name) ? 'title' : 'unknown';
}

function readFuel(fuel, title) {
  // Гібриди іноді записані як бензинові, а для батареї діють суворіші правила.
  if (/hybrid|phev|plug-?in/i.test(`${fuel} ${title}`)) return 'hybrid';
  if (/electric/i.test(fuel)) return 'electric';
  if (/diesel/i.test(fuel)) return 'diesel';
  return /gas|petrol|flex/i.test(fuel) ? 'petrol' : '';
}

function readType(text, title) {
  if (/motorcycle/i.test(text)) return 'Motorcycle';
  if (/cargo van|box truck/i.test(text)) return 'Pickup';
  if (/pickup|crew cab|extended cab|regular cab/i.test(text)) return /\b[1-9]500\s?HD\b|\b[2-5]500\b|\bF-?[2-5]50\b/i.test(title) ? 'Pickup' : 'PickupStd';
  if (/suv|sport utility|crossover/i.test(text)) return 'SUV';
  return /sedan|coupe|hatchback|convertible|wagon/i.test(text) ? 'Car' : '';
}

function readDamage(list, fuel) {
  const all = list.join(' | ');
  if (!all) return '';
  const battery = fuel === 'electric' || fuel === 'hybrid';
  if (/water|flood/i.test(all)) return 'flood';
  if (/burn|fire/i.test(all)) return 'fire';
  if (/undercarriage|battery/i.test(all)) return battery ? 'battery' : 'body';
  if (/front|rear|side|all over|roll ?over|top|roof|hail|dent|scratch|vandal|frame|collision/i.test(all)) return 'body';
  return list.every((d) => /^normal wear/i.test(d)) ? 'none' : '';
}

function readVolume(engine) {
  const raw = (engine && engine.raw) || '';
  const cc = /(\d{3,4})\s*cc\b/i.exec(raw);
  if (cc) return +cc[1];
  const litres = parseFloat((engine && engine.size_l) || (/(\d+(?:\.\d+)?)\s*L\b/i.exec(raw) || [])[1]);
  return litres > 0 ? Math.round(litres * 1000) : 0;
}

const isRecalled = (title, year) => RECALL.some(([re, from, to]) => re.test(title) && year >= from && year <= to);
const RECALL = [[/hyundai.*santa fe/i, 2019, 2023], [/hyundai.*santa cruz/i, 2022, 2023], [/kia.*carnival/i, 2022, 2023]];

/* Повертає { title, vin, finished, unclearRun, raw, fields }.
   fields: лише те, що розпізнали; решту клієнт заповнює сам. */
function toForm(lot, auction, places) {
  const specs = lot.vehicle_specs || {}, cond = lot.condition || {}, doc = lot.sale_document || {};
  const name = [lot.year, lot.make, lot.model].filter(Boolean).join(' ') || lot.title || '';
  const title = `${name} ${lot.title || ''}`;
  const fuel = readFuel(specs.fuel_type || '', title);
  const damages = [cond.primary_damage, cond.secondary_damage].filter(Boolean);
  const run = ((cond.run_condition || {}).value || '').toUpperCase();
  const place = (lot.location || {}).display || '';
  const year = +lot.year || 0;
  const flags = [];
  if (/STATIONARY|WON'?T START|DOES NOT START/.test(run)) flags.push('norun');
  if (doc.is_pending) flags.push('pending');
  if (isRecalled(title, year)) flags.push('recall');
  return {
    title: name, vin: lot.vin || '',
    finished: (lot.auction || {}).state === 'finished',
    unclearRun: !flags.includes('norun') && !/^(RUNS?|ENGINE START)/.test(run),
    raw: { place, doc: doc.name || '', fuel: specs.fuel_type || '', volume: fuel === 'electric' ? '' : (specs.engine || {}).raw || '', damage: damages.join(', '), type: specs.body_style || lot.type || '', year: year ? String(year) : '' },
    fields: {
      place: findYard(place, auction, places), doc: readDoc(doc), fuel, year,
      type: readType(`${specs.body_style || ''} ${lot.type || ''}`, title),
      volume: fuel === 'electric' ? 0 : readVolume(specs.engine), damage: readDamage(damages, fuel), flags
    }
  };
}

// Вигадані лоти. Справжніх даних з аукціонів тут немає.
const demo = (auction, lot_number, year, make, model, body_style, fuel_type, engine, place, doc, primary_damage, run) => ({ auction, record: { platform: PLATFORM[auction], lot_number, year, make, model, vin: '', location: { display: place }, sale_document: { name: doc }, condition: { primary_damage, run_condition: { value: run } }, vehicle_specs: { body_style, fuel_type, engine: { raw: engine } }, auction: { state: 'open' } } });
const DEMO = [
  demo('Copart', '10000001', 2021, 'Toyota', 'Camry SE', 'Sedan', 'Gasoline', '2.5L I-4', 'Dallas (TX)', 'SALVAGE (Texas)', 'Front End', 'RUNS AND DRIVES'),
  demo('Copart', '10000002', 2022, 'Tesla', 'Model 3', 'Sedan', 'Electric', '', 'Los Angeles (CA)', 'SALVAGE (California)', 'Undercarriage', 'STATIONARY'),
  demo('IAAI', '20000001', 2020, 'Ford', 'Escape Hybrid', 'SUV', 'Gasoline', '2.5L I-4', 'Columbus (OH)', 'PARTS ONLY (Ohio)', 'Left Side', 'NO INFORMATION'),
  demo('IMPACT', '30000001', 2019, 'Honda', 'CR-V', 'SUV', 'Gasoline', '1.5L I-4', 'Toronto (ON)', 'SALVAGE (Ontario)', 'Rear End', 'RUNS AND DRIVES')
];

/* Помилки: 'missing' = такого лота немає, 'offline' = джерело не відповіло. */
async function find(auction, number) {
  if (!LOT_SOURCE) {
    const hit = DEMO.find((d) => d.auction === auction && d.record.lot_number === number);
    if (!hit) throw new Error('missing');
    return hit.record;
  }
  let res, data;
  try {
    res = await fetch(`${LOT_SOURCE}?${new URLSearchParams({ platform: PLATFORM[auction], lot: number })}`, { signal: AbortSignal.timeout(12000) });
    if (res.ok) data = (await res.json()).data;
  } catch (e) { throw new Error('offline'); }
  if (res.status === 404) throw new Error('missing');
  if (!data) throw new Error('offline');
  // Однаковий номер буває на різних аукціонах: чужий лот не підставляємо.
  if (data.platform !== PLATFORM[auction] || String(data.lot_number) !== number) throw new Error('missing');
  return data;
}

const api = { find, toForm, findYard, readType, isRecalled, AUCTIONS, DEMO, live: !!LOT_SOURCE };
if (typeof module !== 'undefined') module.exports = api; else root.Lot = api;
})(this);
