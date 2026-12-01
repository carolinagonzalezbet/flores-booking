/**
 * API de programación y booking (Flores y Lechugas · La Comitiva · Nocturno)
 *
 * Web App de Google Apps Script que lee y escribe las hojas de programación.
 * La app web (carpeta web/) le habla con tres operaciones, con los mismos nombres
 * que usa el conector de Google Sheets de claude.ai:
 *
 *   get_spreadsheet  { spreadsheetId, ranges: ['Programación!A1:N1200', ...] }
 *   update_values    { spreadsheetId, range: 'Programación!B10:F10', values: [[...]] }
 *   append_values    { spreadsheetId, range: 'Programación!A1', values: [[...]] }
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   TOKEN      (opcional) texto que la app debe enviar como apiToken.
 *   SHEET_IDS  (recomendado) IDs de hojas permitidas, separados por coma.
 *              Si está vacío, se permite cualquier hoja a la que tenga acceso la cuenta que publica.
 *
 * Publicar: Implementar → Nueva implementación → Aplicación web
 *   Ejecutar como: Yo · Quién tiene acceso: según tu sistema (ver README, "Seguridad").
 */

function doGet() {
  return json_({ ok: true, message: 'API de programación activa' });
}

function doPost(e) {
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();

    var token = props.getProperty('TOKEN') || '';
    if (token && req.token !== token) return json_({ ok: false, error: 'Token inválido' });

    var input = req.input || {};
    var id = String(input.spreadsheetId || '');
    if (!id) return json_({ ok: false, error: 'Falta spreadsheetId' });

    var allowed = String(props.getProperty('SHEET_IDS') || '')
      .split(',').map(function (s) { return s.trim(); }).filter(String);
    if (allowed.length && allowed.indexOf(id) < 0) return json_({ ok: false, error: 'Hoja no permitida' });

    var ss = SpreadsheetApp.openById(id);

    if (req.tool === 'get_spreadsheet') {
      return json_({ ok: true, result: read_(ss, input.ranges || []) });
    }
    if (req.tool === 'update_values') {
      return withLock_(function () {
        var values = normalize_(input.values);
        var range = ss.getRange(input.range);
        range.offset(0, 0, values.length, values[0].length).setValues(values);
        return json_({ ok: true, result: { updatedRange: input.range, updatedRows: values.length } });
      });
    }
    if (req.tool === 'append_values') {
      return withLock_(function () {
        var sheet = ss.getRange(input.range).getSheet();
        var values = normalize_(input.values);
        var start = sheet.getLastRow() + 1;
        sheet.getRange(start, 1, values.length, values[0].length).setValues(values);
        return json_({ ok: true, result: { appendedFromRow: start, updatedRows: values.length } });
      });
    }
    return json_({ ok: false, error: 'Operación no soportada: ' + req.tool });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

/* Devuelve la misma forma que spreadsheets.get con includeGridData:
   { sheets: [ { properties: { title }, data: [ { rowData: [ { values: [ { formattedValue, effectiveValue } ] } ] } ] } ] } */
function read_(ss, ranges) {
  var tz = ss.getSpreadsheetTimeZone();
  var sheets = [];
  ranges.forEach(function (a1) {
    var range;
    try { range = ss.getRange(a1); } catch (e) { return; }
    var shown = range.getDisplayValues();
    var raw = range.getValues();
    var last = shown.length;
    while (last > 0 && shown[last - 1].join('') === '') last--;
    var rowData = [];
    for (var r = 0; r < last; r++) {
      var values = [];
      for (var c = 0; c < shown[r].length; c++) {
        var cell = {};
        if (shown[r][c] !== '') cell.formattedValue = shown[r][c];
        var v = raw[r][c];
        if (v instanceof Date) cell.effectiveValue = { numberValue: serial_(v, tz) };
        else if (typeof v === 'number') cell.effectiveValue = { numberValue: v };
        else if (typeof v === 'boolean') cell.effectiveValue = { boolValue: v };
        else if (v !== '') cell.effectiveValue = { stringValue: String(v) };
        values.push(cell);
      }
      rowData.push({ values: values });
    }
    sheets.push({ properties: { title: range.getSheet().getName() }, data: [{ startRow: range.getRow() - 1, rowData: rowData }] });
  });
  return { sheets: sheets };
}

/* Fecha → número de serie de Sheets (días desde 1899-12-30), en la zona horaria de la hoja. */
function serial_(d, tz) {
  var p = Utilities.formatDate(d, tz, 'yyyy-MM-dd').split('-');
  return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 86400000);
}

/* Filas rectangulares; '2027-01-14' se guarda como fecha real. */
function normalize_(values) {
  if (!values || !values.length) throw new Error('No hay valores para escribir');
  var width = values.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
  return values.map(function (row) {
    var out = row.slice();
    while (out.length < width) out.push('');
    return out.map(function (v) {
      if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
        var p = v.split('-');
        return new Date(+p[0], +p[1] - 1, +p[2]);
      }
      return v === null || v === undefined ? '' : v;
    });
  });
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
