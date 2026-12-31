# Bencho

Interactive, playful React blocks from https://bencho.dev/blocks (source: github.com/cabralorenzo/bencho). Each block is a `.tsx` + `.css` pair in `src/<block>/`; the full registry entries (with dependencies) are in `r/<block>.json`. All blocks read colours from `src/bencho-tokens.css` (`--bencho-` variables, light and dark).

Install into a shadcn project: `npx shadcn@latest add https://bencho.dev/r/<block>.json`. Open the live demo at `https://bencho.dev/blocks/<block>` to see the motion before using one.

## Blocks

- **huddle** (Huddle): A voice room with two people in it. Join and your blue orb pops in while the others shuffle up, and a sound wave plays over whoever is talking.
- **card-swap** (Card swap): A stack of photo cards in depth: press the front card or fling it and it goes straight to the back while the rest step forward, or switch Auto on to have it swap by itself.
- **asset-swap** (Asset swap): Flip the arrow to reverse the swap; tap a coin to pick another.
- **stacked-bars** (Stacked bars): A month of visits as stacked bars; run along them and one day is ringed while a tooltip glides beside it, and Day / Week regrows the bars.
- **wake-slider** (Wake slider): A range made of thin bars with no thumb; drag fast and the bars you sweep past spring up in a wake behind the hand.
- **ascii-wake** (ASCII wake): A cube drawn in ink dots: the pointer drags a wake of characters through it that thicken under the hand and cool back to dots behind it, and a press sends a ring out.
- **context-meter** (Context meter): A context window as one stacked bar, or a field of dots. Point at a kind to light it; Compact squeezes the chat down with a sound to match.
- **slingshot** (Slingshot): Pull the ball back and the band stretches, clicks and trembles at its limit; let go and it flies, bounces off the walls and comes home.
- **rolling-counter** (Rolling counter): A number between a minus and a plus whose digits roll like an odometer, carrying column by column: tap, hold to speed up, or drag the number and fling it.
- **toast-stack** (Toast stack): Three toasts stacked at the edge, the two behind peeking out above the front one; point at them and they spring apart into a list.
- **folding-bill** (Folding bill): A bill you can grab, drag and fold; plain or with the dollar print.
- **emoji-reactions** (Emoji reactions): Press the button and the message turns into a pill of emoji; pick one and it flies down to its reaction chip as the count rolls up.
- **heat-word** (Heat map): Dots that melt into a heat map under your cursor; press for the next shape.
- **image-compare** (Image compare): Drag the line to compare two pictures; flick it and it glides to the edge.
- **like** (Like): Press the heart and it pops with a burst while the count rolls up a digit.
- **signature** (Signature pad): Sign it; the ink thins with speed, and Clear rewinds it stroke by stroke.
- **voice-note** (Voice note): Hold to record a waveform, slide left to bin it, let go to play it back.
- **eye-tracker** (Eye tracker): Two eyes on a soft cube that turn to follow your cursor around the block.
- **time-scrubber** (Time scrubber): Drag the ruler to set a time; fling it and it coasts to the nearest step.
- **particles** (Particles): Dots scatter from your pointer and spring home; press for a shockwave.
- **label-input** (Label input): A field whose label lifts into the top edge as you focus it.
- **one-time-code** (One-time code): Six boxes that are one field: paste, autofill and backspace all just work.
- **generate** (Generate): Press Generate and an image resolves under glass, broad shapes first.
- **step-player** (Step player): Press play and each step fills as a bar, then eases on to the next dot.
- **todo-tower** (Todo tower): A to-do list stacked like bricks; take one out and the rest come down.
- **image-accordion** (Image accordion): Hover a photo and it opens while its neighbours give way around it.
- **glass-bubble** (Glass bubble): Drag a ball of glass over a photo and watch it bend the picture beneath.
- **action-node** (Action node): An automation step card with its controls folded into the corner.
- **magnet-select** (Magnetic select): Press an option and it swells as the rest are pushed out of its way.
- **slide-confirm** (Slide to confirm): Push the handle across; past the mark it takes over and finishes itself.
- **picker** (Assignees): Assign people from a list and their faces stack up in the pill.
- **checklist** (Checklist): Tick a task and the box fills, the tick draws in and the words strike out.
- **carousel** (Carousel): Cards on a turntable that drift, lean under your pointer and swipe round.
- **palette** (Palette): A set of colours that go together; press for a new palette.
- **liq-toggle** (Liquid toggle): A switch whose droplet stretches as it slides across the track.
- **dock** (Magnifying dock): A dock whose icons swell toward your cursor, the nearest growing most.
- **sound** (Now playing): A now-playing bar that opens into a full player and folds back as one.
- **pull** (Pull to refresh): Pull the card down and it stretches; let go past the line to refresh.
- **aspect** (Aspect ratio): Switch the crop between 4:3, 1:1 and 3:4, keeping the same area each time.
- **tilt** (Tilt card): A photo card that sinks under your pointer instead of rising to meet it.
- **drag-ball** (Dragging ball): A ball you grab: it swells under the pointer and squeezes as you hold it.
- **seek** (Search): Press the search icon and it opens into the field as one object.
- **liq-create** (Create menu): Press the pill and it spreads into the create menu it was all along.
