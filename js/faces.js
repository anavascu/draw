/* Draw it! - caricaturas de la familia dibujadas con codigo (solo la cara). ES5. */
var FACES = (function () {
  var SKIN = '#f3c9a2';
  var SKIN_DARK = '#e0a982';

  var PEOPLE = [
    { id: 'papi', name: 'Papi', shirt: '#3f6fb5' },
    { id: 'mami', name: 'Mami', shirt: '#d6457a' },
    { id: 'adelyn', name: 'Adelyn', shirt: '#8e5bd1' },
    { id: 'ewan', name: 'Ewan', shirt: '#e8892b' },
    { id: 'ander', name: 'Ander', shirt: '#3fae5a' },
    { id: 'maria', name: 'Aunt Maria', shirt: '#2a9d9a' },
    { id: 'santi', name: 'Uncle Santi', shirt: '#55606e' }
  ];

  var BY_ID = {};
  for (var i = 0; i < PEOPLE.length; i++) { BY_ID[PEOPLE[i].id] = PEOPLE[i]; }

  // Cada persona: forma de la cara y detalles.
  var LOOK = {
    papi:   { w: 58, h: 78, jaw: 22, neck: 34, iris: '#6f7a3c', hair: '#2b2118', brow: '#2b2118' },
    mami:   { w: 60, h: 74, jaw: 34, neck: 32, iris: '#4a2a17', hair: '#6b4426', brow: '#4a3020', lashes: true },
    adelyn: { w: 58, h: 70, jaw: 36, neck: 28, iris: '#4a2a17', hair: '#a87a48', brow: '#7a5530', lashes: true },
    ewan:   { w: 64, h: 70, jaw: 46, neck: 46, iris: '#4a2a17', hair: '#a87a48', brow: '#7a5530' },
    ander:  { w: 60, h: 66, jaw: 42, neck: 28, iris: '#4a2a17', hair: '#e3a35e', brow: '#c07f45' },
    maria:  { w: 58, h: 74, jaw: 32, neck: 30, iris: '#4a2a17', hair: '#2a1c15', brow: '#2a1c15', lashes: true },
    santi:  { w: 62, h: 76, jaw: 38, neck: 40, iris: '#3b2416', hair: '#151515', brow: '#151515' }
  };

  function ell(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.arc(0, 0, 1, 0, Math.PI * 2, false);
    ctx.restore();
  }

  function fill(ctx, color) { ctx.fillStyle = color; ctx.fill(); }

  function headPath(ctx, L) {
    var w = L.w, h = L.h, j = L.jaw;
    ctx.beginPath();
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(w * 0.95, -h, w, -h * 0.45, w, -h * 0.05);
    ctx.bezierCurveTo(w, h * 0.55, j, h, 0, h);
    ctx.bezierCurveTo(-j, h, -w, h * 0.55, -w, -h * 0.05);
    ctx.bezierCurveTo(-w, -h * 0.45, -w * 0.95, -h, 0, -h);
    ctx.closePath();
  }

  function shoulders(ctx, P, L) {
    ctx.beginPath();
    ctx.moveTo(-95, 130);
    ctx.bezierCurveTo(-95, 92, -60, 84, -L.neck * 0.6, 82);
    ctx.lineTo(L.neck * 0.6, 82);
    ctx.bezierCurveTo(60, 84, 95, 92, 95, 130);
    ctx.closePath();
    fill(ctx, P.shirt);
  }

  function neck(ctx, L) {
    ctx.beginPath();
    ctx.moveTo(-L.neck / 2, L.h - 30);
    ctx.lineTo(-L.neck / 2, 88);
    ctx.quadraticCurveTo(0, 98, L.neck / 2, 88);
    ctx.lineTo(L.neck / 2, L.h - 30);
    ctx.closePath();
    fill(ctx, SKIN_DARK);
  }

  function ears(ctx, L) {
    ell(ctx, -L.w + 2, 8, 11, 16); fill(ctx, SKIN);
    ell(ctx, L.w - 2, 8, 11, 16); fill(ctx, SKIN);
    ell(ctx, -L.w + 3, 8, 5, 9); fill(ctx, SKIN_DARK);
    ell(ctx, L.w - 3, 8, 5, 9); fill(ctx, SKIN_DARK);
  }

  function eyes(ctx, L) {
    var xs = [-23, 23];
    for (var i = 0; i < 2; i++) {
      var x = xs[i];
      ell(ctx, x, 0, 15, 17); fill(ctx, '#ffffff');
      ctx.lineWidth = 2; ctx.strokeStyle = '#3a2a22'; ctx.stroke();
      ell(ctx, x + 1, 3, 9, 10); fill(ctx, L.iris);
      ell(ctx, x + 1, 3, 4.5, 5); fill(ctx, '#111111');
      ell(ctx, x + 4, -1, 2.6, 2.6); fill(ctx, '#ffffff');
      if (L.lashes) {
        ctx.beginPath();
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#1e1410'; ctx.lineCap = 'round';
        var s = x < 0 ? -1 : 1;
        ctx.moveTo(x + s * 11, -12); ctx.lineTo(x + s * 17, -18);
        ctx.moveTo(x + s * 15, -6); ctx.lineTo(x + s * 21, -10);
        ctx.stroke();
      }
    }
    // cejas
    ctx.lineCap = 'round';
    ctx.strokeStyle = L.brow;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-36, -24); ctx.quadraticCurveTo(-24, -32, -11, -25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -25); ctx.quadraticCurveTo(24, -32, 36, -24); ctx.stroke();
  }

  function noseAndCheeks(ctx) {
    ctx.strokeStyle = '#c98a64'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, 10); ctx.quadraticCurveTo(-9, 24, 0, 25); ctx.quadraticCurveTo(5, 25, 7, 22); ctx.stroke();
    ctx.globalAlpha = 0.35;
    ell(ctx, -36, 26, 10, 7); fill(ctx, '#f07b7b');
    ell(ctx, 36, 26, 10, 7); fill(ctx, '#f07b7b');
    ctx.globalAlpha = 1;
  }

  function smile(ctx, wide) {
    var w = wide || 20;
    ctx.beginPath();
    ctx.moveTo(-w, 38);
    ctx.quadraticCurveTo(0, 60, w, 38);
    ctx.quadraticCurveTo(0, 48, -w, 38);
    ctx.closePath();
    fill(ctx, '#a33a3a');
    ctx.strokeStyle = '#7a2626'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  // Ewan: sonrisa grande con un diente que falta.
  function grinGap(ctx) {
    ctx.beginPath();
    ctx.moveTo(-26, 36);
    ctx.quadraticCurveTo(0, 70, 26, 36);
    ctx.closePath();
    fill(ctx, '#7c2424');
    // dientes de arriba
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-26, 36);
    ctx.quadraticCurveTo(0, 70, 26, 36);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    var tx = [-22, -13, -4, 5, 14];
    for (var i = 0; i < tx.length; i++) {
      if (i === 2) { continue; } // el hueco
      ctx.fillRect(tx[i], 34, 8, 11);
    }
    ell(ctx, 0, 62, 12, 7); fill(ctx, '#e06a6a'); // lengua
    ctx.restore();
    ctx.strokeStyle = '#5e1c1c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-26, 36); ctx.quadraticCurveTo(0, 70, 26, 36); ctx.closePath(); ctx.stroke();
  }

  // ---- Pelos ----
  function longBack(ctx, color, bottom, width, tipColor) {
    ctx.beginPath();
    ctx.moveTo(0, -86);
    ctx.bezierCurveTo(width, -88, width + 6, -20, width, bottom - 15);
    ctx.quadraticCurveTo(width - 8, bottom, width - 30, bottom);
    ctx.lineTo(-width + 30, bottom);
    ctx.quadraticCurveTo(-width + 8, bottom, -width, bottom - 15);
    ctx.bezierCurveTo(-width - 6, -20, -width, -88, 0, -86);
    ctx.closePath();
    if (tipColor) {
      var g = ctx.createLinearGradient(0, -20, 0, bottom);
      g.addColorStop(0, color);
      g.addColorStop(0.55, color);
      g.addColorStop(1, tipColor);
      ctx.fillStyle = g;
      ctx.fill();
    } else {
      fill(ctx, color);
    }
  }

  // Pelo de delante con raya; partX = donde va la raya; down = hasta donde baja por los lados.
  function partedFront(ctx, L, color, partX, down) {
    var w = L.w + 8;
    ctx.beginPath();
    ctx.moveTo(partX, -L.h - 10);
    ctx.bezierCurveTo(-w * 0.9, -L.h - 12, -w - 4, -40, -w + 2, down);
    ctx.lineTo(-L.w + 14, down);
    ctx.bezierCurveTo(-L.w + 10, -20, -36, -48, partX, -L.h + 14);
    ctx.bezierCurveTo(36, -48, L.w - 10, -20, L.w - 14, down);
    ctx.lineTo(w - 2, down);
    ctx.bezierCurveTo(w + 4, -40, w * 0.9, -L.h - 12, partX, -L.h - 10);
    ctx.closePath();
    fill(ctx, color);
    // raya
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(partX, -L.h - 9); ctx.lineTo(partX, -L.h + 12); ctx.stroke();
  }

  function hairPapi(ctx, L) {
    // gris en los laterales
    ctx.beginPath();
    ctx.moveTo(-L.w - 2, -10); ctx.quadraticCurveTo(-L.w - 4, -50, -40, -64);
    ctx.lineTo(-34, -52); ctx.quadraticCurveTo(-L.w + 8, -40, -L.w + 6, -6); ctx.closePath();
    fill(ctx, L.hair);
    ctx.beginPath();
    ctx.moveTo(L.w + 2, -10); ctx.quadraticCurveTo(L.w + 4, -50, 40, -64);
    ctx.lineTo(34, -52); ctx.quadraticCurveTo(L.w - 8, -40, L.w - 6, -6); ctx.closePath();
    fill(ctx, L.hair);
    // parte de arriba, con entradas y peinado hacia un lado
    ctx.beginPath();
    ctx.moveTo(-44, -60);
    ctx.bezierCurveTo(-50, -92, 40, -98, 50, -62);
    ctx.quadraticCurveTo(46, -50, 36, -54);   // entrada derecha
    ctx.quadraticCurveTo(20, -66, 6, -60);
    ctx.quadraticCurveTo(-14, -52, -28, -62); // flequillo hacia un lado
    ctx.quadraticCurveTo(-36, -52, -44, -60);  // entrada izquierda
    ctx.closePath();
    fill(ctx, L.hair);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -78); ctx.quadraticCurveTo(0, -90, 36, -70); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, -68); ctx.quadraticCurveTo(8, -80, 30, -64); ctx.stroke();
  }

  function hairEwan(ctx, L) {
    var pts = [[-66, -6], [-74, -40], [-58, -50], [-70, -78], [-40, -76], [-38, -104], [-14, -86],
      [2, -112], [16, -88], [40, -106], [42, -78], [72, -82], [60, -52], [76, -38], [66, -6],
      [56, -30], [44, -44], [26, -40], [14, -54], [0, -42], [-14, -54], [-26, -40], [-44, -46], [-56, -30]];
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) { ctx.lineTo(pts[i][0], pts[i][1]); }
    ctx.closePath();
    ctx.lineJoin = 'round';
    fill(ctx, L.hair);
    ctx.strokeStyle = L.hair; ctx.lineWidth = 6; ctx.stroke();
  }

  function hairAnderBack(ctx, L) {
    longBack(ctx, L.hair, 40, 76);
  }

  function hairAnderFront(ctx, L) {
    var w = L.w + 10;
    ctx.beginPath();
    ctx.moveTo(-w, 30);
    ctx.bezierCurveTo(-w - 6, -60, -40, -L.h - 14, 0, -L.h - 14);
    ctx.bezierCurveTo(40, -L.h - 14, w + 6, -60, w, 30);
    ctx.lineTo(L.w - 10, 30);
    ctx.quadraticCurveTo(L.w - 6, -20, 44, -30);
    // flequillo recto con puntas
    ctx.lineTo(34, -24); ctx.lineTo(24, -32); ctx.lineTo(12, -24); ctx.lineTo(0, -32);
    ctx.lineTo(-12, -24); ctx.lineTo(-24, -32); ctx.lineTo(-34, -24); ctx.lineTo(-44, -30);
    ctx.quadraticCurveTo(-L.w + 6, -20, -L.w + 10, 30);
    ctx.closePath();
    fill(ctx, L.hair);
    ctx.strokeStyle = 'rgba(170,95,40,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -60); ctx.quadraticCurveTo(0, -80, 30, -60); ctx.stroke();
  }

  function hairSanti(ctx, L) {
    // rapado: una capa fina pegada a la cabeza
    ctx.save();
    headPath(ctx, L);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(-L.w - 5, -10);
    ctx.lineTo(-L.w - 5, -L.h - 5);
    ctx.lineTo(L.w + 5, -L.h - 5);
    ctx.lineTo(L.w + 5, -10);
    ctx.lineTo(L.w - 8, -16);
    ctx.quadraticCurveTo(L.w - 12, -40, 34, -46);
    ctx.quadraticCurveTo(0, -54, -34, -46);
    ctx.quadraticCurveTo(-L.w + 12, -40, -L.w + 8, -16);
    ctx.closePath();
    ctx.globalAlpha = 0.85;
    fill(ctx, L.hair);
    ctx.globalAlpha = 1;
    // patillas largas
    ctx.fillStyle = L.hair;
    ctx.fillRect(-L.w, -20, 13, 46);
    ctx.fillRect(L.w - 13, -20, 13, 46);
    ctx.restore();
  }

  function beardSanti(ctx) {
    ctx.fillStyle = '#151515';
    // bigote
    ctx.beginPath();
    ctx.moveTo(0, 29);
    ctx.bezierCurveTo(-10, 25, -26, 28, -28, 40);
    ctx.quadraticCurveTo(-16, 34, 0, 35);
    ctx.quadraticCurveTo(16, 34, 28, 40);
    ctx.bezierCurveTo(26, 28, 10, 25, 0, 29);
    ctx.closePath();
    ctx.fill();
    // perilla (separada del bigote)
    ctx.beginPath();
    ctx.moveTo(-12, 58);
    ctx.quadraticCurveTo(0, 54, 12, 58);
    ctx.quadraticCurveTo(12, 74, 0, 78);
    ctx.quadraticCurveTo(-12, 74, -12, 58);
    ctx.closePath();
    ctx.fill();
  }

  function smileSmall(ctx) {
    ctx.strokeStyle = '#7a2626'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 42); ctx.quadraticCurveTo(0, 54, 16, 42); ctx.stroke();
  }

  function glassesOnHead(ctx, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 5;
    ctx.globalAlpha = 0.9;
    ell(ctx, -22, -74, 17, 11); ctx.fillStyle = 'rgba(160,220,190,0.45)'; ctx.fill(); ctx.stroke();
    ell(ctx, 22, -74, 17, 11); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(-5, -76); ctx.quadraticCurveTo(0, -80, 5, -76); ctx.stroke();
  }

  function roundGlasses(ctx, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 5;
    ell(ctx, -23, 2, 20, 20); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill(); ctx.stroke();
    ell(ctx, 23, 2, 20, 20); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(0, -5, 4, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-43, 0); ctx.lineTo(-56, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(43, 0); ctx.lineTo(56, -4); ctx.stroke();
  }

  function drawPerson(ctx, id) {
    var P = BY_ID[id];
    var L = LOOK[id];
    shoulders(ctx, P, L);
    if (id === 'mami') { longBack(ctx, L.hair, 104, 76, '#c99a62'); }
    if (id === 'adelyn') { longBack(ctx, L.hair, 104, 74); }
    if (id === 'maria') { longBack(ctx, L.hair, 74, 78); }
    if (id === 'ander') { hairAnderBack(ctx, L); }
    neck(ctx, L);
    if (id !== 'mami' && id !== 'maria' && id !== 'adelyn' && id !== 'ander') { ears(ctx, L); }
    headPath(ctx, L);
    fill(ctx, SKIN);
    eyes(ctx, L);
    noseAndCheeks(ctx);
    if (id === 'ewan') { grinGap(ctx); }
    else if (id === 'santi') { smileSmall(ctx); beardSanti(ctx); }
    else if (id === 'papi') { smile(ctx, 18); }
    else { smile(ctx, 20); }

    if (id === 'papi') { hairPapi(ctx, L); }
    if (id === 'mami') { partedFront(ctx, L, L.hair, 0, 40); glassesOnHead(ctx, '#2f9a5c'); }
    if (id === 'adelyn') { partedFront(ctx, L, L.hair, -14, 40); }
    if (id === 'maria') { partedFront(ctx, L, L.hair, 10, 30); roundGlasses(ctx, '#7c1c2c'); }
    if (id === 'ewan') { hairEwan(ctx, L); }
    if (id === 'ander') { hairAnderFront(ctx, L); }
    if (id === 'santi') { hairSanti(ctx, L); }
  }

  // Dibuja la cara de "id" llenando el cuadrado (x, y, size).
  function draw(ctx, id, x, y, size) {
    if (!BY_ID[id]) { return; }
    var s = size / 250;
    ctx.save();
    ctx.translate(x + size / 2, y + size * 0.5);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    drawPerson(ctx, id);
    ctx.restore();
  }

  // Devuelve una imagen <img> con la cara (nitida en pantallas retina).
  // Cada cara se dibuja una sola vez por tamano en un lienzo compartido y se guarda como
  // imagen: asi se gasta muy poca memoria (los iPad antiguos dejan caras en blanco si hay
  // demasiados lienzos).
  var cache = {};
  var work = null;

  function picture(id, px) {
    var key = id + '_' + px;
    if (cache[key]) { return cache[key]; }
    if (!work) { work = document.createElement('canvas'); }
    work.width = px;
    work.height = px;
    var ctx = work.getContext('2d');
    ctx.clearRect(0, 0, px, px);
    ctx.save();
    ctx.beginPath();
    ctx.arc(px / 2, px / 2, px / 2, 0, Math.PI * 2, false);
    ctx.fillStyle = '#eef0f6';
    ctx.fill();
    ctx.clip();
    draw(ctx, id, -px * 0.09, px * 0.03, px * 1.18);
    ctx.restore();
    cache[key] = work.toDataURL('image/png');
    return cache[key];
  }

  function canvas(id, cssSize) {
    var r = window.devicePixelRatio || 1;
    if (r > 2) { r = 2; }
    var px = Math.round(cssSize * r / 20) * 20;   // pocos tamanos distintos
    if (px < 40) { px = 40; }
    var img = document.createElement('img');
    img.src = picture(id, px);
    img.width = cssSize;
    img.height = cssSize;
    img.style.width = cssSize + 'px';
    img.style.height = cssSize + 'px';
    img.className = 'face';
    img.alt = BY_ID[id] ? BY_ID[id].name : '';
    img.draggable = false;
    return img;
  }

  return { PEOPLE: PEOPLE, BY_ID: BY_ID, draw: draw, canvas: canvas };
})();
