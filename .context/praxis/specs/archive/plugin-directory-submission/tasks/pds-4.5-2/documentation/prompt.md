# Documentation: pds-4.5-2 — Config editor save preserves unknown keys inside a field's config

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md`. If the generator recorded a deviation, follow `.context/praxis/templates/documentation/deviation.md` instead, reading it in ranges per its section map. Both templates include the DO-NOT-COMMIT hard constraint. Read every handoff first.

- **Spec path:** `.context/praxis/specs/plugin-directory-submission`. **Task id:** `pds-4.5-2`. **Phase:** `4.5`.
- **Progress session:** use the two-step pattern: write the session `.md`, then register it in `progress/index.yaml`. Record:
  - the source in substance: pds-4.5-review finding M1, and the maker's route (b), fix in code now before Phase 5;
  - the root cause and the fix design (where the field-level write-back lives, recursion, load-side delivery, precedence, the form-handle rule, the sub-object outcomes);
  - test counts and gate results, including the docs gates;
  - the live-check outcome (STATE-IDENTICAL), or `pending-main-thread` if a runbook was used.
- **Task index:**
  - Set `pds-4.5-2`'s `status` from the `task_status_intent` you receive, with `failure_count`, `lessons` and `deviations`.
  - Recompute `next_task` by the template's priority order. Expect `pds-4.5-re-review`.
- **Coordination notes:**
  - Flip `[pds-4.5-1 → pds-4.5-2]` to `(closed: pds-4.5-2)` at every copy, with the body kept verbatim and a resolution clause appended. Find the copies with `rg -n -F '[pds-4.5-1 → pds-4.5-2]' .context/praxis/specs/plugin-directory-submission/progress/` (expect one, at `session-024.md:53`).
  - For each limitation the generator recorded (sub-object keys it did not preserve), emit a line-start `COORDINATION-NOTE (open): [pds-4.5-2 → pds-review-full]` token. For anything else deferred, the owner must be a not-yet-run task in `tasks/index.yaml` or `pds-4.5-re-review`.
  - Self-grep and record the counts.
- **Commit message(s):**
  - Monorepo: `[pds-4.5-2]: fix - <summary>`, with a body.
  - docs-site: a separate `[pds-4.5-2]: docs - <summary>` for the `config-editor.mdx` edit (nested repos carry the prefix too).
  - End each with `Co-Authored-By: <your model name> <noreply@anthropic.com>`.

You do not modify source code, run tests, or run git commands. Write `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
