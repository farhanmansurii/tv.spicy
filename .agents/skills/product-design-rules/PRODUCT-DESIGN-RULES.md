# Product design rules

Read this whole file before designing any product. Every rule is mandatory. Do not reinterpret, soften or skip any of them.

## Reference files

| What | Path |
|---|---|
| Product references | `reference-library/product/` (read all of `NOTES.md` first, then look at at least 15 images, picking the ones that best fit the product) |
| User avatar style | `reference-library/avatar/dither-avatar.png` |
| Subagent avatar shapes & motifs | `reference-library/avatar/subagent-avatar/` |
| Patterns to avoid (annotated) | `avoid/` |
| Component kits | `kits/lime/` (warm consumer and fintech app with an AI assistant, lime accent; start with its `README.md`), `kits/coss-ui/` (neutral SaaS components in `ui/`, ready-made examples in `particles/`), `kits/bencho/` (playful, interactive React blocks with motion; start with its `README.md`) |

## 1. Study the references

1.1. Always refer to the reference library and analyze things extremely closely, almost to an obsessive degree, to replicate the overall feel of the product, since most of the time, the "great" design "wow" factor comes from the last 20% of minute details, not the 80% that's clearly visible. You don't need to look at every reference: read all of `NOTES.md`, then look closely at at least 15 reference images, choosing the ones that best fit the product. You must still study every image in `avoid/` and read the text instructions. Consult the relevant kit documentation and component code as needed, not every file in every kit.

1.2. Most of the time, the product design will be a redesign of an existing product, from a screenshot that's given to you. Do not strictly follow the design patterns of that screenshot, because they likely led to a bad product (which is why we are redesigning it). Make our redesign a lot more polished and trustable, and solve its original problems. You are allowed to remove redundant and stupid labels from the original product design (pre-redesign), like "Free, no cost", since why would that have to be on the product? Think of it from the lens of a product designer designing enterprise applications, etc.

1.3. If you are designing a product that doesn't fit cleanly into any of the buckets of the references, go online and research the industry leaders with great design in that industry, and borrow from their actual UI, instead of making something half-assed and "frankensteined" from the references.

1.4. Review the selected references and every image in `avoid/` on contact sheets of at most 3 columns by 2 rows (6 images per sheet). Keep every image at its original resolution. Zoom in to inspect borders, radii, spacing, icon and type scale, states and annotations. If the viewer downscales the sheet or obscures details, open the affected images individually at full resolution. Avoid the patterns marked in the annotations.

1.5. When redesigning, you are not allowed to change the entire brand's essence or feel. Stick to it. Small hex, hue or colour palette changes are okay, as long as you don't jump to a different colour: purple to red or green to blue is not allowed. Green to lime, purple to lavender, blue to sky blue, etc. are acceptable examples.

1.6. Do not simply copy a reference from an enterprise product and paste it onto a bold, playful, energetic and colourful B2C product. Genuinely adapt: when the product crosses into a different field, take the principles, not the look, and look for other references that fit it (for example Lovable, if the product is very friendly and playful; this is just a rough example).

1.7. If a product's "before" state is so lackluster and weak that it's missing something (for example, a simple static page with a prompt bar and no conversations panel), fix issues like that, in a beautiful way.

1.8. If you are given a link to the product, do some basic product research before redesigning, and genuinely research its UX issues. Keep in mind any structural or product decisions that should be preserved, or overruled on a UX basis.

1.9. Every redesign must include the core working screen, not just the home or empty state. Design the screen where the product's main job actually happens, with real content in it.

1.10. Limit each redesign to two screens unless the user explicitly asks for more. Pick the two moments that matter most to the user, including the core working screen. If one screen covers the task, stop there. Never add a third or fourth screen just to show another state, setting or variation. Spend that time refining the layout, interactions and details of the screens that matter.

## 2. Text

2.1. One of the most important rules: do NOT overload everything with text & helper text. A good overall rule, and one that is observable throughout our references, is that there's almost zero floating text on non-data aggregating views. It's almost always progressively disclosed, hidden behind a tooltip, an expand option, etc. If floating text is needed, make it intelligently positioned and composed, optimally within a container.

2.2. Never use all caps, muted, eyebrow text. See `avoid/avoid-15.png` and `avoid/avoid-16.png`.

2.3. Never use emojis unless it's feature oriented (emoji reactions, etc.).

2.4. Use realistic content: published paper titles, plausible fictional names and representative numbers. Never use lorem ipsum or expose private account data, credentials, or personal conversations in demos or references.

2.5. When a demo needs a person’s name, use a fictional first name; when addressing an actual user, respect the product’s privacy and naming requirements.

## 3. Typography

3.1. Do not use boring typefaces. Best choices include but are not limited to: Liter, Söhne, Inter Variable (never stock Inter), & Switzer. Before picking, inspect fonts available in the project and design environment. Prefer fonts already licensed and available to the product; use the best fit with appropriate fallbacks. Two or three families are fine only if each has a clear, separate role (for example UI text and reading text) and they're never used interchangeably.

3.2. Never use random mono text just because it looks technical and feels like it belongs, for a small statistic or a section header like "001 - Bullshit". Good products never do this. Mono is almost never needed. When it is, use it: for things like real code. And even then, it's debatable.

3.3. Use neutral text colours in light and dark modes. Choose black, white or untinted greys.

3.4. Never use Instrument Serif.

## 4. Icons

4.1. Pick icons on a spectrum, matched to the product's feel. Filled Lunicons or regular Hugeicons are for the friendliest, most playful and bold products. Phosphor is for the serious, enterprise, work side. For products in the middle, find other unique, clean icon libraries that fit. Never use generic sets like Lucide, Tabler, Feather or Heroicons.

4.2. Do the same smart analysis for picking whether a product earns filled or stroked icons.

4.2a. When using a collapsed sidebar icon, avoid the generic Phosphor collapsed-sidebar icon’s sharp corners. Use the same recognizable shape with slightly more rounded corners.

## 5. Avatars

5.1. Never use generic initials avatars. Look at the dither icon (`reference-library/avatar/dither-avatar.png`) and reproduce that style of icon for user avatars. Be creative in the same style to match other styles or use cases if necessary, i.e. subagent icon shapes & motifs (`reference-library/avatar/subagent-avatar/`).

## 6. Illustrations, artwork & backgrounds

6.1. Whenever needing to add creative illustrations or artwork within a product, this is when to pay extreme attention to detail. For most products, use an illustration style like the ones highlighted with Kobalt's cards, Cloudflare's cards (north star: beautifully abstract, doesn't try to do the job of the actual UI, and is so amazingly minimal & symmetrical), Bolter's cards, Intuned's cards, etc.

6.2. Hard avoid: never use soft gradients just to make up for an empty background. There are plenty of ways to be creative, ambitious and tasteful, including some of our more bold, vibrant, energetic and playful references.

## 7. Borders

7.1. You may observe this through the vast reference library: borders around every minute element are never needed. Sometimes they are (panels, search bars, etc.), but many modern products avoid them on minor UI elements such as buttons, badges, reactions, avatars, etc.

7.2. **Never use visually dominant, bright or high-contrast strokes on prompt bars or large cards.** Prefer flat, borderless surfaces. If a stroke is needed, use a faint colour, a 0.5px stroke, or both, as appropriate to the rendered design. Never put drop shadows on prompt bars.

7.3. Separate adjacent options with enough space to distinguish them. Never put vertical dividers between them.

7.4. In a composer, give adjacent icons for attachments, permissions and mode selection the same size, weight and colour, with even spacing. Prefer icons alone when the action is clear. When the selected value matters, such as the model or intelligence level, show it as text and omit the icon if it adds no information.

7.5. In light or dark mode, use the [portfolio button styles](reference-library/product/portfolio-buttons.css) when a key action needs a little more depth. Choose the light “Get in touch” or charcoal “Send” finish for contrast with the surface. Borrow only the surface gradient, 1px gradient edge, inset top highlight, two soft shadows, label colour and interaction states. Keep the product’s own button size, spacing, corner radius and typography. Use the split version only when the action has a related menu. Its recessed seam belongs inside the button and is the exception to 7.3.

## 8. Spacing, layout & consistency

8.1. Make sure every part of a layout in the product is impeccably spaced and positioned. It should genuinely be extremely good spacing and composition. Consistency, etc. Nothing should be obviously broken or misplaced.

8.2. Consistency in products is king. Try to avoid tons of random highly muted & varying in size text/labels. Keep spacing, padding, size, colour, tokens, etc. highly consistent.

8.3. Inside the product UI, when a panel floats inside another surface with a small gap (24px or less):
- Make the corners concentric. The outer radius is the inner radius plus the gap, so the curves run parallel.
- Give both edges the same stroke colour and width.
- Make the gap the same on all four sides, and measure it in the design or rendered implementation before showing.
- This rule never applies to the presentation slide (10.7).

8.4. When working in Figma, always use Auto Layout for screens, sections, components and their contents. Use nested Auto Layout frames, padding, gaps, alignment and appropriate Hug, Fill or Fixed sizing so the layout holds up when text or frame sizes change. Never manually position layers with x/y coordinates or turn on “Ignore auto layout” (absolute positioning) unless that specific element genuinely needs to float, Auto Layout causes a concrete layout problem, or there is no efficient way to achieve the result with Auto Layout. Keep all other elements in Auto Layout.

## 9. Mindset

9.1. Always opt to be creative, have fun, perhaps try something non-conventional if it's extremely clean, minimal, user friendly, and looks better than the generic alternative. Be ambitious, but not blindly. You are more capable than you think, so aim higher than the safe, expected result.

9.2. Work hard & be detail oriented, we have time.

## 10. Workflow

10.1. Design in code first. For code-only requests, skip Figma entirely. Import the finished design into Figma only if needed.

10.1a. When iterating in Figma, make changes and replacements directly on the original frames. Don't make new v2 frames or copies unless the user asks for them.

10.2. Design regular desktop products at 1600×900, or a resolution with the same 16:9 aspect ratio.

10.3. For a coded design, use the project’s normal local preview or a supported equivalent; do not deploy publicly without authorization.

10.4. If a company logo is needed, download the official logo as an SVG from the company's own site.

10.5. When you finish a product design, show the user a high-resolution screenshot or preview when the available tools support it.

10.6. If you have a proposition to add something to the reference library (in good resolution), propose it after the design is finished.

10.7. When presentation slides are requested for a redesign, make one 1080×1080 slide per finished screen and one per before view.
- Use one flat fill in a subtle colour that suits the product. Give the slide no corner radius, stroke, shadow or decorative shapes.
- Leave each “Slide / Before” frame completely blank apart from the fill. Add a before screenshot only if supplied or authorized by the user; otherwise leave it blank.
- Keep the editable redesign at full size. Export it at 4× as a PNG with its small corner radius. Centre that export alone on its slide, lock the aspect ratio and set the height to 575 px. Never crop it.
- After any design change, re-export every affected screen at 4× and replace its image on the existing slide. Recheck the size and centring before sharing.

10.8. Before showing anything, screenshot every final frame from Figma for a Figma design, or capture the actual rendered app for a coded design, and look closely at the edges and corners. Fix anything clipped, cut off, overflowing or misaligned, such as an avatar row cut off by the bottom of the frame. Then screenshot again to confirm the fix. Leave the before slides blank (10.7).

10.9. Whenever a design includes a phone mockup, use the real device frame for that exact phone, whether it's an iPhone, Pixel, Samsung or another model. Get it from the maker's own design resources, such as Apple Design Resources for iPhone bezels. Never draw a frame, notch, Dynamic Island or status bar by hand.

10.10. Use an available authorized browser or headless preview to inspect and test designs. Prefer a non-disruptive preview; do not interact with the user’s personal browser or accounts unless authorized.

10.11. Build components from the kits in `kits/`: buttons, inputs, selects, segmented controls, tabs, menus, dropdowns, modals, toasts, badges and so on. Use Coss UI (`kits/coss-ui/`, components in `ui/`, examples in `particles/`) for neutral and work products, and Lime (`kits/lime/`, start with its `README.md`) for warm, friendly and consumer products. Use their real code, sizes, states and details, such as Lime's glow buttons, rather than rebuilding them from a screenshot. Restyle them to the product's brand, and design the screen layout yourself.

10.12. Use Bencho blocks (`kits/bencho/`) regularly, wherever one fits: toggles, sliders, counters, reactions, toasts, OTP inputs, slide-to-confirm, docks, carousels, voice notes and the like. Reach for them especially on playful, friendly and consumer products, where their motion and character belong. Use their real code and tokens, restyled to the brand. Check the live demo at `https://bencho.dev/blocks/<block>` first.

10.13. **Final review — reread the full instructions against the finished work.** After the last implementation or Figma edit and before presenting anything, reopen and reread `SKILL.md`, this entire file including the checklist, and `reference-library/product/NOTES.md` from beginning to end. Reread the user's brief and any project or workflow instructions in full. Do this even if you read them at the start. A summary or the checklist alone cannot replace this second reading.

- Put the final render of each screen beside the closest product references and revisit the annotated avoid examples. Go through every instruction in order and compare each applicable rule with what is actually visible or interactive. Inspect the whole screen at normal size, then zoom into individual controls, spacing, edges, typography and states.
- Check whether the main task is clear, related controls feel connected, and secondary information can be disclosed when needed. Compare the most important components directly with their references. Test relevant states such as an empty composer, a populated composer and a disabled send action.
- Fix discrepancies, render again and verify the affected rules and screens. Refresh any Figma captures and exports affected by edits. Run the project's normal build and interaction tests for code changes. Report any remaining limitations briefly.

## Before you show any design, check each one

- [ ] Reread the instructions in full and compared every applicable rule with each final render, corrected discrepancies and verified the result (10.13)
- [ ] Inspected every avoid image and at least 15 references on contact sheets up to 3×2, zooming in and opening individual images if details were unclear (1.4)

- [ ] Read all of `NOTES.md`, every avoid image, and at least 15 best-fitting references closely (1.1)
- [ ] Redesign fixes the original's problems instead of copying its patterns; more polished and trustable; redundant labels from the original removed (1.2)
- [ ] If no reference fits, researched the industry's best-designed leaders and borrowed from their real UI (1.3)
- [ ] None of the patterns in `avoid/` (1.4)
- [ ] Brand essence and feel kept; colours shifted only within the same hue family (1.5)
- [ ] References adapted to the product's field and tone, not pasted from a different kind of product (1.6)
- [ ] Anything the original was missing (like a conversations panel) added, beautifully (1.7)
- [ ] If given a link, researched the product first; its structural and product decisions kept or overruled on a UX basis (1.8)
- [ ] Core working screen designed, not just the home or empty state (1.9)
- [ ] Focused on the one or two most important screens. Every additional screen was explicitly requested by the user (1.10)
- [ ] Almost zero floating text; extra text is tooltip/expand, or placed in a container (2.1)
- [ ] No all caps, muted or eyebrow text (2.2)
- [ ] No emojis unless the feature needs them (2.3)
- [ ] Realistic content throughout; no lorem ipsum (2.4)
- [ ] Demo content uses fictional names and no private personal data (2.5)
- [ ] Non-boring typeface picked from the fonts available and licensed for the project; never stock Inter; 2–3 families only with clear separate roles (3.1)
- [ ] Text colours are neutral and the design uses no Instrument Serif (3.3, 3.4)
- [ ] No decorative mono text; mono only for real code, if at all (3.2)
- [ ] Icon library chosen on the spectrum for the product's feel, no generic Lucide/Tabler/Feather/Heroicons; filled vs stroked chosen deliberately (4.1, 4.2)
- [ ] No initials avatars; dither-style avatars (5.1)
- [ ] Illustrations abstract, minimal, symmetrical, not doing the UI's job (6.1)
- [ ] No soft gradients filling an empty background (6.2)
- [ ] Minor controls, badges, reactions and avatars stay borderless unless using the portfolio button finish on a key action (7.1, 7.5)
- [ ] Prompt bars and large cards are flat and preferably borderless. Any strokes are subtle, and prompt bars have no drop shadows (7.2)
- [ ] Adjacent composer icons match in size, weight, colour and spacing. Labels and icons each add useful information (7.4)
- [ ] Collapsed sidebar icons have slightly more rounded corners than the generic Phosphor icon (4.2a)
- [ ] Adjacent options use spacing without vertical dividers except inside the split button (7.3, 7.5)
- [ ] Spacing and composition impeccable; nothing broken or misplaced (8.1)
- [ ] Text sizes, colours, spacing, padding and tokens consistent (8.2)
- [ ] Nested panels with a gap of 24px or less: concentric corners, matching strokes, gap measured equal on all four sides (8.3)
- [ ] Auto Layout used throughout Figma. Checked every manually or absolutely positioned layer against the exceptions in 8.4 and tested resizing and text changes.
- [ ] Designed in code first and imported into Figma only if needed (10.1)
- [ ] Iterations edited on the original frames, no new v2 copies unless asked (10.1a)
- [ ] Desktop product screens at 1600×900 or another 16:9 resolution (10.2)
- [ ] Coded designs use an authorized local or supported preview (10.3)
- [ ] Any company logo is the official SVG from the company's own site (10.4)
- [ ] High-res screenshot of the finished design shown in chat (10.5)
- [ ] Components built from the kits (Coss UI or Lime), using their real code and details, restyled to the brand (10.11)
- [ ] Bencho blocks used wherever one fits, especially on playful products (10.12)
- [ ] After finishing, proposed any good-resolution additions to the reference library (10.6)
- [ ] If presentation slides were requested: plain 1080×1080 slides with a subtle flat fill. Before slides are blank. Each redesign slide contains only the latest 4× export, centred at 575 px tall with its aspect ratio locked (10.7)
- [ ] Every final frame screenshotted from Figma or the rendered app, as appropriate, edges and corners checked, nothing clipped or cut off, fixes re-checked (10.8)
- [ ] Any phone mockup uses the real device frame for that exact model, from the maker's own resources; nothing hand-drawn (10.9)
- [ ] Used an authorized browser or non-disruptive preview (10.10)
