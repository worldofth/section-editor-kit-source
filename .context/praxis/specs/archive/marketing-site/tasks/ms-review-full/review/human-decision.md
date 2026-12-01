# Human Decision — ms-review-full: full-spec review (marketing-site)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. It adapts `.context/praxis/templates/review/human-decision.md`: present the full-spec review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/marketing-site/reviews/full-spec-review.md` and fill the placeholders below from it. Ask the human inline in plain conversation; do not use the AskUserQuestion tool.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical**: [list, or "None"]
- **High**: [list, or "None"]
- **Medium**: [list, or "None"]
- **Low**: [list, or "None"]

Also surface the **Phase 999-Specific Analyses** outcome prominently, because it is the spec's closure evidence:

- **A. Acceptance-Criteria Closure Matrix.** Report each criterion's verdict. Call out any Unmet criterion, and any "Met with recorded deferral" whose deferral is not yet durably recorded.
- **G. Closure Re-Proof Gate Results.** Give the fresh-clone gate results for both nested repos at their current HEADs (and whether `npm ci` or the `node_modules` copy fallback was used), the seven in-place site gates, the four monorepo root gates, the three copy-fidelity `diff`s, the empty `site/` diff, and the regenerated ZIP's contents check. Any red gate is a finding, never a baseline.
- **Out-of-pipeline commits.** Report what the reviewer found in spec-range commits that no phase review saw (at authoring time, `f234f60d`: the SiteHeader wordmark link with `aria-current`, plus the Astro 7.3.6 workaround comments).
- **B. Dual-Write Retroactive Sweep.** Confirm all eight canonical phase reviews are present.
- **C. AVL Terminal-State Audit.** Report each row's status at HEAD and the reviewer's proposed disposition for any non-terminal row (A5 was `Pending (follow-up spec)` at authoring time).
- **D. Coordination-Note Closure Sweep.** Show the reviewer's per-note table: the surviving live copy, the older copies to flip, and any new token (with its exact text). Include the proposed `[ms-7-2]` + `[ms-8-2]` merge and the wp.org URL value check on the `[ms-6-2]` note. Under the closure register model, existing note bodies are never rewritten; only the merged token and an impressum token can be new.
- **E. Untokenized Deferral Reconciliation.** Cover the impressum placeholder, the no-remotes risk, the `check:site-copies` decision, and anything else the reviewer found.
- **F. Deferral Record.** Show the proposed `follow-up.md` contents grouped by owner.

### Closure sign-offs (record each answer in the Decision 1 rationale)

These settle accepted risks and scope rather than verified facts, so they are the human's to make, not the reviewer's or review-fix's:

1. **A5 terminal disposition.** Accept the reviewer's proposed exact `Current Status` text (for example `Confirmed (code-side); closed-with-deferral (live key → follow-up.md)`; the docs-site A3 precedent kept `Refined` with the live dimension carried to `follow-up.md`), modify it, or hold the spec open until the live PostHog key is wired. The bare word `Pending` cannot remain in the cell, because a non-terminal row cannot ship into a closed spec.
2. **`follow-up.md` scope.** Approve the drafted deferral record as the successor-spec seed, edit its items or owners, or decline it. If declined, say where the live-wiring deferrals are recorded instead, because the open tokens need a durable home.
3. **Impressum placeholder.** Confirm it is launch-gating and goes into the deferral record under the pre-launch checklist. It currently has no token anywhere.
4. **Coordination-note merge.** Approve merging `[ms-8-2 → live-wiring follow-up spec]` with `[ms-7-2]` into one new closure token for live hosting and repo wiring (every `[ms-7-2]` and `[ms-8-2]` copy then flips to `(closed: merged into the session-NNN closure token)`), or keep them as two separate live copies.

### Options

- **APPROVE**: the spec is coherent and complete. Proceed to documentation and record the clean pass. Approving here sets `ms-review-full` passed and unblocks `ms-final`, which removes `marketing-site` from `active.yaml` (the `plugin-directory-submission` entry stays) and records it in `completed.yaml` in place. The folder stays under `.context/praxis/specs/`. Under APPROVE, review-fix runs only to apply lesson and template edits approved at Decisions 2 and 3, and otherwise it is skipped. It never applies a Decision 1 finding or a closure sign-off edit: no A5 status text, no `follow-up.md`, no note flips, no new tokens. The documentation step cannot make those edits either. **If any closure sign-off above requires an edit**, choose REQUEST_CHANGES scoped to those items, even when there are no code findings. That always includes A5 while its `Current Status` cell still reads `Pending`.
- **REQUEST_CHANGES**: inconsistencies or gaps must be resolved before the spec leaves `active.yaml`. Proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) plus the approved sign-off actions, unless you explicitly scope which to address. Likely closure fixes are documentary: the A5 row annotation, register hygiene, writing `follow-up.md`, and registering the impressum. A fix inside a nested repo is possible and is committed in that repo, not the monorepo.
- **BLOCK**: a critical issue. Examples are a fresh clone that no longer builds, a red site or root gate that review-fix cannot reasonably own, a copy that no longer `diff`s clean against its source, or a broken integration seam. The most relevant task is marked `status: failed` and human intervention is required. A BLOCK cannot undo the extraction; repair happens in the nested repos.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix M1, M2 and all lows, write follow-up.md"), or `BLOCK` (with what must be resolved).

### Closure-phase browser spot-check (resolve before the Decision 1 verdict)

This adapts the template's Closure-Phase Live-Regression sidebar. That sidebar targets live-docker-post reproductions; this spec's browser gate throughout was **agent-browser against `npm run preview` of the built `dist/`**, never the `.astro` source. The phase-time road-tests (lightbox open, focus trap, Escape, backdrop and focus restore; mobile nav and `aria-current`; reduced-motion; article surfaces absent; Download CTA pointing at the ZIP) **do not cover the current header**. The out-of-pipeline commit `f234f60d` changed the shared, every-page `SiteHeader.astro` after those road-tests ran: the SEK wordmark became a home link carrying `aria-current="page"` on `/`. No pipeline step has exercised that change in a browser. (The ms-8-review fixes changed only comments in `src/styles/global.css` and regenerated the ZIP; that part is render-neutral.) Resolve the browser question here; do not silently approve a closure review with an unresolved browser deferral. Choose one and record it inline in the Decision 1 rationale:

- **(a) Run the spot-check now from the main thread** (recommended, given `f234f60d`). In `marketing-site/`, run `npm run build`, then start `npm run preview` in the background and find its port by the port it holds (`lsof -i :PORT` / `ss`), not by command-name grep. Then use agent-browser: `snapshot -i` first and click by `@ref`; screenshots use `--full` with an ABSOLUTE path; `set viewport <w> <h>` for mobile; `set media reduced-motion` before any capture meant to be deterministic. Check these:
  - the four live routes render;
  - the header wordmark links to `/` and carries `aria-current="page"` only on `/`, without conflicting with the nav's own active-route state, and its keyboard focus is visible;
  - the lightbox and mobile nav behave;
  - no article surface is visible;
  - the Download CTA targets `/downloads/starterkit-kit.zip`.

  Stop the preview server afterwards and confirm teardown with a port probe. Because the in-place build may regenerate the ZIP, confirm `git -C marketing-site status --porcelain` is empty afterwards and report any change. Record the outcome.
- **(b) Waive it with a one-line rationale that accounts for `f234f60d`.** "No rendered component changed since" is not true. A valid waiver must say why an un-browser-tested header change is acceptable, for example that the human has already used the wordmark link in a dev session.
- **(c) BLOCK on the spot-check.** Withhold APPROVE until it runs.

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Present only what the report raises; do not introduce candidates of your own. For orientation only (only if the report raises them), plausible full-spec candidates include a weight change on `nested-repo-extraction-inheritance-breaks` (born at ms-8-review, weight 2) if the closure re-proof leaned on it again, and whether any lesson the phase reviews parked "until a second occurrence" (e.g. `re-read-globals-replaced-by-late-loading-libraries`) has now earned creation. Weigh each proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". Present only what the report raises. For orientation only (only if the report raises them), candidates the phase reviews parked for a further occurrence include a standalone `generator/content-authoring.md`, a `base/irreversible-operation-pipeline.yaml`, and a cleanup-ordering note in `generator/node-build-script.md`. A closure-specific candidate is a "deferral record" (`follow-up.md`) step in `full-spec-review.md` or `review-fix.md`, since docs-site and now marketing-site both needed one. For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes as follows. Decision 1 REQUEST_CHANGES or BLOCK goes to review-fix for code and documentary fixes (BLOCK also marks the task failed). Decision 2 and 3 Approve/Modify entries go to review-fix, which applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson or template changes, review-fix is skipped. The documentation step then records the clean pass and recomputes `next_task` to `ms-final`; `current_phase` is already 999.

Any REQUEST_CHANGES remediation must land before the spec leaves `active.yaml`. Record the decisions, the four closure sign-offs, and the browser spot-check resolution in the human-decision handoff (`handoffs/human-decision-result-1.md`) so review-fix and documentation honour the recorded scope.
