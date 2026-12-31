# UI motion for agents

Turn a small interaction into a short 1080p video at 60 fps. A windsock shows how the forecast changes as you scrub through the day. A headphone cable lets you switch audio outputs by moving the plug.

## Examples

<table>
<tr>
<td width="50%"><img src="examples/gust.webp" width="100%" alt="Gust — scrub through a wind forecast with a windsock"></td>
<td width="50%"><img src="examples/sift.webp" width="100%" alt="Sift — remove noise from a waveform"></td>
</tr>
<tr>
<td width="50%"><img src="examples/patch.webp" width="100%" alt="Patch — move an audio plug between outputs"></td>
<td width="50%"><img src="examples/flip.webp" width="100%" alt="Flip — turn a vinyl record over to play the other side"></td>
</tr>
</table>

These are smaller animated previews. The skill delivers MP4s at 60 fps.

## Install

UI Motion uses [UI Closeups](https://github.com/smmd999/ui-closeups) to design the component. Install both with the [skills CLI](https://github.com/vercel-labs/skills).

```bash
npx skills@latest add smmd999/ui-closeups -g
npx skills@latest add smmd999/ui-motion -g
```

Leave out `-g` for a single project. Start a new chat after installation.

Or send this to your agent.

```text
Install https://github.com/smmd999/ui-closeups and https://github.com/smmd999/ui-motion as skills. Include the complete folders and verify that you can open the motion references.
```

## Try it

```text
Use UI Motion to animate a camera control that makes exposure easy to understand. Show me the finished video.
```

```text
Use UI Motion to make an original dark mode interaction. Pick the idea yourself.
```

Use an agent that can inspect video frames, run code and export video. FFmpeg and ffprobe work for frame extraction, encoding and verification. For mobile demos, provide a real iPhone frame PNG if your agent doesn't already have one.

## Inside the skill

- [SKILL.md](SKILL.md) guides the agent through design, animation and export.
- [RULES.md](RULES.md) contains the eight original motion rules.
- [Motion references](ui-motion-references/) contains 14 clips for study. Creator names are preserved in the filenames where available, including Bogdan Zhuk, Collect UI, Kadir, Kate, Raksha, Tomas and Yousr. The clips belong to their respective creators.

[See my work](https://sarmad.design)

## Reference video credits



**AI effort slider, card details microinteraction, profile picture dynamic island**: [Bogdan Zhuk (@bodya_zhk)](https://x.com/bodya_zhk).

**Scroll animation**: [@learnframer](https://x.com/learnframer), shared by @CollectUI.

**Country selection, date of birth selection, state selection**: @desdiy, via [Abraham John (@Abmankendrick)](https://x.com/Abmankendrick/status/2134937743541055913).

**Create collection animation**: [Kadir (@kadircalik)](https://x.com/kadircalik/status/2137941016418410919).

**Site weather animation**: [Kate (@iamkatefm)](https://x.com/iamkatefm/status/2124514046690922556).

**Context in message**: [Raksha T (@rakshaa_t)](https://x.com/rakshaa_t).

**Size selector for ET AL**: [New Apology (@newapology)](https://x.com/newapology/status/2138289018244923689).

**Component breakdown, sidebar reveal**: [Tomás Sebastián (@imtomasebastian)](https://x.com/imtomasebastian).

**Photo-taking UX**: [Yousr (@rsuyoy)](https://x.com/rsuyoy).
