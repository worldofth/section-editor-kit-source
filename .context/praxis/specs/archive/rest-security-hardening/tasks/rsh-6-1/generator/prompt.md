# Generator — rsh-6-1: Pre-ship verification sweep (grep + five-part checklist + end-to-end role matrix)

You are a generator performing the **pre-ship verification sweep** that closes the `rest-security-hardening` spec's implementation work. This is Phase 6 ("Full-surface hardening review"). Every hardening change already landed across Phases 1–5; your job is to **produce the evidence** that the `sek/v1` surface is marketplace-defensible — not to re-implement anything. You gather three artefacts: a pre-ship grep for in-codebase programmatic callers of the raised routes, a five-part scanner-checklist walk with one evidence row per category against the shipped diff, and an agent-browser end-to-end role matrix confirming no legitimate caller regressed.

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## This is a verification task — read this boundary first

- You **verify and document**; you do **not** add new hardening. If the sweep surfaces a genuine gap (a missed callsite, an un-gated route, a regressed test), you STOP and record it as a finding/blocker for the phase review to route — you do not silently patch production security code in this task, because an unreviewed security edit at the ship gate is exactly what the phase review exists to catch. The one exception is the `test-failures-never-out-of-scope` rule below: a red test gate is fixed in scope or escalated, never passed through.
- Your output **feeds** the Phase 6 review (`rsh-6-review`) and, downstream, the full-spec review (`rsh-review-full`, Phase 999). Do **not** conflate them: rsh-6-1 produces the evidence tables; the reviews consume them. Write the evidence so a reviewer can audit each claim against a cited artefact.
- You touch **zero** React/TypeScript (assumption A5) and zero production PHP. Your only file writes are the handoff (and, if the test gate forces it, a test-file fix — see below). Confirm with `git diff --name-only` that no `.ts`/`.tsx`/production-`.php` file is in your diff.

## Predecessor Output — what the five prior phases ACTUALLY shipped

Read the current state of each file below before asserting anything about it (line numbers drift; `handoff-runtime-read`, weight 5). The summary here is verified as of task creation but the checklist must cite what you find live.

**rsh-1-1 — authorization (pro `RestController.php`).** A single shared permission seam `manageOptionsPermission(\WP_REST_Request): bool` (mirrors `editPostsPermission()`) now gates **exactly three** global-section writes: POST `/global-sections` (create), PATCH `/global-sections/(id)` (update), DELETE `/global-sections/(id)`. The four reads (`list`, `/resolve`, single-GET, `/usage`) stay on `editPostsPermission`. `/migrations/apply` was deliberately left as-is (already `manage_options` via its inline closure; no per-object `edit_post()` added — documented decision, not an omission). Note several other routes (migrations, usage/rebuild) legitimately also use `manageOptionsPermission` — they were `manage_options` before this spec; **only the three global-section writes are the "raised" routes** your grep targets.

**rsh-2-1 / rsh-2-2 — save-time sanitizer.** `SEK\SectionDataSanitizer::sanitize(array $sectionData, array $resolvedFields): array` (free plugin, `includes/SectionDataSanitizer.php`) — pure, gate-free, recurses `sections`→`children`→`tabs`→`repeater`→leaf/compound by the reconcileFields discriminators. Field-type map: `wysiwyg`/`textarea`→`wp_kses_post`; `url`/`oembed`→`esc_url_raw`; `color`→`sanitize_hex_color`; numeric/structural→pass-through; default→`sanitize_text_field`. The `current_user_can('unfiltered_html')` gate lives at each **callsite**, not in the sanitizer. Wired at four callsites: `PostMeta::save` (free — the ONLY non-admin-reachable callsite, Author/Contributor), and three `manage_options`-only defense-in-depth callsites in pro `RestController` (`sanitizeDataToWrite()` wrapping `writePostData` for single-apply + apply-all; `sanitizeGlobalSectionData()` for create + update). Pro callsites guard with `class_exists(\SEK\SectionDataSanitizer::class)` and carry a per-class `conservativeSanitize()` A1 fallback. `helpers.php` `sek_text()` is byte-unchanged (render stays pass-through).

**rsh-3-2 — input bounding (pro `RestController.php`).** Outcome B (server-side internal chunking; wire contract preserved). Both `/migrations/preview` and `/migrations/apply-all` gained optional `offset` (int, min 0) and `batch_size` (int, min 1, max 200) args that **deliberately omit the `default` key** (inert-when-absent: absent → full internal chunked sweep, byte-identical legacy response; supplied → single page + `next_offset`/`complete`). New filter `sek_migrations_sweep_chunk_size` (clamped `[1, 200]`, default 100 via `MIGRATIONS_SWEEP_CHUNK_SIZE`) and action `sek_migrations_sweep_chunk`. rsh-3-1 also added: `resolve` `ids[]` max-length cap (>100 → 400), `value_override` `validate_callback`, and `LIMIT` on the clipboard + global-sections list `SELECT`s.

**rsh-4-1 — file-path hardening.** `SectionRenderer::isAllowedPath()` now calls `self::containsDangerousToken($templatePath)` **before** the prefix loop (rejects `..`, leading `/`, leading `\`, null byte regardless of `blocks.`/`sections.` prefix); both Sage callers (`SectionRenderService::renderSectionInstance`, `PreviewController::renderFragments`) gate on it. `ConfigFileManager::validatePath()` gained a case-insensitive `.yaml`/`.yml` extension whitelist as its first check, covering all five funnels (`readFile`/`writeFile`/`deleteFile`/`duplicateFile`/`renameFile`). **A6 confirmed reachable**: the Blade `view()` traversal was live via `PreviewController::renderFragments` (`/sek-preview/{id}/fragments` reads `$templatePath` from client JSON `$data['sections'][]`), not theoretical.

**rsh-5-1 / rsh-5-2 — CSRF confirmation, DoS docs, escaping sweep.** `readme.txt` documents host/edge DoS ownership and names `sek_migrations_sweep_chunk_size` with the `[1, 200]` clamp + default 100. The four `admin_post` handlers plus the GET-nonce delete-config action verify nonce + capability. Starter-kit escaping swept across three themes / two dialects: `esc_url()` on url `href`/`src`, `sanitize_hex_color()` on color-in-`style`, raw `sek_text` sinks left byte-identical + annotated (no kses — wpi-6-4 guard).

### One KNOWN OPEN residual you must carry, not re-litigate

rsh-5-2 flagged a `<style>`-**element** block-padding CSS-injection-adjacent surface in the hero blocks (`hero.blade.php`/`hero.php` — a `block-padding` value interpolated into a `padding-block:` declaration). It is NOT covered by the escaping sweep (grep surface was the `style=` attribute, not `<style>` elements) and NOT covered by `SectionDataSanitizer` (`block-padding` is a pass-through field type). This is a genuine open follow-up. Your output-escaping checklist row must record it as a **known residual with its disposition** (out-of-this-spec-scope follow-up vs. must-fix-before-ship) so the phase review sees it; emit it as a greppable `COORDINATION-NOTE (open)` token per this spec's convention. Do not fix it here and do not bury it.

## Step 1 — Pre-ship grep for programmatic callers of the raised routes (completeness contract)

Search the WHOLE codebase for any in-codebase programmatic caller that invokes the three raised global-section writes (create / PATCH / DELETE) at `edit_posts` — a WP-CLI script, a third-party hook, cron, an internal `rest_do_request`/`wp_remote_*` call, or custom code — that would break now that they require `manage_options`. The acceptance criterion expects **zero** (assumption A4 is confirmed defense-in-depth), but the claim of zero is a completeness claim and cannot be certified by spot-checking (`enumerate-then-reconcile-for-completeness-contracts`, weight 3).

Run an inventory-INDEPENDENT enumeration, not a re-list of suspected files. Suggested seams (use the Grep tool / `rg`; `grep` is aliased to `rp` and fails — glob with `-g`):

- Route-path literals: `rg -n 'global-sections'` across the repo (both plugins, `src/`, any CLI/scripts, mu-plugins, tests) to find every reference to the route path.
- Internal dispatch: `rg -n 'rest_do_request|wp_remote_(post|request)|->dispatch\('` for programmatic REST invocation.
- The React callers (expected, legitimate): confirm they issue from `manage_options` admin screens only (`src/admin/...`), not from an `edit_posts` editor surface — cite the file:line.

Reconcile EVERY match to exactly one disposition in a table in the handoff. Use this exact header (pinned — cross-task parity audits read by structure):

```
| Match (file:line) | What it is | Caller capability context | Disposition |
```

Disposition classes:

- `react-admin-caller` — legitimate caller of a RAISED write from a `manage_options` admin screen (expected; the React global-sections screens).
- `read-route-caller` — legitimate `edit_posts`-level caller of a global-section READ route (`list` / `resolve` / single-GET / `usage`). The reads were **deliberately NOT raised**, so an Author/Editor-level caller here is correct and expected, NOT the finding. Use this class for benign read callers so they are not mis-filed as the blocker class below.
- `test` — PHPUnit / fixture reference; not a shipping caller.
- `docs/comment` — prose reference.
- `programmatic-edit_posts-caller` — the finding the grep exists to catch: a programmatic caller of a RAISED WRITE (create/PATCH/DELETE) at `edit_posts`, outside the `manage_options` React screens. Expect none.

Only the last class is the blocker. If any `programmatic-edit_posts-caller` row appears, it is a **blocker finding** for the phase review (a real caller would break under the raise) — record it prominently; do not attempt to fix routing here. Distinguish carefully: a caller of a read route is `read-route-caller` (benign), never `programmatic-edit_posts-caller`. State explicitly that the enumeration was inventory-independent and name what seams you searched.

## Step 2 — Five-part scanner-checklist walk (one evidence row per category)

Walk the five scanner-real CVE categories from the spec against the **shipped diff** (the cumulative Phase 1–5 changes). Read `spec.md` (the five-part checklist + acceptance criteria) and `.context/praxis/research/rest-security-hardening-research.md` §5 (the taxonomy origin) at runtime. Emit one evidence row per category, each citing the concrete landed artefact (`file:function` or `file:line`) and its guarding test:

```
| Category | What was hardened | Landed artefact (file:fn) | Guarding test | Verdict |
```

The five rows:

1. **Authorization (incl. object-level)** — the three global-section writes require `manage_options` via `manageOptionsPermission`; reads/clipboard/`render-content` retain prior caps; per-object routes keep `edit_post($id)`. Cite the seam + the RestControllerTest capability-divergence tests.
2. **Input sanitization** — `SectionDataSanitizer` at all four write callsites, gated on `!unfiltered_html`; cite the sanitizer + the PostMetaTest / SanitizationWiringTest coverage. Note the render-time pass-through is deliberately preserved.
3. **Output escaping** — starter-kit templates `esc_url`/`sanitize_hex_color` at attribute contexts; raw `sek_text` sinks intentionally unescaped (save-backstopped). **Record the hero `<style>` block-padding residual here** with its disposition (see above).
4. **SQL preparation** — confirm NO regression: the surface was already clean (all `$wpdb` prepared/typed/literal). Verify the new/modified queries from rsh-3-1/3-2 (clipboard + global-sections `LIMIT`, the paginated `LIMIT %d OFFSET %d` sweep) are prepared and free of the `mysql-temporary-table-reopen` hazard. Cite the queries + RestEndpointsBoundTest.
5. **Resource limits** — `resolve` `ids[]` cap (>100 → 400), list `LIMIT`s, `migrations/preview` + `apply-all` internal chunking via `sek_migrations_sweep_chunk_size` (inert-when-absent `offset`/`batch_size`), `value_override` validation. Cite the args schema + the bound tests.

## Step 3 — Validate (both suites) then run the end-to-end role matrix

**Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` and note it. Keep the stack UP for the browser matrix; `make down` only at the very end.

Run `make test` (the `php-test` command from `.context/praxis/config/commands.json`; do not hardcode). Both free and premium suites must be green at this phase boundary — no baseline-red pass-through (`test-failures-never-out-of-scope`, weight 5; `premium-suite-default-test`, weight 2). Green is green, red is red, no yellow. If any test fails, even one classified pre-existing, fix it in scope (test-file fix only — never a silent production change) or escalate as a blocker. Capture any failure verbatim.

**agent-browser end-to-end role matrix** (`browser` validation; `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4 — agent-browser, NOT Playwright; if any Playwright surface runs, dispatch sequentially per `playwright-concurrent-dispatch-shared-docker-race`, weight 2). Read the environment carry-forwards below — they are load-bearing and were paid for by predecessor tasks:

- **Global-section routes are gated behind `global.yaml`, which ONLY ships in the `sage` theme.** The default `starterkit` theme has that config gate closed, so global-section routes 404 / are unavailable there. To exercise the raised routes live you must temporarily activate `sage` (rsh-1-1's evaluator did exactly this), then **restore the original theme afterward** (`fixture-isolation-for-round-trip-tests` discipline — leave the site as you found it).
- **Sanitization must be tested as author/contributor, NOT editor** — editors hold `unfiltered_html` so the gate bypasses for them. The free site has `sam-ellery-demo` (author role) plus seeded posts #29 (author-authored, sanitized) and #30 (admin, raw round-trip); CF7 is activated with form id=31. The free site forces the classic editor for SEK post types; the stored config path is `page_tabs`→`content_tab`→`content`→instances.
- Follow `browser-testing.wp-login-flow`; quote query-string admin URLs; screenshots need `--full <absolute-path>` (absolute, or the write fails silently); seed `_sek_data` per `classic-theme-testing.sek-data-manual-seed` (full `{id, handle, templatePath, values}` envelope, plain JSON string, `content_tab` tab key). `agent-browser close` before finishing.

The role matrix must confirm that no legitimate caller regressed. Emit it as a table with **one explicit row per role** (not a grouped summary — the evaluator and phase review both expect four cells), using this pinned header:

```
| Role | Raised global-section writes | In-editor reads | Sanitization / render | Evidence |
```

One row each for the four roles, with these per-role expectations:

- **Contributor** (the adversary floor — `edit_posts` minimum): blocked from the raised global-section writes with a true `rest_forbidden` 403; a stored `<script>` in a text/wysiwyg field is neutralized in rendered output at top level AND nested depth (Contributor lacks `unfiltered_html`, so the save-time gate applies). Reads are gated at `edit_posts`, so a Contributor-context read is not forbidden.
- **Author**: the in-editor reads still work at Author level (insert modal, resolve, reconciliation — the reads were deliberately NOT raised); a stored `<script>` from this non-`unfiltered_html` user is neutralized (top level and nested); a CF7 shortcode still renders a working `<form>` (render pass-through intact). Use `sam-ellery-demo` (see carry-forwards).
- **Editor**: receives a true `rest_forbidden` 403 on the raised global-section writes (lacks `manage_options`; rsh-1-1 confirmed editor→POST is a real 403). Note that on single-site an Editor HOLDS `unfiltered_html`, so an Editor is NOT a valid role for the sanitization-strips-`<script>` cell — record the write-403 + read behaviour for this row and explicitly defer the strip evidence to the Contributor/Author rows.
- **Administrator**: global-section create / edit / delete still work from the `manage_options` admin screens (on `sage`); admin rich HTML round-trips intact (the `unfiltered_html` bypass — distinct from a broken sanitizer).

**Provisioning the Contributor.** The seeded fixtures give you an Author (`sam-ellery-demo`) but no Contributor. Create a throwaway Contributor user for the matrix (e.g. `wp user create` / role assignment via the docker php-cli, per the `docker-db-query` / `wp-eval-bootstrap-globals` guidance in `commands.json`), and REMOVE it (and any post it authored) afterward — leave the site as you found it (`fixture-isolation-for-round-trip-tests`). If provisioning a Contributor is blocked in the environment, fold the Contributor evidence into the Author row's `<script>`-strip cell plus the Editor row's write-403 cell and state that substitution explicitly with its rationale — do not silently drop the Contributor role.

Record each cell as pass/fail with the observed evidence (the inspected `href`/status/rendered markup or a screenshot path). If the site cannot be driven, fall back to code analysis + WP-CLI meta + rendered-markup inspection per `browser-crash-fallback-via-analysis` (weight 4) and record the fallback explicitly — do not silently skip the browser contract. PHP/template changes need no bundle rebuild (PHP-FPM reads source at request time).

## Boundaries — what you do and do not do

- You DO: run the inventory-independent pre-ship grep + reconcile it; walk the five-part checklist with cited evidence rows; run `make test` (both suites); run the agent-browser role matrix across four roles; carry the hero `<style>` residual as a coordination note; produce all evidence tables in the handoff.
- You do NOT: add or modify any production hardening code (auth, sanitizer, pagination, path guards, escaping) — a real gap is a finding, not an in-task patch; touch React/TypeScript (A5); author a Playwright spec (agent-browser only); fix the hero `<style>` residual (carry it forward); leave the docker site with `sage` activated or test artifacts you introduced (restore what you change); run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **The pre-ship grep reconciliation table** (pinned header), stating the enumeration was inventory-independent, naming the seams searched, and the count of `programmatic-edit_posts-caller` rows (expect 0). This is the load-bearing completeness deliverable for the acceptance criterion.
- **The five-part checklist evidence table** (pinned header) — one row per category, each with a cited landed artefact and guarding test, and the output-escaping row carrying the hero `<style>` residual disposition.
- **The agent-browser role matrix** — a cell-by-cell pass/fail across Contributor/Author/Editor/Administrator with observed evidence, explicitly noting that `sage` was activated for global-section reach and restored afterward.
- The final `make test` counts across both suites.
- A `COORDINATION-NOTE (open): [rsh-6-1 → ...]` greppable token on its own line for the hero `<style>` block-padding residual (and any other genuine open surface the sweep finds), so the full-spec closure sweep sees it.
- **Deviations** — record any finding that departs from the expected clean state (a non-zero programmatic-caller count, a checklist category that does not verify cleanly, a role-matrix cell that regressed, a test-file fix you had to apply). The hero `<style>` residual is expected carry-forward, not a deviation you introduced — note it as a plan-vs-reality finding for the phase review.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
