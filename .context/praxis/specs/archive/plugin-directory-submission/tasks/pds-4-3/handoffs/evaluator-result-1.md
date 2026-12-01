# Evaluator Result: pds-4-3

## For the maker

The assets are mechanically sound. The rasteriser is byte-reproducible (three runs, identical hashes), the four PNGs are exactly 128x128, 256x256, 772x250 and 1544x500, both gates fire (dimension gate and `--check` exits 1 and 2) with no stray writes, and the docs addendum is wired with all four docs gates green. Brand hard rules met: every SVG colour maps to a token, no amber/orange/tertiary, green is used only as identity (icon ground, banner identity tile), the wordmark is Bitter 600 with -0.025em tracking in both icon candidates and the banner, the banner body line is Manrope, and the banner's lower-left third is empty. I viewed the 128 px icon at 1:1: "SEK" reads cleanly. Artwork taste is yours to judge. Things to weigh at the gate (not defects): screenshot-1 shows an empty Backdrop Image field (generator coordination note 1, a product defect in the demo importer vs ImageField); screenshots 2, 4 and the docs shot carry the dev-only Bedrock notice (an amber stripe from WordPress UI, not from the artwork); screenshot-3's site title carries an em dash because it is the site's own name; screenshot-4 shows type-labelled collapsed cards, "Block Padding" and "Add a section" product strings.

status:
  typecheck: not-applicable
  lint: passed
  test: not-applicable
  build: not-applicable
  browser: passed   # capture evidence verified, not re-run (lesson capture-evidence-verified-not-re-run-for-asset-gates)
  overall: passed

verdict: pass
iteration: 1

## Phase 0 tree hash list (verbatim, for revise-round comparison)

```
c0640ca53b25781d9784d8d31772771712090cb2301315b653c0edd53db4242e  wporg-assets/banner-1544x500.png
f3930126f1d714b6df7cfdffc6711bbd98c95573672381ee8a9517c7454fe712  wporg-assets/banner-772x250.png
f12111d0d29370ce8740188008eee5e3acc9aec61eb4b4c49eb8bee3d0184a05  wporg-assets/icon-128x128.png
fea9b4f7028e912175ed5df31f8172d8b4a4d68a894049953cfa067c5faa2815  wporg-assets/icon-256x256.png
23ed1e515d9a6265b50e36c0e56bc7ae33cdfef56721f3cde1984b340c3224c8  wporg-assets/README.md
9ef1c39194e380b4bc27fb545ffe8540a023910573dd48d79a2f6617bcb8ecd7  wporg-assets/screenshot-1.png
8534cd5233a73796f9b1edb5d06a45f97bc630a3a6f30fb274e66197e07a1e67  wporg-assets/screenshot-2.png
d25696745710c94172b1cb2f60acb18c5b565f3a32a8e014ba83bb04fd563c4c  wporg-assets/screenshot-3.png
2ed3649de0622ca2a6911189403f2d5b7d3d213c8fefedb1bec258a62043b5aa  wporg-assets/screenshot-4.png
ad14c2bdef34b659c74693d07a2dc610a1ff3fabac49030687fb3f74d21b991d  wporg-assets/source/banner.svg
ef2b9a711fb02f1e5823b34da1b7450e0fc76793b7d733a8b41006e24916d4a7  wporg-assets/source/fonts/Bitter-Variable.ttf
3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6  wporg-assets/source/fonts/Manrope-Variable.ttf
e2fb92a39ce799c8021882ce9175b5e331732bd6003b00a4c9ebba96839778c2  wporg-assets/source/fonts/OFL.txt
c119d3c74c14af3cad70510513dd03b639f05ed1d7ba614115f1ecedc640ea3b  wporg-assets/source/icon-alternative-256.png
c233c9b8cee29bd706311ef1ac737cfe3ffecf03d63845e758e28f95ffb4228a  wporg-assets/source/icon-alternative.svg
202f7adb2d5b6c80b7104f7a6d207aabd61eb5f5093d84a920f169d9b94227d1  wporg-assets/source/icon.svg
```

## Phase 1

- `npm run lint` exit 0; `node --check scripts/build-wporg-assets.mjs` exit 0; `isPathIgnored` printed `false`.
- docs-site (from docs-site/): `npm run build` exit 0 (34 pages); `npm test` exit 0 (101 tests per generator, 3 files); `npm run type-check` exit 0 (0 errors); `npm run check:field-reference` exit 0 ("up to date (43 fragment(s))"). Root type-check/test/build not-applicable.
- `npm run check:wporg-assets` exit 0: `fresh: 4 PNG(s) match a fresh render byte for byte.`

## Phase T

- T1: `npm run build:wporg-assets` run twice, exit 0 each. Hashes identical to Phase 0 and to each other:
```
c0640ca53b25781d9784d8d31772771712090cb2301315b653c0edd53db4242e  wporg-assets/banner-1544x500.png
f12111d0d29370ce8740188008eee5e3acc9aec61eb4b4c49eb8bee3d0184a05  wporg-assets/icon-128x128.png
f3930126f1d714b6df7cfdffc6711bbd98c95573672381ee8a9517c7454fe712  wporg-assets/banner-772x250.png
fea9b4f7028e912175ed5df31f8172d8b4a4d68a894049953cfa067c5faa2815  wporg-assets/icon-256x256.png
```
- T2 (my own case: non-square icon, viewBox `0 0 256 200` for a 256x256 output): `THREW: [build-wporg-assets] <scratch>/bad-icon.svg: viewBox 256x200 does not match the aspect of icon-256x256.png (256x256)`; out dir held 0 entries.
- T3: flipped one IDAT byte of banner-772x250.png. `check:wporg-assets` exit 1: `STALE: .../wporg-assets/banner-772x250.png` + `1 file(s) differ...`. Tree diff vs Phase 0 showed only that file (6d018cdb... vs f3930126...). Restored from backup, check exit 0. Moved Bitter-Variable.ttf aside: exit 2, `CHECK COULD NOT RUN: [build-wporg-assets] bundled font missing: .../Bitter-Variable.ttf`, no stack trace; restored, exit 0. Final tree hash identical to Phase 0 (TREE-IDENTICAL).
- T4: `file`: icon-128x128 128 x 128, icon-256x256 256 x 256, banner-772x250 772 x 250, banner-1544x500 1544 x 500 (RGBA); screenshots 1062x1578, 1440x900, 1440x1725, 1382x1934 (RGB). `cmp` of all three fonts vs marketing-site/scripts/og-source/fonts: exit 0. SVG sweep for `<image`, `href=`, `@import`: no hits (exit 1). SOURCES is an explicit four-row table (script lines 74-79). `--check` renders into `mkdtempSync` and `rmSync`s it in `finally`. Subprocess sweep hits only the header comment (lines 57-58).
- T5: scope matches Boundaries. Root: ` M commands.json`, ` M package-lock.json`, ` M package.json` (two scripts + sharp ^0.35.5), `?? scripts/build-wporg-assets.mjs`, `?? wporg-assets/`, plus this task's handoffs (status identical to Phase 0). docs-site: ` M manifest.yaml`, ` M getting-started/demo-sections.mdx`, `?? first-run-install-confirmation.png`. Plugin source and readme untouched (`git status -- site` empty). lockdiff: 53 lines, all `sharp`, `@img/*` or nested astro copies, plus `@emnapi/runtime 1.11.1 -> 1.11.3`, which the generator justified as a sharp dependency (`@img/sharp-wasm32@0.35.5` needs `^1.11.3`); accepted. Matches the generator's pasted output.

## Phase B

| N | readme line | file | bytes | dims | shows caption |
|---|---|---|---|---|---|
| 1 | demo page in SEK editor, hero + feature highlights left, preview right | screenshot-1.png | 480444 | 1062x1578 | yes (Hero expanded, Feature Highlights collapsed, preview right); Backdrop Image field empty |
| 2 | install confirmation lists every file | screenshot-2.png | 71273 | 1440x900 | yes |
| 3 | demo page front end, classic theme | screenshot-3.png | 402435 | 1440x1725 | yes (logged out, no admin bar) |
| 4 | config editor on hero section | screenshot-4.png | 90205 | 1382x1934 | yes |

Two-way reconcile: lines 1-4 in `site/web/app/plugins/section-editor-kit/readme.txt` (lines 102-105) vs screenshot-1..4, no orphans, no gaps. Determinism (`set media reduced-motion`, fixed viewports, absolute paths, `--full` before path, crop boxes) recorded in the generator handoff. State restored, verified independently on the free stack: active theme `starterkit-classic`; `twentytwentyone` absent from `wp theme list` and container; `sek_starter_install` ABSENT, `sek_starter_demo_version` and `sek_starter_demo_page_id` ABSENT; `sek_demo_content_version`=1, `sek_demo_content_page_id`=4; `_sek_demo_content` `1=16`; pages=10, attachments=12, max ID 42; all equal to the recorded "before"; `git status -- site/web/app/themes` empty. No secrets visible (admin bar "admin" only).

## Phase D

- Manifest record has id, description, source.{url,viewport,selector,reducedMotion:true}, path, consumedBy `[getting-started/demo-sections]`; same key set as siblings; file exists (760x456); header has a dated pds-4-3 provenance paragraph.
- Whole-manifest reconcile (own script): records=30, embedding pages=17, embeds=39, problems=0, both directions.
- Built HTML: `what-the-install-writes` at offset 37269, the `<img src="/_astro/first-run-install-confirmation.iXxmMBVn_Z279t8N.webp" ...>` at 38268, next section at 40878; it sits after the opening paragraph and before the file table.
- Docs PNG viewed: the "Install demo sections" confirmation screen before Confirm.
- Voice: `rg -c '—'` on the mdx is 0 now and at HEAD; alt text has no banned term.

## Colour-to-token table

| value | token (present in tokens.generated.css) | use |
|---|---|---|
| #486455 | primary | icon ground, banner identity tile |
| #FFFFFF | on-primary | wordmark on green |
| #F4F0E9 | surface | banner field, alt icon ground |
| #1C1C18 | on-surface | banner title, alt wordmark |
| #4C463B | on-surface-variant | Manrope body line |
| #7D7669, #CEC5B6, #EBE1D2 | outline, outline-variant, surface-variant | neutral diagram |

No amber, orange, tertiary, gradient, named or rgb colours. Wordmark: Bitter 600, letter-spacing -2.3/-1.5/-1.6 at sizes 92/60/64 (= -0.025em), matching SiteHeader.astro (`font-semibold tracking-tight`). Banner body Manrope 400. Banner lower-left third empty (viewed).

## Phase 3

Script mirrors build-og-images.mjs: `configureFonts()` precedes the dynamic `import('sharp')`, bundled fonts only, generic serif/sans-serif remapped; header contract matches behaviour; entry guard uses `pathToFileURL`; failures exit with named messages; exit codes 0/1/2 as documented. wporg-assets/README.md correct (only top-level PNGs to SVN, not source/ or alternative files; fonts provenance and refresh). commands.json carries both tokens and an accurate note. Three generator claims spot-checked and confirmed: idempotent hashes, exit-2 message, lockfile classification. The visual-approval block paths all exist.

## Findings

None blocking. Observations for the maker/Phase 4 review: (1) screenshot-1 empty Backdrop Image field (product defect, DemoImporter bare ID vs ImageField object; retake screenshot-1 after the fix); (2) Bedrock dev notice in screenshots 2, 4 and the docs shot; (3) "Block Padding" and "Add a section" strings visible in screenshots 1 and 4. Deviation D1 (crops of --full captures) is reasonable and recorded.

verdict: pass
