# Evaluator — ar-5-1: dual-build export verdict table (markdown-only audit)

You evaluate a **read-only audit** whose deliverable is a single markdown verdict table. There is no
source code to type-check, lint, test, or build — the task's `validations` array is `[]`. This prompt
adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`; read it for the phase set, the
verdict rules (`pass` / `iterate` / `fail`), the search-tool discipline, and the working-directory rule.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

First confirm the task's `validations` array in `tasks/index.yaml` is `[]`. If it is not, stop and flag —
this variant assumes no mechanical checks.

The deliverable is `.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md`.

## Phases to run

- **Phase S — Structural Verification** (always): the deliverable exists at the declared path; `git status`
  shows ONLY the deliverable plus task-folder bookkeeping artefacts (handoff results, process
  reflections). **No `.ts`, `.tsx`, `.php`, or YAML source file may appear in `git status`** — this is the
  no-fix discipline's mechanical gate; a source edit is a hard fail (the audit changed code it was
  forbidden to touch). Iteration 1 creates an untracked deliverable — Read it directly rather than
  expecting `git diff` to show it.
- **Phase P — Pattern-Parity** (always): the deliverable follows the structure `generator/audit-procedure.md`
  prescribes — Header (with working-tree-clean assertion), Summary (bucket counts + actionable-vs-intentional
  verdict), the per-finding verdict table (Symbol / File / Verdict / Evidence / Actionable columns),
  Findings of note, Recommendations for ar-5-2, Out-of-scope observations, Git-status confirmation.
- **Phase Po — Portability Grep: SKIPPED.** Write a `## Phase Po — Skipped` section: the deliverable is a
  project-internal audit findings document (not portable framework content or library content shipped
  across projects); the standard portability grep would surface this project's own identifiers
  (`wp-component-editor`, build-profile names, field-type keys, WordPress paths) which are the audit's
  legitimate subject, not portability leakage. Task exempt from `three-layered-portability-discipline`.
- **Phase Q — Qualitative Review** (always): re-read the deliverable in full; check internal coherence
  (Summary counts match the table body; the "Recommendations for ar-5-2" actionable set matches the
  `Actionable? = Y` rows), status-paragraph accuracy, and communication-style adherence.
- **Phase T — Verdict-Table Completeness & Evidence Audit** (task-specific; the load-bearing phase — run
  after Phase Q). See below.

Phase A (two-pass-acceptance) and Phase C (source-citation) are NOT run — neither `acceptance-criteria` /
`two-pass-acceptance-audit` nor `spec-assumption-verification` is in ar-5-1's `lessons` array. Phase R
(reality-test) is NOT run — the task does not carry `reality_test: true`.

## Phase T — Verdict-Table Completeness & Evidence Audit

This phase confirms the sweep is complete and every verdict is evidence-backed — the audit's actual
contract. It is the confirmatory layer for `sweep-table-in-handoff` and `review-fix-all-scope`.

### T1 — Coverage: every finding has exactly one row

The candidate list is fixed by the 2026-06-12-1 audit. Independently enumerate the export findings from
`.context/praxis/audit/2026-06-12-1/syntheses/horizontal/dead-code.md` and the per-area
`.context/praxis/audit/2026-06-12-1/areas/*/handoffs/verifier-dead-code.md` files, and confirm each
appears as exactly one row in the verdict table. A finding present in the source but absent from the
table is a finding (an incomplete sweep — `review-fix-all-scope`: no silent skips of "obviously
intentional" symbols). A finding split across two rows or double-counted is also a finding.

### T2 — Evidence method matches artefact class

For a spot-check of rows across each artefact class, confirm the Evidence column names a method
appropriate to that class, not a bare assertion:

- TS export rows cite LSP `findReferences` (reference sites, or the dual-build reason the reference count
  is what it is — test-only / feature-flag-guarded-live-in-premium / dynamic-registry / vendored /
  over-scoped). A TS row whose only evidence is "unused" with no findReferences basis is a finding.
- Any row bucketed `runtime-intentional-dynamic` cites a manual string-key grep hit against
  `FieldRenderer.tsx` / a lazy-import site — not `findReferences` (which is blind to the registries).
- PHP rows cite manual reasoning over the cited PHP (the LSP does not cover PHP here); a PHP row leaning
  on `findReferences` is a finding.

### T3 — The four Props candidates are recorded with evidence, not skipped

Confirm `SearchComboboxProps`, `TimePickerProps`, `MultiSelectProps`, and `ComboboxSelectProps` each have
a row with an evidence line (component-live confirmation + the Props-export reference status). The spec
pre-classifies them as `false-reading`, but the row must still carry the generator's own evidence — a row
that merely restates the spec's pre-classification without evidence is a finding.

### T4 — No non-goal narrowed; actionable set is coherent

Confirm no finding classified `test-only-consumer`, `runtime-intentional-dynamic`, or `vendored-keep`
appears in the "Recommendations for ar-5-2" actionable set. The actionable set must contain only
`over-scoped-type-only` (and any confirmed `value-dead`). A declared non-goal in the actionable set is a
**High** finding (it would license `ar-5-2` to touch a non-goal). If the generator surfaced a finding
that a non-goal looks actionable, confirm it is recorded as a finding-of-note / out-of-scope observation
for the human, not silently placed in the actionable set.

### T5 — A1/A2 assumption notes are grounded

Confirm the generator handoff's `## Reality-Test / Assumption Notes` section states A1 and A2 verdicts
(`Confirmed` / `Refined` / `Invalidated`) grounded in the actual bucket counts, not boilerplate. A
verdict without the concrete split numbers is a finding (the documentation step relies on this to advance
the AVL). Note: you do NOT edit `spec.md` — you confirm the handoff carries the grounded observation.

### Phase T verdict

Any T1 coverage gap, T2 evidence-method mismatch, T3 skipped/evidence-free Props row, T4 non-goal in the
actionable set, or T5 ungrounded assumption note → `iterate` (or `fail` on iteration 3).

## Output

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): the verdict;
mechanical checks all `not-applicable` (validations `[]`); the Phase S / P / Po-skip / Q / T results with
evidence; and qualitative findings with severity. Then write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
— tool-call friction only.
