# Prompt for Claude Code

Paste everything below the line into Claude Code, run from inside this folder.

---

Build "Tick Fever", an interactive workshop website for our 11th grade research paper
"Can CRISPR reduce the losses caused by tick-borne diseases in Brazil's cattle industry?"
by Eduardo & Martin, Avenues São Paulo. It must deploy for free on Vercel.

## Files in this folder (read them first)
- docs/paper.pdf: our paper. The only source of facts. Never invent a number, study or
  quote. If something is missing, leave a visible [TODO] placeholder.
- design/*.dc.html: the approved mockups, made in Claude Design. Main = landing page,
  Game = game screen, Results = end of round + quiz, CowSheet = character sheet,
  Cow and Tick = sprite components. Match their layout, copy, colors and spacing. They
  use a custom template syntax ({{holes}}, <sc-for>, <sc-if>, <dc-import>): treat them as
  a visual spec, not code to run.
- sprites/cow.js and sprites/tick.js: the exact sprite geometry as working functions.
  Port them to TypeScript and use the same path math for both the React SVG components
  and canvas Path2D drawing. Do not redraw the characters.

## Before you start
Install Emil Kowalski's design skills and use them for every UI and animation decision:
```
/plugin marketplace add emilkowalski/skills
/plugin install emil@emilkowalski
```
Use emil:emil-design-eng for UI polish and emil:animate for motion, and run
emil:review-animations at the end.

## Stack
- Vite + React + TypeScript, plain CSS with custom properties (no UI kit).
- Routes: "/" (landing + findings) and "/play" (game + results). Add vercel.json with an
  SPA rewrite so /play works on refresh.
- Fonts: Geist and Geist Mono for the site. "Press Start 2P" only inside the game
  (logo, HUD numbers, "ROUND CLEAR").
- No backend. Lighthouse 95+ on performance and accessibility.

## Design tokens (dark theme only)
```
--bg #0B0D12   --surface #13161D   --surface-2 #1A1E27   --stage #07090D
--text #EDEEF2 --text-2 #C5C9D3    --muted #9BA1AE       --faint #8A91A0
--accent #7BD88F (hover #98E4AB, text on accent #08130B)
DNA colors (game meaning only): cyan #22D3EE, magenta #F472B6, amber #FBBF24, lime #A3E635
```
- Raised surfaces: var(--surface) + box-shadow 0 0 0 1px rgba(255,255,255,0.06), plus a
  soft drop shadow on big panels. No solid borders on cards, no colored stripe borders,
  no gradient backgrounds, no emoji.
- Radius: cards 18 to 24px, inner chips 10 to 12px (keep corners concentric).
- Type: h1 60px/1.04, tracking -0.035em, weight 600. h2 40px/1.1, tracking -0.025em.
  Body 17px/1.6. Small labels in Geist Mono 12px uppercase, tracking 0.06em.
- Paragraphs max-width 62ch. All numbers use font-variant-numeric: tabular-nums.

## Interaction rules (Emil)
- --ease-out: cubic-bezier(0.23, 1, 0.32, 1). Never ease-in for UI.
- Every pressable element: scale(0.97) on :active, transition transform 160ms
  var(--ease-out). Animate only transform and opacity.
- Hover styles only inside @media (hover: hover) and (pointer: fine).
- :focus-visible ring 2px var(--accent), offset 2px. Real <button> and <a>, never
  clickable divs. Touch targets at least 44px.
- Sticky top nav: rgba(11,13,18,0.72) + backdrop-filter blur(14px) saturate(160%), with a
  1px rgba(255,255,255,0.06) bottom shadow instead of a border.
- Hero gets one entrance on first load: opacity 0 to 1 + translateY(8px) to 0, 300ms
  ease-out, 50ms stagger, max 4 items. No fade-in on every section while scrolling.
- Keyboard-triggered UI never animates. Game fact modal: 200ms ease-out, scale 0.96 to 1
  + opacity, centered origin.
- prefers-reduced-motion: drop transforms, keep short opacity fades, stop the idle chomp.

## Landing page "/"
Copy the text from design/Main.dc.html word for word. Sections in order: sticky nav,
hero with game preview card, 4 stat cards, 01 The problem (with the losses bar chart),
02 Two ways to use CRISPR (Path A / Path B cards), 03 What farmers use now, 04 Is it
right? (utilitarian / deontological), Our verdict panel, Sources, footer.
Sources: replace the short list with full APA references with links, taken from the
paper's reference list. If the PDF doesn't include them, keep the [TODO] and tell me.

## Sprites
- Cow ("Moo-Man"): use sprites/cow.js. Mouth frames open/half/closed (half-angle 32, 16,
  2). Chomp order open, half, closed, half at 70ms per frame, only while moving; stop on
  open. Directions: right, left (mirror), up and down (rotations in the file). Under 40px
  use detail "simple". While a CRISPR edit is active, the patches take that DNA color
  with a soft glow. Hurt state = X eye for 600ms.
- Tick: use sprites/tick.js. BABS cyan, ANA magenta, RESI amber, BACK lime. Edited state
  = #3A4A8F body, #2C3870 legs, closed curved eyes.

## Game "/play" (Moo-Man)
- Canvas game, crisp at devicePixelRatio, fixed-timestep loop on requestAnimationFrame.
  36px tiles on desktop, scaled to fit on phones. Maze 19x13 (row 7 wraps left/right as a
  tunnel, G = tick house, C = cow start, o = DNA strand):
```
###################
#o.......#.......o#
#.##.###.#.###.##.#
#.................#
#.##.#.#####.#.##.#
#....#...#...#....#
####.###_#_###.####
____.#__GGG__#.____
####.#_#####_#.####
#........#........#
#o##.###.#.###.##o#
#.......C.........#
###################
```
- Walls #1F2A5C, grass dots #E9D8A6 (6px). DNA strands: top-left cyan, top-right magenta,
  bottom-left amber, bottom-right lime.
- Core rule: eating a DNA strand makes only the tick with that color "edited" for 8s
  (slow, harmless, can be eaten for 200 pts, then returns to the house). Edited ticks
  blink in their last 2s. Other ticks stay dangerous. That's how the game teaches that
  CRISPR targets one gene.
- Off-target effects: amber makes the cow 20% slower for 5s. Every strand's fact card
  shows its off-target text (see design/Game.dc.html).
- The first time each color is eaten, pause and show a fact card: fact, citation,
  off-target effect, "Continue" button (Enter also closes). Use the four facts in
  design/Game.dc.html and check each one against the paper.
- Tick AI, simple and fair: BABS chases the cow's tile, ANA aims 4 tiles ahead, RESI
  picks randomly at junctions, BACK patrols and respawns fastest (ticks come back).
  Speeds in tiles/s: cow 5.5, ticks 5, edited ticks 3.
- Scoring: grass 10, DNA 50, edited tick 200. 3 lives. Clearing every grass dot ends the
  round.
- Controls: arrows/WASD with buffered turns (pressing early queues the turn), swipe on
  touch with a 10px threshold, P to pause. Sound off by default with a mute toggle.
- Side panel (stacks under the maze on mobile): CRISPR toolkit with the 4 edits and a
  live fact card, as in design/Game.dc.html.
- Results screen as in design/Results.dc.html: score / ticks edited / cows left, facts
  unlocked (locked ones show a lock), bonus quiz (correct answer 6 of 7, Klafke et al.,
  2024, +500 pts), feedback in an aria-live region, buttons "Next pasture" and "Read the
  full findings".

## Quality bar
- Landing page works at 375px wide with no sideways scroll.
- Keyboard-only play and navigation work. The canvas has an aria-label, and the score is
  also in the DOM for screen readers.
- No console errors. Run emil:review-animations and fix everything it flags.
- Work in small commits. When it runs locally, help me push it to GitHub and import it
  into Vercel (framework preset: Vite), then give me the live URL.
