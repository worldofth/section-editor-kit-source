# Evaluator: psl-3-4a — Yoast bridge registers when YoastSEO.app becomes available, with Vitest cases and a live Yoast-active check

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a timing fix in the free plugin's Yoast SEO bridge. You run the mechanical checks, re-prove the new Vitest cases bite, rebuild, and confirm in the browser on the free site, with Yoast active, that the bridge registers on a normal load and posts the render request, then review the code, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check`, `lint` and `browser`): its Working Directory, Error Capture, Docker Pre-Check, Bundle Freshness Check, Section-Bearing Fixture Discovery, Plan-Required Live Check With an Absent Precondition, browser Patterns (`snapshot -i` then `@ref`; never label text), Screenshot Directory Setup, Test Data Restoration and verdict rules apply as written. A live check that is not run, or is replaced by static evidence, is `iterate`, never `pass`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-4a/`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[type-check, lint, test, build:free, browser]`); `git diff -- src/integrations/yoast/`; the Phase 2 review's O1 paragraph (`.context/praxis/specs/public-source-launch/reviews/phase-2-review.md`); the generator's recorded Yoast readiness facts, then the cited lines in `site/web/app/plugins/wordpress-seo/` yourself.

## Phase 1: Mechanical checks (collect-all, sequential)

1. Bring the free stack up (`make up SITE=free`, `make isAccessible SITE=free`). Then `npm run type-check`, `npm run lint`, `npm run test -- --run` (totals; `src/integrations/yoast/index.test.ts` ran with every new case).
2. `npm run build:free`, then `npm run build:premium`. Bundle freshness: the free yoast entry chunk (from `FREE/dist/.vite/manifest.json` → `src/integrations/yoast/index.ts`) is newer than the newest edit under `src/integrations/yoast/` (`stat -c '%y %n'`), and the chunk contains the fix (an identifier from the new code, `rg -uu -F -c '<identifier>' FREE/dist/assets/<chunk>`).

## Phase 2: The tests bite

Confirm the test's jQuery stub follows the installed jQuery's event path (a trigger on `document` also reaches window handlers, `site/web/wp/wp-includes/js/jquery/jquery.js:8611-8613` at task creation; a trigger on `window` reaches window handlers only); a stub whose document trigger stops at `document` encodes a false model and is a finding. Confirm the event target first: `rg -o '.{100}YoastSEO:ready.{60}' site/web/app/plugins/wordpress-seo/js/dist/post-edit.js > <scratch>/ready.txt` and read it (at task creation: `jQuery(window).trigger("YoastSEO:ready")`); the fixed module binds on that target, and a test triggers on it. On a scratch copy of the module (never the committed file), re-run at least two of the generator's mutants (one must be the binding moved back to `document`) and one of your own, each with the mutated line quoted before the run and the failing case named: the old early `return` restored (the not-ready-at-evaluation case fails); the once-guard removed (the exactly-once case fails); your own (for example the poll never stopping, or registration before `registerPlugin`). Restore and confirm `git diff -- src/integrations/yoast/` equals the generator's diff.

## Phase 3: Browser on the free site, Yoast active

- **Precondition.** Read `wp plugin list --fields=name,status,version` on the free site (`docker compose -f docker/free-site/docker-compose.yml exec -T php-cli wp … --path=/var/www/html/web/wp`). Record the state; if `wordpress-seo` is inactive, activate it, and restore the found state at the end. Record Yoast's version.
- **Fixture.** Discover a section-bearing page (no hard-coded id) on a post type the active theme configures.
- **Normal load.** `agent-browser close`; open the free site's login (`commands.json` → `wordpress.free.login-url`, `browser-testing.wp-login-flow`) with `--ignore-https-errors` on the first `open` (`browser-testing.dev-site-tls`); open the page's edit screen; wait for it to settle; with **no** manual trigger: Yoast's registered plugins include `WPComponentEditor` (read with `agent-browser eval`, quoting the expression and its output), and the network log holds the bridge's request to `/sekeditor/v1/render-content/<id>` with a 200.
- **Reload.** Reload once and confirm both again (the defect showed on a plain load).
- **Edit.** Change one section text value in the editor (`snapshot -i`, then `@ref`); after the debounce, exactly one new render request fires. Do not save: navigate away and discard, or restore the original value and save, and confirm the stored data is unchanged (Test Data Restoration).
- **No Yoast.** Deactivate `wordpress-seo`, load the edit screen: no `sekeditor-yoast-integration` script tag, no console error from the bridge, the editor mounts. Restore the found plugin state and confirm it with `wp plugin list`.
- Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

## Phase 4: Qualitative review

- The readiness logic matches Yoast's installed source as cited (event name, the element it is triggered on, app shape); a poll, if any, is bounded and stops on success and on timeout; registration happens exactly once.
- Registration order is unchanged (`registerPlugin`, `registerModification`, then the subscriber), and the comment citing `module-store-subscribe-before-publish-effect-ordering` stays true.
- Absent Yoast, the module does nothing and leaves no timer running.
- Tests isolate each IIFE evaluation (`vi.resetModules` and a dynamic import, or equivalent) so one case's stubs cannot leak into another; no test relies on case order.
- No change outside the two files; the plugin handle string is unchanged.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
yoast_version: <x.y>
registered_on_load: <yes|no>; after_reload: <yes|no>
render_request: <status; path>
plugin_state_restored: <yes|no; before → after>

Then one entry per check (command, exit, verbatim output on failure), the mutant results, the browser evidence with screenshot paths, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.

## Reviewer notes (Low)

From `handoffs/task-creation-review-4.md` (round 4, recommendation APPROVE):

- **R4-L3.** In Phase 2, confirm the event target in Yoast's bundle first, then judge the test's jQuery stub against the installed jQuery's event path (the two sentences appear in the opposite order above).
- **R4-L2.** A document-binding mutant that survives because the window-trigger case advanced fake timers past a poll tick is a finding against the test.
