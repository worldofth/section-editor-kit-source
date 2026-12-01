# Review Fix: Full-Spec Review (wpi-review-full)

## Decision 1: Code Findings

Verdict from human-decision: **APPROVE**. No code changes. All five Mediums (M1–M5) explicitly skipped per human decision. No edits made to:

- `spec.md`
- `site/web/app/plugins/wp-component-editor/includes/helpers.php`
- `docker/README.md`
- Any plugin code, theme code, or React source

No feature-flag-constants lesson detail file was authored under the Decision 1 code-finding umbrella; the lesson registration is handled under Decision 2 instead (per the human-decision routing note).

## Decision 2: Lesson Recommendations

| L# | Description | Status | Files |
|----|-------------|--------|-------|
| L1 | Register `feature-flag-constants-live-in-two-places` (weight 2, category architecture) | Applied | `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` (new); `.context/praxis/lessons/index.yaml` (entry appended, `total_lessons` 59 → 60) |

Detail-file content follows the project's `templates/lesson-detail.md` shape (What we learned / Origin story / When it applies / Counter-examples / Validation) with wpi-6-6 as originating evidence per the Section 3 Recommendation 1 summary text from the review artefact.

## Decision 3: Template Catalogue Recommendations

| T# | Description | Status | Files / Notes |
|----|-------------|--------|--------------|
| T1 | Register the missing lesson (overlap with L1) | Skipped-because-overlap | Same action as L1; performed once, not twice |
| T2 | Mark static-context line:line citations as "approximate, verify at runtime" in generator templates | Skipped-already-applied | `.context/praxis/templates/generator/general.md` line 40 already contains the verbatim guidance ("Static-context line numbers are approximate. … Treat line numbers as advisory — verify the actual edit site at runtime …") with the same cross-phase wpi-6-2 / wpi-6-4 / wpi-6-6 references the review cited. No edit needed |
| T3 | Document `react-component.md` use for non-JSX TS modules in `composition-diagram.md` | Skipped-already-applied | `.context/praxis/templates/composition-diagram.md` lines 95, 102, and 104 already document the non-JSX TS-module selection criterion with the wpi-4-2 Yoast bridge as the canonical example. No edit needed |
| T4 | Add a build-profile-vs-spec parity check at task-creation time in `create-tasks/SKILL.md` | Applied | `.frameworks/praxis/routes/create-tasks/SKILL.md` — new step 10 added to Phase 1 (Plan Analysis), citing wpi-5-4 iter-1 as the originating friction and pointing the human at the Composition Dialogue (Phase 2) as the resolution surface |
| T5 | Add TanStack Query `staleTime` guidance for finite-list hooks in `generator/general.md` | Skipped-already-applied | `.context/praxis/templates/generator/general.md` lines 151–158 already contain the four-bullet guidance (explicit `staleTime`, `refetchOnWindowFocus: false`, `retry: 1`, `loading: query.isLoading`) with the wpi-6-5 / wpi-6-review M1/M2/M3 reference. No edit needed |
| T6 | Add runtime-verification preference over confident WP-core behaviour assertions in `predecessor-output.md` | Skipped-already-applied | `.context/praxis/templates/generator/predecessor-output.md` lines 104–116 already contain the "WP-core behaviour assertions: prefer runtime-verification over confident claim" section with the wpi-3-1 origin story and the `docker exec wce_free_php_cli` one-line check pattern. No edit needed |

The static-context template path named in the prompt (`.context/praxis/templates/static-context/predecessor-output.md`) does not exist; the canonical home for `predecessor-output.md` is `.context/praxis/templates/generator/predecessor-output.md`. The prompt anticipated this discrepancy ("or equivalent — verify path before editing"). T6 verification was performed against the existing path.

## Files Edited

| File | Change |
|------|--------|
| `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` (new) | Authored lesson detail per `templates/lesson-detail.md` shape with wpi-6-6 origin story |
| `.context/praxis/lessons/index.yaml` | Bumped `total_lessons` 59 → 60; appended index entry for new lesson (weight 2, category architecture) at end of `lessons:` list |
| `.frameworks/praxis/routes/create-tasks/SKILL.md` | Added step 10 to Phase 1 (Plan Analysis): build-profile-vs-spec parity check at task-creation time, surfacing any mismatch into the Composition Dialogue |

Four template recommendations (T2, T3, T5, T6) required no edits because the canonical templates already contain the recommended guidance — they landed during earlier phase review-fix cycles (Phase 3 for T6, Phase 4 for T3, Phase 6 for T2 and T5). The full-spec review's promotion-to-full-spec-status framing for these four is satisfied by their existing presence at HEAD; no double-write is needed.

## Verification

| Check | Command | Result |
|-------|---------|--------|
| Lint | `npm run lint` | PASS (no output, `eslint .` clean) |
| Type-check | `npm run type-check` | PASS (no output, `tsc -b --noEmit` clean) |
| Lesson registration sweep | `rg feature-flag-constants-live-in-two-places .context/praxis/lessons/` | Returns two index-entry matches in `.context/praxis/lessons/index.yaml` (id + file); detail file `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` exists on disk (3.3 KB, confirmed via `ls -la`). Detail-file content uses the human-readable H1 "Feature-flag Constants Live in Two Places" so the hyphenated lesson-id only appears in `index.yaml` (matches the precedent of all other lesson detail files such as `barrel-files.md`) |

## Discrepancies Surfaced

1. **Path drift in T6 prompt anchor**: The human-decision and the prompt named the T6 target as `.context/praxis/templates/static-context/predecessor-output.md` but the actual canonical path is `.context/praxis/templates/generator/predecessor-output.md`. The `templates/static-context/` directory does not exist. The prompt anticipated this ("or equivalent — verify path before editing"). Resolution: verified the recommended guidance is already present at the correct path. No edit needed; surfaced here so the downstream documentation step or future template-catalogue authors know the correct location.
2. **Four of six template recommendations are no-ops at full-spec review-fix**: T2, T3, T5, and T6 landed during prior phase review-fix cycles (Phase 3 / 4 / 6) and are already present at HEAD. The full-spec review correctly elevated them from phase-scope to full-spec-scope ("promote to full-spec status") but did not detect that the promotion was already realised via earlier phase review-fix landings. This is observation-class, not error-class; the recommendations are correct and the work is correctly done — just earlier than the full-spec review noted. No remediation needed; surfaced for completeness.

## Cross-Phase Remediations

None. Decision 1 (APPROVE) routed no code changes; all work is documentation-class (lesson catalogue + template catalogue edits).

## Follow-on Spec Recommendations

None new. The two Lows accepted out-of-scope at full-spec review (L1 `renderFragmentView` thin delegate, L2 `header-5.yaml`/Blade handle mismatch) remain on the existing follow-on chore list as recorded in the review artefact's Appendix G. No additional follow-on items surfaced during review-fix work.

## Validation Summary

- type-check: PASS
- lint: PASS
- test (Vitest): not re-run (no code changes; lesson + template edits cannot regress JS/TS)
- build:free / build:premium: not re-run (no code changes)
- make test (PHP, both suites): not re-run (no code changes)

Per the prompt's note 4 ("lesson + template files should not affect lint/types, but verify"), the two pertinent gates (lint + type-check) were run and both passed. The remaining validation gates were not re-run because no code, fixture, or config under their surface area was touched.
