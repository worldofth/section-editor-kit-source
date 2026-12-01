# WordPress.org directory assets (free plugin)

This directory holds the artwork and screenshots for the free plugin's
WordPress.org listing. They go to the plugin's SVN `/assets/` directory, a
top-level sibling of `trunk/` and `tags/`. They never ship in the plugin ZIP,
which is why this directory sits at the repo root, outside
`site/web/app/plugins/section-editor-kit/`.

## What goes to SVN `/assets/`

Only the PNG files at the top level of this directory, copied flat:

| File | Size | Produced by |
|---|---|---|
| `icon-128x128.png` | 128 x 128 | `npm run build:wporg-assets` from `source/icon.svg` |
| `icon-256x256.png` | 256 x 256 | `npm run build:wporg-assets` from `source/icon.svg` |
| `banner-772x250.png` | 772 x 250 | `npm run build:wporg-assets` from `source/banner.svg` |
| `banner-1544x500.png` | 1544 x 500 | `npm run build:wporg-assets` from `source/banner.svg` |
| `screenshot-1.png` to `screenshot-4.png` | captured | captured from the live free site (pds-4-3); each number matches a line in the readme's `== Screenshots ==` section |

Nothing under `source/` goes to SVN. No `icon.svg` is shipped: wp.org would
render a text-based SVG icon in the viewer's fonts, not Bitter, and PNG icons
are enough on their own.

## `source/`

- `icon.svg` (256 x 256 viewBox) and `banner.svg` (1544 x 500 viewBox): the
  hand-authored sources the build reads.
- `fonts/`: `Bitter-Variable.ttf`, `Manrope-Variable.ttf` and `OFL.txt`.

## Regenerating the icon and banner

The four icon and banner PNGs are generated. Never edit them by hand: edit the
SVG source, then run

```
npm run build:wporg-assets
```

and commit the source and the PNGs together. `npm run check:wporg-assets`
renders into a temporary directory and compares bytes with the committed PNGs.
It exits 0 when they are fresh, 1 when any is stale (each stale file is named),
and 2 when the check cannot run. It never writes here. A sharp or libvips
upgrade can change the PNG bytes; the check then reports them as stale, and the
fix is to run the build again.

The screenshots are not generated and the check does not cover them. To retake
one, capture it again from the free site under the same conditions (see the
pds-4-3 generator handoff for the procedure).

## Fonts

The SVGs name `Bitter` and `Manrope` by family. The build points fontconfig at
`source/fonts/` and nowhere else, so the output never depends on the fonts
installed on the machine.

The canonical copy of these fonts is `marketing-site/scripts/og-source/fonts/`
in the nested marketing-site repo. The files here are byte-identical copies of
it. To refresh them:

1. Copy the three files again with `cp` from
   `marketing-site/scripts/og-source/fonts/` into `source/fonts/`.
2. Confirm each with `cmp` (no output).
3. Run `npm run build:wporg-assets` and commit the fonts and any PNGs that
   changed.
