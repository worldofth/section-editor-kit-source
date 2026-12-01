# Task Creation Result — pds-2-5

## Task overview

pds-2-5 closes Phase 2 by turning the services from pds-2-3 and pds-2-4 into a user-facing flow. The unconfigured Sections page gains an "Install demo sections" card. A hidden, server-rendered confirmation screen itemises every change and offers the optional `page.php` edit only when it is detected. Admin-post handlers install, import, record the page and redirect. Read-only and block-theme environments degrade to the existing create-config form. Once installed, a remove flow reverses everything. The task also adds the strings and regenerates the `.pot`. Its evaluator's browser matrix is the evidence that validates A2 and A4 and closes A1 code-side. Its documentation step authors the phase's architecture diagram.

## Template catalogue patterns referenced

`generator/general.md` is the backbone, as the plan chose: PHP admin screens and admin-post handlers, with no React. The handler shape is borrowed verbatim from `DemoContentHandler::handleImport()`. The hidden-page registration follows the pds-1-review M1 precedent. The Strings work follows the registry-reshape disciplines recorded in the catalogue (global key uniqueness, closures with translators comments, msgid-set `.pot` gate) without being a reshape itself. The evaluator adapts `evaluator/php-evaluator.md`, with an eight-step agent-browser matrix replacing the generic browser phase. Documentation uses `documentation/deviation.md`, extended with the prescribed-row AVL enumeration and diagram authoring.

## Validations rationale

`[php-test, check-pot, browser]`, all present in `commands.json`. `php-test` covers the screens and handlers through the existing test seams. `check-pot` is required because the task adds translatable strings; the generator regenerates the `.pot` with `make make-pot`. `browser` is the load-bearing gate: the spec's third acceptance criterion and A2/A4 can only be validated by a real install, render, live preview and removal on a stock classic theme. TypeScript checks are excluded because no TypeScript is touched.

## Prompt design choices

The prompt is optimised for leaving no trace. Every browser step is bracketed by recorded state and an exact restore: the active theme, the showcase import state, DB counts by marker value, and file permissions. Theme writes are verified inside the container. The install is never run against a committed theme. Flag-carrying wp-cli calls use `docker compose exec`, because `make wp-cli CMD=` cannot carry flags (pds-1-review). The generator runs only a smoke pass, so the expensive matrix runs once, in the evaluator. That matrix includes a live-preview fragment-swap check, which proves the pds-2-2 fixes (page-template preview resolution and the `renderPage()` wrapper) in the real flow. Two design points carried forward from earlier phase decisions are made explicit: the install is rolled back if the starter import fails, and the showcase import is hidden while a starter install exists. The documentation step was raised to sonnet because it authors a new architecture diagram and makes three AVL flips with diff verification.

## Concerns and risks

This is the widest task in the phase. It touches the bootstrap, two large admin classes, the strings registry and the `.pot`, and its evaluator matrix is long. If a predecessor's API differs from what this prompt names, the runtime handoff reads are the mitigation. The `page.php` edit cannot be exercised in the browser on `twentytwentyone`. That is expected and recorded, and A3 stays Pending with an explicit deferral to the wp.org review. The `chmod` step changes permissions on a bind-mounted directory; exact restoration is prescribed and verified with `stat`.

### Phase-level catalogue note

Two patterns recurred across this phase's authoring and are flagged for the phase review. First, every Phase 2 evaluator re-states the same "Plugin Check Pass S must still be exactly the four owned rows" bespoke check. It may deserve a named evaluator snippet for specs that carry a frozen tool baseline between a baseline task and a gate phase. Second, three of five tasks needed a maker decision at authoring time because reading the live code contradicted the plan: the hidden-file config root, the `render()` misuse with the preview template gap, and the demo-scoping hazard. That suggests the create-plan route's verification pass should read the consumer contracts of any method a plan prescribes as a delegate target, not just confirm the method exists.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The import-failure rollback now calls remove(DemoDescriptor::starter()) as well as uninstall() (M6). Removal stops on theme-mismatch. The already-installed blocker gets its own message. recordPageId() is fed from pageId(starter) (M2). Every docker compose command carries its own cd prefix, and twentytwentyone is deleted only if this run installed it (L4). A bundle preflight builds dist/ if it is missing (L9). The read-only step uses a non-recursive chmod on the theme root with exact mode restore (L3). The showcase step no longer remove-then-reimports an already-imported showcase, which cannot restore the marker count; it only checks the controls, and deletes a showcase page this run created (M5).

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Screens use StarterInstaller::manifestMatchesTheme() rather than re-implementing the comparison, with tests for the mismatch remove screen and the already-installed message (N3). The kept-file notice and the already-installed message explain that kept files block reinstalling until they are dealt with (N9). The evaluator teardown now includes the conditional showcase-page delete, and the Bundle Freshness Check is cited from evaluator/prompt.md (N4). plugin-main-file-is-not-global-scope was added to the lessons array, the Lessons-applied list and the doc step (N7).

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

manifestMatchesTheme() is in the Step 0 API list and is the only theme comparison the screens use, with an evaluator check against hand-rolled comparisons. A test bullet covers the already-installed message's kept-file guidance.

## Fourth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The kept-files-only manifest state is detected as 'a manifest exists but pageId(DemoDescriptor::starter()) is 0'.

## Fifth post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

In the kept-files state the theme is unconfigured, because .sek.yml was deleted. The empty-state card and the already-installed blocker therefore link to the remove-mode screen when isInstalled() and manifestMatchesTheme() are both true, and this has tests and an evaluator check. View demo page is shown only when pageId(starter) > 0.
