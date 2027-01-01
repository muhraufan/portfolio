/* Scene — verve-coffee-yoyogi-park. Needs /last-seen/last-seen.js and /last-seen/scenes/_kit.js. */
(function () {
  var K = window.LastSeenKit, r = K.r, c = K.c, e = K.e, poly = K.poly, line = K.line, grain = K.grain, rnd = K.rnd, mix = K.mix;
  var make = K.make, contact = K.contact, sheen = K.sheen;
  /* ================= VERVE COFFEE ROASTERS, Yoyogi Park — Yoyogi, Tokyo (Jan 1, 13:53), sunny and very windy, by himself =================
     the ground floor of a pale tiled apartment block across the road from the park: a white wall set back under a deep band
     of grey slate, sliding glass doors in steel frames on the left, the name in black slab letters, three windows in dark
     wood. Above the slate a frosted green balustrade with a row of small cypresses; on the right the outside stair with its
     cream steps. Out front a concrete terrace with dark chairs and round tables. The wind comes from the right: the parasol
     is tied shut, the cloth on the balcony lifts, the grasses lean, leaves cross the picture and his hair blows back. */
  var G = 244, X0 = 44, X1 = 318;                    // ground; the white wall's ends
  var DX0 = 84, DX1 = 156, DT = 177;                 // the doors
  var WINS = [[210, 18], [234, 50], [290, 18]], WT = 183, WB = 223;   // the three windows
  var PEOPLE = { rfCap: '#8d9196', rfJacket: '#2c2d32', rfCollar: '#4b4d54', rfPants: '#cdbb98', rfShoe: '#c9cbc8', rfSole: '#f1f0eb', rfShoeMark: '#2c2f36',
    stA: '#9a5f45', stB: '#5f7486', stDark: '#2d2f34', stPale: '#dcd8ce' };
  function tonePeople(t, k) { var o = {}; Object.keys(PEOPLE).forEach(function (n) { o[n] = mix(PEOPLE[n], t, k); }); return o; }

  function verve(A, x, y, s, ink, hole) {            // the name in heavy slab letters, drawn so it looks the same on every device
    var R = function (a, b, w, h, o) { A.push(r(x + a * s, y + b * s, w * s, h * s, ink, o)); };
    var V = function (a) { A.push(poly([a + .3, 0, a + 2.3, 0, a + 3.3, 4.6, a + 4.3, 0, a + 5.5, 0, a + 3.9, 7, a + 2.3, 7].map(function (v, i) { return i % 2 ? y + v * s : x + v * s; }), ink)); R(a - .2, 0, 2.9, .95); R(a + 3.7, 0, 2.2, .95); };
    var E = function (a) { R(a + .6, 0, 1.8, 7); R(a, 0, 5.1, 1.1); R(a + 4.2, 0, .9, 2.2); R(a + 2, 3, 1.9, 1); R(a, 5.9, 5.3, 1.1); R(a + 4.4, 4.7, .9, 2.3); };
    V(0); E(6.5); x += .5 * s;
    R(12.4, 0, 1.8, 7); R(11.8, 0, 3, 1.1); R(13, 0, 4.2, 4.2, { r: [0, 2 * s, 2 * s, 0] }); A.push(r(x + 14.2 * s, y + 1.15 * s, 1.5 * s, 1.9 * s, hole, { r: .5 * s }));
    A.push(poly([14.2, 4, 15.9, 4, 17.4, 7, 15.6, 7].map(function (v, i) { return i % 2 ? y + v * s : x + v * s; }), ink)); R(11.8, 6.05, 3, .95); R(15.2, 6.05, 2.9, .95);
    x -= .5 * s; V(18.5); E(24.9);
  }
  function chair(P, x, foot, d) {                    // a moulded chair on two sled runners, side on; d: which way it faces
    var m = function (pts) { return pts.map(function (v, i) { return i % 2 ? foot + v : x + v * d; }); };
    P.push(poly(m([-6, -23, -4, -23.4, -3.2, -12.6, 5.4, -12.2, 5.4, -10.4, -4.6, -10.4]), 'chair', { shade: grain('chairShade', .35, 'down', 1.2) }));
    P.push(poly(m([-4.2, -11, -2.5, -11, -4, -1.2, -5.8, -1.2]), 'chair')); P.push(poly(m([3.4, -11, 5, -11, 5.8, -1.2, 4, -1.2]), 'chair'));
    P.push(r(x - 6.4, foot - 1.6, 12.8, 1.6, 'chairShade', { r: .7 }));
    P.push(line(m([-5.6, -22.4, -4.6, -12.4]), 'chairLite', .5, { a: .6 }));
  }
  function table(P, x, foot, cup) {
    P.push(r(x - .8, foot - 18, 1.6, 17, 'chairShade')); P.push(e(x, foot - .8, 5.4, 1.2, 'chairShade')); P.push(r(x - 9.5, foot - 19.6, 19, 1.8, 'chair', { r: .9 })); P.push(r(x - 8.6, foot - 19.6, 17, .5, 'chairLite', { a: .7 }));
    if (cup) { P.push(r(x - 2.4, foot - 22.6, 3.6, 2.9, 'mug', { r: [.3, .3, 1, 1] })); P.push(r(x - 3.4, foot - 20.1, 5.6, .6, 'mugShade', { r: .3 })); }
  }
  function grasses(P, x, foot, w, h, seed, n) {      // plumed grasses, all of them leaning away from the wind
    var R = rnd(seed), i, bx, tx, ty;
    contact(P, x, foot, w * .6, .14);
    P.push({ t: 'blob', clumps: [[x, foot - 2.6, w * .46, 3.4], [x - w * .26, foot - 2, w * .28, 2.6], [x + w * .28, foot - 1.9, w * .26, 2.5]], fill: 'shrub', shade: grain('shrubShade', .35, 'down', 1.4) });
    for (i = 0; i < n; i++) { bx = x + (R() - .4) * w * .7; ty = foot - h * (.5 + R() * .5); tx = bx - (foot - ty) * (.42 + R() * .3);
      P.push(line([bx, foot - 1.4, bx - (foot - ty) * .1, foot - (foot - ty) * .55, tx, ty], i % 3 ? 'grassDry' : 'shrub', .65));
      if (i % 3) P.push(e(tx - 1.6, ty + .4, 3, .95, i % 2 ? 'plume' : 'plume2', { rot: .32 })); }
  }

  // ---------- the wind: leaves tumbling across and a few thin gust lines, in front of everyone. All of it is a function of t,
  // so a still, a stamp and the moving scene agree. In the book it has a clear sheet of its own.
  var wr = rnd(2686), LEAVES = [], GUSTS = [], q0;
  for (q0 = 0; q0 < 15; q0++) LEAVES.push({ y: 92 + wr() * 176, v: 74 + wr() * 74, at: wr() * 9, s: 1.5 + wr() * 1.3, amp: 4 + wr() * 9, f: 1.1 + wr() * 1.4, c: q0 % 3 });
  for (q0 = 0; q0 < 4; q0++) GUSTS.push({ y: 70 + q0 * 46 + wr() * 16, every: 5.4 + wr() * 3.4, at: wr() * 8, len: 52 + wr() * 34 });
  function wind(f, t, pal, v, pass) {
    var xl = pass ? 30 : -14, xr = pass ? 366 : 414, span = xr - xl, n = v === 'night';
    var edge = function (x) { return Math.max(0, Math.min(1, (x - xl) / 22, (xr - x) / 22)); };
    f.lineCap = 'round'; f.lineJoin = 'round'; f.strokeStyle = pal.gust;
    GUSTS.forEach(function (g) { var u = ((t + g.at) % g.every) / 1.5; if (u > 1.25) return;      // a line that draws itself, curls once and is gone
      var head = xr - u * (span + g.len), i, x, a = .5 * Math.sin(Math.PI * Math.min(1, u / 1.25)) * (n ? .45 : 1);
      f.lineWidth = .7; f.beginPath(); for (i = 0; i <= 16; i++) { x = Math.max(xl, Math.min(xr, head + i / 16 * g.len)); var y = g.y + Math.sin(x / 34 + g.at) * 3; if (i) f.lineTo(x, y); else f.moveTo(x, y); }
      f.globalAlpha = a; f.stroke(); });
    LEAVES.forEach(function (d) { var x = xr - ((t + d.at) * d.v) % span, y = Math.min(pass ? 282 : 292, d.y + Math.sin(t * d.f * 2 + d.at) * d.amp), turn = t * d.f * 4.2 + d.at;
      f.save(); f.globalAlpha = (n ? .6 : .95) * edge(x); f.translate(x, y); f.rotate(turn); f.scale(1, .35 + .65 * Math.abs(Math.cos(turn * .8)));
      f.fillStyle = pal[['leafA', 'leafB', 'leafC'][d.c]]; f.beginPath(); f.moveTo(-d.s * 1.2, 0); f.quadraticCurveTo(0, -d.s, d.s * 1.2, 0); f.quadraticCurveTo(0, d.s, -d.s * 1.2, 0); f.fill(); f.restore(); });
    f.globalAlpha = 1;
  }

  make('verve-coffee-yoyogi-park', { seed: 1101, seenAt: '2027-01-01T13:53:00+09:00',
    place: { en: 'Verve Coffee Roasters', ja: 'ヴァーヴ コーヒー ロースターズ' }, name: { en: 'Verve Coffee Roasters', ja: 'ヴァーヴ コーヒー ロースターズ' }, area: { en: 'Yoyogi, Tokyo', ja: '東京・代々木' },
    alt: 'Illustration of Verve Coffee Roasters by Yoyogi Park on a sunny, windy day: a white shopfront under a band of grey slate, with sliding glass doors, the name in black letters and three windows in dark wood, small cypresses behind a pale green glass balcony, an outside stair, and a concrete terrace with dark chairs, a parasol tied shut and leaves blowing past.',
    palette: Object.assign({ sky: '#4f98dd', skyShade: '#a9d0ef', cloud: '#f5f8fb', cloudLite: '#ffffff', sunWash: '#fff3d6', gust: '#ffffff',
      tile: '#ddd1c4', tileShade: '#c2b4a5', tileLine: '#c9bbac', coping: '#eeebe4', core: '#4a4d52', coreShade: '#393c41', coreWin: '#7c93a8', rail: '#c3e0d8', railShade: '#9cc4ba', railEdge: '#eef6f3', railPost: '#8f9a98',
      cypress: '#4c6b45', cypressShade: '#354d32', box: '#5b5d5f', banner: '#f6f4ee', bannerInk: '#a9a79f',
      slate: '#8e959c', slateShade: '#737a82', slateA: '#7f868e', slateB: '#9fa6ac', slateC: '#868d95', slateLine: '#6c737b', soffit: '#dedbd3', soffitShade: '#bcb8ae', spot: '#fff6dd',
      wall: '#f4f2ec', wallShade: '#dcd8ce', ink: '#1e1f22', steel: '#96958f', steelShade: '#787771', steelLite: '#bcbbb5', wood: '#4c2f22', woodShade: '#36201a', woodLite: '#6d4633',
      house: '#b9bcbd', houseShade: '#9da1a3', houseWin: '#6f8294', gate: '#3b3d40', gateLine: '#26282b', utilPole: '#a3a29d', utilPoleShade: '#84837e', wire: '#4b4f55',
      step: '#e2cfae', stepShade: '#c4ae8a', stair: '#9aa0a5', stairShade: '#7d848a', under: '#5d6368',
      inTile: '#ece9e0', inTileLine: '#d6d2c6', inWalnut: '#9a5a38', inWalnutShade: '#744026', inWalnutLine: '#6a3a22', inFloor: '#b5aa98', inRib: '#aaa59a', inRibLine: '#8d887d', inMarble: '#26332e', inSteel: '#c2c5c6', inDark: '#2b2c2e', inShelf: '#8a5634', inBag: '#f3efe5', inBagTag: '#d9783f',
      inVase: '#eeece6', inFlower: '#b3573c', inPlant: '#64804e', inBulb: '#ffe2a0', inCord: '#4b4740', inSconce: '#ffdd9a', inSeat: '#4f5e3a', inTop: '#d9a869', inGuestA: '#a63f38', inGuestB: '#51718f', inGuestC: '#e9e5da', inHair: '#2a2523', inHair2: '#5b4030', inSkin: '#d3ae8e',
      glass: '#9dbbcf', glassLight: '#ffffff', slab: '#d3cfc5', slabShade: '#b7b2a6', slabLine: '#aba69a', slabLite: '#e2dfd7', kerb: '#bdb9ae', road: '#6f7378', roadShade: '#5e6267', roadLine: '#f1f0ea',
      chair: '#44483c', chairShade: '#2f322a', chairLite: '#7a7f6c', mug: '#b9a987', mugShade: '#8f8163', cloth: '#f5f3ec', clothShade: '#cfcbc0', strap: '#a9a498', pole: '#8b8a85',
      shrub: '#7a8f58', shrubShade: '#5b6f40', grassDry: '#c2a468', plume: '#eadcc0', plume2: '#dcb9a8', leafA: '#d59a3c', leafB: '#a8672f', leafC: '#8a9a4c' }, PEOPLE),
    light: { noShadows: true,
      morning: { set: Object.assign({ sky: '#83b6e5', skyShade: '#cbe0f2', tile: '#dcd6ce', wall: '#eff1f0', slab: '#ced0cd', glass: '#afc9da' }, tonePeople('#cbd8e2', .08)),
        add: { back: [poly([X0, 167, X1, 167, X1, 176, X0, 190], 'shadow', { a: .1 }), poly([30, G, 312, G, 352, 262, 74, 262], 'shadow', { a: .08 })] } },
      midday: { add: { back: [poly([X0, 167, X1, 167, X1, 174, X0, 181], 'shadow', { a: .2 }), poly([40, G, 322, G, 330, 249, 50, 249], 'shadow', { a: .14 })] } },
      golden: { set: Object.assign({ sky: '#86a4c8', skyShade: '#f0c8a2', cloud: '#fbe4cc', cloudLite: '#fff1de', sunWash: '#ffc58e', gust: '#fff3e0',
          tile: '#ecc9a4', tileShade: '#cfa682', tileLine: '#d6b08c', coping: '#f8dfc0', slate: '#a39590', slateShade: '#857873', slateA: '#948783', slateB: '#b6a69d', slateC: '#9c8e89', rail: '#d3d8be', railShade: '#b1b798',
          wall: '#fbe6cc', wallShade: '#e6c9a6', slab: '#e0c7a8', slabShade: '#c3a684', slabLine: '#b79a79', slabLite: '#efdabd', road: '#857a74', step: '#f0cf9e', house: '#cdb9a5', glass: '#caa98c', cloth: '#fce7cb', clothShade: '#dcbd99', cypress: '#62703f' }, tonePeople('#f0b07e', .1)),
        add: { back: [poly([X0, 167, X1, 167, X1, G, X0, G], 'sunWash', { a: .1 }), poly([44, G, 318, G, 262, 268, 0, 268], 'shadow', { a: .1 })],
               over: [poly([400, 20, 400, 160, 160, 300, 0, 300, 0, 250], 'sunWash', { a: .07 }), { t: 'halo', x: 410, y: 130, rx: 120, ry: 70, n: 6, fill: 'sunWash', a: .06 }] } },
      night: { set: Object.assign({ sky: '#0f1733', skyShade: '#0a1024', cloud: '#262f4c', cloudLite: '#323c5c', gust: '#8f9ab8',
          tile: '#33333c', tileShade: '#26262e', tileLine: '#2b2b33', coping: '#3c3d46', core: '#14161b', coreShade: '#0e1014', coreWin: '#1d2736', rail: '#39504e', railShade: '#2a3c3b', railEdge: '#5b7370', railPost: '#2b3232',
          cypress: '#1b2a1d', cypressShade: '#121c14', box: '#1b1c20', banner: '#55565c', bannerInk: '#3c3d42',
          slate: '#32363e', slateShade: '#24272e', slateA: '#2c3038', slateB: '#3b4048', slateC: '#2f333b', slateLine: '#202329', soffit: '#a98d62', soffitShade: '#6f5c42', spot: '#fff4d2',
          wall: '#b79d74', wallShade: '#7d6a50', ink: '#17130f', steel: '#4d4a44', steelShade: '#36342f', steelLite: '#7a7366', wood: '#2e1c14', woodShade: '#1d110c', woodLite: '#5a3a28',
          house: '#22252c', houseShade: '#191b21', houseWin: '#141a24', gate: '#0f1013', gateLine: '#08090b', utilPole: '#2e2f34', utilPoleShade: '#1f2024', wire: '#1c1e24',
          step: '#4d4639', stepShade: '#39342b', stair: '#2c2f36', stairShade: '#202329', under: '#14161a',
          inTile: '#f8e0b4', inTileLine: '#e2c48f', inWalnut: '#b56a3a', inWalnutShade: '#8a4b27', inFloor: '#c09a66', inRib: '#c2a67a', inRibLine: '#9a8058', inBulb: '#fffbe6', inSconce: '#fff0c4',
          glass: '#f3c98a', slab: '#45423f', slabShade: '#33312f', slabLine: '#2b2928', slabLite: '#57524a', kerb: '#2e2e30', road: '#191b20', roadShade: '#121418', roadLine: '#85878a',
          chair: '#1b1d18', chairShade: '#111310', chairLite: '#57523f', mug: '#8a7652', mugShade: '#5f5138', cloth: '#6f6a60', clothShade: '#4d4943', strap: '#45413a', pole: '#3c3b38',
          shrub: '#232f20', shrubShade: '#172016', grassDry: '#5f5033', plume: '#8d7f66', plume2: '#7c6458', leafA: '#8a6634', leafB: '#6b4527', leafC: '#55603a', lit: '#ffd58c' }, tonePeople('#0d1124', .5)),
        add: { over: [{ t: 'halo', x: 120, y: 212, rx: 62, ry: 44, n: 10, fill: 'lit', a: .014 }, { t: 'halo', x: 120, y: 254, rx: 74, ry: 13, n: 12, fill: 'lit', a: .02 }, { t: 'halo', x: 259, y: 204, rx: 52, ry: 30, n: 12, fill: 'lit', a: .012 }, { t: 'halo', x: 259, y: 250, rx: 60, ry: 10, n: 10, fill: 'lit', a: .014 }, { t: 'halo', x: 183, y: 186, rx: 26, ry: 18, n: 12, fill: 'lit', a: .012 }] } } },
    anim: [{ layer: 'air', draw: wind }],
    breathe: { x: 236, y: WT + 2, w: 46, h: WB - WT - 4, c: 'breathe', a: .03 },
    // someone at the counter, choosing
    shoppers: [{ keys: [[0, 135], [6, 135], [8.5, 109], [14, 109], [16.5, 135]], period: 19, foot: 236, s: .68, coat: 'inGuestC', legs: 'inDark', hair: 'hairDark', alpha: .95, shadow: false }],
    passersby: [{ start: 9, every: 31, dir: 1, speed: 20, foot: 289, s: 1.22, coat: 'stA', long: 3, legs: 'stDark', hair: 'hairBrown', wind: 1, shoe: 'stPale', sole: 'stPale' },
                { start: 23, every: 37, dir: -1, speed: 27, foot: 284, s: 1.18, coat: 'stB', legs: 'stDark', hair: 'hairDark', carry: 'tote', carryC: 'stPale', shoe: 'stPale', sole: 'stPale' }],
    stamp: { x0: 52, x1: 330, y0: 74, y1: 290 },
    ground: { y0: 254, y1: 296, xMin: 20, xMax: 386 },
    sig: { emerge: { x: 122, foot0: 240, foot1: 265, s0: .72, s1: 1.24, dur: 1.3 }, walk: { dy: .07 },   // the doors stand well to the left, so his walk off is a long one: he keeps to the terrace
      // Raufan: a grey cap over shoulder-length hair worn down and blown back, a black jacket, beige trousers, his grey Asics, no bag
      person: { coat: 'rfJacket', collar: 'rfCollar', long: -4.5, legs: 'rfPants', hair: 'hairDark', hairDown: true, hat: false, bag: false, ballcap: 'rfCap', shoe: 'rfShoe', sole: 'rfSole', shoeMark: 'rfShoeMark', wind: 1 } },
    build: function (L, F, P) {
      var R = rnd(5665), i, k, x, y, w;
      L.push(r(0, 0, 400, G + 2, 'sky', { shade: grain('skyShade', .32, 'down', 1.6) }));
      // clouds pulled thin by the wind
      [[40, 44, 30, 2.6], [58, 49, 24, 1.8], [22, 53, 16, 1.4], [352, 34, 32, 3], [368, 40, 24, 2], [340, 62, 20, 1.6], [200, 14, 40, 2.2], [232, 18.6, 22, 1.4]].forEach(function (q, n) { L.push(e(q[0], q[1], q[2], q[3], n % 3 ? 'cloud' : 'cloudLite', { a: n % 3 ? .7 : .92 })); });
      // left: the concrete neighbour, the pole and its wires
      L.push(line([0, 84, 16, 88, 90, 76], 'wire', .5)); L.push(line([0, 92, 16, 95, 90, 84], 'wire', .5));
      L.push(r(0, 124, 34, G - 124, 'house', { shade: grain('houseShade', .32, 'down', 1.5) })); L.push(r(0, 122, 36, 2.6, 'houseShade')); L.push(r(6, 138, 15, 13, 'houseWin')); L.push(r(13, 138, .8, 13, 'house')); L.push(r(0, 168, 34, 1, 'houseShade', { a: .7 }));
      L.push(r(15, 72, 3, G - 72, 'utilPole', { shade: grain('utilPoleShade', .4, 'right', 1.2) })); L.push(r(8, 86, 17, 1.5, 'utilPoleShade')); L.push(r(9, 93.6, 15, 1.4, 'utilPoleShade'));
      L.push(r(33, 186, 12, G - 186, 'gate')); for (y = 189; y < G; y += 4) L.push(r(33, y, 12, .9, 'gateLine'));
      // the block: its dark recessed first floor first, then the pale tiled floors above it
      L.push(r(X0, 72, X1 - X0, G - 72, 'core', { shade: grain('coreShade', .35, 'down', 1.5) }));
      [[58, 30], [94, 42], [146, 34], [190, 46], [246, 52]].forEach(function (q, n) { L.push(r(q[0], 88, q[1], 40, 'coreWin', { a: n % 2 ? .6 : .75 })); L.push(r(q[0] + q[1] / 2 - .4, 88, .8, 40, 'coreShade')); });
      L.push(r(86, 28, 236, 52, 'tile', { shade: grain('tileShade', .28, 'down', 1.6) }));
      for (y = 33; y < 79; y += 4) L.push(r(86, y, 236, .5, 'tileLine', { a: .8 }));
      for (y = 29, k = 0; y < 79; y += 4, k++) for (x = 90 + (k % 2) * 6; x < 320; x += 12) L.push(r(x, y, .45, 4, 'tileLine', { a: .55 }));
      L.push(r(84, 26, 240, 3, 'coping')); L.push(r(86, 76.5, 236, 3.5, 'shadow', { a: .16 }));
      [[112, 26], [176, 40], [262, 28]].forEach(function (q) { L.push(r(q[0] - 1.4, 42.6, q[1] + 2.8, 24.8, 'coping')); L.push(r(q[0], 44, q[1] / 2 - .5, 22, 'coreWin')); L.push(r(q[0] + q[1] / 2 + .5, 44, q[1] / 2 - .5, 22, 'coreWin')); L.push(poly([q[0] + 3, 66, q[0] + 9, 44, q[0] + 13, 44, q[0] + 7, 66], 'glassLight', { a: .16 })); });
      // the white wall, set back; the slate band that hangs over it, laid in courses of three greys; its pale underside
      L.push(r(X0, 138, X1 - X0, G - 138, 'wall', { shade: grain('wallShade', .2, 'down', 1.6) }));
      L.push(r(30, 128, 300, 33, 'slate', { shade: grain('slateShade', .3, 'down', 1.4) }));
      for (y = 128.6, k = 0; y < 160; y += 5.4, k++) { x = 30 - R() * 14; while (x < 330) { w = 12 + R() * 20; var a0 = Math.max(30, x), a1 = Math.min(330, x + w); if (a1 - a0 > 1.4) L.push(r(a0 + .3, y, a1 - a0 - .6, 4.9, ['slateA', 'slateB', 'slateC', 'slate'][Math.floor(R() * 4)], { a: .8 })); x += w; } L.push(r(30, y - .5, 300, .5, 'slateLine', { a: .6 })); }
      L.push(r(36, 161, 288, 6, 'soffit', { shade: grain('soffitShade', .4, 'up', 1.3) })); [66, 102, 140, 183, 236, 284].forEach(function (sx) { L.push(e(sx, 164.4, 3, .9, 'spot')); });
      // the balcony: cypresses in a row, the frosted glass in front of them, a cloth tied to the rail
      L.push(r(196, 118, 118, 10, 'box'));
      for (i = 0; i < 9; i++) { x = 205 + i * 12.6 + R() * 2; y = 31 + R() * 10; var cl = []; for (k = 0; k <= 7; k++) { var u = k / 7; cl.push([x - u * u * 5.5, 120 - y * u, 6.6 * (1 - Math.pow(u, 1.35) * .9), 5.4 - u * 2]); } L.push({ t: 'blob', clumps: cl, fill: 'cypress', shade: grain('cypressShade', .5, 'right', 1.3) }); }
      L.push(r(30, 107, 300, 21, 'rail', { shade: grain('railShade', .34, 'down', 1.4) }));
      for (x = 67; x < 330; x += 37.4) L.push(r(x, 107, .9, 21, 'railPost', { a: .7 })); L.push(r(30, 105.6, 300, 1.6, 'railEdge'));
      L.push(r(50, 107.4, 27, 17, 'banner', { r: .6 })); L.push(poly([55, 113.6, 59, 111.2, 62, 114.6, 66, 111.6, 71, 114, 71, 114.9, 66, 112.5, 62, 115.5, 59, 112.1, 55, 114.5], 'bannerInk')); L.push(r(57, 118.4, 13, .9, 'bannerInk'));
      // the name
      verve(L, 167.6, 192, 1.02, 'ink', 'wall'); L.push({ t: 'text', text: 'COFFEE ROASTERS', x: 183, y: 203.4, size: 2.3, weight: 700, font: K.FONT, fill: 'ink', align: 'center', spacing: .32 });
      // through the doors: white tiles, shelves of beans, the ribbed counter with its dark marble, the machine, a vase, bare bulbs
      L.push(r(DX0, DT, DX1 - DX0, G - DT, 'inTile')); for (y = DT + 5; y < 216; y += 5) L.push(r(DX0, y, DX1 - DX0, .4, 'inTileLine')); for (x = DX0 + 6; x < DX1; x += 6) L.push(r(x, DT, .4, 40, 'inTileLine'));
      L.push(r(DX0, 236, DX1 - DX0, 8, 'inFloor'));
      L.push(r(86, 184, 14, 52, 'inShelf')); [186, 196.6, 207.2].forEach(function (sy) { L.push(r(87, sy, 12, 9, 'inDark', { a: .5 })); [0, 1, 2].forEach(function (b) { L.push(r(88 + b * 3.8, sy + 2, 3, 7, 'inBag', { r: .3 })); L.push(r(88 + b * 3.8, sy + 5, 3, 1.6, 'inBagTag')); }); });
      L.push(r(140, DT, 16, 36, 'inWalnut'));
      L.push(r(104, 217, 52, 21, 'inRib')); for (x = 105.4; x < 156; x += 2) L.push(r(x, 217, .6, 21, 'inRibLine')); L.push(r(102.6, 214.6, 54, 2.6, 'inMarble', { r: [1, 0, 0, 1] }));
      L.push(r(122, 205, 20, 7, 'inSteel', { r: 1.2 })); L.push(r(125, 206.6, 14, 3, 'inDark', { r: .6 })); L.push(r(124, 212, 2, 2.6, 'inDark')); L.push(r(138, 212, 2, 2.6, 'inDark')); [125, 129.4, 133.8].forEach(function (cx) { L.push(r(cx, 202, 3.4, 3, 'inVase', { r: .6 })); });
      L.push(r(108, 208, 5, 6.6, 'inVase', { r: 1.8 })); [[106, 202], [111, 199.6], [114.6, 203]].forEach(function (q, n) { L.push(line([110.5, 208, q[0], q[1]], 'inPlant', .7)); L.push(c(q[0], q[1], 1.9, n % 2 ? 'inPlant' : 'inFlower')); });
      [[106, 12], [120, 9], [134, 13], [147, 10]].forEach(function (q) { L.push(r(q[0] - .2, DT, .4, q[1], 'inCord')); L.push(r(q[0] - .7, DT + q[1], 1.4, 1.6, 'inBagTag')); L.push(c(q[0], DT + q[1] + 3, 1.6, 'inBulb')); });
      // through the windows: walnut panels, a brass lamp, the green bench, people at the small tables
      WINS.forEach(function (q, n) { var wx = q[0], ww = q[1]; L.push(r(wx, WT, ww, WB - WT, 'inWalnut')); L.push(r(wx, WT, ww, 3, 'inWalnutShade')); for (x = wx + 8; x < wx + ww - 2; x += 10) L.push(r(x, WT + 3, .7, 27, 'inWalnutLine', { a: .8 })); L.push(r(wx, 210, ww, 17, 'inSeat'));   // it runs on behind the sill, so the book shows no gap under the room
       
        if (n !== 1) { L.push(r(wx + ww / 2 - 1.6, 192, 3.2, 4.6, 'inSconce', { r: 1.4 })); } });
      [[245, 'inGuestA', 1], [273, 'inGuestB', 0], [218.6, 'inGuestC', 2]].forEach(function (q) { var gx = q[0], h = q[2] === 2 ? 'inHair2' : 'inHair';
        if (q[2] === 1) L.push(r(gx - 4, 200.5, 8, 11, h, { r: [3.6, 3.6, 1.6, 1.6] }));                       // long hair
        L.push(r(gx - 4.6, 209.4, 9.2, 13.6, q[1], { r: [3.6, 3.6, 0, 0] })); L.push(r(gx - 1.1, 206, 2.2, 4.4, 'inSkin')); L.push(e(gx, 204.4, 2.9, 3.2, 'inSkin'));
        L.push(poly(q[2] === 2 ? [gx - 3.3, 204, gx - 3, 201, gx, 200, gx + 3, 201, gx + 3.3, 204, gx + 1.6, 202.4, gx - 1.6, 202.4] : [gx - 3.3, 205, gx - 3.2, 201.4, gx - .4, 200, gx + 3, 201.2, gx + 3.3, 205, gx + 2.4, 202.8, gx - 1.4, 202.4], h)); });
      L.push(r(296, 213, 6, 10, 'inVase', { r: [.6, .6, 1.4, 1.4] })); [[-4, -10, -.5], [-2, -14, -.2], [1.5, -15, .15], [4, -10.5, .5]].forEach(function (q) { L.push(line([299, 213.4, 299 + q[0], 213 + q[1]], 'inPlant', .7)); L.push(e(299 + q[0], 213 + q[1] + 1.6, 1.7, 3.6, 'inPlant', { rot: q[2] })); });
      L.push(r(251, 216, 16, 1.6, 'inTop')); L.push(r(258.4, 217.6, 1.2, 5.4, 'inDark')); L.push(r(255, 212.6, 2.8, 3.4, 'inVase', { r: .6 })); L.push(r(261, 210.4, 1, 5.6, 'inSteel'));
      [[252, 11], [266, 8]].forEach(function (q) { L.push(r(q[0] - .2, WT, .4, q[1], 'inCord')); L.push(c(q[0], WT + q[1] + 1.4, 1.7, 'inBulb')); });
      // over the rooms: steel doors, one leaf slid open; the windows in their dark frames
      var D = function (a, b) { L.push(r(a, DT + 2, b, G - DT - 2, 'glass', { a: .2 })); sheen(L, a, DT + 2, b, G - DT - 2, { a: .13, at: .5 }); };
      D(87, 13); D(143, 11);
      L.push(r(DX0 - 2, DT - 4, DX1 - DX0 + 4, 5, 'steel', { shade: grain('steelShade', .35, 'down', 1.2) }));
      [[DX0 - 2, 3.4], [99.4, 3], [139.6, 3], [DX1 - 1.4, 3.4]].forEach(function (q) { L.push(r(q[0], DT, q[1], G - DT, 'steel', { shade: grain('steelShade', .4, 'right', 1.2) })); L.push(r(q[0], DT, .6, G - DT, 'steelLite', { a: .8 })); });
      L.push(r(DX0, 240.4, 16, 3.6, 'steel')); L.push(r(141, 240.4, 15, 3.6, 'steel')); L.push(r(DX0 - 2, 243, DX1 - DX0 + 4, 1.4, 'steelShade')); L.push(r(141.8, 206, 1.1, 14, 'steelLite', { r: .5 }));
      WINS.forEach(function (q) { var wx = q[0], ww = q[1], o = { shade: grain('woodShade', .35, 'down', 1.2) };
        L.push(r(wx, WT, ww, WB - WT, 'glass', { a: .16 })); sheen(L, wx, WT, ww, WB - WT, { a: .15, at: .45, street: false });
        L.push(r(wx - 2, WT - 2.4, ww + 4, 3, 'wood', o)); L.push(r(wx - 2, WB - .8, ww + 4, 5, 'wood', o)); L.push(r(wx - 2, WT - 2, 2.8, WB - WT + 6, 'wood', o)); L.push(r(wx + ww - .8, WT - 2, 2.8, WB - WT + 6, 'wood', o)); L.push(r(wx - 2, WT - 2.4, ww + 4, .6, 'woodLite', { a: .8 })); });
      // right: the outside stair climbing to the balcony, its side in grey stone, a dark place underneath
      L.push(poly([X1, 140, 326, 142, 420, 236, 420, G, X1, G], 'under', { shade: grain('coreShade', .3, 'down', 1.4) }));
      L.push(poly([322, 128, 334, 128, 420, 232, 420, G, 400, G, 322, 146], 'stair', { shade: grain('stairShade', .35, 'down', 1.4) }));
      for (i = 0; i < 12; i++) { x = 331 + i * 6.2; y = 124 + i * 7.5; L.push(r(x, y, 7, 1.8, 'step')); L.push(r(x + 5.9, y + 1.8, 1.1, 5.9, 'stepShade')); }
      L.push(poly([330, 105.6, 334, 105.6, 420, 209.6, 420, 228, 334, 124, 330, 124], 'rail', { a: .78 })); L.push(line([328, 106.2, 334, 106.2, 420, 210.2], 'railEdge', 1.5));
      // the terrace: big concrete slabs, the kerb, the road
      L.push(r(0, G, 400, 300 - G, 'slab', { shade: grain('slabShade', .28, 'down', 1.4) })); L.push(r(0, G, 400, 1, 'slabShade', { a: .7 }));
      [[20, 62, 250, 11], [200, 74, 262, 9], [286, 60, 249, 10]].forEach(function (q) { L.push(r(q[0], q[2], q[1], q[3], 'slabLite', { a: .22 })); });
      L.push(r(0, 261, 400, .8, 'slabLine', { a: .8 })); [70, 164, 258, 352].forEach(function (sx) { L.push(poly([sx, G, sx + .9, G, sx + (sx - 200) * .12 + .9, 280, sx + (sx - 200) * .12, 280], 'slabLine', { a: .8 })); });
      L.push(r(0, 279, 400, 3, 'kerb')); L.push(r(0, 282, 400, 18, 'road', { shade: grain('roadShade', .35, 'down', 1.3) })); L.push(r(0, 282, 400, .8, 'shadow', { a: .2 })); L.push(r(0, 290, 400, 1.6, 'roadLine', { a: .85 }));
      // ---- on the terrace: two tables with their chairs, the parasol tied shut, grasses at both ends ----
      contact(P, 207, 253, 22, .16); chair(P, 194, 253, 1); table(P, 207, 253, true); chair(P, 220, 253, -1);
      contact(P, 273, 254.5, 22, .16); chair(P, 260, 254.5, 1); table(P, 273, 254.5, false); chair(P, 286, 254.5, -1);
      contact(P, 337, 253, 8, .18); P.push(r(331, 250.2, 12, 2.8, 'chairShade', { r: 1 })); P.push(r(336.2, 172, 1.6, 79, 'pole'));
      P.push(poly([337, 167, 338.8, 175, 342, 218, 340.2, 228, 337.6, 225, 335, 229, 332.4, 219, 335.2, 175], 'cloth', { shade: grain('clothShade', .45, 'right', 1.2) })); P.push(line([337.2, 173, 337.8, 223], 'clothShade', .7)); P.push(line([335.8, 180, 334.6, 222], 'clothShade', .5));
      P.push(r(333, 200, 8.2, 1.9, 'strap', { r: .6 })); P.push(poly([333.2, 201, 328.2, 203.8, 327.6, 202.6, 333, 199.8], 'strap')); P.push(c(337, 166.4, 1.1, 'pole'));
      grasses(P, 52, 254, 24, 31, 21, 15); grasses(P, 369, 257, 28, 30, 22, 17);
    } });
})();
