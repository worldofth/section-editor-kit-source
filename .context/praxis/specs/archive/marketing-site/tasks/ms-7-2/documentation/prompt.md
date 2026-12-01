# Documentation: ms-7-2 — OG images + sitemap + robots + netlify.toml

You are the documentation step for task ms-7-2. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any generator deviations in the task's `deviations` array (and update `meta.deviation_tracking` in `tasks/index.yaml` if new deviations landed), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-7-2`.
- **Deviation variant**: this task used `deviation.md` because two deliverables depart from the plan's literal wording and carry latitude. Record each generator-reported deviation faithfully with its `pre_approved`/`budget_counted` flags. The two expected, human-approved deviations:
  - **OG images** — the plan said "hand-made static PNGs"; because a coding agent cannot hand-draw and build-time generators were rejected, the approved method is an SVG-per-page rasterized once via a `scripts/build-og-images.mjs` one-shot using `sharp`, committing static PNGs. `pre_approved: true` (human-approved at create-tasks).
  - **robots.txt** — the plan said static `public/robots.txt`; the approved implementation is a `src/pages/robots.txt.ts` endpoint deriving the domain from `site` (the single-swap-point-consistent choice). `pre_approved: true` (human-approved at create-tasks).
  - Also record the `sharp` devDependency declaration if the generator added it.
- **AVL**: no A-row closes here. ms-7-2 is deploy-artefact authoring (sitemap/OG/robots/netlify) and validates no standing assumption. Leave the AVL as ms-7-1 left it (A5 Pending with its code side reconciled).
- **Coordination notes**: no new coordination notes are expected from ms-7-2 itself. Carry forward any still-open notes (the A5 analytics-posture note from ms-7-1/ms-5-1; the ZIP-commit-at-extraction note owned by Phase 8; the kit README wp.org-URL manual-swap note). The netlify.toml + sitemap `site` are deploy-ready but NOT live-wired — note that the live Netlify/DNS/domain wiring remains owned by the follow-up spec.
- **Diagrams**: none (`diagrams: []`) — skip. The plan's Diagram Impact section notes an optional nested-repo-topology diagram could be authored but is deferred; do not author one here.
- **Commit type**: prefer `feat` — `[ms-7-2]: feat - Add sitemap, per-page OG images, robots endpoint, and netlify.toml`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: ms-7-2 is the last Phase-7 implementation task. After updating status to `passed`, recompute `next_task` to `ms-7-review` (its dependencies ms-7-1 + ms-7-2 are now both passed). Do NOT advance `current_phase` past 7 — that is ms-7-review's job.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
