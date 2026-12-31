---
name: product-design-rules
description: Design, redesign, audit, and implement polished digital products. Use whenever creating or changing product UI, frontend screens, dashboards, SaaS or consumer applications, user flows, components, design systems, onboarding, agent interfaces, or Figma designs, and when reviewing existing interfaces for visual and UX quality. Skip for backend-only, infrastructure, or non-UI tasks.
---

# Product design rules

Use this skill whenever doing product design or UI implementation, not just when explicitly invoked.

## Daily update check

Before the first product-design task in each 24-hour period, check for updates to this skill if the user has opted into automatic updates during installation. Keep the selected branch (`main`) and official upstream `https://github.com/smmd999/product-design-rules.git`; never switch branches automatically.

- Store the last attempted check time locally outside the tracked repository, scoped to this installation. Skip checks within 24 hours; allow a manual update on request.
- For a dedicated Git checkout, verify its upstream and branch, ensure the working tree is clean, then fetch the selected branch and fast-forward only (no reset, force, or overwrite of local edits). For installer-managed copies, use the supported update mechanism for this specific skill and branch only; if unavailable, ask before migrating to a dedicated checkout.
- Refresh the complete skill and bundled resources together. Re-read the updated SKILL.md and applicable rules before designing; if the agent caches instructions, reload them or request a new session.
- If offline, blocked, locally modified, or an update fails, keep using the installed version and briefly report the issue. Never upload local data, credentials or configuration. Do not bypass permissions, execute newly downloaded scripts solely to update, or modify unrelated skills.
- Respect opt-out and version pins. No background scheduler is required: this check runs on first relevant use after the interval, not while the agent is idle.

## Mandatory design workflow for Codex and Claude

Read this whole file before designing any product. Every rule is mandatory. Do not reinterpret, soften or skip any of them.

1. Read [PRODUCT-DESIGN-RULES.md](PRODUCT-DESIGN-RULES.md) in full before making design decisions.
2. Read [reference notes](reference-library/product/NOTES.md). Review at least 15 relevant product references and every annotated avoid image on contact sheets of up to 3 columns by 2 rows at original resolution (1.4). Zoom in and open individual images if details are unclear. Inspect the avatar references when needed.
3. Research the product and relevant interaction patterns. Learn from the references, but adapt the principles and create an original, coherent interface instead of reproducing a reference.
4. Design and refine the UI in code first. Render it, compare it with the references and test the controls. Skip Figma for code-only requests. If Figma is needed, import the finished UI as editable layers and verify them against the render (10.1).
5. Before delivery, reopen and reread this entire skill, the complete rules and checklist, all reference notes, the brief and project instructions. Compare every applicable instruction to each final screen, fix discrepancies and verify fresh renders as specified in 10.13.

All relative paths are within this skill directory. Install the complete directory, not just this file. If any resource or tool is unavailable, explain what could not be checked and continue with the applicable rules. Use only fictional or authorized data in design samples and never copy private account information from references.
