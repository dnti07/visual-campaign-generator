# Visual Campaign Generator

**[How the code works](CODE_GUIDE.md)** · Follow the design from a React edit to a full-resolution canvas export.

**Version 2 · Art direction** &nbsp; / &nbsp; [Try the studio](https://dnti07.github.io/resume/studio/campaign.html) &nbsp; / &nbsp; [Version 1 · Original application](https://github.com/dnti07/visual-campaign-generator/tree/v1-original)

Compose a poster, social graphic, story or banner in your browser. The sample is fictional. Replace the copy, adjust the artwork and download the exact canvas you preview.

![The light campaign editor with an original vermilion ribbon poster titled Silk in Motion](docs/preview.jpg)

## At the drawing table

- Choose Silk, Eclipse or Relief. Five palettes and a variation control change the curves, orbit or contour lines.
- Enter a brand, headline, supporting line and footer. The type scales to fit each line. Short headlines stay legible at smaller sizes.
- Optionally use your own JPEG, PNG or WebP up to 12 MB and 32 megapixels. The editor centres and crops the image. Adjust zoom or return to a generated composition.
- Select a format and export PNG or JPEG before closing. Work stays in memory. The local editor has no sign-in, upload service or auto-save.

| Format | Export in pixels |
| --- | --- |
| Portrait poster | 1080 × 1350 |
| Square | 1080 × 1080 |
| Story | 1080 × 1920 |
| Landscape banner | 1920 × 1080 |

## Development

Use Node.js 22.18+ or 24.

```sh
npm ci
npm run dev
```

Go to [127.0.0.1:8724](http://127.0.0.1:8724/). Run `npm test` to check the template combinations and crop geometry, `npm run lint` to check TypeScript and `npm run build` followed by `npm start` for a production preview.

[artwork.ts](src/artwork.ts) draws both previews and exports. [Studio.tsx](src/Studio.tsx) handles the controls, local image decoding and downloads. The browser edition bundles its fonts and runs without third-party services.

## Original cloud workflow

[Cloud studio](http://127.0.0.1:8724/?mode=classic) opens the separate V1 workflow. Google sign-in, saved projects and generated imagery require an authorised Firebase project, correctly configured Firestore rules and an appropriate server-side Gemini key. Configure your own project before use. External services may incur fees. Keep the Express server private until you add access controls and rate limiting. No cloud credentials are required to render or export from V2.

By [Mohammad Hammad Faridi](https://github.com/dnti07) · [Software license](LICENSE) · [Font licenses](public/fonts)
