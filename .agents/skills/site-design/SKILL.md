---
name: site-design
description: Learn an existing website, then design and build new pages for it that look like the site's own team made them. Use when the user gives a site to learn, or asks for a new page, landing page, section or product demo for a site already learned in site-profile/. Skip for backend-only or non-UI tasks.
---

# Design new pages for your own site

The user gives a site once. You learn it properly, then every new page needs only a short prompt saying what the page is for. The user shouldn't have to give any design direction.

The images in `examples/` are for people reading the repo. Never use them as design references.

There are two jobs. Look in `site-profile/` at the project root to see which one you are on.

- **No finished profile for the site:** do job 1. [LEARN.md](LEARN.md) has every step.
- **Profile finished** (`site-profile/<domain>/PROFILE.md` says `Status: complete`): do job 2.
- **The user gave a site and a page in one prompt:** do both, in order.
- **The user only gave a site:** do job 1, report briefly what you learned, and stop.

## Job 1: Learn the site

Follow [LEARN.md](LEARN.md) in full. Don't design anything until the profile is complete. A thin profile is the main cause of generic pages.

## Job 2: Design a new page

1. Read [DESIGN-RULES.md](DESIGN-RULES.md) in full. Then read `PROFILE.md`, `VALUES.md` and `motion/MOTION-NOTES.md` in the site's profile.
2. Look at every main reference: all its slices in `main/`, then its close-ups. Look at `parts/` too. Open the images themselves, because file names and notes are not a substitute.
3. Write a short plan in `work/<page>/PLAN.md`:
   - the page's one visual idea, and why no other page on the site already has it
   - each section, its closest reference (exact file) and what its visual shows
   - each demo's story in one sentence, and how it moves
   - any facts, prices, names or photos that are missing
   Throw the plan away and start again if it could describe any company's page, or if it only rearranges existing sections.
4. Build it in code. Start from the site's `tokens.css`, its fonts, and the real navbar and footer in `components/nav-footer/`. If the user's own codebase is in this project, use its framework and components instead.
5. Render it and check it with `check`, `motion` and `pair` (see below). Fix what you find and check again.
6. Before you deliver, reread this file, the rules and the user's prompt. Go through the checklist at the end of the rules line by line. Then show high-resolution screenshots, and list any placeholders in one short line.

Use new pages the user approves as extra references next time. Propose adding them. Don't add them on your own.

## The tool

`node <this skill's folder>/scripts/site.mjs <command>`. Run it from the project root. It installs its one dependency the first time and always runs in the background, never in the user's own browser. Run one command at a time, because it is heavy on small laptops.

| Command | What it does |
|---|---|
| `scan <url>` | Lists the site's pages from its sitemap and links |
| `capture <url> [--max 130]` | Full-page image of each page, plus numbered overview sheets |
| `main <url> --pages a,b,c` | Readable slices, 2x close-ups and phone slices of the pages you pick |
| `values <url>` | Fonts, text sizes, colours, spacing, corners, shadows, widths and timings, from the code |
| `parts <url>` | Buttons, fields, tabs and cards at rest, on hover and on focus |
| `navfooter <url>` | Navbar and footer: code, exact styles, logos and images at five widths |
| `motion-scan <url>` | Finds everything on the main pages that moves |
| `motion <page url> --name x [--selector s] [--action hover\|click\|scroll] [--seconds 6]` | Timed stills of one moving thing |
| `closeup <page url> --selector s --out file.png` | Sharp image of any single element |
| `compare --live u --local u --selector s [--local-selector s]` | Measures how closely a rebuilt part matches the live one |
| `check <page url> --out dir` | Five widths, clipped text, overflow, broken images, errors |
| `pair a.png b.png --out file.png` | Puts your section beside its reference |

`<page url>` can be a local address or a path to an `.html` file.
