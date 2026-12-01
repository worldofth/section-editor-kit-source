# Documentation — ds-9-1: Changelog + consistency sweep + deploy verification

You are the documentation step for ds-9-1, the final content task of the docs-site spec. Follow the
**deviation** documentation flow (`.context/praxis/templates/documentation/deviation.md`) — ds-9-1 is
a content task with real design latitude (the changelog framing, the two unlinked-page dispositions,
the `site`/sitemap and deploy-verification calls) AND a real AVL touchpoint (A3 — see below). Read
`documentation/deviation.md` and follow its steps. This prompt names the task-specific bindings.

## Context you receive

- `spec_path`: `.context/praxis/specs/docs-site`
- `task_id`: `ds-9-1`
- `task_title`: "Changelog page (hand-curated) + badging/consistency sweep across all parts +
  production deploy verification"
- generator_summary, evaluator_results, overall_status, last_session, is_retry, lessons_applied,
  prescribed_lessons, diagrams (empty)

## Task-specific bindings

1. **Progress session** (`{spec_path}/progress/session-{NNN}.md`, `last_session + 1`, zero-padded):
   ground it in `git status` + `git diff --stat` — the diff should show `changelog.mdx`, any swept
   page fixed, `astro.config.mjs` (only if a page was promoted or `site` was set), the two unlinked
   pages (deleted/relocated/promoted), and this task folder's handoffs; and NO change under
   `_generated/` or `src/` or the plugins. Record: what the changelog says and how the version was
   grounded; the sweep result (badging + cross-link outcome across the page set); each unlinked-page
   disposition and what was executed; the deploy-verification result (local build + config + live-or-
   dry-run); and the `site`/sitemap disposition (set-and-closed, or left-unset-and-deferred). Include a
   `### Lessons Applied` section naming `spec-assumption-verification` (version/`site`/Netlify facts
   grounded in the live plugin header, `astro.config.mjs`, and ds-1-3's handoff), `enumerate-then-
   reconcile-for-completeness-contracts` (the whole-site badging+cross-link sweep and the
   coordination-note closure as completeness contracts), and `test-failures-never-out-of-scope` (the
   docs-build gate).

2. **Progress index** (`{spec_path}/progress/index.yaml`): write the `.md` first, then Edit the index
   (increment `total_sessions`, update `last_session`, append the entry with the appropriate `type` —
   `deviation` if the generator reported any budget-counted deviation, else `implementation`).

3. **Task status** (`{spec_path}/tasks/index.yaml`): set `ds-9-1` status per `overall_status`; clear
   `last_failure_reason` on pass. `current_phase` is already `9` (set when ds-9-1 was reached) —
   confirm it reads `9`; do NOT advance it past the phase-9 boundary here (ds-9-review owns any
   boundary bookkeeping, and phase 999 is review/closure). Recompute `next_task` per the priority
   order: on a ds-9-1 pass, next is `ds-9-review` (its only dependency ds-9-1 is now passed).

4. **AVL audit (Step 3a).** Read `spec.md`; the Assumption Validation Log is a `###`-level section
   with an `| ID | Assumption | ... |` table (run `rg -n 'Assumption Validation Log' spec.md` to
   confirm before any "no AVL" claim). The relevant row is **A3** — "Relative import of
   `tokens.generated.css` resolves in the Netlify build context" — currently `Refined` (ds-1-3
   authored the Netlify deploy config and verified the relative import resolves locally; the row notes
   live Netlify build execution was pending, out of ds-1-3's scope). Read A3's exact wording before
   touching it.

   - If, and ONLY if, ds-9-1 genuinely verified a **live** Netlify build/deploy (a real deploy URL was
     reachable and the site rendered), you MAY advance A3 to `Confirmed` with ds-9-1 as "Validated
     When", the live-deploy render as the Validation Method, and an Outcome scoped to that evidence.
   - If ds-9-1 recorded a **documented dry-run** (no connected Netlify site — the expected v1 outcome),
     A3 stays `Refined`; record the local-build re-verification as supporting evidence in the session
     WITHOUT force-closing A3. A dry-run is not live-build confirmation.
   - Touch no other AVL row. Note: ds-1-review **L3** (sitemap `site`) is a phase-1-review finding, NOT
     an AVL row — its disposition is recorded via the coordination notes below and the generator
     handoff, not a spec.md AVL edit. Run the mandatory post-audit `git diff -- spec.md` check: if your
     narrative claims an A3 edit, the diff MUST show exactly that row changed; if you claim none, the
     diff MUST be empty for spec.md.

5. **Deviations (Step 4)**: record the generator's reported deviations in the task-level `deviations`
   array. The `site`-left-unset outcome and the prose-only screenshot re-deferrals are expected
   dispositions, not budget-counted deviations, unless the generator explicitly flags a budget-counted
   departure. Increment `meta.deviation_tracking.current_count` only by the count of
   `budget_counted: true` entries the generator reports; add `ds-9-1` to `tasks_with_deviations` if it
   has any deviation entry. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and
   confirm `ds-9-1` is not in the output if it has deviations.

6. **Coordination notes (Step 3b) — this is the closing ledger for the whole spec.** ds-9-1 is the
   last content phase before the full-spec review, so the coordination-note ledger must reach a clean
   state here. From the generator's reported closed/open sets, write into the progress session:
   - `COORDINATION-NOTE (closed: ds-9-1)` for each note this phase resolved — the two intentionally-
     unlinked pages (`reference/field-types/select.mdx`, `premium-badge-demo.mdx`) reaching their
     terminal disposition; the `site`/sitemap L3 close IF `site` was set.
   - `COORDINATION-NOTE (open): [ds-9-1 → capture-top-up] …` (or `[ds-9-1 → domain-binding]`) for each
     genuinely-deferred item carried forward with its reason: the never-captured
     `editor-inactive-fields-panel` shot (needs seeded orphaned data), the unreachable
     `premium-global-sections-list` shot, the `premium-section-usage-list` empty-data / UsageIndexer
     mismatch, the ~17 admin captures' cosmetic `WP_DEBUG_DISPLAY` deprecation-banner re-shoot, and the
     `site`/sitemap set IF it remained deferred (no concrete production URL). Emit these even on a clean
     run — they are standing scope for a post-v1 top-up / domain-binding step, not runtime failures.

7. **Diagrams**: the `diagrams` array is empty — skip Step 5. (docs-site is additive documentation and
   modifies no runtime flow.)

8. **Commit message (Step 6)**: `[ds-9-1]: docs - ...` (content deliverable → `docs` type). Leave the
   Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection**: `handoffs/process-reflection-documentation.md`.

You do not modify content pages, `astro.config.mjs`, the manifest, or source, do not run tests, and
do not run state-changing git commands. Return the documentation-result handoff.
