## Session 12 - 2026-09-30T00:00:00Z

### Task: ms-2-review - Phase 2 review (Component lift + hardening)
**Status**: passed
**Review type**: phase-review
**Verdict outcome**: REQUEST_CHANGES (all findings remediated via review-fix)

### Review Summary

The Phase 2 review identified no Critical or High findings. Four findings across Medium and Low severity were subject to human decision; the human elected REQUEST_CHANGES for all of them. The review-fix step applied all approved remediation: hoisting the page-level Lightbox (M1), removing unreferenced assets (L1), tightening the astro:assets sweep pattern (L2), and adding aria-labels to duplicate nav landmarks (L3). All findings are now resolved. The phase is clean and ready for Phase 3.

### Review Findings

**Medium severity:**
- **M1** (latent lightbox collision): Section-level `<Lightbox />` self-mounts in ProductShowcase and LivePreview created a one-per-page `id="sek-lightbox"` collision risk. Fix: hoisted a single `<Lightbox />` to `layouts/BaseLayout.astro` (mounted once after `<slot />`), removed per-section self-mounts and imports, updated all explanatory comments. Live road-test confirmed exactly one `<dialog id="sek-lightbox">` now appears when both ProductShowcase and LivePreview are on the same page; both sections' trigger buttons successfully open the shared dialog. **Disposition: FIXED**.

**Low severity:**
- **L1** (unreferenced asset): `src/assets/screenshots/editor-live-preview-split-pane.png` was committed but unreferenced (staged for Phase-3 home hero). Fix: deleted the orphan file; canonical source remains at `playground/public/screenshots/editor-live-preview-split-pane.png` and `docs-site/src/assets/screenshots/`. Phase-3 home hero can re-copy it when consumed. **Disposition: FIXED**.
- **L2** (residual-path sweep not self-certifying): ms-2-5's `rg -n '/screenshots/'` sweep matched sanctioned import specifiers and could not self-certify zero absolute paths. Fix: tightened both `ms-2-5/generator/prompt.md` and `ms-2-5/evaluator/prompt.md` to use attribute-scoped pattern `rg -n "['\"(]/screenshots/"` to self-certify (overlaps Recommendation 3). **Disposition: FIXED**.
- **L3** (duplicate unnamed nav landmarks): `SiteHeader.astro` had two co-present `<nav>` elements (desktop and mobile sheet) without distinct aria-labels. Fix: added `aria-label="Primary"` (desktop) and `aria-label="Mobile"` (mobile sheet). **Disposition: FIXED**.

### Human Decisions Recorded

**Decision 1 (code findings):** REQUEST_CHANGES — fix all (M1, L1, L2, L3). Appendix A (Accessibility & Hardening) and Appendix B (Motion & Asset) both marked MET; no exceptions.

**Decision 2 (lessons):** Approved — no new lessons, no weight changes, no deprecations. The review's Section 2 proposed no lesson work and the human agreed; this is a no-op.

**Decision 3 (template catalogue):** Approved all three recommendations:
- **Rec 1 (high):** Name `npm test` (the brand gate) in the Verify section of every lift-and-supersede task prompt, because `astro check` and `build` do not execute the vitest voice gate. Edited `templates/generator/general.md` and `templates/evaluator/prompt.md`.
- **Rec 2 (medium):** Add named "Astro static-preview road-test" evaluator variant targeting `build && preview` of `dist/`, codifying CLI idioms (set viewport, reduced-motion first, PID-based server stop). Edited `templates/evaluator/prompt.md`.
- **Rec 3 (low):** Use attribute-scoped astro:assets sweep pattern for self-certification. Overlaps L2 fix and is now in both ms-2-5 task prompts and the general template reference.

### Remediation Applied (Review-Fix)

**M1 Lightbox hoist:**
- `src/layouts/BaseLayout.astro`: added `import Lightbox from '@/components/Lightbox.astro'` and mounted single instance after `<slot />` with explanatory "ONE INSTANCE PER PAGE" comment.
- `src/components/sections/ProductShowcase.astro`: removed self-mount, removed Lightbox import, updated comments to reference BaseLayout mount.
- `src/components/sections/LivePreview.astro`: removed self-mount, removed Lightbox import, updated comments to reference BaseLayout mount.
- `src/components/Lightbox.astro`: updated header comment to name the BaseLayout mount point.

**L1 asset removal:**
- Deleted `src/assets/screenshots/editor-live-preview-split-pane.png` (unreferenced, canonical remains in playground and docs-site).

**L2 sweep tightening:**
- `ms-2-5/generator/prompt.md`: changed sweep from `rg -n '/screenshots/' marketing-site/src` to `rg -n "['\"(]/screenshots/" marketing-site/src`.
- `ms-2-5/evaluator/prompt.md`: same tightening applied.

**L3 aria-labels:**
- `src/components/sections/SiteHeader.astro`: added `aria-label="Primary"` to desktop `<nav>` and `aria-label="Mobile"` to mobile sheet `<nav>`.

**Consequent fix (in-scope):** M1's line shift moved legitimate Tailwind-`block` hits in ProductShowcase and LivePreview. Updated `src/lib/__checks__/no-emdash.test.ts` BANNED_TERM_ALLOWLIST line anchors (ProductShowcase: 24→27, 29→32; LivePreview: 36→37, 41→42). Voice gate green again.

**Template catalogue edits (Decision 3):**
- `templates/generator/general.md`: added fourth leg to Mode-B brief naming the full `npm test` sub-package gate and citing ms-2-1/ms-2-2 as evidence that `test-failures-never-out-of-scope`.
- `templates/evaluator/prompt.md` § Isolated Sub-Package Phase Profile: added requirement to run package's brand/voice test token and treat voice-gate red as mechanical FAIL.
- `templates/evaluator/prompt.md`: added new "Astro static-preview road-test" variant with `build && preview` idioms, viewport setting, reduced-motion-first, PID-based server stop, absolute screenshot paths, and throwaway-page pattern for pre-routable components.

### Validation Results (Review-Fix Re-run)

| Check | Status | Details |
|-------|--------|---------|
| Type-check | PASS | `cd marketing-site && npm run type-check` (astro check) — 34 files, 0 errors / 0 warnings / 0 hints |
| Build | PASS | `cd marketing-site && npm run build` — static output complete |
| Test (voice gate) | PASS | `cd marketing-site && npm run test` — 46/46 (smoke + em-dash + banned-term over pages/content/components/layouts) |

**Browser re-road-test (M1):** Temporary composition of Home page with both ProductShowcase and LivePreview, then reverted byte-identical. Results:
- Static + live DOM: exactly one `<dialog id="sek-lightbox">`, two `data-lightbox-full` trigger buttons.
- Trigger 1 → opens dialog with ProductShowcase image, focus moves inside. Escape closes and restores focus.
- Trigger 2 → opens same single dialog with LivePreview image, proving shared mount.
- Close button and backdrop click both work.
- Reduced-motion (`set media reduced-motion` first): dialog computes `transition-duration: 0.001s`.
- Preview server stopped cleanly; port-probe confirms connection refused.

Appendix A (a11y/hardening) and Appendix B (motion/asset) invariants re-confirmed: distinct nav landmarks (L3), single lightbox per page (M1), reduced-motion gate intact, zero absolute `/screenshots/` paths.

### Cross-Phase Notes

**Phase-1 M1 closed here:** Phase-1 review's forward-routed M1 (widen brand gate to scan `src/components`) resolved in Phase 2 when `no-emdash.test.ts` was widened to walk pages/content/components/layouts and demonstrably fired on lifted prose.

**AVL terminal-state checkpoint:** Phase 2 is not the `Validated When` target of any AVL row; no rows were dispositioned by this phase. All six AVL rows remain in their pre-Phase-2 state, per ms-2-4/ms-2-5 documentation.

**Coordination notes:** Zero open COORDINATION-NOTE tokens; all cross-phase seams verified clean (ms-2-2→ms-2-3 rhythm ownership confirmed in global.css; ms-2-4→ms-2-5 Lightbox trigger contract `data-lightbox-full`/`data-lightbox-alt` byte-identical).

**Diagram updates:** No diagrams affected (Phase 2 has `diagrams: []`; review-fix touched only component code and templates, no architectural diagrams).

### Files Modified by Review-Fix

**Code (marketing-site):**
- `src/layouts/BaseLayout.astro`
- `src/components/sections/ProductShowcare.astro`
- `src/components/sections/LivePreview.astro`
- `src/components/Lightbox.astro`
- `src/components/sections/SiteHeader.astro`
- `src/assets/screenshots/editor-live-preview-split-pane.png` (deleted)
- `src/lib/__checks__/no-emdash.test.ts`

**Task artefacts / templates:**
- `.context/praxis/specs/marketing-site/tasks/ms-2-5/generator/prompt.md`
- `.context/praxis/specs/marketing-site/tasks/ms-2-5/evaluator/prompt.md`
- `.context/praxis/templates/generator/general.md`
- `.context/praxis/templates/evaluator/prompt.md`

### Lessons Applied

No lessons applied during review-fix (Decision 2: no-op). The review itself noted that prescribed lessons (`schema-generation-invariant`, `handoff-runtime-read`, `enumerate-then-reconcile-for-completeness-contracts`) were applied faithfully throughout Phase 2 implementation tasks and no new lessons were warranted.

### Deferrals to Phase 3

None of the reviewed findings were deferred. M1, L1, L2, L3 are all resolved in this session. Forward guidance for Phase 3 (recorded in the review report) includes:
- Hoist or enforce ≤1 lightbox-mounting section per page to avoid collisions when Phase-3 composites multiple sections.
- Consider a11y review pass on the new distinct nav landmarks during Phase-3 work.

### Next Action

Phase 2 is complete and clean. Advance to Phase 3: the first eligible pending task is `ms-3-1` (Assemble Home at /), whose dependencies (ms-2-2, ms-2-3, ms-2-4, ms-2-5) are all passed.
