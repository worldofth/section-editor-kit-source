# ffr-2-2 — Live composition-model road-test evidence

This is the verbatim road-test record for ffr-2-2: proving, live in the Astro playground, that a
re-pointable named slot swaps which child variant renders (A6) and that restyling a referenced child
propagates to its parent by reference with no separate "move it back up" step (A2). All captures were
taken with `agent-browser` against the BUILT `dist/` output served by `astro preview` on port 5173, per
the build-then-serve discipline. The throwaway example has since been removed (see Cleanup); the
screenshots below and this file are the durable evidence.

## The example's shape

Three altitudes, all under obviously-temporary paths:

- **Element** (two variants, leaf components, no slots):
  - `playground/src/components/_ffr-2-2/ButtonVariantA.astro` — `bg-primary` (green, `--sek-color-primary`) button, label "Element variant A".
  - `playground/src/components/_ffr-2-2/ButtonVariantB.astro` — `bg-secondary` (purple, `--sek-color-secondary`) button, label "Element variant B".
- **Section**: `playground/src/components/_ffr-2-2/CtaSection.astro` — chrome wrapper exposing a **named**
  slot, `<slot name="cta-button" />`. This is the first named/re-pointable slot in the live playground —
  `PlaceholderCard.astro` carries only a single default (unnamed) `<slot />`.
- **Page**: `playground/src/pages/ffr-2-2-example/demo-page/demo-variant.astro` — imports `playground.css`
  and `CtaSection` in frontmatter (mirroring `placeholder-variant.astro`'s convention), then projects a
  specific element variant into the section's named slot: `<CtaSection><ButtonVariantA slot="cta-button"
  /></CtaSection>`. Served at `http://localhost:5173/ffr-2-2-example/demo-page/demo-variant.html`.

**Named-slot mechanism landed**: the page fills the section's named `cta-button` slot by importing the
chosen element variant in frontmatter and tagging the projected child with `slot="cta-button"`. Re-pointing
the reference means editing the page's frontmatter `import` line plus the corresponding tag name — the
same frontmatter-import + slot-projection convention `placeholder-variant.astro` already uses for
`PlaceholderCard`'s default slot, extended one level with the `slot="..."` attribute to target a *named*
slot instead of the default. (Note: the pages directory is named `ffr-2-2-example/`, not
`_ffr-2-2-example/` as the prompt's literal example suggested — Astro treats any `_`-prefixed path segment
under `src/pages/` as excluded from route generation, so a leading-underscore pages directory silently
produces zero routes. Confirmed empirically: the first `design:build` with `_ffr-2-2-example/` built only
the pre-existing `website` page; renaming to `ffr-2-2-example/` fixed it. The component directory
`_ffr-2-2/` correctly kept its underscore since components aren't scanned for routing.)

## Static-subset fence

All four throwaway files used only plain `class="..."`, real `<slot>`/`<slot name="...">`, and zero
`{expr}`, `class:list`, or `client:*` — verified by re-reading each file before capture; no interpolation
or client directives were introduced.

## Determinism check

Two captures of the SAME unchanged built page, back to back, before any edit:

- `screenshots/determinism-1.png`
- `screenshots/determinism-2.png`

```
fe7f776be737a13f7b86294f5655a298  determinism-1.png
fe7f776be737a13f7b86294f5655a298  determinism-2.png
```

Equal md5 — the capture pipeline is deterministic and the captures are real (not fabricated).

## A6 — re-pointable slot swap

**Before** (page's slot points at `ButtonVariantA`): `screenshots/a6-before.png` (byte-identical to
`determinism-1.png`, md5 `fe7f776be737a13f7b86294f5655a298` — same unedited state). `agent-browser
snapshot -i` at this state resolved `button "Element variant A" [ref=e1]`.

**Source change** (the re-point), in
`playground/src/pages/ffr-2-2-example/demo-page/demo-variant.astro`:

```diff
- import ButtonVariantA from '../../../components/_ffr-2-2/ButtonVariantA.astro'
+ import ButtonVariantB from '../../../components/_ffr-2-2/ButtonVariantB.astro'
```

```diff
-        <ButtonVariantA slot="cta-button" />
+        <ButtonVariantB slot="cta-button" />
```

Nothing about `CtaSection.astro` or the element components changed — only which variant the page's
reference names.

**Rebuild-then-serve**: ran `npm run design:build` (astro build → dist regen → nav regen), then
`agent-browser reload` against the already-running preview server (source edits are inert until the build
step re-emits `dist/`). Post-rebuild snapshot resolved `button "Element variant B" [ref=e1]` — the
rendered child changed.

**After**: `screenshots/a6-after.png`.

```
fe7f776be737a13f7b86294f5655a298  a6-before.png
70b78eb14b2a136b3773d4fa02dc43cd  a6-after.png
```

Different md5 — a real visual change, not a no-op. **A6 confirmed.**

## A2 — restyle-propagates-by-reference

Starting from the A6 post-state (page's slot points at `ButtonVariantB`, `a6-after.png`), edited ONLY the
referenced child's own file — `playground/src/components/_ffr-2-2/ButtonVariantB.astro` — leaving the
page (`demo-variant.astro`) and the section (`CtaSection.astro`) untouched:

```diff
  <button
    type="button"
-   class="rounded-md bg-secondary px-4 py-2 text-on-secondary"
+   class="rounded-md border-4 border-black bg-primary px-8 py-4 text-on-primary text-lg"
  >
-   Element variant B
+   Element variant B (restyled)
  </button>
```

Ran `npm run design:build` again, then `agent-browser reload` on the SAME page URL — no edit to the page
or section source at all. Snapshot resolved `button "Element variant B (restyled)" [ref=e1]`: the page
render picked up the child's restyle with no "move the change back up into the page" step.

**Page capture after the child restyle**: `screenshots/a2-after.png`, compared against the pre-restyle
page capture (`a6-after.png`, same page/URL, child still un-restyled):

```
70b78eb14b2a136b3773d4fa02dc43cd  a6-after.png
e03a0b2a95bb1a88cd66c2ca6d0bd44c  a2-after.png
```

Different md5 — the page's render changed purely because the referenced child's own style changed.
**A2 confirmed.**

`git status --porcelain` at the point of the A2 edit showed only `ButtonVariantB.astro` and the
already-untracked example tree as touched — `demo-variant.astro` had no further edits after the A6 step,
confirming the page truly was not touched for the A2 proof.

## Cleanup confirmation

1. `agent-browser close` — closed the browser session before touching the filesystem.
2. Removed the throwaway trees:
   - `rm -rf playground/src/pages/ffr-2-2-example`
   - `rm -rf playground/src/components/_ffr-2-2`
   - `rm -rf playground/dist/ffr-2-2-example` (throwaway built output)
3. Stopped the preview server: `pkill -f "astro preview --root playground"` (a separate statement from the
   `rm`s above, so a failed kill could not abort cleanup).
4. **Port-probe confirmation** (not `pgrep`, per project convention — a `pgrep -f "astro preview"` check
   can match the probe command's own invocation and false-positive): `curl -s -o /dev/null -w
   "%{http_code}\n" http://localhost:5173/` returned curl exit code `7` (`CURLE_COULDNT_CONNECT` —
   connection refused), confirming the server was actually down, not just believed down.
5. Rebuilt clean: `npm run design:build` now reports `1 page(s) built` (back to the pre-existing
   `website/placeholder-page/placeholder-variant` baseline) and `Generated .../dist/index.html — 1
   target(s), 1 variant(s)`. `rg -i "ffr-2-2" playground/dist/index.html` returns no match — the generated
   nav no longer lists the example.
6. `find playground/src playground/dist -iname "*ffr-2-2*"` returns no results — no residue anywhere in
   the playground tree.
7. `git status --porcelain` (repo root) shows only this task's own `handoffs/screenshots/` directory as
   untracked; no `.astro` example files, no stray `dist/` output, and no unexpected modifications to any
   file outside this task's own handoff artefacts.

The screenshots (`screenshots/determinism-1.png`, `determinism-2.png`, `a6-before.png`, `a6-after.png`,
`a2-after.png`) and this `validation-evidence.md` are the durable deliverables; the `.astro` example does
not survive to handoff.
