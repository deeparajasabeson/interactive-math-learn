# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

MathPlay: a single-page Angular 22 site where students learn maths concepts through interactive animations. The theme is black and yellow.

## Commands

Needs Node 22.22.3+ or 24.15+.

```bash
npm install
npm start                      # dev server on http://localhost:4200
npm run build                  # production build into dist/
npm test -- --watch=false      # Vitest through `ng test`
npm test -- --watch=false --include src/app/math.spec.ts   # one file
npm test -- --watch=false --filter "biased coin"           # tests matching a name
npx prettier --write "src/**/*.{ts,html,scss}"
```

No linter is configured. Run tests through `ng test`, not `vitest` directly: the Angular builder supplies the configuration and test globals.

## Architecture

There is no router, backend or shared state. `App` (`src/app/app.ts`) is the landing page: it renders the hero and stacks one self-contained component per lab from `src/app/labs/`. Navigation is by `#id` anchors.

Adding a lab touches several places:

- the component in `src/app/labs/`, whose root is `<section class="lab" id="…">`
- `App`'s `imports`, `app.html`, and the `labs` array in `app.ts`, which drives both the nav and the hero cards (`id` must match the section)
- the list of ids checked in `labs/labs.spec.ts`

Each lab holds its state in signals, derives its SVG geometry with `computed`, and runs its own `requestAnimationFrame` loop, cancelled through `DestroyRef`.

### Styling

The layout all labs share (`.lab`, `.lab-body`, `.stage`, `.controls`, `.readout`, `.challenge`, `.button`) and the colour variables are global, in `src/styles.scss`. Component styles hold only what is specific to one lab, which also keeps them within the `anyComponentStyle` budget in `angular.json` (4 kB warning, 8 kB error). Use the CSS variables rather than literal colours.

### Testability and motion

- Pure maths lives in `src/app/math.ts`, apart from the components.
- Randomness is injected through the `RANDOM` token (`labs/galton.ts`) so tests can fix outcomes.
- Animations triggered by an action check `prefersReducedMotion()` and jump to the result. Tests use this by stubbing `matchMedia` to skip the animation.
