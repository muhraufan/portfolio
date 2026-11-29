/* Scene — onca-coffee-maebashi. Needs /last-seen/last-seen.js and /last-seen/scenes/_kit.js. */
(function () {
  var K = window.LastSeenKit, r = K.r, c = K.c, e = K.e, poly = K.poly, line = K.line, grain = K.grain, rnd = K.rnd, mix = K.mix;
  var make = K.make, contact = K.contact, sheen = K.sheen;
  /* ================= ONCA COFFEE & ROASTERY — Kawahara, Maebashi (Nov 29, 15:01), sunny =================
     the roastery from across its car park: one long, low building in dark vertical boards under a thin roof with a
     timber soffit; six tall bays of glass between pale timber posts (the last one the door), the three-loop mark in
     white on one pane, the name in small white letters on the dark wall to the right. Inside: white tables and
     chairs, pendant lamps, the counter and the roaster. Behind it on the left, the taller white box of the JINS shop
     it belongs to; a utility pole and its wires on the right. Dry grasses and shrubs in a gravel bed out front. */
  function cloud(L, x, y, cl) {      // a small fair-weather cloud: a shaded base, the lobes, the sunlit tops
    var cs = cl.map(function (q) { return [x + q[0], y + q[1], q[2], q[3]]; });
    cs.forEach(function (q) { L.push({ t: 'blob', clumps: [[q[0], q[1] + q[3] * .42, q[2] * .94, q[3] * .62]], fill: 'cloudBase' }); });
    cs.forEach(function (q) { L.push({ t: 'blob', clumps: [q], fill: 'cloud', shade: grain('cloudShade', .4, 'down', 1.5) }); });
    cs.forEach(function (q) { L.push({ t: 'blob', clumps: [[q[0] - q[2] * .14, q[1] - q[3] * .34, q[2] * .72, q[3] * .5]], fill: 'cloudLite' }); });
  }
  function loops(A, x, y, s, fill, lw, a) {   // the shop's mark: three hand-drawn loops climbing to the right, a tail at each end
    var pts = [], i, th, px, py, rot = -.5, cs = Math.cos(rot), sn = Math.sin(rot);
    for (i = 0; i <= 96; i++) { th = -2.2 + i / 96 * (4 * Math.PI + 4.4); px = (th - 2.2 * Math.sin(th)) * .5; py = -Math.cos(th) * 1.5;
      pts.push(x + (px * cs - py * sn) * s, y + (px * sn + py * cs) * s); }
    A.push({ t: 'line', pts: pts, fill: fill, lw: lw, a: a == null ? 1 : a });
  }
  function grasses(P, x, foot, w, h, seed, n) {   // a clump of dry grass: fine stems fanning out, seed heads, a soft green base
    var R = rnd(seed), i, bx, tx, ty;
    contact(P, x, foot, w * .7, .14);
    P.push({ t: 'blob', clumps: [[x, foot - 2.4, w * .5, 3.2], [x - w * .28, foot - 1.6, w * .3, 2.4], [x + w * .3, foot - 1.8, w * .28, 2.4]], fill: 'shrub', shade: grain('shrubShade', .3, 'down', 1.4) });
    for (i = 0; i < n; i++) { bx = x + (R() - .5) * w * .7; tx = bx + (R() - .5) * w * .9; ty = foot - h * (.55 + R() * .45);
      P.push(line([bx, foot - 1, (bx + tx) / 2 + (R() - .5) * 2, (foot + ty) / 2, tx, ty], i % 3 ? 'grassDry' : 'grassDry2', .6));
      if (i % 2) P.push(e(tx, ty - .6, .8, 1.5, 'seedHead')); }
  }
  var PEOPLE = { rfCap: '#4a3226', rfJacket: '#56634f', rfTop: '#1d1e21', rfCollar: '#5a3a2a', rfPants: '#232427', rfShoe: '#eeede8', rfSole: '#ffffff',
    brFleece: '#1e1f22', brTee: '#eeece6', brPants: '#d9d0bd', brShoe: '#bfc1bd', brSole: '#eeede8', frames: '#26262a',
    inApron: '#3a3f4a', inShirt: '#e8e4da', stA: '#7c8791', stB: '#a36a4d', stDark: '#2d2f34', stPale: '#d8d4ca' };
  function tonePeople(t, k) { var o = {}; Object.keys(PEOPLE).forEach(function (n) { o[n] = mix(PEOPLE[n], t, k); }); return o; }
  var G = 244, X0 = 52, X1 = 352, B0 = 60, BW = 33, WT = 176, WB = 234;   // ground; the building's ends; first post, bay width; glass top and foot
  function roofY(x) { return 148 + (x - 44) / 316 * 7; }                  // the roof edge falls a little to the right
  make('onca-coffee-maebashi', { seed: 1129, seenAt: '2026-11-29T15:01:00+09:00',
    place: { en: 'ONCA COFFEE & ROASTERY', ja: 'オンカ コーヒー＆ロースタリー' }, name: { en: 'ONCA COFFEE & ROASTERY', ja: 'オンカ コーヒー＆ロースタリー' }, area: { en: 'Kawahara, Maebashi', ja: '前橋・川原町' },
    alt: 'Illustration of ONCA COFFEE & ROASTERY in Maebashi on a sunny day: a long, low building in dark boards under a thin roof, six tall windows between pale timber posts with white tables and pendant lamps inside, a three-loop logo on the glass, a taller white building behind, a utility pole, and dry grasses in a bed out front.',
    palette: Object.assign({ sky: '#5a9bdc', skyShade: '#b3d3ee', cloud: '#f3f6f9', cloudShade: '#cdd8e4', cloudLite: '#ffffff', cloudBase: '#bccbd9', sunWash: '#fff3d6',
      jins: '#e9e9e4', jinsShade: '#cfd0ca', jinsCoping: '#bdbeb8', jinsWin: '#6d8094', farHouse: '#c9c2b4', farRoof: '#5a6068', utilPole: '#8d8a84', utilPoleShade: '#6f6c67', wire: '#4b4f55',
      roof: '#23262b', eave: '#b98a5a', eaveShade: '#8f6540', clad: '#343a44', cladShade: '#272c35', cladLine: '#232830', cladLite: '#414853',
      timber: '#d6ab78', timberShade: '#b08652', timberLite: '#e6c394', sill: '#b98a5a', plinth: '#c9c7c0', plinthShade: '#aeaca4',
      inWall: '#e2ddd0', inWallShade: '#c3bcab', inFloor: '#b9b2a2', inShelf: '#8f7a5f', inBag: '#f1eee6', inCounter: '#c79a68', inCounterTop: '#f1eee6', inSteel: '#aeb3b8', inRoaster: '#2c2f34', inRoasterPipe: '#8d9296',
      inTable: '#f4f2ec', inChair: '#e6e3da', inLamp: '#f6f1e2', inCord: '#4b4f55', inPlant: '#5d8a4a',
      glass: '#8fb0c8', glassLight: '#ffffff', logo: '#f7f6f1', letter: '#f1efe8', handle: '#2c2f34',
      road: '#8f9194', roadShade: '#7c7e82', roadLite: '#a2a4a6', roadLine: '#f1f0ea', apron: '#cfcdc6', apronShade: '#b3b1a9', gravel: '#bdb8ab', gravelShade: '#a39e91', pebble: '#8f8a7e',
      shrub: '#6f8a4f', shrubShade: '#566f3f', grassDry: '#c9a868', grassDry2: '#a98a52', seedHead: '#e6d3a4', twig: '#7a6650',
      board: '#2c2f34', boardShade: '#1f2227' }, PEOPLE),
    light: { noShadows: true,
      morning: { set: Object.assign({ sky: '#86b5e3', skyShade: '#c8def2', cloudBase: '#b4c0cf', jins: '#e6eaec', clad: '#39414c', timber: '#d9b88c', glass: '#a3c0d6' }, tonePeople('#cbd8e2', .08)),
        add: { back: [poly([X0, 156, X1, 164, X1, 190, X0, 176], 'cloudLite', { a: .06 }), poly([40, G, 360, G, 392, 258, 70, 258], 'shadow', { a: .08 })] } },
      midday: { add: { back: [poly([X0, 157, X1, 164, X1, 174, X0, 170], 'shadow', { a: .16 }), poly([44, G, 358, G, 368, 251, 54, 251], 'shadow', { a: .12 })] } },
      golden: { set: Object.assign({ sky: '#8aa6c6', skyShade: '#efc9a4', cloud: '#fbe6d0', cloudShade: '#dcb7a0', cloudLite: '#fff3e2', cloudBase: '#b9a1a3', sunWash: '#ffc58e',
          jins: '#f3dcc0', jinsShade: '#d9bd9f', jinsCoping: '#c4a88c', clad: '#4a4444', cladShade: '#383233', cladLite: '#5c5350', roof: '#2e2a2a', eave: '#d39a5c', timber: '#ecb878', timberShade: '#c48f52', timberLite: '#f8cf98',
          plinth: '#dcc8ae', apron: '#e0cbb0', road: '#a3927f', roadLite: '#b8a590', gravel: '#cdb99c', glass: '#c9a98a', inWall: '#f0dcbc', inTable: '#fbe9cf', shrub: '#8a8f47', grassDry: '#e0b25e', farHouse: '#dcc3a4' }, tonePeople('#f0b07e', .1)),
        add: { back: [poly([X0, 156, X1, 164, X1, G, X0, G], 'sunWash', { a: .08 }), poly([44, G, 358, G, 300, 266, 0, 266], 'shadow', { a: .1 })],
               over: [poly([400, 20, 400, 160, 160, 300, 0, 300, 0, 250], 'sunWash', { a: .07 }), { t: 'halo', x: 410, y: 150, rx: 120, ry: 70, n: 6, fill: 'sunWash', a: .06 }] } },
      night: { set: Object.assign({ sky: '#0f1630', skyShade: '#0a0f22', cloud: '#27304d', cloudShade: '#1c2440', cloudLite: '#3a4466', cloudBase: '#161c33',
          jins: '#2b2e36', jinsShade: '#20232a', jinsCoping: '#1a1c22', jinsWin: '#1a2230', farHouse: '#22252c', farRoof: '#14161b', utilPole: '#2a2b30', utilPoleShade: '#1c1d21', wire: '#1c1e24',
          roof: '#0c0d10', eave: '#6a4c2e', eaveShade: '#4a341f', clad: '#15181d', cladShade: '#0f1115', cladLine: '#0c0e12', cladLite: '#1c2026',
          timber: '#b98a52', timberShade: '#8a633a', timberLite: '#d3a468', sill: '#8a633a', plinth: '#3a3b3f', plinthShade: '#2a2b2f',
          inWall: '#f3d59c', inWallShade: '#d9b070', inFloor: '#b08a54', inShelf: '#7a5f3c', inBag: '#fff0d0', inCounter: '#c9965a', inCounterTop: '#ffeccb', inSteel: '#c9c2ad', inRoaster: '#3a3026', inRoasterPipe: '#a39678',
          inTable: '#fff3da', inChair: '#f0dcb4', inLamp: '#fff6d8', inCord: '#5a4a34', inPlant: '#566f3a',
          glass: '#f3c47c', logo: '#fff6e0', letter: '#8d9199', handle: '#3a3026',
          road: '#1d1f25', roadShade: '#16181d', roadLite: '#252830', roadLine: '#8d8f92', apron: '#3d3d40', apronShade: '#2c2c30', gravel: '#2f2e2c', gravelShade: '#232220', pebble: '#1c1b1a',
          shrub: '#1c2a1c', shrubShade: '#131d14', grassDry: '#5a4a2c', grassDry2: '#463920', seedHead: '#7a6a44', twig: '#2a2218',
          board: '#121418', boardShade: '#0c0d10', lit: '#f3c47c' }, tonePeople('#0d1124', .5)),
        add: { back: [r(30, 122, 14, 10, 'lit', { a: .6 })],
               over: [{ t: 'halo', x: 160, y: 252, rx: 130, ry: 20, n: 7, fill: 'lit', a: .05 }, { t: 'halo', x: 160, y: 206, rx: 120, ry: 40, n: 6, fill: 'lit', a: .022 }] } } },
    breathe: { x: B0 + 4, y: WT + 2, w: BW * 6 - 4, h: WB - WT - 4, c: 'breathe', a: .03 },
    // the barista, moving between the counter and the roaster behind the glass
    shoppers: [{ keys: [[0, 176], [6, 176], [8, 92], [14, 92], [16, 176]], period: 18, foot: 234, s: .7, coat: 'inShirt', legs: 'inApron', hair: 'hairDark', alpha: .95, shadow: false }],
    passersby: [{ start: 8, every: 29, dir: -1, speed: 23, foot: 287, s: 1.22, coat: 'stA', long: 2, legs: 'stDark', hair: 'hairDark', carry: 'tote', carryC: 'stPale', shoe: 'stPale', sole: 'stPale' },
                { start: 21, every: 35, dir: 1, speed: 21, foot: 281, s: 1.16, coat: 'stB', legs: 'stDark', hair: 'hairBrown', longHair: true, shoe: 'stPale', sole: 'stPale' }],
    stamp: { x0: 40, x1: 320, y0: 42, y1: 292 },
    ground: { y0: 254, y1: 296, xMin: 20, xMax: 386 },
    sig: { emerge: { x: 242, foot0: 240, foot1: 267, s0: .7, s1: 1.22, dur: 1.3 },
      // Raufan: his brown cap over shoulder-length hair worn down, his green jacket (brown collar) open over a black long-sleeve, black trousers, white shoes
      person: { coat: 'rfJacket', open: 'rfTop', collar: 'rfCollar', long: -4.5, legs: 'rfPants', hair: 'hairDark', hairDown: true, longHair: true, hat: false, bag: false,
        ballcap: 'rfCap', shoe: 'rfShoe', sole: 'rfSole' },
      // Brian, as at the driving school: glasses, a black fleece open over a white T-shirt, beige trousers, grey trainers
      company: [{ person: { coat: 'brFleece', open: 'brTee', long: -5, legs: 'brPants', hair: 'hairDark', hat: false, bag: false, glasses: 'frames', shoe: 'brShoe', sole: 'brSole', stride: 11.5 },
        dx: 28, dy: -1.6, ds: -.03, lag: .26 }] },
    build: function (L, F, P) {
      var i, x, y, bx;
      L.push(r(0, 0, 400, G + 2, 'sky', { shade: grain('skyShade', .34, 'down', 1.6) }));
      cloud(L, 300, 48, [[0, 0, 24, 7], [-18, 4, 15, 5.5], [20, 3, 16, 5.5], [2, -5, 15, 7]]);
      cloud(L, 196, 28, [[0, 0, 16, 5], [-12, 3, 10, 4], [13, 2, 11, 4]]);
      L.push(e(96, 40, 20, 1.8, 'cloudLite', { a: .5 })); L.push(e(360, 96, 16, 1.6, 'cloudLite', { a: .45 }));
      // far right: a neighbour's roof, the utility pole with its crossarms and the wires running off both ways
      L.push(r(360, 206, 40, G - 206, 'farHouse')); L.push(poly([354, 208, 378, 194, 400, 202, 400, 208], 'farRoof'));
      L.push(line([0, 96, 120, 108, 338, 92, 400, 98], 'wire', .5)); L.push(line([0, 106, 130, 116, 338, 100, 400, 105], 'wire', .5)); L.push(line([338, 122, 400, 130], 'wire', .5));
      L.push(r(337, 78, 2.6, G - 78, 'utilPole', { shade: grain('utilPoleShade', .4, 'right', 1.2) })); L.push(r(328, 90, 20, 1.6, 'utilPoleShade')); L.push(r(330, 99, 16, 1.4, 'utilPoleShade'));
      L.push(r(340.4, 112, 5, 9, 'utilPoleShade', { r: 1 })); [330, 345].forEach(function (ix) { L.push(r(ix, 87.6, 1.2, 2.4, 'jins')); });
      // the JINS shop behind, on the left: a plain white box, one small window
      L.push(r(18, 104, 150, G - 104, 'jins', { shade: grain('jinsShade', .3, 'down', 1.6) })); L.push(r(16, 102, 154, 2.6, 'jinsCoping'));
      L.push(r(18, 132, 150, .6, 'jinsShade', { a: .6 })); L.push(r(30, 122, 14, 10, 'jinsWin', { r: .4 })); L.push(r(36.7, 122, .6, 10, 'jins'));
      // the roastery: the dark boarded wall, falling a little to the right under its roof
      L.push(poly([X0, 156, X1, 163, X1, G, X0, G], 'clad', { shade: grain('cladShade', .34, 'down', 1.6) }));
      for (x = X0 + 4; x < X1; x += 4) L.push(r(x, roofY(x) + 9, .5, G - roofY(x) - 9, 'cladLine', { a: .55 }));
      L.push(poly([264, 162, X1, 164, X1, G, 264, G], 'cladLite', { a: .22 }));
      // the roof: a thin dark edge, the timber soffit under it
      L.push(poly([46, roofY(46) + 3, 358, roofY(358) + 3, 358, roofY(358) + 9, 46, roofY(46) + 9], 'eave', { shade: grain('eaveShade', .4, 'down', 1.2) }));
      for (x = 62; x < 356; x += 22) L.push(r(x, roofY(x) + 3.4, 1.4, 5.4, 'eaveShade', { a: .7 }));
      L.push(poly([42, roofY(42), 362, roofY(362), 362, roofY(362) + 3.2, 42, roofY(42) + 3.2], 'roof'));
      // the name on the dark wall, to the right
      L.push({ t: 'text', text: 'ONCA COFFEE', x: 308, y: 196, size: 4.3, weight: 600, font: K.FONT, fill: 'letter', align: 'center', spacing: .6 });
      L.push({ t: 'text', text: '&  ROASTERY', x: 308, y: 202.6, size: 4.3, weight: 600, font: K.FONT, fill: 'letter', align: 'center', spacing: .6 });
      // the room seen through the six bays
      L.push(r(B0 + 2, WT, BW * 6, WB - WT, 'inWall', { shade: grain('inWallShade', .32, 'down', 1.6) })); L.push(r(B0 + 2, WB - 9, BW * 6, 9, 'inFloor', { a: .7 }));
      // the roaster in the first bay: a dark drum on a stand, its flue up to the ceiling
      L.push(r(78, WT, 3, 26, 'inRoasterPipe')); L.push(r(70, 200, 18, 16, 'inRoaster', { r: 3 })); L.push(c(79, 208, 5, 'inRoasterPipe', { a: .5 })); L.push(c(79, 208, 2.4, 'inRoaster')); L.push(r(72, 216, 14, 14, 'inRoaster', { r: [0, 0, 1, 1] })); L.push(poly([66, 196, 76, 196, 74, 201, 68, 201], 'inRoaster'));
      // shelves of bags on the back wall, the counter with the machine, a plant
      [186, 196].forEach(function (sy) { L.push(r(168, sy, 54, 1.2, 'inShelf')); for (i = 0; i < 7; i++) L.push(r(170 + i * 7.4, sy - 6, 4.6, 6, i % 3 ? 'inBag' : 'inShelf', { r: .4 })); });
      L.push(r(160, 212, 64, 18, 'inCounter', { shade: grain('inShelf', .3, 'down', 1.3) })); L.push(r(158, 210.6, 68, 2, 'inCounterTop'));
      L.push(r(196, 202, 14, 8.6, 'inSteel', { r: 1 })); L.push(r(198, 204, 10, 2, 'inRoaster', { a: .6 })); L.push(r(176, 205, 5, 5.6, 'inSteel', { r: .6 })); L.push(c(166, 207, 3.6, 'inPlant')); L.push(r(164.6, 208.6, 2.8, 2, 'inShelf'));
      // white tables and chairs along the glass, pendant lamps over them
      [[100, 0], [128, 1], [146, 0]].forEach(function (t) { var tx = t[0];
        L.push(r(tx - 7, 219, 14, 1.4, 'inTable')); L.push(r(tx - .6, 220.4, 1.2, 12, 'inTable')); L.push(r(tx - 4, 232, 8, 1, 'inTable'));
        [-11, 9].forEach(function (d) { L.push(r(tx + d, 224, 4.6, 1.2, 'inChair')); L.push(r(tx + d + (d < 0 ? 0 : 3.6), 216, 1, 9, 'inChair')); L.push(r(tx + d + .4, 225, .8, 8, 'inChair')); L.push(r(tx + d + 3.4, 225, .8, 8, 'inChair')); }); });
      [100, 128, 146, 180, 208].forEach(function (lx, k) { L.push(r(lx - .2, WT, .4, 9 + (k % 2) * 3, 'inCord')); L.push(poly([lx - 2.6, WT + 12 + (k % 2) * 3, lx - 1.2, WT + 9 + (k % 2) * 3, lx + 1.2, WT + 9 + (k % 2) * 3, lx + 2.6, WT + 12 + (k % 2) * 3], 'inLamp')); });
      // the car park: asphalt, a painted bay line, the pale concrete apron along the building
      L.push(r(0, G, 400, 300 - G, 'road', { shade: grain('roadShade', .3, 'down', 1.4) }));
      L.push(r(40, G, 322, 7, 'apron', { shade: grain('apronShade', .3, 'down', 1.2) })); L.push(r(0, G, 400, 1.2, 'apronShade', { a: .6 }));
      L.push(poly([0, 272, 400, 268, 400, 269.4, 0, 273.6], 'roadLine', { a: .8 })); L.push(poly([318, 251, 322, 251, 372, 300, 366, 300], 'roadLine', { a: .7 }));
      L.push(e(250, 280, 40, 2.4, 'roadLite', { a: .25 })); L.push(e(90, 290, 30, 2, 'roadShade', { a: .3 }));
      // ---- the shopfront: the plinth, the timber frame, the glass, the mark, the door ----
      F.push(r(B0 - 2, WB + 3, BW * 6 + 8, G - WB - 3, 'plinth', { shade: grain('plinthShade', .35, 'down', 1.2) }));
      for (i = 0; i < 6; i++) { bx = B0 + 4 + i * BW; F.push(r(bx, WT, BW - 4, WB - WT, 'glass', { a: .26 })); sheen(F, bx, WT, BW - 4, WB - WT, { a: .1, at: .22 + (i % 3) * .22 }); }
      F.push(r(B0 - 2, WT - 5, BW * 6 + 8, 5, 'timber', { shade: grain('timberShade', .35, 'down', 1.2) })); F.push(r(B0 - 2, WB, BW * 6 + 8, 3, 'sill'));
      for (i = 0; i <= 6; i++) { bx = B0 + i * BW; F.push(r(bx - (i ? 0 : 2), WT - 5, i ? 4 : 6, WB + 3 - WT + 5 + (i ? 0 : G - WB - 3), 'timber', { shade: grain('timberShade', .35, 'right', 1.3) })); F.push(r(bx - (i ? 0 : 2), WT - 5, 1, WB + 8 - WT, 'timberLite', { a: .6 })); }
      // a low rail across the first five bays
      F.push(r(B0 + 4, 221, BW * 5 - 4, 1, 'timberShade', { a: .55 }));
      // the three loops, white on the fifth pane
      loops(F, 201, 206, 2.9, 'logo', 1.1, .95);
      // the door fills the last bay: a timber leaf with a tall pane and a dark pull
      bx = B0 + 5 * BW + 4; F.push(r(bx, WT, BW - 4, G - WT, 'timber', { shade: grain('timberShade', .3, 'down', 1.4) })); F.push(r(bx + 3, WT + 3, BW - 10, G - WT - 12, 'inWall', { a: .55 })); F.push(r(bx + 3, WT + 3, BW - 10, G - WT - 12, 'glass', { a: .3 }));
      sheen(F, bx + 3, WT + 3, BW - 10, G - WT - 12, { a: .12, at: .4 }); F.push(r(bx + 4.6, 204, 1.2, 14, 'handle', { r: .6 }));
      // ---- out front, to the left of the door: the gravel bed with its dry grasses, a sandwich board ----
      P.push(e(124, 256.5, 62, 4.6, 'gravel', { shade: grain('gravelShade', .3, 'down', 1.2) }));
      [[78, 257], [96, 259], [141, 259.4], [160, 257], [112, 255], [176, 258.4]].forEach(function (p) { P.push(e(p[0], p[1], 1.5, .8, 'pebble', { a: .7 })); });
      grasses(P, 84, 257, 20, 26, 11, 11); grasses(P, 122, 258.5, 26, 34, 12, 14); grasses(P, 158, 257.4, 18, 22, 13, 9);
      [[104, 257, 22], [140, 258, 28]].forEach(function (t, k) { var R = rnd(31 + k); P.push(line([t[0], t[1], t[0] + 1, t[1] - t[2] * .5, t[0] - 1.5, t[1] - t[2]], 'twig', .9));
        for (i = 0; i < 5; i++) { y = t[1] - t[2] * (.35 + i * .13); P.push(line([t[0] + .5, y, t[0] + (i % 2 ? 6 : -6) * (.6 + R() * .5), y - 4 - R() * 3], 'twig', .6)); } });
      // the sandwich board by the first post, the mark on it
      contact(P, 44, 262, 12, .18); P.push(poly([38, 262, 40.4, 242, 48, 242, 50.4, 262], 'board', { shade: grain('boardShade', .3, 'down', 1.2) })); loops(P, 41.4, 253, .95, 'logo', .6, .9);
    } });
})();
