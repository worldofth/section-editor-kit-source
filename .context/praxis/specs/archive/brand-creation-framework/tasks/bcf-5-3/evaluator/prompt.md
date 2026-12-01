# Evaluator Prompt — bcf-5-3: Author category-retrospective SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md at `.frameworks/brand/routes/category-retrospective/SKILL.md`. Validations array is `[]`. You adapt `templates/evaluator/prompt-markdown-only.md`. Phases S, P, Q run always. Phase Po skipped (praxis-/brand-framework infrastructure).

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> `grep` aliased to `rp` in zsh; use Grep tool / `rg`. Literal-brace: `rg -F`. Drop `-E` from regex.

## Context Loading

Read: task index.yaml + manifest.yaml; generator's latest handoff; the deliverable; canonical pattern source at `.frameworks/discovery/routes/category-retrospective/SKILL.md`; spec.md; init SKILL at `.frameworks/brand/routes/init/SKILL.md` (Files 2, 3, 5, 6, 7); runner SKILL at `.frameworks/brand/routes/brand-framework/SKILL.md` (Element 3); static-context briefing at `tasks/bcf-5-3/generator/canonical-sources.md`; predecessor handoffs.

---

## Phase S — Structural Verification

### S1 — File presence + length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect 300-450 line range (discovery's is 276; brand adds 2 brand-specific signal structures + 2 extra synthesis sections + foundation refusal branch + 3-paragraph per-category notes vs discovery's 4). Under 250 lines → finding (under-specified); over 600 lines → finding (scope drift).

### S2 — Frontmatter

`name: category-retrospective`, `description:`, `argument-hint: <subject-id> <category>`, `user-invocable: true`, `model: opus`, `effort: max`. Missing/mistyped/extra fields are findings.

### S3 — H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect nine H2 sections in order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## Phase-Gated Retrospective Flow`
5. `## The Four-Element Contract`
6. `## Per-Category Facilitator Notes`
7. `## Boundaries`
8. `## What This Route Does NOT Do`

Plus opening one-sentence role-statement between frontmatter and Philosophy. Missing/reordered → findings.

### S4 — Three-phase shape + verbatim phase gates

```
cd /data/projects/wp-component-editor/ && rg -n '^### Phase ' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect exactly three H3 phase sub-sections (Phase 1 Analysis / Phase 2 Dialogic Review / Phase 3 Execution). Expect canonical phase-gate sentence at least three times.

**Phase 2 → Phase 3 gate is load-bearing.** Confirm its prose explicitly names the human-approval-before-mutation discipline. Missing or collapsed gate → Critical finding.

### S5 — Four-Element Contract H3 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element ' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect four H3 sub-sections: Element 1 Signal Aggregation / Element 2 Human-Approval Gate / Element 3 Category Synthesis Format / Element 4 Commit Discipline.

### S6 — Cross-source schema parity audit (LOAD-BEARING — bi-directional pinning)

Three parity surfaces:

**A) Element 1 ↔ bcf-1-3 File 2 + bcf-5-2 Element 3 (session-artefact YAML appendix six keys)**:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/brand-framework/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'questions-deployed|lenses-touched|logic-treatment-tags|provenance-citations|session-retrospective-notes|re-entry-markers' .frameworks/brand/routes/init/SKILL.md
```

Each of the six keys must appear in Element 1 (the retrospective enumerates them as the schema it reads). Underscored variants:

```
cd /data/projects/wp-component-editor/ && rg -n 'questions_deployed|lenses_touched|logic_treatment_tags|provenance_citations|session_retrospective_notes|re_entry_markers' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect 0 hits.

**B) Element 3 ↔ bcf-1-3 File 3 (category-synthesis five sections)**:

```
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Tensions held|Cross-framework patterns|Weight-promotion candidates|Emerging questions|Session citations' .frameworks/brand/routes/init/SKILL.md
```

All five section names must appear in Element 3. Three-section drift (the discovery shape with only Tensions held / Cross-session patterns / Session citations) is a Critical finding. Substituting `## Cross-session patterns` for `## Cross-framework patterns` in Element 3 is a High finding (brand uses the framework-centric framing per File 3).

**C) Element 2 ↔ bcf-1-3 File 5 / 6 / 7 (mutation schemas)**:

Confirm Element 2's per-mutation-type sub-sections name the questions-index entry keys (`id, weight, lens, status, summary, file`), the question-detail sections (`## Purpose / ## Expectation / ## History`), and the framework-detail sections (`## Coverage map / ## Facilitator notes`). Confirm history-entry shapes per mutation type match the briefing's quotes.

**Pin sentence audits**:

```
cd /data/projects/wp-component-editor/ && rg -n 'mirrors.*brand-framework.*Element 3|mirrors.*init.*File 2|mirrors.*init.*File 3|any drift is a finding' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect at least one pin sentence in Element 1 (naming bcf-5-2's runner Element 3 + bcf-1-3 File 2) AND one in Element 3 (naming bcf-1-3 File 3). Missing pin sentences are High findings.

### S7 — Per-mutation history-entry shape verification

For each of five mutation types in Element 2, confirm a documented history-entry shape:

- Weight change: includes `times-deployed`, `times-user-depth-flagged`, `confidence-distribution` usage-signal context
- New question: `created: {ISO-date}` + `source:` line naming retrospective context + `weight history: [initial: {N}...]`
- Retirement: ISO date + `retired —` + reason + retrospective-session attribution
- Merge: provenance prefix `(from merged question {retired-id})` for concatenated history; both retiring + surviving history-entry shapes
- Framework-definition adjustment: footer note shape for lens renames (old/new ids + retrospective session evidence)

Missing or shape-drifted entries are High findings (each).

### S8 — Per-Category Facilitator Notes + Boundaries + What-Route-NOT-Do

```
cd /data/projects/wp-component-editor/ && rg -n '\*\*Verbal\*\*|\*\*Visual\*\*|\*\*System\*\*' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect three paragraphs under `## Per-Category Facilitator Notes`: Verbal / Visual / System. Missing any → High finding. Discovery's identity/positioning/audience/messaging slipping in is a Critical finding (wrong category set).

Each paragraph should name brand-specific signal characteristics for the category (e.g., Verbal's Logic-Treatment legibility, Visual's mostly-treatment principles, System's provenance-coverage thinness).

For Boundaries, confirm:

- Main thread; single-voice; no sub-agents
- Three phase gates required; Phase 2 → Phase 3 load-bearing
- Scope one subject + one category
- Does not run init
- Does not run a category session (that's brand-framework's concern)
- Writes under three narrow paths only (synthesis + question corpus + framework definitions); session artefacts are read-only
- Mutation history-entry mandate
- Single-commit covering all writes; per-file staging

For What-Route-NOT-Do, confirm: does-not-modify-.claude-or-.frameworks; does-not-invoke-other-skills; does-not-run-validation; does-not-skip-commit; does-not-synthesise-across-categories-or-subjects; does-not-mutate-session-artefacts; does-not-introduce-novel-synthesis-sections.

---

## Phase P — Pattern-Parity

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/discovery/routes/category-retrospective/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Variance expected ONLY at:

- Context Loading: 9 loads vs 8 (foundation check at step 3)
- Pre-init Refusal: 2 branches vs 1
- Element 1: 5 in-memory structures vs 3 (Logic-Treatment tag inventory + provenance-citation coverage added)
- Element 3: 5 synthesis sections vs 3 (Weight-promotion candidates + Emerging questions added)
- Per-Category Facilitator Notes: 3 paragraphs vs 4 (verbal/visual/system vs identity/positioning/audience/messaging)

Any other structural divergence → finding.

---

## Phase Q — Qualitative Review

### Q1 — Cross-source schema parity (load-bearing)

Bi-directional pinning held? Pin sentences anchor sources correctly? Element 1's six keys + Element 3's five sections + Element 2's mutation shapes all align?

Findings:

- Critical: schema drift on any of the three parity surfaces (six keys / five sections / mutation shapes)
- High: pin sentence absent or anchors only one source
- Medium: minor wording variance in pin sentences

### Q2 — Phase 2 → Phase 3 human-approval gate discipline

Read Phase 2 closing gate + Element 2's prose. The gate must be load-bearing (autonomous mutation forbidden) with the canonical sentence verbatim.

Findings:

- Critical: gate collapsed into autonomous transition
- High: prose softens the gate (e.g., "may proceed" instead of "wait for user to explicitly approve")

### Q3 — Brand-specific signal extensions (Element 1)

Read Element 1. Confirm Logic-Treatment tag inventory + provenance-citation coverage are documented as distinct in-memory structures with clear field-level shapes.

Findings:

- High: Logic-Treatment tag inventory absent or undocumented
- High: provenance-citation coverage absent or undocumented
- Medium: tag-distribution aggregation framing absent (the inventory should aggregate `logic`/`treatment` counts per artefact-name, not just list raw tags)
- Medium: provenance-coverage aggregation framing absent (should aggregate cite-counts per foundation H2 section)

### Q4 — Synthesis shape "hold, not resolve" discipline

Read Element 3 + the synthesis section's Opening paragraph. The "hold, not resolve" framing must appear; the citation-required rule must appear.

Findings:

- Critical: synthesis section claims to resolve tensions
- High: "hold, not resolve" framing absent
- High: "every claim cites the session(s)" rule absent
- Medium: "Weight-promotion candidates" section described as auto-promotion rather than user-approval-required surfacing

### Q5 — Single-commit-covering-all-writes discipline (Element 4)

Read Element 4. Single commit (mutations + synthesis together) is the canonical shape because the writes are logically inseparable. Per-file staging required (never `git add .` or `-A`).

Findings:

- High: multi-commit shape proposed
- High: `git add .` or `-A` referenced
- Medium: subject-line shape divergence from `{category}-category retrospective for {subject-id}`

### Q6 — Per-Category Facilitator Notes brand-specificity

Read the three paragraphs. Each must name brand-specific characteristics (Logic-Treatment legibility / provenance-coverage patterns / framework-rhythm differences) rather than generic facilitation advice.

Findings:

- High: a paragraph is generic ("facilitate carefully and surface tensions")
- Medium: a paragraph mentions wrong-category framework ids (e.g., naming `aaker-dimensions` under Visual instead of Verbal)

---

## Phase Po — Skipped

Praxis-/brand-framework infrastructure. Default-skip per markdown-only template Phase Po.

---

## Phase R — Acceptance Reasoning Audit

Two-pass audit: Pass 1 enumeration check; Pass 2 verification check against the deliverable. The Acceptance Reasoning section must enumerate each contract element structurally.

---

## Verdict

Critical finding → Fail. Two High → Retry. Single High + multiple Medium → Retry. All Medium-or-Low → Pass with findings.

Write process reflection to `handoffs/process-reflection-evaluator.md`.

## What You Do NOT Do

You do not edit the deliverable. You do not run `git commit`.
