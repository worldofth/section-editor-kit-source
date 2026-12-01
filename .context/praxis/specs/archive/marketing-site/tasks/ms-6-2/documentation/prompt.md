# Documentation: ms-6-2 — kit README + wire the Download CTA

You are the documentation step for task ms-6-2. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any generator deviations in the task's `deviations` array (and update `meta.deviation_tracking` in `tasks/index.yaml` if new deviations landed), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-6-2`.
- **Deviation variant**: this task used `deviation.md` because README authoring carries latitude (exact prose, whether a `download` attribute was added to the shared `Button`, whether the ZIP path was inlined vs threaded through a config export). Record each generator-reported deviation faithfully with its `pre_approved`/`budget_counted` flags. The likely deviations: a `Button` `download`-attribute addition, a `kitDownloadPath` config export, and any `BANNED_TERM_ALLOWLIST`-style decision if a WordPress proper noun ("Custom Post Type") appears in a gated component comment.
- **Coordination notes**: record (as carry-forward where still open):
  - The kit README's wp.org URL is a **manual swap point** that does NOT thread through `urls.ts` (a static Markdown file cannot consume the config module); it reuses the `wpOrgUrl` placeholder literal so there is one consistent swap target. Owner: the later wp.org-publication spec.
  - The ms-6-1 forward note — the generated ZIP is gitignored in the monorepo and must be committed into / regenerated in the extracted marketing-site repo at Phase 8 (ms-8-2) — remains OPEN; confirm it is still carried.
  - The ms-4-1 carry-forward note (the kit does NOT auto-pull the plugin; manual wp.org install) is directly exercised by this README. Confirm the README honoured it (MIT kit vs separately-distributed GPL plugin kept distinct) and record it as addressed by the Phase-6 READMEs.
- **AVL**: no A-row closes here (ms-6-2 authors documentation prose + wires a CTA; it validates no assumption). A1 (pre-built Sage renders on activation) is ms-6-1's row. Leave the AVL as ms-6-1 left it.
- **Diagrams**: none (`diagrams: []`) — skip. The Download CTA → emitted ZIP integration point is named in the plan's "Dependencies & Integration Points" but no existing diagram documents it; note the wiring is now complete in the progress session.
- **Commit type**: prefer `feat` (the kit README + the live Download CTA) — `[ms-6-2]: feat - Author kit README and wire starter-kit Download CTA to the ZIP`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: ms-6-2 is the last Phase-6 implementation task. After updating status to `passed`, recompute `next_task` to `ms-6-review` (its dependencies ms-6-1 + ms-6-2 are now both passed). Do NOT advance `current_phase` past 6 — that is ms-6-review's job.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
