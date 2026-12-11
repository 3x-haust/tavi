# Tavi web

The Tavi page at https://axolotl.zip/tavi. It is not a site of its own: the [axolotl](https://github.com/3x-haust/axolotl) site pulls this folder at build time and mounts it at `mount`.

## Contract

- `project.json`: name, mount path, colours, icons, the card on the company page, and the page's title, description and share image (ko, en).
- `src/index.tsx`: exports `routes`, a map from the path under the mount (`""` for the first page) to a React component.
- `public/`: files served at `/projects/tavi/` (icons, share image, card shots).
- Code imports shared pieces only from `@axolotl/kit`. React, styled-components and motion come from the axolotl site.
- Tavi's own design tokens are in `src/design.ts`.

## Working on it

Keep `tavi` and `axolotl` side by side (`~/Personal/tavi`, `~/Personal/axolotl`). `npm run dev` in axolotl links this folder, so edits here show up live at http://localhost:4180/tavi.

- `site/scripts/frames.sh`: types the headline (`hero`) and the demo sentences into the real `TaviCore` engine and writes what it showed after every key to `src/frames.json`. The headline and the typing demo on the page play these frames, so rerun it after engine changes.
- `node site/scripts/share-images.mjs`: redraws `public/icon.svg`, the PNG icons, `public/og/home.png` and the card shots.

A push to `main` that touches `site/` runs `.github/workflows/site.yml`. It writes this commit into axolotl's `projects.json`, and that commit deploys axolotl.zip.
