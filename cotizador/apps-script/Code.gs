/**
 * API del Cotizador Grupo La Comitiva (La Comitiva · Flores y Lechugas · Nocturno).
 *
 * Guarda todo en la hoja de cálculo a la que está vinculado este script:
 *   Cotizaciones : una fila por cotización (columnas legibles + datos completos al final).
 *   Catálogo     : una fila por producto. Se pueden corregir precios aquí directamente.
 *   Config       : ajustes, consecutivo y datos del catálogo.
 *
 * Operaciones (POST con cuerpo JSON en texto plano):
 *   { token, op: 'get',    path: 'config/ajustes' }
 *   { token, op: 'list',   collection: 'cotizaciones', orderBy: 'numero', dir: 'desc', limit: 500 }
 *   { token, op: 'set',    path: 'cotizaciones/c977', data: {...} }
 *   { token, op: 'update' | 'delete' | 'acquire' | 'release', ... }
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   TOKEN     (recomendado) clave que también va en config.js de la web.
 *   SHEET_ID  (opcional) solo si el script NO está vinculado a la hoja.
 */

var HOJA_COT = 'Cotizaciones', HOJA_CAT = 'Catálogo', HOJA_CFG = 'Config';
var COT_HDR = ['Número', 'ID', 'Estado', 'Sede', 'Cliente', 'Tipo de evento', 'Fecha evento', 'Personas',
  'Total', 'Por persona', 'Asesor', 'Creada', 'Actualizada', 'Datos (no editar)'];
var COT_DATA_COL = 14, CHUNK = 45000;
var CAT_HDR = ['ID', 'CLAVE', 'PRODUCTO', 'DESCRIPCION', 'GRUPO', 'TIEMPO', 'MENU_EVENTOS', 'PRECIO', 'OTROS (no editar)'];
var CAT_KEYS = ['id', 'c', 'n', 'd', 'g', 't', 'e', 'p'];

function doGet() {
  return json_({ ok: true, app: 'cotizador', hora: new Date().toISOString() });
}

function doPost(e) {
  try {
    var b = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var tok = PropertiesService.getScriptProperties().getProperty('TOKEN') || '';
    if (tok && b.token !== tok) return json_({ ok: false, error: 'Clave (token) inválida' });
    var r;
    switch (b.op) {
      case 'get': r = get_(b.path); break;
      case 'list': r = list_(b); break;
      case 'set': r = withLock_(function () { return set_(b.path, b.data); }); break;
      case 'update': r = withLock_(function () {
        var cur = get_(b.path);
        return set_(b.path, Object.assign({}, cur.exists ? cur.data : {}, b.data || {}));
      }); break;
      case 'delete': r = withLock_(function () { return del_(b.path); }); break;
      case 'acquire': r = withLock_(function () { return acquire_(b); }); break;
      case 'release': r = withLock_(function () { return release_(b); }); break;
      default: throw new Error('Operación desconocida: ' + b.op);
    }
    return json_({ ok: true, result: r });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  }
}

/** Ejecuta esto una vez desde el editor para crear las pestañas. */
function prepararHoja() {
  sheet_(HOJA_COT, COT_HDR); sheet_(HOJA_CAT, CAT_HDR); sheet_(HOJA_CFG, ['Clave', 'Valor']);
}

/* ---------- lectura ---------- */
function parts_(path) {
  var p = String(path || '').split('/');
  if (p.length !== 2 || !p[0] || !p[1]) throw new Error('Ruta inválida: ' + path);
  return { col: p[0], id: p[1] };
}

function get_(path) {
  var p = parts_(path);
  if (p.col === 'config') {
    var c = cfgGet_(p.id);
    return c === null ? { exists: false } : { exists: true, data: c };
  }
  if (p.col === 'cotizaciones') {
    var f = findCot_(p.id);
    return f ? { exists: true, data: f.data } : { exists: false };
  }
  if (p.col === 'catalogo') {
    if (p.id !== 'parte-1') return { exists: false };
    var cat = catDoc_();
    return cat ? { exists: true, data: cat } : { exists: false };
  }
  throw new Error('Colección desconocida: ' + p.col);
}

function list_(b) {
  var col = String(b.collection || '');
  if (col === 'catalogo') {
    var cat = catDoc_();
    return cat ? [{ id: 'parte-1', data: cat }] : [];
  }
  if (col === 'config') {
    var sh = sheet_(HOJA_CFG, ['Clave', 'Valor']), v = sh.getDataRange().getValues(), out = [];
    for (var i = 1; i < v.length; i++) if (v[i][0]) out.push({ id: String(v[i][0]), data: parse_(v[i][1]) });
    return out;
  }
  if (col === 'cotizaciones') {
    var all = readCots_().map(function (r) { return { id: r.id, data: r.data }; });
    if (b.orderBy) {
      var k = b.orderBy, dir = b.dir === 'desc' ? -1 : 1;
      all.sort(function (x, y) {
        var a = x.data[k], c = y.data[k];
        return (a > c ? 1 : a < c ? -1 : 0) * dir;
      });
    }
    if (b.limit) all = all.slice(0, +b.limit);
    return all;
  }
  throw new Error('Colección desconocida: ' + col);
}

/* ---------- escritura ---------- */
function set_(path, data) {
  var p = parts_(path);
  data = data || {};
  if (p.col === 'config') { cfgSet_(p.id, data); return true; }
  if (p.col === 'cotizaciones') { writeCot_(p.id, data); return true; }
  if (p.col === 'catalogo') {
    var n = +String(p.id).replace('parte-', '') || 1;
    writeCat_(data.items || [], n === 1);
    cfgSet_('catalogo_meta', { fuente: data.fuente || '', actualizado: data.actualizado || '' });
    return true;
  }
  throw new Error('Colección desconocida: ' + p.col);
}

function del_(path) {
  var p = parts_(path);
  if (p.col === 'config') {
    var sh = sheet_(HOJA_CFG, ['Clave', 'Valor']), r = cfgRow_(sh, p.id);
    if (r) sh.deleteRow(r);
    return true;
  }
  if (p.col === 'cotizaciones') {
    var f = findCot_(p.id);
    if (f) sheet_(HOJA_COT, COT_HDR).deleteRow(f.row);
    return true;
  }
  if (p.col === 'catalogo') {
    if (p.id === 'parte-1') writeCat_([], true);
    return true; // las demás partes viven en la misma hoja
  }
  throw new Error('Colección desconocida: ' + p.col);
}

/* ---------- reserva corta (para el consecutivo) ---------- */
function acquire_(b) {
  var props = PropertiesService.getScriptProperties(), key = 'LEASE|' + b.path, now = Date.now();
  var cur = parse_(props.getProperty(key));
  if (cur && cur.until > now && cur.holder !== b.holder) return { acquired: false, holder: cur.holder };
  props.setProperty(key, JSON.stringify({ holder: b.holder || '', until: now + Math.min(+b.ttlMs || 5000, 60000) }));
  return { acquired: true };
}
function release_(b) {
  var props = PropertiesService.getScriptProperties(), key = 'LEASE|' + b.path;
  var cur = parse_(props.getProperty(key));
  if (cur && cur.holder === b.holder) props.deleteProperty(key);
  return { released: true };
}

/* ---------- Cotizaciones ---------- */
function readCots_() {
  var sh = sheet_(HOJA_COT, COT_HDR), last = sh.getLastRow(), lc = Math.max(sh.getLastColumn(), COT_DATA_COL);
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, lc).getValues(), out = [];
  for (var i = 0; i < v.length; i++) {
    var id = String(v[i][1] || ''); if (!id) continue;
    var d = parse_(v[i].slice(COT_DATA_COL - 1).join(''));
    if (d) out.push({ id: id, row: i + 2, data: d });
  }
  return out;
}
function findCot_(id) {
  var sh = sheet_(HOJA_COT, COT_HDR), last = sh.getLastRow();
  if (last < 2) return null;
  var ids = sh.getRange(2, 2, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) {
      var row = i + 2, lc = Math.max(sh.getLastColumn(), COT_DATA_COL);
      var chunks = sh.getRange(row, COT_DATA_COL, 1, lc - COT_DATA_COL + 1).getValues()[0];
      return { row: row, data: parse_(chunks.join('')) };
    }
  }
  return null;
}
function writeCot_(id, q) {
  var sh = sheet_(HOJA_COT, COT_HDR), f = findCot_(id);
  var row = f ? f.row : sh.getLastRow() + 1;
  var cli = q.cliente || {}, res = q.resumen || {};
  var vis = [q.numero || '', id, q.estado || '', q.sede || '', cli.nombre || '', q.tipo || '', q.fecha || '',
    q.personas || '', res.total || 0, res.per || 0, q.asesor || '', q.creada || '', q.actualizada || ''];
  sh.getRange(row, 1, 1, vis.length).setValues([vis]);
  var js = JSON.stringify(q), chunks = [];
  for (var i = 0; i < js.length; i += CHUNK) chunks.push(js.slice(i, i + CHUNK));
  var lc = Math.max(sh.getLastColumn(), COT_DATA_COL), width = Math.max(chunks.length, lc - COT_DATA_COL + 1);
  while (chunks.length < width) chunks.push('');
  var rg = sh.getRange(row, COT_DATA_COL, 1, width);
  rg.setNumberFormat('@'); rg.setValues([chunks]);
}

/* ---------- Catálogo ---------- */
function catDoc_() {
  var sh = sheet_(HOJA_CAT, CAT_HDR), last = sh.getLastRow();
  if (last < 2) return null;
  var v = sh.getRange(2, 1, last - 1, CAT_HDR.length).getValues(), items = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i]; if (!String(r[2]).trim()) continue;
    var it = parse_(r[8]) || {};
    it.id = String(r[0] || ('p' + (i + 1)));
    it.c = r[1] === '' ? null : String(r[1]);
    it.n = String(r[2]); it.d = String(r[3] || ''); it.g = String(r[4] || ''); it.t = String(r[5] || '');
    it.e = /^(si|sí|1|true|x)$/i.test(String(r[6]).trim()) ? 1 : 0;
    it.p = Math.round(+String(r[7]).replace(/[^0-9.-]/g, '') || 0);
    items.push(it);
  }
  var meta = cfgGet_('catalogo_meta') || {};
  return { items: items, fuente: meta.fuente || '', actualizado: meta.actualizado || '' };
}
function writeCat_(items, replace) {
  var sh = sheet_(HOJA_CAT, CAT_HDR);
  if (replace && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, CAT_HDR.length).clearContent();
  if (!items.length) return;
  var rows = items.map(function (it) {
    var otros = {};
    Object.keys(it).forEach(function (k) { if (CAT_KEYS.indexOf(k) < 0) otros[k] = it[k]; });
    return [it.id || '', it.c == null ? '' : String(it.c), it.n || '', it.d || '', it.g || '', it.t || '',
      it.e ? 'SI' : 'NO', +it.p || 0, Object.keys(otros).length ? JSON.stringify(otros) : ''];
  });
  var start = replace ? 2 : sh.getLastRow() + 1;
  var rg = sh.getRange(start, 1, rows.length, CAT_HDR.length);
  sh.getRange(start, 1, rows.length, 7).setNumberFormat('@');
  sh.getRange(start, 9, rows.length, 1).setNumberFormat('@');
  rg.setValues(rows);
}

/* ---------- Config ---------- */
function cfgRow_(sh, key) {
  var last = sh.getLastRow(); if (last < 2) return 0;
  var v = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]) === key) return i + 2;
  return 0;
}
function cfgGet_(key) {
  var sh = sheet_(HOJA_CFG, ['Clave', 'Valor']), r = cfgRow_(sh, key);
  return r ? parse_(sh.getRange(r, 2).getValue()) : null;
}
function cfgSet_(key, val) {
  var sh = sheet_(HOJA_CFG, ['Clave', 'Valor']), r = cfgRow_(sh, key) || sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, 2).setNumberFormat('@').setValues([[key, JSON.stringify(val)]]);
}

/* ---------- utilidades ---------- */
function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function sheet_(name, hdr) {
  var ss = ss_(), sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, hdr.length).setValues([hdr]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}
function parse_(s) { try { return s === '' || s == null ? null : JSON.parse(s); } catch (e) { return null; } }
function withLock_(fn) {
  var l = LockService.getScriptLock(); l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
