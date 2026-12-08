# Design brief for a day visual

The visual is judged in the first second, like work from a good studio. A competent page with
default colours, monospace labels and small grey dots is forgettable. Aim for one idea taken from
the puzzle story, carried by one large drawing, with committed colour and type.

Start from [`visual-template.html`](visual-template.html): it holds the layout, the controls, the
step engine and the drawing helpers (`glow`, `stamp`, `tag`, `fit`, `mix`, `ease`). Fill its `DAY`
block and its `:root` colours and font. Design references: `2026/src/day06/visual.html` (an
airfield at night) and `2026/src/day07/visual.html` (a volcano survey map, lava flows).

## Plan first (in your head, not in the file)

- **Idea**: the real thing from the story's world. A lighting grid becomes an airfield at night, a
  reindeer race becomes a racetrack, a sorting machine becomes a conveyor belt. Borrow that thing's
  colours, lettering and materials.
- **Picture**: the canvas is the page. It takes most of the screen and draws the puzzle data as
  the real objects (lights that glow, belts that move, rock that falls), not as dots on a chart.
- **Colour**: take it from the subject (taxiway blue and green, obstruction red, sign yellow).
  One colour leads, one supports, one sharp accent marks what matters. Define each colour once in
  `:root` and read it in the canvas with `getComputedStyle`.
- **Type**: one Google Font that matches the subject's lettering (Overpass for signs), with a
  fallback stack. Four sizes: title 32 to 44px, the answer figures about 28px, body 16px, labels
  13 to 14px. Labels in sentence case.

## Layout

The template sets one screen of header, picture and footer. Keep it intact:

- Header: the puzzle title, one line of context, and at most 4 figures (size of the input and the
  answers), so they stay on one line at 1100px.
- Footer: the steps and the controls on one line at 1100px, then a one or two line caption.
- At 500px (`visual-narrow.temp.png`): the same order, stacked, the picture still visible.

## Drawing

- Light, fire, lasers: pre-render a glow sprite per colour (radial gradient) and stamp it with
  `drawImage` under `globalCompositeOperation = 'lighter'`. Quantise colours so the cache stays small.
- Richness comes from repetition: many small marks with varied tone, seeded random for any scatter.
- Labels in the picture look like objects from the subject (the airport signs), with a short
  leader line to their point. Text stays 13px or larger.
- One motion at a time, tied to the step: a wave that spreads, things that move to their place.
  Ease the moves. Under `prefers-reduced-motion`, open each step at its end state.
- Controls belong to the idea: styled range track and thumb, 44px targets, visible hover and focus.

## Leave out

Monospace eyebrows, tracked capitals, emoji icons, purple gradients, big soft shadows, accent bars
on cards, a coloured word in the title, everything centred, and explanation paragraphs on the page.

## Check

`node scripts/aoc.mjs visual` saves one screenshot per step. Look at each one once, fix what
collides, is too small or leaves dead space, and run it again. One fix round, not a loop.
