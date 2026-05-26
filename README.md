# Alternate Reality

A small web-based media stylizer for creating a rounded rectangular poster-panel effect over an uploaded image or video frame.

## Features

- Upload a local image or video.
- Preview it on a Konva canvas.
- Move and resize one rounded rectangular art panel.
- Stylize only the image crop inside that panel with a modular Canvas 2D filter pipeline.
- Play and scrub uploaded videos while the stylized panel updates from the current frame.
- Apply 16 built-in style presets across poster, duotone, painterly, ink, watercolor, comic, pixel, blueprint, and film families.
- See preset palette swatches before applying a style.
- Work in a three-column editor with styles on the left, canvas in the center, and inspector controls on the right.
- Lock the panel to common aspect ratios: Free, 4:5, 3:4, 9:16, and 1:1.
- Move and size the panel with quick placement buttons.
- Adjust intensity, texture, outline amount, panel size, and advanced filter stages.
- Export the composed result as PNG or export uploaded videos as WebM without editor handles or selection outlines.

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS
- Konva / react-konva
- HTML Canvas 2D pixel processing
- lucide-react icons

## Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Usage

1. Click `Upload Media` and choose an image or video.
2. Drag the dashed rectangle to reposition the art panel.
3. Use the transform handles or the panel controls to resize it.
4. Pick a style preset from the left sidebar.
5. For videos, use the playback strip below the canvas to play/pause or scrub the current frame.
6. Use the floating canvas toolbar for quick layout and aspect ratio changes.
7. Fine-tune panel, filter, and export settings in the right inspector.
8. Click `Export PNG` to download the current canvas composition or current video frame.
9. For videos, click `Export Video` to render the full stylized video as a WebM file.

## Filter Engine

The stylizer is frontend-only and runs through `src/lib/filters/engine.ts`. Presets are full filter configurations with palette mapping, smoothing, posterization, edge blending, texture, halftone, pixelation, dithering, and bloom stages.

Included presets:

- Sunset Poster
- Thermal Purple
- Acid Yellow
- Magenta Print
- Dark Film
- Flat Travel Poster
- Soft Landscape
- Watercolor Wash
- Ink Sketch
- Blue Print
- Comic Pop
- Pixel Retro
- Misty Morning
- Minimal Spring
- Riso Red Blue
- Night Field

## MVP Limits

- One still image or video at a time.
- Video export renders WebM in-browser through `MediaRecorder`; MP4 export is not supported yet.
- One editable panel.
- Export hides editor handles and re-renders the stylized crop for the selected export scale.
- No backend, database, authentication, AI generation, or WebGL shader pipeline.

## Agent Notes

Agent context and implementation diary files live under `.agents/`. That folder is intentionally ignored by git.
