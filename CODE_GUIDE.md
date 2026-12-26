# Visual Campaign Generator · How does the preview become a poster?

Choose **Poster**, enter a headline and download a PNG from the [studio](https://dnti07.github.io/resume/studio/campaign.html). The preview can fit on a phone while the file remains 1,080 × 1,350 pixels. The browser can show a canvas at a smaller size than its underlying bitmap.

## Where the drawing lives

| Source | What to read |
| --- | --- |
| [src/main.tsx](src/main.tsx#L5) | Select the current studio or the classic app. The local editor loads independently of the older server-backed workflow. |
| [src/artwork.ts · Artwork](src/artwork.ts#L30) | A design is a small record of four text fields, a theme, motif, size, variation and zoom. Read the initial design directly below the type. |
| [src/Studio.tsx · Studio](src/Studio.tsx#L14) | React stores the design, optional image and chosen file format. The canvas reference gives the drawing code a real surface. |
| [ribbons](src/artwork.ts#L55), [eclipse](src/artwork.ts#L94) and [relief](src/artwork.ts#L124) | Three drawing routines turn the palette and variation into paths and gradients. Look at how each saves and restores the drawing state. |
| [text](src/artwork.ts#L158) and [draw](src/artwork.ts#L177) | Measure copy, choose a fitting font size, paint the background or image and position the frame and labels. |
| [upload](src/Studio.tsx#L50) and [save](src/Studio.tsx#L75) | Decode an optional local file, redraw at the requested size and turn the canvas into a downloadable binary object. |
| [tests/artwork.test.mjs](tests/artwork.test.mjs) | A recording canvas checks sizes, labels and image geometry without needing a browser screenshot. |

## Follow a single edit

```mermaid
flowchart TD
  A[Change headline or format] --> B[Update artwork state]
  B --> C[Schedule the next frame]
  C --> D{Photo selected?}
  D -->|Yes| E[Cover and crop]
  D -->|No| F[Draw the motif]
  E --> G[Fit the type and frame]
  F --> G
  G --> H[Preview the canvas]
  I[Save] --> J[Redraw current state and encode file]
```

The [effect](src/Studio.tsx#L43) schedules `draw` with `requestAnimationFrame`, then cancels an obsolete request if another edit arrives. Saving calls `draw` again before `toBlob`. A fast click on Save uses the latest state even if a preview frame is pending.

## Why a photograph gets cropped

The central calculation in [draw](src/artwork.ts#L194) is equivalent to this at 100% zoom.

```ts
const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight)
```

For a **400 × 200** photograph in a **1,080 × 1,350** poster, the width ratio is 2.7 and the height ratio is 6.75. Choosing 6.75 makes the image 2,700 × 1,350. Centering puts its left edge at −810 pixels, cropping 810 pixels from each side while keeping the original proportions. The file picker accepts PNG, JPEG or WebP within its size and decoded-pixel limits.

The local V2 editor draws procedurally and does not require a generation service. The earlier [App.tsx](src/App.tsx) and [server.ts](server.ts) are separate. A browser preview can use fallback fonts if the requested fonts cannot load.

## Check a new format

With Node.js 22.18+ or 24, run `npm ci`, `npm test` and `npm run dev`. [The format table](src/artwork.ts#L2) drives the controls and tests. The suite crosses four formats, three motifs and five palettes, then checks a wide photo. Visually inspect a long title at phone width and the downloaded pixels as well. Capturing canvas calls cannot judge readability.
