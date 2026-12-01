# ifm-7.6-6 — Evaluator

You are evaluating ifm-7.6-6: a real regression fix to the mass-migration preview popup, restoring live-preview layout parity. This task differs from the other ifm-7.6-* tasks in two ways: (a) it modifies production code (PreviewController.php and likely MassMigrationPreviewDialog.tsx), not just test fixtures, and (b) the browser gate is **agent-browser**, NOT Playwright. A Playwright spec is optional and welcome but does not replace the agent-browser gate.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md`. The structural body (working directory discipline, error-capture rules, verdict rules, baseline-failure-triage diagnostic-only framing, process-reflection) applies verbatim — re-read that template before proceeding. The customisations below tune the phases for this task's deliverable.

## Working directory

`cd /data/projects/wp-component-editor/ &&` prefix EVERY Bash command.

## Validations array

The task's `validations` array from `tasks/index.yaml` is `[type-check, lint, test, browser, php-test, build]`. Run all six. The `browser` validation is satisfied by **agent-browser visual comparison**, not Playwright.

## Phase 1 — Mechanical Checks (Collect-All)

Run each command from `.context/praxis/config/commands.json`. Continue to the next check even if the current one fails.

1. **type-check** — `cd /data/projects/wp-component-editor/ && npm run type-check`
2. **lint** — `cd /data/projects/wp-component-editor/ && npm run lint`
3. **test** — `cd /data/projects/wp-component-editor/ && npm run test --`
4. **build** — `cd /data/projects/wp-component-editor/ && npm run build` (both free + premium)
5. **Docker preflight (mandatory before php-test and browser)**:
   ```bash
   cd /data/projects/wp-component-editor/ && make up
   cd /data/projects/wp-component-editor/ && make isAccessible
   ```
6. **php-test** — `cd /data/projects/wp-component-editor/ && make test`. If the generator added any PHPUnit test methods, verify discovery via `--testdox`.

If any check fails, capture verbatim and skip Phase 2 + Phase 3. Verdict: `iterate` (or `fail` on iter 3).

## Phase 2 — Browser (Agent-Browser Variant)

Engage when Phase 1 is fully green.

### Pre-dispatch environmental checks

1. **Bundle-freshness check** — confirm `site/web/app/plugins/wp-component-editor-pro/dist/assets/` files are newer than any source `.tsx`/`.ts` files the generator edited. If stale, run `npm run build:premium`.
2. **Premium docker site reachable** — `make isAccessible` (already done in Phase 1, but re-verify).
3. **Agent-browser running** — confirm an `agent-browser` session is available. If not, `agent-browser start` (per project conventions). Always `snapshot -i` first, then use `@ref`s — never pass label text to click/fill.

### Reproduce + compare workflow

The acceptance signal is visual parity between the preview popup and the live preview. Do this:

1. **Log in to the premium docker site** via agent-browser (use the credentials your project uses for premium-site testing).
2. **Navigate to a post that has a section the popup can target**. The generator's handoff should name a specific post + section to use; if not, pick a post that has at least one section that a pending migration row in the mass-migration admin will reference.
3. **Capture the live preview reference**:
   - Navigate to the live preview of the post (or the post on the frontend) and screenshot the section's rendered area.
   - Save to `/run/user/1000/agent-browser/tmp/screenshots/ifm-7.6-6-live-<timestamp>.png`.
4. **Capture the popup**:
   - Navigate to `/wp-admin/admin.php?page=mass-migration` (or whatever the canonical mass-migration admin URL is in this project).
   - Find or trigger a pending migration row whose target section is the one you screenshotted on the live frontend.
   - Click the Preview action. Wait for the popup to render. Screenshot the popup's iframe content.
   - Save to `/run/user/1000/agent-browser/tmp/screenshots/ifm-7.6-6-popup-<timestamp>.png`.
5. **Compare**:
   - Visually compare the two screenshots. Are background, typography, spacing, colour, font, container structure, and any decorative styling visually equivalent?
   - Inspect the iframe document source (right-click → view source on the iframe, or via devtools `Elements` panel filtered to the frame). Compare its `<head>`, `<body>` opening tag (body classes, data attributes), and the rendered section markup to the live frontend's equivalent.
   - Acceptable differences: missing adjacent sections, missing preview-reload script, smaller viewport, no admin-bar.
   - Unacceptable differences: anything in `<head>` that loads stylesheets/fonts the live frontend loads but the popup doesn't (or vice versa); inline `<style>` blocks in `<body>` or `<footer>` that don't appear in the live preview; missing Sage layout wrapper markup.

If you find divergences that are NOT one of the acceptable strips, the verdict is `iterate` and the handoff must name the specific HTML difference + the file that needs to change.

If the popup and live preview look visually equivalent and the iframe document structure matches the live document modulo the documented strips, Phase 2 passes.

### Post-run cleanup verification

1. `git status site/web/app/mu-plugins/` — must be clean (no leftover mu-plugin).
2. `git diff` — only the generator's intended diff (PHP + TS + tests). No unrelated drift.
3. `agent-browser close` after evaluation completes (so the next dispatch starts clean).

## Phase 3 — Qualitative Code Review

Engage when Phase 1 + Phase 2 are green.

### Task-specific audits

1. **Live-preview parity** — confirmed via the agent-browser side-by-side in Phase 2. The handoff names this as the load-bearing finding.
2. **Preview-reload script stripped** — grep the iframe srcdoc / fragment response for known reload-script markers (e.g., the names of the JS handles `injectPreviewScripts()` enqueues). They must be absent from the popup output. Present in the live preview is fine; present in the popup is a finding.
3. **Adjacent sections stripped** — if the post has multiple sections, the iframe should show only the targeted section. The handoff must demonstrate this (e.g., a screenshot of a multi-section post's popup showing only one section).
4. **Approach correctness** — verify the fix uses the live-preview render path (`PreviewController::renderFullPage`-style) or a closely-related path that shares the Sage template-render call. If the fix keeps the `wp_head()` + `wp_footer()` envelope and the result is byte-faithful to the live preview, that is also acceptable, but document why the envelope cause-of-divergence was fixed (e.g., a specific filter was needed).
5. **No regression to live preview** — the live preview surface itself must still work exactly as it does today. If `renderFullPage()` was refactored to share code with the new popup path, manually exercise the live preview via agent-browser and confirm it still renders correctly.
6. **Bundle rebuild evidence** — if the generator edited `MassMigrationPreviewDialog.tsx`, `npm run build:premium` ran AFTER the edit and BEFORE the agent-browser gate. Check the `dist/assets/*.js` mtime vs the source file mtime in the handoff.
7. **Cross-plugin contract preservation** — `wp-component-editor` (free) does not import from `wp-component-editor-pro` (premium). Verify via `rg "^use WCEPro\\\\" site/web/app/plugins/wp-component-editor/` returning empty.

### Standard audits

- No barrel exports added
- No `from "@/lib"` import shape in any changed or new file
- No `console.log` / `console.error` left in production code
- All git-diffed files are within the documented scope (PreviewController.php, MassMigrationPreviewDialog.tsx, related tests, and optionally Playwright spec)

## Verdict rules

Standard verdict rules apply (see template). Three failure ceiling at iter 3. This task has `requires_human_review: true` on the index — the verdict line on the handoff should call this out so the human reviewing Phase 7.6 sees the popup-fix specifically.

## Output

Write to `handoffs/evaluator-result-<iteration>.md`. Standard sections (Mechanical Results, Errors, Phase 2 findings with attached agent-browser screenshot paths, Phase 3 audit results, Verdict).
