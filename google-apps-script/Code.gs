/**
 * XANTIA DIGITAL · API de odómetro con Google Sheets
 * 1) Ejecutá setup() una sola vez desde el editor de Apps Script.
 * 2) Implementá como Aplicación web: ejecutar como vos / acceso cualquiera.
 * 3) Copiá la URL /exec y la clave que setup() muestra en el registro.
 *
 * La clave compartida evita escrituras casuales, pero al usar una webapp pública
 * no debe considerarse autenticación de alta seguridad.
 */
const PROP_SHEET_ID = 'XANTIA_SHEET_ID';
const PROP_API_KEY = 'XANTIA_API_KEY';
const CURRENT_TAB = 'Odometro';
const HISTORY_TAB = 'Historial';
const TRIPS_TAB = 'Viajes';
const CONFIG_TAB = 'Configuracion';
const FUEL_TAB = 'Combustible';
const FUEL_HISTORY_TAB = 'Historial combustible';

function setup() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(PROP_SHEET_ID);
  let ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('XANTIA DIGITAL · Odómetro');
    id = ss.getId();
    props.setProperty(PROP_SHEET_ID, id);
  }
  let current = ss.getSheetByName(CURRENT_TAB);
  if (!current) current = ss.insertSheet(CURRENT_TAB);
  if (current.getLastRow() === 0) {
    current.appendRow(['Kilómetros totales', 'Última actualización', 'Dispositivo']);
    current.appendRow([0, new Date(), 'setup']);
  }
  let history = ss.getSheetByName(HISTORY_TAB);
  if (!history) history = ss.insertSheet(HISTORY_TAB);
  if (history.getLastRow() === 0) history.appendRow(['Fecha', 'Kilómetros', 'Dispositivo', 'Acción']);
  let trips = ss.getSheetByName(TRIPS_TAB);
  if (!trips) trips = ss.insertSheet(TRIPS_TAB);
  if (trips.getLastRow() === 0) trips.appendRow(['ID del viaje', 'Inicio', 'Fin', 'Distancia (km)', 'Duración (seg)', 'Velocidad media (km/h)', 'Dispositivo']);
  let config = ss.getSheetByName(CONFIG_TAB);
  if (!config) config = ss.insertSheet(CONFIG_TAB);
  if (config.getLastRow() === 0) config.appendRow(['Clave de configuración', 'Valor', 'Última actualización', 'Dispositivo']);
  let fuel = ss.getSheetByName(FUEL_TAB);
  if (!fuel) fuel = ss.insertSheet(FUEL_TAB);
  if (fuel.getLastRow() === 0) fuel.appendRow(['Nivel configurado', 'Litros actuales', 'Km ciudad', 'Km ruta', 'Última actualización', 'Dispositivo', 'Km crucero']);
  else if (!fuel.getRange(1, 7).getValue()) fuel.getRange(1, 7).setValue('Km crucero');
  let fuelHistory = ss.getSheetByName(FUEL_HISTORY_TAB);
  if (!fuelHistory) fuelHistory = ss.insertSheet(FUEL_HISTORY_TAB);
  if (fuelHistory.getLastRow() === 0) fuelHistory.appendRow(['ID del registro', 'Fecha', 'Tipo', 'Litros', 'Nivel anterior', 'Nivel posterior', 'Dispositivo']);
  let key = props.getProperty(PROP_API_KEY);
  if (!key) {
    key = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty(PROP_API_KEY, key);
  }
  Logger.log('HOJA DE CÁLCULO: ' + ss.getUrl());
  Logger.log('CLAVE API (copiala ahora en XANTIA DIGITAL): ' + key);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!validKey_(p.key)) return output_({ ok: false, error: 'No autorizado' }, p.callback);
  const ss = openSheet_();
  if (p.action === 'config-read') {
    const config = ss.getSheetByName(CONFIG_TAB);
    const key = String(p.configKey || '');
    if (!config || !key) return output_({ ok: false, error: 'Configuración no encontrada' }, p.callback);
    const last = config.getLastRow();
    let value = '';
    if (last > 1) {
      const rows = config.getRange(2, 1, last - 1, 2).getValues();
      for (let i = rows.length - 1; i >= 0; i--) if (String(rows[i][0]) === key) { value = String(rows[i][1] || ''); break; }
    }
    return output_({ ok: true, configKey: key, value }, p.callback);
  }
  if (p.action === 'fuel-read') {
    const fuel = ss.getSheetByName(FUEL_TAB);
    const row = fuel && fuel.getLastRow() >= 2 ? fuel.getRange(2, 1, 1, 7).getValues()[0] : [false, '', 0, 0, '', '', 0];
    const history = ss.getSheetByName(FUEL_HISTORY_TAB), records = [];
    if (history && history.getLastRow() > 1) history.getRange(2, 1, history.getLastRow() - 1, 7).getValues().forEach(r => records.push({eventId:String(r[0] || ''), date:r[1] instanceof Date ? r[1].toISOString() : String(r[1] || ''), type:String(r[2] || ''), amount:Number(r[3]) || 0, before:r[4] === '' ? null : Number(r[4]), after:r[5] === '' ? null : Number(r[5]), deviceId:String(r[6] || '')}));
    return output_({ok:true, fuelConfigured:row[0] === true || String(row[0]).toLowerCase() === 'true', fuelLiters:row[1] === '' ? null : Number(row[1]), fuelCityKm:Number(row[2]) || 0, fuelRoadKm:Number(row[3]) || 0, fuelCruiseKm:Number(row[6]) || 0, updatedAt:row[4] instanceof Date ? row[4].toISOString() : String(row[4] || ''), deviceId:String(row[5] || ''), records}, p.callback);
  }
  if (p.action === 'trip-check') {
    const trips = ss.getSheetByName(TRIPS_TAB);
    const lastRow = trips ? trips.getLastRow() : 0;
    const found = Boolean(trips && lastRow > 1 && trips.getRange(2, 1, lastRow - 1, 1).createTextFinder(String(p.tripId || '')).matchEntireCell(true).findNext());
    return output_({ ok: true, saved: found }, p.callback);
  }
  if (p.action !== 'read') return output_({ ok: false, error: 'Acción no válida' }, p.callback);
  const sheet = ss.getSheetByName(CURRENT_TAB);
  const row = sheet.getLastRow() >= 2 ? sheet.getRange(2, 1, 1, 3).getValues()[0] : [0, new Date(), ''];
  return output_({
    ok: true,
    odoKm: Math.max(0, Number(row[0]) || 0),
    updatedAt: row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ''),
    deviceId: String(row[2] || '')
  }, p.callback);
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (!validKey_(p.key)) return ContentService.createTextOutput('UNAUTHORIZED');
  if (p.action === 'trip') return saveTrip_(p);
  if (p.action === 'fuel-sync') return saveFuel_(p);
  if (p.action === 'config-save') return saveConfig_(p);
  const km = Number(p.odoKm);
  if (!Number.isFinite(km) || km < 0 || km > 10000000) {
    return ContentService.createTextOutput('INVALID_KILOMETERS');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = openSheet_();
    const current = ss.getSheetByName(CURRENT_TAB);
    if (current.getLastRow() < 2) current.appendRow([0, new Date(), '']);
    const existing = Math.max(0, Number(current.getRange(2, 1).getValue()) || 0);
    const merged = Math.max(existing, km);
    const stamp = new Date();
    const device = String(p.deviceId || 'unknown').slice(0, 100);
    current.getRange(2, 1, 1, 3).setValues([[merged, stamp, device]]);
    if (merged > existing) {
      ss.getSheetByName(HISTORY_TAB).appendRow([stamp, merged, device, 'actualización']);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, odoKm: merged }));
  } finally {
    lock.releaseLock();
  }
}


function saveFuel_(p) {
  const configured = String(p.fuelConfigured || '').toLowerCase() === 'true';
  const liters = configured ? Number(p.fuelLiters) : '';
  const cityKm = Number(p.fuelCityKm), roadKm = Number(p.fuelRoadKm), cruiseKm = Number(p.fuelCruiseKm) || 0, updatedAt = p.updatedAt ? new Date(p.updatedAt) : new Date();
  if ((configured && (!Number.isFinite(liters) || liters < 0 || liters > 65)) || !Number.isFinite(cityKm) || cityKm < 0 || cityKm > 10000000 || !Number.isFinite(roadKm) || roadKm < 0 || roadKm > 10000000 || !Number.isFinite(cruiseKm) || cruiseKm < 0 || cruiseKm > roadKm || isNaN(updatedAt.getTime())) return ContentService.createTextOutput('INVALID_FUEL');
  let events = []; try { events = p.events ? JSON.parse(p.events) : []; } catch (error) { return ContentService.createTextOutput('INVALID_FUEL_EVENTS'); }
  if (!Array.isArray(events)) return ContentService.createTextOutput('INVALID_FUEL_EVENTS');
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const ss = openSheet_(); let current = ss.getSheetByName(FUEL_TAB);
    if (!current) { current = ss.insertSheet(FUEL_TAB); current.appendRow(['Nivel configurado', 'Litros actuales', 'Km ciudad', 'Km ruta', 'Última actualización', 'Dispositivo', 'Km crucero']); }
    if (!current.getRange(1, 7).getValue()) current.getRange(1, 7).setValue('Km crucero');
    if (current.getLastRow() < 2) current.appendRow([false, '', 0, 0, '', '', 0]);
    const old = current.getRange(2, 1, 1, 7).getValues()[0], oldTime = old[4] instanceof Date ? old[4].getTime() : (Date.parse(old[4]) || 0);
    if (updatedAt.getTime() >= oldTime) current.getRange(2, 1, 1, 7).setValues([[configured, configured ? liters : '', cityKm, roadKm, updatedAt, String(p.deviceId || 'unknown').slice(0, 100), cruiseKm]]);
    let history = ss.getSheetByName(FUEL_HISTORY_TAB);
    if (!history) { history = ss.insertSheet(FUEL_HISTORY_TAB); history.appendRow(['ID del registro', 'Fecha', 'Tipo', 'Litros', 'Nivel anterior', 'Nivel posterior', 'Dispositivo']); }
    const last = history.getLastRow(), known = new Set(last > 1 ? history.getRange(2, 1, last - 1, 1).getValues().flat().map(String) : []);
    events.forEach(event => {
      if (!event || !event.eventId || known.has(String(event.eventId))) return;
      const date = new Date(event.date); if (isNaN(date.getTime())) return;
      const amount = Number(event.amount) || 0, before = event.before === null || event.before === undefined ? '' : Number(event.before), after = event.after === null || event.after === undefined ? '' : Number(event.after);
      if (Math.abs(amount) > 65 || (before !== '' && (!Number.isFinite(before) || before < 0 || before > 65)) || (after !== '' && (!Number.isFinite(after) || after < 0 || after > 65))) return;
      history.appendRow([String(event.eventId).slice(0, 180), date, String(event.type || '').slice(0, 60), amount, before, after, String(event.deviceId || p.deviceId || 'unknown').slice(0, 100)]); known.add(String(event.eventId));
    });
    return ContentService.createTextOutput('FUEL_SAVED');
  } finally { lock.releaseLock(); }
}

function saveTrip_(p) {
  const tripId = String(p.tripId || '').slice(0, 180);
  const distanceKm = Number(p.distanceKm);
  const durationSec = Number(p.durationSec);
  const averageKmh = Number(p.averageKmh);
  const start = new Date(p.startedAt);
  const end = new Date(p.endedAt);
  if (!tripId || !Number.isFinite(distanceKm) || distanceKm <= 0 || distanceKm > 100000 ||
      !Number.isFinite(durationSec) || durationSec <= 0 || durationSec > 604800 ||
      !Number.isFinite(averageKmh) || averageKmh < 0 || averageKmh > 300 ||
      isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
    return ContentService.createTextOutput('INVALID_TRIP');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = openSheet_();
    let sheet = ss.getSheetByName(TRIPS_TAB);
    if (!sheet) {
      sheet = ss.insertSheet(TRIPS_TAB);
      sheet.appendRow(['ID del viaje', 'Inicio', 'Fin', 'Distancia (km)', 'Duración (seg)', 'Velocidad media (km/h)', 'Dispositivo']);
    }
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const duplicate = sheet.getRange(2, 1, lastRow - 1, 1).createTextFinder(tripId).matchEntireCell(true).findNext();
      if (duplicate) return ContentService.createTextOutput('DUPLICATE');
    }
    sheet.appendRow([tripId, start, end, distanceKm, durationSec, averageKmh, String(p.deviceId || 'unknown').slice(0, 100)]);
    return ContentService.createTextOutput('TRIP_SAVED');
  } finally {
    lock.releaseLock();
  }
}

function saveConfig_(p) {
  const configKey = String(p.configKey || '').slice(0, 80);
  const value = String(p.value || '').trim();
  if (configKey !== 'mapboxToken' || !value.startsWith('pk.') || value.length < 30 || value.length > 500) {
    return ContentService.createTextOutput('INVALID_CONFIG');
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = openSheet_();
    let sheet = ss.getSheetByName(CONFIG_TAB);
    if (!sheet) { sheet = ss.insertSheet(CONFIG_TAB); sheet.appendRow(['Clave de configuración', 'Valor', 'Última actualización', 'Dispositivo']); }
    const last = sheet.getLastRow();
    let row = 0;
    if (last > 1) {
      const found = sheet.getRange(2, 1, last - 1, 1).createTextFinder(configKey).matchEntireCell(true).findNext();
      if (found) row = found.getRow();
    }
    const values = [configKey, value, new Date(), String(p.deviceId || 'unknown').slice(0, 100)];
    if (row) sheet.getRange(row, 1, 1, 4).setValues([values]); else sheet.appendRow(values);
    return ContentService.createTextOutput('CONFIG_SAVED');
  } finally { lock.releaseLock(); }
}

function openSheet_() {
  const id = PropertiesService.getScriptProperties().getProperty(PROP_SHEET_ID);
  if (!id) throw new Error('Ejecutá setup() primero');
  return SpreadsheetApp.openById(id);
}

function validKey_(candidate) {
  const expected = PropertiesService.getScriptProperties().getProperty(PROP_API_KEY);
  return Boolean(expected && candidate && String(candidate) === expected);
}

function output_(data, callback) {
  const json = JSON.stringify(data);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$\.]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
