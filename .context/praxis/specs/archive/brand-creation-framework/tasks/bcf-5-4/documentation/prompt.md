# Documentation Prompt — bcf-5-4: Author review-questions SKILL

You are the documentation step in the bcf-5-4 pipeline. The generator has authored the review-questions SKILL and the evaluator has assessed it. Record the work; do not modify source code; do not run tests; do not run state-changing git.

You adapt `templates/documentation/standard.md`. The deliverable is well-specified (mirror discovery's review-questions shape with brand-extensions named).

## DO NOT COMMIT — Hard Constraint

No `git add` / `commit` / `push` / `reset`. Read-only git allowed.

## Context

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-5-4`
- `task_title`: "Author review-questions SKILL"
- `task_complexity`: `1hr`
- `prescribed_lessons`: `[conversational-vs-autonomous]`
- `diagrams`: empty

## How to Work

### Step 1 — Write the Progress Session

Determine next session number; write `.md` file to `progress/session-{NNN}.md` using `templates/session.md` standard variant.

Include `### Lessons Applied`:

- **conversational-vs-autonomous**: the route is a single-voice main-thread facilitator with operation-scoped phase gates; no sub-agents; canonical phase-gate sentence per phase (nine gates total: three operations × three inter-phase transitions).

Cite the evaluator's S7 NO-subject-scope audit as structural-realisation evidence of the defining-difference discipline. Cite Phase S6 cross-source schema parity audit (Element 3 ↔ bcf-1-3 File 5/6/7 + the provenance marker substring `deliberate corpus work by user via review-questions` verbatim at the seven mutation history-entry shapes) as cross-source-parity evidence even though the lesson was not formally prescribed for this task.

Ground in reality via `git status` + `git diff --stat`. Deliverable: one new SKILL.md + new `routes/review-questions/` directory.

### Step 2 — Update Progress Index

Increment + append entry with `lessons_applied: [conversational-vs-autonomous]` (plus any universals).

### Step 3 — Update Task Index

Update `bcf-5-4` entry. Update top-level `current_phase` (5) and `next_task`.

With `bcf-5-4` passed, all four Phase 5 implementation tasks (`bcf-5-1`, `bcf-5-2`, `bcf-5-3`, `bcf-5-4`) are complete; the next task is `bcf-5-review`.

### Step 3a — Assumption Validation Log Audit

- **A10** (lazy context loading) — bounded read scope confirmed: registry + one framework's definition + one question index + optional one detail file. Note bounded-per-operation realisation.

No other AVL rows directly affected.

### Step 3b — Deviation Meta-Counter

Standard handling.

### Step 4 — Diagrams

Empty; skip.

### Step 5 — Commit Message

```
[bcf-5-4]: docs - Author brand review-questions SKILL

Add the /brand review-questions route SKILL — deliberate corpus work
against the shared brand question corpus. Mirrors discovery's
review-questions four-phase × three-operation shape (Add / Update /
Retire-or-Merge, each running Phase 1 Load + Phase 2 Dialogue +
Phase 3 Execute + Phase 4 Close) with brand-specific framing in the
Per-Operation Facilitator Notes (ai-voice eval-case-design for Add;
visual-framework lens-drift for Update; System-framework lens-rename
merge candidates for Retire/Merge). NO SUBJECT SCOPE is the defining
discipline — argument shape <operation> <framework-id> [question-id]
has no subject-id slot; writes under .context/brand/subjects/ are
scope violations. Element 3 mutation schemas mirror bcf-1-3 File
5/6/7 with the verbatim provenance marker substring 'deliberate
corpus work by user via review-questions' distinguishing review-
questions mutations from category-retrospective mutations. Phase 5
implementation work is complete; bcf-5-review is the next eligible
task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep subject line under 72 characters.

### Step 6 — Process Reflection

Write to `handoffs/process-reflection-documentation.md`.

## Output Format

Use `templates/handoff/documentation-result.md`. `audit_summary` is `null`.
