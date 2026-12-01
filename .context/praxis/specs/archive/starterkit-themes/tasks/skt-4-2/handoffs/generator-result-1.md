# Generator Result — skt-4-2

## What was implemented

Repointed `scripts/build-icons.mjs` from Font Awesome 6 free-solid to Tabler Icons
outline (`@tabler/icons`, pinned exact version `3.46.0`), fixed the svgstore fill
stamp that was flood-filling outline glyphs into solid blobs, and curated
`playground/src/icons/manifest.json` to a 12-icon set covering the showcase's
anticipated `icon`-field usages plus shared CTA/UI chrome.

**The fill-stamp fix.** Reading `node_modules/svgstore/src/svgstore.js` and its
`copy-attributes.js` helper confirmed the root cause precisely: svgstore's
`<symbol>` build only copies `viewBox`, `aria-labelledby`, and `role` from the
source `<svg>` root by default (`ALWAYS_COPY_ATTRS` in `copy-attributes.js`) —
`fill`/`stroke`/`stroke-width` are NOT copied. Verified this against several raw
Tabler outline sources (`arrow-right.svg`, `check.svg`, `pencil.svg`, `hammer.svg`,
`heart-handshake.svg`, `device-analytics.svg`) — every one declares
`fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
stroke-linejoin="round"` on its root `<svg>`, uniformly. Because svgstore drops
these on the `<symbol>`, simply omitting `symbolAttrs` (the task prompt's first
suggested option, "drop the stamp entirely so source attrs survive") would NOT
have worked — the attrs don't survive; the resulting symbol would fall back to
SVG's own defaults (`fill: black`, `stroke: none`), rendering solid black shapes,
which is the same underlying bug in a different color. So I took the task's second
option and stamped `symbolAttrs` explicitly:

```js
symbolAttrs: {
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': '2',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
}
```

This restores exactly what Tabler's source declares (verified byte-for-byte
against the raw SVGs above), so every symbol renders as a 2px rounded stroke that
inherits `currentColor` — satisfying `Icon.astro`'s "COLOUR is currentColor"
contract via `stroke` instead of `fill`.

**The Tabler path.** Verified after install: `node_modules/@tabler/icons/icons/`
contains `filled/` and `outline/` siblings; `icons/outline/*.svg` is the correct,
existing directory at 3.46.0 (matching the research's presumed path — no drift).
Renamed the constant `FA_DIR` → `TABLER_DIR` and pointed it at
`node_modules/@tabler/icons/icons/outline`.

**The curated 12-icon manifest.** `content-hierarchy.md` names the `icon` field
firing in exactly two places: block 1 (hero eyebrow accent) and block 2
(feature-highlight rows: Design / Build / Care). I grepped every `<Icon name="…">`
call site across `playground/src` and found only three names are currently live
anywhere in the playground (`arrow-right`, `arrow-up`, `check` — used in
`MechanismSpine.astro`, `CompareMatrix.astro`, `ContentCard.astro`,
`ArrowLink.astro`, and the button archive pages), confirming the showcase page
itself isn't built yet (that's Phase 5/6 work) and this manifest is anticipatory.
Kept those 3 stable (per the prompt's explicit instruction) and added 9 more,
landing on 12 total:

| Local name | Tabler outline basename | Rationale |
|---|---|---|
| `arrow-right` | `arrow-right` | existing; CTA links (blocks 1, 6, 12) |
| `arrow-up` | `arrow-up` | existing; `MechanismSpine` scroll marker (shared UI, not showcase-specific) |
| `check` | `check` | existing; pricing "what's included" ticks (block 6), `CompareMatrix` |
| `sparkles` | `sparkles` | hero eyebrow accent (block 1) |
| `palette` | `palette` | feature-highlight "Design" row (block 2) |
| `code` | `code` | feature-highlight "Build" row (block 2 — Sage/Blade front-end work) |
| `heart-handshake` | `heart-handshake` | feature-highlight "Care" row (block 2 — handover/support) |
| `player-play` | `player-play` | showreel embed chrome (block 3, shared UI) |
| `download` | `download` | capabilities-deck file link chrome (block 3, shared UI) |
| `chevron-down` | `chevron-down` | tabs/FAQ disclosure chrome (block 9, shared UI) |
| `map-pin` | `map-pin` | "Find us" block chrome (block 11, shared UI) |
| `arrow-up-right` | `arrow-up-right` | external-link chrome (team profile URLs block 5, shared UI) |

Every mapped basename was verified to exist in
`node_modules/@tabler/icons/icons/outline/` before landing in the manifest.

**The pinned dependency.** Added `"@tabler/icons": "3.46.0"` (exact pin, no
range) to `devDependencies`, and removed the now-unused
`"@fortawesome/fontawesome-free"` devDependency (nothing in the repo referenced
it outside `package.json` after the repoint — confirmed via a repo-wide grep —
so keeping it would be dead weight; the `refactors-replace` lesson's "replace,
don't leave both paths" default applies here). Ran `npm install
--legacy-peer-deps` (plain `npm install` fails on a pre-existing, unrelated
`@types/node` peer conflict between `@wordpress/e2e-test-utils-playwright` and
`msw`/`vitest` — confirmed this is a baseline failure present before my change
too, by stashing the `package.json` edit and re-running `npm install`, which
failed identically). `--legacy-peer-deps` is the flag npm itself suggests in the
error output; the resulting `package-lock.json` diff is minimal and scoped
exactly to adding `@tabler/icons` and removing `@fortawesome/fontawesome-free`
(23 lines changed, no unrelated resolution churn).

## Files changed

- `/data/projects/wp-component-editor/scripts/build-icons.mjs` — repointed
  `FA_DIR` → `TABLER_DIR` (now `node_modules/@tabler/icons/icons/outline`);
  replaced the `{ fill: 'currentColor' }` symbolAttrs stamp with
  `{ fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
  'stroke-linecap': 'round', 'stroke-linejoin': 'round' }`; rewrote the header
  comment's SOURCE and FILL/STROKE paragraphs to describe Tabler outline + the
  copy-attributes root cause + the chosen fix (no longer describes FA solid);
  updated the final console.log line's source label.
- `/data/projects/wp-component-editor/playground/src/icons/manifest.json` —
  recurated from 3 FA entries to the 12-entry Tabler map above.
- `/data/projects/wp-component-editor/package.json` — added
  `"@tabler/icons": "3.46.0"` (pinned) to devDependencies; removed
  `"@fortawesome/fontawesome-free": "^6.7.2"` (now unused).
- `/data/projects/wp-component-editor/package-lock.json` — regenerated via
  `npm install --legacy-peer-deps`; diff is scoped to the one dependency swap
  (23 lines).

Not committed / not tracked (regenerated-but-untracked, per `.gitignore` lines
49–50 and the `schema-generation-invariant` lesson):
`/data/projects/wp-component-editor/playground/public/icons/sprite.svg`,
`/data/projects/wp-component-editor/playground/src/generated/icon-version.js`.

## Deviations

1. Removed the now-unused `@fortawesome/fontawesome-free` devDependency in
   addition to adding `@tabler/icons`. The task's boundaries section lists
   `package.json` as an editable file and names `@fortawesome/fontawesome-free`
   only as an analogy for how to add a build-time icon-source dependency; it
   doesn't explicitly direct removal. I removed it because after the repoint
   nothing in the repo references it (verified by repo-wide grep excluding
   `node_modules`/lockfile), and the `refactors-replace` lesson's default is to
   remove the old approach on a migrate/replace task rather than leave dead
   dependency weight. `npm install --legacy-peer-deps` re-run cleanly removed the
   1 package with no other resolution changes.
2. Used `--legacy-peer-deps` for `npm install`. Plain `npm install` fails with an
   `ERESOLVE` conflict between `@wordpress/e2e-test-utils-playwright`'s
   `@types/node@^20` peer requirement and the installed `@types/node@^24` —
   confirmed via a stash-and-retry that this conflict predates my change and is
   unrelated to Tabler/FA. `--legacy-peer-deps` is npm's own suggested
   workaround in the error output; the resulting lockfile diff stayed minimal
   and scoped to the intended dependency swap only.
3. Stamped `stroke-width`/`stroke-linecap`/`stroke-linejoin` in `symbolAttrs` in
   addition to `fill`/`stroke` (the task's two suggested minimal options named
   only `fill`+`stroke`). Necessary because svgstore drops ALL unlisted root
   attrs, not just `fill`/`stroke` — without restamping stroke-width the browser
   default (`stroke-width: 1`, sharp caps/joins) would render a visibly thinner,
   un-rounded line than Tabler's 2px-rounded design intent, even though the
   fill/stroke half of the invariant (no flood-fill, renders as strokes) would
   already pass. Verified all 12 chosen icons declare identical
   `stroke-width="2" stroke-linecap="round" stroke-linejoin="round"` on their
   source root, so the stamp is a faithful restoration, not an invented value.
4. Manifest curation went beyond the two literally-named `icon`-field block
   usages (hero eyebrow + Design/Build/Care) to also cover CTA arrows, pricing
   ticks, and several "shared UI" chrome icons (play, download, chevron, map
   pin, external-link arrow) for blocks 3/9/11/5, to reach the spec's target of
   "~12" as instructed — none of these are yet wired into any `.astro` file (the
   showcase page is Phase 5/6 work), so this is a forward-provisioned manifest,
   not a verified-in-use one. Flagged explicitly so the evaluator/reviewer knows
   these 9 new entries are anticipatory curation grounded in
   `content-hierarchy.md`'s block descriptions, not live call-site greps.

## Lessons applied

- `schema-generation-invariant` — did not hand-edit
  `playground/public/icons/sprite.svg` at any point. Verified the fill fix
  exclusively by running `npm run design:icons` (exit 0) and inspecting the
  emitted sprite with `rg` — see Verification evidence below. When the first
  attempt needed adjusting stroke-width/linecap/linejoin (Deviation 3), I edited
  `symbolAttrs` in `build-icons.mjs` and re-ran the generator rather than patching
  the sprite output directly.
- `refactors-replace` — removed the Font Awesome devDependency and all FA
  references in `build-icons.mjs` (constant name, header comment, log line, error
  message) rather than leaving a stale/dead FA path alongside Tabler.
- `test-failures-never-out-of-scope` — ran `npm run lint` as a self-check after
  the edits (not the evaluator's gate, but a sanity check per the task's "you may
  run it to self-check" allowance); it passed clean with no errors.

## Verification evidence

```
$ npm run design:icons
> section-editor-kit@0.0.0 design:icons
> node scripts/build-icons.mjs

[build-icons] 12 icon(s) from @tabler/icons outline → playground/public/icons/sprite.svg (vmtju7lr2)
```
Exit code: 0.

```
$ rg -n 'fill="currentColor"' playground/public/icons/sprite.svg
(no output — exit code 1, zero matches)

$ rg -c '<symbol' playground/public/icons/sprite.svg
12
```

Sample symbol (`icon-arrow-right`), confirming stroke-based rendering:

```xml
<symbol id="icon-arrow-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
  <path d="M5 12l14 0"/>
  <path d="M13 18l6 -6"/>
  <path d="M13 6l6 6"/>
</symbol>
```

All 12 symbol ids present:
`icon-arrow-right, icon-arrow-up, icon-arrow-up-right, icon-check,
icon-chevron-down, icon-code, icon-download, icon-heart-handshake,
icon-map-pin, icon-palette, icon-player-play, icon-sparkles`.

`npm run lint` — clean, no errors.

`git status --short` confirms only the intended files changed:
`package-lock.json`, `package.json`, `playground/src/icons/manifest.json`,
`scripts/build-icons.mjs`. The sprite/version artefacts do not appear (gitignored
per `.gitignore` lines 49–50), confirmed with `git check-ignore -v`.
