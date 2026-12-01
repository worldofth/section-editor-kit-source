# Phase 5 Review — audit-remediation: export-visibility narrowing

You are conducting a single-phase code review of Phase 5 of the `audit-remediation` spec. Spec path:
`.context/praxis/specs/audit-remediation/`. Phase 5 has two implementation tasks: `ar-5-1` (the read-only
dual-build `findReferences` sweep producing the per-finding export verdict table — no edits) and `ar-5-2`
(narrow the confirmed over-scoped type-only exports and author the TS-export-discipline lesson). A human
review gate sat between them. Produce a structured review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. That template is loaded into your
context via this reference — read it for the full methodology, the analysis dimensions, the severity
definitions, and the exact output-format scaffold. Do not re-author the report shape from scratch and do
not re-state what the base template already prescribes; this prompt adds only Phase 5's specific focus
areas.

## The spine and pre-spine headers are non-negotiable

Honour the base template's structure verbatim: the four pre-spine headers (`## Summary`,
`## Changes Overview`, `## Validation Results`, `## What's Good`), then the three equally prominent spine
sections in order — `## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the
`### Process Observations` block), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied
Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with
`### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific
Recommendations`) — followed by `## Phase 5-Specific Analyses` and then the final `## Recommendation`.
Section 2 and Section 3 keep their headings even if a sub-section's content is "none recommended, with
rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

## Context loading

Follow the base template's context-loading order: `tasks/index.yaml` (the `ar-5-1` entry — status,
validations `[]`, deviations, lessons `[out-of-scope-validation, review-fix-all-scope, sweep-table-in-handoff]`;
and the `ar-5-2` entry — status, validations `[type-check, lint, build]`, deviations, lessons
`[out-of-scope-validation, test-failures-never-out-of-scope, premium-suite-default-test]`);
`progress/index.yaml` filtered to `ar-5-1` and `ar-5-2` sessions, reading each matching session `.md`;
both tasks' handoffs (`task-creation-result.md`, the latest `generator-result-*.md`, the latest
`evaluator-result-*.md` including `ar-5-1`'s Phase T matrix and `ar-5-2`'s Scope Containment matrix, and
the `process-reflection-*.md` files); `ar-5-1`'s deliverable `tasks/ar-5-1/export-verdict-table.md`;
`lessons/index.yaml` plus the detail files for the lessons the two tasks prescribed AND the newly-authored
TS-export-discipline lesson `ar-5-2` created; `config/commands.json`. Then `git log --oneline` to find the
Phase 5 commit(s) and `git diff` over the phase range. Run the validation commands that apply to `ar-5-2`
(`type-check`, `lint`, `build`) and record results in the Validation Results table; `ar-5-1` has no
validations (its gate was this review's predecessor human gate over the verdict table). The `ar-5-2` diff
should be confined to the narrowed source files plus the two lesson files (`lessons/{id}.md`,
`lessons/index.yaml`); the `ar-5-1` diff should be exactly its deliverable (a no-edit audit).

## Phase 5-specific focus (layer these onto the spine — do not let them displace it)

This phase is verify-then-act: an audit (ar-5-1) whose no-edit discipline and evidence quality are the
first concern, and a narrowing (ar-5-2) whose defining risk is **narrowing a symbol that is actually
live** (reached via a feature-flag or dynamic-registry path the static sweep cannot see) or **touching a
declared non-goal**. Most signal lives in Section 1 and the Phase 5-Specific Analyses appendix. Validate
these specifically:

- **Verdict-table completeness (ar-5-1).** Independently re-enumerate the export findings from
  `.context/praxis/audit/2026-06-12-1/syntheses/horizontal/dead-code.md` and the per-area
  `.context/praxis/audit/2026-06-12-1/areas/*/handoffs/verifier-dead-code.md` files, and confirm each
  appears as exactly one row in `export-verdict-table.md`. A finding present in the source but missing
  from the table is a **High** finding (an incomplete sweep — the whole phase rests on the table being
  exhaustive). Do not take `ar-5-1`'s evaluator Phase T matrix on trust; re-run the enumeration.

- **Dual-build evidence quality (ar-5-1).** Spot-check verdict rows across artefact classes: each cites
  the method appropriate to its class (LSP `findReferences` classified across both build profiles for TS,
  manual string-key grep for the `FieldRenderer.tsx` dynamic registries, manual reasoning for PHP). A TS
  row whose only evidence is "unused," a `runtime-intentional-dynamic` verdict citing `findReferences`
  instead of a registry grep, or a PHP row leaning on the LSP (which does not cover PHP here) is a
  **Medium** finding. Confirm the four Props interfaces (`SearchComboboxProps`, `TimePickerProps`,
  `MultiSelectProps`, `ComboboxSelectProps`) each carry a verdict WITH evidence, not a bare restatement of
  the spec's pre-classification.

- **Narrowing correctness (ar-5-2).** Confirm every `export`-keyword removal in the `ar-5-2` diff
  corresponds to a symbol the verdict table confirmed `over-scoped-type-only` (or confirmed `value-dead`),
  and that each narrowed symbol still EXISTS as a now-unexported declaration (narrowing, not deletion). An
  `export` dropped on a symbol not in the confirmed-actionable subset is a **High** finding; a symbol
  deleted rather than narrowed is a **High** finding. If the confirmed-actionable set was empty and
  `ar-5-2` made no narrowing edits, that is a valid outcome — confirm the handoff states it and the diff
  contains only the lesson files.

- **Non-goal preservation — the load-bearing correctness check.** Confirm the `ar-5-2` diff did NOT drop
  `export` on anything classified `false-reading`, `tree-shaken-costless`, `test-only-consumer`,
  `runtime-intentional-dynamic`, or `vendored-keep` — the spec's earned non-goals. A narrowed non-goal is
  a **High** finding (the spec's central promise is that every declared non-goal is demonstrably
  untouched). If `ar-5-2` escalated a symbol as an out-of-scope blocker rather than narrowing it, confirm
  that escalation is recorded as a deviation and treat it as correct behaviour (`out-of-scope-validation`),
  not a gap.

- **Lesson authored and registered (ar-5-2).** Confirm the TS-export-discipline lesson exists as
  `.context/praxis/lessons/{id}.md`, that `lessons/index.yaml` carries the matching entry (`id`, `weight`
  in the 2–3 range, `category: architecture`, one-line `summary`, `file`), and that `total_lessons` was
  incremented by exactly one (from 63 to 64). Assess the lesson's substance in Section 2: is it grounded
  in the sweep (the dual-build + dynamic-registry re-check before narrowing an "unused" export) rather
  than a generic essay, and is the weight justified? A lesson written but not registered, or registered
  without the counter increment, is a **Medium** finding.

## Assumption Validation Log — rows A1 and A2 ARE in scope for Phase 5

Unlike Phases 1, 3, and 4 (no row in scope), Phase 5 **is** the validation phase for A1 and A2 — this is
the Phase-2 situation (which advanced A3). Confirm `ar-5-1`'s documentation step ADVANCED both rows in
`spec.md`'s Assumption Validation Log: A1 ("full export sweep matches sample split ~half actionable") and
A2 ("no feature-flag false-reading cluster beyond ~3–5 lazy exports") should each carry a non-`Pending`
`Current Status` (`Confirmed` / `Refined` / `Invalidated`), `Validated When: Phase 5 (ar-5-1)`, a concrete
`Validation Method` (the dual-build verdict table with counts), and a grounded `Outcome`. A stale A1 or A2
still reading `Pending` / `Assumed` after Phase 5 IS a **Medium** finding (the inverse of `ar-4-review`,
where an unadvanced row was explicitly not a finding). A `Refined` or `Invalidated` outcome recording a
materially-different-from-sample split is a CORRECT result, not a defect — the plan's Deviation Budget
anticipated it; do not flag a well-grounded refinement as a problem. State the A1/A2 disposition
explicitly in the Phase 5-Specific Analyses appendix.

## Output

Save the report to `.context/praxis/specs/audit-remediation/reviews/phase-5-review.md` (if a prior
`phase-5-review.md` exists, this is a re-review — save to `phase-5-re-review.md` and add the Re-Review
Status section per the base template, scoping the diff to remediation commits). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale. After writing the report, write a
brief process reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
