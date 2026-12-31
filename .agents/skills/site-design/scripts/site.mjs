#!/usr/bin/env node
// Learns a website and checks new pages. Run `node site.mjs help` for the commands.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WIDTHS = [1920, 1440, 1100, 820, 390];
const [cmd, ...rest] = process.argv.slice(2);
const opt = {}, args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) opt[rest[i].slice(2)] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true;
  else args.push(rest[i]);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mk = d => (fs.mkdirSync(d, { recursive: true }), d);
const die = m => { console.error('STOP: ' + m); process.exit(1); };
const save = (f, d) => { mk(path.dirname(f)); fs.writeFileSync(f, typeof d === 'string' || Buffer.isBuffer(d) ? d : JSON.stringify(d, null, 1)); };
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const toUrl = u => {
  if (!u) die('Give a web address or an .html file.');
  if (/^(https?|file):/.test(u)) return u;
  if (fs.existsSync(u)) return pathToFileURL(path.resolve(u)).href;
  return 'https://' + u;
};
const site = u => { const x = new URL(toUrl(u)); return { origin: x.origin, host: x.hostname.replace(/^www\./, ''), start: x.href }; };
const root = u => mk(path.resolve('site-profile', site(u).host));
const slug = u => (new URL(u).pathname.replace(/^\/|\/$/g, '').replace(/\.html?$/, '').replace(/[^a-zA-Z0-9]+/g, '-').slice(0, 70) || 'home').toLowerCase();

// ---------- browser ----------
async function playwright() {
  try { return await import('playwright-core'); } catch {
    console.log('Installing the one dependency (about 14 MB)...');
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent'], { cwd: HERE, stdio: 'inherit' });
    return await import(pathToFileURL(path.join(HERE, 'node_modules/playwright-core/index.mjs')).href);
  }
}
function browserPath() {
  if (process.env.BROWSER_PATH) return process.env.BROWSER_PATH;
  const h = os.homedir(), found = [];
  for (const c of [path.join(h, 'Library/Caches/ms-playwright'), path.join(h, '.cache/ms-playwright'), path.join(h, 'AppData/Local/ms-playwright')]) {
    if (!fs.existsSync(c)) continue;
    for (const d of fs.readdirSync(c).filter(x => x.startsWith('chromium_headless_shell')).sort().reverse())
      for (const s of fs.readdirSync(path.join(c, d)))
        for (const e of ['chrome-headless-shell', 'headless_shell', 'chrome-headless-shell.exe']) found.push(path.join(c, d, s, e));
  }
  found.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe');
  return found.find(f => fs.existsSync(f)) || die('No Chrome, Brave, Edge or Chromium found. Run: npx playwright-core install chromium-headless-shell');
}
let B;
async function browser() {
  if (!B) { const { chromium } = await playwright(); B = await chromium.launch({ headless: true, executablePath: browserPath(), args: ['--hide-scrollbars', '--allow-file-access-from-files'] }); }
  return B;
}
const ctx = async (w = 1440, h = 900, o = {}) => (await browser()).newContext({ viewport: { width: w, height: h }, ...(w < 600 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}), ...o });

async function declineCookies(p) {
  const re = /^(reject|decline|deny|refuse)( all| optional| non-essential)?( cookies)?$|^(only )?(strictly )?(necessary|essential)( cookies)?( only)?$|^use necessary cookies only$|^continue without accepting$/i;
  for (const f of p.frames()) {
    const b = f.getByRole('button', { name: re }).first();
    if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(500); return; }
  }
}
async function open(c, url, { scroll = true } = {}) {
  const p = await c.newPage();
  const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(async e => { await p.close(); throw e; });
  if (r && [401, 403, 429, 503].includes(r.status())) { await p.close(); const e = new Error(`blocked (${r.status()})`); e.blocked = true; throw e; }
  if (r && r.status() >= 400) { await p.close(); throw new Error(`status ${r.status()}`); }
  await p.waitForLoadState('networkidle', { timeout: 3500 }).catch(() => {});
  if (/just a moment|attention required|verify you are human|access denied/i.test(await p.title())) { await p.close(); const e = new Error('blocked (human check)'); e.blocked = true; throw e; }
  await declineCookies(p);
  await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' }).catch(() => {});
  if (scroll) {
    await p.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 40; y += innerHeight * .8, n++) { scrollTo(0, y); await w(130); } scrollTo(0, 0); await w(900); });
    await p.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]));
  }
  return p;
}
const height = p => p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));

// ---------- politeness ----------
let ROB;
async function robots(u) {
  if (ROB) return ROB;
  const { origin } = site(u); let rules = [], maps = [], delay = 0;
  const r = await fetch(origin + '/robots.txt', { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (r?.ok && !/html/.test(r.headers.get('content-type') || '')) {
    let on = false, fresh = true;
    for (const l of (await r.text()).split(/\r?\n/)) {
      const m = l.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) continue;
      const k = m[1].toLowerCase(), v = m[2];
      if (k === 'sitemap') maps.push(v);
      else if (k === 'user-agent') { if (!fresh) { on = false; fresh = true; } if (v === '*') on = true; }
      else { fresh = false; if (on && v && (k === 'allow' || k === 'disallow')) rules.push([k, v]); if (on && k === 'crawl-delay') delay = Math.min(+v || 0, 15); }
    }
  }
  const hit = (pat, s) => new RegExp('^' + pat.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\?\$$/, '$')).test(s);
  const ok = url => { const x = new URL(url), s = x.pathname + x.search; let best = ['allow', '']; for (const q of rules) if (hit(q[1], s) && (q[1].length > best[1].length || (q[1].length === best[1].length && q[0] === 'allow'))) best = q; return best[0] === 'allow'; };
  return ROB = { ok, maps, wait: Math.max(800, delay * 1000) };
}
async function eachPage(u, urls, fn) {
  const rb = await robots(u); let blocked = 0, ok = 0;
  for (const url of urls) {
    if (!url.startsWith('file:') && !rb.ok(url)) { console.log('skipped, robots.txt says no:', url); continue; }
    try { await fn(url); ok++; } catch (e) {
      console.log('failed:', url, String(e.message).split('\n')[0]);
      if (e.blocked && ++blocked >= 3 && !ok) { await B?.close(); die('The site is blocking automated visits. Tell the user, and offer to work from their code, a preview link or screenshots. Do not try to get around it.'); }
    }
    await sleep(rb.wait);
  }
  if (!ok) { await B?.close(); die('No page could be opened. Tell the user what failed above.'); }
}

// ---------- images ----------
const uri = f => 'data:image/' + (f.endsWith('.png') ? 'png' : 'jpeg') + ';base64,' + fs.readFileSync(f).toString('base64');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function sheet(items, out, { cols = 3, cell = 640, crop = 0, bg = '#fff' } = {}) { // items: {file,label}
  const c = await ctx(cols * (cell + 16) + 16, 60), p = await c.newPage();
  await p.setContent(`<style>body{margin:0;padding:8px;background:${bg};font:600 17px Helvetica,Arial;color:#777;display:grid;grid-template-columns:repeat(${cols},${cell}px);gap:16px;align-items:start;width:max-content}
   div{min-width:0}p{margin:0 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}img{display:block;max-width:100%;${crop ? `width:100%;height:${crop}px;object-fit:cover;object-position:top` : ''};outline:1px solid #0002}</style>` +
    items.map(i => `<div><p>${esc(i.label)}</p><img src="${uri(i.file)}"></div>`).join(''));
  await p.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  mk(path.dirname(path.resolve(out)));
  await p.locator('body').screenshot({ path: out, ...(out.endsWith('.png') ? {} : { type: 'jpeg', quality: 85 }) }); await c.close();
}
async function slices(p, dir, name, w, { step = 1200, max = 14, q = 86 } = {}) {
  const H = await height(p); let n = 0; mk(dir);
  for (let y = 0; y < H && n < max; y += step) {
    const h = Math.min(step + 80, H - y); if (n && h < 90) break;
    await p.screenshot({ path: path.join(dir, `${name}-${String(++n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: q, fullPage: true, clip: { x: 0, y, width: w, height: h } });
  }
  return { n, H };
}

// ---------- learn ----------
async function scan(u) {
  const { origin, start } = site(u), R = root(u), rb = await robots(u), seen = new Map();
  const add = (raw, from) => { try {
    const x = new URL(raw, start); if (x.hostname.replace(/^www\./, '') !== site(u).host || !/^http/.test(x.protocol)) return;
    if (/\.(pdf|png|jpe?g|svg|gif|webp|zip|xml|txt|mp4|json|ico|css|js|md)$/i.test(x.pathname)) return;
    const k = origin + (x.pathname.replace(/\/+$/, '') || '/'); if (rb.ok(k) && !seen.has(k)) seen.set(k, from); } catch {} };
  add(start, 'given'); add(origin, 'home');
  const q = [...new Set([...rb.maps, origin + '/sitemap.xml'])], done = new Set();
  while (q.length && done.size < 25 && seen.size < 6000) {
    const m = q.shift(); if (done.has(m)) continue; done.add(m);
    const t = await fetch(m, { signal: AbortSignal.timeout(15000) }).then(r => r.ok && !m.endsWith('.gz') ? r.text() : '').catch(() => ''); await sleep(250);
    for (const [, l] of t.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]]+?)\s*(?:\]\]>)?\s*<\/loc>/g)) { const v = l.replace(/&amp;/g, '&'); if (/<sitemapindex/.test(t)) q.push(v); else add(v, 'sitemap'); }
  }
  const c = await ctx(); let linked = [];
  await eachPage(u, [start], async url => { const p = await open(c, url); linked = await p.$$eval('a[href]', a => a.map(x => x.href)); await p.close(); });
  linked.forEach(l => add(l, 'link'));
  const onHome = new Set(linked.map(l => { try { const x = new URL(l); return origin + (x.pathname.replace(/\/+$/, '') || '/'); } catch { return ''; } }));
  // drop translated copies of a page that also exists in the main language
  let pages = [...seen.keys()].filter(k => { const m = new URL(k).pathname.match(/^\/([a-z]{2}(?:-[a-z]{2,4})?)(\/.*)?$/i); return !(m && seen.has(origin + (m[2] || '/')) && !onHome.has(k)); });
  pages = pages.map(url => ({ url, group: new URL(url).pathname.split('/')[1] || 'home', linkedFromHome: onHome.has(url) }));
  save(path.join(R, 'pages.json'), pages);
  const g = {}; pages.forEach(p => (g[p.group] ??= []).push(p.url));
  console.log(`${pages.length} pages. Saved to ${path.join(R, 'pages.json')}`);
  Object.entries(g).sort((a, b) => b[1].length - a[1].length).slice(0, 40).forEach(([k, v]) => console.log(String(v.length).padStart(5), k, v.length === 1 ? '' : '  e.g. ' + v[1]));
}
async function capture(u) {
  const R = root(u), f = path.join(R, 'pages.json'); if (!fs.existsSync(f)) die('Run scan first.');
  const max = +opt.max || 130, all = load(f), g = {}; let pick = [];
  if (opt.pages) pick = String(opt.pages).split(',').map(x => new URL(x, site(u).origin).href);
  else {
    pick = all.filter(p => p.linkedFromHome || p.group === 'home').map(p => p.url).slice(0, max);
    all.filter(p => !pick.includes(p.url)).forEach(p => (g[p.group] ??= []).push(p.url));
    for (let i = 0; pick.length < max && i < 12; i++) for (const k in g) if (g[k][i] && pick.length < max) pick.push(g[k][i]); // spread across kinds of page
  }
  const dir = mk(path.join(R, 'backup')), c = await ctx(), items = []; let n = 0;
  await eachPage(u, pick, async url => {
    const out = path.join(dir, slug(url) + '.jpg');
    if (!fs.existsSync(out)) { const p = await open(c, url), H = Math.min(await height(p), 15000); await p.screenshot({ path: out, type: 'jpeg', quality: 68, fullPage: true, clip: { x: 0, y: 0, width: 1440, height: H } }); await p.close(); }
    items.push({ file: out, label: `${items.length + 1}. ${new URL(url).pathname}` }); console.log(`${++n}/${pick.length}`, url);
  });
  for (let i = 0; i < items.length; i += 6) await sheet(items.slice(i, i + 6), path.join(R, 'overview', `sheet-${String(i / 6 + 1).padStart(2, '0')}.jpg`), { cell: 600, crop: 860 });
  console.log(`Done. Look at every sheet in ${path.join(R, 'overview')}`);
}
async function main(u) {
  if (!opt.pages) die('Give --pages, north star first.');
  const R = root(u), urls = String(opt.pages).split(',').map(x => new URL(x.trim(), site(u).origin).href).slice(0, 30), dir = path.join(R, 'main');
  save(path.join(R, 'main-pages.json'), urls);
  const d = await ctx(), z = await ctx(1440, 900, { deviceScaleFactor: 2 }), m = await ctx(390, 844); let i = 0;
  await eachPage(u, urls, async url => {
    const nm = `${String(++i).padStart(2, '0')}-${slug(url)}`, o = path.join(dir, nm); let p = await open(d, url); const { n, H } = await slices(p, o, 'desktop', 1440); await p.close();
    p = await open(z, url); let k = 0; mk(path.join(o, 'closeups'));
    const vs = Math.ceil(H / 900), ys = [...new Set([0, 1, 2, 3, Math.floor(vs * .5), Math.floor(vs * .75)])].filter(v => v < vs && k++ < 6);
    for (const v of ys) for (const x of [0, 720]) { const h = Math.min(900, H - v * 900); if (h > 120) await p.screenshot({ path: path.join(o, 'closeups', `y${v * 900}-${x ? 'right' : 'left'}.jpg`), type: 'jpeg', quality: 84, fullPage: true, clip: { x, y: v * 900, width: 720, height: h } }); }
    await p.close(); p = await open(m, url); await slices(p, o, 'phone', 390, { step: 1000, max: 8, q: 80 }); await p.close();
    console.log(`${i}/${urls.length} ${nm}: ${n} slices`);
  });
}
const mainPages = u => { const f = path.join(root(u), 'main-pages.json'); if (!fs.existsSync(f)) die('Run main first.'); return load(f); };

const STYLE_JS = () => {
  const o = { type: {}, color: {}, background: {}, border: {}, radius: {}, shadow: {}, transition: {}, container: {}, sectionPadding: {}, gap: {} };
  const add = (m, k, n) => { m[k] = Math.round(((m[k] || 0) + n) * 10) / 10; };
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue; const c = getComputedStyle(e); if (c.visibility === 'hidden') continue;
    const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    if (t) { const k = [c.fontFamily.split(',')[0].replace(/["']/g, ''), c.fontSize, 'line ' + c.lineHeight, 'spacing ' + c.letterSpacing, 'weight ' + c.fontWeight, c.textTransform === 'none' ? '' : c.textTransform].filter(Boolean).join(' | '); (o.type[k] ??= { chars: 0, example: '', tags: {} }).chars += t.length; o.type[k].example ||= t.slice(0, 60); o.type[k].tags[e.tagName] = 1; add(o.color, c.color, t.length); }
    if (!/, 0\)$/.test(c.backgroundColor)) add(o.background, c.backgroundColor, r.width * r.height / 1e4);
    if (parseFloat(c.borderTopWidth) && c.borderTopStyle !== 'none') add(o.border, `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}`, 1);
    if (c.borderTopLeftRadius !== '0px') add(o.radius, c.borderTopLeftRadius, 1);
    if (c.boxShadow !== 'none') add(o.shadow, c.boxShadow, 1);
    if (c.transitionDuration.split(',').some(d => parseFloat(d))) add(o.transition, `${c.transitionProperty} | ${c.transitionDuration} | ${c.transitionTimingFunction}`, 1);
    if (r.width > innerWidth * .5 && r.width < innerWidth && Math.abs(r.left - (innerWidth - r.right)) < 2 && r.height > 80) add(o.container, `${Math.round(r.width)}px wide, ${Math.round(r.left)}px from the edge`, 1);
    if (/SECTION|FOOTER|HEADER/.test(e.tagName) || e.parentElement?.tagName === 'MAIN') add(o.sectionPadding, `top ${c.paddingTop}, bottom ${c.paddingBottom}, side ${c.paddingLeft}`, 1);
    if (/flex|grid/.test(c.display) && c.columnGap !== 'normal') add(o.gap, `${c.rowGap} / ${c.columnGap}`, 1);
  }
  o.fontsLoaded = [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight} ${f.style}`.replace(/["']/g, ''));
  return o;
};
async function values(u) {
  const R = root(u), urls = mainPages(u), css = new Map(), fonts = new Map(), out = {};
  for (const w of [1440, 390]) {
    const tot = {}, c = await ctx(w, 900);
    c.on('response', async r => { try { const t = r.request().resourceType(); if (t === 'stylesheet' && !css.has(r.url())) css.set(r.url(), await r.text()); if (t === 'font' && !fonts.has(r.url())) fonts.set(r.url(), await r.body()); } catch {} });
    await eachPage(u, w === 1440 ? urls : urls.slice(0, 6), async url => {
      const p = await open(c, url), d = await p.evaluate(STYLE_JS);
      for (const s of await p.$$eval('style', a => a.map(x => x.textContent))) css.set(url + '#' + s.length, s);
      for (const k in d) if (k === 'fontsLoaded') tot[k] = [...new Set([...(tot[k] || []), ...d[k]])]; else for (const v in d[k]) { const T = tot[k] ??= {}; if (k === 'type') { T[v] ??= { chars: 0, pages: 0, example: d[k][v].example, tags: {} }; T[v].chars += d[k][v].chars; T[v].pages++; Object.assign(T[v].tags, d[k][v].tags); } else { T[v] ??= { count: 0, pages: 0 }; T[v].count += d[k][v]; T[v].pages++; } }
      console.log(w, url); await p.close();
    });
    for (const k in tot) if (k !== 'fontsLoaded') tot[k] = Object.fromEntries(Object.entries(tot[k]).sort((a, b) => (b[1].pages - a[1].pages) || ((b[1].count ?? b[1].chars) - (a[1].count ?? a[1].chars))).slice(0, 45).map(([a, b]) => [a, b.tags ? { ...b, tags: Object.keys(b.tags).join(' ') } : { count: Math.round(b.count), pages: b.pages }]));
    out[w === 1440 ? 'desktop1440' : 'phone390'] = tot;
  }
  const all = [...css.values()].join('\n'), vars = {}, faces = [], bps = {};
  for (const [, k, v] of all.matchAll(/(--[\w-]+)\s*:\s*([^;}{]{1,160})/g)) if (/#|rgb|okl|hsl|\dpx|\dr?em|\dm?s\b|cubic/.test(v) && !/^--tw-/.test(k)) vars[k] = v.trim();
  for (const [, b] of all.matchAll(/@media[^{]*?\(\s*(?:min|max)-width\s*:\s*([\d.]+(?:px|r?em))/g)) bps[b] = (bps[b] || 0) + 1;
  for (const [cu, t] of css) for (const [f] of t.matchAll(/@font-face\s*{[^}]+}/g)) {
    const file = [...f.matchAll(/url\(\s*["']?([^"')]+)/g)].map(m => { try { return new URL(m[1], cu.split('#')[0]).href; } catch { return ''; } }).find(x => fonts.has(x)); if (!file) continue;
    const nm = decodeURIComponent(path.basename(new URL(file).pathname)); save(path.join(R, 'fonts', nm), fonts.get(file));
    const r = f.replace(/src\s*:[^;}]+(;|(?=}))/g, '').replace(/}\s*$/, `;src:url("fonts/${nm}")}`).replace(/;\s*;/g, ';'); if (!faces.includes(r)) faces.push(r);
  }
  out.breakpoints = bps; out.variables = Object.fromEntries(Object.entries(vars).slice(0, 700)); out.fontFiles = fs.existsSync(path.join(R, 'fonts')) ? fs.readdirSync(path.join(R, 'fonts')) : [];
  save(path.join(R, 'raw/values.json'), out); save(path.join(R, 'raw/fonts.css'), faces.join('\n')); save(path.join(R, 'raw/site.css'), all);
  const D = out.desktop1440, top = (k, n) => Object.entries(D[k] || {}).slice(0, n).map(([a, b]) => `  ${a}   (${b.pages} pages)`).join('\n');
  console.log(`Fonts saved: ${out.fontFiles.join(', ') || 'none, ask the user for the font files'}\nFonts in use: ${(D.fontsLoaded || []).join('; ')}\nText styles:\n${top('type', 12)}\nWidths:\n${top('container', 5)}\nEverything is in ${path.join(R, 'raw/values.json')}`);
}
const PART_JS = () => {
  const out = [], seen = new Set(); let id = 0;
  for (const e of document.querySelectorAll('button,a,input:not([type=hidden]),textarea,select,[role=tab],[role=switch],summary,article,li,[class*=card i]')) {
    if (e.closest('[data-sd]')) continue; const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 24 || r.height < 16 || r.width > 760 || r.height > 640 || c.visibility === 'hidden' || +c.opacity < .1 || r.left < 0 || r.right > innerWidth) continue;
    const box = !/, 0\)$/.test(c.backgroundColor) || parseFloat(c.borderTopWidth) || c.boxShadow !== 'none', tag = e.tagName, kind = /INPUT|TEXTAREA|SELECT/.test(tag) ? 'field' : e.getAttribute('role') === 'tab' ? 'tab' : r.height > 130 ? 'card' : /BUTTON|A/.test(tag) && box ? 'button' : tag === 'A' && !e.closest('p,nav,footer,header') ? 'link' : tag === 'SUMMARY' ? 'accordion' : '';
    if (!kind || (kind === 'card' && !box && !e.querySelector('img,video,svg'))) continue;
    const key = [kind, c.backgroundColor, c.color, c.borderRadius, c.fontSize, c.borderTopWidth, kind === 'card' ? '' : Math.round(r.height / 4)].join(); if (seen.has(key)) continue; seen.add(key);
    e.dataset.sd = ++id; out.push({ id, kind, text: (e.innerText || e.placeholder || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50), key });
  }
  return out;
};
const LOOK = e => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height), padding: c.padding, background: c.backgroundColor, color: c.color, border: `${c.borderTopWidth} ${c.borderTopStyle} ${c.borderTopColor}`, radius: c.borderRadius, shadow: c.boxShadow, outline: `${c.outlineWidth} ${c.outlineStyle} ${c.outlineColor}`, font: `${c.fontFamily.split(',')[0]} ${c.fontSize}/${c.lineHeight} ${c.fontWeight} ${c.letterSpacing}`, transform: c.transform, opacity: c.opacity, underline: c.textDecorationLine, transition: `${c.transitionProperty} ${c.transitionDuration} ${c.transitionTimingFunction}` }; };
async function parts(u) {
  const R = root(u), dir = mk(path.join(R, 'parts')), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-')), c = await ctx(1440, 900, { deviceScaleFactor: 2 }), out = [], keys = new Set(), count = {}, lim = { button: 12, link: 4, field: 6, tab: 4, accordion: 3, card: 10 };
  await eachPage(u, mainPages(u).slice(0, 12), async url => {
    const p = await open(c, url);
    for (const x of await p.evaluate(PART_JS)) {
      if (keys.has(x.key) || (count[x.kind] || 0) >= lim[x.kind]) continue;
      const l = p.locator(`[data-sd="${x.id}"]`);
      try {
        await l.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.mouse.move(1, 1); await p.waitForTimeout(350);
        const shots = [], looks = []; const snap = async s => { const b = await l.boundingBox(), f = path.join(tmp, s + '.png'); await p.screenshot({ path: f, clip: { x: Math.max(0, b.x - 16), y: Math.max(0, b.y - 16), width: b.width + 32, height: b.height + 32 } }); shots.push({ file: f, label: s }); looks.push(await l.evaluate(LOOK)); };
        await snap('Rest'); await l.hover({ timeout: 1500 }); await p.waitForTimeout(500); await snap('Hover'); await p.mouse.move(1, 1); await l.evaluate(e => e.focus({ focusVisible: true, preventScroll: true })); await p.waitForTimeout(350); await snap('Focus'); await l.evaluate(e => e.blur());
        keys.add(x.key); const n = count[x.kind] = (count[x.kind] || 0) + 1, nm = `${x.kind}-${String(n).padStart(2, '0')}`, diff = b => Object.fromEntries(Object.entries(b).filter(([k, v]) => v !== looks[0][k]));
        await sheet(shots, path.join(dir, nm + '.png'), { cell: Math.max(200, Math.min(looks[0].width + 32, 640)) }); out.push({ name: nm, text: x.text, page: url, rest: looks[0], hover: diff(looks[1]), focus: diff(looks[2]) }); console.log(nm, x.text);
      } catch {}
    }
    await p.close();
  });
  fs.rmSync(tmp, { recursive: true, force: true }); save(path.join(dir, 'parts.json'), out); console.log(`${out.length} parts in ${dir}`);
}
const CHROME_JS = kind => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > innerWidth * .4 && r.height > 24; };
  const cand = kind === 'nav' ? [...document.querySelectorAll('header,[role=banner],nav')].filter(e => vis(e) && e.getBoundingClientRect().top + scrollY < 200) : [...document.querySelectorAll('footer,[role=contentinfo]')].filter(vis).reverse();
  const e = cand[0]; if (!e) return null; document.querySelectorAll(`[data-sdc="${kind}"]`).forEach(x => x.removeAttribute('data-sdc')); e.dataset.sdc = kind;
  const keep = ['display', 'position', 'top', 'left', 'z-index', 'width', 'height', 'max-width', 'margin', 'padding', 'gap', 'flex', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content', 'grid-template-columns', 'font-family', 'font-size', 'line-height', 'letter-spacing', 'font-weight', 'color', 'background-color', 'background-image', 'border', 'border-radius', 'box-shadow', 'opacity', 'backdrop-filter', 'transform', 'transition', 'white-space', 'text-decoration-line'];
  const rows = []; const walk = (n, d) => { if (rows.length > 700 || /SCRIPT|STYLE/.test(n.tagName)) return; const c = getComputedStyle(n), r = n.getBoundingClientRect(), base = getComputedStyle(n.parentElement || n), s = {}; for (const k of keep) { const v = c.getPropertyValue(k); if (v && !['none', 'normal', 'auto', '0px', 'static', 'rgba(0, 0, 0, 0)', '0 1 auto', '1'].includes(v) && !(/^(font|color|line|letter|white)/.test(k) && d && base.getPropertyValue(k) === v)) s[k] = v; } const t = [...n.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent.trim()).join(' ').trim(); rows.push({ depth: d, tag: n.tagName.toLowerCase(), class: String(n.className?.baseVal ?? n.className).slice(0, 80), text: t.slice(0, 80) || undefined, href: n.getAttribute('href') || undefined, box: [r.x, r.y + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10), style: s }); if (n.tagName.toLowerCase() !== 'svg') for (const k of n.children) walk(k, d + 1); };
  walk(e, 0); return { html: e.outerHTML, rows, svgs: [...e.querySelectorAll('svg')].map(s => s.outerHTML), images: [...e.querySelectorAll('img')].map(i => i.currentSrc || i.src) };
};
async function navfooter(u) {
  const R = root(u), dir = mk(path.join(R, 'raw/nav-footer')), url = mainPages(u)[0];
  for (const w of WIDTHS) {
    const c = await ctx(w, 900, { deviceScaleFactor: 2 }), p = await open(c, url);
    for (const k of ['nav', 'footer']) {
      const d = await p.evaluate(CHROME_JS, k); if (!d) { console.log(`${w}: no ${k} found. Use closeup with a selector instead.`); continue; }
      save(path.join(dir, `${k}-${w}.json`), d.rows); const l = p.locator(`[data-sdc="${k}"]`); await l.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(400); await l.screenshot({ path: path.join(dir, `${k}-${w}.png`) }).catch(e => console.log(k, w, e.message.split('\n')[0]));
      if (w === 1440) {
        save(path.join(dir, k + '.html'), d.html); [...new Set(d.svgs)].slice(0, 80).forEach((s, i) => save(path.join(R, 'logos-icons', `${k}-${String(i + 1).padStart(2, '0')}.svg`), s.replace('<svg', s.includes('xmlns=') ? '<svg' : '<svg xmlns="http://www.w3.org/2000/svg"')));
        for (const i of [...new Set(d.images)].filter(x => /^http/.test(x)).slice(0, 40)) { const r = await c.request.get(i).catch(() => null); if (r?.ok()) save(path.join(R, 'logos-icons', k + '-' + path.basename(new URL(i).pathname).slice(-60)), await r.body()); }
      }
      if (k === 'nav' && w >= 1100) { // open each menu
        const t = l.locator('button[aria-expanded],a[aria-expanded],button[aria-haspopup],[aria-haspopup=true]'); let m = 0;
        for (let i = 0; i < Math.min(await t.count(), 8); i++) { const b = t.nth(i); if (!await b.isVisible().catch(() => false)) continue; await b.hover({ timeout: 1200 }).catch(() => {}); await p.waitForTimeout(600); if (await b.getAttribute('aria-expanded') === 'false') { await b.click({ timeout: 1200 }).catch(() => {}); await p.waitForTimeout(600); } await p.screenshot({ path: path.join(dir, `menu-${w}-${++m}.png`) }); if (w === 1440) { const o = await p.evaluate(CHROME_JS, 'nav'); if (o) { save(path.join(dir, `menu-${m}.html`), o.html); save(path.join(dir, `menu-${m}.json`), o.rows); } } await p.keyboard.press('Escape'); await p.mouse.move(w / 2, 880); await p.waitForTimeout(400); }
        await p.evaluate(() => scrollTo(0, 700)); await p.waitForTimeout(700); await p.screenshot({ path: path.join(dir, `nav-scrolled-${w}.png`), clip: { x: 0, y: 0, width: w, height: 200 } }); await p.evaluate(() => scrollTo(0, 0));
      }
      if (k === 'nav' && w < 900) { const b = l.locator('button[aria-expanded=false],button[aria-label*=menu i]').last(); if (await b.isVisible().catch(() => false)) { await b.click({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(800); await p.screenshot({ path: path.join(dir, `menu-open-${w}.png`) }); await p.keyboard.press('Escape'); } }
    }
    await c.close(); console.log(w, 'done'); await sleep((await robots(u)).wait);
  }
  console.log('Saved in ' + dir);
}
async function motionScan(u) {
  const R = root(u), c = await ctx(), out = [];
  await eachPage(u, mainPages(u).slice(0, 15), async url => {
    const p = await open(c, url, { scroll: false }), H = await height(p), found = new Map();
    for (let y = 0, n = 0; y < H && n < 16; y += 800, n++) {
      await p.evaluate(v => scrollTo(0, v), y); await p.waitForTimeout(350);
      for (const x of await p.evaluate(async () => {
        const sel = e => { if (!e.parentElement || e === document.body) return e.tagName.toLowerCase(); if (e.id && !/\d{3}|:/.test(e.id)) return '#' + CSS.escape(e.id); const s = []; for (let n = e; n && n !== document.body && s.length < 6; n = n.parentElement) { s.unshift(`${n.tagName.toLowerCase()}:nth-child(${[...n.parentElement.children].indexOf(n) + 1})`); if (n.parentElement === document.body) return 'body > ' + s.join(' > '); } return s.join(' > '); };
        const els = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight; }).slice(0, 2500), pos = () => els.map(e => { const c = getComputedStyle(e); return c.transform + c.opacity + c.clipPath; }), a = pos(); await new Promise(r => setTimeout(r, 700)); const b = pos(), res = [];
        els.forEach((e, i) => { const r = e.getBoundingClientRect(); if (/VIDEO|CANVAS/.test(e.tagName) && r.width > 120) res.push({ what: e.tagName.toLowerCase(), selector: sel(e), top: Math.round(r.top + scrollY), size: `${Math.round(r.width)}x${Math.round(r.height)}` }); else if (a[i] !== b[i] && !(e.parentElement && els.includes(e.parentElement) && a[els.indexOf(e.parentElement)] !== b[els.indexOf(e.parentElement)])) res.push({ what: 'moving element', selector: sel(e), top: Math.round(r.top + scrollY), size: `${Math.round(r.width)}x${Math.round(r.height)}` }); });
        for (const g of document.getAnimations()) { const e = g.effect?.target, t = g.effect?.getComputedTiming?.(); if (e && t && res.length < 60) { const m = res.find(q => q.selector === sel(e)), s = `${g.animationName || g.transitionProperty || 'script'} ${Math.round(t.duration)}ms ${g.effect.getTiming().easing}`; if (m) m.timing = s; } }
        return res;
      })) if (!found.has(x.selector)) found.set(x.selector, x);
    }
    const l = [...found.values()].slice(0, 40); out.push({ page: url, moving: l }); console.log(`${url}: ${l.length} moving`); l.slice(0, 5).forEach(x => console.log('   ', x.what, x.size, 'at', x.top, x.selector)); await p.close();
  });
  save(path.join(R, 'motion/found.json'), out);
}
async function motion() {
  const url = toUrl(args[0]), name = opt.name || die('Give --name.'), secs = Math.min(+opt.seconds || 6, 30), base = opt.out || (url.startsWith('file:') || /localhost|127\.0\.0\.1/.test(url) ? path.resolve('work/motion') : path.join(root(url), 'motion')), dir = mk(path.join(base, name)), c = await ctx(+opt.width || 1440, 900);
  if (/^http/.test(url) && !/localhost|127\.0\.0\.1/.test(url) && !(await robots(url)).ok(url)) die('robots.txt does not allow that page.');
  const p = await open(c, url, { scroll: false }), l = opt.selector ? p.locator(opt.selector).first() : null; let clip;
  if (l) { await l.evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(500); const b = await l.boundingBox(); if (b) { const pad = opt.action ? 60 : 0, x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad); clip = { x, y, width: Math.min((+opt.width || 1440) - x, b.width + 2 * pad), height: Math.min(900 - y, b.height + 2 * pad) }; } }
  // recorded by the browser itself, so times are real even when the page is busy
  const s = await c.newCDPSession(p), raw = []; s.on('Page.screencastFrame', f => { raw.push([f.metadata.timestamp, f.data]); s.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await s.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1440, maxHeight: 900, everyNthFrame: 1 }); await p.waitForTimeout(150); const t0 = Date.now();
  if (opt.action === 'hover') await l.hover().catch(() => {}); if (opt.action === 'click') await l.click().catch(() => {});
  if (opt.action === 'scroll') for (let i = 0; i < secs * 30; i++) { await p.mouse.wheel(0, 25); await p.waitForTimeout(33); }
  const anims = await p.evaluate(() => document.getAnimations().slice(0, 40).map(a => { const t = a.effect?.getComputedTiming?.() || {}; return { target: (a.effect?.target?.className?.baseVal ?? a.effect?.target?.className ?? '').toString().slice(0, 60), name: a.animationName || a.transitionProperty || 'script', duration: t.duration, delay: t.delay, easing: a.effect?.getTiming?.().easing, keyframes: a.effect?.getKeyframes?.().slice(0, 6) }; }));
  await p.waitForTimeout(Math.max(0, secs * 1000 - (Date.now() - t0))); await s.send('Page.stopScreencast');
  if (!raw.length) { await p.screenshot({ path: path.join(dir, 'still.jpg'), type: 'jpeg' }); return console.log('Nothing moved in that time.'); }
  const st = raw[0][0], fps = +opt.fps || 10, pick = []; for (let k = 0; k <= secs * fps; k++) { const f = raw.filter(r => r[0] - st <= k / fps + 1e-3).pop(); if (f) pick.push([k / fps, f]); }
  const cv = await ctx(), q = await cv.newPage(), items = [], vw = +opt.width || 1440; let last;
  for (const [t, f] of pick) { if (f === last) continue; last = f; const out = path.join(dir, `t${t.toFixed(2)}s.jpg`);
    if (clip) { const d = await q.evaluate(async ([b, c, vw]) => { const i = new Image; i.src = 'data:image/jpeg;base64,' + b; await i.decode(); const k = i.width / vw, a = document.createElement('canvas'); a.width = Math.round(c.width * k); a.height = Math.round(c.height * k); a.getContext('2d').drawImage(i, -c.x * k, -c.y * k); return a.toDataURL('image/jpeg', .9).split(',')[1]; }, [f[1], clip, vw]); fs.writeFileSync(out, Buffer.from(d, 'base64')); } else fs.writeFileSync(out, Buffer.from(f[1], 'base64')); items.push({ file: out, label: t.toFixed(2) + 's' }); }
  for (let i = 0; i < items.length; i += 6) await sheet(items.slice(i, i + 6), path.join(base, 'sheets', `${name}-${String(i / 6 + 1).padStart(2, '0')}.jpg`));
  const gaps = raw.slice(1).map((r, i) => (r[0] - raw[i][0]) * 1000).filter(g => g < 250); save(path.join(dir, 'timing.json'), { url, action: opt.action || 'none', frames: raw.length, animations: anims });
  console.log(`${items.length} stills that differ, over ${secs}s. Sheets: ${path.join(base, 'sheets')}. Longest gap between moving frames here: ${Math.round(Math.max(0, ...gaps))}ms`);
}

// ---------- check ----------
async function closeup() {
  const c = await ctx(+opt.width || 1440, 900, { deviceScaleFactor: 2 }), p = await open(c, toUrl(args[0])), out = opt.out || 'work/closeup.png'; mk(path.dirname(path.resolve(out)));
  await p.locator(opt.selector || 'body').first().screenshot({ path: out }); console.log(out);
}
async function compare() {
  const ws = opt.widths ? String(opt.widths).split(',').map(Number) : WIDTHS, dir = mk(opt.out || 'work/compare'); if (!opt.live || !opt.local || !opt.selector) die('Give --live, --local and --selector.');
  const nm = String(opt.selector).replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'part';
  for (const w of ws) {
    const f = [], c = await ctx(w, 900, { deviceScaleFactor: 1 });
    for (const [k, u, s] of [['live', opt.live, opt.selector], ['local', opt.local, opt['local-selector'] || opt.selector]]) { const p = await open(c, toUrl(u)), o = path.join(dir, `${nm}-${w}-${k}.png`); await p.locator(s).first().screenshot({ path: o, animations: 'disabled' }); f.push(o); await p.close(); }
    const p = await c.newPage(), r = await p.evaluate(async ([a, b]) => { const L = async s => { const i = new Image; i.src = s; await i.decode(); return i; }, A = await L(a), B = await L(b), W = Math.max(A.width, B.width), H = Math.max(A.height, B.height), px = i => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, W, H); }, x = px(A), y = px(B), c = document.createElement('canvas'); c.width = W; c.height = H; const o = new ImageData(W, H); let n = 0; for (let i = 0; i < x.data.length; i += 4) { const d = Math.max(...[0, 1, 2, 3].map(k => Math.abs(x.data[i + k] - y.data[i + k]))) > 24; if (d) n++; const g = 255 - (255 - (x.data[i] + x.data[i + 1] + x.data[i + 2]) / 3) * .25; o.data.set(d ? [230, 0, 60, 255] : [g, g, g, 255], i); } c.getContext('2d').putImageData(o, 0, 0); return { pct: n / (W * H) * 100, sizes: `${A.width}x${A.height} live, ${B.width}x${B.height} local`, png: c.toDataURL().split(',')[1] }; }, f.map(uri));
    save(path.join(dir, `${nm}-${w}-difference.png`), Buffer.from(r.png, 'base64')); console.log(`${w}px: ${r.pct.toFixed(2)}% of pixels differ (${r.sizes})`); await c.close(); await sleep(800);
  }
  console.log('Look at the difference images in ' + dir + '. Red shows what does not match.');
}
async function check() {
  const url = toUrl(args[0]), dir = mk(opt.out || 'work/check'), rep = {}; let bad = 0;
  for (const w of [...WIDTHS, 'no-motion']) {
    const W = w === 'no-motion' ? 1440 : w, c = await ctx(W, 900, { deviceScaleFactor: W < 600 ? 2 : 1, ...(w === 'no-motion' ? { reducedMotion: 'reduce' } : {}) }), errs = []; c.on('weberror', e => errs.push(String(e.error()).slice(0, 200))); c.on('requestfailed', r => errs.push('did not load: ' + r.url().slice(0, 150))); c.on('response', r => r.status() >= 400 && errs.push(`${r.status()}: ${r.url().slice(0, 150)}`));
    const p = await open(c, url); await slices(p, path.join(dir, String(w)), 'part', W, { max: 24, step: W < 600 ? 1000 : 1200 });
    const d = await p.evaluate(() => {
      const o = { sidewaysScroll: document.documentElement.scrollWidth > innerWidth + 1, stickingOut: [], clippedText: [], brokenImages: [], noAltText: 0, smallTapTargets: 0, fonts: {} }, nm = e => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]} "${(e.innerText || '').trim().slice(0, 40)}"`;
      const cut = e => { for (let n = e.parentElement; n; n = n.parentElement) if (/hidden|clip|auto|scroll/.test(getComputedStyle(n).overflowX)) return true; return false; };
      for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || !r.height || c.visibility === 'hidden') continue; if ((r.right > innerWidth + 1 || r.left < -1) && !cut(e) && o.stickingOut.length < 10) o.stickingOut.push(nm(e));
        const t = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (t) { const f = c.fontFamily.split(',')[0].replace(/["']/g, ''); o.fonts[f] = (o.fonts[f] || 0) + 1; if (/hidden|clip/.test(c.overflow) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4) && r.width > 4 && o.clippedText.length < 10) o.clippedText.push(nm(e)); }
        if (e.tagName === 'IMG') { if (e.complete && !e.naturalWidth) o.brokenImages.push(e.src.slice(0, 120)); if (!e.hasAttribute('alt')) o.noAltText++; } if (innerWidth < 600 && /^(BUTTON|INPUT|SELECT)$/.test(e.tagName) && (r.height < 32 || r.width < 32)) o.smallTapTargets++; }
      return o; });
    d.errors = [...new Set(errs)].slice(0, 15); rep[w] = d; const n = d.stickingOut.length + d.clippedText.length + d.brokenImages.length + d.errors.length + (d.sidewaysScroll ? 1 : 0); bad += n; console.log(`${w}: ${n ? n + ' problems' : 'nothing found'}`, n ? JSON.stringify({ ...d, fonts: undefined }) : ''); await c.close();
  }
  save(path.join(dir, 'report.json'), rep); console.log(`Fonts used: ${Object.keys(rep[1440].fonts).join(', ')}\n${bad ? 'Fix these, then run it again.' : 'No automatic problems.'} Now look at every image in ${dir} yourself. This tool can't judge design.`);
}
async function pair() { const out = opt.out || 'work/pair.png'; await sheet([{ file: args[0], label: 'New: ' + path.basename(args[0]) }, { file: args[1], label: 'Reference: ' + path.basename(args[1]) }], out, { cols: 2, cell: 1000 }); console.log(out); }

const need = f => () => f(args[0] || die('Give the site address.'));
const C = { scan: need(scan), capture: need(capture), main: need(main), values: need(values), parts: need(parts), navfooter: need(navfooter), 'motion-scan': need(motionScan), motion, closeup, compare, check, pair };
if (!C[cmd]) { console.log('Commands: ' + Object.keys(C).join(', ') + '. SKILL.md explains each one.'); process.exit(cmd && cmd !== 'help' ? 1 : 0); }
try { await C[cmd](); } catch (e) { console.error('STOP: ' + e.message.split('\n').slice(0, 3).join(' ')); process.exitCode = 1; } finally { await B?.close(); }
