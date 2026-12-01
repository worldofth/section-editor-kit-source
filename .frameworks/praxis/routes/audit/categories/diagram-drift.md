---
id: diagram-drift
title: Diagram Drift
applicability: project-aware
project_aware: true
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

Divergence between the project's `status: implemented` architecture diagrams and the current source code. The category checks whether named entities (functions, components, modules, control-flow steps) described in a diagram still exist, still have the expected signatures, and still participate in the described structural relationships.

The candidate set is the five `status: implemented` diagrams under `.context/praxis/diagrams/architecture/`:

1. `.context/praxis/diagrams/architecture/overall-architecture.md`
2. `.context/praxis/diagrams/architecture/validation-flow.md`
3. `.context/praxis/diagrams/architecture/crud-operations.md`
4. `.context/praxis/diagrams/architecture/reconciliation-flow.md`
5. `.context/praxis/diagrams/architecture/recursive-nesting.md`

### Diagrams NOT in scope (and why)

- `.context/praxis/diagrams/preview/initial-load-sequence.md` — `status: planned`
- `.context/praxis/diagrams/preview/live-update-cycle.md` — `status: planned`

Planned diagrams describe future code; "drift" is meaningless against unwritten code.

## Deterministic pre-filter

Partial — pre-filter is `grep frontmatter for status: implemented`; only files where the assertion holds enter the candidate set. Concretely: `rg -l '^status: implemented$' .context/praxis/diagrams/`.

## Exemplar findings

- GOOD: `reconciliation-flow.md` names `reconcileValues()` as Step 1 of a three-step structure, but `src/data/reconcile.ts:88` shows `reconcileValues` was renamed to `applyValues` and the three-step comment block was removed. Evidence: diagram line 14 vs `rg -F 'reconcileValues' src/` returns zero matches.
- BAD: Flagging `validateTopLevelFields` because its parameter order changed internally while its name and public contract remain identical to what the diagram describes — behavioural-only changes inside a stable contract are not drift.

## Prompt fragment

For each diagram in the `status: implemented` candidate set, the finder applies a six-step procedure:

1. **Parse frontmatter** — confirm `status: implemented`; skip if not present or if `status: planned`.
2. **Extract named entities** — collect every function name, component name, module name, and control-flow step the diagram explicitly names.
3. **Search codebase** — `rg -F '<entity>'` for each named entity; note which are absent (renamed or deleted) and which are present.
4. **Verify signatures and control-flow** — for present entities, read the surrounding code (±20 lines) and confirm the structural relationship the diagram describes (e.g., call order, nesting, data direction) still holds.
5. **Trace happy-path** — walk the diagram's primary flow end-to-end against source, noting any step that is skipped, reordered, or now handled by a different entity.
6. **Report drift** — output one finding per divergence, citing `<diagram-path>:line` on the diagram side and `<source-file>:line` on the code side.

## Do NOT flag

- Don't flag renamed functions whose signature and contract are otherwise identical to what the diagram describes — a rename without contract change is a refactor, not drift.
- Don't flag behavioural-only changes (e.g., a cache layer added inside a function) when the function's name and external contract remain stable and match the diagram.
- Don't flag deprecated-but-not-removed code that still satisfies the diagram's described structure.
- Don't flag diagrams whose frontmatter `status:` field is `planned` or is absent — only `status: implemented` diagrams are in scope.
- Don't run drift checks against the `README.md` in the diagrams folder — it is format documentation, not a diagram.

## Lesson references

(none — drift is a structural check against diagrams, not a lesson application)
