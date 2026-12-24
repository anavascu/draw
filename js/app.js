/* Draw it! - logica del juego. El iPad manda; la tele solo mira. ES5. */
(function () {
  var W = 1000, H = 625;          // tamano logico de la pizarra (16:10, aprovecha la tele y el iPad)
  var PEN = 10;                    // grosor del rotulador
  var HELP = { ander: 'trace', ewan: 'picture' };   // ayudas para los que aun no leen bien
  var COLORS = ['#222222', '#e53935', '#1e88e5', '#43a047', '#fdd835', '#fb8c00', '#6d4c41', '#8e24aa'];

  function $(id) { return document.getElementById(id); }
  function show(el) { el.className = el.className.replace(/\s*hidden/g, ''); }
  function hide(el) { if (el.className.indexOf('hidden') < 0) { el.className += ' hidden'; } }
  function hasClass(el, c) { return (' ' + el.className + ' ').indexOf(' ' + c + ' ') >= 0; }
  function setClass(el, c, on) {
    var has = hasClass(el, c);
    if (on && !has) { el.className += ' ' + c; }
    if (!on && has) { el.className = (' ' + el.className + ' ').replace(' ' + c + ' ', ' ').replace(/^\s+|\s+$/g, ''); }
  }
  function store(k, v) { try { if (v === undefined) { return localStorage.getItem('drawit.' + k); } localStorage.setItem('drawit.' + k, v); } catch (e) { } return null; }
  function name(id) { return FACES.BY_ID[id] ? FACES.BY_ID[id].name : ''; }
  function ratio() { var r = window.devicePixelRatio || 1; return r > 2 ? 2 : r; }
  function onTap(el, fn) { el.onclick = function (e) { if (e) { e.preventDefault(); } fn(); }; }

  // ---------- Pizarra (comun a tele e iPad) ----------
  function parsePts(p) {
    if (typeof p !== 'string') { return p || []; }
    var a = p.split(','), out = [];
    for (var i = 0; i < a.length; i++) { out.push(+a[i]); }
    return out;
  }

  function drawSeg(ctx, canvas, seg) {
    var p = parsePts(seg.p);
    if (p.length < 2) { return; }
    var s = canvas.width / W;
    ctx.strokeStyle = COLORS[seg.c] || COLORS[0];
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = PEN * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (p.length === 2) {
      ctx.beginPath();
      ctx.arc(p[0] * s, p[1] * s, PEN * s / 2, 0, Math.PI * 2, false);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(p[0] * s, p[1] * s);
    for (var i = 2; i < p.length; i += 2) { ctx.lineTo(p[i] * s, p[i + 1] * s); }
    ctx.stroke();
  }

  function clearBoard(ctx, canvas) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Coloca el lienzo 4:3 lo mas grande posible dentro de "wrap".
  function fit(canvas, box, wrap) {
    var aw = wrap.clientWidth, ah = wrap.clientHeight;
    if (!aw || !ah) { return false; }
    var w = aw, h = aw * H / W;
    if (h > ah) { h = ah; w = ah * W / H; }
    w = Math.floor(w); h = Math.floor(h);
    var el = box || canvas;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.left = Math.floor((aw - w) / 2) + 'px';
    el.style.top = Math.floor((ah - h) / 2) + 'px';
    if (box) { canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; }
    canvas.width = Math.round(w * ratio());
    canvas.height = Math.round(h * ratio());
    return true;
  }

  // ---------- Elegir aparato ----------
  var roleFocus = 0;
  var roleBtns = [$('btnTv'), $('btnPad')];

  function paintRoleFocus() {
    for (var i = 0; i < roleBtns.length; i++) { setClass(roleBtns[i], 'focus', i === roleFocus); }
  }

  function showRole() {
    mode = 'role';
    hide($('tv')); hide($('pad')); show($('role'));
    roleFocus = store('role') === 'pad' ? 1 : 0;
    paintRoleFocus();
  }

  function startRole(r) {
    store('role', r);
    hide($('role'));
    if (r === 'tv') { startTv(); } else { startPad(); }
  }

  onTap(roleBtns[0], function () { startRole('tv'); });
  onTap(roleBtns[1], function () { startRole('pad'); });

  var mode = 'role';
  document.onkeydown = function (e) {
    e = e || window.event;
    var k = e.keyCode;
    if (mode === 'role') {
      if (k === 37 || k === 38) { roleFocus = 0; paintRoleFocus(); e.preventDefault(); }
      else if (k === 39 || k === 40) { roleFocus = 1; paintRoleFocus(); e.preventDefault(); }
      else if (k === 13) { e.preventDefault(); startRole(roleFocus === 0 ? 'tv' : 'pad'); }
    } else if (mode === 'tv') {
      keepAwake();
      // Boton "atras" del mando (461 en LG) o Esc: volver a elegir aparato.
      if (k === 461 || k === 27 || k === 8) { e.preventDefault(); location.hash = ''; location.reload(); }
    }
  };

  // =====================================================================
  // TELE
  // =====================================================================
  var tv = { started: false, data: {}, drawn: {}, ctx: null, faces: {} };

  function startTv() {
    mode = 'tv';
    show($('tv'));
    tv.ctx = $('tvCanvas').getContext('2d');
    tvLayout();
    if (!tv.started) {
      tv.started = true;
      FB.listen(tvOnChange, function (ok) { setClass($('tvStatus'), 'off', !ok); });
      window.onresize = function () { if (mode === 'tv') { tvLayout(); } else if (mode === 'pad') { padLayout(); } };
    }
    tvRender();
    keepAwake();
  }

  // Que la tele no se ponga en reposo: un video blanco diminuto en bucle y, si el
  // navegador lo permite, el bloqueo de pantalla (Wake Lock).
  var awakeStarted = false;
  function keepAwake() {
    var v = $('awake');
    if (v && v.paused) {
      v.muted = true;
      try { var p = v.play(); if (p && p['catch']) { p['catch'](function () { }); } } catch (e) { }
    }
    if (navigator.wakeLock && navigator.wakeLock.request && !tv.lock) {
      try {
        navigator.wakeLock.request('screen')['then'](function (l) {
          tv.lock = l;
          l.addEventListener('release', function () { tv.lock = null; });
        }, function () { });
      } catch (e2) { }
    }
    if (!awakeStarted) {
      awakeStarted = true;
      setInterval(keepAwake, 30000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { keepAwake(); } }, false);
    }
  }

  function tvLayout() {
    fit($('tvCanvas'), $('tvBoard'), $('tvBoardWrap'));
    tvRedraw();
  }

  function tvOnChange(path, data, isPatch) {
    tv.data = FB.apply(tv.data, path, data, isPatch) || {};
    if (path === '/' || path.indexOf('/strokes') === 0) { tvStrokes(); }
    if (path === '/' || path.indexOf('/game') === 0) { tvRender(); }
  }

  function sortedKeys(o) {
    var k = [];
    for (var x in o) { if (o.hasOwnProperty(x)) { k.push(x); } }
    k.sort();
    return k;
  }

  function tvRedraw() {
    var c = $('tvCanvas');
    clearBoard(tv.ctx, c);
    tv.drawn = {};
    var st = tv.data.strokes || {};
    var keys = sortedKeys(st);
    for (var i = 0; i < keys.length; i++) { drawSeg(tv.ctx, c, st[keys[i]]); tv.drawn[keys[i]] = true; }
  }

  function tvStrokes() {
    var st = tv.data.strokes || {};
    for (var d in tv.drawn) {
      if (tv.drawn.hasOwnProperty(d) && !st[d]) { tvRedraw(); return; }
    }
    var keys = sortedKeys(st), c = $('tvCanvas');
    for (var i = 0; i < keys.length; i++) {
      if (!tv.drawn[keys[i]]) { drawSeg(tv.ctx, c, st[keys[i]]); tv.drawn[keys[i]] = true; }
    }
  }

  function face(id, size) {
    return FACES.canvas(id, size);
  }

  function facesHtml(box, ids, size) {
    box.innerHTML = '';
    for (var i = 0; i < ids.length; i++) { box.appendChild(face(ids[i], size)); }
  }

  function tvRender() {
    var g = tv.data.game;
    var top = $('tvTopText'), topFace = $('tvTopFace'), ov = $('tvOverlay'), turn = $('tvTurn');
    topFace.innerHTML = '';
    turn.innerHTML = '';
    hide($('tvHintBox'));
    if (!g || !g.players || !g.players.length) {
      top.innerHTML = 'Draw it!';
      ov.innerHTML = '<div>Waiting for the iPad…</div><div class="note">On the iPad, open <b>anavascu.github.io/draw</b> and tap <b>iPad</b>.</div>';
      show(ov);
      $('tvScores').innerHTML = '';
      return;
    }
    tvScores(g);
    if (g.state === 'end') {
      top.innerHTML = 'Game over!';
      var best = -1, win = [];
      for (var i = 0; i < g.players.length; i++) {
        var p = (g.scores && g.scores[g.players[i]]) || 0;
        if (p > best) { best = p; win = [g.players[i]]; } else if (p === best) { win.push(g.players[i]); }
      }
      if (best <= 0) { win = []; }
      var txt = best <= 0 ? 'No points this time!' : (win.length === 1 ? name(win[0]) + ' wins!' : 'It\'s a tie!');
      ov.innerHTML = '<div class="faces" id="ovFaces"></div><div class="word">' + txt + '</div>' +
        resultHtml(g.result) + '<div class="note">Well done, everyone!</div>';
      facesHtml($('ovFaces'), win, 280);
      show(ov);
      return;
    }
    topFace.appendChild(face(g.drawer, 120));
    turn.innerHTML = 'Turn ' + Math.min(g.turn + 1, g.total) + ' of ' + g.total;
    if (g.state === 'draw') {
      // Aviso de pista, siempre visible mientras se dibuja (igual que el boton del iPad).
      var lv = g.clue || 0;
      $('tvHint').innerHTML = g.hint || '';
      setClass($('tvHint'), 'long', !!g.hint && g.hint.length > 18);
      $('tvClue').innerHTML = clueLabel(lv);
      setClass($('tvClue'), 'off', lv >= 2);
      show($('tvHintBox'));
      top.innerHTML = name(g.drawer) + ' is drawing';
      hide(ov);
      return;
    }
    // state "pass": entre turnos
    top.innerHTML = name(g.drawer) + ', take the iPad!';
    var html = '';
    if (g.result && g.result.type === 'guess') {
      html = '<div class="faces" id="ovFaces"></div><div>' + name(g.result.who) + ' guessed it! +1</div>' +
        '<div class="note">It was</div><div class="word">' + g.result.word + '</div>' +
        '<div class="note">Next: ' + name(g.drawer) + '</div>';
    } else if (g.result && g.result.type === 'skip') {
      html = '<div>Nobody guessed it.</div><div class="note">It was</div><div class="word">' + g.result.word + '</div>' +
        '<div class="note">Next: ' + name(g.drawer) + '</div>';
    } else {
      html = '<div class="faces" id="ovFaces"></div><div>' + name(g.drawer) + ' draws first!</div>' +
        '<div class="note">Everyone else: look at the TV and shout your guess.</div>';
    }
    ov.innerHTML = html;
    if ($('ovFaces')) { facesHtml($('ovFaces'), [g.result && g.result.type === 'guess' ? g.result.who : g.drawer], 280); }
    show(ov);
  }

  function resultHtml(r) {
    if (!r || !r.word) { return ''; }
    return '<div class="note">The last word was <b>' + r.word + '</b></div>';
  }

  function tvScores(g) {
    var box = $('tvScores');
    box.innerHTML = '';
    setClass(box, 'many', g.players.length > 5);
    var list = g.players.slice(0);
    if (g.state === 'end') {
      list.sort(function (a, b) { return ((g.scores[b] || 0) - (g.scores[a] || 0)); });
    }
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      var row = document.createElement('div');
      row.className = 'score' + (g.state !== 'end' && id === g.drawer ? ' drawing' : '');
      row.appendChild(face(id, 120));
      var n = document.createElement('div'); n.className = 'name'; n.innerHTML = name(id);
      var p = document.createElement('div'); p.className = 'pts'; p.innerHTML = (g.scores && g.scores[id]) || 0;
      row.appendChild(n); row.appendChild(p);
      box.appendChild(row);
    }
  }

  // =====================================================================
  // iPAD
  // =====================================================================
  var pad = {
    game: null, word: null, color: 0, selected: {}, rounds: 2,
    segs: [], seq: 0, cur: null, sent: 0, touchId: null, timer: null, ctx: null
  };

  function panes(which) {
    var all = ['padSetup', 'padPass', 'padDraw', 'padEnd'];
    for (var i = 0; i < all.length; i++) { if (all[i] === which) { show($(all[i])); } else { hide($(all[i])); } }
  }

  function startPad() {
    mode = 'pad';
    show($('pad'));
    pad.ctx = $('padCanvas').getContext('2d');
    window.onresize = function () {
      if (mode !== 'pad') { return; }
      padLayout();
      if (!hasClass($('padSetup'), 'hidden')) { setupFaces(); }
    };
    buildColors();
    loadUsed();
    padSetup();
    FB.get('/game', function (ok, g) {
      if (ok && g && g.players && g.state !== 'end') { pad.saved = g; show($('btnContinue')); }
    });
  }

  function saveGame() {
    FB.send('PUT', '/game', pad.game);
  }

  // ---- Inicio: jugadores y rondas ----
  function padSetup() {
    panes('padSetup');
    pad.selected = {};          // nadie elegido al empezar
    pad.rounds = +(store('rounds') || 2) || 2;
    setupFaces();
    $('roundsNum').innerHTML = pad.rounds;
    updateStart();
  }

  // Caras de la pantalla de inicio, del tamano que quepa en la pantalla (sin tener que deslizar).
  function setupFaces() {
    var h = window.innerHeight, w = window.innerWidth;
    var perRow = w < 700 ? 3 : 4;
    var rows = Math.ceil(FACES.PEOPLE.length / perRow);
    var size = Math.floor((h - 230) / rows) - 76;
    var byWidth = Math.floor(Math.min(w - 40, 900) / perRow) - 46;
    if (size > byWidth) { size = byWidth; }
    if (size > 144) { size = 144; }
    if (size < 56) { size = 56; }
    var box = $('setupFaces');
    box.innerHTML = '';
    for (var j = 0; j < FACES.PEOPLE.length; j++) {
      box.appendChild(faceButton(FACES.PEOPLE[j].id, function (id, btn) {
        pad.selected[id] = !pad.selected[id];
        setClass(btn, 'on', pad.selected[id]);
        updateStart();
      }, pad.selected[FACES.PEOPLE[j].id], size));
    }
  }

  function faceButton(id, fn, on, size) {
    var b = document.createElement('button');
    b.className = 'fbtn' + (on ? ' on' : '');
    size = size || (window.innerWidth < 700 ? 96 : 144);
    b.style.width = (size + 26) + 'px';
    b.appendChild(face(id, size));
    var t = document.createElement('div');
    t.innerHTML = name(id);
    b.appendChild(t);
    b.onclick = function () { fn(id, b); };
    return b;
  }

  function selectedPlayers() {
    var out = [];
    for (var i = 0; i < FACES.PEOPLE.length; i++) { if (pad.selected[FACES.PEOPLE[i].id]) { out.push(FACES.PEOPLE[i].id); } }
    return out;
  }

  function updateStart() {
    var n = selectedPlayers().length;
    $('btnStart').disabled = n < 2;
    $('btnStart').innerHTML = n < 2 ? 'Pick 2 or more' : 'Start! (' + n + ' players)';
  }

  onTap($('roundsMinus'), function () { if (pad.rounds > 1) { pad.rounds--; } $('roundsNum').innerHTML = pad.rounds; });
  onTap($('roundsPlus'), function () { if (pad.rounds < 9) { pad.rounds++; } $('roundsNum').innerHTML = pad.rounds; });
  onTap($('btnChange'), function () { location.hash = ''; showRole(); });

  function newGame(players, rounds) {
    var scores = {};
    for (var i = 0; i < players.length; i++) { scores[players[i]] = 0; }
    pad.game = {
      state: 'pass', players: players, rounds: rounds, total: rounds * players.length, turn: 0,
      drawer: players[Math.floor(Math.random() * players.length)], scores: scores, result: null
    };
    store('players', players.join(','));
    store('rounds', String(rounds));
    padClearBoard(true);
    saveGame();
    padPass();
  }

  onTap($('btnStart'), function () {
    var pl = selectedPlayers();
    if (pl.length >= 2) { newGame(pl, pad.rounds); }
  });
  onTap($('btnContinue'), function () {
    pad.game = pad.saved;
    if (!pad.game.scores) { pad.game.scores = {}; }
    if (pad.game.state === 'draw') { pad.game.state = 'pass'; saveGame(); }
    padPass();
  });

  // ---- Pasar el iPad ----
  function padPass() {
    var g = pad.game;
    panes('padPass');
    var r = $('passResult');
    if (g.result && g.result.type === 'guess') { r.innerHTML = name(g.result.who) + ' guessed <b>' + g.result.word + '</b>! +1'; }
    else if (g.result && g.result.type === 'skip') { r.innerHTML = 'Nobody guessed <b>' + g.result.word + '</b>.'; }
    else { r.innerHTML = ''; }
    $('passFace').innerHTML = '';
    $('passFace').appendChild(face(g.drawer, window.innerWidth < 700 ? 200 : 300));
    $('passTitle').innerHTML = 'Pass the iPad to ' + name(g.drawer) + '!';
    $('btnShow').innerHTML = 'I\'m ' + name(g.drawer) + '! Show my word';
  }

  onTap($('btnShow'), function () {
    pad.word = pickWord();
    pad.game.state = 'draw';
    resetHint();
    padClearBoard(true);
    saveGame();
    padDraw();
  });

  var endArmed = false;
  onTap($('btnEnd'), function () {
    if (!endArmed) {
      endArmed = true;
      $('btnEnd').innerHTML = 'Tap again to end the game';
      setTimeout(function () { endArmed = false; $('btnEnd').innerHTML = 'End game'; }, 3000);
      return;
    }
    endArmed = false;
    $('btnEnd').innerHTML = 'End game';
    pad.game.state = 'end';
    saveGame();
    padEnd();
  });

  // ---- Palabras ----
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Palabras usadas: se guardan en el iPad y en Firebase (si Safari borra su memoria, no se
  // pierden). No se repite ninguna hasta haberlas usado todas. La palabra del turno solo se
  // apunta en Firebase cuando el turno acaba, asi la tele nunca la recibe antes de tiempo.
  function loadUsed() {
    pad.used = {};
    pad.pending = [];
    var local = (store('used') || '').split('|');
    for (var i = 0; i < local.length; i++) { if (local[i]) { pad.used[local[i]] = true; } }
    FB.get('/used', function (ok, data) {
      if (!ok || typeof data !== 'string') { return; }
      var list = data.split('|');
      for (var j = 0; j < list.length; j++) { if (list[j]) { pad.used[list[j]] = true; } }
    });
  }

  function saveUsed() {
    var list = [];
    for (var w in pad.used) { if (pad.used.hasOwnProperty(w)) { list.push(w); } }
    var txt = list.join('|');
    store('used', txt);
    FB.send('PUT', '/used', txt);
  }

  function pickWord() {
    var free = [], i, w;
    var shown = {};
    for (i = 0; i < pad.pending.length; i++) { shown[pad.pending[i]] = true; }
    for (i = 0; i < WORDS.length; i++) {
      w = WORDS[i][0];
      if (!pad.used[w] && !shown[w]) { free.push(i); }
    }
    if (!free.length) {
      // Ya han salido todas: se empieza otra vez.
      pad.used = {};
      saveUsed();
      for (i = 0; i < WORDS.length; i++) { if (!shown[WORDS[i][0]]) { free.push(i); } }
    }
    var pick = WORDS[free[Math.floor(Math.random() * free.length)]];
    pad.pending.push(pick[0]);
    return pick;
  }

  function wordsDone() {
    for (var i = 0; i < pad.pending.length; i++) { pad.used[pad.pending[i]] = true; }
    pad.pending = [];
    saveUsed();
  }

  // ---- Pista ----
  // 1: una raya por letra. 2: ademas, la primera letra. Se ve en la tele hasta que acaba el turno.
  function hintText(word, level) {
    var parts = word.split(' '), out = [], first = true;
    for (var i = 0; i < parts.length; i++) {
      var ch = [];
      for (var j = 0; j < parts[i].length; j++) {
        var c = parts[i].charAt(j);
        if (/[A-Za-z]/.test(c)) {
          ch.push(level >= 2 && first ? c.toUpperCase() : '_');
          first = false;
        } else {
          ch.push(c);
        }
      }
      out.push(ch.join(' '));
    }
    return out.join('   ');
  }

  // El mismo boton (y en el mismo sitio) en el iPad y en la tele.
  function paintHintButton() {
    var b = $('btnHint');
    var lv = pad.hintLevel || 0;
    b.disabled = lv >= 2;   // tras la segunda pista queda en flojito
    b.innerHTML = clueLabel(lv);
    var pat = lv ? hintText(pad.word[0], lv) : '';
    $('padClue').innerHTML = pat;
    setClass($('padClue'), 'long', pat.length > 18);
    $('padWord').innerHTML = '<small>Draw this:</small>' + pad.word[0];
  }

  onTap($('btnHint'), function () {
    if ((pad.hintLevel || 0) >= 2) { return; }
    pad.hintLevel = (pad.hintLevel || 0) + 1;
    pad.game.hint = hintText(pad.word[0], pad.hintLevel);
    pad.game.clue = pad.hintLevel;
    saveGame();
    paintHintButton();
  });

  function resetHint() {
    pad.hintLevel = 0;
    pad.game.hint = null;
    pad.game.clue = 0;
  }

  function clueLabel(lv) {
    return '<span class="bulb">💡</span>' + (lv === 0 ? 'Clue?' : (lv === 1 ? 'Another clue?' : 'No more clues'));
  }

  // ---- Dibujar ----
  function buildColors() {
    var box = $('colors');
    box.innerHTML = '';
    for (var i = 0; i < COLORS.length; i++) {
      var b = document.createElement('button');
      b.className = 'color' + (i === pad.color ? ' on' : '');
      b.style.background = COLORS[i];
      b.setAttribute('data-c', i);
      b.onclick = function () {
        pad.color = +this.getAttribute('data-c');
        var all = $('colors').childNodes;
        for (var k = 0; k < all.length; k++) { setClass(all[k], 'on', k === pad.color); }
      };
      box.appendChild(b);
    }
  }

  function padDraw() {
    panes('padDraw');
    hide($('padPick'));
    // Ander (aun no lee): dibujito grande y el dibujo en flojito para seguirlo.
    // Ewan: dibujito al lado de la palabra.
    var help = HELP[pad.game.drawer] || '';
    setClass($('padDraw'), 'ander', help === 'trace');
    setClass($('padDraw'), 'picture', help === 'picture');
    // Ewan solo ve el dibujito si lo pide con el boton.
    $('padHint').innerHTML = help === 'trace' ? pad.word[1] : '';
    if (help === 'picture') { show($('btnPic')); } else { hide($('btnPic')); }
    paintHintButton();
    padLayout();
  }

  function padLayout() {
    if (hasClass($('padDraw'), 'hidden')) { return; }
    var c = $('padCanvas');
    fit(c, null, $('padBoardWrap'));
    clearBoard(pad.ctx, c);
    drawTrace();
    for (var i = 0; i < pad.segs.length; i++) { drawSeg(pad.ctx, c, pad.segs[i]); }
  }

  // El dibujo a realizar, muy flojito, para que Ander lo pueda repasar (solo en el iPad).
  function drawTrace() {
    var c = $('padCanvas');
    if (!pad.game || HELP[pad.game.drawer] !== 'trace' || !pad.word || !c.width) { return; }
    var ctx = pad.ctx;
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = Math.round(c.height * 0.72) + 'px sans-serif';
    ctx.fillText(pad.word[1], c.width / 2, c.height * 0.54);
    ctx.restore();
  }

  function padClearBoard(send) {
    pad.segs = [];
    pad.cur = null;
    pad.seq = 0;
    var c = $('padCanvas');
    if (pad.ctx && c.width) { clearBoard(pad.ctx, c); drawTrace(); }
    if (send) { FB.clearStrokes(); }
  }

  function key() {
    var s = String(pad.seq++);
    while (s.length < 5) { s = '0' + s; }
    return 's' + s;
  }

  function point(clientX, clientY) {
    var c = $('padCanvas'), r = c.getBoundingClientRect();
    var x = Math.round((clientX - r.left) / r.width * W);
    var y = Math.round((clientY - r.top) / r.height * H);
    return [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))];
  }

  function penDown(x, y) {
    pad.cur = { c: pad.color, p: [x, y], keys: [] };
    pad.segs.push(pad.cur);
    pad.sent = 0;
    drawSeg(pad.ctx, $('padCanvas'), { c: pad.color, p: [x, y] });
    if (!pad.timer) { pad.timer = setInterval(flush, 90); }
  }

  function penMove(x, y) {
    var cur = pad.cur;
    if (!cur) { return; }
    var n = cur.p.length;
    var lx = cur.p[n - 2], ly = cur.p[n - 1];
    if (Math.abs(x - lx) + Math.abs(y - ly) < 3) { return; }
    cur.p.push(x, y);
    drawSeg(pad.ctx, $('padCanvas'), { c: cur.c, p: [lx, ly, x, y] });
  }

  function penUp() {
    flush();
    pad.cur = null;
    if (pad.timer) { clearInterval(pad.timer); pad.timer = null; }
  }

  // Envia a la tele lo dibujado desde el ultimo envio.
  function flush() {
    var cur = pad.cur;
    if (!cur) { return; }
    var n = cur.p.length;
    if (pad.sent >= n) { return; }
    var from = pad.sent === 0 ? 0 : pad.sent - 2;   // empieza en el ultimo punto enviado
    var pts = cur.p.slice(from, n);
    var k = key();
    cur.keys.push(k);
    FB.addSegment(k, { c: cur.c, p: pts.join(',') });
    pad.sent = n;
  }

  (function bindCanvas() {
    var c = $('padCanvas');
    c.addEventListener('touchstart', function (e) {
      e.preventDefault();
      if (pad.touchId !== null) { return; }
      var t = e.changedTouches[0];
      pad.touchId = t.identifier;
      var p = point(t.clientX, t.clientY);
      penDown(p[0], p[1]);
    }, false);
    c.addEventListener('touchmove', function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (t.identifier === pad.touchId) { var p = point(t.clientX, t.clientY); penMove(p[0], p[1]); }
      }
    }, false);
    var end = function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === pad.touchId) { pad.touchId = null; penUp(); }
      }
    };
    c.addEventListener('touchend', end, false);
    c.addEventListener('touchcancel', end, false);
    var mouse = false;
    c.addEventListener('mousedown', function (e) { mouse = true; var p = point(e.clientX, e.clientY); penDown(p[0], p[1]); }, false);
    window.addEventListener('mousemove', function (e) { if (mouse) { var p = point(e.clientX, e.clientY); penMove(p[0], p[1]); } }, false);
    window.addEventListener('mouseup', function () { if (mouse) { mouse = false; penUp(); } }, false);
  })();

  // Que la pagina no se mueva al dibujar en el iPad.
  document.addEventListener('touchmove', function (e) { if (mode === 'pad' && !hasClass($('padDraw'), 'hidden')) { e.preventDefault(); } }, false);

  // Deshacer: quita el ultimo trazo del iPad y de la tele.
  onTap($('btnUndo'), function () {
    if (pad.cur || !pad.segs.length) { return; }
    var last = pad.segs.pop();
    var gone = {};
    for (var i = 0; i < (last.keys || []).length; i++) { gone[last.keys[i]] = null; }
    if (last.keys && last.keys.length) { FB.send('PATCH', '/strokes', gone); }
    padLayout();
  });

  var clearArmed = false;
  onTap($('btnClear'), function () {
    if (!clearArmed) {
      clearArmed = true;
      $('btnClear').innerHTML = 'Sure?';
      setClass($('btnClear'), 'warn', true);
      setTimeout(function () { clearArmed = false; $('btnClear').innerHTML = 'Clear'; setClass($('btnClear'), 'warn', false); }, 2500);
      return;
    }
    clearArmed = false;
    $('btnClear').innerHTML = 'Clear';
    setClass($('btnClear'), 'warn', false);
    padClearBoard(true);
  });

  onTap($('btnPic'), function () {
    $('padHint').innerHTML = pad.word[1];
    hide($('btnPic'));
  });

  onTap($('btnNewWord'), function () {
    pad.word = pickWord();
    if (pad.game.clue) { resetHint(); saveGame(); } else { resetHint(); }
    padClearBoard(true);
    padDraw();
  });

  // ---- Fin del turno ----
  // Se dibuja por turnos, siempre en el mismo orden: todos dibujan las mismas veces.
  function nextTurn(result) {
    var g = pad.game;
    var i = 0;
    for (var k = 0; k < g.players.length; k++) { if (g.players[k] === g.drawer) { i = k; } }
    g.result = result;
    g.hint = null;
    g.clue = 0;
    wordsDone();
    g.turn++;
    g.drawer = g.players[(i + 1) % g.players.length];
    g.state = g.turn >= g.total ? 'end' : 'pass';
    saveGame();
    if (g.state === 'end') { padEnd(); } else { padPass(); }
  }

  onTap($('btnSkip'), function () {
    nextTurn({ type: 'skip', word: pad.word[0] });
  });

  onTap($('btnGot'), function () {
    var g = pad.game, box = $('pickFaces');
    box.innerHTML = '';
    for (var i = 0; i < g.players.length; i++) {
      if (g.players[i] === g.drawer) { continue; }
      box.appendChild(faceButton(g.players[i], function (id) {
        g.scores[id] = (g.scores[id] || 0) + 1;
        nextTurn({ type: 'guess', who: id, word: pad.word[0] });
      }, false));
    }
    show($('padPick'));
  });
  onTap($('btnPickBack'), function () { hide($('padPick')); });

  // ---- Final ----
  function padEnd() {
    var g = pad.game;
    panes('padEnd');
    var list = g.players.slice(0);
    list.sort(function (a, b) { return (g.scores[b] || 0) - (g.scores[a] || 0); });
    var best = g.scores[list[0]] || 0;
    var box = $('endList');
    box.innerHTML = '';
    // Que la lista y los botones quepan en la pantalla sin deslizar.
    var per = Math.floor((window.innerHeight - 240) / list.length);
    var fs = per - 24;
    if (fs > 100) { fs = 100; }
    if (fs < 40) { fs = 40; }
    setClass(box, 'many', fs < 90);
    for (var i = 0; i < list.length; i++) {
      var row = document.createElement('div');
      var pts = g.scores[list[i]] || 0;
      row.className = 'end-row' + (best > 0 && pts === best ? ' win' : '');
      row.appendChild(face(list[i], fs));
      var n = document.createElement('div'); n.className = 'name'; n.innerHTML = name(list[i]) + (best > 0 && pts === best ? ' 🏆' : '');
      var p = document.createElement('div'); p.className = 'pts'; p.innerHTML = pts;
      row.appendChild(n); row.appendChild(p);
      box.appendChild(row);
    }
  }

  onTap($('btnAgain'), function () { newGame(pad.game.players, pad.game.rounds); });
  onTap($('btnNew'), function () {
    hide($('btnContinue'));
    FB.send('DELETE', '/game');
    padClearBoard(true);
    padSetup();
  });

  // ---------- Version nueva ----------
  // Si se ha publicado una version nueva, recargar con ella (el navegador guarda copias viejas).
  function checkVersion() {
    if (typeof BUILD === 'undefined' || BUILD.indexOf('BUILD') >= 0) { return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'version.txt?t=' + new Date().getTime(), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4 || xhr.status !== 200) { return; }
      var v = (xhr.responseText || '').replace(/\s/g, '');
      if (!v || v === BUILD || location.search.indexOf('v=' + v) >= 0) { return; }
      // En el iPad no interrumpir una partida: solo en la pantalla de inicio.
      if (mode === 'pad' && hasClass($('padSetup'), 'hidden')) { return; }
      location.replace(location.pathname + '?v=' + v + (/[?&]test\b/.test(location.search) ? '&test' : '') + location.hash);
    };
    xhr.send(null);
  }
  checkVersion();
  setInterval(checkVersion, 5 * 60 * 1000);

  // ---------- Arranque ----------
  // Se puede entrar directo con #tv o #ipad en la direccion.
  var h = (location.hash || '').toLowerCase();
  if (h === '#tv') { hide($('role')); startTv(); }
  else if (h === '#ipad' || h === '#pad') { hide($('role')); startPad(); }
  else { showRole(); }
})();
