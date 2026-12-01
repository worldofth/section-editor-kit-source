# Generator Result — ar-5-1: dual-build findReferences export verdict table (audit, no edits)

## What was implemented

A read-only dual-build export-visibility audit over every export finding the 2026-06-12-1 audit
surfaced, producing a single per-finding verdict table as the deliverable
(`tasks/ar-5-1/export-verdict-table.md`). I changed **no source code**. The finding set is fixed
by the audit (50 findings across five areas: components-fields 4, components-ui 14, admin 12,
src-hooks 16, src-lib 4); I re-applied the project's decision context to each and recorded exactly
one verdict per finding, with LSP `findReferences` reasoning for TS exports (classified against
both build profiles), manual string-key grep against `FieldRenderer.tsx`'s EAGER/LAZY registries
for the dynamic-dispatch question, and manual reasoning for the PHP nexus of `ShortcodeFieldValue`
/ `themeStylesheetUrl`.

**Headline counts per verdict bucket (50 total):**

- `over-scoped-type-only`: **29** (actionable — drop `export`, keep symbol)
- `test-only-consumer`: 8 (non-goal, leave)
- `vendored-keep`: 7 (non-goal, leave)
- `value-dead`: 1 (`MULTI_VALUE_ARRAY_TYPES` — actionable, prefer full delete)
- `already-remediated`: 5 rows (Popover trio = 3 rows, `themeStylesheetUrl`, `WCE_QUERY_NAMESPACE`
  — ar-4-1's 3 removal units; runtime `rg` confirmed zero hits in `src/`; nothing left to narrow)
- `false-reading` / `tree-shaken-costless` / `runtime-intentional-dynamic` / `uncertain`: 0 each

**Actionable-vs-intentional verdict:** 30 of 50 actionable (29 over-scoped-type-only + 1
value-dead); 20 decided-to-keep-or-already-done. Excluding the 5 already-remediated rows, the live
split is 30/45 = **67% actionable**, materially higher than the assumed ~50%.

**Two decisions that weren't mechanical:**

1. **The four Props candidates** (`SearchComboboxProps`/`TimePickerProps`/`MultiSelectProps`/
   `ComboboxSelectProps`) — spec.md pre-classifies these as `false-reading`. I confirmed each
   *component* is live by runtime `rg` (SearchCombobox ← 4 field components, etc.), but the audit
   finding ("the exported *Props type* has no consumer") is itself *true*, so it is not a
   false-reading of the finding-as-written. I recorded them as `over-scoped-type-only` (actionable)
   with a finding-of-note, rather than parking them in the non-actionable `false-reading` bucket.
   This is the single divergence from the spec's pre-settled label; it is surfaced for the review
   gate, not acted on.
2. **`already-remediated` as a recorded verdict** — three findings were already removed by ar-4-1
   (Phase 4). Rather than mislabel them as still-actionable or silently drop them, I gave them a
   distinct `already-remediated` verdict with runtime `rg` evidence, so the table stays a complete
   50-row sweep and ar-5-2 does not re-attempt removed edits.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` — the deliverable (Header, Summary, 50-row per-finding verdict table, Findings of Note §A–§E, Recommendations for ar-5-2, Out-of-scope observations, Reality-Test/Assumption Notes, Git-status confirmation).
- `/data/projects/wp-component-editor/.context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/generator-result-1.md` — this handoff.
- `/data/projects/wp-component-editor/.context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/process-reflection-generator.md` — tool-friction reflection.

**Git-status confirmation:** `git status --porcelain` shows only the deliverable (and, once
written, these two handoff files) under the `ar-5-1/` task folder. No `.ts`, `.tsx`, `.php`, or
`build-profiles/*.yaml` file was modified or staged. No `export` keyword was dropped and no symbol
deleted — every finding received a recorded verdict, not an edit.

## Deviations

**One material deviation (the expected shape for this task): A1 is Refined, not Confirmed.** The
bucket split did **not** match the ~half-actionable sample — the full sweep is 67% actionable
(30/45 examinable), driven by a large, uniform `over-scoped-type-only` cluster of Props/Options/
Return interfaces exported alongside their owning component/hook but never imported. The prompt and
plan anticipated this ("a materially different split is the expected deviation shape here — A1/A2
refinement"), so it is a legitimate `Refined` outcome, not a defect. A2 went the other way and is
**Confirmed/strengthened** (zero feature-flag false-readings — none of the 50 flagged symbols is a
registry-dispatched field component). Both are grounded with concrete numbers in the deliverable's
Reality-Test section.

A second, smaller divergence: I did not use the spec's `false-reading` label for the four Props
candidates (recorded `over-scoped-type-only` instead) — see "What was implemented" §1 and
Finding-of-Note §A. Surfaced, not silently reclassified.

## Coordination notes

- **ar-4-1 (Phase 4) overlap.** Three of the 50 findings were already removed by ar-4-1. I
  runtime-read `ar-4-1/handoffs/generator-result-1.md` and confirmed via `rg` that Popover trio,
  `themeStylesheetUrl`, and `WCE_QUERY_NAMESPACE` are gone from `src/`. Recorded as
  `already-remediated`; excluded from the ar-5-2 actionable set.
- **ar-3-1 (Phase 3) overlap.** `PreviewFailure` gained `postId`/`postTitle`/`editUrl` fields in
  ar-3-1 but its export status was unchanged. It remains cleanly `over-scoped-type-only` (still
  zero external importers) — no conflict; the Phase 3 change was to the interface body, not
  visibility. Recorded in Finding-of-Note §C.
- **Handoff to ar-5-2.** The deliverable's "Recommendations for ar-5-2" section is the formal
  narrowing scope: 30 symbols across 20 files (29 export-keyword drops + 1 value-const delete;
  3 involve deleting an `export type { … }` re-export line). `ar-5-2` and `ar-5-review` both read
  this file at runtime, so its structure is a contract.
- **Out-of-scope-but-discovered for the human:** `RowActions.editUrl` is a dead interface *field*
  (distinct from the export narrowing) whose removal touches three files — flagged as an
  out-of-scope observation, not folded into ar-5-2's export-narrowing scope.

## Lessons applied

### `out-of-scope-validation` (weight 5)

Applied as the governing discipline: the whole point of this task is that context-free audit
findings are hypotheses, so I catalogued drifts/gaps as recorded verdicts **rather than fixing
them**. Concretely — I noticed the `MULTI_VALUE_ARRAY_TYPES` doc-comment is false ("Shared between
FieldRenderer and data layer" — nothing consumes the Set), the `RowActions.editUrl` field is dead,
the eight `test-only-consumer` exports form a convention-shaped surface that could shrink under a
`ReturnType` convention, and the four Props candidates diverge from the spec's pre-settled label.
Every one of these was written into the verdict table / Out-of-scope observations / Findings-of-Note
as a documented observation for the human review gate, **not** patched. No `export` keyword was
dropped, no symbol deleted, no comment corrected. `git status` shows zero source changes.

### `review-fix-all-scope` (weight 5)

Applied to coverage, not edits: **every one of the 50 findings got a verdict — none skipped**,
including the "obviously intentional" vendored shadcn primitives and the "obviously already-done"
ar-4-1 removals. A skipped finding would be an incomplete sweep; instead the vendored set got 7
explicit `vendored-keep` rows and the removed set got 3 explicit `already-remediated` rows. The
Summary counts (29+8+7+1+5 = 50) reconcile exactly with the table body, and the actionable set in
"Recommendations for ar-5-2" matches the `Actionable? = Y` rows (30).

### `sweep-table-in-handoff` (weight 3)

The deliverable **is** the candidate/decision/reason sweep table: one row per finding with columns
`Symbol | File | Verdict (bucket) | Evidence | Actionable?`, making the sweep discipline auditable
by structure rather than by careful prose reading. Each row cites an evidence method appropriate to
its artefact class (LSP findReferences for TS types, manual string-key grep for the registry
question, manual PHP reasoning for the wire-format nexus), so a reviewer can verify any verdict
against a named method without re-deriving it.

### `handoff-runtime-read` (not in the prescribed array, but applied)

Not prescribed for this task, but load-bearing: I runtime-read `ar-4-1/handoffs/generator-result-1.md`
and re-verified with `rg` because the finding-source line numbers predate Phase 4's removals. Had I
trusted the audit list statically, I would have marked three already-removed symbols as actionable.
Noted here for the audit trail.
