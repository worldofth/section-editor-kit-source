# Generator: psl-3-4a — Yoast bridge registers when YoastSEO.app becomes available, with Vitest cases and a live Yoast-active check

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator fixing a timing defect in the free plugin's Yoast SEO bridge, so it registers on a normal page load and Yoast's analysis sees the sections' rendered content. Follow `.context/praxis/templates/generator/general.md`: § How to Work (including § Verifying framework specifics: read Yoast's own installed source for its readiness signal, never memory or a docs page), § Boundaries and § Output Format. The evaluator re-runs everything.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

## Why this task exists

The Phase 2 review observed it live (`.context/praxis/specs/public-source-launch/reviews/phase-2-review.md` § Observations, O1): "With Yoast 27.6 active on free, `YoastSEO.app.pluggable.plugins` lists only `replaceVariablePlugin` and `addFeaturedImagePlugin` after two loads, and no `render-content` request fires. A manual `YoastSEO:ready` trigger does not help. The bootstrap IIFE (`src/integrations/yoast/index.ts:216-251`) returns at its step-1 feature detect, because `YoastSEO.app.registerPlugin` does not exist yet when the deferred ESM module evaluates. Re-importing the module after Yoast is ready registers `WPComponentEditor` and posts `/sekeditor/v1/render-content/4`." The defect predates this spec (the module's last functional change is `60e54999`, wpi-4-2) and would ship in free 1.0.1. At the Phase 2 sign-off the maker folded the fix into Phase 3, and this task was inserted for it at Phase 3 task creation (2026-11-26). It closes `COORDINATION-NOTE (open): [psl-2-review → psl-3 task creation] src/integrations/yoast/index.ts …` (`progress/session-015.md:91`), whose close condition is "when the fix lands with its Vitest case and a live Yoast-active check".

## Predecessor output: read live before you plan

This task depends only on `psl-2-review`. Read `progress/session-015.md` (the note at `:91` and its context) and the review's O1 paragraph. psl-2-5 renamed the bridge's wire names (`window.sekeditorCurrentValues`, the `sekeditor-yoast-integration` handle, the `sekeditor/v1/render-content` route); its generator substituted the plan's live check with static evidence because Yoast was inactive, and recorded no deviation, which is how the defect went unseen (`reviews/phase-2-review.md` Section 3 Rec 8). Read the current state of every file below before changing it; locate by identifier.

## Read first (runtime-read list)

- `src/integrations/yoast/index.ts` (265 lines at task creation): the header comment (`:1-24`), the `Window.YoastSEO` declaration, `contentModificationCallback`, `triggerFetch`, `attachDebouncedSubscriber`, `attachEditorObserver`, and the bootstrap IIFE (`:216-251`: step 1 bails unless `window.YoastSEO?.app?.registerPlugin` exists; step 2 needs a global `jQuery`; it then binds `YoastSEO:ready` and registers inside the handler).
- `src/integrations/yoast/index.test.ts` (its header lists five covered behaviours; `window.YoastSEO` and `wp.apiFetch` are stubbed at module level before the import, so the IIFE runs at import time against the stub).
- `FREE/includes/AssetLoader.php` `enqueueYoastIntegration()` (`:123-185`): enqueued only when `WPSEO_VERSION` is defined, as an ES module (`null` version, footer), with `wp-api-fetch` as its only dependency.
- `vite.config.ts` (the `yoastIntegration` entry at `:23-27`).
- Yoast's installed source on the free site (`site/web/app/plugins/wordpress-seo/`): find how and when it creates `window.YoastSEO.app` and fires `YoastSEO:ready` on the classic post-edit screen, and whether a late subscriber can tell that the app already exists. The bundles are minified one-line files, so extract bounded context to a file and read the file, never a whole line and never through `| head`: `rg -o '.{160}YoastSEO:ready.{80}' site/web/app/plugins/wordpress-seo/js/dist/post-edit.js > <scratch>/yoast-ready.txt`, and the same for `YoastSEO.app` / `window.YoastSEO`. Record the version (the `wp-seo.php` header, `Version: 27.6` at `:11` at task creation) and the file and pattern of each fact you rely on.
- **A fact to confirm first** (read at task creation in that bundle): Yoast fires the event with `jQuery(window).trigger("YoastSEO:ready")`, after its analysis worker initialises, while the bridge binds `jq(document).on('YoastSEO:ready', …)`. A jQuery event triggered on `window` does not reach a handler bound on `document` (it does not propagate downward), so the current listener can never fire, independent of the early return; together they explain O1's "a manual `YoastSEO:ready` trigger does not help". Confirm it in the source and record it; bind on the target Yoast actually triggers on.
- `.context/praxis/templates/evaluator/prompt.md` § Plan-Required Live Check With an Absent Precondition (Rec 8 of the Phase 2 review): establish the precondition, run the check, restore; never replace it with static evidence; record a deviation if it cannot run.
- `.context/praxis/config/commands.json` → `browser-testing.wp-login-flow`, `browser-testing.dev-site-tls`, and `wordpress.free.*` (the free site's login, admin and domain values; the bare `wordpress.*` keys point at the premium site, `notes.wordpress-sites`).

## What to build

### 1. The fix (`src/integrations/yoast/index.ts`)

Register whichever way Yoast's readiness actually arrives, exactly once:

- If `window.YoastSEO?.app?.registerPlugin` and `registerModification` already exist when the module evaluates, register at once.
- Otherwise, wait for the readiness signal Yoast's installed source shows (the `YoastSEO:ready` jQuery event **on the target Yoast triggers it on**, `window` per the fact above, and/or a bounded poll for `window.YoastSEO.app`, whichever the source supports), and register when it arrives. If you poll, bound it (a fixed interval and a maximum, for example 250 ms up to 30 s) and stop on success; say in a comment why the bound is that size.
- Keep the existing order inside registration: `registerPlugin`, then `registerModification('content', contentModificationCallback, <plugin name>, 10)`, then `attachDebouncedSubscriber()` (the comment cites lesson `module-store-subscribe-before-publish-effect-ordering`: the modification must be registered before the first `refresh()` the subscriber triggers).
- Exactly once: a guard so the immediate path, the event and the poll cannot each register (a module-level flag, never a second `registerPlugin` call).
- Never throw into the editor host (keep the `try/catch` discipline), and do nothing at all when Yoast is absent (the "silent no-op, no fetch" behaviour the existing test covers).
- Keep the plugin handle string `'WPComponentEditor'` unchanged: Yoast stores it, and renaming it is outside this task (D5 does not cover it; record it as a note for the review if you think it should change).
- Update the header comment's description of the bootstrap.

If the live check shows the real cause is something else (for example the module never loads, or Yoast's app exists but under another shape on 27.x), stop and record what you saw with a `decision: needed` paragraph rather than widening the fix.

### 2. Vitest (`src/integrations/yoast/index.test.ts`)

One case per behaviour (lesson `one-mutant-per-asserted-attribute`), each its own `it`, isolating the IIFE per case (`vi.resetModules()` and a dynamic `await import('./index')` after setting the stubs, so each case controls what exists when the module evaluates):

- Yoast already ready at evaluation: registers immediately, once; `registerModification` follows `registerPlugin`.
- Yoast not ready at evaluation, ready later (the event fired **on the target Yoast uses**, `jQuery(window).trigger('YoastSEO:ready')` with a jQuery stub that models window-versus-document targets, or the app appearing for the poll, with fake timers): registers once, after readiness, not before. Model the jQuery stub on the installed jQuery's event path (`site/web/wp/wp-includes/js/jquery/jquery.js`, 3.7.1, `trigger`): a trigger on `window` runs window handlers only, and a trigger on `document` runs document handlers and then window handlers (`trigger` appends `window` once the path reaches `document`, `:8611-8613` at task creation; probed at task creation in jsdom with that file: a document trigger reached a window handler and a document handler, a window trigger reached the window handler only). So a document trigger cannot be a negative case for a window-bound fix, and there is no document-only case: the window-trigger case plus the document-binding mutant below pin the regression.
- Both the immediate path and the event (or two events): still exactly one `registerPlugin` call.
- Yoast absent for the whole bound: no registration, no fetch, no throw, and the poll stops (no timer left running).
- The existing five behaviours keep passing.

Prove the new cases bite with mutants on a scratch copy of the module, never by editing the committed tests: restore the old early `return` (the "not ready at evaluation" case fails), bind the event on `document` again (the window-event case fails), remove the once-guard (the "exactly once" case fails), swap the registration order (the order case fails). Record each mutant, the line you changed (quoted), and which case failed. Restore with the Edit tool and confirm `git diff` shows only your intended change. Run `npm run type-check` right after editing the test.

## Gates you run yourself (sequential)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite).
2. **Rebuild before any browser step** (lesson `bundle-rebuild-precondition-for-typescript-regressions`: the browser runs the bundle, not the source): `npm run build:free`, then `npm run build:premium`. Confirm with `stat -c '%y %n'` that the free `dist/` manifest and the yoast entry chunk (read its file name from `FREE/dist/.vite/manifest.json` → `src/integrations/yoast/index.ts`) are newer than your source edit.
3. **The live check on the free site, with Yoast active** (the plan-required live check; never replaced by static evidence):
   - Bring the free stack up first: `make up SITE=free`, then `make isAccessible SITE=free` (the stacks may be down; the free site's TLS certificate may be expired, which `--ignore-https-errors` below handles).
   - Read the precondition: `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli wp plugin list --fields=name,status,version --path=/var/www/html/web/wp` (or the `commands.json` form). If `wordpress-seo` is not active, activate it, record that you did, and deactivate it again at the end (restore the state you found).
   - Find a page that uses SEK sections without a hard-coded id (`evaluator/prompt.md` § Section-Bearing Fixture Discovery), on a post type the active theme configures.
   - agent-browser: `agent-browser close`, then the first `open` with `--ignore-https-errors` (`commands.json` → `browser-testing.dev-site-tls`); log in per `browser-testing.wp-login-flow`; open the page's edit screen. Without any manual trigger, after the page settles: `YoastSEO.app.pluggable.plugins` (or the equivalent on the installed version) lists `WPComponentEditor`; the network log shows a `POST` (or the request the bridge makes) to `/sekeditor/v1/render-content/<id>`; editing one section value fires one more render request after the debounce. Then reload once and confirm the registration again (the defect was on a normal load). Record each value with `agent-browser eval` output and take `--full` screenshots with absolute paths into `<absolute task folder>/handoffs/screenshots/`.
   - Also confirm the no-Yoast path on the same site: deactivate `wordpress-seo`, load the edit screen, and confirm the bridge's script is not enqueued and the editor loads without console errors; then restore the state you found.
4. `git status --porcelain`: only `src/integrations/yoast/index.ts`, its test, and this task's `handoffs/`. The plugin's `dist/` is gitignored.

## Boundaries

- Files you may change: `src/integrations/yoast/index.ts`, `src/integrations/yoast/index.test.ts`, this task's `handoffs/`. A PHP change (for example a script dependency on a Yoast handle) is outside this task unless the live evidence shows the TypeScript fix cannot work; then stop with `decision: needed`.
- Restore every state you change on the dev site (plugin activation), and record before and after.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. The orchestrator owns all git operations. No sub-agents. Never run two Playwright processes at once (lesson `playwright-concurrent-dispatch-shared-docker-race`).

## Lessons to apply

The task's `lessons` array is `[bundle-rebuild-precondition-for-typescript-regressions, module-store-subscribe-before-publish-effect-ordering, one-mutant-per-asserted-attribute, verify-framework-specifics-against-installed-source]`. Read each detail file. In this task: rebuild both bundles before the browser and prove the bundle is newer than the edit; keep registration before the first refresh; one mutant per new case, each with the mutated line quoted, applied to a scratch copy; Yoast's readiness signal and its event target come from the installed bundle, never from memory or a docs page.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: Yoast's readiness facts with file, line and version; the fix as built and why that signal; the test list with totals and the mutant table; the rebuild proof; the live check (precondition before and after, the plugin list, the request, the edit-triggered request, the reload, the no-Yoast path) with screenshots; `## Gates`; a `For psl-3-5:` line with one sentence for the 1.0.1 changelog describing the fix in user terms; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## Reviewer notes (Low)

From `handoffs/task-creation-review-4.md` (round 4, recommendation APPROVE):

- **R4-L2.** In the window-trigger case, assert the registration right after the trigger, with fake timers not advanced past the first poll tick (if your fix polls), so a poll cannot satisfy the case; otherwise the document-binding mutant survives a case that advances the timers.
