# Work List — Approved Catalogue Housekeeping

This is the enumerated checklist of edits approved by the human in `cef-review-full`'s human-decision step (Decisions 2 + 3). The source-of-truth document is `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/human-decision-result-1.md` — read it at runtime to confirm scope.

## Lesson catalogue (4 edits)

### L1 — Promote `handoff-runtime-read` from weight 1 → 2

- **File**: `.claude/lessons/index.yaml`
- **Action**: Find the entry with `id: handoff-runtime-read`. Change `weight: 1` to `weight: 2`.
- **Detail file update**: `.claude/lessons/handoff-runtime-read.md` already has a "Validation" line at the bottom that says "Emerging. Observed across all four Phase 4 tasks…". Update it to reflect the promotion: add a sentence like "Promoted to weight 2 after recurrence in Phase 5 (cef-5-3) and Phase 6 (cef-6-2) — pattern is now repeated, not emerging." Do not rewrite the rest of the lesson.

### L2 — Promote `sweep-table-in-handoff` from weight 1 → 2

- **File**: `.claude/lessons/index.yaml`
- **Action**: Find the entry with `id: sweep-table-in-handoff`. Change `weight: 1` to `weight: 2`.
- **Detail file update**: `.claude/lessons/sweep-table-in-handoff.md` Validation section currently reads "Emerging. Demonstrated in cef-4-4 and cef-4-5 handoffs…". Add a sentence noting the third demonstration in cef-5-2 (per the full-spec review's Section 2 prescribed-vs-applied table). Do not rewrite the rest.

### L3 — Add new lesson `fixture-isolation-for-round-trip-tests` (weight 2, category: testing)

- **Detail file**: create `.claude/lessons/fixture-isolation-for-round-trip-tests.md`
- **Index entry**: append to `.claude/lessons/index.yaml` under `lessons:` and increment `total_lessons`
- **Content**: synthesise from these two pieces of evidence:
  - Phase 5 incident: cef-5-3's content-22.yaml round-trip test mutated the shipped fixture and the mutation was committed; the inline `meta_tag` section was lost in history. See `.claude/specs/config-editor-fixes/progress/index.yaml` for the session that resolved it; the evaluator template at `.claude/templates/evaluator/prompt.md` already has a "Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds" section that lists the three test-bed strategies (clone, stash, dedicated test-fixtures dir). The lesson should reference that section as the formal procedure.
  - Phase 6 positive: cef-6-2 Scenario F cloned showcase to a throwaway path and ran the round-trip cleanly.
- **Frontmatter shape**: read an existing weight-2 testing-category lesson (e.g., `worktree-test-sync.md` or `mock-referential-stability.md`) to confirm the exact frontmatter convention used in this repo.

### L4 — Add new emerging lesson `spec-assumed-URL-verification` (weight 1, category: process)

- **Detail file**: create `.claude/lessons/spec-assumed-URL-verification.md`
- **Index entry**: append to `.claude/lessons/index.yaml` and increment `total_lessons`
- **Content**: synthesise from cef-6-2's iteration-1 deviation. The spec assumed a `type=field-type` URL existed in the PHP router; iteration 1's integration site was chosen on that basis; iteration 2 corrected to `ComponentBody.tsx` after the evaluator caught that the assumed URL silently resolves to a fallback handler. Remediation signature: "Before baking a URL into a browser scenario or task prompt, verify the route exists (grep the router file or run a smoke navigation). Non-existent routes may silently resolve to a fallback handler, making the failure invisible." Mark as emerging (weight 1) with a "Watch for second case before promoting to weight 2" note in the Validation section.
- **Frontmatter shape**: match existing weight-1 process-category lessons (e.g., `handoff-runtime-read.md` before its promotion).

### Two-step lesson write pattern (CRITICAL)

For L3 and L4: write the detail `.md` file FIRST, then Edit `lessons/index.yaml` to register it. If you forget the second step the lesson is orphaned (file exists but the index doesn't know about it). For L1 and L2 it's just an Edit to index.yaml plus a small detail-file update.

After all four edits to `lessons/index.yaml`, verify `total_lessons` matches the count of entries under `lessons:`. The current value is 26; after L3 and L4 it should be 28.

## Template catalogue (4 edits)

### T1 — Add "Predecessor Handoff Runtime Read" sub-section to `generator/general.md`

- **File**: `.claude/templates/generator/general.md`
- **Action**: Add a named sub-section. Proposed placement: under the "How to Work" section. Proposed content: "**Predecessor handoff runtime read.** If this task has completed predecessors that modified the same file, read each predecessor's `generator-result-*.md` handoff before making any edits. Task-prompt line numbers reflect task-creation-time state and may have shifted across sequential edits. The handoffs are authoritative for current line numbers and structural state."
- **Why**: cef-4-1..5, cef-5-3, cef-6-2 all needed this step; codifying it in the template makes it discoverable without lesson prescription.

### T2 — Add "Live-Surface Verification" step to `generator/react-component.md`

- **File**: `.claude/templates/generator/react-component.md`
- **Action**: Add a named step (in "How to Work" or equivalent). Proposed content: "**Live-surface verification.** Before choosing an integration site or baking a browser-scenario URL into your work, verify the live surface: (a) grep the PHP router (or equivalent route source) for the route handler, (b) run a smoke-test navigation to confirm the route resolves to the expected component, (c) read the rendering component to confirm the field list actually includes the handles you expect to partition or modify. Non-existent routes may silently resolve to a fallback handler, making the failure invisible until much later."
- **Why**: cef-5-3 and cef-6-2 each cost an iteration to a wrong-site or wrong-URL choice. Closes the recurring failure mode.

### T3 — Add `rg` flag one-liner to `CLAUDE.md` and mirror in `generator/general.md`

- **File 1**: `.claude/CLAUDE.md`
- **Action**: Under the existing "Tools" section (where the `rp` alias note already lives), add: "rg uses `-g '*.ext'` for glob filtering (not `--include=`). For literal braces or other regex metacharacters, use `rg -F`."
- **File 2**: `.claude/templates/generator/general.md`
- **Action**: Mirror the same one-liner in whatever search-tool guidance section already exists there (or create one if absent).
- **Why**: 6+ rg/grep-flag friction occurrences across Phases 1, 4, 5, 6.

### T4 — Add inline-private-helper sub-bullet to `generator/react-component.md`

- **File**: `.claude/templates/generator/react-component.md`
- **Action**: Add a sub-bullet to whatever section already mentions or implies the `premature-abstraction` constraint. Proposed content: "Inline private helpers (functions defined inside a component body, scoped to the component and not exported) are the allowed midpoint between literal duplication and shared utility extraction. They satisfy `premature-abstraction`'s threshold by being re-usable only within one component body — they are not abstraction across the codebase."
- **Why**: cef-6-2 generator devoted paragraph-length justification to a private `renderFieldList` helper; the lesson is often read as a hard ban on any helper.

## Out of scope (do NOT do)

- M1 / Recommendation 5: editing `.claude/specs/config-editor-fixes/spec.md` Architecture Overview to name the canary path — the human elected to skip this in Decision 1.
- Any other code or fixture changes — this task is praxis-infrastructure-only. Touching anything outside `.claude/lessons/`, `.claude/templates/`, and `.claude/CLAUDE.md` is a scope violation.

## Verification before handoff

Run these checks yourself (Bash, no external validators):

1. `git status` shows only files under `.claude/lessons/`, `.claude/templates/`, and `.claude/CLAUDE.md` modified or added.
2. `lessons/index.yaml` has `total_lessons: 28`.
3. The 4 lesson edits (L1–L4) and 4 template edits (T1–T4) are present (visual check via `git diff --stat`).
4. The new lesson detail files (L3, L4) exist and have the same frontmatter shape as existing detail files.
