## Session 28 - 2026-09-03T00:00:00Z DOCUMENTATION SESSION

### Task: skt-6-1 - Scaffold the classic theme + plain-PHP render loop + helpers; live preview conformance test
**Status**: passed
**Complexity**: 8hr

### What was documented

This task completes Phase 6's lead deliverable: a classic (non-Blade) WordPress theme scaffolded at `site/web/app/themes/fieldwork-classic/`, implementing the pinned default theme name. The generator delivered a complete, browser-verified theme that activates cleanly, renders the Fieldwork showcase through a hand-written recursive-descent PHP render loop mirroring the Sage Blade reference, and passes the Phase 3 preview refactor's first live conformance test (end-to-end render through a real non-Blade theme via `load_template()` and the plugin's classic-branch contract).

The evaluator ran the live preview conformance sequence independently (Docker preflight → theme activate → wp eval smoke tests → agent-browser full-page and iframe inspection → cleanup), verified all eight generator deviations against source, and confirmed zero latent plugin bugs surfaced — the theme-agnostic preview contract held exactly as Phase 3's unit tests predicted.

### Deviations from Plan

The plan allocated 8 hours for a classic-theme scaffold with "live conformance bonus." The generator delivered all eight deviations listed in the generator handoff, all pre-approved or bounded infrastructure, none incrementing the phase 6 deviation budget. The live-conformance pass held cleanly: no plugin fixes were required, and no TypeScript was touched (the conditional bundle-rebuild precondition does not apply).

Eight deviations recorded:

1. **`site/.gitignore` negation for fieldwork-classic** — infrastructure precedent following the existing `!web/app/themes/fieldwork/` line. Pre-approved per prompt instruction; budget_counted: false (infrastructure, not scope expansion).

2. **`package.json` lint:config glob extension** — extended the root config block-pass to add `site/web/app/themes/fieldwork-classic/blocks` as an explicit positional directory. Pre-approved per prompt; budget_counted: false (infrastructure precedent over hand-validation fallback).

3. **`.gitignore` does NOT blanket-exclude `/public/*`** — shipped Tailwind/icon assets are tracked per A5 instruction. Committed `public/css/app.css`, `public/js/app.js`, `public/icons/sprite.svg`; only `node_modules/` excluded. Pre-approved per A5; budget_counted: false (design decision, not scope expansion).

4. **Tailwind CLI toolchain, not Vite plugin** — classic theme has no Acorn/dev-server, so `@tailwindcss/cli` with `tailwindcss -i resources/css/app.css -o public/css/app.css --minify` is the natural fit for producing committed static CSS. Pre-approved per prompt rationale; budget_counted: false (toolchain choice within A5).

5. **Header/footer envelope split** — classic-idiomatic `get_header()`/`get_footer()` instead of monolithic page.php; PreviewController::renderClassicTemplate() buffers the FULL output including any pulled headers/footers, so literal `</body>` and `wp_head()`/`wp_footer()` anchors exist in the combined output. Pre-approved per classic WordPress pattern; budget_counted: false (idiom choice).

6. **`page.php` "preview context" condition uses `isPreviewContext()`** — classic render has no `view()->share()` equivalent, so `isset($_sek_data)` test cannot apply. `SectionRenderer::isPreviewContext()` is the classic-native analog (true when override active, false on live render). Pre-approved per phase-3-preview-contract.md; budget_counted: false (analog mapping).

7. **Static-map and icon design choices mirror fieldwork exactly** — inline deterministic card (zero network calls) + manifest-membership helper (graceful degradation). Pre-approved per skt-5-1 precedent and explicit parity goal; budget_counted: false (design decision carried forward).

8. **No `single.php`** — showcase is `page`-only. `main.yaml` registers as WordPress's catch-all `'main'` config; neither sage nor fieldwork ship a `single.php` (skt-5-1 precedent). Pre-approved per trimmed-surface scope; budget_counted: false (scope decision).

**Why the deviations:** None represent runtime divergence from the plan. All are pre-approved infrastructure, design decisions settled at plan time, or idiomatic WordPress patterns mirroring field-tested precedent (skt-5-1's Sage scaffold). The generator applied them faithfully and the evaluator verified each against source. The live-conformance pass's outcome ("zero plugin bugs") is not a shortcut — the full sequence was run (Docker up, wp eval smoke tests covering render-mode, traversal rejection, traversal acceptance, helper functions, theme activate, full-page HTTP render, agent-browser logged-in preview iframe + document inspection, cleanup) and found clean.

### Assumption Validation Log Audit

The spec's Assumption Validation Log (`spec.md` §97–109, nine rows A1–A8 plus A9) was walked per the documentation template Step 3a checklist.

**A1** ("render-mode selected by an explicit theme-registered filter without regressing the Sage path"): **CONFIRMED**
- Current Status was: Pending (partially advanced Phase 3, live closure deferred to Phase 6)
- Evidence: Classic theme's `functions.php` registers `add_filter('sek/render_mode', function () { return 'classic'; });` unconditionally at theme load. Live wp eval confirmed `SectionRenderer::renderMode()` returns `'classic'` when the classic theme is active. Full-page render (curl, 200) and agent-browser preview-iframe render both confirmed the classic path (theme chrome in header/footer, empty-state UI correct, both injectors fired). Sage-path PHPUnit suites both green (514 assertions free, 1342 assertions premium, no new failures). The five-part Phase 3 contract held: render-mode filter discriminated correctly, both consuming seams (callView and renderTemplate) branched on it, and the Sage branches stayed byte-identical + proven reachable via namespace oracles.
- Validated When: Phase 6 (skt-6-1) — live closure
- Validation Method: Live theme activation (wp theme activate fieldwork-classic → Success), render-mode filter wp eval (returns 'classic'), full-page HTTP 200 curl render, agent-browser logged-in preview-iframe screenshot + contentDocument inspection (data-sek-sections wrapper present, correct body class, both injectors fired), Sage PHPUnit suites (no new failures).
- Outcome: The explicit theme-registered filter flips the plugin's render-mode to 'classic' live, and the Sage path is unregressed (both suites green, Sage-path branches byte-identical and proven reachable). **CONFIRMED**.

**A2** ("`realpath()`-under-theme-base gate is sufficient traversal hardening"): **CONFIRMED**
- Current Status was: Pending (partially advanced Phase 3, live closure deferred to Phase 6)
- Evidence: The generator's Phase 3 unit tests cover all five-part gate vectors (allow-prefix, dangerous-token, realpath-under-base separator-boundary, is-file, .php-only). The evaluator independently tested traversal rejection via wp eval: three attack vectors (`blocks/../../../wp-config`, `../evil.php`, `blocks/evil.txt`) all returned NULL; a legitimate `isAllowedPath('blocks.hero')` returned true, confirming the gate discriminates correctly rather than rejecting everything. The per-section *fragment* rendering (live POST `/sek/v1/sections/...` endpoint) gets its first real exercise once blocks land in skt-6-2 (out of reach here since blocks/ is empty), but the per-section *include-path* gate is now exercised against a real classic theme in production.
- Validated When: Phase 6 (skt-6-1) — live closure
- Validation Method: Unit tests per-vector rejection matrix (Phase 3); live wp eval rejection of three attack vectors (blocks/../../../wp-config, ../evil.php, blocks/evil.txt) + acceptance of legitimate isAllowedPath('blocks.hero') = true.
- Outcome: The `realpath()`-under-theme-base gate plus the four other discriminators (allow-prefix, dangerous-token, .php-only, is-file) correctly rejects traversal attempts while accepting legitimate block includes. Full sufficiency ("realpath-under-base is enough") is demonstrated at both unit and live-load levels for the per-section include path. **CONFIRMED**.

**A3** ("two themes stay in parity via parallel hand-authoring"): **Status stays Pending**
- Evidence this phase: The classic-PHP scaffold now exists (theme structure, render-loop, helpers, config discovery, allowlist) and was verified to mirror the Sage half structurally (recursive descent + global_wrapper branch + sekAttr default-vs-passed contract + allow-gate ordering all byte-identical to reference). Parity is a two-theme property whose full closure spans the section tasks (skt-6-2…skt-6-5), not closed by this scaffold alone.
- Validated When: Phase 6 (skt-6-1) — partial
- Validation Method: Classic theme files cross-checked line-by-line against Sage reference for recursive-descent structure, allow-gate contract, sekAttr handling, and wrapper branch. No reuse generation machinery; hand-authored parity visible in both sources.
- Outcome: The scaffold and render loop establish structural parity with the Sage half; parallel hand-authoring proof continues through the twelve section tasks (skt-6-2…skt-6-5) and their parity diffs. Status stays **Pending** — full two-theme parity closure is a section-task property.

**A5** ("shipping pre-compiled Tailwind assets makes the classic theme build-optional"): **CONFIRMED**
- Current Status was: Pending
- Evidence: Three pre-compiled assets (`public/css/app.css`, `public/js/app.js`, `public/icons/sprite.svg`) are git-tracked (confirmed via git diff, not `.gitignore`-excluded). No build step was run during evaluator's independent conformance check; the theme rendered correctly from committed assets alone (curl confirmed HTTP 200 on all three asset URLs, content-loaded into page successfully, no 404s). The theme's own `.gitignore` explicitly does NOT blanket-exclude `/public/*`, with a rationale comment. Tailwind CLI build (`npm run build`) produces a real 216 KB minified CSS and the 12-symbol sprite; the npm install + build commands are documented in the README but NOT required to run the theme.
- Validated When: Phase 6 (skt-6-1)
- Validation Method: Live render using only committed assets (no build step); curl HTTP 200 on all three shipped URLs; git-tracking confirmation (file listing + `.gitignore` read).
- Outcome: The pre-compiled Tailwind assets (CSS + JS + sprite) are committed and suffice on their own. The theme is genuinely build-optional — running the build refreshes them, but the shipped versions are sufficient for a live render. **CONFIRMED**.

**A6** ("terse header comments stay accurate without an automated check"): **Status stays Pending**
- Not exercised by this scaffold (no section templates yet; blocks/ is `.gitkeep`-only by design). The dual-engine exercise (whether terse comments hold accurately when the classic kit re-authors the identical comments) spans Phase 6's section tasks. Status stays **Pending** — Phase 6's section tasks are its dual-engine crucible.

**A4** (static map render): Already **CONFIRMED** in Phase 5.

**A8** (block 12 viability without global-section): Already **CONFIRMED** in Phase 5.

**A9** (eight clean gated field types): Already **CONFIRMED** (Phase 2 research).

### Coordination Notes

No coordination notes required. The generator's coordination notes for skt-6-2…skt-6-5 (regarding `config/post-types/main.yaml` ownership, block template inclusion contract, icon-name reconciliation) are noted in the generator handoff as guidance, not as deferred out-of-scope findings requiring carry-forward. The `.gitkeep` in `blocks/` will naturally disappear when skt-6-2 adds the first real block template.

### Diagrams

Two diagrams named in the task's `diagrams` array:

1. **`architecture/overall-architecture.md`**: The Phase 6 classic-theme scaffold now realizes the two-theme render contract on the classic side — a second PHP engine with its own visible plain-PHP render loop operating in parallel to the Sage Blade loop. The diagram's architecture overview (which shows render-mode filter selection and both Blade + classic rendering paths) was exercised live and held exactly as documented. Minor additive update: the classic theme's helpers (sek_image, sek_static_map, icon) are now realized in `inc/helpers.php`; the render loop (fieldwork_render_sections / fieldwork_render_section) is now realized in `inc/render.php`. No structural change needed — the two-engine shape is confirmed; the diagram already names the dual-path structure correctly. No update needed.

2. **`preview/live-update-cycle.md`**: The classic live-preview path has been exercised end-to-end for the first time. The cycle's documented sequence (edit → POST /sek/v1/sections/... → renderFullPage → inject preview-script + detection-warnings into output buffer → inject into iframe) was verified live: the preview iframe rendered with both injectors firing (script type="module" present, script data-sek-preview config present), and no fatal errors surfaced. The diagram documents the full cycle correctly. No structural change needed — the cycle held as documented. No update needed.

Neither diagram requires modification. Both reflect the architecture and cycle exactly as exercised. No `outdated` flag needed.

### Lessons Applied

Four prescribed lessons for this task:

1. **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5): The generator authored `inc/render.php`'s `fieldwork_render_section()` by direct, line-by-line cross-check against `sek-section.blade.php`, mirroring the exact recursive-descent structure (global_wrapper branch + recursion, allow-gate order, sekAttr default-vs-passed contract) rather than re-deriving from prose. The evaluator independently verified this fidelity by diffing both files directly. This is a load-bearing discipline — the recursive descent is NOT deeper or more generic than the Blade reference; it mirrors the reference's exact scope (a section optionally recurses its own nested `sections`/`children`, but a block does NOT re-invoke the section partial on every rendered child). Byte-for-byte mirroring rather than inventing a richer recursion IS the correct application.

2. **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3): The live-preview conformance crucible was run to full completion (Docker up → theme activate → wp eval smoke tests → agent-browser login-flow preview-iframe → contentDocument inspection → cleanup), not stopped at "theme activates cleanly." No bug surfaced requiring an in-scope fix. The absence of a plugin fix is not a shortcut or an incomplete test — it is the honest outcome of running the full conformance sequence and finding it clean. The discipline was applied faithfully.

3. **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): Not triggered — no `.ts`/`.tsx` file was edited (zero plugin TypeScript touched, since the conformance pass found no bug requiring a TS-layer fix). The conditional TypeScript gate does not apply. Evaluator explicitly verified independence: `git diff --stat -- '*.ts' '*.tsx'` returned empty; git status shows no plugin-directory entries. Noted explicitly per the prompt's instruction.

4. **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): Agent-browser was the sole browser-gate for the conformance test (login flow via wp-login-flow, post-edit navigation, iframe inspection via contentDocument, screenshot capture). No Playwright spec was authored inside this task, matching the lesson's explicit carve-out instruction for live-site reproductions with named posts.

All four lessons' preconditions were exercised. Evidence:
- Recursive descent was mirrored (generator handoff §2, evaluator phase 3 qualitative-review render-loop-fidelity)
- Discovery-first discipline applied (generator handoff shows full conformance sequence; no in-scope bug fixes)
- Bundle rebuild not needed (zero TS files touched; git diff verified)
- Agent-browser was the gate (login flow, post-edit nav, iframe inspection; no Playwright spec)

### Meta-level Deviation Tracking

Total deviations recorded: 8. Budget-counted deviations: 0. All eight are pre-approved + budget_counted: false (infrastructure precedent, design decisions, idiom choices).

Meta-level update:
- `current_count` stays 0 (no budget-counted deviations)
- `tasks_with_deviations` already lists [skt-3-3, skt-4-1]; skt-6-1 is NOT added (all deviations pre-approved + uncounted)

The phase 6 deviation budget tracks runtime divergences only, not pre-approved planner decisions. This is correct per the deviation.md template Step 4.

### Next Actions

- Update task skt-6-1 status to `passed` in tasks/index.yaml
- Set next_task to `skt-6-2` (first pending task after skt-6-1; all dependencies met)
- Record the eight deviations in the task-level `deviations` array
- Phase 6 remains current (skt-6-2…skt-6-5 are pending in phase 6)
