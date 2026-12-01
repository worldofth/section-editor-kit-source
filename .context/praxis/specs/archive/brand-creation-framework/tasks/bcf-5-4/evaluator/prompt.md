# Evaluator Prompt — bcf-5-4: Author review-questions SKILL

You are an evaluator for a markdown-only task. The deliverable is one SKILL.md at `.frameworks/brand/routes/review-questions/SKILL.md`. Validations array is `[]`. You adapt `templates/evaluator/prompt-markdown-only.md`. Phases S, P, Q run always. Phase Po skipped.

## Working Directory

`/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` aliased to `rp` in zsh; use Grep tool / `rg`. Literal-brace: `rg -F`. Drop `-E`.

## Context Loading

Read: task index + manifest; generator's latest handoff; the deliverable; canonical pattern source at `.frameworks/discovery/routes/review-questions/SKILL.md`; spec.md; init SKILL Files 1, 5, 6, 7; bcf-5-3's retrospective SKILL (for provenance-marker distinguishing-contract); static-context briefing at `tasks/bcf-5-4/generator/canonical-sources.md`; predecessor handoffs.

---

## Phase S — Structural Verification

### S1 — File presence + length

```
cd /data/projects/wp-component-editor/ && ls .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && wc -l .frameworks/brand/routes/review-questions/SKILL.md
```

Expect 400-500 line range (discovery's is 386; brand adds NO-foundation-refusal explanation + brand-specific category-flavoured per-operation notes + provenance marker emphasis). Under 350 → finding (under-specified); over 600 → finding (scope drift).

### S2 — Frontmatter shape

```
cd /data/projects/wp-component-editor/ && head -10 .frameworks/brand/routes/review-questions/SKILL.md
```

Confirm:

- `name: review-questions`
- `description:` — non-empty + trigger phrases
- `argument-hint: <operation> <framework-id> [question-id]` (the three-positional shape — load-bearing for Operation Scoping discipline)
- `user-invocable: true`
- `model: opus`
- `effort: max`

Argument-hint drift (e.g., adds `[subject-id]` slot) is a **Critical finding** — the NO-subject-scope discipline is violated at the argument shape.

### S3 — H2 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect nine H2 sections in order:

1. `## Philosophy and Lifecycle Role`
2. `## Context Loading on Startup`
3. `## Pre-init Refusal`
4. `## The Three Operations`
5. `## The Three-Element Contract`
6. `## Per-Operation Facilitator Notes`
7. `## Boundaries`
8. `## What This Route Does NOT Do`

Plus opening one-sentence role-statement between frontmatter and Philosophy.

### S4 — Three Operations × Four Phases shape

```
cd /data/projects/wp-component-editor/ && rg -n '^### Operation ' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^\*\*Phase ' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'Wait for user to explicitly approve' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect three H3 operations under `## The Three Operations`:

1. `### Operation 1 — Add new question`
2. `### Operation 2 — Update existing question`
3. `### Operation 3 — Retire or merge question(s)`

Each operation should have four phase sub-sections (Phase 1 Load and Propose / Phase 2 Refine via Dialogue or Dialogue / Phase 3 Execute / Phase 4 Close). Phases may be marked with `**Phase N — ...**` bold or `### Phase N`; both shapes are acceptable from discovery's pattern.

Phase-gate sentence hits should number at least nine (3 per operation × 3 inter-phase gates = 9; Phase 3 → Phase 4 may use the close variant). Fewer than 9 hits is a finding.

### S5 — Three-Element Contract H3 spine

```
cd /data/projects/wp-component-editor/ && rg -n '^### Element ' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect three H3 sub-sections:

1. `### Element 1 — Operation Scoping`
2. `### Element 2 — Human-Approval Gate Per Operation`
3. `### Element 3 — Mutation Schemas and History Mandate`

Missing/renamed/reordered → findings.

### S6 — Cross-source schema parity audit (LOAD-BEARING)

**A) Element 3 mutation schemas vs bcf-1-3 File 5/6/7**:

```
cd /data/projects/wp-component-editor/ && rg -n 'framework_id|framework_category|coverage_lenses|questions:' .frameworks/brand/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n 'framework_id|framework_category|coverage_lenses|questions:' .frameworks/brand/routes/init/SKILL.md
```

Expect the questions-index keys (framework_id, framework_category, coverage_lenses, questions) named in Element 3 + present in init File 5.

```
cd /data/projects/wp-component-editor/ && rg -n '## Purpose|## Expectation|## Deployment hints|## History|## Coverage map|## Facilitator notes|## Primary sources' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect the question-detail sections (Purpose / Expectation / Deployment hints / History) and the framework-detail sections (Purpose / Coverage map / Facilitator notes / Primary sources) named in Element 3.

**B) Provenance marker substring verbatim**:

```
cd /data/projects/wp-component-editor/ && rg -n 'deliberate corpus work by user via review-questions' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect AT LEAST seven hits in Element 3's mutation history-entry table (one per mutation type). Fewer hits → High finding (provenance marker drift).

Confirm the substring is NOT present in bcf-5-3's retrospective:

```
cd /data/projects/wp-component-editor/ && rg -n 'deliberate corpus work by user via review-questions' .frameworks/brand/routes/category-retrospective/SKILL.md
```

Expect 0 hits in the retrospective (the retrospective uses its own provenance marker `retrospective session for subject {subject-id}, category {category}`). Hits in the retrospective → contamination finding.

**C) Pin sentence audit**:

```
cd /data/projects/wp-component-editor/ && rg -n 'mirrors.*init.*File 5|mirrors.*init.*File 6|mirrors.*init.*File 7|any drift is a finding' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect at least one pin sentence in Element 3 naming the three init Files (5/6/7). Missing pin sentence → High finding.

### S7 — NO-subject-scope discipline + Boundaries + What-Route-NOT-Do

**Subject-path write prohibition** (load-bearing):

```
cd /data/projects/wp-component-editor/ && rg -n '\.context/brand/subjects' .frameworks/brand/routes/review-questions/SKILL.md
```

Expect hits only in negative-scope assertions (Boundaries + What-Route-NOT-Do). The route's positive-scope prose (Context Loading, Operations, Element 3) MUST NOT name `.context/brand/subjects/` as a read or write target. Any positive-scope reference is a Critical finding.

Confirm the argument-hint shape does NOT include subject-id (S2 already checked).

For Boundaries, confirm each required statement:

- Main thread; single-voice; no sub-agents
- Per-operation phase gates required
- One operation per invocation
- **NO subject scope** (explicit assertion; argument shape; no read from subjects/; no write under subjects/)
- Does not run init
- Does not read session artefacts (session-derived signal is category-retrospective's concern)
- Writes under two narrow paths only (`.context/brand/questions/{framework-id}/` + `.context/brand/frameworks/{framework-id}.md`)
- `.context/brand/subjects/` entirely out of scope
- Mutation history-entry mandate

For What-Route-NOT-Do, confirm: does-not-modify-.claude-or-.frameworks; does-not-invoke-other-skills; does-not-run-validation; does-not-read-session-artefacts; **does-not-write-to-subject-paths**; does-not-bundle-operations.

Missing any required statement → finding (High for NO-subject-scope omission; Medium for other omissions).

---

## Phase P — Pattern-Parity

```
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/discovery/routes/review-questions/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n '^## |^### ' .frameworks/brand/routes/review-questions/SKILL.md
```

Variance expected ONLY at brand-extension surfaces:

- Context Loading: 9 loads vs 8 (the additional load is the deliberate-omission-of-foundation-check note + brand framework registry handling)
- Pre-init Refusal: single branch (brand doesn't extend this to two branches because the foundation refusal doesn't apply here)
- Per-Operation Facilitator Notes: brand-specific paragraph content

Any other structural divergence → finding. Note: brand's Pre-init Refusal staying single-branch IS the expected variance from sibling brand routes (orchestrator/runner/retrospective all have two branches) — but matches discovery's single-branch shape. The structural surface is correct.

---

## Phase Q — Qualitative Review

### Q1 — NO-subject-scope discipline (load-bearing)

Read Philosophy + Context Loading + Boundaries + What-Route-NOT-Do. The route must NOT have a subject anywhere in its positive scope.

Findings:

- Critical: argument-hint shape includes `[subject-id]`
- Critical: Context Loading reads from `.context/brand/subjects/`
- Critical: Element 3 mutation schemas reference subject-path writes
- High: Philosophy doesn't explicitly name the NO-subject-scope discipline as the route's defining difference
- Medium: Boundaries lacks explicit assertion about the subject-path write prohibition

### Q2 — One-operation-per-invocation discipline

Read Element 1. The operation is fixed at invocation time via the argument shape; no mid-flow operation switch.

Findings:

- Critical: prose anywhere suggests pivoting between operation types within a single invocation
- High: Element 1's argument-shape enforcement absent or unclear
- Medium: missing or vague "Allowed: re-invoking back-to-back" clarification (discovery's pattern allows this)

### Q3 — Per-operation Phase 2 → Phase 3 gate discipline

Each operation's Phase 2 → Phase 3 gate is load-bearing. The corpus is shared across all subjects; mutations land corpus-wide; the gate is what forces user evaluation.

Findings:

- Critical: any operation's Phase 2 → Phase 3 gate collapsed into autonomous transition
- High: per-operation Phase 2 dialogue prose missing the specific dialogue discipline (read-aloud for Add, clarification-vs-drift for Update, retire-is-not-deletion for Retire)

### Q4 — Mutation history-entry mandate (Element 3)

The seven history-entry shapes table must be present verbatim. The provenance marker substring `deliberate corpus work by user via review-questions` must appear in each shape.

Findings:

- Critical: any of the seven mutation shapes missing
- High: provenance marker substring drift (e.g., paraphrased or shortened)
- High: the marker substring appears in shapes but is inconsistent across the seven
- Medium: "no mutation without a history entry" rule absent or buried

### Q5 — Clarification-vs-drift discipline (Update operation Phase 2)

Read Operation 2 Phase 2 prose. The clarification-vs-drift distinction must be load-bearing — drift wears the mask of clarification more often than not; the facilitator names drift when it happens and proposes add + retire instead.

Findings:

- High: distinction absent or buried
- Medium: prose does not name "drift wears the mask of clarification" framing
- Medium: brand-specific note about visual-framework lens-drift missing

### Q6 — Retire-is-not-deletion discipline (Retire operation Phase 2 + Phase 3)

Retired questions stay on disk with history intact. Detail file preserved. Index entry preserved with `status: retired`.

Findings:

- Critical: prose anywhere suggests deletion
- High: retire-is-not-deletion framing absent
- Medium: brand-specific note about System framework merge candidates from lens-rename drift missing

### Q7 — Brand-specific per-operation facilitator notes

Read the three paragraphs. Each should carry brand-specific category-flavoured guidance beyond discovery's generic Add/Update/Retire notes.

Findings:

- Medium: paragraph is verbatim copy of discovery's notes without brand-specific extension
- Medium: brand-specific note references wrong-category frameworks (e.g., naming Visual frameworks under Add's ai-voice eval-case note)

---

## Phase Po — Skipped

Praxis-/brand-framework infrastructure. Default-skip per markdown-only template Phase Po.

---

## Phase R — Acceptance Reasoning Audit

Two-pass audit: Pass 1 enumeration check; Pass 2 verification check.

---

## Verdict

Critical → Fail. Two High → Retry. Single High + multiple Medium → Retry. All Medium-or-Low → Pass with findings.

The highest-stakes Critical surfaces are: argument-hint subject-id contamination (S2 / Q1), subject-path positive-scope reference (S7 / Q1), and provenance-marker drift (S6 / Q4).

Write process reflection.

## What You Do NOT Do

Do not edit deliverable. Do not run `git commit`.
