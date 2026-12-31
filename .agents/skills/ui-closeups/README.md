# UI close-ups for agents

Make zoomed-in, share-worthy images of UI. Your AI agent can shoot close-ups of a product that already exists, or design new components and product snippets from scratch.

It works with Codex, Claude Code, Cursor and any other agent that supports skills.

## Examples

Each set was made from scratch in code, for made-up products.

<table>
  <tr>
    <td width="50%"><img src="examples/solar-system.jpg" alt="Four dark UI close-ups that treat the solar system as a team workspace, including Pluto with an Invite back button" width="100%"></td>
    <td width="50%"><img src="examples/cursor.jpg" alt="Four light UI close-ups starring an orange text cursor with eyes, replying Nope to a boss" width="100%"></td>
  </tr>
  <tr>
    <td width="50%"><img src="examples/home.jpg" alt="Four dark home app close-ups: a heating dial, a roast dinner timeline, door keys and a birdsong display" width="100%"></td>
    <td width="50%"><img src="examples/goodnight.jpg" alt="Four light bedtime close-ups: a moon picker, an alarm, a snooze control and a mute menu" width="100%"></td>
  </tr>
</table>

## Install

Send this to your agent:

```text
Install https://github.com/smmd999/ui-closeups as a skill for yourself. Install the whole folder, including references, examples and scripts, then check that you can find it.
```

Or use the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills@latest add smmd999/ui-closeups -g
```

Leave out `-g` to install it in one project only. Start a new chat afterwards so your agent picks it up.

## Use it

Shoot a product that exists:

```text
Capture a set of close-ups of mysite.com
```

Make something new:

```text
Make a set of UI close-ups for a plant care app, dark mode
```

Or leave the idea to it:

```text
Make a new set of UI close-ups
```

You can add your own references to any of these. Everything is saved in `shots/`, with each shot as its own large PNG. Sets come with a collage too.

## What's inside

- [SKILL.md](SKILL.md): how the agent works, start to finish
- [RULES.md](RULES.md): the design rules
- [References and credits](references/README.md#creators) — Close-ups by [Michael Nowak](https://x.com/mnowakdesign), [Tran Mau Tri Tam](https://x.com/tranmautritam) and [Kadir](https://x.com/kadircalik), shared here for study only.
- [examples/](examples/): finished sets
- [scripts/shots.mjs](scripts/shots.mjs): captures pages, exports shots and builds collages

## You need

- Node 20 or newer, and Chrome, Brave, Edge or Chromium
- An agent that can run commands and open images

The first run installs one small package, `playwright-core`.

### Work with Sarmad

For a client example of my interface work, see [Karma, an iOS app I built in SwiftUI](https://sarmad.design/karma/).

I’m [Sarmad A](https://github.com/smmd999), an independent design engineer in Toronto. I redesign startup products, ship the changes in your repository and set up design systems for your team and coding agents. [Services and pricing](https://sarmad.design/machine/#services) · [Free video audit](https://sarmad.design/audit/)
