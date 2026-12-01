# Predecessor Output — Phase 8 (e2e-8-1)

This file carries the verbatim public-API surface the generator will read or write to. Paths are absolute. Use this file to ground prompts, citations, and acceptance criteria — do NOT re-derive these shapes by re-reading the source files at runtime unless you need a section the briefing did not capture.

---

## File 1 — `.context/praxis/lessons/index.yaml`

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml`

**Current shape (header, lines 1–10)**:

```yaml
total_lessons: 47
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

categories:
  - platform       # Claude Code / praxis infrastructure
  - architecture   # Code structure, patterns, abstractions
  - testing        # Test patterns, mocks, fixtures
  - process        # Workflow, task management, review practices
  - react          # React-specific patterns
```

**Entry shape** (representative — last three Phase 7.6 entries, lines 277–292):

```yaml
  - id: audit-procedure-as-template-deliverable
    weight: 4
    category: process
    summary: "An audit's deliverable IS the audit's primary output, not an afterthought — and the eight-section structure (header / summary / step-by-step procedure / findings / recommendations / cleanup invariant / git status confirmation) is the discipline that prevents fabricated catch claims and keeps successive audit cycles comparable. Codified at template level in templates/generator/playwright-deliberate-regression-audit.md (Default Deliverable Structure section) and templates/generator/audit.md (parent's eight-section default). Three consecutive applications across automated-e2e-tests Phase 7 / 7.5 / 7.6 (each producing a MISSED verdict; each deliverable preserved byte-identical alongside the next, never overwritten); the structure's discipline was load-bearing for cross-cycle review comparison."
    file: audit-procedure-as-template-deliverable.md

  - id: chain-as-codepath-pair-not-single-coverage
    weight: 4
    category: testing
    summary: "..."
    file: chain-as-codepath-pair-not-single-coverage.md

  - id: bundle-rebuild-precondition-for-typescript-regressions
    weight: 5
    category: testing
    summary: "..."
    file: bundle-rebuild-precondition-for-typescript-regressions.md
```

**Required fields per entry**: `id`, `weight`, `category`, `summary`, `file`. All five MUST be present. Order MUST match the example above.

**Mutation discipline for this task**:
- Append new entries at the end of the `lessons:` array (after `bundle-rebuild-precondition-for-typescript-regressions`)
- Increment `total_lessons:` from `47` to `47 + N` (N = number of new lessons authored)
- Do NOT modify any existing entry
- Do NOT modify the `weight_scale:` or `categories:` blocks

---

## File 2 — `.context/praxis/templates/lesson-detail.md`

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/templates/lesson-detail.md`

**Current shape (full file, 16 lines)**:

```markdown
# [Concise lesson title]

**What we learned**: [Core insight -- 1-2 sentences]

**Origin story**: [Which task/session revealed this, what happened]

**When it applies**:
- [Situation 1]
- [Situation 2]

**Counter-examples**:
- [When this lesson doesn't apply]
- [What to do instead in those cases]

**Validation**: [How many times proven, which specs/tasks validated it]
```

**Required sections** (in order, all five required, no others):

1. `# {Title}` (h1, concise lesson title — should match the spirit of the index `summary` field's leading clause)
2. `**What we learned**: {1-2 sentences}` — core insight
3. `**Origin story**: {paragraph naming task IDs and handoff paths}` — audit trail to evidence
4. `**When it applies**:` (bulleted list of situations)
5. `**Counter-examples**:` (bulleted list of when-not + what-to-do-instead)
6. `**Validation**: {N times proven, which specs/tasks}` — evidence summary

The h1 title is conventionally a short noun-phrase (e.g., "Bundle rebuild precondition for TypeScript-layer regression audits", "Chain as codepath-pair, not single coverage"). Do not author docstring-style titles.

---

## File 3 — `.context/praxis/templates/lessons-index.yaml`

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/templates/lessons-index.yaml`

**Current shape (full file, 11 lines)**:

```yaml
total_lessons: 0
weight_scale: "1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"

categories:
  - platform       # Claude Code / praxis infrastructure
  - architecture   # Code structure, patterns, abstractions
  - testing        # Test patterns, mocks, fixtures
  - process        # Workflow, task management, review practices

lessons: []
```

Note: the live `index.yaml` adds `react` as a fifth category (line 9); the template stub is older and does NOT include it. This is acceptable — the live index is the source of truth for category enumeration.

---

## File 4 — `.context/praxis/specs/automated-e2e-tests/spec.md` (Assumption Validation Log)

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/spec.md`

**Section to read**: lines 61–88 (the Assumption Validation Log table + status-lifecycle legend).

**Row shape** (header at line 61, separator at line 62):

```
| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
```

**Rows of interest** (you may modify ONLY these three; do NOT modify other rows):

- **A2** (line 64) — pwtrace sufficiency. Current Status: "Pending — carry forward to Phase 9".
- **A8** (line 70) — scope-change-vs-regression heuristic reliability. Current Status: "Pending — carry forward to Phase 9".
- **A10** (line 72) — deliberate-regression catch within one run. Current Status: "Invalidated".

**Mutation discipline**:
- Modify only the four columns of A2, A8, A10: Current Status, Validated When, Validation Method, Outcome.
- Do NOT add new rows.
- Do NOT modify the Assumption text (column 2) or Initial Status (column 3) or other rows.
- Status Lifecycle legend lines (74–79) are documentation; do NOT modify.

---

## File 5 — `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` (e2e-8-1 entry)

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`

**e2e-8-1 entry** (lines 689–704):

```yaml
  - id: e2e-8-1
    title: "Capture new lessons emerging from phases 1–7 + optional route reference docs at .frameworks/praxis/routes/run-e2e/"
    phase: 8
    folder: tasks/e2e-8-1/
    default_model: sonnet
    status: pending
    complexity: 3hr
    dependencies: [e2e-6-1, e2e-7-2]
    validations: []
    advisory_template: generator/skill-implementation.md
    requires_human_review: false
    failure_count: 0
    last_failure_reason:
    diagrams: [architecture/overall-architecture.md]
    lessons: [acceptance-criteria, cross-source-schema-parity]
    deviations: []
```

**Mutation discipline**: do NOT modify this entry directly. The documentation step modifies status / failure_count / deviations as part of the standard Step 3 flow. The `folder:` field is already populated (set by create-next-task at folder-creation time).

---

## File 6 — `.context/praxis/diagrams/architecture/overall-architecture.md`

**Absolute path**: `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/overall-architecture.md`

**Current state**: file exists. Briefing recommendation is **no update warranted** for the five-layer testing-ecology row (e2e infrastructure is parallel to runtime behaviour, not embedded in it; no Phase 1–7.6 handoff surfaced an update request).

**If you decide to update**: append a row or section describing the five-layer testing ecology (Vitest unit / PHPUnit / Playwright spot-check / Playwright kitchen-sink / agent-browser exploratory). Document the update in handoffs/generator-result.md Files Changed AND in the documentation step's Step 4 (Diagram Evaluation).

**If you decide NOT to update**: document the no-op decision per `documentation/standard.md` Step 4 with rationale (the diagram is stable; e2e infrastructure is parallel; no handoff surfaced extraction pressure).

---

## File 7 — Optional `.frameworks/praxis/routes/run-e2e/` reference docs

**Absolute path**: `/data/projects/wp-component-editor/.frameworks/praxis/routes/run-e2e/`

**Current contents**:
- `SKILL.md` (323 lines) — the canonical run-e2e route documentation

**Briefing recommendation**: defer all three candidate reference docs (`report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`) with rationale documented in the generator handoff. Do NOT author unless evidence pushes back.

---

## Cross-Source Schema Parity Discipline

For each new lesson authored, FOUR sources must agree byte-identical on the lesson's `id`:

1. The detail file's filename: `.context/praxis/lessons/{id}.md`
2. The detail file's content: the h1 should align (slug-form of title) but is not strictly identical
3. The index entry's `id:` field
4. The index entry's `file:` field (must equal `{id}.md`)

The evaluator's Pattern-Parity phase greps for each new lesson's `id` across the lessons directory; mismatches are findings.
