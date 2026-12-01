# Review-Fix Result — skt-2-review: Phase 2 (Runtime Google Maps key)

**Task ID:** skt-2-review
**Type:** review-fix
**Iteration:** 1
**Status:** passed
**Date:** 2026-08-31

## Recorded Scope (from human-decision-result-1.md)

- **Decision 1 (Code Findings): APPROVE** → NO code remediation. L1 (`.env.example` stale `VITE_GOOGLE_MAPS_KEY`) explicitly left as a routine follow-up; not fixed this step.
- **Decision 2 (Lessons): Approve** → apply the `bundle-rebuild-precondition-for-typescript-regressions` sharpening (no weight change).
- **Decision 3 (Template Catalogue): Approve all three** → apply Rec 1 / Rec 2 / Rec 3.

Confirmed the recorded scope and executed inline. No "present findings / ask what to fix" dialogue re-run (owned by the prior human-decision step). No product/source code touched.

## Path Verification

Both template files exist at the canonical locations (no correction needed):
- `.context/praxis/templates/evaluator/prompt.md`
- `.context/praxis/templates/generator/react-component.md`

The lesson lives at `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` (index entry in `.context/praxis/lessons/index.yaml`).

**One correction vs the review's stated paths:** the review Rec 1 and the human decision name `site/web/app/plugins/section-editor-kit/dist/assets/` (free) and `site/web/app/plugins/section-editor-kit-pro/dist/assets/` (premium). Verified on disk — those are the real plugin dirs (`ls site/web/app/plugins/` → `section-editor-kit`, `section-editor-kit-pro`; the brand rename is complete). The template's *existing* stale reference used the pre-rename `site/web/app/plugins/wp-component-editor{,-pro}/dist/assets/main-*.js` form (not a literal bare repo-root path). I replaced that stale `wp-component-editor` form with the correct `section-editor-kit` per-profile outDirs and added the "bare repo-root `dist/` is stale cruft" note as instructed.

## Edits Applied

### Decision 2 — Lesson sharpening
`.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md` — added a **Deterministic-hash / identical-hash case** paragraph: deterministic Vite hashing + upstream-rebuilt source ⇒ byte-identical chunk ⇒ no hash transition (expected, not stale); fallback freshness signal is a bundle-content grep (new runtime symbol `googleMapsKey` present + removed build-time symbol `VITE_GOOGLE_MAPS` absent); do not manufacture a spurious edit to force a hash change. Framed as a complement to the hash-transition signal.
`.context/praxis/lessons/index.yaml` — appended a matching "Deterministic-hash sub-case (skt-2-2)" clause to the entry summary. Weight unchanged (5); `total_lessons` unchanged (74).

### Decision 3 Rec 1 (medium) — evaluator template bundle-rebuild sub-phase
`.context/praxis/templates/evaluator/prompt.md` — in "Bundle Freshness Check (Browser-Validated TypeScript Edits)": prose (§269) and `stat -c` snippet (§277–278) now use the `section-editor-kit` / `section-editor-kit-pro` per-profile outDirs; added the "bare repo-root `dist/` is stale pre-no-dev-harness cruft" note; added a bolded one-line **Content-grep, not hash-transition, when the build is deterministic** note (§298). Also updated the parallel Playwright-Dispatch Variant `stat` line (§487) for consistency (added the premium path).

### Decision 3 Rec 2 (low) — react-component generator, test-update guidance
`.context/praxis/templates/generator/react-component.md` — added a bolded **`render(` ↔ `rerender(` substring collision** caution (anchor `\brender\(` or grep `rerender(` afterward; RTL `rerender` takes no options arg).

### Decision 3 Rec 3 (medium) — react-component generator, interface-extension guidance
`.context/praxis/templates/generator/react-component.md` — added a bolded **Extending a widely-consumed interface with a REQUIRED field** step: `rg` every object-literal construction site beyond the runtime-read list and fix in-scope with defaults matching the shared test factory. Includes an example `rg` invocation.

## Files Changed

- `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md`
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/templates/evaluator/prompt.md`
- `.context/praxis/templates/generator/react-component.md`
- `.context/praxis/specs/starterkit-themes/progress/session-008.md` (new)
- `.context/praxis/specs/starterkit-themes/progress/index.yaml` (registered session 008)

`templates/composition-diagram.md` — reviewed, no update needed (no template file added/renamed/removed; edits are additive within existing sections).

## Validation

No code-validation gates applicable — all edits are Markdown plus one YAML index-summary string. `lessons/index.yaml` re-parsed clean (`yaml.safe_load`: 74 entries, `total_lessons: 74`). `progress/index.yaml` re-parsed clean (8 sessions). No runtime source, build-profile source, field-types YAML, or PHP was touched, so no build/type-check/lint/`make test` re-run is required; the phase review's green-at-HEAD gate results remain valid.

## Out-of-Scope Observations (not actioned)

- **L1** (`.env.example` stale `VITE_GOOGLE_MAPS_KEY`) — Decision 1 left it as a routine follow-up; the key is git-ignored (no secret exposure), the line is dead documentation only.
- **Broader `wp-component-editor` → `section-editor-kit` path staleness in `templates/evaluator/prompt.md`** beyond the bundle-rebuild sub-phase: §113–114 (PHPUnit `docker exec … plugins/wp-component-editor`) and §121–142 (Build Invariants leak-check / deletion-completeness `grep -l … plugins/wp-component-editor{,-pro}/dist/assets/*.js`) still carry the pre-rename path and will silently no-op against the current on-disk dirs. Left untouched (Rec 1 scoped to the bundle-rebuild sub-phase only). Candidate for a project-wide WCE→SEK path-hygiene sweep — same class of residue flagged in session-004's out-of-scope note.

## Recommendation

Re-review NOT required — metadata-only edits (lesson + templates), no code changes; the phase review already returned APPROVE. Phase 2 is complete. Documentation may mark skt-2-review passed. The orchestrator owns the commit of these edits (no `git commit` run here).
