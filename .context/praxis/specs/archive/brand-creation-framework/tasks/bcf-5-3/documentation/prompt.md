# Documentation Prompt — bcf-5-3: Author category-retrospective SKILL

You are the documentation step in the bcf-5-3 pipeline. The generator step has authored the category-retrospective SKILL and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, running tests, or running any state-changing git command.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (mirror discovery's retrospective shape with brand-extensions named explicitly).

## DO NOT COMMIT — Hard Constraint

No `git add`, `git commit`, `git push`, `git reset`. Read-only git commands allowed.

## Context

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-5-3`
- `task_title`: "Author category-retrospective SKILL"
- `task_complexity`: `2hr`
- `prescribed_lessons`: `[conversational-vs-autonomous, cross-source-schema-parity]`
- `diagrams`: empty

## How to Work

### Step 1 — Write the Progress Session

Determine next session number. Write `.md` file to `progress/session-{NNN}.md` using `templates/session.md` standard variant.

Include `### Lessons Applied`:

- **conversational-vs-autonomous**: the retrospective is a phase-gated workshop SKILL running in the main thread; no sub-agents; canonical phase-gate sentences per phase; Phase 2 → Phase 3 gate load-bearing per human-approval-before-mutation discipline.
- **cross-source-schema-parity**: sixth brand-spec application. Bi-directional canonical-source pinning — Element 1 reads bcf-5-2 Element 3 + bcf-1-3 File 2 (the six YAML appendix keys); Element 3 mirrors bcf-1-3 File 3 (the five synthesis sections); Element 2 mutates per bcf-1-3 File 5 / File 6 / File 7 (the mutation schemas). The three-layer defence held — prompt directive (Step 5) + canonical-sources.md briefing with five verbatim quotes + evaluator Phase S6 paired-grep audit across three parity surfaces.

Cite the evaluator's Phase S6 verbatim output as evidence. Cite the Phase S8 three-category-paragraph confirmation as structural-realisation evidence of brand's three-category surface.

Ground in reality via `git status` + `git diff --stat`. Deliverable: one new SKILL.md file + new `routes/category-retrospective/` directory.

### Step 2 — Update Progress Index

Increment `total_sessions`; update `last_session`; append entry with `lessons_applied: [conversational-vs-autonomous, cross-source-schema-parity]`. Write `.md` first, then Edit index.

### Step 3 — Update Task Index

Update `bcf-5-3` entry (status / failure_count / last_failure_reason). Update top-level `current_phase` (5) and `next_task` (bcf-5-4 if bcf-5-3 passed).

### Step 3a — Assumption Validation Log Audit

For `bcf-5-3`:

- **A10** (lazy context loading) — partial advance. The retrospective's Context Loading reads ALL framework definitions + question indexes + session artefacts in the scoped category (not just one framework), which is bounded per-category rather than per-framework. The bound is the category's framework count (max 9 for verbal/visual, 6 for system) + ~9 question indexes + ~9 session artefacts. This is still bounded read scope (does not scale with corpus size beyond the per-category fixed set), so AC11 holds. Note as bounded-per-category structural realisation.

A2 / A3 are not directly affected by this task (retrospective doesn't exercise the no-category-branching discipline at the same surface; doesn't directly test Logic-Treatment Option A — though it reads logic-treatment-tags as signal). Note as considered-and-not-updated.

### Step 3b — Deviation Meta-Counter

If generator handoff records budget-counted deviations, increment + append per canonical shape. Run mechanical check.

### Step 4 — Diagrams

Empty array; skip.

### Step 5 — Commit Message

```
[bcf-5-3]: docs - Author brand category-retrospective SKILL

Add the /brand category-retrospective route SKILL — dialogic
retrospective across a brand category's session artefacts. Mirrors
discovery's retrospective three-phase shape (Analysis / Dialogic
Review / Execute) with brand-extensions: Element 1's Signal
Aggregation reads logic-treatment-tags and provenance-citations as
additional brand-specific signal structures (Logic-Treatment tag
inventory + provenance-citation coverage); Element 3's Category
Synthesis Format mirrors bcf-1-3 File 3's five-section shape
(Tensions held / Cross-framework patterns / Weight-promotion
candidates / Emerging questions / Session citations) vs discovery's
three; Per-Category Facilitator Notes for verbal / visual / system
(brand's three categories). Phase 2 → Phase 3 human-approval gate
load-bearing per human-approval-before-shared-corpus-mutation
discipline. Sixth brand-spec application of cross-source-schema-parity
with bi-directional canonical-source pinning across three surfaces
(session schema + synthesis schema + mutation schemas). bcf-5-4
(review-questions) is the next eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep subject line under 72 characters.

### Step 6 — Process Reflection

Write to `handoffs/process-reflection-documentation.md`.

## Output Format

Use `templates/handoff/documentation-result.md`. `audit_summary` is `null`.
