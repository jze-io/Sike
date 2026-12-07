# SIKE – React hero

Vite + React 19 + TypeScript + Tailwind CSS v4.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check (`tsc -b`) and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run oxlint |

## Structure

```
src/
  App.tsx                 App entry – renders the hero screen
  main.tsx                React root (no StrictMode: the intro timeline is one-shot)
  data.ts                 Typed shoe + theme data (12 colourways, 12 palettes)
  components/
    Hero.tsx              Screen composition
    primitives.tsx        Hexagon, FitImage, SVG symbol defs
    panels.tsx            Account block, product panel, giant model name
    stage.tsx             Shoe stack, colourway selector
    bottom.tsx            Description, shipping bar, actions, size guide, toast
  hooks/
    useHero.ts            Hero behaviour: switching, intro, wheel, autoplay,
                          parallax, wishlist, add-to-bag
  lib/
    helpers.ts            Frame units, bbox fit math, name-width scaling
  styles/
    hero.css              Design tokens (@property themes), component styles
public/
  shoes/cut/*.png         Transparent shoe images
```

## Styling notes

Tailwind is set up and handles layout utilities. The hero's frame-based sizes
(`calc(N * var(--u))`) and its animated 15-colour theme system rely on CSS
`@property` custom properties, so those live in `src/styles/hero.css`.
