/* VIN -> поля анкети. Джерело: відкрита база NHTSA (США), без ключа, браузер звертається прямо до неї.
   VIN не показує майданчик, документ і пошкодження: їх обирає клієнт. */
(function (root) {
'use strict';
const Lot = typeof module !== 'undefined' ? require('./lot.js') : root.Lot;
const SOURCE = 'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/';

// Повний VIN або перші 11 знаків: останні 6 аукціони часто ховають зірочками. I, O, Q у VIN не буває.
function clean(text) {
  const vin = text.toUpperCase().replace(/[\s-]/g, '').replace(/[*X]{6}$/, '').replace(/\*+$/, '');
  return /^[A-HJ-NPR-Z0-9]{11,17}$/.test(vin) ? vin : '';
}

// Контрольна цифра (9-й знак) обов'язкова для авто з ринку США й Канади.
function checksumOk(vin) {
  if (vin.length < 17) return true;
  const value = (c) => /\d/.test(c) ? +c : { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 }[c];
  const sum = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2].reduce((s, w, i) => s + w * value(vin[i]), 0);
  return vin[8] === (sum % 11 === 10 ? 'X' : String(sum % 11));
}

function readFuel(r) {
  const level = r.ElectrificationLevel || '', fuels = `${r.FuelTypePrimary} ${r.FuelTypeSecondary}`;
  if (/mild|fcev|fuel cell/i.test(level) || /hydrogen|fuel cell/i.test(fuels)) return ''; // хай вирішить людина
  if (/BEV/.test(level)) return 'electric';
  if (/HEV/.test(level)) return 'hybrid';
  const electric = /electric/i.test(fuels);
  if (electric) return /gasoline|diesel|flex|ethanol/i.test(fuels) ? 'hybrid' : 'electric';
  if (/diesel/i.test(fuels)) return 'diesel';
  return /gasoline|ethanol|flex/i.test(fuels) ? 'petrol' : '';
}

function toForm(r) {
  const nice = (s) => /^[A-Z]{4,}$/.test(s) ? s[0] + s.slice(1).toLowerCase() : s;
  const title = [r.ModelYear, nice(r.Make || ''), r.Model, r.Trim].filter(Boolean).join(' ');
  const fuel = readFuel(r), year = +r.ModelYear || 0;
  const cc = Math.round(parseFloat(r.DisplacementCC)) || 0, kwh = r.BatteryKWh_to ? 0 : parseFloat(r.BatteryKWh) || 0;
  return {
    title,
    raw: { year: r.ModelYear || '', type: r.BodyClass || r.VehicleType || '', fuel: [r.FuelTypePrimary, r.FuelTypeSecondary, r.ElectrificationLevel].filter(Boolean).join(', '), volume: '' },
    fields: { year, type: Lot.readType(`${r.VehicleType} ${r.BodyClass}`, `${title} ${r.Series || ''}`), fuel, volume: fuel === 'electric' ? kwh : cc, recall: Lot.isRecalled(title, year) }
  };
}

/* Помилки: 'missing' = авто немає в базі, 'offline' = база не відповіла. */
async function find(vin) {
  let r;
  try {
    const res = await fetch(`${SOURCE}${vin}?format=json`, { signal: AbortSignal.timeout(15000) });
    r = (await res.json()).Results[0];
  } catch (e) { throw new Error('offline'); }
  const found = toForm(r);
  // Самого року мало: так база відповідає на VIN не з американського ринку.
  if (!r.Make || !(found.fields.type || found.fields.fuel || found.fields.volume)) throw new Error('missing');
  return found;
}

const api = { find, clean, checksumOk, toForm };
if (typeof module !== 'undefined') module.exports = api; else root.Vin = api;
})(this);
