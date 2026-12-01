agent_step: evaluator
predecessor_reads:
  - task_id: "skt-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "read for the full change inventory, deviations, and Contract-for-skt-2-2 confirmation carried from skt-2-1; load-bearing for scoping Phase 3 review and interpreting the pre-existing baseline test failures"
tool_friction:
  - pattern: "Phase 2a bundle-rebuild instructions assume a repo-root dist/assets/ path that doesn't exist"
    detail: "The prompt's Phase 2a snippet references `dist/assets/main-*.js`, but vite.config.ts's resolveOutDir() writes to `site/web/app/plugins/section-editor-kit-pro/dist` (premium) / `site/web/app/plugins/section-editor-kit/dist` (free) — the repo-root `dist/` is stale dev-harness cruft from before the no-dev-harness removal (Feb 19, unrelated index.html/vite.svg). Adapted by rebuilding at the correct outDir paths and content-grepping the built bundles for `googleMapsKey`/absence of `VITE_GOOGLE_MAPS` instead of relying purely on hash-diff, since a hash diff against a dist/ that already reflected the generator's own rebuild is not a meaningful stale-vs-fresh signal on its own."
    count: 1
  - pattern: "agent-browser click/wait commands on the section picker and remove-section confirm repeatedly reported background-task 'failed (exit code 1)' despite the browser state changing correctly"
    detail: "Every `click` immediately followed by `wait --load networkidle` on this admin SPA (client-side section-picker overlay, no real navigation) backgrounded and then surfaced a 'failed' notification, but a follow-up snapshot always showed the expected DOM change had happened. Treated as a `wait --load networkidle` false-negative on SPA interactions that don't trigger a real network-idle transition; worked around by ignoring the exit code and re-snapshotting to confirm actual state."
    count: 4
  - pattern: "Unsaved section additions in the page editor are lost on browser reload"
    detail: "Added the Kitchen Sink section (containing Map/Location fields) to verify the runtime-key-set behavior, then navigated (reloaded) the same edit URL to re-test the unset-key state — the section was gone because it was never saved (no Update click). Had to re-add Kitchen Sink after clearing the option. Obvious in hindsight but cost one extra round-trip."
    count: 1
clean_runs:
  - "type-check, build (premium), and build:free/build:premium rebuild all ran clean on first invocation with no flag discovery needed."
  - "Stash-test (git stash -u / stash pop) to confirm the 4 test failures are baseline-identical against unmodified HEAD worked cleanly first try, matching the generator's own baseline claim exactly."
  - "wp eval-based option read/write (set key, clear key) worked first try per the docker-db-query fallback-1-wp-eval pattern already documented in commands.json."
  - "DOM inspection via agent-browser eval (querying labels, walking text nodes for the placeholder string, reading outerHTML of the Map/Location field containers) was more reliable than parsing the accessibility-tree snapshot for confirming the AuthFailure overlay vs. the app's own missing-key placeholder — recommend as the default technique for this kind of state-differentiation check going forward."
suggestions:
  - "Update the Phase 2a snippet in evaluator/prompt.md (and the templates/evaluator/prompt.md it adapts) to reference the actual per-profile outDir (`site/web/app/plugins/section-editor-kit-pro/dist/assets/` and `.../section-editor-kit/dist/assets/`) instead of a repo-root `dist/assets/` that no longer exists post no-dev-harness removal — this will recur for every task with a browser-validation phase until fixed at the template level."
  - "Note in the agent-browser skill or commands.json that `wait --load networkidle` on this app's client-side section-picker/remove-section interactions reports background-task failure even on success — evaluators should re-snapshot to confirm actual state rather than trusting the background-task status for these SPA-internal transitions."
