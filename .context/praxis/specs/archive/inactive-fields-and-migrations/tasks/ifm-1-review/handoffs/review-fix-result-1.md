# Review-Fix Result — ifm-1-review (Phase 1, iteration 1)

## Execution path

**Inline fix.** Two code findings (M1 documentation hazard, M2 wrapper-shape detection) plus five template catalogue updates. Total: 6 files touched for code/docs/tests + 4 template files touched + 1 composition-diagram update. Below the inline-fix threshold (≤5 files of code, no architectural changes, no test rewriting beyond the single new regression test).

## Findings Addressed

| Finding | Severity | Action | Files touched |
|---|---|---|---|
| M1 — Outdated transformer-asymmetry premise in ifm-1-4 manifest | Medium | Documentation hazard fix — replaced the false "transformValidationToEditor does NOT exist" claim with the actual symmetric-pair description, added an explicit historical note instructing readers to verify codebase facts at runtime. | `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-4/manifest.yaml` |
| M1 — Same outdated premise in review prompt focus-area #5 | Medium | Renamed Focus 5 from "Asymmetric transformer pattern adherence" to "Symmetric transformer pattern adherence". Re-anchored the line reference to ConfigTransformer.php:879 with an instruction to re-verify against HEAD. Added a historical note pointing to the M1 finding and the `handoff-runtime-read` lesson. | `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-review/review/prompt.md` |
| M2 — Wrapper-shape detection ambiguity | Medium | Replaced the loose `'values' in parsed && parsed.values is object` detector with a robust two-key discriminator: wrapper shape requires EXACTLY two top-level keys (`values` and `lostValues`), both non-null non-array objects. Any other shape (extra keys, missing `lostValues`, non-object values) falls through to the legacy flat path. The same discriminator was mirrored in `HiddenInput.tsx`'s dev-mode previous-snapshot parsing so the two sites stay in sync. Added regression test pinning the failure case: a legacy flat payload with a user field literally named `values` (tabs type with `min`/`max`/`avg` sub-fields, alongside a `title` field) is NOT misclassified — both top-level keys survive intact. | `src/main.tsx`, `src/components/HiddenInput.tsx`, `src/lib/sectionsDataLayer.test.ts` |

### M2 discriminator choice — rationale

Three options were on the table:
- **(a)** Require BOTH `values` AND `lostValues` keys present, both objects, AND no other top-level keys.
- **(b)** Add a sentinel marker key on the wrapper shape (e.g., `$schema: "wce.lostValues.v1"`).
- **(c)** Check for absence of any top-level keys that look like config field handles.

Chose option **(a)**. Reasons:

1. **Backwards-compatible.** Wrapper payloads already in the wild (saved between ifm-1-3 landing and this fix) have exactly two top-level keys — they match the new discriminator without re-serialisation. Option (b)'s sentinel would have invalidated those payloads.
2. **Symmetric with the serialiser.** `HiddenInput.tsx` writes the wrapper shape only when `Object.keys(lostValues).length > 0` and emits exactly `{ values, lostValues }` — no other keys. The discriminator mirrors the serialiser's invariant exactly.
3. **No schema coupling.** Option (c) would require the parsing layer to know what valid field handles look like, coupling `main.tsx` to schema concerns it shouldn't carry. Option (a) is a pure structural test.
4. **Collision cost is now vanishingly low.** For a legacy flat payload to be misclassified now, a user would need to name TWO fields literally `values` AND `lostValues`, with no other top-level fields. The single-`values` collision the human flagged (a stats set named `values`) no longer triggers misclassification because the missing `lostValues` key breaks the discriminator.

The new regression test exercises the exact failure case the human surfaced: a legacy payload with `title` + a user-named `values` tabs field. Without the fix, the loose detector would have discarded `title`; with the fix, both keys survive.

## Deferred Findings (accepted as-is per human decision)

| Finding | Disposition |
|---|---|
| L1 — Defensive `delete` arm in `transformMigrationsToConfig` | Accepted. Permissive but harmless; the schema rejects non-bool `delete` values upstream. No code change. |
| L2 — `String(segment)` UB in `pathToDotted` | Accepted. No current call-site produces `undefined`/`NaN`; defensive note only. No code change. |
| L3 — `node:fs/promises glob` Node 22+ requirement | Accepted. Node 24+ is the project floor; the requirement is moot. No code change. |
| L4 — `lint-handle-pattern.js` not wired to npm | Accepted. One-shot script; `lint:config` covers ongoing enforcement via the regenerated schemas. No code change. |

## Lesson Changes Applied

None. Per the human-decision handoff, Decision 2 surfaced no lesson recommendations and the review-fix step had no lesson work to do.

## Template Catalogue Changes Applied

All five recommendations from Section 3 of the review report were approved by the human and applied inline:

| Rec | Template | Change |
|---|---|---|
| Rec 1 | `templates/evaluator/prompt.md` | Added a "PHPUnit Dot-Progress vs Named-Test Verification" subsection in Phase 1 (Mechanical Checks). Codifies that PHPUnit's default dot output does not print class names; an empty `grep`/`rg` against `make test` output is NOT evidence of skipping; confirm class discovery via `--testdox` or `--list-tests`. Cross-references the canonical pattern in `php-evaluator.md`. |
| Rec 2 | `templates/evaluator/prompt.md` | Added a "Docker Preflight (PHP-Validated Tasks)" subsection in Phase 1 (Mechanical Checks). When a task's validations array includes a PHP test gate but the general evaluator is used, `make up && make isAccessible` must run unconditionally before the test gate. Mirrors the canonical pattern in `php-evaluator.md`. |
| Rec 3 | `tasks/ifm-1-4/manifest.yaml`, `tasks/ifm-1-review/review/prompt.md` | Documentation hazard fix (same as M1 above). The manifest's customisation entry and the review prompt's Focus 5 both now reflect that `transformValidationToEditor` exists and the pattern is symmetric. |
| Rec 4 | `templates/generator/react-component.md` | Added a "Walk the actual component tree before threading props" directive in the "Identify all files to touch" section. When a task brief names a prop chain, the generator must walk each parent's JSX to confirm the real child rather than trusting the brief's named endpoints. Cites ifm-1-3's App.tsx 4th-file intermediary as the canonical failure shape. |
| Rec 5 | `templates/task.md` | Added an "Authoring discipline: codebase facts must be runtime-verified" section. Codifies that codebase-fact claims in prompts ("X exists / does not exist", "Y is at lines N-M", "the pattern at Z is symmetric / asymmetric") are hypotheses at authoring time, not facts at dispatch time. Names the four authoring checks (verify-at-authoring, structural-anchor over bare-line-number, instruct-runtime-verify, double-check "does NOT exist" claims). References the `handoff-runtime-read` lesson. |

### Composition-diagram sync

Updated `.context/praxis/templates/composition-diagram.md` in three places:

1. The `generator/react-component.md` subsection — added a sentence about the new "walk the actual component tree before threading props" directive, citing ifm-1-3's reflection.
2. The `evaluator/prompt.md` subsection — added a bullet about the new "Docker Preflight (PHP-Validated Tasks)" and "PHPUnit Dot-Progress vs Named-Test Verification" subsections, citing ifm-1-2's reflections.
3. The "How to add a new entry" section — added a new "Codebase-facts-in-prompts discipline (cross-cutting authoring rule)" subsection naming `task.md` as the canonical surface and instructing future prompt-authoring templates to mirror the same discipline. References the `handoff-runtime-read` lesson and ifm-1-4's reflection.

The diagram now agrees with the four template files that received updates.

## Validation Results

| Check | Status | Notes |
|---|---|---|
| `npm run type-check` | PASS | `tsc -b --noEmit` exit 0 (no output beyond the npm header). |
| `npm run lint` | PASS | `eslint .` exit 0 (no output beyond the npm header). |
| `npx vitest run src/lib/sectionsDataLayer.test.ts src/components/HiddenInput.test.tsx` | PASS | 2 test files, 173 tests (159 in sectionsDataLayer + 14 in HiddenInput). The new "legacy payload with a user field named `values` is NOT misclassified as wrapper" test passes. |
| `npm run test` (full suite) | PASS | 113 test files, 1794/1794 tests (baseline was 1793; +1 for the new regression test). 19.59s wall-clock. |

`main.tsx` itself has no direct test file (it is the runtime entry point). The wrapper-shape detection logic is exercised end-to-end by the `sectionsDataLayer.test.ts` round-trip tests, which mirror `main.tsx`'s discriminator structurally. `HiddenInput.test.tsx` also exercises the wrapper/flat shape via the integration tests. Both are now updated to use the hardened discriminator pattern.

Validation gates not re-run (out of scope for this review-fix per the human-decision handoff):
- `npm run build` — no production-build-affecting changes.
- `make test` — no PHP changes.
- `npm run lint:config` — no YAML config or schema changes.

## Files Changed

Code:
- `/data/projects/wp-component-editor/src/main.tsx` — M2 wrapper-shape discriminator hardened to require exactly two top-level keys `values` and `lostValues`, both non-array objects.
- `/data/projects/wp-component-editor/src/components/HiddenInput.tsx` — Same discriminator mirrored in the dev-mode previous-snapshot parsing for sibling parity.
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` — New regression test pinning the failure case (legacy flat payload with a user-named `values` tabs field), plus the existing legacy-flat-payload round-trip test updated to use the new discriminator.

Documentation (M1 fix):
- `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-4/manifest.yaml` — Customisation entry rewritten to reflect the actual symmetric-pair pattern with a historical note about the corrected premise.
- `/data/projects/wp-component-editor/.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-1-review/review/prompt.md` — Focus 5 retitled and rewritten with a historical note pointing to the M1 finding and the `handoff-runtime-read` lesson.

Template catalogue:
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt.md` — Added two subsections in Phase 1: Docker Preflight (PHP-validated tasks) and PHPUnit Dot-Progress vs Named-Test Verification.
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/react-component.md` — Added "walk the actual component tree before threading props" directive.
- `/data/projects/wp-component-editor/.context/praxis/templates/task.md` — Added "Authoring discipline: codebase facts must be runtime-verified" section.
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — Synced three locations to reflect the above template changes.

## Re-Review Recommendation

Recommend a Phase 1 re-review pass to verify the M1 and M2 remediations and the template-catalogue updates. The re-review should:

- Confirm the ifm-1-4 manifest customisation no longer encodes the outdated asymmetry premise.
- Confirm the Focus 5 wording in the review prompt is corrected.
- Confirm the M2 wrapper-shape discriminator change is structurally sound (exactly-two-keys rule) and the new regression test pins the user-named-`values` failure case.
- Confirm the four template files received the approved updates and the composition-diagram sync is complete.

Per the spec's pipeline shape, the documentation step closes this task after this handoff lands; the orchestrator routes the re-review recommendation through the next `/work-next` invocation.

## Boundaries

- No `git commit` or any state-changing git command was run. The orchestrator owns the commit.
- Validation gates outside the scope of changed code (`npm run build`, `make test`, `npm run lint:config`) were not re-run — none of the touched files affect those gates.
- No lesson edits were made — per Decision 2 in the human-decision handoff.
- The four Low findings (L1–L4) remain unfixed per the human's explicit accept-as-is decision.
