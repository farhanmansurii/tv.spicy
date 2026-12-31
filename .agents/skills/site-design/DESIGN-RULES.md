# Design rules

These apply to every page. The site's own `PROFILE.md`, `VALUES.md` and `MOTION-NOTES.md` say what "on brand" means. If a rule here clashes with what the site clearly does, follow the site. Four rules always hold: no invented facts, no copied layouts passed off as new, no broken details, and motion people can turn off.

## 1. Before designing a page

1.1. Study the references obsessively. The "wow" comes from the last 20% of tiny details.
1.2. Give each page one visual idea of its own. Never just rearrange sections the site already has.
1.3. Start every section from its closest reference and match that level of finish. Copy the craft, not the layout or the content.
1.4. The user only has to say what the page is for. You handle the design direction.

## 2. Stay on brand

2.1. Use the real navbar and footer exactly as they are. Never redraw, shorten or restyle them.
2.2. Use only the site's own fonts, sizes, colours and spacing.
2.3. Line up the navbar, sections and footer on the same edges.
2.4. Use the site's own components. Make a new one only when nothing fits.
2.5. Be creative, but only within what the brand would really publish.

## 3. Text

3.1. Keep text to a minimum, with almost no helper text.
3.2. Match how the site writes its headings and captions.
3.3. Keep copy plain, specific and short. No slogans that could mean anything.
3.4. Never invent customers, quotes, numbers or prices. Mark anything missing as a placeholder. Made-up content inside a product demo is fine, as long as nobody could mistake it for a claim about the company.

## 4. Visuals

4.1. Let visuals lead every main section, with text supporting them.
4.2. Show the real product doing one clear thing with a beautiful result.
4.3. Build product demos in code, not as videos or fake screenshots.
4.4. Crop in close. Show the whole app only when that's the point.
4.5. Fill demos with believable content that looks like a great studio made it.
4.6. Make every visual on the page different: its story, crop, background and colours.
4.7. No lazy cards with just an icon, a title and a sentence.
4.8. Use real photos of people, never initials.
4.9. Use the site's own icons. If it has none, avoid generic sets like Lucide or Heroicons.
4.10. 3D has to look premium (use Blender MCP). If it doesn't, use photos or graphics.
4.11. No gimmicks.

## 5. Motion

5.1. Match how the site already moves. If it barely moves, keep it subtle.
5.2. Make one clear move, then pause. Only one thing leads at a time.
5.3. Start gently and settle slowly. No robotic constant speed.
5.4. Keep it smooth with the whole page running. Move, scale, rotate and fade things. Don't animate their size or layout.
5.5. Loops have no visible jump.
5.6. Demos play only on screen, can be paused, and show a finished still for people who turn motion off.

## 6. Layout

6.1. Spacing has to be perfect, with nothing clipped or misaligned.
6.2. Keep lines faint, and separate options with space instead of dividers.

## 7. Using Blender

7.1. Use 3D only when the page's idea needs it and the site could believably carry it.
7.2. Work through the Blender MCP tools. If they can't connect, tell the user Blender and its MCP add-on need to be open. Never replace it with a cheap browser-made 3D object.
7.3. Match the site's own 3D or photography: materials, light, camera and background. Use real bevels, soft area lights and believable surfaces. Nothing plastic, cloudy or toy-like.
7.4. Render small tests first, look at them closely, and do one final render at a time. Save the `.blend` file beside the render.

## 8. Checklist before showing it

- [ ] Reread these rules, the profile and the prompt
- [ ] The page has one visual idea, and it isn't on the site already
- [ ] The navbar and footer match the live ones
- [ ] Every font, size, colour and space is in `VALUES.md`
- [ ] Looked at the page at 1920, 1440, 1100, 820 and 390px, including every edge and corner
- [ ] Tested every button, menu, link and control, with mouse and keyboard
- [ ] Went through each animation still by still, at least 10 a second, for jumps and overlaps
- [ ] Checked it with motion turned off
- [ ] Put each section beside its closest reference and fixed what didn't match
- [ ] No two visuals share a story, crop or background
- [ ] Every fact is on the profile's list, and everything else is marked as a placeholder
- [ ] Removed any text the page works without
- [ ] Final screenshots are fresh, sharp and taken after the last change
