# Canonical Sources — bcf-5-4

This file is the cross-source-schema-parity briefing for bcf-5-4. It carries verbatim quotes of the mutation schemas Element 3 mirrors plus the per-operation history-entry shapes Element 2 + Element 3 enforce.

The discipline applied here is `cross-source-schema-parity` (structurally relevant though not formally prescribed for this task). The three mutation-target schemas are bcf-1-3 File 5 / 6 / 7.

---

## Source 1 — bcf-1-3 File 5 (questions-index template — what Element 3 mutates for weight / new / retire / merge operations)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 5 of 8, lines ~520-543.

```yaml
framework_id: {framework-id}
framework_category: {verbal|visual|system}
coverage_lenses: []   # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 3
#     lens: {lens-id-from-coverage_lenses}
#     status: active        # active | retired
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

**Top-level keys**: `framework_id`, `framework_category`, `coverage_lenses`, `questions`.
**Per-entry keys**: `id`, `weight`, `lens`, `status`, `summary`, `file`.
**Status enum (canonical)**: `active | retired`. Element 3's merge mutation adds `merged-into` as an extension.
**No `total_questions` integer** (unlike discovery's questions-index). Operation 1 Phase 3 does NOT need to increment a count unless the live File 5 has been extended.

---

## Source 2 — bcf-1-3 File 6 (question-detail template — what Element 3 writes for new questions / appends history for all mutations)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 6 of 8, lines ~549-590.

```markdown
# {Question text as asked}

## Purpose
...
## Expectation
...
## Deployment hints
...
## History
- source: {primary-source citation — author + work}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
```

**Sections** (in order): H1 + `## Purpose` + `## Expectation` + `## Deployment hints` (optional) + `## History`. No YAML frontmatter.

---

## Source 3 — bcf-1-3 File 7 (framework-detail template — what Element 3 mutates for coverage-map + facilitator-note adjustments + lens renames)

Path: `.frameworks/brand/routes/init/SKILL.md`, File 7 of 8, lines ~594-640.

```markdown
# {Framework name}
## Purpose
...
## Coverage map
- `{lens-id}` — One-line description of what the lens surfaces
## Facilitator notes
...
## Primary sources
- {author, work, year}
```

**Sections** (in order): H1 + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Primary sources`.

Lens renames: update `coverage_lenses[]` in questions-index, update every question entry's `lens:` field, update `## Coverage map` bullet, append footer note to framework-detail naming ISO date + old lens id + new lens id + reason.

---

## Source 4 — Per-mutation history-entry shapes (from discovery's review-questions Element 3 table)

These are the canonical history-entry shapes for review-questions mutations. The provenance marker substring is `deliberate corpus work by user via review-questions` — this distinguishes review-questions mutations from category-retrospective mutations.

| Mutation type | History entry shape |
|---|---|
| Add (new question) | `- created: {ISO-date}` / `- source: deliberate corpus work by user via review-questions. Initial weight: {N}.` / `- weight history: [initial: {N} at {ISO-date}]` |
| Update (weight) | `- {ISO-date}: weight changed from {old} to {new} — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (text/purpose/expectation) | `- {ISO-date}: {field} edited — {reason}. Deliberate corpus work by user via review-questions.` |
| Update (lens) | `- {ISO-date}: lens reassigned from {old-lens} to {new-lens} — {reason}. Deliberate corpus work by user via review-questions.` |
| Retire | `- {ISO-date}: retired — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (retiring question) | `- {ISO-date}: merged into {surviving-id} — {reason}. Deliberate corpus work by user via review-questions.` |
| Merge (surviving question) | `- {ISO-date}: merged in {retired-id} — {reason}. Deliberate corpus work by user via review-questions.` followed by concatenated retiring history with each entry prefixed `(from merged question {retired-id})` |

Element 3 enumerates this table verbatim.

---

## Cross-source parity audit table

The evaluator's Phase S6 runs paired-grep verification:

| Element | Canonical source | Verification |
|---|---|---|
| Element 3 (questions-index mutations) | Source 1 (bcf-1-3 File 5) | Top-level keys + per-entry keys + status enum + brand-specific no-total_questions |
| Element 3 (question-detail mutations) | Source 2 (bcf-1-3 File 6) | Sections in order + History append shape |
| Element 3 (framework-detail mutations) | Source 3 (bcf-1-3 File 7) | Sections in order + lens-rename cross-file sweep |
| Element 3 (per-mutation history-entry shapes) | Source 4 | All seven shapes match the table verbatim + provenance marker substring verbatim |

## Live-files-win override

If the live bcf-1-3 File 5/6/7 disagrees with the briefing's quotes, the live file wins. Re-read at runtime via:

```
rg -n -A 20 'File 5 of 8|File 6 of 8|File 7 of 8' .frameworks/brand/routes/init/SKILL.md
```

If the live `.frameworks/brand/routes/category-retrospective/SKILL.md` Element 2 carries a different provenance marker substring than the briefing names, the retrospective wins for the distinguishing-marker contract; align review-questions' provenance marker substring accordingly (the substrings must distinguish — they cannot be identical).
