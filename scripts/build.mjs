// Makes dist/, the copy of the site that Cloudflare serves (host/). The pages are written by hand in this repo and work as they are;
// this leaves out what visitors don't need, and makes the code small and without our notes, so it is harder to copy.
// Every address stays the same.     node scripts/build.mjs
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'dist');
const NOTICE = '© 2026 Raufan (muhraufan.com). All rights reserved. The art, the words and the code made for this site are not free to copy, remake or train on. Libraries by others keep their own licences: /THIRD_PARTY_NOTICES.md';
const SKIP = /^(\.|dist\/|host\/|scripts\/|node_modules\/|CNAME$|package(-lock)?\.json$)/;   // never served: our tools, settings and notes

// esbuild is the one that comes with the wrangler that puts the site online, so there is nothing more to install
const esbuild = createRequire(import.meta.url)(path.resolve(path.dirname(execFileSync('npx', ['-y', '-p', 'wrangler@4.164.0', 'which', 'esbuild'], { encoding: 'utf8' }).trim()), '../esbuild'));
const small = (code, loader, file) => { try { return esbuild.transformSync(code, { loader, minify: true, charset: 'utf8', legalComments: 'inline', target: 'esnext' }).code.trim(); } catch (e) { throw new Error(`${file}: ${e.message}`); } };
const page = (html, file) => html.split(/(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<(?:pre|textarea)\b[\s\S]*?<\/(?:pre|textarea)>)/i).map((part, i) => {
  if (i % 2 === 0) return part.replace(/<!--(?!\[if)[\s\S]*?-->/g, '').replace(/\n\s*\n+/g, '\n');
  const m = part.match(/^(<(script|style)\b([^>]*)>)([\s\S]*)(<\/\2>)$/i); if (!m || !m[4].trim()) return part;
  if (m[2].toLowerCase() === 'style') return m[1] + small(m[4], 'css', file) + m[5];
  const type = (m[3].match(/type=["']([^"']+)/) || [])[1]; if (type && !/javascript|module/.test(type)) return part;   // data, not code
  return m[1] + small(m[4], 'js', file) + m[5];
}).join('').replace(/<head>/i, `<head>\n<!-- ${NOTICE} -->`);

fs.rmSync(OUT, { recursive: true, force: true });
const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }).split('\0').filter((f) => f && !SKIP.test(f) && fs.existsSync(path.join(ROOT, f)));
let before = 0, after = 0;
for (const f of files) {
  const from = path.join(ROOT, f), to = path.join(OUT, f); fs.mkdirSync(path.dirname(to), { recursive: true });
  const kind = path.extname(f); if (!['.js', '.css', '.html'].includes(kind)) { fs.copyFileSync(from, to); continue; }
  const was = fs.readFileSync(from, 'utf8'), vendor = f.includes('/vendor/');
  const is = vendor ? was : kind === '.html' ? page(was, f) : `/*! ${NOTICE} */\n${small(was, kind.slice(1), f)}\n`;
  before += was.length; after += is.length; fs.writeFileSync(to, is);
}
const bots = ['GPTBot', 'ClaudeBot', 'anthropic-ai', 'Claude-Web', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'Bytespider', 'Amazonbot', 'meta-externalagent', 'FacebookBot', 'PerplexityBot', 'cohere-ai', 'Diffbot', 'ImagesiftBot', 'Omgilibot'];
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-input=yes, ai-train=no\n\n# AI crawlers may read the pages, not take the art or the code.\n${bots.map((b) => `User-agent: ${b}\n`).join('')}Disallow: /assets/\nDisallow: /last-seen/\nDisallow: /work/images/\nDisallow: /work/videos/\nDisallow: /timeline/img/\nDisallow: /*.js\nDisallow: /*.css\n`);
console.log(`dist/: ${files.length + 1} files, pages and code ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
