# Review Fix Result — ar-2-review (Phase 2)

Inline execution path (per the prompt's default). The human-decision handoff is the authoritative scope; all three decisions were applied inline. No code surface (the three field components or their tests) was touched — the remediation is entirely spec / lesson / template metadata, so no code-fix complexity escalation was warranted.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: A3 AVL outcome label precision | Low | Fixed | In `spec.md`, changed the A3 row's Current Status from `Confirmed` to `Refined` in the Assumption Validation Log. The outcome cell text (which already enumerates the three principled adaptations) was left intact. No other AVL row touched. |

## Deferred Findings

None. Decision 1 was the only code-finding in scope (REQUEST_CHANGES scoped to L1). L2 was addressed via the Decision 2 lesson, not as a code finding. No Critical/High/Medium findings existed.

## Lesson Changes Applied

- **New lesson authored**: `sibling-hook-error-shape-asymmetry` (weight 2, category react). Two-step write-then-register pattern:
  1. Wrote `.context/praxis/lessons/sibling-hook-error-shape-asymmetry.md` (detail file: What we learned / Origin story ar-2-1 / When it applies / Counter-examples / Validation).
  2. Appended the index entry to `.context/praxis/lessons/index.yaml` and incremented `total_lessons` 62 → 63.
- The lesson captures: when a component mirrors a sibling's error/loading surfacing but the two hooks' `error` differ in shape (`string | null` vs `Error | null`), the object case must render `error.message`, not the object — a `{error}` render of an `Error` object throws "Objects are not valid as a React child" at runtime and is invisible to a test that mocks only `error: null`; the error-state test must mock an actual `Error` instance so a regression to `{error}` fails the test.
- No weight adjustments, summary rewrites, deprecations, or merges (per Decision 2).

## Template Catalogue Changes Applied

- **`templates/generator/react-component.md`** — Added a new directive **"Confirm a hook's `error` shape before choosing the render"**, appended immediately after the "Write tests alongside implementation" paragraph (the test-writing / hook-consumption guidance, per Decision 3's "under the hook-consumption/test guidance" placement). The note carries the `string | null` → `{error}` vs `Error | null` → `{error.message}` rule, the runtime-throw + invisible-to-`error: null`-mock rationale, and the mock-an-actual-`Error` test requirement, and cites the new `sibling-hook-error-shape-asymmetry` lesson.
- **Composition diagram sync**: `templates/composition-diagram.md` updated. The change is a material refinement to an existing template's guidance (not a new/renamed/removed template file), so per the base template's "Update composition-diagram.md" discipline the react-component.md subsection's "What it contains" rolling paragraph was extended with an ar-2-review-dated entry describing the new directive. No category heading changed singular→plural, no `Template Reference` list entry was added or removed (no template file was created, renamed, or deleted), and the per-category subsections still agree with the Template Reference list. Verification: every `templates/` H3 subsection still points to an existing file; the catalogue's file inventory is unchanged.

## Validation

| Check | Result |
|-------|--------|
| Type-check (`npm run type-check`) | PASS (exit 0, clean) |
| Lint (`npm run lint`) | PASS (exit 0, clean) |
| Tests (scoped: ButtonGroupField / ColorField / ShortcodeField `.test.tsx`) | PASS — 53/53 (20 + 24 + 9) |
| Build | N/A — no runtime code changed; remediation is spec/lesson/template metadata |

Validation is vacuously green because no source code was modified; the scoped tests were re-run per the prompt and confirm unchanged at 53/53. No pre-existing failures surfaced (`test-failures-never-out-of-scope` satisfied).

## Progress Documentation

Progress session recorded: `progress/session-004.md` (type `review-fix`), registered in `progress/index.yaml` (`total_sessions` 3 → 4, `last_session` → 4).

## Files Changed

- `.context/praxis/specs/audit-remediation/spec.md` — A3 AVL Current Status `Confirmed` → `Refined` (Decision 1).
- `.context/praxis/lessons/sibling-hook-error-shape-asymmetry.md` — new lesson detail file (Decision 2).
- `.context/praxis/lessons/index.yaml` — new lesson entry + `total_lessons` 62 → 63 (Decision 2).
- `.context/praxis/templates/generator/react-component.md` — error-shape note appended to test-writing guidance (Decision 3).
- `.context/praxis/templates/composition-diagram.md` — react-component.md subsection synced (Decision 3).
- `.context/praxis/specs/audit-remediation/progress/session-004.md` — new progress session.
- `.context/praxis/specs/audit-remediation/progress/index.yaml` — session registration.

No `git commit` was run — the orchestrator commits after the documentation step.

## Recommended Next Step

Recommend a re-review to verify the remediation landed: the L1 spec edit (A3 = Refined), the new `sibling-hook-error-shape-asymmetry` lesson (detail file + index entry + count), and the `react-component.md` / `composition-diagram.md` template note. Then proceed to documentation per the human-decision routing.
