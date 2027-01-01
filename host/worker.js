// Serves muhraufan.com from dist/ (scripts/build.mjs). The pages are for everybody; the art and the code behind them are only handed to
// a page of ours, so a picture linked from somebody else's site stays empty and an AI that opens our scripts by address is turned away.
// A browser that shows a page can still save what it shows. Addresses work the way they did on GitHub Pages: /cards is cards.html,
// /timeline goes to /timeline/.
const HOME = 'muhraufan.com', OURS = /(^|\.)muhraufan\.com$/;
const PARTS = /\.(js|css|webp|avif|jpe?g|png|svg|woff2?|mp4|json)$/i;
const OPEN = /^\/(robots\.txt|favicon\.svg|apple-touch-icon\.png|THIRD_PARTY_NOTICES\.md|assets\/og\/.*)$/;   // for search engines, link previews and tabs
const TAKERS = /GPTBot|ChatGPT-User|OAI-SearchBot|ClaudeBot|Claude-Web|Claude-User|anthropic-ai|CCBot|Bytespider|Amazonbot|meta-external|PerplexityBot|Perplexity-User|cohere|Diffbot|ImagesiftBot|Omgili|Firecrawl|HTTrack|SiteSucker|WebCopy|WebZIP|Teleport|Wget|curl\/|python|aiohttp|scrapy|Go-http-client|node-fetch|undici|axios|HeadlessChrome/i;
const SEARCH = /Googlebot|bingbot|Applebot(?!-Extended)|DuckDuckBot|YandexBot/i;                              // they draw the page to see what is on it

const host = (url) => { try { return new URL(url).hostname; } catch { return ''; } };
const allowed = (request) => {
  const h = request.headers, who = h.get('User-Agent') || '', site = h.get('Sec-Fetch-Site');
  if (TAKERS.test(who)) return false;
  if (SEARCH.test(who)) return true;
  if (site) return site === 'same-origin' || site === 'same-site';
  const from = h.get('Referer'); return !from || OURS.test(host(from));   // an old browser that says nothing still gets its pictures: this is a portfolio
};
const plain = (text, status, more) => new Response(text + '\n', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...more } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url), { pathname } = url;
    if (OURS.test(url.hostname) && (url.protocol === 'http:' || url.hostname === 'www.' + HOME)) { url.protocol = 'https:'; if (url.hostname === 'www.' + HOME) url.hostname = HOME; return Response.redirect(url.href, 301); }
    if (request.method !== 'GET' && request.method !== 'HEAD') return plain('Not here.', 405, { Allow: 'GET, HEAD' });
    const part = PARTS.test(pathname) && !OPEN.test(pathname);
    if (part && !allowed(request)) return plain('This belongs to https://muhraufan.com and is not free to copy.', 403, { 'Cache-Control': 'no-store' });

    const ask = (p) => { const u = new URL(url); u.pathname = p; return env.SITE.fetch(new Request(u, request)); };
    let from = await ask(pathname.endsWith('/') ? pathname + 'index.html' : pathname);
    if (from.status === 404 && !pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(pathname)) {
      from = await ask(pathname + '.html');
      if (from.status === 404 && (await ask(pathname + '/index.html')).status !== 404) { url.pathname = pathname + '/'; return Response.redirect(url.href, 301); }
    }
    if (from.status === 404) return plain('Nothing here. Everything is at https://muhraufan.com', 404);

    const out = await ranged(request, from), h = out.headers;
    h.set('X-Content-Type-Options', 'nosniff'); h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (url.hostname !== HOME) h.set('X-Robots-Tag', 'noindex');   // a test address stays out of search
    if (part) {
      const origin = request.headers.get('Origin') || ''; if (OURS.test(host(origin))) h.set('Access-Control-Allow-Origin', origin);
      h.set('Vary', 'Origin, Sec-Fetch-Site, Referer'); h.set('Cross-Origin-Resource-Policy', 'same-site');
      h.set('Cache-Control', url.searchParams.has('v') ? 'public, max-age=86400, stale-while-revalidate=604800' : 'public, max-age=600');
    } else if ((h.get('Content-Type') || '').includes('html')) {
      h.set('Content-Security-Policy', "frame-ancestors 'self' https://muhraufan.com https://*.muhraufan.com");
      h.set('Cache-Control', 'public, max-age=0, must-revalidate');
    }
    return out;
  },
};

// Safari only plays a film it can ask for in pieces
async function ranged(request, from) {
  const ask = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || ''), type = from.headers.get('Content-Type') || '';
  if (!type.startsWith('video/') || from.status !== 200) return new Response(from.body, from);
  if (!ask || (!ask[1] && !ask[2]) || request.method === 'HEAD') { const all = new Response(from.body, from); all.headers.set('Accept-Ranges', 'bytes'); return all; }
  const whole = await from.arrayBuffer(), size = whole.byteLength, first = ask[1] ? +ask[1] : Math.max(0, size - +ask[2]), last = ask[1] && ask[2] ? Math.min(+ask[2], size - 1) : size - 1;
  if (first > last || first >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  const h = new Headers(from.headers); h.set('Accept-Ranges', 'bytes'); h.set('Content-Range', `bytes ${first}-${last}/${size}`); h.set('Content-Length', String(last - first + 1));
  return new Response(whole.slice(first, last + 1), { status: 206, headers: h });
}
