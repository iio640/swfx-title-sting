# SWFX title sting

A 12 second, 1920x1080 Remotion title sting in the SWFX 1978 movie style: a warping starfield, a logo smash-zoom with streak trails and a glint, then the name SWFX and the line THE 1978 FILM.

Built by SWFX with Grok Bot.

## Setup

You need Node.js 18+.

```bash
npm install
npx remotion studio src/index.ts
```

Render:

```bash
npm run render
```

Preview a mid-sting frame:

```bash
npm run still
```

## Customise

Edit `src/TitleSting.tsx`. The main knobs are the logo file, the two text lines, timing (the composition is 12 seconds at 30 fps), and colour. Fonts are loaded from `public/fonts/`.

To use your own logo, replace `public/logo_placeholder.png` (or change the filename in `TitleSting.tsx`) and update `LOGO_ASPECT` to height divided by width.

## Assets

Included: one grain tile, Archivo Black and Oswald (SIL OFL), and a generic SWFX placeholder badge.

Not included: the production chrome 1978 Superman shield. That trademarked logo was replaced with the placeholder so this repository can be public.

## Tech stack

Remotion 4, React, TypeScript.

## License

MIT for the code. Fonts are under the SIL Open Font License (see `public/fonts/OFL.txt`).
