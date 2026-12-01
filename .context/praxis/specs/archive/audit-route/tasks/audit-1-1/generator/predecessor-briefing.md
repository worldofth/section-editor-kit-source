# Predecessor Briefing — Canonical Source Quotes for audit-1-1

This is **Layer 2** of the Cross-Source Schema Parity defence (Layer 1 = the directive table in `generator/prompt.md`; Layer 3 = the Acceptance Reasoning Enumeration in `handoffs/generator-result-1.md`). The quotes below are reproduced verbatim from the live canonical sources. Draft against this text rather than re-deriving from memory.

**Live files win.** If a quoted block here disagrees with the live source when you Read it, the live source is authoritative and this briefing has drifted. Note the divergence in your handoff's Deviations section.

audit-1-1 has no predecessor task (Phase 1 has no dependencies). This briefing therefore quotes the spec, the research, and the precedent catalogue file — not a predecessor handoff.

---

## Canonical Source 1 — `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format

Verbatim quote (the schema your two detail files must follow):

```markdown
### Catalogue entry format (`.frameworks/praxis/routes/audit/categories/{id}.md`)

Each catalogue entry is self-contained. No inheritance chains.

```markdown
---
id: dead-code
title: Dead Code & Unused Exports
applicability: language-agnostic | project-aware | language: ts | scope: "src/**/*.{ts,tsx}"
project_aware: false
---

## What it looks for

[Specific scope and intent]

## Deterministic pre-filter

[Command(s) producing candidate set, or `none` if the category requires direct reading]

## Exemplar findings

- GOOD: [example of a real, well-shaped finding with cited evidence]
- BAD: [example of a noisy/over-flagged finding to avoid]

## Prompt fragment

[Verbatim instructions for the finder agent — what to look for, how to judge, what evidence to cite]

## Do NOT flag

- [Negative-instruction list — explicit anti-noise items]
- [...]

## Lesson references

- `.context/praxis/lessons/{id}.md` — brief reason this lesson informs the category
```
```

The four frontmatter fields, in order: `id`, `title`, `applicability`, `project_aware`.

The six H2 sections, in order: `## What it looks for`, `## Deterministic pre-filter`, `## Exemplar findings`, `## Prompt fragment`, `## Do NOT flag`, `## Lesson references`.

---

## Canonical Source 2 — `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue index

Verbatim quote (the index shape):

```markdown
### Catalogue index (`.frameworks/praxis/routes/audit/categories/index.md`)

Opens with a judgement-first philosophy preamble (mirroring composition-diagram). Lists categories in a one-line table linking to detail files. Columns: id, title, applicability, has-pre-filter (yes/no), project-aware (yes/no).
```

The column set is: `id`, `title`, `applicability`, `has-pre-filter`, `project-aware`.

---

## Canonical Source 3 — `.context/praxis/specs/audit-route/spec.md` § Data Models > Starter category set

Verbatim quote (the 14 starter category IDs):

```markdown
### Starter category set (14 entries)

Project-aware first-class:
1. `lessons-compliance` — Audits source against the checkable subset of `.context/praxis/lessons/`
2. `diagram-drift` — Audits source against `.context/praxis/diagrams/` entries with `status: implemented`

Deterministic-pre-filter strong:
3. `subprocess-injection` — Pre-filter: `rg -F 'exec(' && rg -F 'shell:true'`
4. `barrel-files` — Pre-filter: `glob '**/index.{ts,tsx}'` plus re-export-only pattern check
5. `dead-code` — Pre-filter: `npx ts-prune` plus `tsc --noUnusedLocals`
6. `premature-abstraction-and-overengineering` — Pre-filter: AST query for "interface with one impl", "factory of one", "generic used in one place"
7. `inconsistent-patterns` — Pre-filter: file-grouped grep for repeated structural patterns (error handling, async, naming)

Read-checkable:
8. `comments` — Stale, redundant, or describing decisions no longer relevant
9. `error-handling-theater` — Swallowed errors, log-and-rethrow, generic handlers
10. `test-quality` — Tests passing without meaningful assertions, mock-of-mock tests, happy-path-only coverage
11. `documentation-code-mismatch` — READMEs/docs describing earlier versions

Boundary-focused:
12. `entry-point-audit` — Public APIs, route handlers, CLI commands — places where contracts matter most
13. `boundary-contract-drift` — Types and interfaces that have grown incoherent
14. `config-and-environment` — Scattered config, magic values, environment assumptions

Categories deferred to v2: `dependency-bloat`, `security-ish-concerns` (subsumed under entry-point-audit + config-and-environment for v1), explicit `refactor-opportunities` (implicit across other categories).
```

The 14 category IDs, in the order they appear in the spec (the order your index table must use):

1. `lessons-compliance`
2. `diagram-drift`
3. `subprocess-injection`
4. `barrel-files`
5. `dead-code`
6. `premature-abstraction-and-overengineering`
7. `inconsistent-patterns`
8. `comments`
9. `error-handling-theater`
10. `test-quality`
11. `documentation-code-mismatch`
12. `entry-point-audit`
13. `boundary-contract-drift`
14. `config-and-environment`

---

## Canonical Source 4 — `.context/praxis/research/audit-route/02-lessons-compliance-feasibility.md` § Recommendation

Verbatim quote (the 12-lesson checkable subset; note research lists `subprocess-injection-via-args-array` twice — treat as one unique entry, count is 11):

```markdown
## Recommendation

Implement `lessons-compliance` for the ~12 highest-confidence checkable lessons in v1, not the full 53. Suggested initial set:

1. `barrel-files`
2. `subprocess-injection-via-args-array`
3. `wp-apifetch-parse-false-rejects` (with caveats about 2xx discrimination)
4. `strict-mode-mounted-ref`
5. `portal-container-radix`
6. `schema-generation-invariant`
7. `wp-cross-plugin-hook-contract` (priority + comment discipline)
8. `fixture-isolation-for-round-trip-tests`
9. `mock-referential-stability`
10. `subprocess-injection-via-args-array` (already listed; high precision)
11. `refactors-replace` (intent-detectable via dual-path search)
12. `out-of-scope-validation` (evaluator-verdict-detectable)

The corpus is ~80% checkable in principle; a reasonable v1 starting subset is ~12 lessons. Future iterations can expand as the agent gains practice.
```

Unique lesson IDs (11 distinct entries — dedupe `subprocess-injection-via-args-array`):

1. `barrel-files`
2. `subprocess-injection-via-args-array`
3. `wp-apifetch-parse-false-rejects`
4. `strict-mode-mounted-ref`
5. `portal-container-radix`
6. `schema-generation-invariant`
7. `wp-cross-plugin-hook-contract`
8. `fixture-isolation-for-round-trip-tests`
9. `mock-referential-stability`
10. `refactors-replace`
11. `out-of-scope-validation`

The four exclusion categories (for the "Lessons NOT in scope" subsection of `lessons-compliance.md`):

- **Process-only (~15%)** — workflow/agent behaviour/orchestration; agent reading source can't find violations. Example: `conversational-vs-autonomous`.
- **Project-historical (~5%)** — cites a specific prior incident; requires history rather than pattern matching. Example: `parallel-mode-debt`.
- **Semantic-behaviour violations** — lesson describes what code should *do*, not what it should not contain.
- **Conditional/contextual violations** — lesson applies only in specific contexts the agent must discriminate.

---

## Canonical Source 5 — `.context/praxis/research/audit-route/03-diagram-drift-feasibility.md` § Classification > Concrete-checkable

Verbatim quote (the 5 `status: implemented` diagram paths):

```markdown
**Concrete-checkable (5 diagrams)** — Names specific files, classes, functions, control-flow steps. Agent can locate and verify directly:
- `reconciliation-flow.md` — names `reconcileValues()`, `reconcileSections()`, `reconcileFields()`; three-step structure with explicit "Step 1 / Step 2 / Step 3" matching code comments
- `validation-flow.md` — names `validateTopLevelFields()`, `validateSectionsRecursive()`, `validateRule()`; debounce timing explicit
- `crud-operations.md` — names `addSectionOp()`, `removeSectionOp()`, `duplicateSectionOp()`, etc., though some names may be at abstraction level
- `overall-architecture.md` — high-fidelity; names AdminPages, MetaBox, EditorStateProvider, sectionsDataLayer.ts, ValidationProvider; matches observed code structure
- `recursive-nesting.md` — names component recursion cycle (TopLevelFields → SectionsField → ComponentList → ComponentCard → ComponentBody → FieldRenderer); path-growth pattern
```

The five full paths (the prefix is `.context/praxis/diagrams/architecture/`):

1. `.context/praxis/diagrams/architecture/overall-architecture.md`
2. `.context/praxis/diagrams/architecture/validation-flow.md`
3. `.context/praxis/diagrams/architecture/crud-operations.md`
4. `.context/praxis/diagrams/architecture/reconciliation-flow.md`
5. `.context/praxis/diagrams/architecture/recursive-nesting.md`

The two `status: planned` diagrams (out of scope; for the "Diagrams NOT in scope" subsection of `diagram-drift.md`):

- `.context/praxis/diagrams/preview/initial-load-sequence.md`
- `.context/praxis/diagrams/preview/live-update-cycle.md`

Rationale (verbatim from research 03 § Recommendation): "Scope to `status: implemented` diagrams only — `planned` diagrams describe future code, so 'drift' is meaningless against them."

---

## Canonical Source 6 — `.context/praxis/templates/composition-diagram.md` § Catalogue Philosophy (lines 7–13)

Verbatim quote (the precedent for your `index.md`'s judgement-first preamble — adapt the framing, do not copy verbatim):

```markdown
## Catalogue Philosophy

Templates are reference material and inspiration. This document describes what patterns each template contains and what kinds of work each is suited for. It does not prescribe a checklist to run through mechanically.

The catalogue evolves through review-driven feedback: reviews propose additions and changes, humans approve them. A well-used catalogue grows richer over time as real implementation experience surfaces patterns worth codifying.

`create-next-task` reads this catalogue to understand what's available, then makes a considered judgement about which patterns best fit the work. The goal is a well-matched prompt — not compliance with a selection algorithm.
```

Your preamble adapts this framing to the audit catalogue: the catalogue is reference material, the finder agent reads the entry and judges intent over its candidate set, the catalogue grows through the overview's Section 3 recommendations.

---

## Canonical Source 7 — `.context/praxis/research/audit-route/05-composition-diagram-precedent.md` § Weaknesses to avoid

Verbatim quote (the size and shape constraints your deliverable must respect):

```markdown
## Weaknesses to avoid

- 716-line length is unwieldy
- Inheritance chains (kitchen-sink → multi-layer → spec) are cognitively expensive; reader must mentally compose three nested templates
- Some examples cite spec/phase IDs without context for new readers
```

And from § Recommendation (verbatim):

```markdown
Mirror composition-diagram's structure (judgement-first preamble, per-entry "what it looks for / suited for / examples / prompt fragment", growth path through audit-fix recommendations).

Avoid composition-diagram's verbosity: aim for 200-line catalogue index covering 14 categories, with each detail file self-contained (no inheritance chains). Each detail file is short — under ~80 lines — focused on the category's specific scope, pre-filter, exemplars, and prompt fragment.
```

Target sizes for your deliverable:

- `index.md` — ≤200 lines total
- `lessons-compliance.md` — ≤80 lines (it's longer than most detail files because the v1-subset list is required; budget allows ~100 if the subset rationale needs it)
- `diagram-drift.md` — ≤80 lines (the 5-diagram list is short; do not pad)

Self-contained: no inheritance chains, no "see also" forwards to detail files that don't yet exist beyond the index links.
