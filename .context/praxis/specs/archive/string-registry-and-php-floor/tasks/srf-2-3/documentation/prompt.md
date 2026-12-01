# Documentation: srf-2-3 — String-key naming-convention doc

You are the documentation step for task `srf-2-3` in spec `string-registry-and-php-floor`. Follow the standard documentation flow defined in `.context/praxis/templates/documentation/standard.md`. This prompt notes only task-specific specifics; the template governs the full procedure.

Spec path: `.context/praxis/specs/string-registry-and-php-floor`. You do not modify source, run tests, or run any state-changing git command — the orchestrator owns the commit. `cat`/`sed`/`rg` do not satisfy the Read-before-Edit precondition; Read each file before editing it.

## What happened (for grounding the session)

srf-2-3 authored the string-key naming-convention doc (`conventions/string-key-naming-convention.md`) that governs the role-based key renaming in Phases 4–5: name by role not wording, per-domain group as namespace, flat camelCase, constant-vs-closure storage, the forbidden bare-literal-in-a-loop reminder, and the rename-ledger requirement — with authentic before→after examples drawn from the real `Strings.php`. It is a markdown-only deliverable (`validations: []`). Ground the session in `git status` / `git diff --stat` — the one new doc plus the `conventions/` directory.

## Step specifics

- **Step 1–2 (progress session + index)**: Write `progress/session-{NNN}.md` (next = `last_session + 1`), register in `progress/index.yaml`. `type: standard`. The task's `lessons` array is empty → `lessons_applied: []` (name any universal lesson only if visibly load-bearing).
- **Step 3 (task status + index fields)**: Set `srf-2-3` `status: passed` (or per `overall_status`). `current_phase` → 2 if lower. `next_task`: with srf-2-1, srf-2-2, srf-2-3 all passed, the next pending task whose dependencies (`srf-2-1`, `srf-2-2`, `srf-2-3`) are satisfied is the phase review `srf-2-review` → set `next_task: srf-2-review`. (If any of the three sibling tasks is not yet passed, compute per the standard priority order instead.)
- **Step 3a (Assumption Validation Log audit)**: The spec HAS an AVL. This doc is the artefact that will *govern* A4 ("Per-domain grouping resolves all role-name collisions") when the renames happen in Phases 4–5, but authoring the convention does not yet *validate* A4 (no renames exist yet). Record the explicit "no row closes this phase; A4 remains Pending as a Phase 4–5 rename-ledger instrument, this doc is its governing convention" disposition — do NOT skip silently, and do NOT narrate a `spec.md` edit you did not make (`git diff -- .../spec.md` to confirm).
- **Step 3b (deviation meta-counter)**: Only if this task's `deviations` array has `budget_counted: true` entries (unlikely for a convention doc).
- **Step 4 (diagrams)**: `diagrams` array is empty — skip.
- **Step 5 (commit message)**: Use type `docs` or `chore` (a convention document, no runtime change), e.g. `[srf-2-3]: docs - Add string-key naming-convention doc`. First line under 72 chars; leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
