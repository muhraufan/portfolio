/* Scene — hidden-2026-12-26. Needs /last-seen/last-seen.js and /last-seen/scenes/_kit.js. */
(function () {
  var K = window.LastSeenKit, r = K.r, c = K.c, e = K.e, poly = K.poly, line = K.line, grain = K.grain, rnd = K.rnd, mix = K.mix;
  var make = K.make, contact = K.contact, crown = K.crown, branches = K.branches, bike = K.bike;
  /* ================= A hidden place (Dec 26, 13:00), with his wife and son =================
     A home, so the name stays out: the house is drawn, nothing here says whose or where. No name plate, no numbers on the
     pole, no road sign, no car, and the neighbours are invented. What makes it this house: two white volumes under dark roofs
     that slope away from one tall ridge, a timber-clad porch with a wooden door, a small timber room pushed out to the right,
     the ribbed brick wall with its mesh fence, the bicycle behind it, the green net boxes that keep crows off the rubbish.
     A thick grey sky, no sun in any of the four lights. */
  var PEOPLE = { rfCap: '#7d93a8', rfCapFront: '#b5613a', rfCoat: '#56594a', rfCollar: '#4a2f27', rfKnit: '#cdbfad', rfPants: '#1f2023', rfShoe: '#d9d7d0', rfSole: '#f1efe9', rfShoeMark: '#8d9196', rfTote: '#dccab4', rfToteMark: '#7f8a84',
    wfHijab: '#a08f82', wfJacket: '#6b4a30', wfKnit: '#a9abad', wfJeans: '#35435f', wfShoe: '#eceae4', wfSole: '#f8f8f4', wfShoeMark: '#8e96a3', wfBag: '#8a8676', wfTote: '#26272a', frames: '#1b1b1d',
    snJacket: '#e6d49a', snJeans: '#4c6c98', snShoe: '#e4dfd0', snSole: '#f4f2ea', snShoeMark: '#6b6f74' };
  function tonePeople(t, k) { var o = {}; Object.keys(PEOPLE).forEach(function (n) { o[n] = mix(PEOPLE[n], t, k); }); return o; }

  make('hidden-2026-12-26', { seed: 1226, hidden: true, seenAt: '2026-12-26T13:00:00+09:00',
    place: { en: 'A hidden place', ja: 'ひみつの場所' }, name: { en: 'A hidden place', ja: 'ひみつの場所' }, area: { en: 'Somewhere in Tokyo', ja: '東京のどこか' },
    alt: 'Illustration of a hidden place on a very cloudy day: a white two-storey house with dark sloping roofs, a timber-clad porch with a wooden door and a small timber room beside it, a bicycle behind a low brick wall and green net boxes by a utility pole, with Raufan in a two-tone cap and green jacket, his wife in a taupe hijab and brown jacket and their son in a yellow jacket.',
    palette: Object.assign({ sky: '#c3c9ce', skyShade: '#a9b1b8', cloud: '#d6dadd', cloudLow: '#b3bac0', sunWash: '#000000',
      side: '#eceeec', sideShade: '#c6cbcc', sideLine: '#ccd1d1', sideLite: '#f8f9f7', side2: '#e2e5e4',
      roof: '#4d4447', roofShade: '#352e31', roofLite: '#6a5f62', trim: '#2b292c', soffit: '#3a3437',
      clad: '#a27a50', cladShade: '#76542f', cladA: '#b98f61', cladB: '#8a6743', cladC: '#94866b', cladD: '#c4a077', cladLine: '#6d4f33',
      door: '#9a6231', doorShade: '#70431d', doorLite: '#b57a44', handle: '#1f1e20', box: '#232326', boxLite: '#46464b',
      frame: '#26262a', found: '#b9babb', foundShade: '#97999b', gutter: '#f2f3f1', gutterShade: '#c3c7c8', lampBox: '#b7b4ac',
      wall: '#a9745c', wallShade: '#86543f', wallLite: '#bf8a70', wallJoint: '#7c4d3a', cap: '#c9c2b7', mesh: '#8f8f8c', meshPost: '#77736d', slab: '#cfccc4', slabShade: '#aeaaa1',
      net: '#2f8f6b', netShade: '#1d6a4d', netLite: '#5fb592', netEdge: '#1f7a59', board: '#3c5a4b', tag: '#eef0ea',
      pole: '#55504e', poleShade: '#393534', poleWrap: '#c4c3bf', poleWrapShade: '#9b9a97', wire: '#3c3d42', wireBox: '#33343a',
      far: '#d8d5c8', farShade: '#b7b4a8', farRoof: '#737b7d', farRoofShade: '#5a6264', farWin: '#8896a0', far2: '#c7ccd0', far2Shade: '#a8aeb4',
      bush: '#5f7550', bush2: '#718660', bushShade: '#42563a', reed: '#a4937a', reed2: '#b9a88d', reedShade: '#85755e', bank: '#a79f94', bankShade: '#857d73', trunk: '#7a6c60',
      gravel: '#8d9094', gravelShade: '#717479', gravelLite: '#b0b3b6',
      kerbS: '#bdbab3', kerbShade: '#9c9992', asphalt: '#6d6f74', asphaltShade: '#56585d', asphaltLite: '#86888d', lineW: '#efeee9',
      tyre: '#2b2b2e', bikeFrame: '#242427', bikeMetal: '#8d9196', bikeSeat: '#d8d6d0', bikeBasket: '#6a6a6a',
      inGlass: '#93a7b8', inGlassShade: '#6f8496', inSky: '#c2d0da', inCurtain: '#eef0ee', inCurtainShade: '#cfd4d5', inWall: '#e2d2b4', inWallShade: '#c3ab84', inLampS: '#fff0cc', inCord: '#5c5046', inBlind: '#6d7a82', inBlindLine: '#8f9ba2' }, PEOPLE),
    light: { noShadows: true,
      morning: { set: Object.assign({ sky: '#cbd4db', skyShade: '#b4bfc8', cloud: '#dfe4e7', cloudLow: '#bcc6cd' }, tonePeople('#cbd8e2', .1)) },
      midday: {},
      // under this much cloud the late afternoon only turns a little mauve, and the lamps come on early
      golden: { set: Object.assign({ sky: '#c0b2b0', skyShade: '#a3979e', skyGlow: '#dcbfab', cloud: '#d6c6bf', cloudLow: '#a99da2', side: '#e2dad3', sideShade: '#bfb3ae', sideLine: '#c4b9b3', sideLite: '#efe7df', side2: '#d8cfc8',
          asphalt: '#686468', asphaltShade: '#524f54', stone: '#c5b8ad', inWall: '#f6d9a2', inGlass: '#e9c78f', inGlassShade: '#c99f66', inSky: '#f3dcb1', inCurtain: '#f8e6c4', inCurtainShade: '#dfc394', inBlind: '#d9b37a', inBlindLine: '#f0d3a0' }, tonePeople('#a88a80', .16)),
        add: { over: [{ t: 'halo', x: 269, y: 174, rx: 40, ry: 32, n: 6, fill: 'inLampS', a: .02 }, { t: 'halo', x: 158, y: 186, rx: 38, ry: 34, n: 6, fill: 'inLampS', a: .016 }] },
        extra: { light: { x: 230, r: 170, c: 'rim', off: .8, amt: .45 } } },
      // someone is home: every window lit, the porch and the lamp on the wall
      night: { set: Object.assign({ sky: '#171b27', skyShade: '#10131d', cloud: '#212635', cloudLow: '#141824',
          side: '#474a55', sideShade: '#2f323c', sideLine: '#3a3d47', sideLite: '#555864', side2: '#3f424d', roof: '#1d1b21', roofShade: '#131217', roofLite: '#2a282f', trim: '#0f0f12', soffit: '#2b2320',
          clad: '#6b4d30', cladShade: '#432d19', cladA: '#7d5c3a', cladB: '#553c26', cladC: '#5a4c39', cladD: '#8a6743', cladLine: '#35241a', door: '#77491f', doorShade: '#4e2e13', doorLite: '#8f5d30', box: '#0f0f12', boxLite: '#28282d',
          frame: '#111114', found: '#33353c', foundShade: '#24262c', gutter: '#5b5e69', gutterShade: '#40434c', lampBox: '#ffe2a8',
          wall: '#3c2823', wallShade: '#281a17', wallLite: '#4b332c', wallJoint: '#221613', cap: '#494742', mesh: '#4c4d52', meshPost: '#36363a', slab: '#5d5648', slabShade: '#403b32',
          net: '#1a4a3a', netShade: '#103127', netLite: '#2f6b55', netEdge: '#123c2e', board: '#16231d', tag: '#7d8079', pole: '#1c1a1d', poleShade: '#111013', poleWrap: '#4a4a4c', poleWrapShade: '#333336', wire: '#090a0e', wireBox: '#0c0d11',
          far: '#2c2f38', farShade: '#20232b', farRoof: '#1b1f27', farRoofShade: '#14171e', farWin: '#e0b770', far2: '#252934', far2Shade: '#1b1e27',
          bush: '#1b261d', bush2: '#223025', bushShade: '#111a13', reed: '#2d2a26', reed2: '#35312b', reedShade: '#201e1b', bank: '#2a2a2d', bankShade: '#1e1e21', trunk: '#25211e',
          gravel: '#24262d', gravelShade: '#181a20', gravelLite: '#343740', kerbS: '#33353b', kerbShade: '#24262b', asphalt: '#15171d', asphaltShade: '#0d0f14', asphaltLite: '#23262e', lineW: '#5c5f66',
          tyre: '#0a0a0c', bikeFrame: '#0c0c0f', bikeMetal: '#3f4247', bikeSeat: '#5e5e5e',
          inGlass: '#ffd894', inGlassShade: '#e8b068', inSky: '#ffe9bd', inCurtain: '#ffe8bd', inCurtainShade: '#efc682', inWall: '#ffdc9e', inWallShade: '#eab46c', inLampS: '#fff6dc', inCord: '#7a5e3a', inBlind: '#e7b768', inBlindLine: '#ffdf9f' }, tonePeople('#0d1124', .55)),
        add: { over: [{ t: 'halo', x: 269, y: 174, rx: 44, ry: 36, n: 6, fill: 'pool', a: .055 }, { t: 'halo', x: 156, y: 186, rx: 46, ry: 40, n: 6, fill: 'pool', a: .06 }, { t: 'halo', x: 142, y: 88, rx: 36, ry: 28, n: 5, fill: 'pool', a: .045 },
          { t: 'halo', x: 208, y: 170, rx: 24, ry: 30, n: 6, fill: 'pool', a: .06 }, { t: 'halo', x: 240, y: 103, rx: 22, ry: 18, n: 5, fill: 'pool', a: .035 }, { t: 'halo', x: 262, y: 257, rx: 74, ry: 14, n: 6, fill: 'pool', a: .06 }, { t: 'halo', x: 176, y: 258, rx: 62, ry: 12, n: 5, fill: 'pool', a: .035 }] } } },
    breathe: { x: 254, y: 159, w: 31, h: 29, c: 'breathe', a: .03 },
    passersby: [{ start: 11, every: 30, dir: -1, speed: 21, foot: 289, s: 1.24, coat: 'coatD', long: 5, legs: 'legsDark', hair: 'hairBrown', longHair: true, carry: 'tote', carryC: 'bagMark' }],
    stamp: { x0: 74, x1: 328, y0: 6, y1: 262 },
    ground: { y0: 262, y1: 296, xMin: 10, xMax: 390 },
    sig: { emerge: { x: 212, foot0: 254, foot1: 270, s0: .98, s1: 1.24, dur: 1.3 },
      // Raufan: a two-tone camp cap (blue crown, rust front and brim), hair worn down, an olive field jacket with a brown
      // corduroy collar over an oatmeal knit, black trousers, pale trainers, a sand-coloured tote in his hand
      person: { coat: 'rfCoat', collar: 'rfCollar', open: 'rfKnit', long: -1.6, legs: 'rfPants', hair: 'hairDark', hairDown: true, longHair: true, hat: false, bag: 'rfTote', bagMark: 'rfToteMark',
        campcap: 'rfCap', capFront: 'rfCapFront', capBrim: 'rfCapFront', shoe: 'rfShoe', sole: 'rfSole', shoeMark: 'rfShoeMark' },
      company: [
        // his wife: a taupe hijab, round black glasses, a short brown jacket over a grey knit, wide dark jeans, white trainers, a bag across the body, a black tote
        { person: { coat: 'wfJacket', long: -5.4, under: 'wfKnit', hat: false, hijab: 'wfHijab', glasses: 'frames', legs: 'wfJeans', hair: 'hairDark', shoe: 'wfShoe', sole: 'wfSole', shoeMark: 'wfShoeMark',
            bag: 'wfTote', carry: 'crossbody', carryC: 'wfBag', stride: 11 }, dx: 29, dy: -1.6, ds: -.05, lag: .3 },
        // their son: a butter-yellow hooded jacket, blue jeans, pale trainers
        { person: { hood: true, coat: 'snJacket', hat: false, bag: false, legs: 'snJeans', hair: 'hairDark', shoe: 'snShoe', sole: 'snSole', shoeMark: 'snShoeMark', stride: 8 }, dx: -23, dy: 1.6, ds: -.4, lag: .18 }] },
    build: function (L, F, P) {
      var R = rnd(1226), i, x, y, v;
      // white boards with a fine rough edge: thin courses, a few a touch lighter or darker. Clipped by hand under a sloping roof: top(x) -> y
      var siding = function (A, x0, x1, top, y1) {
        for (var sy = 26, n = 0; sy < y1; sy += 2.5, n++) { var a = null, b = null;
          for (var sx = x0; sx <= x1; sx += 1) if (top(sx) < sy - .6) { if (a == null) a = sx; b = sx; }
          if (a == null || b - a < 3) continue;
          A.push(r(a, sy, b - a, .5, 'sideLine', { a: .8 }));
          if (R() < .5) { var w = 10 + R() * 26, wx = a + R() * Math.max(1, b - a - w); A.push(r(wx, sy + .6, Math.min(w, b - wx), 1.5, R() < .6 ? 'sideLite' : 'side2', { a: .6 })); } }
      };
      // timber cladding: long thin boards in five browns, never lining up
      var cladding = function (A, x0, y0, w, h) {
        A.push(r(x0, y0, w, h, 'clad', { shade: grain('cladShade', .22, 'down', 1.5) }));
        for (var cy = y0; cy < y0 + h - .4; cy += 2.4) {
          for (var cx = x0 - R() * 14; cx < x0 + w;) { var cw = 9 + R() * 20, a = Math.max(x0, cx), b = Math.min(x0 + w, cx + cw), k = R();
            if (b - a > 1.5 && k < .82) A.push(r(a, cy + .3, b - a - .3, 1.9, k < .24 ? 'cladA' : k < .44 ? 'cladB' : k < .6 ? 'cladC' : k < .74 ? 'cladD' : 'cladShade', { a: .38 + R() * .34 }));
            cx += cw; }
          A.push(r(x0, cy, w, .35, 'cladLine', { a: .55 })); }
      };
      // ---- a heavy sky ----
      L.push(r(0, 0, 400, 244, 'sky', { shade: grain('skyShade', .3, 'up', 1.5) }));
      // banks of cloud, kept inside the page so the book has no loose ends at its edges
      [[96, 30, 52, 11, 0], [290, 27, 66, 13, 0], [206, 13, 84, 8, 1], [318, 74, 38, 9, 1], [310, 112, 44, 8, 0], [330, 134, 28, 6, 1], [62, 108, 28, 7, 0]].forEach(function (k) { L.push(e(k[0], k[1], k[2], k[3], k[4] ? 'cloudLow' : 'cloud', { a: .5 })); L.push(e(k[0] + k[2] * .16, k[1] + 3, k[2] * .62, k[3] * .7, k[4] ? 'cloudLow' : 'cloud', { a: .45 })); });
      // ---- left, behind the pole: dry reeds on a low bank ----
      for (i = 0; i < 34; i++) { x = i * 2.9 + R() * 2; y = 186 + R() * 12; L.push(line([x, 212, x + (R() - .5) * 5, y], R() < .5 ? 'reed' : 'reed2', .8)); L.push(e(x + (R() - .5) * 4, y, .9, 2.6, 'reed2')); }
      crown(L, [[14, 206, 13], [34, 210, 11], [54, 207, 12], [76, 210, 10], [92, 212, 9]], ['reed', 'bush', 'reedShade'], 'reedShade');
      L.push(r(0, 212, 100, 34, 'bank', { shade: grain('bankShade', .35, 'down') })); [24, 58, 88].forEach(function (q) { L.push(r(q, 214, .6, 30, 'bankShade', { a: .7 })); });
      // ---- right: two far roofs and clipped shrubs ----
      L.push(r(352, 160, 48, 80, 'far2', { shade: grain('far2Shade', .3, 'down') })); L.push(poly([344, 162, 366, 140, 400, 140, 400, 162], 'farRoof', { shade: grain('farRoofShade', .35, 'down') }));
      L.push(r(376, 176, 13, 12, 'farWin')); L.push(r(382.2, 176, .7, 12, 'far2Shade'));
      L.push(r(312, 176, 52, 64, 'far', { shade: grain('farShade', .3, 'down') })); L.push(poly([304, 178, 326, 157, 352, 157, 372, 178], 'farRoof', { shade: grain('farRoofShade', .4, 'down') }));
      for (y = 162; y < 177; y += 3.4) L.push(line([326 - (y - 157) * 1.05, y, 352 + (y - 157) * .95, y], 'farRoofShade', .4, { a: .6 }));
      L.push(r(330, 188, 12, 10, 'farWin')); L.push(r(335.7, 188, .6, 10, 'farShade'));
      crown(L, [[318, 226, 10], [336, 222, 13], [354, 225, 11], [372, 221, 14], [392, 224, 13]], ['bush', 'bush2'], 'bushShade');
      L.push(r(300, 230, 100, 16, 'wall', { shade: grain('wallShade', .3, 'down') })); for (y = 233; y < 245; y += 3.4) L.push(r(300, y, 100, .4, 'wallJoint', { a: .6 })); L.push(r(300, 229, 100, 1.8, 'cap'));

      // ================= the house =================
      // the right-hand volume, its roof falling to the right
      var topR = function (q) { return 40 + (q - 194) * .43; }, topL = function (q) { return 57 - (q - 95) * .43; };
      L.push(poly([95, 60, 194, 18, 194, 40, 276, 76, 276, 236, 95, 236], 'side', { shade: grain('sideShade', .26, 'down', 1.5) }));
      siding(L, 194, 276, topR, 218); L.push(r(253, 68, .5, 72, 'sideShade', { a: .7 }));
      // the left-hand volume stands a little proud of it, its roof rising to the ridge
      L.push(poly([95, 60, 196, 17, 196, 146, 95, 146], 'side', { shade: grain('sideShade', .16, 'down', 1.6) }));
      siding(L, 95, 196, topL, 146); L.push(r(176, 28, .5, 112, 'sideShade', { a: .7 }));
      L.push(r(196, 40, 3.4, 178, 'sideShade', { a: .55 }));                                              // the step between the two, in shade
      // roofs: thick dark edges, a lighter line on top
      L.push(poly([194, 32, 288, 73.5, 288, 82, 280, 82, 194, 44], 'roof', { shade: grain('roofShade', .4, 'down') })); L.push(line([194, 32, 288, 73.5], 'roofLite', .9)); L.push(line([196, 44, 280, 82], 'trim', .7, { a: .7 }));
      L.push(poly([90, 53, 203, 6, 203, 36, 196.4, 36, 196.4, 20.4, 92, 65, 90, 65], 'roof', { shade: grain('roofShade', .4, 'down') })); L.push(line([90, 53, 203, 6], 'roofLite', .9));
      // the upstairs windows: a room behind dark frames
      var win = function (x0, y0, w, h, split, kind) {
        L.push(r(x0 - 1.6, y0 - 1.6, w + 3.2, h + 3.2, 'frame'));
        L.push(r(x0, y0, w, h, kind === 'room' ? 'inWall' : 'inGlass', { shade: grain(kind === 'room' ? 'inWallShade' : 'inGlassShade', .4, 'down') }));
        if (kind === 'glass') { L.push(poly([x0, y0, x0 + w * .62, y0, x0 + w * .2, y0 + h, x0, y0 + h], 'inSky', { a: .55 })); L.push(r(x0, y0, w * .16, h, 'inCurtain', { a: .8 })); }
        if (kind === 'curtain') for (var q = 0; q < w; q += 2.4) L.push(r(x0 + q, y0, 1.7, h, q % 4.8 < 2.4 ? 'inCurtain' : 'inCurtainShade', { a: .85 }));
        if (kind === 'room') { L.push(line([x0 + 20.8, y0, x0 + 20.8, y0 + 7], 'inCord', .5)); L.push(e(x0 + 20.8, y0 + 8.6, 3.8, 2.2, 'inLampS')); }   // nobody at the window: just a lamp between the curtains
        if (kind === 'room') [x0, x0 + w - 6.6].forEach(function (qx) { for (var q2 = 0; q2 < 6.6; q2 += 2.2) L.push(r(qx + q2, y0, 1.6, h, q2 % 4.4 < 2.2 ? 'inCurtain' : 'inCurtainShade', { a: .92 })); });
        if (split) L.push(r(x0 + w * split - .8, y0, 1.6, h, 'frame'));
        L.push(r(x0 - 2, y0 + h + 1.2, w + 4, 1.2, 'trim'));
      };
      win(126, 74, 31, 28, .42, 'glass'); win(232, 95, 16, 16, 0, 'curtain');
      // rainwater pipe down the middle, the lamp on the wall
      L.push(r(203, 60, 2.4, 158, 'gutter', { shade: grain('gutterShade', .5, 'right') })); [86, 124, 176].forEach(function (q) { L.push(r(202.4, q, 3.6, 1.1, 'gutterShade')); });
      L.push(r(209.4, 164, 4.2, 5.4, 'lampBox', { r: [2, 2, .4, .4] })); L.push(r(209.4, 168.4, 4.2, .9, 'trim', { a: .6 }));
      // the porch: timber in the shade of a deep dark canopy, the door, the letter box
      cladding(L, 103, 144, 84, 74); L.push(r(95, 146, 8, 90, 'side', { shade: grain('sideShade', .3, 'right') })); for (y = 148; y < 218; y += 2.5) L.push(r(95, y, 8, .4, 'sideLine', { a: .8 }));
      L.push(r(103, 146, 84, 9, 'shadow', { a: .2 })); L.push(r(103, 155, 84, 4, 'shadow', { a: .1 }));
      L.push(r(144.4, 157, 25.6, 60, 'doorShade')); L.push(r(146, 158.4, 22.4, 58.6, 'door', { shade: grain('doorShade', .3, 'right', 1.4) }));
      L.push(r(151, 163.4, 12.4, 23.6, 'doorShade')); L.push(r(152, 164.4, 10.4, 21.6, 'inBlind')); for (y = 166; y < 185.5; y += 1.7) L.push(r(152, y, 10.4, .5, 'inBlindLine', { a: .8 }));
      L.push(r(156.8, 164.4, .9, 21.6, 'doorShade')); L.push(r(152, 174.8, 10.4, .9, 'doorShade'));
      L.push(r(150.6, 193, 13.2, 19, 'doorLite', { a: .45 })); L.push(r(152, 194.4, 10.4, 16.2, 'door')); L.push(r(165.2, 186, 1.3, 12, 'handle', { r: .6 }));
      L.push(r(173.4, 187, 8.6, 11.6, 'box', { r: .5 })); L.push(r(173.4, 189.6, 8.6, .6, 'boxLite')); L.push(r(175.6, 178.6, 2.8, 4.6, 'box', { r: .4 }));
      L.push(poly([91, 138, 196, 138, 193, 146.4, 95, 146.4], 'roof', { shade: grain('roofShade', .5, 'down') })); L.push(r(91, 137.4, 105, 1.1, 'roofLite'));
      // the porch floor and its two steps down to the gate
      L.push(r(100, 217, 102, 6, 'slab', { shade: grain('slabShade', .35, 'down') })); L.push(r(186, 223, 24, 7, 'slab', { shade: grain('slabShade', .4, 'down') })); L.push(r(190, 230, 30, 8, 'slab', { shade: grain('slabShade', .4, 'down') })); L.push(r(196, 238, 26, 8, 'slab', { shade: grain('slabShade', .3, 'down') }));
      // the timber room, pushed out to the right on its concrete base
      L.push(r(222, 216, 76, 30, 'found', { shade: grain('foundShade', .35, 'down') }));
      cladding(L, 222, 140, 76, 76); L.push(r(222, 216, 76, 1.8, 'trim')); L.push(r(222, 141, 76, 6, 'shadow', { a: .2 })); L.push(r(222, 140, 1.4, 76, 'cladD', { a: .5 }));
      win(254, 159, 31, 29, .56, 'room');
      L.push(poly([215, 132, 303, 134, 309, 143.4, 217, 143.4], 'roof', { shade: grain('roofShade', .45, 'down') })); L.push(line([215, 132, 303, 134], 'roofLite', .9)); L.push(r(217, 141.8, 92, 1.7, 'trim'));
      L.push(r(303, 143.4, 2, 6, 'gutterShade'));

      // ================= the ground: gravel by the house, a strip of kerb, a white line, asphalt =================
      L.push(r(0, 241, 400, 59, 'asphalt', { shade: grain('asphaltShade', .3, 'down') }));
      L.push(r(0, 241, 400, 10, 'gravel', { shade: grain('gravelShade', .3, 'flat') })); L.push(r(199, 241, 23, 10, 'slab', { shade: grain('slabShade', .3, 'down') })); for (i = 0; i < 90; i++) L.push(e(224 + R() * 174, 242.4 + R() * 7.6, .5 + R() * .5, .35, R() < .6 ? 'gravelLite' : 'gravelShade', { a: .8 }));
      L.push(r(0, 251, 400, 5, 'kerbS', { shade: grain('kerbShade', .35, 'down') })); for (x = 9; x < 400; x += 17) L.push(r(x, 251, .5, 5, 'kerbShade', { a: .9 })); L.push(r(0, 255.6, 400, .8, 'shadow', { a: .25 }));
      L.push(r(84, 260, 316, 2.6, 'lineW', { a: .92 })); L.push(poly([14, 260, 26, 260, 34, 266, 21, 266], 'lineW', { a: .85 }));
      for (i = 0; i < 130; i++) L.push(e(R() * 400, 264 + R() * 34, .4 + R() * .6, .3, R() < .55 ? 'asphaltLite' : 'asphaltShade', { a: .55 }));
      for (i = 0; i < 5; i++) L.push(e(30 + R() * 340, 270 + R() * 24, 14 + R() * 22, 1.6 + R() * 2, 'asphaltShade', { a: .16 }));

      // ================= in front of the house: the bicycle, the ribbed wall, the fence =================
      bike(F, 124, 225, { flip: true });
      branches(F, 98, 224, -Math.PI / 2 + .06, 16, 1.2, 3, R, 'trunk'); [[93, 188], [103, 184], [99, 194], [108, 192], [90, 198], [104, 200]].forEach(function (q) { F.push(e(q[0], q[1], 2.4, 1.1, R() < .5 ? 'bush' : 'bush2', { rot: R() * 3 })); });
      F.push(r(46, 226, 152, 25, 'wall', { shade: grain('wallShade', .32, 'down') }));
      for (x = 47.6; x < 197.6; x += 2.4) F.push(r(x, 228, .7, 23, 'wallShade', { a: .5 }));
      for (i = 0; i < 26; i++) F.push(r(46 + Math.floor(R() * 15) * 10, 228 + Math.floor(R() * 3) * 7.6, 10, 7.2, R() < .6 ? 'wallLite' : 'wallShade', { a: .16 + R() * .16 }));
      [235.4, 243].forEach(function (q) { F.push(r(46, q, 152, .7, 'wallJoint', { a: .8 })); }); F.push(r(45, 224.6, 154, 2.4, 'cap'));
      for (x = 50; x < 197; x += 3.2) F.push(r(x, 204, .35, 20.6, 'mesh', { a: .85 })); [204, 207, 215.6, 222].forEach(function (q) { F.push(r(47, q, 151, .5, 'mesh', { a: .9 })); });
      [47, 96.6, 146.6, 196.4].forEach(function (q) { F.push(r(q, 202.6, 1.7, 22.4, 'meshPost')); });
      // the utility pole with its wires, blank
      var PX = 66, hang = function (x0, y0, x1, y1, sag, w, o) { var pts = []; for (var q = 0; q <= 18; q++) { var u = q / 18; pts.push(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)); } F.push(line(pts, 'wire', w, o)); };
      [[34, 14, 1.1], [44, 26, .7], [56, 34, 1.3], [62, 42, .7], [92, 74, .6]].forEach(function (w) { hang(PX, w[0], -40, w[0] - 12, 3, w[2]); hang(PX, w[0], 430, w[1], 15, w[2]); });
      hang(PX, 18, 330, -20, 5, .6); hang(PX, 70, 22, 212, 6, .5, { a: .8 });
      F.push(r(26, 50.6, 19, 6, 'wireBox', { r: 1 })); F.push(r(82, 56.4, 15, 5, 'wireBox', { r: 1 }));
      contact(F, PX, 252, 13, .2); F.push(poly([PX - 4.9, -8, PX + 4.9, -8, PX + 6.8, 252, PX - 6.8, 252], 'pole', { shade: grain('poleShade', .5, 'right', 1.3) }));
      F.push(poly([PX - 6.4, 188, PX + 6.4, 188, PX + 6.8, 240, PX - 6.8, 240], 'poleWrap', { shade: grain('poleWrapShade', .5, 'right', 1.3) }));
      [12, 46, 60, 96, 118, 150, 172].forEach(function (q) { F.push(r(PX - 5.6, q, 11.2, .9, 'poleWrapShade', { a: .75 })); }); for (y = 80; y < 180; y += 18) F.push(r((y / 18) % 2 < 1 ? PX - 9.4 : PX + 5.2, y, 4.4, 1, 'poleShade'));

      // ================= the green net boxes that keep the crows off, folded against the wall =================
      contact(P, 33, 259, 24, .18);
      P.push(poly([11, 259.5, 18, 223, 55, 223, 52, 259.5], 'net', { shade: grain('netShade', .35, 'down') }));
      for (i = 1; i < 13; i++) { P.push(line([11 + i * 3.15, 259.5, 18 + i * 2.85, 223], 'netShade', .3, { a: .55 })); P.push(line([18 - i * .54, 223 + i * 2.8, 55 - i * .23, 223 + i * 2.8], 'netLite', .3, { a: .55 })); }
      P.push(line([11, 259.5, 18, 223, 55, 223, 52, 259.5, 11, 259.5], 'netEdge', 1.5)); P.push(line([31.6, 259.5, 36.6, 223], 'netEdge', 1.3)); P.push(line([15.4, 254, 21, 228, 33.6, 228, 29.6, 254, 15.4, 254], 'netLite', .8, { a: .8 })); P.push(line([35.4, 254, 39.2, 228, 51.4, 228, 49, 254, 35.4, 254], 'netLite', .8, { a: .8 }));
      P.push(r(18, 246, 8.4, 5.6, 'tag', { r: .4 })); P.push(r(19.2, 247.4, 4.6, .7, 'netShade', { a: .8 })); P.push(r(19.2, 249.2, 5.8, .5, 'netShade', { a: .6 }));
    } });
})();
