# Documentation: pds-4.5-3 — Config editor save keeps form-less field types and handle-reference children

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md`. If the generator recorded a deviation, follow `.context/praxis/templates/documentation/deviation.md` instead, reading it in ranges per its section map. Both templates include the DO-NOT-COMMIT hard constraint. Read every handoff first.

- **Spec path:** `.context/praxis/specs/plugin-directory-submission`. **Task id:** `pds-4.5-3`. **Phase:** `4.5`.
- **Progress session:** use the two-step pattern: write the session `.md`, then register it in `progress/index.yaml`. Record:
  - the source in substance: pds-4.5-re-review finding M1, and the maker's route (b), fix in code now before Phase 5;
  - the root causes (PHP lost-stub fallback; client children branch dropping handle-reference items; and, if C3 reproduced, nested form-less items dropped outright) and the fix design (the stub rule, the flat fallback's fate, the children-branch rule, any migration-runner change, what the author sees);
  - test counts and gate results, including the reversion proofs for both halves and how the PHP mirror was proven equal to the client;
  - the live-check outcome (STATE-IDENTICAL, both screenshot hashes), or `pending-main-thread` if a runbook was used;
  - if the generator edited `config-editor.mdx`: "(nested repo, committed by the orchestrator as `[pds-4.5-3]: docs - <subject>`)", never "uncommitted" (`documentation/standard.md` Step 1).
- **Task index:**
  - Set `pds-4.5-3`'s `status` from the `task_status_intent` you receive, with `failure_count`, `lessons` and `deviations`.
  - Recompute `next_task` by the template's priority order. Expect `pds-4.5-re-review-2`.
- **Coordination notes:**
  - Flip both `[pds-4.5-2 → pds-4.5-3]` notes (children handle-reference sections; form-less field types) to `(closed: pds-4.5-3)` at every copy, with the body kept verbatim and a resolution clause appended. Find the copies with `rg -n -F '[pds-4.5-2 → pds-4.5-3]' .context/praxis/specs/plugin-directory-submission/progress/ .context/praxis/specs/plugin-directory-submission/spec.md`. Expect two copies of each: the originals at `session-026.md` and the re-carries in the pds-4.5-re-review documentation session. Count line-start tokens separately from narrative mentions.
  - For anything the generator deferred, emit a line-start `COORDINATION-NOTE (open): [pds-4.5-3 → <owner>]` token; the owner must be a not-yet-run task in `tasks/index.yaml` (`pds-4.5-re-review-2` or `pds-review-full`).
  - Self-grep and record the counts.
- **Commit message(s):**
  - Monorepo: `[pds-4.5-3]: fix - <summary>`, with a body.
  - docs-site, only if the generator edited it: a separate `[pds-4.5-3]: docs - <summary>`.
  - End each with `Co-Authored-By: <your model name> <noreply@anthropic.com>`.

You do not modify source code, run tests, or run git commands. Write `handoffs/process-reflection-documentation.md`, and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
