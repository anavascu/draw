/* Draw it! - Firebase Realtime Database sin librerias (REST + EventSource). ES5. */
var FB = (function () {
  var BASE = 'https://draw-it-d8222-default-rtdb.europe-west1.firebasedatabase.app/drawit';
  // Pruebas: con ?test en la direccion se usa una zona aparte, sin tocar la partida de la familia.
  if (/[?&]test\b/.test(location.search)) { BASE += '/test'; }

  // ---- Escritura: una cola en orden, una peticion cada vez ----
  var queue = [];
  var busy = false;

  function url(path) {
    return BASE + (path || '') + '.json';
  }

  function request(method, path, body, cb) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url(path), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) { return; }
      var data = null;
      try { data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
      cb(xhr.status >= 200 && xhr.status < 300, data);
    };
    xhr.send(body === undefined ? null : JSON.stringify(body));
  }

  function next() {
    if (busy || !queue.length) { return; }
    var op = queue.shift();
    busy = true;
    request(op.method, op.path, op.body, function (ok) {
      if (!ok && op.tries < 3) {
        op.tries++;
        queue.unshift(op);
        busy = false;
        setTimeout(next, 800);
        return;
      }
      busy = false;
      next();
    });
  }

  function send(method, path, body) {
    queue.push({ method: method, path: path, body: body, tries: 0 });
    next();
  }

  // Trazos: se juntan en un solo PATCH mientras otra peticion esta en marcha.
  function addSegment(key, seg) {
    var last = queue[queue.length - 1];
    if (last && last.merge) {
      last.body[key] = seg;
    } else {
      var body = {};
      body[key] = seg;
      queue.push({ method: 'PATCH', path: '/strokes', body: body, tries: 0, merge: true });
    }
    next();
  }

  function clearStrokes() {
    // Quita los trazos que aun no se han enviado.
    var keep = [];
    for (var i = 0; i < queue.length; i++) {
      if (!queue[i].merge) { keep.push(queue[i]); }
    }
    queue = keep;
    send('DELETE', '/strokes');
  }

  function get(path, cb) {
    request('GET', path, undefined, function (ok, data) { cb(ok, data); });
  }

  // ---- Lectura en directo ----
  // onChange(path, data, isPatch) - path relativo a /drawit, como "/" o "/strokes/s0004".
  function listen(onChange, onStatus) {
    if (window.EventSource) {
      var es = new EventSource(url(''));
      var handle = function (isPatch) {
        return function (ev) {
          var msg;
          try { msg = JSON.parse(ev.data); } catch (e) { return; }
          if (msg) { onChange(msg.path, msg.data, isPatch); }
        };
      };
      es.addEventListener('put', handle(false), false);
      es.addEventListener('patch', handle(true), false);
      es.onopen = function () { if (onStatus) { onStatus(true); } };
      es.onerror = function () { if (onStatus) { onStatus(false); } };
      return;
    }
    // Sin EventSource: preguntar cada poco.
    var poll = function () {
      get('', function (ok, data) {
        if (onStatus) { onStatus(ok); }
        if (ok) { onChange('/', data, false); }
        setTimeout(poll, 600);
      });
    };
    poll();
  }

  // Aplica un cambio (put o patch) a una copia local de los datos.
  function apply(tree, path, data, isPatch) {
    var parts = path.split('/');
    var keys = [];
    for (var i = 0; i < parts.length; i++) { if (parts[i]) { keys.push(parts[i]); } }
    if (!keys.length && !isPatch) { return data && typeof data === 'object' ? data : {}; }
    if (!tree || typeof tree !== 'object') { tree = {}; }
    var node = tree;
    var n = isPatch ? keys.length : keys.length - 1;
    for (var j = 0; j < n; j++) {
      if (!node[keys[j]] || typeof node[keys[j]] !== 'object') { node[keys[j]] = {}; }
      node = node[keys[j]];
    }
    if (isPatch) {
      for (var k in data) {
        if (data.hasOwnProperty(k)) {
          if (data[k] === null) { delete node[k]; } else { node[k] = data[k]; }
        }
      }
    } else {
      var last = keys[keys.length - 1];
      if (data === null) { delete node[last]; } else { node[last] = data; }
    }
    return tree;
  }

  return {
    send: send,
    addSegment: addSegment,
    clearStrokes: clearStrokes,
    get: get,
    listen: listen,
    apply: apply
  };
})();
