# Review Fix — ds-10-review: Phase 10

Remediate the approved findings from the Phase-10 review. This prompt **adapts
`.context/praxis/templates/review/review-fix.md`** — follow that template's execution paths
(inline fix vs task creation), its complexity assessment, and its validation discipline. The
notes below scope it to this phase.

Review report: the Phase-10 review handoff (`handoffs/review-result.md`). Spec: `docs-site`
at `.context/praxis/specs/docs-site/`.

## Scope is already decided — honour the human-decision handoff

The human-decision step has already run and recorded the human's scoping across all three
gates (code findings, lessons, template catalogue) in `handoffs/human-decision-result.md`,
which the orchestrator passes to you at dispatch. **Read it and execute exactly that scope —
do NOT re-ask the human "what would you like to fix?"** (This is the known review-pipeline
semantic-drift compensation: the human-decision step owns scoping, you own execution.) Apply
"fix all" per the base template's definition (every severity including Low) only if that is
what the handoff records.

## Phase 10 surfaces and gates — MIXED

Phase 10 is not a docs-only phase. A finding may land on any of:

- **The free plugin PHP** — `site/web/app/plugins/section-editor-kit/section-editor-kit.php`,
  `includes/MetaBox.php`, and the PHPUnit tests (`tests/MetaBoxTest.php`,
  `tests/PluginActivationTest.php`). Gate: **php-test** (`make test` from the project root —
  both free + premium suites).
- **docs MDX pages** under `docs-site/src/content/docs/**` (opt-in prose, global-sections,
  the removed REST page's reconciled links, the CLI pages). Gate: **docs-build**
  (`cd docs-site && npm run build`).
- **The screenshot manifest + PNGs** (`docs-site/src/assets/screenshots/`). A capture fix is
  agent-browser on the MAIN thread with fixture isolation (hand-revert; `git status
  --porcelain -- site/ docker/` empty), recorded as evidence — NOT a Playwright run
  (`live-user-reproductions-belong-to-agent-browser-not-playwright`). Gate: docs-build for the
  embeds.
- **The CLI rename** (`cli/`, `package.json`, `astro.config.mjs` for the lightbox). Gates:
  **cli-test** (`cd cli && npm test`) and docs-build.

Run the gate(s) relevant to each fix and confirm green before declaring it landed. Per
`test-failures-never-out-of-scope`, never declare a fix landed against a red gate. Preserve
product-tier discipline (no gating-mechanics exposition) and the load-bearing `_generated`
imports in any content fix; preserve `main.yaml` apply-to-all in any ds-10-1 fix.

Lesson-index and template-catalogue recommendations approved in Decisions 2 / 3 are applied
per the base template (edit `lessons/index.yaml` + the detail file; edit the composition
diagram / template files), independent of the code/content fixes.

## Boundaries

Do NOT run `git add` / `git commit` — the orchestrator commits after the documentation step.
Do NOT spawn sub-agents. Record what you changed (by finding ID) in your handoff
(`handoffs/review-fix-result.md`) per the base template's output format, including the
relevant gate result (php-test / docs-build / cli-test) for each fix wave.
