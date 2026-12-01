# Review-Fix Result — ifm-3-review (Phase 3) — iteration 1

```yaml
iteration: 1
execution_path: inline
verdict: complete
files_modified: 10
files_created: 1

validations:
  type-check: PASS
  lint: PASS
  test: PASS (116 files / 1834 tests)
  playwright: SKIP (M2 fix is test-only; no src/ bundle changes)
```

## Scope Assessment

Complexity classification: **inline fix**. The human-decision handoff scoped 3 code findings (M1, M2, M3), 4 lesson actions (L-1, L-2, L-3, L-4), and 5 template actions (N1–N5). Code-fix touched only 2 production-relevant files (spec.md, the Playwright spec); M3 collapses into the template work (no separate code fix needed). Lesson + template changes are metadata edits applied inline regardless of code-fix path. Total surface: 11 files modified or created across spec, tests, lessons, and templates — well below the task-creation thresholds.

## Findings Addressed

| ID | Severity | Disposition | Fix Type | Files |
|----|----------|-------------|----------|-------|
| M1 | Medium | option_b (spec extension) | spec wording | `.context/praxis/specs/inactive-fields-and-migrations/spec.md` (FR-5 path-traversal contract paragraph) |
| M2 | Medium | option_a (selector replacement) | test refactor | `tests/e2e/free/migrations-per-page.spec.ts:206` (dead `data-handle` selector replaced with `.cf-section-editor__root > *` visibility wait, matching the IFM-M2 failure-test pattern at line 266) |
| M3 | Medium | fix (template addendum) | template (collapsed into N1) | Addressed via Section 3 N1 below; the inline comment at `src/App.tsx:170–177` remains as the project-local mitigation per the human decision |

## Deferred Findings

| ID | Severity | Reason |
|----|----------|--------|
| L1 | Low | Deferred to Phase 4 when per-section migration invocation lands and the `SectionConfig.migrations` comment becomes accurate. |
| L2 | Low | Deferred to Phase 4/5 when per-section invocation populates `MigrationFailure.sectionPath`. |
| L3 | Low | Skipped — Playwright IFM-M2 is the canonical regression net per the existing multi-layer assertion shape lesson; faster signals can land later if `<Toaster />` ordering shifts again. |
| L4 | Low | Skipped — stylistic only; the current `'to' in failure.rule` discriminator is correct and exhaustive over the `MigrationRule` union. |

## Lesson Changes Applied

- **L-1 (new lesson)**: Created `.context/praxis/lessons/module-store-subscribe-before-publish-effect-ordering.md` (category `react`, weight 2). Documented the depth-first effect-firing trap that bit ifm-3-2's `<Toaster />` placement for four iterations. Counter-pattern explicitly names module-level store mocks as the false-green source. Appended entry to `.context/praxis/lessons/index.yaml` and incremented `total_lessons` from 48 to 49.
- **L-2 (weight promotion + detail refresh)**: Edited `.context/praxis/lessons/index.yaml` to promote `strict-mode-mounted-ref` from weight 2 to weight 3 with sharpened summary clarifying the canonical `{ current: true }` declared-inside-effect-body shape. Updated `.context/praxis/lessons/strict-mode-mounted-ref.md` to add ifm-3-2's `useMigrationFailureDrain` as the third concrete validation alongside the original compound-fields fix and pa-9-5's `useGlobalSectionOrphanReconciliation`.
- **L-3 (summary sharpen + detail rewrite)**: Edited `.context/praxis/lessons/index.yaml` summary for `post-mount-async-reconciliation` to broaden beyond "network resolution" to cover "synchronous pre-mount work producing UI side effects". Rewrote `.context/praxis/lessons/post-mount-async-reconciliation.md` title, what-we-learned, when-it-applies, counter-examples, and validation sections to span both shapes (pa-9-5 async network-resolution AND ifm-3-2 sync buffer-drain-to-UI).
- **L-4 (audit-trail discipline reminder)**: Added an "Audit-trail discipline for `### Lessons Applied`" paragraph in `.context/praxis/templates/documentation/deviation.md` under Step 1, requiring every load-bearing universal lesson the code applied to be listed in the lessons-applied block — not omitted on the assumption that universals are implied. Documents the recurring miss observed in ifm-3-2's session-009.

## Template Catalogue Changes Applied

- **N1 (provider / store-subscriber ordering)**: Added a "Provider / store-subscriber ordering" optional section to `.context/praxis/templates/generator/architectural-decision-context.md`. Names where the subscriber lives, where the publisher lives, the depth-first ordering constraint, and the false-green test signal (module-level store mocks bypass the subscribe path). Cross-references the new `module-store-subscribe-before-publish-effect-ordering` lesson.
- **N2 (PHP passthrough check)**: Added a "PHP passthrough check" optional section to `.context/praxis/templates/generator/architectural-decision-context.md` (alongside N1 since both belong with wiring-site-shaped static contexts). Names `ConfigLoader::assemblePostType()` as the whitelist-copy trap, what to add, how to verify, and the silent-drop signature.
- **N3 (Layer 3 invariant codification)**: Extended the Multi-Layer Assertion Shape section of `.context/praxis/templates/generator/playwright-spec-multi-layer.md` to document the Layer 3 synchronous-state invariant as an alternative form of Layer 3 (vs the existing cross-system readback shape). Names the mechanical shape (`rg "waitForTimeout"` returns zero hits) and cites ifm-3-2 as the canonical worked example.
- **N4 (large output handling)**: Added a "Large Output Handling (Bash Preview Truncation)" preamble paragraph to `.context/praxis/templates/evaluator/prompt.md` at the start of Phase 2. Documents the Read-with-offset patterns (tail-equivalent, head-equivalent, range-equivalent) for accessing persisted Bash output when inline preview is truncated. Sourced from ifm-3-1 + ifm-3-2 evaluator process reflections noting the friction independently.
- **N5 (compound-path coverage)**: Added a "Compound-path coverage in enumerated test cases" rule to `.context/praxis/templates/generator/general.md`. Requires extending every enumerated test case that touches a typed-field-with-guard with a compound-path variant before declaring test authoring done. Cites ifm-3-1 iter-1's `repeater.subfield` gap as the worked example.

**composition-diagram.md sync note**: No update needed. All five template edits are content additions to existing template files (no renames, no new template files added, no material changes to applicability). The composition diagram's references to `architectural-decision-context.md`, `playwright-spec-multi-layer.md`, `evaluator/prompt.md`, and `generator/general.md` remain accurate.

## Validation Results

Ran the validation gates from `.context/praxis/config/commands.json`:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0, no output |
| Lint | PASS | `eslint .` exit 0, no output |
| Tests | PASS | 116 files / 1834 tests passing (20.09s) |
| Playwright | SKIP | The M2 fix is test-only — no `src/` files modified, no bundle invalidation. Per the orchestrator's instruction: "Do not run Playwright unless code in src/ that affects bundles changes — the M2 fix is test-only." The IFM-M2 selector replacement matches the failure-test pattern at line 266 that already passes in production. |

Build (`npm run build:free && npm run build:premium`) was not run because no `src/` files were modified; the existing bundles from ifm-3-2 remain valid.

## Files Modified / Created

**Created (1)**:
- `.context/praxis/lessons/module-store-subscribe-before-publish-effect-ordering.md`

**Modified (10)**:
- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` — FR-5 path-traversal contract paragraph added
- `tests/e2e/free/migrations-per-page.spec.ts` — IFM-M1 happy-path wait selector replaced (line 206 area)
- `.context/praxis/lessons/index.yaml` — L-2 weight promotion + summary; L-3 summary; L-1 new entry; total_lessons 48 → 49
- `.context/praxis/lessons/strict-mode-mounted-ref.md` — L-2 detail refresh with third validation
- `.context/praxis/lessons/post-mount-async-reconciliation.md` — L-3 detail rewrite
- `.context/praxis/templates/documentation/deviation.md` — L-4 audit-trail discipline reminder
- `.context/praxis/templates/generator/architectural-decision-context.md` — N1 + N2 sections
- `.context/praxis/templates/generator/playwright-spec-multi-layer.md` — N3 Layer 3 invariant codification
- `.context/praxis/templates/evaluator/prompt.md` — N4 large output handling
- `.context/praxis/templates/generator/general.md` — N5 compound-path coverage rule

## Re-Review Recommendation

**No phase re-review needed.** The applied fixes are scoped, mechanical, and validate cleanly:

- The code fixes are surgical (one spec paragraph addition, one test-selector replacement matching an existing working pattern). Neither changes runtime behaviour for production code; both improve audit trail / readability.
- Lesson and template changes are metadata. No source-code behavioural changes; they are pure prescription updates for future tasks.
- The Phase 3 review already verdict was APPROVE; the remediation is cleanup, not a re-verification of the phase's deliverables.

The next `/work-next` invocation should advance to the Phase 3 documentation/closure step and then to Phase 4 (`ifm-4-1`). Optionally the reconciliation-flow diagram refresh flagged in the original review can land via the mermaid-diagram route in Phase 4 or later.

## Boundaries Honoured

- No `git commit` or state-changing git commands run.
- No findings the human deferred (L1, L2) or skipped (L3, L4) were applied.
- No code-fix tasks created — all code fixes inlined per the human's `option_a` / `option_b` / `fix` decisions.
- No lessons deprecated; the deferred `whitelist-passthrough-as-silent-drop-trap` (L-5) was left uncodified per the human's explicit `defer` decision.
