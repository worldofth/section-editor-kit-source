# Review-Fix Result — skt-review-full (Full-spec closure review)

**Decision honoured:** Decision 1 REQUEST_CHANGES (fix all — every severity M1, M2, L1–L6); Decision 2 APPROVE (no lesson-index edits); Decision 3 APPROVE (apply template-catalogue Rec 2 + Rec 3 inline; Rec 1 reaffirm-only).

**Recommendation to orchestrator: re-review, then close.** All code findings are fixed or explicitly documented-with-disposition, all approved template edits landed, the composition-diagram was synced, and the full closure gate set is green (including M1's Vitest fix — `npm run test` is now GREEN).

---

## Code Findings

### M1 — Vitest RED (stale `playground/dist/website/...` path) — FIXED
- **File:** `scripts/design-motion.test.ts`
- **Nature:** The built placeholder page moved from `playground/dist/website/placeholder-page/...` to `playground/dist/starterkit/placeholder-page/...`. Repointed `BUILT_PAGE_PATH` (the ENOENT source, line 58) `website/` → `starterkit/`. Also repointed the four other `website/placeholder-page/` occurrences (the `urlToLocalPath` mapping test, the `prepareMotionCaptureHtml` round-trip test, and the `buildManifest` variant URL — lines ~207/214/216/399) so the pure string-transform tests keep referencing the SAME placeholder page that genuinely moved (they passed regardless, but were semantically stale). Both input URLs and expected regexes updated in lockstep.
- **Verification:** `npm run test -- scripts/design-motion.test.ts` → 26/26 pass, including the "REAL, freshly-BUILT" drift-proof tests that read `BUILT_PAGE_PATH` (proving the `design:build` beforeAll now emits to the repointed `starterkit/` path). Full suite `npm run test` → **135 files / 2123 tests, exit 0** (was 1 suite RED / 2115 pass at HEAD). The canonical Vitest gate is now green.

### M2 — stale `tasks_with_deviations` meta list (8 → 15) — FIXED
- **File:** `.context/praxis/specs/starterkit-themes/tasks/index.yaml`
- **Nature:** Independently re-enumerated every task entry with a non-empty `deviations:` array (parsed the YAML programmatically). Result: exactly **15** tasks — `skt-1-3, skt-2-2, skt-3-3, skt-4-1, skt-5-1, skt-5-2, skt-6-1, skt-6.5-1, skt-6.5-2, skt-6.5-6, skt-7-1, skt-7-2, skt-8-1, skt-8-2, skt-8-3` (adds the 7 the reviewer named: `skt-6.5-1, skt-6.5-2, skt-7-1, skt-7-2, skt-8-1, skt-8-2, skt-8-3`). Updated `meta.deviation_tracking.tasks_with_deviations` to this reconciled list in phase order.
- **`current_count: 0` left unchanged** — every deviation entry across all 15 tasks is `budget_counted: false`, so the count stays 0; only the list needed reconciling (as prescribed). The comment already explains this.
- **Downstream:** `skt-final` should transcribe the reconciled deviating-task count of **15**.

### L1 — dead `VITE_GOOGLE_MAPS_KEY=` line in `.env.example` — FIXED
- **File:** `.env.example`
- **Nature:** The file contained only that single dead line (the Maps key is runtime-fed now). Deleted it; the file is now empty, correctly signalling no build-time env vars are required.

### L2 — vocabulary artifact still `fieldwork-vocabulary.md` — DOCUMENTED (carve-out stands, deliberately not renamed)
- **File:** `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`, referenced from `site/web/app/plugins/section-editor-kit/demo-content/images/manifest.yaml` (comment lines 11–13).
- **Disposition — carve-out UPHELD, no rename.** The doc names the fictional **"Fieldwork" demo-company vocabulary concept**, not the theme slug. The Phase 8 naming decision (Appendix D of the review) deliberately retains all "Fieldwork Studio" demo-company copy (the `SHOWCASE_PAGE_TITLE`, `sam@fieldwork.studio`, `style.css` Description prose, `DemoImporterTest` title assertion). Renaming to `starterkit-vocabulary.md` would falsely imply the vocabulary is theme-slug-bound and would break lockstep with that intentional demo identity. This is the single reasoned non-demo doc-path `fieldwork*` token; the theme-identity token surface (dirs, text domain, PHP render functions, asset handles, npm package, build-output path, `SHOWCASE_PAGE_SLUG`) is fully renamed.
- **No half-rename:** the file and its one reference are both left as-is — no dangling reference introduced. `skt-final` should note the retained carve-out in the closure record.

### L3 — editor icon-picker sprite fetch 404 (`useSvgSprite.tsx`) — DOCUMENTED (separate plugin task; not cleanly actionable here)
- **File inspected:** `src/hooks/useSvgSprite.tsx` and its caller `src/components/fields/IconField.tsx` (also ButtonGroupField / ColorField / FieldRenderer).
- **Disposition — escalate to a separate plugin task, no code change.** The hook and `IconField` are both correct: the hook fetches whatever `svgPath` it is given (a preflight validation) and emits `<use href={svgPath#id}>`; `IconField` sources `svgPath` from `config.options.svgPath`. The 404 originates **upstream** — in how the plugin's editor config emits/localises the sprite URL (it resolves relative to the admin URL rather than an absolute plugin-relative URL), plus the separate concern that the picker's option list barely overlaps each theme's render manifest. Fixing it requires changing the plugin's config-emission pipeline (PHP side) and is not a clean one-liner in this hook or component; a guessed `svgPath` rewrite risks breaking the working theme-side `icon()` path and cannot be verified without the live editor + plugin asset pipeline. This is a pre-existing plugin editor-UI bug (session-021), outside every theme phase's edit scope; the deliverable (theme-side `icon()` helper) works in both engines. Per the review-fix escalation boundary (architectural / cross-component concern escalates rather than force-fit inline at closure) and the reviewer's own routing, this is recorded as a **follow-on plugin task**.

### L4 — `kitchen-sink.blade.php` `ksSwitch` naive truthy check — FIXED
- **File:** `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (line 95)
- **Nature:** `$data['ksSwitch'] ? 'true' : 'false'` misreports a stored `'false'` string as `'true'` (any non-empty string is PHP-truthy). Replaced with `filter_var($data['ksSwitch'], FILTER_VALIDATE_BOOLEAN) ? 'true' : 'false'`, which correctly coerces both real booleans and the `'true'`/`'false'`/`'0'`/`'1'` string forms. Cleanly actionable one-line fix using a core function.
- **Scope note:** this lives in the pre-existing `sage` dev/test theme (not a starter-kit deliverable, not deployed to the live sites, not exercised by the PHPUnit suites or the React builds). Verified by inspection: the expression is valid PHP inside a Blade `{{ }}` echo; `filter_var(..., FILTER_VALIDATE_BOOLEAN)` is core. No live render-regression pass was run because the sage kitchen-sink is a dev-only debug view outside this spec and off the live-deployment path — a full A/B would be disproportionate.

### L5 — git rename-similarity residue on two `style.css` files — DOCUMENTED (no action)
- **Disposition — no fix; committed history, do NOT rewrite.** The two `style.css` files were committed below git's 50% rename threshold, so a default `git log --follow` stops at the rename commit. History is fully recoverable via `git log --follow -M20%` / `-C`. This is informational-only, already in committed history; rewriting git history to raise the similarity score is explicitly out of bounds (and rejected by the sandbox / requires explicit permission per the rogue-commit-recovery memory). Recorded as a known-benign informational note.

### L6 — live showcase renders literal raw-shortcode text for unregistered tags — DOCUMENTED (cosmetic marketing decision, no action)
- **Disposition — no fix.** Phase 8's review-fix (session-050) already added `DemoShortcodes.php` (a demo newsletter provider) that partially addresses this for marketing capture; the `vimeo` tag falls through `do_shortcode()` by design and renders visible shortcode text. This is a cosmetic marketing-capture decision, not a defect — registering a demo vimeo embed provider is a marketing-content choice, not a closure-blocking correctness fix. Left as-is by design; recorded as a known cosmetic disposition.

---

## Template-Catalogue Edits (Decision 3 — applied inline)

### Rec 1 — `templates/generator/provisioning-runbook.md` — REAFFIRM ONLY
Confirmed present at HEAD (landed in-spec, Phase 8 review-fix session-050). No action taken, as decided.

### Rec 2 — `templates/evaluator/php-evaluator.md` — APPLIED
Confirmed the facts against the repo first (`docker/*/docker-compose.yml`, `Makefile`, `commands.json`):
- Container names: `sek_free_php_cli` / `sek_premium_php_cli` (Makefile `CONTAINER_PREFIX := sek_$(SITE)`, `SITE ?= premium`).
- `make test` defaults `SITE=premium` and runs BOTH suites in the premium container (free-plugin suite first, then premium with `WP_TESTS_LOAD_SEK_PRO=1`) — line 147's existing project note already captured this; left intact.
- Bedrock: web root `web/wp`, content `web/app`, login `/wp/wp-login.php`, themes `/app/themes/...`.

Edits:
- Replaced all pre-rename `wce_php_cli` / `wce_premium_php_cli` in the **copyable example commands and prose container-name statements** (composer probes, `php -l`, `--testdox`/`--filter`, the nginx escape hatch, the "container name is …" lines) with the correct `sek_premium_php_cli` (default premium stack) / `sek_free_php_cli` (free-site parenthetical) names.
- Replaced the stale plugin-dir facts co-located on those same command lines: `wp-component-editor(-pro)` → `section-editor-kit(-pro)` and `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO`, so a copied command actually runs (leaving them would be a half-fix). Also updated the illustrative `wp-component-editor.php` filename in the baseline-triage example and the stale `wce_premium_mysql` "expected correct name" in the parallel-mode dry-run example → `sek_premium_mysql`.
- Simplified line 147's now-obsolete parenthetical (it claimed "earlier examples spell the containers `wce_*`" — no longer true after the corrections).
- **Added** a `> **Project note — Bedrock filesystem/URL paths.**` block (web root/content layout, plugin/theme container paths, `/wp/wp-login.php` login + `/wp/wp-admin/` admin, warning that bare `/wp-login.php` 404s under Bedrock).
- **Deliberately retained** the two `wce_php_cli` literals in the Makefile-refactor stale-name-detection section (the "Old container names the parameterisation replaced (e.g., `wce_php_cli` → …)" bullet and the `rg -F 'wce_php_cli' Makefile docker/` grep example). These are the concrete OLD-name grep targets that teach detecting incomplete refactors; rewriting them to `sek_*` would defeat their pedagogical purpose. Verified: no other `wce_*` / `WPCE` / `wp-component-editor` tokens remain.

### Rec 3 — `.context/praxis/config/commands.json` + project ripgrep convention note — APPLIED
- **`commands.json` `browser-testing.screenshot`** (new object): pins `agent-browser screenshot --full <absolute-path>` (flag BEFORE the path), the `--full-page` silent-failure symptom (invalid flag → CSS-parse error, no file written), and the absolute-path-required rule (repo-relative fails silently, exit 1).
- **`commands.json` `classic-theme-testing.sek-data-manual-seed`** (new top-level object): the full `{ id, handle, templatePath, values }` envelope contract, the plain-JSON-string write rule (canonical `wp_slash(wp_json_encode(...))`; NEVER `wp post meta --format=json`), and the `content_tab` tab key (the exact skt-6.5-3 regression).
- **`commands.json` `notes`**: added `screenshot` and `classic-theme-testing` pointer entries. JSON re-validated (`python3 -c json.load` → valid; keys confirmed).
- **Project ripgrep convention note** (`.claude/CLAUDE.md`, the existing `-F` literal-braces note): extended with the `-r`/`-rn` `--replace` footgun — rg recurses by default, `-r` is `--replace`, and `rg -rn 'pattern'` silently reads `n` as the replacement string and mangles output. (Symptom was actually hit live in this session's sweeps.) **Note for orchestrator:** the memory rule keeps CLAUDE.md minimal; this is an in-place extension of the pre-existing rg convention note (not a new section/pointer) and was explicitly approved under Decision 3 Rec 3.

### Composition-diagram sync (required because a `.context/praxis/templates/` file was materially changed)
- `templates/composition-diagram.md`: updated the `php-evaluator.md` section's stale `wp-component-editor-pro` reference → `section-editor-kit-pro`, and added an "As of the skt-review-full review-fix update" bullet recording the container-name/plugin-dir/env-var corrections, the new Bedrock-paths note, and the intentional retention of the two `wce_php_cli` stale-name-detection literals. No template was added/renamed/removed, so no structural composition change.

**No lesson-index edits** (Decision 2 approved no new lessons / no weight changes).

---

## Validation — full closure gate set re-run

Runtime-source touched after the review's green-at-HEAD statement: `scripts/design-motion.test.ts` (M1, a Vitest test file) and `kitchen-sink.blade.php` (L4, a `sage` dev-theme Blade view). Per the runtime-source re-run rule, the FULL closure gate set was re-run (path (a) — nothing delegated). Each exit code captured via logfile + `$?`.

| Gate | Command | Result |
|------|---------|--------|
| type-check | `npm run type-check` | **exit 0** |
| lint | `npm run lint` | **exit 0** |
| lint:config | `npm run lint:config` | **exit 0** (5 files, 5 passed) |
| test (Vitest) | `npm run test` | **exit 0** — 135 files / 2123 tests pass (M1 fix confirmed; the previously-RED `design-motion` suite is now green) |
| build:free | `npm run build:free` | **exit 0** |
| build:premium | `npm run build:premium` | **exit 0** |
| PHPUnit (both suites) | `make test` (premium stack up; `make isAccessible` → HTTP 200) | **exit 0** — free-plugin suite 546 tests / 1776 assertions / 1 pre-existing skip; premium-plugin suite 257 tests / 1342 assertions |

- Both live sites left **STANDING** (premium stack was already up; not torn down — deliverable-preservation invariant honoured). `make test` ran in `sek_premium_php_cli` per `premium-suite-default-test`.
- The 1 skipped test in the free suite is pre-existing (not introduced by this remediation).
- Builds and the Vitest `design:build` beforeAll left no dirty working-tree artifacts (`dist/` is gitignored).

## Working-tree changes (orchestrator commits — no `git add/commit` run here)
- `scripts/design-motion.test.ts` (M1)
- `.context/praxis/specs/starterkit-themes/tasks/index.yaml` (M2)
- `.env.example` (L1)
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (L4)
- `.context/praxis/templates/evaluator/php-evaluator.md` (Rec 2)
- `.context/praxis/config/commands.json` (Rec 3)
- `.claude/CLAUDE.md` (Rec 3 — rg convention note extension)
- `.context/praxis/templates/composition-diagram.md` (diagram sync)

Documented-only findings (no file change): L2 (carve-out upheld), L3 (escalated to separate plugin task), L5 (committed-history informational), L6 (cosmetic marketing decision).
