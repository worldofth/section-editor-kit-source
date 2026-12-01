# Review-Fix Result: ms-2-review — Phase 2 (Component lift + hardening)

Decision 1 was **REQUEST_CHANGES — fix all**; Decision 2 a no-op; Decision 3 **APPROVE ALL**.
Every approved item is applied. Marketing-site validations are green and the Lightbox/media-
section browser surface was re-road-tested live against `npm run preview` of the freshly-built
`dist/`. No commit made (orchestrator owns commits).

## Findings Addressed (Decision 1 — code)

| ID | Sev | Disposition | Fix |
|----|-----|-------------|-----|
| M1 | Medium | FIXED | Hoisted a single `<Lightbox />` to `layouts/BaseLayout.astro` (mounted once after `<slot />`). Removed the per-section self-mounts + `Lightbox` imports from `ProductShowcase.astro` and `LivePreview.astro`; those sections now emit only their trigger `<button>`s. Trigger contract (`data-lightbox-full`/`data-lightbox-alt`) is unchanged. Updated the explanatory comments in both sections + `Lightbox.astro`'s "ONE INSTANCE PER PAGE" header to name the BaseLayout mount. |
| L1 | Low | FIXED (removed) | Deleted the unreferenced `src/assets/screenshots/editor-live-preview-split-pane.png`. Canonical source remains at `playground/public/screenshots/editor-live-preview-split-pane.png` (also in `docs-site/src/assets/screenshots/`), so the Phase-3 home-hero task can re-copy it when it actually consumes it. Removing it now eliminates the orphan rather than carrying a committed-but-unused asset forward. |
| L2 | Low | FIXED | Tightened ms-2-5's residual-path sweep in both `ms-2-5/generator/prompt.md` and `ms-2-5/evaluator/prompt.md` from the bare `rg -n '/screenshots/' marketing-site/src` to the attribute-scoped `rg -n "['\"(]/screenshots/" marketing-site/src`, so it self-certifies (the sanctioned relative `astro:assets` import specifiers into `src/assets/screenshots/` no longer match; a clean conversion returns a genuine zero). Overlaps Rec 3. |
| L3 | Low | FIXED | Added distinct `aria-label`s to the two co-present `<nav>` landmarks in `SiteHeader.astro`: `aria-label="Primary"` (desktop) and `aria-label="Mobile"` (mobile sheet). |

Consequent fix (in-scope, `test-failures-never-out-of-scope`): the M1 line-shift moved the four
legitimate Tailwind-`block` hits in `ProductShowcase`/`LivePreview`, so the `BANNED_TERM_ALLOWLIST`
line anchors in `src/lib/__checks__/no-emdash.test.ts` were updated (24→27, 29→32 for
ProductShowcase; 36→37, 41→42 for LivePreview). Voice gate green again.

## Deferred Findings

None. Every finding at every severity named in Decision 1 was fixed in this pass.

## Lesson Changes Applied (Decision 2)

No-op — Section 2 proposed no new lessons, weight changes, or deprecations, and the human approved
that. Nothing to apply.

## Template Catalogue Changes Applied (Decision 3 — all three)

- **Rec 1 (high) — name `npm test` (the brand gate) in Verify.**
  - `templates/generator/general.md`: added a fourth leg to the Mode-B self-contained astro brief —
    for prose-bearing lifts the gate set run before handoff MUST include the sub-package's full test
    token (`npm test` / `marketing-test` / `docs-test`), because `astro check` + `astro build` do
    NOT execute the vitest voice gate. Cites ms-2-1/ms-2-2 and the `test-failures-never-out-of-scope`
    failure mode. (Placed in the Mode-B brief, which is this template's de-facto "commands the
    generator runs before handoff" section — there is no literal `## Verify` heading; the Boundaries
    section states the generator does not run gates, so the brief is the correct anchor.)
  - `templates/evaluator/prompt.md` § Isolated Sub-Package Phase Profile: added that the profile must
    run the package's brand/voice **test** token too (not just type-check/build) and treat a red
    voice gate as a mechanical FAIL.
- **Rec 2 (medium) — named `### Astro static-preview road-test (Isolated Sub-Package Variant)`** added
  to `templates/evaluator/prompt.md` Phase 2 (Browser Testing), immediately after the phase intro.
  Targets `npm run build && npm run preview` of `dist/` (skip Docker/WP-admin machinery); codifies
  `agent-browser set viewport <w> <h>`; reduced-motion via `set media reduced-motion` FIRST; absolute
  screenshot paths; and stopping the preview server by real PID (`ps aux | rg 'astro.mjs preview'`) +
  port-probe, never `pkill -f "astro preview"`. Includes the "temporarily wire a throwaway page, then
  revert byte-identical" note for component-library phases whose sections aren't routable yet.
- **Rec 3 (low) — attribute-scoped astro:assets sweep.** Same edit as L2 (the two overlap): the
  self-certifying `rg -n "['\"(]/screenshots/" marketing-site/src` pattern now lives in ms-2-5's
  generator + evaluator prompts.

## Validation Results (re-run after fixes, working dir `/data/projects/wp-component-editor`)

| Check | Command | Status |
|-------|---------|--------|
| Type-check | `cd marketing-site && npm run type-check` (astro check) | PASS — 34 files, 0 errors / 0 warnings / 0 hints |
| Build | `cd marketing-site && npm run build` | PASS — static output complete |
| Test (voice gate) | `cd marketing-site && npm run test` | PASS — 46/46 |

### Browser re-road-test (M1 touches Lightbox + media sections)

Re-run live via `agent-browser` against `npm run preview` of a freshly-built `dist/`. To exercise the
exact scenario M1 protects against, `src/pages/index.astro` was temporarily composed to render BOTH
`ProductShowcase` and `LivePreview` on one page, then reverted **byte-identical** (`git diff` empty,
verified). Results:

- Static + live DOM: exactly **one** `<dialog id="sek-lightbox">`, **two** `data-lightbox-full`
  trigger buttons (pre-fix this page would have emitted two colliding dialogs).
- Trigger 1 (ProductShowcase) → dialog opens with `editor-fullscreen-midedit` image; focus moves
  inside the dialog. Escape → dialog closes and focus is restored to trigger 1.
- Trigger 2 (LivePreview) → the **same** single dialog opens with `editor-live-preview-midedit`
  image — proving one shared Lightbox serves both sections with no collision.
- Close button and backdrop click both close the dialog.
- Reduced-motion (`set media reduced-motion` first, then reload): dialog `transition-duration`
  computes to `0.001s` — the reduced-motion gate applies.
- Screenshot: `handoffs/screenshots/ms-2-review-fix-lightbox-open.png` (lightbox open over the page).
- Preview server stopped (`astro preview stop`, pid 567810); port-probe → connection refused.

Appendix A (a11y/hardening) and Appendix B (motion/asset) invariants re-confirmed after remediation:
distinct nav landmark names (L3), single-dialog contract (M1), reduced-motion gate intact, zero
residual absolute `/screenshots/` paths (attribute-scoped sweep returns a genuine zero).

## Files Changed

Code (marketing-site):
- `src/layouts/BaseLayout.astro` — import + single `<Lightbox />` mount after `<slot />` (M1)
- `src/components/sections/ProductShowcase.astro` — removed self-mount + import; comment update (M1)
- `src/components/sections/LivePreview.astro` — removed self-mount + import; comment update (M1)
- `src/components/Lightbox.astro` — header comment updated to name the BaseLayout mount (M1)
- `src/components/sections/SiteHeader.astro` — `aria-label="Primary"` / `aria-label="Mobile"` (L3)
- `src/assets/screenshots/editor-live-preview-split-pane.png` — deleted (L1)
- `src/lib/__checks__/no-emdash.test.ts` — allowlist line anchors re-synced (M1 consequence)

Task artefacts / templates:
- `.context/praxis/specs/marketing-site/tasks/ms-2-5/generator/prompt.md` — sweep tightened (L2/Rec3)
- `.context/praxis/specs/marketing-site/tasks/ms-2-5/evaluator/prompt.md` — sweep tightened (L2/Rec3)
- `.context/praxis/templates/generator/general.md` — Rec 1 (Mode-B brand-gate leg)
- `.context/praxis/templates/evaluator/prompt.md` — Rec 1 (Isolated Sub-Package test token) + Rec 2
  (Astro static-preview road-test variant)

Not mine: `tasks/ms-2-review/handoffs/index.yaml` (M) is the orchestrator's registration of the prior
review + human-decision handoffs, already in the working tree at dispatch — left untouched.
