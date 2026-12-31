# Site design for agents

Give your AI agent a website once. It learns how the site looks, reads and moves, then designs new pages that look like the site's own team made them.

It works with Codex, Claude Code, Cursor and any other agent that supports skills. The skill is a few text files and one small script. It collects the images, fonts and styles it needs from your own site.

[See a runnable example of a component check](https://github.com/smmd999/smmd999/tree/main/example) · [Hire me to adapt the workflow](https://sarmad.design/machine/#services)

## Examples

Each page came from the prompt shown above it. These are unofficial concepts for made-up products. They aren't made or endorsed by Notion, Raycast or Nothing.

### Notion Goals

> Use the site-design skill to study https://www.notion.com/ and build a marketing page in its style for Notion Goals, a fictional feature linking team goals to project progress.

<img src="examples/notion-goals/top.jpg" alt="Top of the Notion Goals concept page" width="100%">

[See the full page](examples/notion-goals/full-page.jpg)

### Raycast Workflows

> Use the site-design skill to study https://www.raycast.com/ and build a marketing page in its style for Raycast Workflows, a fictional feature that lets users chain commands, automate repetitive tasks, and orchestrate actions across their favorite apps.

<img src="examples/raycast-workflows/top.jpg" alt="Top of the Raycast Workflows concept page" width="100%">

[See the full page](examples/raycast-workflows/full-page.jpg)

### Nothing Note (1)

> Use the site-design skill to study https://nothing.tech/ and build a marketing page in its style for Nothing Note (1), a fictional pocket-sized voice recorder that captures thoughts, transcribes conversations, and organizes ideas using on-device AI.

<img src="examples/nothing-note/top.jpg" alt="Top of the Nothing Note (1) concept page" width="100%">

[See the full page](examples/nothing-note/full-page.jpg)

## Install

Send this to your agent:

```text
Install https://github.com/smmd999/site-design as a skill for yourself. Install the whole folder, including templates and scripts, then check that you can find it.
```

Or use the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills@latest add smmd999/site-design -g
```

Leave out `-g` to install it in one project only. Start a new chat afterwards so your agent picks it up.

## Use it

1. Learn your site, once:

   ```text
   Learn mysite.com
   ```

2. Ask for a page. Say what it's for, and skip the design direction:

   ```text
   Make a landing page for our new referral program. Customers invite a friend and both get a free month.
   ```

What it learns is saved in `site-profile/`, so every new page after that starts from step 2.

Only use it on a site you own or have permission to work on. It follows the site's robots.txt and stops if the site blocks it.

## What it learns

- Up to 30 of your best pages, with close-ups and phone versions
- Exact fonts, sizes, colours, spacing and corners, read from the site's code
- Your real navbar and footer, rebuilt and compared with the live ones
- Buttons, fields and cards at rest, on hover and on focus
- How things move, measured from timed stills

## What's inside

- [SKILL.md](SKILL.md): how the agent works, start to finish
- [LEARN.md](LEARN.md): how it learns a site
- [DESIGN-RULES.md](DESIGN-RULES.md): the design rules and final checklist
- [templates/PROFILE.md](templates/PROFILE.md): the profile it fills in for each site
- [scripts/site.mjs](scripts/site.mjs): captures the site and checks new pages

## You need

- Node 20 or newer, and Chrome, Brave, Edge or Chromium
- An agent that can run commands and open images
- For 3D only: Blender with [MCP for Blender](https://github.com/ahujasid/mcp-for-blender)

The first run installs one small package, `playwright-core`. Learning a site takes a while. Three test sites used about 20 MB each, and bigger ones will use more.

### Work with Sarmad

See a related [agent walkthrough for Premier Impact Awards](https://sarmad.design/premier-impact/#agent), from an existing brand to a new invitation page.

I’m [Sarmad A](https://github.com/smmd999), an independent design engineer in Toronto. I redesign startup products, ship the changes in your repository and set up design systems for your team and coding agents. [Services and pricing](https://sarmad.design/machine/#services) · [Free video audit](https://sarmad.design/audit/)
