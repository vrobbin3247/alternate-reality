# Alternate Reality

A small web-based image stylizer for creating a rounded rectangular poster-panel effect over an uploaded image.

## Features

- Upload a local image.
- Preview it on a Konva canvas.
- Move and resize one rounded rectangular art panel.
- Stylize only the image crop inside that panel.
- Apply five built-in style presets.
- See preset palette swatches before applying a style.
- Work in a three-column editor with styles on the left, canvas in the center, and inspector controls on the right.
- Lock the panel to common aspect ratios: Free, 4:5, 3:4, 9:16, and 1:1.
- Move and size the panel with quick placement buttons.
- Adjust posterization, grain, contrast, saturation, blur, opacity, panel size, and corner radius.
- Export the composed result at Original, 2x, or 4x scale without editor handles or selection outlines.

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

1. Click `Upload` and choose an image.
2. Drag the dashed rectangle to reposition the art panel.
3. Use the transform handles or the panel controls to resize it.
4. Pick a style preset from the left sidebar.
5. Use the floating canvas toolbar for quick layout and aspect ratio changes.
6. Fine-tune panel, filter, and export settings in the right inspector.
7. Click `Export PNG` to download the current canvas composition.

## MVP Limits

- One image at a time.
- One editable panel.
- Export uses the visible canvas composition at high pixel ratio.
- No backend, database, authentication, AI generation, or WebGL shader pipeline.

## Agent Notes

Agent context and implementation diary files live under `.agents/`. That folder is intentionally ignored by git.
