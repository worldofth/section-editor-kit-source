# Documentation: pds-4.5-1 — Config editor save preserves every top-level key it has no field for

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md`. If the generator recorded a deviation, follow `.context/praxis/templates/documentation/deviation.md` instead, reading it in ranges per its section map. Both templates include the DO-NOT-COMMIT hard constraint. Read every handoff first.

- **Spec path:** `.context/praxis/specs/plugin-directory-submission`. **Task id:** `pds-4.5-1`. **Phase:** `4.5`.
- **Progress session:** use the two-step pattern: write the session `.md`, then register it in `progress/index.yaml`. Record:
  - the maker's decision in substance: fix the config-editor save data loss now, before Phase 5, as fractional Phase 4.5;
  - the root cause and the fix design (unwrap location, precedence rule, flat-path preservation, write-time validation behaviour, the `image` field decision);
  - test counts and gate results;
  - the live-check outcome (STATE-IDENTICAL), or `pending-main-thread` if a runbook was used.
- **Task index:**
  - Set `pds-4.5-1`'s `status` from the `task_status_intent` you receive, with `failure_count`, `lessons` and `deviations`.
  - Recompute `next_task` by the template's priority order. Expect `pds-4.5-review`.
- **Coordination notes:**
  - Flip `[pds-4-review → pds-4.5-1]` (emitted by the pds-4-review documentation step) to `(closed: pds-4.5-1)` at every copy, with the body kept verbatim and a resolution clause appended. Find the copies with `rg -n -F '[pds-4-review → pds-4.5-1]' .context/praxis/specs/plugin-directory-submission/progress/`.
  - If the generator deferred anything, emit a line-start `COORDINATION-NOTE (open): [pds-4.5-1 → <owner>]` token. The owner must be a not-yet-run task in `tasks/index.yaml`, or `pds-4.5-review`.
  - Self-grep and record the counts.
- **Commit message(s):**
  - Monorepo: `[pds-4.5-1]: fix - <summary>`, with a body.
  - docs-site: a separate `[pds-4.5-1]: docs - <summary>`, only if the generator edited `docs-site/` (nested repos carry the prefix too).
  - End each with `Co-Authored-By: <your model name> <noreply@anthropic.com>`.

You do not modify source code, run tests, or run git commands. Write `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
