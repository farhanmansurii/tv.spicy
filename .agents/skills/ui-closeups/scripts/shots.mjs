#!/usr/bin/env node
// Shoots, renders and arranges UI close-ups. Run `node shots.mjs help` for the commands.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FLAGS = new Set(['dark', 'motion', 'keep-floating']);
const OUT_W = 3200;
const [cmd, ...rest] = process.argv.slice(2);
const opt = {}, args = [];
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith('--')) { args.push(rest[i]); continue; }
  const k = rest[i].slice(2);
  opt[k] = FLAGS.has(k) ? true : rest[++i];
}
const die = m => { console.error('STOP: ' + m); process.exit(1); };
const out = f => (fs.mkdirSync(path.dirname(path.resolve(f)), { recursive: true }), path.resolve(f));
const nums = (v, n, what) => { const a = String(v).split(/[x,]/).map(Number); if (a.length !== n || a.some(x => !Number.isFinite(x))) die(what); return a; };
const toUrl = u => !u ? die('Give a web address or an .html file.') : /^(https?|file):/.test(u) ? u
  : fs.existsSync(u) ? pathToFileURL(path.resolve(u)).href : (/^(localhost|127\.)/.test(u) ? 'http://' : 'https://') + u;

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

const launch = async () => (await playwright()).chromium.launch({ headless: true, executablePath: browserPath(), args: ['--hide-scrollbars', '--allow-file-access-from-files'] });

// ---------- existing pages ----------
async function openPage(b) {
  const w = Number(opt.width || 1440), phone = w < 600;
  const c = await b.newContext({ viewport: { width: w, height: Number(opt.height || (phone ? 844 : 900)) }, deviceScaleFactor: 3, isMobile: phone, hasTouch: phone, colorScheme: opt.dark ? 'dark' : 'light', reducedMotion: opt.motion ? 'no-preference' : 'reduce' });
  const p = await c.newPage();
  const res = await p.goto(toUrl(args[0]), { waitUntil: 'load', timeout: 45000 }).catch(e => die('Could not open the page. ' + e.message.split('\n')[0]));
  if (res && res.status() >= 400) die(`The page answered with error ${res.status()}.`);
  await p.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
  await p.evaluate(() => document.fonts.ready.then(() => 0));
  for (const s of opt.click ? opt.click.split('>>') : []) await p.locator(s.trim()).first().click({ timeout: 8000 }).catch(() => die(`Could not click "${s.trim()}".`));
  if (opt.hide) await p.addStyleTag({ content: `${opt.hide}{visibility:hidden!important}` });
  if (opt.blur) await p.addStyleTag({ content: `${opt.blur}{filter:blur(6px)!important}` });
  await p.waitForTimeout(Number(opt.wait || 600));
  return p;
}
// Redraws the area at a larger scale, so text and vectors stay sharp.
async function shootArea(p, [x, y, width, height], file) {
  const cdp = await p.context().newCDPSession(p);
  const r = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width, height, scale: OUT_W / width } });
  fs.writeFileSync(out(file), Buffer.from(r.data, 'base64'));
}

const COMMANDS = {
  async look(b) {
    const p = await openPage(b);
    const f = out(opt.out || `shots/look/${new URL(p.url()).hostname || path.basename(args[0], '.html')}-${opt.width || 1440}.png`);
    const h = await p.evaluate(() => Math.min(document.documentElement.scrollHeight, 6000));
    await p.screenshot({ path: f, fullPage: true, scale: 'css', clip: { x: 0, y: 0, width: p.viewportSize().width, height: h } });
    const list = await p.evaluate(() => {
      const css = e => {
        if (e.id && document.querySelectorAll('#' + CSS.escape(e.id)).length === 1) return '#' + CSS.escape(e.id);
        const parts = [];
        for (let n = e; n && n !== document.body; n = n.parentElement) {
          if (n !== e && n.id && document.querySelectorAll('#' + CSS.escape(n.id)).length === 1) { parts.unshift('#' + CSS.escape(n.id)); break; }
          const same = [...n.parentElement.children].filter(x => x.tagName === n.tagName);
          parts.unshift(n.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(n) + 1})` : ''));
        }
        return parts.join(' > ');
      };
      const rows = [];
      for (const e of document.body.querySelectorAll('*')) {
        if (e.closest('svg') && e.tagName !== 'svg') continue;
        const r = e.getBoundingClientRect(), s = getComputedStyle(e);
        if (r.width < 28 || r.height < 24 || r.width > 760 || r.height > 760 || s.visibility === 'hidden' || s.opacity === '0') continue;
        const boxed = parseFloat(s.borderTopLeftRadius) > 0 || s.boxShadow !== 'none' || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0;
        if (!boxed && !/^(IMG|SVG|CANVAS|VIDEO|TABLE|FORM|BUTTON|INPUT)$/i.test(e.tagName)) continue;
        rows.push(`${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.x + scrollX)},${Math.round(r.y + scrollY)}  ${css(e)}  "${(e.innerText || e.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 50)}"`);
      }
      return rows;
    });
    console.log(`Saved ${f}\n${list.length} parts${list.length > 120 ? ', first 120 shown' : ''}:\n${list.slice(0, 120).join('\n')}`);
  },

  async capture(b) {
    if (!opt.selector && !opt.clip) die('Say what to shoot, with --selector or --clip.');
    const p = await openPage(b);
    let area;
    if (opt.clip) area = nums(opt.clip, 4, 'Write --clip as x,y,w,h.');
    else {
      const el = p.locator(opt.selector).first();
      await el.scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => die(`Nothing visible matches "${opt.selector}".`));
      // Floating menus and banners would cover the shot. Hide them unless the part is inside one.
      const hideFloating = () => opt['keep-floating'] || el.evaluate(t => { for (const e of document.body.querySelectorAll('*')) if (/fixed|sticky/.test(getComputedStyle(e).position) && !e.contains(t) && !t.contains(e)) e.style.cssText += ';opacity:0!important;transition:none!important;animation:none!important'; });
      await p.waitForTimeout(Number(opt.wait || 1500));
      await hideFloating();
      await p.waitForTimeout(100);
      const r = await el.evaluate(e => { const q = e.getBoundingClientRect(); return { x: q.x + scrollX, y: q.y + scrollY, w: q.width, h: q.height, W: document.documentElement.scrollWidth, H: document.documentElement.scrollHeight }; });
      let [w, h] = [Math.max(r.w * 1.2, r.h * 1.2 * .8), 0];
      if (opt.frame) [w, h] = nums(opt.frame, 2, 'Write --frame as 320x400.'); else h = w * 1.25;
      if (w > r.W) { h *= r.W / w; w = r.W; }
      const x = r.x + r.w / 2 - w / 2, y = r.y + r.h / 2 - h / 2;
      area = [Math.max(0, Math.min(x, r.W - w)), Math.max(0, Math.min(y, r.H - h)), w, Math.min(h, r.H)];
      if (Math.abs(area[0] - x) > 1 || Math.abs(area[1] - y) > 1) console.log('Note: the part is near the edge of the page, so it is not centred.');
      if (w < r.w || h < r.h) console.log(`Note: the part is ${Math.round(r.w)}x${Math.round(r.h)}, larger than the frame, so it is cropped.`);
    }
    const f = opt.out || 'shots/capture.png';
    await shootArea(p, area, f);
    console.log(`Saved ${path.resolve(f)} (${area.map(Math.round).join(',')})`);
  },

  // ---------- new shots ----------
  async render(b) {
    if (!args.length) die('Give one or more .html files.');
    const [width, height] = nums(opt.size || '320x400', 2, 'Write --size as 320x400.');
    let bad = 0;
    for (const a of args) {
      if (!fs.existsSync(a)) die(`No such file: ${a}`);
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: OUT_W / width });
      const notes = [];
      p.on('pageerror', e => notes.push('script error: ' + e.message));
      p.on('requestfailed', r => notes.push('did not load: ' + r.url().slice(0, 120)));
      await p.goto(toUrl(a), { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready.then(() => 0));
      await p.waitForTimeout(Number(opt.wait || 200));
      notes.push(...await p.evaluate(() => {
        const n = [], W = innerWidth, H = innerHeight, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (const f of document.fonts) if (f.status === 'error') n.push('font did not load: ' + f.family);
        while (w.nextNode()) {
          const t = w.currentNode; if (!t.data.trim() || /^(SCRIPT|STYLE)$/.test(t.parentElement.tagName)) continue;
          const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(); if (!q.width) continue;
          const name = `"${t.data.trim().slice(0, 40)}"`;
          if (q.left < 0 || q.top < 0 || q.right > W || q.bottom > H) n.push(`text runs off the shot: ${name}`);
          for (let e = t.parentElement; e && e !== document.body; e = e.parentElement) {
            const c = e.getBoundingClientRect(), s = getComputedStyle(e);
            if (s.display !== 'inline' && c.width && (q.right > c.right + 1 || q.left < c.left - 1) && (s.overflowX !== 'visible' || s.backgroundColor !== 'rgba(0, 0, 0, 0)')) { n.push(`text is wider than its box: ${name}`); break; }
          }
        }
        return n;
      }));
      const f = a.replace(/\.html?$/, '') + '.png';
      await p.screenshot({ path: f }); await p.close();
      bad += notes.length;
      console.log(`Saved ${f}${notes.map(x => '\n  CHECK ' + x).join('')}`);
    }
    if (bad) process.exitCode = 1;
  },

  async collage(b) {
    if (args.length < 2) die('Give two or more images.');
    for (const a of args) if (!fs.existsSync(a)) die(`No such file: ${a}`);
    const cols = Number(opt.cols || Math.ceil(Math.sqrt(args.length))), gap = Number(opt.gap ?? 16), rows = Math.ceil(args.length / cols);
    if (!(cols >= 1) || !(gap >= 0)) die('--cols and --gap need numbers.');
    const p = await b.newPage({ viewport: { width: 800, height: 600 } });
    const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ui-closeups-')), 'collage.html');
    try {
      fs.writeFileSync(tmp, `<body style="margin:0">${args.map(a => `<img src="${pathToFileURL(path.resolve(a)).href}">`).join('')}`);
      await p.goto(pathToFileURL(tmp).href);
      const sizes = await p.evaluate(() => [...document.images].map(i => [i.naturalWidth, i.naturalHeight]));
      if (sizes.some(s => !s[0])) die('One of the images could not be opened.');
      if (new Set(sizes.map(s => (s[0] / s[1]).toFixed(2))).size > 1) console.log('Note: the shots have different shapes, so some have space around them.');
      const tw = Math.min(1600, sizes[0][0], Math.floor(12000 / cols)), th = Math.round(tw * sizes[0][1] / sizes[0][0]);
      const W = cols * tw + (cols + 1) * gap, H = rows * th + (rows + 1) * gap;
      await p.setViewportSize({ width: W, height: H });
      await p.evaluate(({ tw, th, cols, gap, bg }) => {
        Object.assign(document.body.style, { background: bg, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: gap + 'px', padding: gap + 'px', boxSizing: 'border-box', width: cols * tw + (cols + 1) * gap + 'px' });
        for (const i of document.images) i.style.cssText = `width:${tw}px;height:${th}px;object-fit:contain;display:block`;
        return Promise.all([...document.images].map(i => i.decode()));
      }, { tw, th, cols, gap, bg: opt.bg || '#000' });
      const f = out(opt.out || path.join(path.dirname(args[0]), 'collage.png'));
      await p.screenshot({ path: f });
      console.log(`Saved ${f} (${W}x${H})`);
    } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
  },
};

if (!COMMANDS[cmd]) {
  console.log(`Commands:
  look <url|file>                                   screenshot, plus a list of parts to shoot
  capture <url|file> --selector S | --clip x,y,w,h  close-up of a real page
  render <file.html ...>                            HTML files to PNG, with checks
  collage <image ...>                               shots in one frame
Options are explained in SKILL.md.`);
  process.exit(cmd && cmd !== 'help' ? 1 : 0);
}
const b = await launch();
try { await COMMANDS[cmd](b); } finally { await b.close(); }
