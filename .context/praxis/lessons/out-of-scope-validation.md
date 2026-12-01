# Out-of-Scope Work Must Not Bypass Validation

## Weight: 5 (core)
## Category: process

## The Problem

When a test or validation step encounters a failure caused by something "out of scope" for the current task, agents have been marking the test as PASS with a note like "not fully testable due to environment limitation" or "out of scope for this task." This is wrong.

The sections-field spec added two extra phases (Phase 10 and Phase 11) largely because validation was bypassed this way. Specifically:
- sf-10-3 browser tests validated only the editor UI, not front-end rendering, and passed despite sections not rendering on the front-end
- sf-10-4 noted "live preview visual verification was not fully testable" and passed anyway
- The SectionRenderer PHP code used duck-typing that couldn't traverse tabs, meaning front-end output was completely broken — but this was never flagged because tests didn't check rendered output

Each "out of scope" pass compounded the problem, deferring work that eventually required a full new phase to fix.

## The Rule

**If out-of-scope work is preventing a test from functioning, the test FAILS.** There is no "pass with caveat."

When you encounter out-of-scope blockers during validation:

1. **Mark the test as FAILED** — not passed, not skipped
2. **Flag the blocker to the human** — explain what's out of scope and why it's preventing validation
3. **Wait for direction** — the human will either:
   - Expand the task scope to include the fix
   - Create a new task for the blocker
   - Provide a different validation approach
4. **Do not continue** past a failed validation without human approval

## Why This Matters

- A passed test is a contract: "this works." A false pass erodes trust in the entire validation system.
- Out-of-scope blockers are often the most important signal — they reveal integration gaps the plan didn't anticipate.
- Deferring blockers silently means they're discovered much later, when context is lost and the fix is more expensive.
- The human is in the best position to decide whether to expand scope or defer — agents should not make this call unilaterally.

## The Pattern to Follow

```
WRONG:
"Live preview not testable in this environment. PASS (8/8 checkpoints)"

RIGHT:
"FAIL — 6/8 checkpoints passed. Checkpoints 7-8 (live preview rendering)
blocked: SectionRenderer cannot extract sections from tabs structure.
This is out of scope for the current task. Flagging for human decision:
should we expand this task or create a new one?"
```

## Reinforcement (Phase 4, 2026-04-10)

If a test mutates any file as a side-effect (e.g. a browser-driven save executed by the evaluator), the evaluator MUST diff the mutated file against its previous state and flag every unexpected change as a review finding. Silently reverting the mutation and moving on is a violation of this lesson. The bar is "unexpected changes are findings", not "only changes the task intended are findings".

## Related

- `acceptance-criteria` lesson — tests must verify stated goals
- `fix-all-errors` lesson — don't ignore problems just because they're not "yours"
