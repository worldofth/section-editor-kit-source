# Evaluator — fr-2-2: Navigation device

You are the evaluator for fr-2-2. You run mechanical checks, an agent-browser nav road-test, and a
qualitative review in one integrated assessment, then write a verdict: `pass`, `iterate`, or `fail`.
You never modify source or project files.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md` — read it for the collect-all
mechanical discipline, search-tool rules, verbatim error-capture, the
`test-failures-never-out-of-scope` baseline-triage discipline, the agent-browser patterns (session
lifecycle, `snapshot -i` then `@ref`, checkpoint naming, screenshot directory), and the output format.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&`.

The task's `validations` array is `[type-check, lint, build, browser]`. Read commands from
`.context/praxis/config/commands.json`; run ONLY these checks.

## Phase 1 — Mechanical checks (collect-all)

1. `type-check` — `npm run type-check`.
2. `lint` — `npm run lint`.
3. `build` — `npm run build` (premium).
4. **`build:free` (free-profile arm of the build gate)** — `npm run build:free`. The nav change must
   not perturb either profile; treat a failure as a build-gate failure.

`test` and `php-test` are not in validations — mark `not-applicable`. No Docker/PHP preflight.

A failed mechanical check is `iterate` (or `fail` on iteration 3), never `pass` — the stash-test is a
diagnostic only and does not shift the verdict (`test-failures-never-out-of-scope`, weight 5). On any
failure, skip Phases 2-3 and report.

## Phase 2 — Browser road-test (agent-browser INTERACTIVE flow, not Playwright)

Run only if all mechanical checks passed. Interactive agent-browser against the playground dev server —
NOT the Playwright-Dispatch Variant (no `tests/e2e/` spec here). The `harness-url` note in
`.context/praxis/config/commands.json` ("do NOT use the dev harness for browser testing; test in the
WordPress app instead") does NOT apply — it refers to the removed app-editor harness, not this
playground; the `design:dev` server IS the browser-test target. Run `agent-browser --help` first;
`mkdir -p .context/praxis/specs/frontend-framework/tasks/fr-2-2/handoffs/screenshots/` and save
screenshots there with explicit absolute paths.

Scenario (read the generator handoff for the exact served port and the per-variant route scheme):

1. `npm run design:dev` in the background; confirm the server is listening.
2. `agent-browser open` the generated nav index (`playground/index.html` served route).
   `snapshot -i`; screenshot (`checkpoint-01-nav-index.png`). Confirm the index lists the target →
   page → variant tree with resolvable links.
3. **Human-roam path**: from the nav index snapshot, `@ref`-click through to a variant (target → page
   → variant) and confirm the variant renders (screenshot `checkpoint-02-roamed-variant.png`).
4. **Agent-deterministic path** (spec A3's second consumer): navigate DIRECTLY to a variant by its
   stable route (construct the URL from the documented per-variant scheme, do not click) and confirm
   the same variant loads — proving the nav index is deterministically addressable, not click-only.
5. **Determinism assertion**: capture the same variant twice (or assert transitions/animations are
   disabled — e.g. a known animated element has no active transition) and confirm the capture is
   stable. Screenshot `checkpoint-03-determinism.png`.
6. `agent-browser close`; stop the dev server.

If the nav index is not deterministically addressable (step 4 fails), or capture is unstable (step 5),
set browser status `failed`, verdict `iterate` (or `fail` on iteration 3), with screenshots.

## Phase 3 — Qualitative review

Review the diff (new/changed `playground/` files are untracked — `git status` then Read directly):

- **Dual-consumer contract (A3)** — the nav index is a single artefact serving both a human roam and
  deterministic agent navigation; per-variant addressing is stable and derivable without scraping.
- **Determinism config** — fixed viewport + disabled animations + seeded/static content per research
  §3; no time-varying or random content.
- **Built on fr-2-1, not forked** — the nav shell reuses fr-2-1's serve, stylesheet, and `website/`
  target; it does not duplicate the config or re-import `src/index.css`.
- **Build isolation + ELOOP guard preserved**; root `vite.config.ts` build untouched.
- **Minimalism** — the nav generator is proportionate Phase 2 infra, not an over-built UI.

Portability grep is NOT applicable — `playground/` is project-local.

## Output

Capture failing-check output verbatim. Write the evaluator-result handoff
(`.context/praxis/templates/handoff/evaluator-result.md`) with per-check status and the browser
outcome, and a process reflection to `handoffs/process-reflection-evaluator.md`. Do not run
`git add`/`git commit`.
