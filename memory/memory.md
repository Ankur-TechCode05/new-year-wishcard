# Project memory

## Product intent & audience

- Single-page "Happy New Year 2027" celebration site: countdown, cinematic fireworks finale, interactive celebration, personal wishes, envelope letter reveal with floating wish card, flower bouquet, extras (clock, synthesized music, nav, footer).
- Pure vanilla HTML/CSS/JS in exactly three files (`index.html`, `style.css`, `script.js`), served via Vite as a static site despite React scaffold origin.
- Audience: general visitors; a premium personalized digital greeting by creator **ANKUR BHAR** (hero, wish card signature, letter, footer).
- No database or persistence; purely visual/interactive experience.

## Brand personality & voice

- Futuristic, neon-luxury, cinematic, celebratory; warm aspirational copy with personal signature ("with love, from ANKUR BHAR"). Avoid plain/gold-classic presentation — user explicitly wanted a more futuristic, realistic, neon aesthetic over the original gold luxury look.

## Visual design & UX direction

- Palette: dark midnight background with **electric-cyan and neon-red** highlights, white glow accents; neon-tube glow treatments throughout.
- Typography: large glowing "2027" with subtle neon-tube flicker; techy/neon-signage font for signage text.
- Canvas effects: starfield, cyan sparkles (replacing gold dust), rich fireworks with **five burst types** (spheres with crackling white cores, tight neon rings, drooping golden willows, dense layered chrysanthemums, double ring-in-sphere shells) in a bright neon palette; ambient show fires ~2× more often plus quick double-beat volleys.
- Sequences: opening screen → countdown (auto-swaps to welcome after Jan 1, 2027) → grand finale → ambient state → envelope/letter reveal.
- **Envelope interaction**: tap folds flap, red seal bursts into petals, fireworks fire, then the **whole envelope dissolves into light (vanishes)**. Wish card then floats in the **center of the screen**, layout-independent (fixed overlay, doesn't affect surroundings), gentle hover motion, closable via X or outside click. "Open the Letter Again" button replays the reveal.
- **Bouquet**: five deep **red roses** (SVG) with layered petal spirals, highlight strokes, dark leaves, red neon glow and ribbon; gentle sway; stacks above envelope on small screens.
- Other interactions: "✨ CELEBRATE 2027 ✨" button, restart/replay, play/pause synthesized Web Audio chimes, real-time clock, responsive nav with mobile menu, smooth scrolling, wishes section with scroll-in animation, footer crediting ANKUR BHAR.
- CSS keyframes for non-canvas animations; Canvas + JS for fireworks/particles. Responsive; all buttons functional.

## Decisions, constraints & rationale

- Static Vite build; `script.js` uses `type="module"`.
- No UI/icon packages; no audio assets — chimes synthesized via Web Audio.
- Envelope/bouquet built with CSS/SVG only, no image assets. Bouquet stacks on mobile.
- Wish card is a fixed-position floating overlay so its reveal never shifts surrounding layout (explicit user requirement).
- Envelope fully disappears after opening rather than staying in place (explicit user requirement).
- Realism and visual richness prioritized: layered SVG petals, multi-type firework engine, glow effects.
- Code commented, organized, beginner-friendly; performance-optimized particle handling.

## Open questions & assumptions

- Envelope vanish timing and wish card floating speed not yet verified by user; may need tuning.
- Red rose bouquet and neon look across screen sizes not yet visually confirmed.
- Fireworks quality and music volume/tone not yet audibly/visually verified in preview.
- Clock uses visitor's local time (assumed acceptable).
- Music starts paused; no stated autoplay preference.