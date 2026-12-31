---
name: ui-closeups
description: Make zoomed-in, share-worthy close-up images of UI. Captures sharp close-ups of an existing product, or designs new components and product snippets from scratch, as one shot, a set or a collage. Use when the user asks for UI shots, close-ups, component shots, product snippets or UI images for social posts, landing pages or portfolios. Skip for building full pages or whole apps.
---

# UI close-ups

Read [RULES.md](RULES.md) in full first. Every rule applies to every shot.

Then pick the job. If the user names a product, site or app that exists, **capture** it. Otherwise, **create**. If they want new components for an existing product, create them using that product's real fonts, colours and components.

The user shouldn't have to give any design direction. Ask only if you can't tell what to shoot.

## Study first

Open the images themselves and zoom in on corners, edges, light, icons and spacing. File names and notes are not a substitute.

- If the user gave references, study those first. They win over everything here.
- Study every image in [references/](references/), using the notes in its [README](references/README.md). They show the level of craft to reach.
- Then look at [examples/](examples/) for finish, spacing and how a set holds together. Leave out the visual jokes and hyper-realistic props from older examples.
- The ideas and products in both folders are used up, so don't reuse them.
- Look in `shots/` for earlier sets, and don't repeat those ideas either.

## Capture

1. Run `look` on the page. It saves a screenshot and lists the parts you can shoot.
2. Choose the part worth seeing. Pick for detail, colour or a surprising moment, not for coverage.
3. Run `capture` with a tight frame. Hide or replace private data first.
4. If the product runs from code in this project, start it and capture that. Don't change the product's own code to make a shot look better.
5. If a page needs a sign-in, ask the user for a running local version or a page that doesn't need one. Never ask for a password.

## Create

1. Write down several ideas in a line or two each. Drop any that could belong to any company, need explaining, or have been done in `references/`, `examples/` or `shots/`. Keep the strongest.
2. For a set, decide what ties it together, then give each shot its own layout and its own main UI detail.
3. Build each shot as one HTML file in `shots/<set-name>/`, named `1-name.html`, `2-name.html` and so on. The page is 320 × 400 CSS pixels and is exported 10 times larger. Design at true UI size for that frame: text around 15 to 26px, controls 28 to 48px tall. Leave `letter-spacing` at 0.
4. Pick the one UI detail that carries the shot, such as a slider, a toggle, a status or a menu, and give it the most time. Use SVG art where it helps someone understand the feature or its state. The interaction should make sense without a punchline.
5. Render, look, fix, and render again. Expect several rounds.

### Edge light

This keeps a surface from looking flat without a heavy gradient. Tune it to the design. This version is for dark surfaces:

```css
.surface { position: relative; background: #1a1a1a; border-radius: 28px;
  box-shadow: inset 0 14px 16px -12px rgba(255,255,255,.09), 0 18px 30px -14px rgba(0,0,0,.55); }
.surface::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(rgba(255,255,255,.2), rgba(255,255,255,.07) 60%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
```

On light surfaces, shadows do the work instead. These are the values behind `references/status-pills.webp`:

```css
.pill { background: rgba(249,249,249,.9); border-radius: 10px; corner-shape: superellipse(1.5);
  box-shadow: inset 0 1px 4px rgba(255,255,255,.25), 0 4px 10px -4px rgba(0,0,0,.2), 0 0 0 1px rgba(0,0,0,.02), 0 1px 1.1px rgba(0,0,0,.05); }
```

On coloured surfaces, deepen the same colour towards the rim and top. A dark outer line with a light line just inside it makes a button or selected item feel solid.

## The tool

`node <this skill's folder>/scripts/shots.mjs <command>`, run from the project root. It installs its one dependency the first time, and runs in the background, never in the user's own browser.

| Command | What it does |
| --- | --- |
| `look <url or file>` | Saves a screenshot to `shots/look/` and lists the parts with their selectors and sizes |
| `capture <url or file> --selector ".card" --out shots/x/1-card.png` | Shoots the real page, zoomed in on that part |
| `render shots/x/*.html` | Turns each HTML file into a PNG, and reports anything that overflows or fails to load |
| `collage shots/x/*.png --out shots/x/collage.png` | Puts finished shots in one frame, whole and uncropped |

Useful options:

- `look` and `capture`: `--width 390` for the phone version, `--dark`, `--click ".tab"` to open something first, `--wait 2000`, `--hide ".banner,.chat"`, `--blur ".email"`
- `capture`: `--frame 320x400` sets how much of the page is in the shot (smaller is closer), and `--clip x,y,w,h` picks an exact area. Floating menus are hidden, so add `--keep-floating` if you want them
- Animations are held still. Add `--motion` if a part only appears with them on
- `render`: `--size 320x400`
- `collage`: `--cols 2`, `--gap 16`, `--bg "#000"`

`render` can't judge how a shot looks. Only opening the image can.

## Before you deliver

1. Open every image at full size and check the edges, text and main detail.
2. Open the collage or the full set side by side. Check that it reads as one set, and that no two shots look joined.
3. Reread [RULES.md](RULES.md) and the user's request. Go through the rules line by line, and fix whatever fails.
4. For a set, save a collage as well. Show the images, say where they are saved, and keep the message short.
