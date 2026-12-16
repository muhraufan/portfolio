#!/usr/bin/env node
/* Renders the share image (og:image) for the homepage: the Timeline's map of the places Raufan was last seen, with the name beside it,
   1200 x 630, to assets/og/home.jpg. Run again when the map has gained places worth showing:
     node scripts/render-og.js [--tod=morning|midday|golden|night] [--out=assets/og/home.jpg]
   Needs playwright-core and a Chromium (PLAYWRIGHT_CORE / CHROME env override the defaults), as render-stamps.js does. */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => ((process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1] || d);
const TOD = arg('tod', 'midday'), OUT = path.join(ROOT, arg('out', 'assets/og/home.jpg')), num = (k, d) => arg(k, d).split(',').map(Number);
const VIEW = num('view', '-14,-172,1600,840'), AT = num('at', '700,380'), ZOOM = +arg('zoom', '0'), PAN = num('pan', '0,0');
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
const CSS = `
  html, body { background: #f6f4ef !important; overflow: hidden !important; }
  body > *:not(#tm):not(.og), #tm > *:not(#tm-view), #tm-view > *:not(canvas) { display: none !important; }
  #tm-view { position: fixed !important; left: ${VIEW[0]}px !important; top: ${VIEW[1]}px !important; width: ${VIEW[2]}px !important; height: ${VIEW[3]}px !important; margin: 0 !important; max-width: none !important; }
  .og { position: fixed; z-index: 99; font-family: "Plus Jakarta Sans", sans-serif; color: #111; }
  .og.stk { filter: drop-shadow(0 2px 2.5px rgba(23,21,15,.3)) drop-shadow(0 14px 16px rgba(23,21,15,.16)); }
  .og.stk svg { display: block; overflow: visible; }
  .og.me { left: 40px; bottom: 58px; width: 206px; rotate: -6deg; }
  .og.nm { left: 214px; bottom: 150px; width: 430px; rotate: -2.5deg; }
  .og.rl { left: 244px; bottom: 100px; width: 318px; rotate: 1.5deg; }
  .og.tp { left: 232px; bottom: 50px; width: 392px; rotate: -1deg; }
  .og.og-credit { right: 30px; bottom: 22px; font-size: 12px; font-weight: 500; letter-spacing: .01em; color: rgba(17,17,17,.4); }
`;
srv.listen(0, '127.0.0.1', async () => {
  const MAC = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', exe = process.env.CHROME || ['/usr/bin/google-chrome', MAC].find(f => fs.existsSync(f));
  const br = await pw.chromium.launch(exe ? { executablePath: exe } : {});
  const pg = await br.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript((tod) => { try { localStorage.setItem('light', tod); } catch (e) {} }, TOD);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/timeline/map/`);
  await pg.waitForSelector('#tm-view canvas', { timeout: 20000 });
  await pg.waitForTimeout(5000);                       // the map has drawn and its opening move is over
  await pg.addStyleTag({ content: CSS });
  await pg.evaluate((ME) => {
    const INK = '#17150f', F = `font-family="'Plus Jakarta Sans',sans-serif" font-weight="800" text-anchor="middle"`;
    const add = (cls, html) => { const o = document.createElement('div'); o.className = 'og stk ' + cls; o.innerHTML = html; document.body.appendChild(o); };
    const cut = (d, fill) => `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
    const c = document.createElement('span'); c.className = 'og og-credit'; c.textContent = 'Map data © OpenStreetMap contributors'; document.body.appendChild(c);
    // the portrait, die-cut: the cut-out with a white rim grown from its own outline
    add('me', `<svg viewBox="0 0 100 100"><defs><filter id="ogcut" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.4"/><feGaussianBlur stdDeviation=".5"/><feComponentTransfer><feFuncA type="linear" slope="12" intercept="-4"/></feComponentTransfer><feFlood flood-color="#fff" result="w"/><feComposite in="w" in2="SourceAlpha" operator="in" result="rim"/></filter>
      <filter id="ogrim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.4" result="d"/><feGaussianBlur in="d" stdDeviation=".45" result="b"/><feComponentTransfer in="b" result="a"><feFuncA type="linear" slope="14" intercept="-5"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="a" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <image href="${ME}" x="4" y="4" width="92" height="92" filter="url(#ogrim)"/></svg>`);
    // the name, a word sticker: a yellow plate, ink line, white rim
    const plate = 'M8 4H192a6 6 0 0 1 6 6V38a6 6 0 0 1 -6 6H8a6 6 0 0 1 -6 -6V10a6 6 0 0 1 6 -6z';
    add('nm', `<svg viewBox="-6 -4 212 56">${cut(plate, '#FFD166')}<path d="M10 8.5H190a2.5 2.5 0 0 1 2.5 2.5V37a2.5 2.5 0 0 1 -2.5 2.5H10a2.5 2.5 0 0 1 -2.5 -2.5V11a2.5 2.5 0 0 1 2.5 -2.5z" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width=".7" stroke-dasharray="1.2 2.2" stroke-linecap="round"/>
      <g ${F} font-size="25" letter-spacing="-.6"><text x="101" y="33.6" fill="${INK}" fill-opacity=".9">Raufan Yusup</text><text x="100" y="32.6" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">Raufan Yusup</text></g></svg>`);
    // what he does, a small white one
    const pill = 'M14 3H186a11 11 0 0 1 0 22H14a11 11 0 0 1 0 -22z';
    add('rl', `<svg viewBox="-6 -4 212 36">${cut(pill, '#fffdf8')}<text ${F} x="100" y="18.4" font-size="10.4" letter-spacing="1.1" fill="${INK}">PRODUCT DESIGNER IN TOKYO</text></svg>`);
    // and the line the pack carries, on label-maker tape
    const T = 'MAKING SOFTWARE FUN AGAIN', w = T.length * 6.2 + 6.8;
    add('tp', `<svg viewBox="-2 40 ${w + 4} 20"><path d="M1 42.5h${w - 2}a1 1 0 0 1 1 1v13a1 1 0 0 1 -1 1h${-(w - 2)}a1 1 0 0 1 -1 -1v-13a1 1 0 0 1 1 -1z" fill="#E5352B"/><path d="M0 43.6h${w}v3.6h${-w}z" fill="#fff" fill-opacity=".16"/><path d="M0 55.6h${w}v1.9h${-w}z" fill="#000" fill-opacity=".16"/>
      <g ${F} font-size="8.2">${[...T].map((ch, i) => ch === ' ' ? '' : `<text x="${3.4 + i * 6.2 + 3.4}" y="53.5" fill="#000" fill-opacity=".32">${ch}</text><text x="${3.4 + i * 6.2 + 3.1}" y="53.1" fill="#fff">${ch}</text>`).join('')}</g></svg>`);
    window.dispatchEvent(new Event('resize'));
  }, 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'og-raufan.png')).toString('base64'));
  await pg.waitForTimeout(800);
  await pg.mouse.move(AT[0], AT[1]);                    // closer in, towards the middle of the places
  for (let i = 0; i < ZOOM; i++) { await pg.keyboard.down('Control'); await pg.mouse.wheel(0, -60); await pg.keyboard.up('Control'); await pg.waitForTimeout(120); }
  await pg.waitForTimeout(900);
  if (PAN[0] || PAN[1]) { await pg.mouse.move(AT[0], AT[1]); await pg.mouse.down(); await pg.mouse.move(AT[0] + PAN[0], AT[1] + PAN[1], { steps: 12 }); await pg.waitForTimeout(250); await pg.mouse.up(); }   // slid over, so the words have room
  await pg.mouse.move(5, 5); await pg.waitForTimeout(3000);
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(1200);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  await pg.screenshot({ path: OUT.replace(/\.jpg$/, '@2x.png') });   // a working file at twice the size, removed below
  const pg2 = await br.newPage({ viewport: { width: 1200, height: 630 } });
  await pg2.setContent('<body style="margin:0"><img style="display:block;width:1200px;height:630px" src="data:image/png;base64,' + fs.readFileSync(OUT.replace(/\.jpg$/, '@2x.png')).toString('base64') + '">');
  await pg2.screenshot({ path: OUT, type: 'jpeg', quality: 88 }); fs.unlinkSync(OUT.replace(/\.jpg$/, '@2x.png'));
  console.log('wrote', OUT); if (errs.length) console.error(errs);
  await br.close(); srv.close();
});
