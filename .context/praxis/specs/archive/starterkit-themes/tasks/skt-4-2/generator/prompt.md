# Generator — skt-4-2: Repoint build-icons.mjs to Tabler outline, fix the fill stamp, curate the manifest

You are a generator repointing the SEK icon-sprite build from Font Awesome to Tabler outline icons, fixing the fill-stamp bug that flood-fills outline glyphs, curating the icon manifest to the ~12 the showcase uses, and pinning the new dependency. This is a build-script + `package.json` change — no `.php`, no `.tsx`, no theme work. This template adapts `generator/general.md`.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Why this task exists

Both starter-kit themes (Phases 5, 6) resolve the `icon` field to an SVG via an `icon()` helper reading an external sprite. The sprite is built by `scripts/build-icons.mjs`, which today sources Font Awesome 6 **solid** glyphs and force-stamps `fill="currentColor"` on every `<symbol>`. That stamp is correct for FA's filled paths but **flood-fills outline sets into solid blobs** — it overrides an outline glyph's root `fill="none"` and paints the whole shape. The starter kit wants Tabler outline icons (MIT, 24×24 / 2px stroke, holds up next to bold Bitter display type; the decision is settled in the spec's research §5). So you (a) repoint the source to Tabler outline, (b) fix the fill stamp so outline glyphs render as strokes, (c) curate the manifest to just the showcase icons, and (d) add the pinned dependency.

## Read first

- `scripts/build-icons.mjs` — the svgstore pipeline you edit. Note `FA_DIR` (line ~39, the source SVG dir), the `store.add(..., { symbolAttrs: { fill: 'currentColor' } })` stamp (line ~56), and the header comment block (lines 1–30) documenting the FA sourcing. All three change.
- `playground/src/icons/manifest.json` — the current map of local-name → source basename (`{"arrow-right": "arrow-right-long", "arrow-up": "arrow-up-long", "check": "check"}`). You recurate this.
- `playground/src/components/elements/Icon.astro` — the consumer contract: `<use href="/icons/sprite.svg?v=...#icon-{name}">`, and its COLOUR note ("the symbols fill with currentColor, so an icon inherits the text colour"). Confirm the outline-fix still satisfies `currentColor` inheritance via `stroke`, not `fill`.
- `.context/praxis/specs/starterkit-themes/spec.md` research/§5 findings are echoed in `.context/praxis/research/starterkit-themes-research.md` §5 (the Tabler decision + the svgstore fill-stamp gotcha) — read §5 for the exact fix.

## The four changes

### 1. Add the dependency — pinned

Add `@tabler/icons` to `package.json` `devDependencies` (the icons are a build-time source, like `@fortawesome/fontawesome-free`), **pinned to an exact version** (no `^`/`~` — older Tabler releases embedded a transparent bounding rect; pin a known-good current version so the sprite is reproducible). Install it (`npm install`), so `node_modules/@tabler/icons/` exists for the sprite build and the evaluator.

### 2. Repoint `FA_DIR` to the Tabler outline dir — VERIFY the actual path

The research names Tabler's outline SVGs as `icons/outline/*.svg`, but **Tabler's package layout changed across major versions** (older majors nested `icons/outline/` + `icons/filled/`; some layouts flatten to `icons/*.svg` with a `-filled` suffix). After install, verify the real path before wiring it:

```bash
ls node_modules/@tabler/icons/icons/ | head
ls node_modules/@tabler/icons/icons/outline/ 2>/dev/null | head    # confirm outline dir exists at this version
```

Point the source dir constant (rename `FA_DIR` to something accurate like `TABLER_DIR`, or keep the name and update the value + comment — your call, but do not leave a misleading `FA_DIR` name pointing at Tabler) at the verified outline directory. Do NOT hard-code the research's presumed path without confirming it resolves at the pinned version — a wrong dir throws `[build-icons] icon "x" not found` for every icon.

### 3. Fix the fill stamp — the load-bearing fix

The current `store.add(\`icon-${local}\`, svg, { symbolAttrs: { fill: 'currentColor' } })` flood-fills outline icons. Tabler outline SVGs carry `fill="none"` + `stroke="currentColor"` (or a stroke with no explicit colour) on their root. The fix (per research §5): **do not stamp `fill="currentColor"`**. Instead ensure the symbol renders as a stroke that inherits text colour — preserve `fill="none"` and set `stroke="currentColor"`. Confirm what Tabler's raw SVGs actually carry (open one: `cat node_modules/@tabler/icons/icons/outline/<some>.svg`) and choose the minimal `symbolAttrs` that yields outline rendering:

- If Tabler's SVGs already carry `fill="none"` + `stroke="currentColor"`, drop the `symbolAttrs` fill stamp entirely (or stamp `{ fill: 'none' }`) so the source attrs survive.
- If a glyph relies on `stroke` inheriting `currentColor` from context, stamp `{ fill: 'none', stroke: 'currentColor' }`.

The invariant to satisfy: a built `<symbol id="icon-*">` must NOT carry `fill="currentColor"` on a shape that should be an outline, and must render as strokes when placed in `currentColor` context. Update the header comment's SOURCE/fill paragraphs to describe Tabler outline + the fill-none/stroke-currentColor rationale (the current comment describes FA solid + the fill stamp — it must not lie after your edit).

### 4. Curate the manifest to the showcase icons (~12)

Recurate `playground/src/icons/manifest.json` to the icons the twelve-section showcase actually uses, as a map of local-name → Tabler outline basename. Derive the set from the showcase's `icon`-field usages and shared UI needs:

- `content-hierarchy.md` (`.context/frontend/subjects/wp-component-editor/targets/starterkit/pages/showcase/content-hierarchy.md`) — the `icon` field renders in block 1 (hero eyebrow accent) and block 2 (each feature-highlight row: Design / Build / Care). Pricing (block 6) renders a ticked "what's included" list (check marks); CTAs render directional arrows.
- Keep the local names stable where the showcase/design already implies them (`arrow-right`, `check`), and choose clear local names for the feature-highlight and section-accent icons.
- Target ~12 entries (the spec says "curate to a ~12-icon manifest, only the icons the showcase uses" — not the full Tabler set). For EACH entry, verify the mapped Tabler basename actually exists in the outline dir (`ls node_modules/@tabler/icons/icons/outline/<basename>.svg`) — a manifest entry pointing at a non-existent basename throws at build time.

## Verify by running the build — do not hand-craft the sprite

`schema-generation-invariant` (prescribed): the sprite (`playground/public/icons/sprite.svg`) and the version stamp (`playground/src/generated/icon-version.js`) are SCRIPT-GENERATED and NOT git-tracked — they are regenerated on every `design:icons` run. Never hand-edit or hand-author the sprite to "make it look right"; the only correct way to produce it is to run the generator. After your source edits, run:

```bash
npm run design:icons
```

Confirm it exits 0 and logs `[build-icons] <N> icon(s) from ... → playground/public/icons/sprite.svg`. Then inspect the emitted sprite to confirm the fill fix worked:

```bash
rg -n 'fill="currentColor"' playground/public/icons/sprite.svg   # expect ZERO on outline shapes (the flood-fill is gone)
rg -c '<symbol' playground/public/icons/sprite.svg               # expect ~12, matching the manifest entry count
```

Open the sprite and confirm a symbol renders as strokes (`fill="none"` / `stroke="currentColor"` present), not a filled blob. If it still flood-fills, your `symbolAttrs` fix is incomplete — iterate on the stamp, not on the sprite file.

Because `icon-version.js` stamps `Date.now()` on every run, re-running `design:icons` legitimately changes that one file each time — that is the intended cache-buster, not non-determinism. Do not try to make the version stamp stable.

## Boundaries

You edit `scripts/build-icons.mjs`, `playground/src/icons/manifest.json`, and `package.json` (+ the resulting `package-lock.json` from the install). You MAY commit the regenerated `playground/public/icons/sprite.svg` / `icon-version.js` only if git already tracks them — it does not (they are gitignored/untracked ephemera), so running `design:icons` is for VERIFICATION, not a committed deliverable; do not `git add` them. You do NOT write the `icon()` theme helper (Phases 5/6), do NOT edit `Icon.astro`, do NOT touch any `.php`/`.tsx`/theme file. You do not run `npm run lint` for the verdict (the evaluator does; you may run it to self-check). You do not `git commit`. You do not spawn sub-agents.

Read before writing. `grep` is aliased to `rp`; use the Grep tool or `rg`.

## Process reflection

After implementation, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only). Dependency-free task — `predecessor_reads: none`.

## Output format

Return a summary per `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the Tabler repoint, the fill-stamp fix (name the exact `symbolAttrs` you settled on and why), the curated ~12-icon manifest (list the local→Tabler map), the pinned dependency (name the exact version).
2. **Files changed** — absolute paths: `build-icons.mjs`, `manifest.json`, `package.json`, `package-lock.json`. Note the sprite/version artefacts as regenerated-but-untracked (not committed).
3. **Deviations** — any departure (e.g. the Tabler path differing from the research's presumed `icons/outline/`, or a fill-fix approach other than the two described). "none" if you followed the defaults.
4. **Lessons applied** — `schema-generation-invariant`: state how you verified the fix by RUNNING `design:icons` (with the sprite greps) rather than hand-editing the sprite.
5. **Verification evidence** — the `design:icons` exit code + log line, the `fill="currentColor"` zero-hit grep, and the `<symbol>` count, so the evaluator can replay them.
