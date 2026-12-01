/*
 * Puente entre el cotizador y Google Sheets (vía Apps Script).
 * Ofrece la misma interfaz que usa el cotizador dentro de claude.ai
 * (claude.use('db') y claude.use('downloads')), así el código del cotizador no cambia.
 */
(function () {
  if (window.claude && window.claude.use) return; // dentro de claude.ai: usar lo nativo
  var C = window.COT_CONFIG || {};
  var copy = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };

  function call(op, args) {
    var body = Object.assign({ token: C.apiToken || '', op: op }, args || {});
    return fetch(C.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { var e = new Error(j.error || 'Error del servidor'); e.code = 'server'; throw e; }
      return j.result;
    });
  }

  var subs = [];
  function docSnap(path, r) {
    return { id: path.split('/').pop(), exists: !!(r && r.exists), data: function () { return r && r.exists ? copy(r.data) : undefined; } };
  }
  function colSnap(list) {
    list = list || [];
    return { size: list.length, empty: !list.length,
      docs: list.map(function (d) { return { id: d.id, exists: true, data: function () { return copy(d.data); } }; }) };
  }
  function listArgs(path, o) { return { collection: path, orderBy: o.orderBy || '', dir: o.dir || 'asc', limit: o.limit || 0 }; }
  function run(s) {
    var p = s.kind === 'doc'
      ? call('get', { path: s.path }).then(function (r) { s.cb(docSnap(s.path, r)); })
      : call('list', listArgs(s.path, s.opts)).then(function (r) { s.cb(colSnap(r)); });
    p.catch(function (e) { if (s.err) s.err(e); });
  }
  function refreshAll() { subs.forEach(run); }
  var t = null;
  function afterWrite(x) { clearTimeout(t); t = setTimeout(refreshAll, 700); return x; }
  setInterval(function () { if (!document.hidden) refreshAll(); }, C.refreshMs || 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshAll(); });
  function watch(s) { subs.push(s); run(s); return function () { subs = subs.filter(function (x) { return x !== s; }); }; }

  function docRef(path) {
    return {
      id: path.split('/').pop(), path: path,
      get: function () { return call('get', { path: path }).then(function (r) { return docSnap(path, r); }); },
      set: function (data) { return call('set', { path: path, data: copy(data) }).then(afterWrite); },
      update: function (data) { return call('update', { path: path, data: copy(data) }).then(afterWrite); },
      delete: function () { return call('delete', { path: path }).then(afterWrite); },
      acquire: function (o) { o = o || {}; return call('acquire', { path: path, holder: o.holder || '', ttlMs: o.ttlMs || 5000 }); },
      release: function (o) { o = o || {}; return call('release', { path: path, holder: o.holder || '' }); },
      onSnapshot: function (cb, err) { return watch({ kind: 'doc', path: path, cb: cb, err: err }); }
    };
  }
  function query(path, opts) {
    return {
      path: path,
      doc: function (id) { return docRef(path + '/' + id); },
      orderBy: function (f, dir) { return query(path, Object.assign({}, opts, { orderBy: f, dir: dir || 'asc' })); },
      limit: function (n) { return query(path, Object.assign({}, opts, { limit: n })); },
      get: function () { return call('list', listArgs(path, opts)).then(colSnap); },
      onSnapshot: function (cb, err) { return watch({ kind: 'col', path: path, opts: opts, cb: cb, err: err }); }
    };
  }
  var db = { doc: docRef, collection: function (p) { return query(p, {}); } };

  var downloads = {
    save: function (o) {
      var b = o.data instanceof Blob ? o.data : new Blob([o.data], { type: 'text/plain;charset=utf-8' });
      var u = URL.createObjectURL(b), a = document.createElement('a');
      a.href = u; a.download = o.filename || 'archivo'; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 2000);
      return Promise.resolve();
    }
  };

  window.claude = {
    use: function (name) {
      if (name === 'downloads') return Promise.resolve(downloads);
      if (name === 'db') return Promise.resolve(C.apiUrl ? db : null);
      return Promise.resolve(null);
    }
  };
})();
