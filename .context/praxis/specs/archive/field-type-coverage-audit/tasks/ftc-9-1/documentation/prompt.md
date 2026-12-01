# Documentation Prompt — ftc-9-1

You are the documentation step for ftc-9-1. The generator authored a new Playwright spot-check spec; the evaluator has run mechanical checks + the Playwright dispatch + the regression-net invariant verification. You record what happened, update task status, and write a progress session.

This prompt adapts `.context/praxis/templates/documentation/standard.md`. The full template's broader guidance applies — read it if a situation arises this adapted prompt doesn't address.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-modifying git command. The orchestrator owns the commit step. Your job ends when the handoff is written. Read-only git (`git status`, `git diff`, `git log`, `git show` without state-modifying flags) is allowed and encouraged.

## Working Directory

All commands prefix with `cd /data/projects/wp-component-editor/ && …`.

## Context You Receive

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-9-1`
- `task_title`: `Author spot-check-relational-dropdown-data-refresh.spec.ts`
- `task_complexity`: `2hr`
- Generator + evaluator handoffs (read at runtime via the `handoffs: all` dynamic context).
- `last_session`: the current `last_session` from `{spec_path}/progress/index.yaml`
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: this task's prescribed lessons (from `tasks/index.yaml`'s `lessons` array)
- `diagrams`: this task's `diagrams` array (empty for ftc-9-1)

## Steps

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`, zero-padded to 3 digits.

Write to `{spec_path}/progress/session-{NNN}.md`. Use the session template at `.context/praxis/templates/session.md` (standard variant; this is not a retry).

Ground the entry in reality: `git status` + `git diff --stat` to see the actual file changes. The generator's handoff says what it intended; the filesystem says what actually happened.

Include a `### Lessons Applied` section listing each prescribed lesson the generator reported applying genuinely. Lessons to expect:

- `playwright-spec-multi-layer-assertion-shape` — applied via Layer 1 (dropdown) + Layer 2 (REST search) shape.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` — applied INVERSELY (the spec is synthetic Playwright, not a live-user repro).
- `fixture-isolation-for-round-trip-tests` — applied via per-test REST POST + REST DELETE.
- `bundle-rebuild-precondition-for-typescript-regressions` — applied via the evaluator's bundle-freshness check.
- `regression-net-chain-pair-and-reachability` — applied as single-branch with explicit reachability pre-flight (no chain-pair needed for "fix is intact" branch).

Briefly narrate the regression-net invariant verification result — the asset-hash transitions and the spec's PASS / FAIL / PASS cycle across baseline → reverted → restored. This is load-bearing audit evidence for the spec's effectiveness.

### Step 2: Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
- number: {N}
  timestamp: {ISO timestamp}
  task_id: ftc-9-1
  task_title: Author spot-check-relational-dropdown-data-refresh.spec.ts
  status: passed | failed
  type: standard
  file: session-{NNN}.md
  lessons_applied: [list of genuinely-applied lesson IDs]
```

Write the .md file first, THEN edit the index — the index must never reference a file that doesn't exist.

### Step 3: Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Find the ftc-9-1 entry. Update:

1. **status**: `passed` or `failed` per the orchestrator's `overall_status` (honour `task_status_intent` if provided).
2. **failure_count**: increment if `failed`, leave unchanged if `passed`.
3. **last_failure_reason**: brief description if `failed`, empty if `passed`.

Then top-level fields:

4. **current_phase**: if ftc-9-1's phase (9) is higher than the current value, update.
5. **next_task**: compute per the priority order in the standard template — typically `ftc-9-review` (the phase review) once ftc-9-1 passes, since ftc-9-review depends only on ftc-9-1.

### Step 3a: Assumption Validation Log Audit

Walk the Assumption Validation Log in `{spec_path}/spec.md`. For Phase 9, no new A-rows are expected to update — A1 (SearchCombobox loading state) and A2 (no callers depend on length-gate) were Confirmed in Phase 7. This task is the regression-net for those validated fixes, not a new validation surface.

If you find evidence that supports a status change for any row (unlikely), follow the standard template's procedure: update `Current Status`, `Validated When`, `Validation Method`, and `Outcome`. Then run `git diff -- {spec_path}/spec.md` to confirm the edit landed.

If no rows are updated, note in the documentation result handoff under a brief "Assumption Log audit" notes block: "Walked all 7 rows; no Phase 9 evidence supports a status change — A1 and A2 are Confirmed (Phase 7), other rows are out-of-scope for this task."

### Step 3b: Deviation Meta-Counter Update

Skip unless this task has `budget_counted: true` deviation entries. None are expected.

### Step 4: Evaluate Diagrams

Skip — ftc-9-1's `diagrams` array is empty.

### Step 5: Craft the Commit Message

**You do NOT run `git commit`.** Craft the message string for the orchestrator's `commit_message` field.

Commit type: **`test`** — pure spec authoring, no production-code changes. This matches the commit-type selector in the standard template: "test — pure test additions or test-only changes. The deliverable adds Vitest, PHPUnit, or Playwright tests without modifying production code."

Format:

```
[ftc-9-1]: test - Author premium spot-check regression-pinning ftc-7-1 dropdown UX fix

Add tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
authoring Layer 1 (dropdown surfaces newly-created post without typing) +
Layer 2 (REST /wp/v2/search readback) assertions. The spec creates a
deterministic wce_e2e_test post via REST in beforeEach, opens the post-object
field dropdown on its edit screen WITHOUT typing, and verifies the new post
appears via both UI and REST surfaces. afterEach REST DELETE removes the
created post. Regression-net invariant: the spec must fail if ftc-7-1's
removal of the search.trim().length > 0 length-gate from usePostSearch is
reverted — verified empirically by the evaluator.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the Co-Authored-By placeholder literal.

### Step 6: Write Process Reflection

Write `{spec_path}/tasks/ftc-9-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Edits, retry patterns, repeated file searches) — NOT what you documented.

## Output Format

Return the documentation result using the format at `.context/praxis/templates/handoff/documentation-result.md`. Audit summary block: omit (this is not an audit task — `audit_summary: null`).
