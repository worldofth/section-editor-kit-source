# Evaluator: psl-1-1 — Baseline the global-sections flow and diagnose the InsertionPoint bug

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator. You run the mechanical checks, an outcome-decision check, the browser flows with `_sek_data` readback, and a qualitative review, in one integrated assessment. You never modify source or project files (dev-site data you create to run a flow is allowed and recorded). Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`; where this prompt is silent, that template's rules (error capture verbatim, baseline triage as diagnostic only, verdict rules) apply.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-1-1/`.

Read first: the newest `handoffs/generator-result-<n>.md`, the static-context file `generator/insertion-point-diagnostic.md`, the task's `validations` array in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, build:premium, browser]`), and the commands in `.context/praxis/config/commands.json` (use them; do not hardcode).

## Phase 1: Mechanical checks (collect-all)

Run each, redirecting to a log and reading `$?` off the command (`npm run type-check > /tmp/psl-1-1-type-check.log 2>&1; echo "exit=$?"`):

1. `type-check` → `npm run type-check`
2. `lint` → `npm run lint`
3. `test` → `npm run test -- --run`
4. `build:premium` → `npm run build:premium`

`php-test`, `build:free` and the release gates are not in the validations: mark them `not-applicable`. A red check is `iterate` (or `fail` on iteration 3) whatever its apparent origin (lesson `test-failures-never-out-of-scope`); the template's patch round-trip triage is a diagnostic only, never `git stash -u`.

## Phase 2: Outcome-decision verification

`rg -n '^## Outcome decision: [ABC]$' <newest generator-result>` must return exactly one line. Then confirm:

- each of the two rejected outcomes has a one-sentence rationale;
- `D1` in the Deviations section records the outcome with `pre_approved: true` and `budget_counted: false`;
- the diff matches the outcome: Outcome A changes `InsertionPoint.handleSelect` to pass the synthetic config (and adds an `InsertionPoint.test.tsx` case for it); Outcome B changes no production file (`git status --porcelain -- src` lists test files only, or nothing); Outcome C's change is the one the handoff names, or the handoff carries `decision: needed`;
- the `### Section-picker finding` and `### children-field reachability` sub-headings exist with evidence, and any `ComponentSelectorModal.tsx` change is a single multi-select condition with a test.

A missing or renamed heading is a High finding.

## Phase 3: Browser (runs only if Phase 1 is green)

Preflight: `make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=premium`. Bundle freshness: `stat -c "%y %n"` the premium `site/web/app/plugins/section-editor-kit-pro/dist/assets/main-*.js` against every modified `.ts`/`.tsx` file (`git diff --name-only`); if the bundle is older, run `npm run build:premium` again. If the rebuilt hash did not move, grep the chunk for the change instead (template § Bundle Freshness Check, deterministic-hash case).

Browser setup: `agent-browser --help` once; `agent-browser close`, then launch with `--ignore-https-errors` on the first `open` (`browser-testing.dev-site-tls`); quote URLs with `?`; log in per `browser-testing.wp-login-flow` with `wordpress.premium.credentials`; screenshots with `agent-browser screenshot --full <absolute path>` into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

Theme gate: only `sage` ships `config/post-types/global.yaml`. Read the active theme (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp theme list --status=active --fields=name`); if it is not `sage`, switch, run the flows, switch back, and run `make isAccessible SITE=premium` (template § Config-Gated Premium Screen).

Run each flow on a page you discover (not a hardcoded id), each ending in `wp post meta get <id> _sek_data` via the same `docker compose … exec -T -w /var/www/html php-cli` prefix, plus a reload and a second readback:

1. "Add section" button → Global Sections tab → select → save: a `__global_wrapper__` entry with `values.reference.unique_id` survives the reload.
2. Insertion point between two sections → Global Sections tab → select → save: after the fix (Outcome A or C) the entry is inserted at the chosen position (check its `order` and array index against its neighbours) and survives reload; for Outcome B, confirm the generator's "it already works" reading.
3. Section picker: re-run the generator's probe route (seeded section or Vitest fallback, whichever it used). If it seeded a file, confirm it is gone: `git status --porcelain -- site/web/app/themes` is empty. If the generator hid the tab in multi-select mode, confirm the tab is absent in the picker and still present in the two add flows.

Compare each readback with the generator's recorded readback. A lost or altered `unique_id`, a global section at the wrong index, or a console error during a flow is a finding at High severity (silent data loss, lesson `data-layer-context-flow`). Leave the site as found (theme restored).

## Phase 4: Qualitative review

Review `git diff` and any untracked file (`git status`):

- Outcome A fix mirrors `AddComponentButton`'s detection exactly, uses no new helper (psl-1-4 builds the shared one), and keeps `afterIndex` semantics.
- New tests assert the synthetic-config argument (positive) and its absence for a listed config (negative). For each assertion, confirm it would fail without the fix by reading the test against `git show HEAD:src/components/InsertionPoint.tsx`, and confirm the generator's handoff records the case red before the fix and green after. Never edit the tree to check this.
- No Playwright spec was added (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).
- Scope: only `src/components/InsertionPoint.tsx`, at most one condition in `ComponentSelectorModal.tsx`, their tests, and handoff artefacts. No theme or fixture file changed.
- The `## Browser baseline (A1 before-state)` section exists and names the theme, page, global section, the flows' results and the bundle names; psl-1-6 cites it.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit code, verbatim output on failure), the outcome-decision verification, the browser flows with readback excerpts and screenshot paths, the qualitative findings, and the verdict.

Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
