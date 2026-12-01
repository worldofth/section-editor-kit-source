# Documentation — ds-8-1: Schema Evolution + Reference

You are the documentation step for ds-8-1. Follow the **deviation** documentation flow
(`.context/praxis/templates/documentation/deviation.md`) — ds-8-1 is a content-authoring task
with real design latitude (how the ten pages are structured, how the catalogue groups its 43
fragments, how each subject is grounded) AND a real AVL touchpoint (A2 — see below). Read
`documentation/deviation.md` and follow its steps. This prompt names the task-specific bindings.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-8-1`
- `task_title`: "Content — Schema Evolution + Reference — safe config change, migration + dotted-path scheme, reconciliation in depth, Mass Migration (Premium), configuration reference, generated catalogue, JSON-Schema notes, .sek.yml reference, CLI reference, REST endpoints (free + premium badged)"
- generator_summary, evaluator_results, overall_status, last_session, is_retry, lessons_applied,
  prescribed_lessons, diagrams (empty)

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded):
   ground it in `git status` + `git diff --stat` — the diff should show the ten `schema-evolution/*`
   + `reference/*` content pages and this task folder's handoffs, and NO change to
   `astro.config.mjs`, `_generated/`, other parts' pages, or any file under `src/`. Record what was
   authored (the four Schema Evolution + six Reference pages), the catalogue's fragment-completeness
   result (how many `_generated` fragments were enumerated and confirmed imported+rendered), and the
   docs-build result. Include a `### Lessons Applied` section naming `spec-assumption-verification`
   (claims grounded in live src/schema/RestController source; the `oneOf` and 43-count facts
   verified live), `enumerate-then-reconcile-for-completeness-contracts` (the catalogue's fragment
   enumeration + row-by-row reconciliation), and `test-failures-never-out-of-scope` (the docs-build
   gate).

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit the
   index (increment `total_sessions`, update `last_session`, append the entry with the appropriate
   `type` — `deviation` if the generator reported any budget-counted deviation, else `implementation`).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-8-1` status per `overall_status`; clear
   `last_failure_reason` on pass. Do NOT advance `current_phase` past a phase boundary here —
   ds-8-review owns the phase-8 boundary advance. Recompute `next_task` per the priority order (on a
   ds-8-1 pass, next is the phase-8 review `ds-8-review`, whose only dependency ds-8-1 is now passed).

4. **AVL audit (Step 3a).** Read `spec.md`; the Assumption Validation Log is a `###`-level section
   with an `| ID | Assumption | ... |` table (run `rg -n 'Assumption Validation Log' spec.md` to
   confirm before any "no AVL" claim). **A2** — "Docs build consumes committed generated artifacts
   and does NOT itself regenerate or re-verify them; freshness owned upstream by the main repo's
   `check:schema` / `check:tokens` gates" — is currently `Pending`. Read A2's exact wording in
   spec.md before touching it: A2's named artifacts are the committed **`section.schema.json`** and
   **`tokens.generated.css`**, which the docs build *reads as inputs* without running the main-repo
   generators (`generate:schema` / `generate:tokens`). ds-8-1's schema-derived Reference pages
   `json-schema` and `configuration` lean on the committed `section.schema.json` as that read-only
   input. (The `field-types-catalogue` reaches the schema only transitively — via the
   in-build-regenerated `_generated` fragments — so it is NOT direct A2 evidence; see the framing
   correction below.)

   **Critical framing correction — do NOT cite the `_generated` fragments as A2 evidence.** The
   `docs-site/src/lib/field-reference/_generated/*.mdx` fragments are docs-site's OWN derived output
   and are **regenerated on every `npm run build`** by ds-3-1's Astro integration (this is exactly
   what A1's Confirmed outcome records: "fired on all commands … emitted 43 field-type fragments").
   For the fragments the "does not regenerate in-build" condition is *violated*, not confirmed, so
   they are the wrong artifact for A2. Likewise `check:field-reference` is docs-site's OWN freshness
   check, NOT A2's upstream — A2's upstream owner is the main-repo `check:schema` / `check:tokens`.

   If, and only if, the docs build genuinely consumed the committed `section.schema.json` (and the
   skin's committed `tokens.generated.css`) as read-only inputs WITHOUT the docs build running
   `generate:schema` / `generate:tokens` — i.e. freshness of those two artifacts stayed an upstream
   `check:schema` / `check:tokens` concern — you MAY advance A2 to `Confirmed` with ds-8-1 as the
   "Validated When", "docs build reads committed `section.schema.json` / `tokens.generated.css`
   without invoking the main-repo generators" as the Validation Method, and a one-paragraph Outcome
   scoped to those two artifacts (do not phrase it in terms of the in-build-regenerated fragments).
   Only close A2 if the evidence is real; otherwise leave A2 `Pending` and record the supporting
   evidence in the session without force-closing. Touch no other AVL row. Run the mandatory
   post-audit `git diff -- spec.md` check: if your narrative claims an A2 edit, the diff MUST show
   exactly that row changed; if you claim none, the diff MUST be empty for spec.md.

5. **Deviations (Step 4)**: record the generator's reported deviations in the task-level
   `deviations` array. The `oneOf`-vs-research-`anyOf` reality and the 43-count are
   verified-against-source facts, not budget-counted deviations, unless the generator explicitly
   flags a budget-counted departure. Increment `meta.deviation_tracking.current_count` only by the
   count of `budget_counted: true` entries the generator reports; add `ds-8-1` to
   `tasks_with_deviations` if it has any deviation entry. Run the mechanical
   `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ds-8-1` is not in the output if
   it has deviations.

6. **Coordination notes (Step 3b)**: if the generator deferred any screenshot wiring for these pages
   to ds-9-1, emit a `COORDINATION-NOTE (open): [ds-8-1 → ds-9-1] ...` line recording it (the
   Schema-Evolution + Reference pages are prose + generated tables; any shot wiring is ds-9-1's
   top-up). Also carry forward, if still open, the standing ds-9-1 disposition of the two
   intentionally-unlinked pages that touch this phase's tree — `reference/field-types/select.mdx`
   (ds-3-2 proof) and `premium-badge-demo.mdx` (ds-2-2 demo) — noting ds-8-1 deliberately did NOT
   author or wire them (their promote/relocate/delete decision remains ds-9-1's). Emit these notes
   even on a clean run — they are standing scope, not runtime deferrals.

7. **Diagrams**: the `diagrams` array is empty — skip Step 5. (ds-8-1 *describes* the
   reconciliation-flow diagram but does not modify it; docs-site is additive documentation.)

8. **Commit message (Step 6)**: `[ds-8-1]: docs - ...` (content deliverable → `docs` type). Leave
   the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection**: `handoffs/process-reflection-documentation.md`.

You do not modify content pages, generated fragments, or source, do not run tests, and do not run
state-changing git commands. Return the documentation-result handoff.
