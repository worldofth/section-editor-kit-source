# Code Review: audit-remediation - Phase 5: Export-visibility narrowing

## Summary

Phase 5 is the spec's scope-optional, lowest-priority phase, executed as a **verify-then-act** pair
gated by a human review of the audit table between the two tasks:

- **ar-5-1** (audit, no edits): a dual-build `findReferences` sweep over all 50 export findings from the
  2026-06-12-1 audit, producing a per-finding verdict table (`tasks/ar-5-1/export-verdict-table.md`)
  classifying every symbol into the spec's nine-bucket taxonomy, and advancing AVL rows A1 and A2 in
  `spec.md`. No source file was touched.
- **ar-5-2** (narrowing): dropped the `export` keyword on the 29 confirmed `over-scoped-type-only`
  symbols (keeping each symbol as a private declaration) and deleted the one `value-dead` const
  (`MULTI_VALUE_ARRAY_TYPES`), authored and registered the `ts-export-visibility-discipline` lesson.
  One symbol (`HistoryState`) was **deleted rather than narrowed** — a pre-approved deviation forced by
  TS6196 (an un-exported dead declaration is a compile error). ar-5-2 iterated once: iter-1 introduced
  the TS6196 failure, the evaluator root-caused and pre-approved the deletion, iter-2 landed it green.

The phase's central promise — that every declared non-goal (test-only, vendored, dynamic, false-reading)
is demonstrably untouched — holds. All three ar-5-2 validation gates (type-check, lint, build) pass on a
fresh run. The verdict table is exhaustive (independently re-enumerated: 50 source findings → 50 rows,
no misses, no duplicates). This is a clean phase.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| tasks/ar-5-1/export-verdict-table.md | +349 (new deliverable) | PASS |
| spec.md (AVL A1/A2 rows) | ~4 lines | PASS |
| tasks/ar-5-1/handoffs/* + session-010 + indexes | audit trail only | PASS |
| src/admin/**/*.tsx (7 files) | 10 `export` drops | PASS |
| src/components/fields/*.tsx (4 files) | 3 drops + 1 re-export-line delete | PASS |
| src/components/ui/*.tsx (4 files) | 2 drops + 2 re-export-line deletes | PASS |
| src/hooks/*.ts (6 files) | 7 drops | PASS |
| src/lib/globalSectionsApi.ts | 2 drops | PASS |
| src/lib/historyManager.ts | `HistoryState` deleted (−7, pre-approved deviation) | PASS |
| src/lib/sectionsDataLayer.ts | `MULTI_VALUE_ARRAY_TYPES` deleted (−18, value-dead) | PASS |
| lessons/ts-export-visibility-discipline.md + index.yaml | new lesson + registration | PASS |
| tasks/ar-5-2/handoffs/* + session-011 + indexes | audit trail only | PASS |

ar-5-1 diff is exactly its deliverable + audit trail + the A1/A2 spec.md edit (a no-edit audit — zero
source files). ar-5-2 diff is confined to the narrowed source files plus the two lesson files. Both
match the prompt's expected diff scope.

## Validation Results

ar-5-1 has no validations (`validations: []`) — its gate was the predecessor human review of the verdict
table. ar-5-2's three gates were re-run fresh against HEAD for this review:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (`tsc -b --noEmit`) exit 0, zero errors |
| Lint | PASS | `npm run lint` (`eslint .`) exit 0, zero errors |
| Tests | N/A | No unit-test surface changes; dropping `export` alters no asserted behaviour |
| Build | PASS | `npm run build` exit 0; vite emitted `main-BSP8l9k9.js`, premium profile, 3042 modules, tree-shaking intact |

The iter-1 failures (TS6196 on `HistoryState`, matching `no-unused-vars` lint error, build exit 2) are
fully resolved on HEAD.

## What's Good

- **The no-edit discipline was mechanically clean in ar-5-1.** `git status` during the audit showed only
  the deliverable and handoff artefacts — no `.ts`/`.tsx`/`.php`/build-profile file touched or staged.
  `out-of-scope-validation` held: 50 findings, 50 recorded verdicts, zero silent patches.
- **The verdict table is genuinely exhaustive and evidence-backed.** Independent re-enumeration
  (below, Appendix 1) confirms every source finding maps to exactly one row. Each row cites the method
  appropriate to its class — LSP `findReferences` counts for TS types, `rg` for the `MULTI_VALUE_ARRAY_TYPES`
  runtime value, manual PHP reasoning for the `ShortcodeFieldValue` wire-format nexus, and an explicit
  registry-grep negative for the dynamic-dispatch check.
- **`handoff-runtime-read` caught a real trap.** Three of the 50 findings (Popover trio,
  `themeStylesheetUrl`, `WCE_QUERY_NAMESPACE`) were already removed by ar-4-1. Trusting the static audit
  list would have marked them actionable; reading ar-4-1's handoff and re-grepping surfaced them as
  `already-remediated`, keeping ar-5-2 from re-attempting shipped edits.
- **The four Props candidates were re-derived, not rubber-stamped.** The spec pre-classified them as
  `false-reading`; the auditor confirmed each *component* is live by runtime `rg` and refined the four to
  `over-scoped-type-only` with an explicit finding-of-note, surfacing the divergence to the review gate
  rather than silently reclassifying.
- **`test-failures-never-out-of-scope` worked exactly as intended in ar-5-2.** The iter-1 TS6196 was a
  non-baseline failure introduced by the task; the evaluator root-caused it, pre-approved the only sound
  remediation (deletion), and iter-2 fixed all three gates. The failure never passed through to the human.
- **The narrowing is surgical.** Every source change is one of: dropping an `export` prefix, deleting a
  bare `export type { … }` re-export line, or deleting a confirmed-dead declaration. No interface body was
  altered; no unrelated churn.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The two load-bearing correctness checks this phase turns on both pass:

- **Narrowing correctness (ar-5-2).** Every `export`-keyword removal in the diff corresponds to a symbol
  the verdict table confirmed `over-scoped-type-only` or `value-dead`. All 29 narrowed symbols still
  EXIST as private declarations (verified in-repo: `TransferListProps`/`TransferListOption`,
  `MultiSelectProps`/`MultiSelectOption`, `ComboboxSelectProps`, `ResolveResponseEntry`/`ResolveResponseMissing`
  and the rest are all present, now un-exported). The two deletions (`HistoryState`, `MULTI_VALUE_ARRAY_TYPES`)
  are both pre-approved — `HistoryState` because an un-exported dead declaration triggers TS6196, and
  `MULTI_VALUE_ARRAY_TYPES` because it is a confirmed `value-dead` runtime const per verdict table §D.
- **Non-goal preservation.** No `export` was dropped on any `test-only-consumer`, `vendored-keep`,
  `already-remediated`, or (former) `false-reading` symbol. Verified in-repo (Appendix 2): all 7
  vendored-keep symbols and all 8 test-only-consumer symbols remain exported and their files carry zero
  diff lines.

### Medium (M)

None. The A1/A2 AVL rows were advanced (not left stale); the lesson was authored, registered, and the
counter incremented by exactly one; the dual-build evidence quality is method-matched throughout. Each of
the prompt's Medium-triggering conditions was checked and found satisfied (see the Phase 5-Specific
Analyses appendix).

Note: the ar-5-1 evaluator recorded two **Minor** cosmetic annotation findings (Q1: the Recommendations
sub-headers `**admin (10)**` and `**src-hooks (9)**` mislabel per-area counts that are actually 11 and 7;
Q2: a "3 already-remediated" bullet where the row count is 5). These are annotation-only — the itemized
symbol lists and the authoritative Summary bucket table are correct, the "30 symbols" total is correct,
and ar-5-2 executed against the itemized list without ambiguity. They do not rise to a review finding;
recorded here for completeness. Optionally correct the two sub-header counts in
`export-verdict-table.md` for audit-trail cleanliness (L, below).

### Low (L)

**L1 — Verdict-table Recommendations sub-header counts are internally inconsistent (cosmetic).**
`export-verdict-table.md` §Recommendations labels `**admin (10):**` above an 11-item list and
`**src-hooks (9):**` above a 7-item list, and the "Explicitly NOT" block says "3 `already-remediated`"
where the bucket table shows 5 rows. The itemized lists, the "30 symbols across 20 files" total, and the
Summary bucket table are all correct. Fix: change the two sub-headers to `(11)` and `(7)` and reword the
already-remediated bullet to "5 rows (3 removal units)". Purely documentation; no impact on any
downstream execution. (This matches the ar-5-1 evaluator's Q1/Q2 suggestions.)

**L2 — Verdict table says "30 symbols across 20 files"; the actual file count is 24 (cosmetic).**
The ar-5-2 evaluator noted the "20 files" figure in the verdict table's Recommendations footer is a
slight undercount — the per-symbol list spans 24 distinct source files. session-010 and the ar-5-1 commit
body both repeat "20 files". Harmless (the symbol count and per-file list are correct), but the file-count
figure is wrong wherever it appears. Fix: state "24 files" in the verdict table footer if it is ever
amended.

### Process Observations

#### Common Friction Points

- **Finding-source read fan-out (ar-5-1 generator + evaluator).** The 50-finding candidate list is split
  across 5 per-area `verifier-dead-code.md` files, while 5 of the 10 audit areas carry no such file. Both
  the generator and (implicitly) the evaluator had to probe which areas actually carry the handoff before
  reading. The generator's reflection explicitly suggests the prompt name the exact 5 areas rather than
  globbing `areas/*/handoffs/verifier-dead-code.md`.
- **Predecessor-overlap discovery (ar-5-1 generator).** The finding source predates Phase 4's removals;
  the horizontal synthesis rolls up only the 4 components-fields findings and never mentions the ar-4-1
  overlap. Discovering the 3 already-remediated findings required reading the ar-4-1 handoff and
  re-grepping `src/` — not derivable from the finding source alone.
- **rg glob syntax (ar-5-2 generator, iter-1).** First narrowing sweep used `--type tsx` (unrecognised)
  then corrected to `-g '*.{tsx,ts}'` — a two-attempt pattern on two commands. CLAUDE.md documents
  `-g '*.ext'` but not the brace-expansion multi-extension form.

#### Effective Patterns

- **The verdict table as the deliverable** (`sweep-table-in-handoff`) made the audit auditable by
  structure — one row per finding with a cited method — which is what let this review independently
  re-verify completeness and evidence quality quickly rather than re-deriving from prose.
- **Batch parallel reads** were used consistently (audit source files, build-profiles/feature-flags/spec,
  the 20-file narrowing sweep in 3-file batches) with clean first-attempt runs across both tasks.
- **Runtime rg re-verification** at both generator steps (Props-candidate component liveness, ar-4-1
  removals, per-symbol zero-external-importer checks) resolved on first run with expected results.
- **Evaluator root-cause + pre-approval loop** (ar-5-2 iter-1 → iter-2) was textbook: the evaluator named
  the single root cause, pre-approved the only sound remediation, and iter-2 landed it with zero friction.

#### Prompt Improvement Recommendations

1. **Name the 5 finding-source areas explicitly** in any future dual-build-export-audit prompt, rather
   than globbing all `areas/*/handoffs/`. Supported by both ar-5-1 reflections (generator + evaluator
   friction). Target: whichever `generator/audit-procedure.md` a future sweep is built from.
2. **Pre-name known predecessor overlaps** (e.g., "3 findings already removed by ar-4-1") when an audit's
   finding source predates a removal phase. Supported by the ar-5-1 generator reflection. This is the gap
   `handoff-runtime-read` covers reactively; naming it in-prompt removes the discovery step.
3. **Add the brace-expansion glob example** (`-g '*.{tsx,ts}'`) to CLAUDE.md's rg note. Supported by the
   ar-5-2 iter-1 generator reflection. Low priority; cosmetic friction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ar-5-1** — prescribed `[out-of-scope-validation, review-fix-all-scope, sweep-table-in-handoff]`
(plus `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline` applied):

- `out-of-scope-validation` (w5) — **confirmed by code evidence.** `git status` clean throughout; every
  finding received a verdict, nothing patched. The verdict table catalogues drifts (Props reclassification,
  `editUrl` dead field, `MULTI_VALUE_ARRAY_TYPES` doc-comment) as observations for the human gate, not
  edits.
- `review-fix-all-scope` (w5) — **confirmed.** All 50 findings bucketed, including the "obviously
  intentional" vendored primitives and "obviously done" ar-4-1 removals. Summary counts (29+8+7+1+5 = 50)
  reconcile with the table body.
- `sweep-table-in-handoff` (w3) — **confirmed.** The deliverable *is* the candidate/decision/reason sweep,
  one row per finding with cited method.
- `handoff-runtime-read` — **confirmed load-bearing.** Caught the 3 ar-4-1 removals.

**ar-5-2** — prescribed `[out-of-scope-validation, test-failures-never-out-of-scope, premium-suite-default-test]`
(plus `ts-export-visibility-discipline`, the newly-authored lesson, applied):

- `out-of-scope-validation` (w5) — **confirmed.** The `editUrl` dead field was left untouched and recorded
  as an expected deviation (data-shape change, not export narrowing); the `HistoryState` deletion beyond
  strict scope was recorded as a pre-approved deviation. Neither silently baked in.
- `test-failures-never-out-of-scope` (w5) — **confirmed and effective.** Iter-1's three non-baseline
  failures were fixed within the pipeline; all gates exit 0 on iter-2 and on this review's fresh run.
- `premium-suite-default-test` (w2) — **confirmed as reasoning discipline.** The three premium-only types
  (`ShortcodeFieldValue`, `RegisteredShortcode`, `UseRegisteredShortcodesOptions`) were confirmed dead in
  both profiles (it is the *type* export that is unused, not the component); the `build` gate exercises
  dual-profile tree-shaking and passed.

No discrepancies: every prescribed lesson is corroborated by the diff and handoffs; none was claimed but
contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **New lesson: `ts-export-visibility-discipline` — authored this phase, endorsed.** The lesson is
  substantive and sweep-grounded (Appendix 5): it names the dual-build + dynamic-registry re-check as the
  precondition for narrowing an "unused" export, documents the `value-dead` const and re-export-line
  cases, and captures the TS6196 "LSP 1 ref = declaration only → delete, not narrow" edge case with
  `HistoryState` as the named instance. Not a generic essay. No changes recommended.
- **Weight of `ts-export-visibility-discipline`: keep at 2.** The lesson's own weight-justification is
  sound — the discipline emerged from a single large sweep (one spec), so weight 2 (repeated discipline)
  is correct; weight 3 would require a second independent application in a different spec/area. The
  category (`architecture`) and one-line summary are appropriate.
- **No weight adjustments** to the other applied lessons. `out-of-scope-validation` (w5) and
  `test-failures-never-out-of-scope` (w5) are already at ceiling and were each applied successfully; no
  case for change from this phase alone.
- **No deprecations or merges** suggested. The applied lessons are distinct and all earned their keep this
  phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ar-5-1** (`generator/audit.md` + task-specific `audit-procedure.md`; evaluator
`prompt-markdown-only.md` with an added Phase T; documentation `deviation.md`):

- **Prompt effectiveness: high.** The task-creation reasoning intended a pure read-only audit whose
  deliverable IS the work product, with the no-fix discipline front-loaded and the four Props candidates
  called out for "record a verdict, do not assume." The generator produced exactly that — clean git
  status, exhaustive table, Props candidates re-derived with evidence, A1/A2 grounded. The generator even
  avoided re-running the LSP (the verifier handoffs already carry verbatim `findReferences` results),
  which the task author had not required but is a reasonable efficiency.
- **Prompt issues: minor.** The finding-source glob and unstated ar-4-1 overlap caused the two friction
  points in Section 1's Process Observations. Neither degraded output — the generator worked around both —
  but both are fixable in a reusable audit prompt (Recommendations 1 & 2 below).
- **Template catalogue usage: good fit.** The `generator/audit.md` + stripped `audit-procedure.md` pairing
  matched the pure-read-only shape; the added Phase T (verdict-table completeness + evidence-method audit)
  is exactly the load-bearing check this task needed and the evaluator ran it faithfully (re-enumerating
  50 findings independently).
- **Validations accuracy: correct.** `validations: []` is right for a no-edit markdown audit; the
  markdown-only evaluator variant plus the custom Phase T covered the real risk (coverage + evidence),
  which no mechanical gate could.

**ar-5-2** (`generator/general.md`; evaluator `prompt.md` scope-containment focus; documentation
`deviation.md`):

- **Prompt effectiveness: high.** The task-creation reasoning correctly identified the defining risk
  (narrowing a live symbol) and the contingency that the actionable set is predecessor-and-review-defined
  (unknowable at authoring time). The runtime-read Predecessor Output section worked: the generator read
  ar-5-1's deliverable + handoff + evaluator result before editing, narrowed exactly the confirmed subset,
  and escalated nothing incorrectly.
- **Prompt issues: none causal.** The single iteration was NOT a prompt gap — it was a false pre-edit
  assumption by the generator ("TypeScript does not warn on unused interface declarations"), caught by the
  `build`/`type-check` gates the prompt deliberately included. The prompt's insistence on `build` (for
  premium tree-shaking) is what surfaced the class of failure; the iteration loop functioned as designed.
- **Template catalogue usage: good fit.** `generator/general.md` was the right backbone for small surgical
  TS edits plus a lesson sub-deliverable; the evaluator's added Phase 2 (scope containment A/B + lesson
  registration C) is the correct custom check and caught nothing amiss on scope.
- **Validations accuracy: correct and complete.** `[type-check, lint, build]` with `test`/`php-test`/
  `browser` excluded is exactly right; the added Phase 2C registration check covered the lesson
  sub-deliverable that no command gates. The `build` gate earned its inclusion by catching the TS6196
  fallout under compile.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ar-5-1 | templates/base/standard-pipeline.yaml | 6 | audit.md stripped to read-only (no snapshot/mutate/restore); paired task-specific audit-procedure.md; evaluator adds Phase T, skips Phase Po with rationale, omits Phase A/C; documentation deviation variant advances A1/A2 |
| ar-5-2 | templates/base/standard-pipeline.yaml | 6 | general.md for surgical TS + lesson two-step; runtime-read Predecessor Output; evaluator strips Docker/browser/Playwright, adds scope-containment Phase 2; documentation deviation variant records no-AVL-row-in-scope |

### Pattern Observations

- **Customisation candidates:** Both tasks are heavily customised (6 each), but the customisations are
  task-specific rather than a recurring gap in one base template. The one cross-task signal worth naming is
  the **dual-build-export-audit shape** — ar-5-1's task-creation handoff itself flagged this as a candidate
  for a future `generator/dual-build-export-audit` catalogue pattern "if a similar sweep recurs." It has
  now run once; a second occurrence would justify authoring it. Recorded as a one-instance observation, not
  yet actionable.
- **Context removal candidates:** None. Both tasks used empty/minimal frozen context by design
  (runtime-read shape); nothing frozen-but-unused.
- **Optional step candidates:** None. Every pipeline step (generator/evaluator/documentation) was used in
  both tasks. ar-5-1's evaluator skipping Phase Po was a documented per-task rationale, not a pattern.
- **Handoff format candidates:** None. The verdict-table handoff format was directly consumable by both the
  ar-5-2 generator (narrowing scope) and this review (independent re-verification) — it worked well.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: the task-specific `generator/audit-procedure.md` shape (and any future
  `generator/dual-build-export-audit` pattern derived from it)
- **Change**: name the exact finding-source files/areas explicitly (here: the 5 areas
  components-fields / components-ui / admin / src-hooks / src-lib that carry a `verifier-dead-code.md`)
  rather than globbing `areas/*/handoffs/verifier-dead-code.md`.
- **Evidence**: ar-5-1 generator and evaluator reflections both cite a per-area existence-probe step
  because 5 of 10 audit areas have no such file.
- **Rationale**: removes a discovery round-trip; the finding source is fixed and knowable at task-creation
  time.

**Recommendation 2** (priority: medium)
- **Template**: `generator/audit-procedure.md` shape (audits whose finding source predates a removal phase)
- **Change**: pre-name known predecessor overlaps (e.g., "N findings already removed by ar-4-1; expect an
  already-remediated bucket") in the prompt.
- **Evidence**: ar-5-1 generator reflection — the ar-4-1 overlap was discovered via handoff-read + rg, not
  derivable from the finding source (the horizontal synthesis rolls up only 4 of 50 findings).
- **Rationale**: converts a runtime discovery into a stated precondition; complements `handoff-runtime-read`
  rather than replacing it.

**Recommendation 3** (priority: low)
- **Template**: project `CLAUDE.md` (Tools / rg note)
- **Change**: add the brace-expansion multi-extension example `-g '*.{tsx,ts}'` alongside the existing
  `-g '*.ext'` guidance.
- **Evidence**: ar-5-2 iter-1 generator reflection — two commands hit a two-attempt pattern using
  `--type tsx` before correcting.
- **Rationale**: cosmetic friction reduction; the note already covers single-extension globs.

---

## Phase 5-Specific Analyses

### Appendix 1 — Verdict-Table Completeness (independently re-enumerated)

I re-enumerated the export findings directly from the audit source (not from ar-5-1's evaluator Phase T
matrix), reading the per-area `verifier-dead-code.md` summary tables / findReferences command lines and
the horizontal `dead-code.md` synthesis, then cross-checked each against a verdict-table row:

| Area | Source findings (re-enumerated) | Verdict-table rows | Match |
|------|--------------------------------|--------------------|-------|
| components-fields | 4 (SectionsFieldProps, SectionPickerFieldProps, ShortcodeFieldValue, TransferListProps+Option re-export) | 4 | Yes |
| components-ui | 14 findings / 15 symbols (Popover trio, SearchComboboxProps, TimePickerProps, MultiSelectProps+Option [1 finding], ComboboxSelectProps, DialogClose, DialogTrigger, PopoverAnchor, SelectGroup, SelectLabel, SelectSeparator, CalendarDayButton) | 14 | Yes |
| admin | 12 (ApplyAllResponse, PreviewFailure, MassMigrationPageProps, MassMigrationPreviewDialogProps, MassMigrationPendingChangeListProps, ScopeKind, ScopeHandleItem, ScopeHandleSelectProps, RowActionsProps+editUrl, themeStylesheetUrl, UsageListPopupProps, SectionsListUsageButtonProps) | 12 | Yes |
| src-hooks | 16 (UsePostSearchOptions, PostSearchResult, UseMenuListOptions, MenuResult, WCE_QUERY_NAMESPACE, RegisteredShortcode, UseRegisteredShortcodesOptions, UseUserSearchOptions, UserSearchResult, UseTermSearchOptions, TermSearchResult, UsePreviewOptions, UsePreviewReturn, GlobalSectionRef, collectFromValues, collectFromSections) | 16 | Yes |
| src-lib | 4 (MULTI_VALUE_ARRAY_TYPES, HistoryState, ResolveResponseEntry, ResolveResponseMissing) | 4 | Yes |
| **Total** | **50** | **50** | **Yes** |

No source finding is missing from the table; no finding appears twice. The horizontal `dead-code.md`
synthesis names only the 4 components-fields findings (it is a single-cross-cutting-area roll-up) — the
authoritative per-finding source is the 5 per-area verifier files, all of which reconcile. **No
completeness (High) finding.**

### Appendix 2 — Narrowing Correctness & Non-Goal Preservation (independently verified in-repo)

**Narrowed symbols still exist as private declarations (narrowing, not deletion):** confirmed for the
re-export cases and representative drops — `interface TransferListProps` / `interface TransferListOption`,
`interface MultiSelectProps` / `interface MultiSelectOption`, `interface ComboboxSelectProps`,
`interface ResolveResponseEntry` / `interface ResolveResponseMissing` all present in-repo, now
un-exported. The 29 `export`-keyword drops in the diff each map to a confirmed `over-scoped-type-only`
symbol from the verdict table's Recommendations. **No out-of-set narrowing (High) finding.**

**Two deletions, both correct:**
- `MULTI_VALUE_ARRAY_TYPES` — verdict table `value-dead` (§D), delete-the-const explicitly recommended.
  Gone from `src/` (rg: zero hits). Correct.
- `HistoryState` — verdict table `over-scoped-type-only`, but un-exporting produced TS6196 (dead
  declaration). The iter-1 evaluator pre-approved deletion as the only sound remediation; recorded as a
  pre-approved, budget-counted deviation in `tasks/index.yaml` and both handoffs. Gone from
  `historyManager.ts`. This is the correct edge-case behaviour, documented in the authored lesson. **Not a
  finding** (a symbol deleted rather than narrowed is High only when unexplained; this is pre-approved and
  recorded).

**Non-goals demonstrably untouched:**
- All 7 `vendored-keep` symbols remain exported: `DialogClose`, `DialogTrigger` (dialog.tsx export block),
  `PopoverAnchor` (popover.tsx export block), `SelectGroup`, `SelectLabel`, `SelectSeparator` (select.tsx
  export block), `CalendarDayButton` (calendar.tsx `export { Calendar, CalendarDayButton }`). None of
  these four files appears in the ar-5-2 diff.
- All 8 `test-only-consumer` symbols remain exported: `PostSearchResult`, `MenuResult`,
  `UserSearchResult`, `TermSearchResult`, `UsePreviewOptions`, `GlobalSectionRef`, `collectFromValues`,
  `collectFromSections` — verified `export`-prefixed in-repo. Notably `UsePreviewOptions` stays exported
  while only its sibling `UsePreviewReturn` was narrowed (correct — they are distinct verdicts).
- The 5 `already-remediated` rows (Popover trio, `themeStylesheetUrl`, `WCE_QUERY_NAMESPACE`) were shipped
  by ar-4-1 and are absent from `src/`; nothing left to narrow.
- The former `false-reading` four Props candidates were reclassified to `over-scoped-type-only` by the
  auditor with evidence — their narrowing is in-scope, not a non-goal violation.

**No escalation occurred** — the actionable set was non-empty and fully narrowable, so
`out-of-scope-validation`'s escalation path was exercised in preventive mode only (the `editUrl` field was
correctly left untouched and recorded, not escalated as a blocker). **No non-goal (High) finding.**

### Appendix 3 — Dual-Build Evidence Quality (spot-checked across artefact classes)

- **TS type exports** — spot-checked `SectionsFieldProps` ("LSP: 2 refs, 1 file"), `ScopeKind`
  ("LSP: 12 refs, all 1 file"), `PreviewFailure` ("LSP: 4 refs, 1 file") — each cites a `findReferences`
  count, not a bare "unused." No evidence-free TS row found. ✓
- **Runtime value const** — `MULTI_VALUE_ARRAY_TYPES` cites "LSP: 1 ref (declaration only) + rg: 1 file,
  1 match" — correct method (rg reinforces LSP for a runtime value). ✓
- **Dynamic-registry check** — verdict table §E documents a manual `FieldRenderer.tsx` string-key grep
  confirming zero flagged symbols are registry-dispatched; no `runtime-intentional-dynamic` verdict cites
  `findReferences` (there are none). ✓
- **PHP nexus** — `ShortcodeFieldValue` cites "manual PHP reasoning + rg: 0 TS import matches," correctly
  NOT leaning on the LSP (which does not cover PHP here). ✓
- **Four Props interfaces** — each carries the auditor's own investigation (LSP ref count + runtime `rg`
  for component liveness), not a restatement of the spec's pre-classification. ✓

**No evidence-quality (Medium) finding.**

### Appendix 4 — Assumption Validation Log: A1 and A2 disposition (IN SCOPE for Phase 5)

Unlike Phases 1/3/4, Phase 5 is the validation phase for A1 and A2. Confirmed in `spec.md` (verified
against HEAD and the ar-5-1 commit diff):

- **A1** ("Full export sweep matches sample split (~half actionable)") → **Refined.**
  `Current Status: Refined`; `Validated When: Phase 5 (ar-5-1)`; `Validation Method` cites the dual-build
  findReferences verdict table (50 findings, 30 actionable, 67% of 45 examinable); `Outcome` records the
  concrete split (30 actionable = 29 over-scoped-type-only + 1 value-dead; 20 decided-to-keep) driven by
  the uniform Props/Options/Return cluster. This is a **well-grounded refinement**, not a defect — the
  plan's Deviation Budget explicitly anticipated "a materially different split is the expected deviation."
  Correct result.
- **A2** ("No feature-flag false-reading cluster beyond ~3–5 lazy exports") → **Confirmed.**
  `Current Status: Confirmed`; `Validated When: Phase 5 (ar-5-1)`; `Validation Method` cites dual-build
  findReferences across all 50 findings + manual registry-string-key grep against FieldRenderer.tsx;
  `Outcome` records zero feature-flag false-readings and the reclassification of the four Props candidates
  with rationale. Strengthened relative to the assumption (the hedged 3–5 turned out to be zero).

Both rows carry non-`Pending` statuses, the `Phase 5 (ar-5-1)` marker, concrete validation methods with
counts, and grounded outcomes. **No stale-AVL (Medium) finding.** Note ar-5-2's documentation handoff
correctly recorded "no AVL row in scope for ar-5-2" — the advance belongs to ar-5-1's sweep, not the
narrowing edits, which is the right attribution.

### Appendix 5 — Lesson Authored & Registered (verified)

- Detail file `.context/praxis/lessons/ts-export-visibility-discipline.md` exists. ✓
- `lessons/index.yaml` carries the matching entry: `id: ts-export-visibility-discipline`, `weight: 2`
  (in the prescribed 2–3 range), `category: architecture`, a one-line `summary`, `file:
  ts-export-visibility-discipline.md`. ✓
- `total_lessons: 64` — incremented by exactly one from 63. ✓
- **Substance:** grounded in the sweep, not generic. Covers the dual-build + dynamic-registry re-check as
  the precondition for narrowing, the `value-dead` const and re-export-line cases, four sweep-derived
  counter-examples (premium-only-but-dead-in-both, registry-dispatch, test-only-consumer, vendored), and
  the TS6196 "LSP 1 ref = declaration only → delete, not narrow" edge case with `HistoryState` named. The
  weight-2 justification is explicit and sound. ✓

**No lesson (Medium) finding.**

---

## Recommendation: APPROVE

Phase 5 is sound. The verify-then-act split executed cleanly: ar-5-1 delivered an exhaustive,
evidence-backed verdict table with a mechanically-clean no-edit discipline, independently re-verified here
as complete (50/50 findings, one row each) and method-matched across all artefact classes; ar-5-2 narrowed
exactly the confirmed-actionable subset, left every declared non-goal demonstrably untouched (7 vendored +
8 test-only symbols verified still-exported in-repo), and its single iteration was a correctly-caught,
pre-approved TS6196 edge case rather than a scope error. All three ar-5-2 gates (type-check, lint, build)
pass on a fresh run. The A1/A2 AVL rows were advanced with grounded, concrete outcomes — A1's `Refined`
split is the plan-anticipated deviation, not a problem. The `ts-export-visibility-discipline` lesson is
authored, registered, counter-incremented, and substantive.

The only findings are two Low cosmetic annotation errors in the verdict table (per-area sub-header counts
and a "20 files" figure that is actually 24) — documentation-only, no impact on execution or correctness.
No Critical, High, or Medium findings.

- **APPROVE**: Changes are sound; the two Low annotation fixes can be addressed later (or folded into the
  full-spec review) at the author's discretion.
