# Evaluator — rsh-6-1: Pre-ship verification sweep

You are an evaluator. You run the mechanical PHP gate, an agent-browser end-to-end role matrix, and a qualitative review of the verification evidence in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test, browser]`. Run BOTH. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript/JSX is touched — assumption A5; this is a verification sweep that produces evidence, not code). Record the not-applicable checks as such; do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

Note the task's nature: rsh-6-1 is a **verification task**, so its primary deliverable is the evidence (grep reconciliation, five-part checklist, role matrix), not a code change. The `git diff` should contain only the handoff (and at most a test-file fix if the gate forced one). A production code change (`.php` under `includes/`, any `.ts`/`.tsx`) is a scope violation and a Critical finding — this task is not permitted to add or alter hardening.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Keep the stack UP after this phase — you need it for the role matrix. If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). Both free and premium PHPUnit suites run unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` — `premium-suite-default-test`, weight 2). This is the phase-boundary green gate: no baseline-red pass-through (`test-failures-never-out-of-scope`, weight 5) — a failing check, even one classified pre-existing, is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3). Green is green, red is red, no yellow. Capture any failure verbatim. If `make test` fails, skip the browser phase and the qualitative review and write the result.

## Phase 2 — agent-browser end-to-end role matrix (`browser`)

Use **agent-browser**, NOT Playwright (`live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4; if any Playwright surface is exercised, dispatch sequentially — `playwright-concurrent-dispatch-shared-docker-race`, weight 2). Follow `browser-testing.wp-login-flow` and the agent-browser patterns in `.context/praxis/config/commands.json` (quote query-string admin URLs; screenshots need `--full <absolute-path>`; seed `_sek_data` per `classic-theme-testing.sek-data-manual-seed`).

Load-bearing environment facts (verify the generator honoured them):

- **Global-section routes are gated behind `global.yaml`, which only ships in the `sage` theme.** Reaching the raised routes live requires temporarily activating `sage`; confirm the generator activated it and RESTORED the original theme afterward (leave the site as found — `fixture-isolation-for-round-trip-tests`).
- **Sanitization is tested as author/contributor, NOT editor** — editors hold `unfiltered_html`. The free site has `sam-ellery-demo` (author) and seeded posts #29 (author/sanitized) / #30 (admin/raw). CF7 is active (form id=31). The free site forces the classic editor; config path `page_tabs`→`content_tab`→`content`.

Independently confirm the role matrix holds across **Contributor / Author / Editor / Administrator**:

- Administrator global-section create/edit/delete work from the `manage_options` screens (on `sage`); admin rich HTML round-trips intact.
- An Editor (or lower) receives a real `rest_forbidden` 403 on the raised global-section writes (inspect the status, do not eyeball the page).
- In-editor reads still work at Author level (the reads were deliberately not raised); a stored `<script>` from a non-`unfiltered_html` user is neutralized in rendered output at top level AND nested depth; a CF7 shortcode still renders a working `<form>` (proves the render pass-through is intact — the wpi-6-4 guard end-to-end).

Close the agent-browser session (`agent-browser close`) when done, and confirm `sage` was reverted. If the site cannot be driven, fall back to code analysis + WP-CLI meta + rendered-markup inspection per `browser-crash-fallback-via-analysis` (weight 4) and record the fallback explicitly — do not silently skip the browser contract. Set `browser` to `passed`/`failed` per outcome.

## Phase 3 — Qualitative review of the verification evidence

Review the `git diff` and the handoff's three evidence tables. The deliverable is the evidence quality, so review it as such:

- **Pre-ship grep completeness (the primary acceptance gate).** Independently re-run an inventory-independent enumeration (`rg -n 'global-sections'` across both plugins + `src/` + any scripts/mu-plugins/tests; `rg -n 'rest_do_request|wp_remote_(post|request)|->dispatch\('`) and confirm every match appears as a row in the handoff's reconciliation table with a disposition. Confirm the table uses the pinned header (`| Match (file:line) | What it is | Caller capability context | Disposition |`) and that the `programmatic-edit_posts-caller` count is stated (expect 0). A grep that sampled, or that omitted a seam, is a completeness finding (`enumerate-then-reconcile-for-completeness-contracts`). Any genuine `programmatic-edit_posts-caller` recorded as benign is a High/Critical finding.
- **Five-part checklist evidence, not restatement.** Confirm each of the five category rows cites a CONCRETE landed artefact (`file:function`/`file:line`) and a guarding test — not a paraphrase of the plan. Spot-check at least two citations against live source (e.g. `manageOptionsPermission` gates exactly the three writes; the paginated sweep query is prepared and single-table-ref safe per `mysql-temporary-table-reopen`). A row that asserts a category "passes" without a cited artefact+test is a finding.
- **The hero `<style>` block-padding residual is carried, not dropped.** Confirm the output-escaping row records the known residual (hero block `block-padding` interpolated into a `<style>`-element `padding-block:` — uncovered by the sweep and by `SectionDataSanitizer`) with an explicit disposition, and that a greppable `COORDINATION-NOTE (open): [rsh-6-1 → ...]` token was emitted. A verification sweep that silently omits a known open surface is a completeness finding.
- **Role-matrix fidelity.** Confirm the matrix is cell-by-cell across all four roles with observed evidence (statuses/markup/screenshots), that `sage` activation+restore is noted, and that sanitization was exercised as author/contributor (not editor). An editor-only sanitization "test" is invalid (the gate bypasses).
- **No scope creep.** Only the handoff (and at most a justified test-file fix) should be in the diff. Any production `.php` hardening edit or `.ts`/`.tsx` change (A5) is a Critical finding — this task verifies, it does not harden.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build` = `not-applicable`; `test` and `browser` per outcome), verbatim error output for any failure, qualitative feedback (especially: is the grep inventory-independent with zero programmatic edit_posts callers; does each checklist row cite artefact+test; is the hero `<style>` residual carried; is the role matrix cell-complete and author-tested), and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
