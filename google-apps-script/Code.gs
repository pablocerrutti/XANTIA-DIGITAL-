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
  if (p.action !== 'read' || !validKey_(p.key)) {
    return output_({ ok: false, error: 'No autorizado' }, p.callback);
  }
  const ss = openSheet_();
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
