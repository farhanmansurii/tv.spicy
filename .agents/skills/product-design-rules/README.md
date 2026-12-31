# Product design for agents

These instructions are for AI agents that design or redesign products.

They help coding agents make good designs, even without design taste. The skill includes [the rules](PRODUCT-DESIGN-RULES.md), visual references, patterns to avoid, component kits and a final visual review.

[See a runnable example of a component check](https://github.com/smmd999/smmd999/tree/main/example) · [Hire me to adapt the workflow](https://sarmad.design/machine/#services)

## Install once

Send this prompt to your coding agent (Codex, Claude Code, Cursor, or another skill-capable agent):

```text
Install the main branch of https://github.com/smmd999/product-design-rules as a persistent product-design skill for yourself. Read its README, install the entire skill with all references and assets, and automatically use it whenever you design, redesign, audit, or implement product UI. Enable automatic update checks before the first product-design task every 24 hours, keeping the selected branch. Verify that the skill, bundled resources and update configuration are available after installation.
```

Or install directly with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills@latest add https://github.com/smmd999/product-design-rules/tree/main --skill product-design-rules -g
```

Select your agent when prompted. Omit `-g` to install only in the current project. If the agent doesn't support that installer, clone/download the `main` branch into the agent's supported skill location as `product-design-rules/`. Keep the whole directory intact, including [SKILL.md](SKILL.md), the rules, references, avoid images and kits. Confirm the agent can discover the skill; start a new session if its skill list is cached.

For instruction-only agents, retain the full repository in a durable location and add a design-only instruction to their persistent instructions file pointing to its `SKILL.md` and `PRODUCT-DESIGN-RULES.md`. The included `scripts/sync-codex.sh` is an optional Codex AGENTS.md fallback.

Installation requires the agent to have access to the repository and permission to configure its own skills; simply opening a link in a browser does not install anything.

## Automatic updates (opt-in)

The installation prompt opts into a daily update check. On the first design task after 24 hours, the agent checks the official repository and refreshes this skill if a newer version is available. It stays on `main`. This is an agent-triggered check, not a background service; idle agents do not update until used. Users can opt out or pin a version at any time.

For reliable updates, prefer a dedicated Git checkout in the agent's supported skill directory, or a supported installer that can update this skill without updating unrelated skills. Record the selected branch and opt-in locally, and follow the update policy in [SKILL.md](SKILL.md). Existing users need to reinstall or refresh once to receive this policy. Never overwrite local edits or upload local information.

## Usage

Codex and Claude study at least 15 product references and every annotated avoid image. Both build and refine the UI in code before importing editable layers for Figma delivery. Before handoff, the agent rereads the complete instructions and compares each applicable rule with the final render of every screen.

Just ask the agent to design a product, redesign a screen, improve a UI, build a component or review a flow. The skill's description is designed to activate automatically on relevant tasks.

The screenshots are design-study references, not assets to copy into a product. Component kits are third-party resources; use them under their upstream terms and check licenses before redistributing them.

## Examples

Each redesign started with one prompt: **“Redesign this product.”** No other design direction was given.

### Sumble

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/sumble/before.png" alt="Sumble before redesign" width="100%"></td>
    <td><img src="examples/sumble/after.png" alt="Sumble after redesign" width="100%"></td>
  </tr>
</table>

### Julius

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/julius/before.png" alt="Julius before redesign" width="100%"></td>
    <td><img src="examples/julius/after.png" alt="Julius after redesign" width="100%"></td>
  </tr>
</table>

### QuizGecko

<table>
  <tr><th width="50%">Before</th><th width="50%">After</th></tr>
  <tr>
    <td><img src="examples/quizgecko/before.png" alt="QuizGecko before redesign" width="100%"></td>
    <td><img src="examples/quizgecko/after.png" alt="QuizGecko after redesign" width="100%"></td>
  </tr>
</table>

### Work with Sarmad

For a client example, see [Gutfix’s iOS redesign and design system](https://sarmad.design/gutfix/). The redesign examples above are demonstrations.

I’m [Sarmad A](https://github.com/smmd999), an independent design engineer in Toronto. I redesign startup products, ship the changes in your repository and set up design systems for your team and coding agents. [Services and pricing](https://sarmad.design/machine/#services) · [Free video audit](https://sarmad.design/audit/)
