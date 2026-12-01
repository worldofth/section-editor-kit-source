# Progress Session 008 — skt-2-review: Review-Fix (Phase 2 runtime Google Maps key)

**Date:** 2026-08-31
**Task ID:** skt-2-review
**Task Title:** Review: Phase 2 (Runtime Google Maps key) — review-fix step
**Status:** passed
**Type:** review-fix
**Iteration:** 1

## Summary

The Phase 2 review returned **APPROVE** with zero Critical/High/Medium findings and a single Low (L1: stale `VITE_GOOGLE_MAPS_KEY` line in `.env.example`). The human-decision gate approved all three decisions:

- **Decision 1 (Code): APPROVE** — no code remediation. L1 explicitly left as a routine follow-up, NOT fixed this step.
- **Decision 2 (Lessons): Approve** — sharpen `bundle-rebuild-precondition-for-typescript-regressions` (no weight change).
- **Decision 3 (Templates): Approve all three** — Rec 1/2/3.

Scope was limited to the approved non-code (metadata) edits. No product/source code was touched. `.env.example` was left untouched per Decision 1.

## Findings Addressed

No code findings actioned (Decision 1 APPROVE). No source code modified. No build/type-check/lint/PHP gates applicable — all edits are Markdown (lessons + templates) plus one YAML index-summary string.

## Lesson Changes Applied (Decision 2)

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, unchanged) — sharpened with the deterministic-hash / identical-hash case.**
- Detail file `.context/praxis/lessons/bundle-rebuild-precondition-for-typescript-regressions.md`: added a bolded **Deterministic-hash / identical-hash case** paragraph (before Origin story). It documents that when Vite's content hashing is deterministic AND the source was already rebuilt upstream, the rebuilt chunk is byte-identical so no before/after `main-*.js` hash *transition* appears; an identical hash is the expected outcome, not a stale-bundle signal. The correct fallback freshness signal is a bundle-content grep — new runtime symbol PRESENT (`googleMapsKey`) plus an anti-grep confirming the removed build-time symbol ABSENT (`VITE_GOOGLE_MAPS`). Explicitly warns against forcing a spurious source edit to manufacture a hash change and against misreading the identical hash as stale. Framed as complement to (not replacement for) the hash-transition signal.
- Index `.context/praxis/lessons/index.yaml`: extended the entry's summary with a "Deterministic-hash sub-case (skt-2-2)" clause. Weight unchanged (5); `total_lessons` unchanged (74 — a sharpen, not a new lesson). YAML re-parsed clean (74/74).

## Template Catalogue Changes Applied (Decision 3)

**Rec 1 (medium) — `.context/praxis/templates/evaluator/prompt.md`, the bundle-rebuild sub-phase ("Bundle Freshness Check (Browser-Validated TypeScript Edits)").**
- Replaced the stale `site/web/app/plugins/wp-component-editor{,-pro}/dist/assets/main-*.js` paths with the actual per-profile outDirs: `site/web/app/plugins/section-editor-kit/dist/assets/main-*.js` (free) and `site/web/app/plugins/section-editor-kit-pro/dist/assets/main-*.js` (premium) — in both the prose (§269) and the `stat -c` snippet (§277–278).
- Added the note that a bare repo-root `dist/assets/main-*.js` (no plugin-path prefix) is stale pre-no-dev-harness cruft and must never be `stat`/grepped.
- Added a bolded one-line **Content-grep, not hash-transition, when the build is deterministic** note (§298), tying to the Decision 2 lesson sharpening (new runtime symbol present + removed build-time symbol absent as the freshness signal when the hash cannot move).
- Also updated the parallel Playwright-Dispatch Variant bundle-freshness `stat` line (§487) to the section-editor-kit free path and added the premium path, keeping the two copies of the same check consistent.

**Rec 2 (low) — `.context/praxis/templates/generator/react-component.md`, test-update guidance.**
- Added a bolded **Bulk-editing test files — `render(` ↔ `rerender(` substring collision** caution after the "Write tests alongside implementation" bullet: a naive find-replace on `render(` corrupts `rerender(...)` calls because `render(` is a substring; anchor the match (`\brender\(` / negative lookbehind) or grep `rerender(` afterward; notes RTL's `rerender` takes no options argument. Cites the skt-2-2 two-Edit cost.

**Rec 3 (medium) — `.context/praxis/templates/generator/react-component.md`, interface/contract-extension guidance.**
- Added a bolded **Extending a widely-consumed interface with a REQUIRED field — grep every construction site** step after the "Walk the actual component tree before threading props" bullet: when adding a required field to `CmsData`/`CmsContextValue` (or any widely-constructed shared type), `rg` for every object-literal construction site beyond the runtime-read list (test files build these directly, bypassing `TestCmsProvider`) and fix them in-scope with defaults matching the shared test factory. Includes an example `rg` invocation. Cites the skt-2-2 five-test-file blast radius.

**Composition diagram sync:** no changes needed. No template file was added, renamed, or removed (all edits are additive prose/snippet changes within existing sections); the two edited templates' purpose/applicability is unchanged. `templates/composition-diagram.md` requires no update.

## Out-of-Scope Observations (not actioned)

- **L1 (`.env.example` stale `VITE_GOOGLE_MAPS_KEY`)** — Decision 1 explicitly left this as a routine follow-up; NOT fixed this step. The underlying `.env` key is git-ignored (no committed-secret exposure); the `.env.example` line is dead documentation only.
- **Broader `wp-component-editor` → `section-editor-kit` path staleness in `templates/evaluator/prompt.md`.** Rec 1 scoped the fix to the bundle-rebuild sub-phase only. Other sections still carry the pre-rename plugin path and will silently no-op (glob matches no files) against the current on-disk `section-editor-kit`/`section-editor-kit-pro` dirs:
  - §113–114: PHPUnit `docker exec … cd /var/www/html/web/app/plugins/wp-component-editor` paths.
  - §121–142: the "Build Invariants" new-symbol-leak and deletion-completeness `grep -l … site/web/app/plugins/wp-component-editor{,-pro}/dist/assets/*.js` snippets.
  - (§39 references `wp-component-editor` only as a historical example inside a sba-2-3 reference note — correct as-is.)
  These are candidates for a project-wide WCE→SEK slug/path-hygiene sweep outside this phase (echoing the same out-of-scope note recorded in session-004).

## Validation

No code-validation gates applicable — all edits are Markdown plus one YAML index-summary string. `lessons/index.yaml` re-parsed clean (`yaml.safe_load`: 74 entries, `total_lessons: 74`). No runtime source, build-profile source, field-types YAML, or PHP was touched, so no build/type-check/lint/`make test` re-run is required; the phase review's green-at-HEAD gate results remain valid.

## Coordination Notes

None.

## Next Task

Re-review is NOT required — this review-fix applied only metadata (lesson + template) edits with no code changes, and the phase review already returned APPROVE. Phase 2 is complete; documentation may mark skt-2-review passed. The orchestrator owns the commit of these edits.
