# Generator — rsh-5-1: CSRF confirmation table + readme host/edge DoS-responsibility docs

You are a generator producing a security-confirmation deliverable and a documentation addition for Phase 5 ("CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene") of the `rest-security-hardening` spec. This is **mostly a confirmation task, not a fix**: the non-REST `admin_post` handlers already verify a nonce and a capability. Your primary outputs are (1) an auditable per-handler nonce/capability evidence table in the handoff, and (2) a readme section documenting that network-level DoS is a host/edge responsibility, naming the operator-tuning filter. The only code you may touch is an optional, cosmetic normalization of the direct `$_POST` nonce reads the sweep surfaces (currently three — see Step 4).

Working directory: `/data/projects/wp-component-editor/`. All file operations are rooted here.

## What you deliver

1. A **CSRF/nonce confirmation sweep** — independently enumerate every non-REST `admin_post_*` / admin-action nonce-gated handler in the free plugin, and produce a per-handler evidence table (handler → hook → nonce action + verification line → capability check line → disposition). This is the load-bearing deliverable; it lives in the generator-result handoff.
2. A **readme.txt DoS-responsibility section** stating that network-level (volumetric) DoS is owned by the host / edge (WAF / CDN), not by the plugin, and naming the `sek_migrations_sweep_chunk_size` operator-tuning filter with its clamp.
3. **Optional** — normalize the direct `$_POST` nonce reads the sweep surfaces (currently three: `ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, and `PostMeta::save`) to the `sanitize_text_field(wp_unslash($_POST[...]))` idiom the `DemoContentHandler` pair already uses. This is a hygiene improvement, not a correctness fix — do it only if it lands cleanly and preserves the verified nonce semantics exactly. Treat the count as a floor: normalize whatever un-normalized nonce reads your Step 2 sweep finds, not a fixed list.

You do NOT touch any `permission_callback`, the sanitizer wiring (rsh-2-2), any pagination logic (rsh-3-2), any theme template (that is rsh-5-2), or any React/TypeScript (A5 — server-only).

## Predecessor Output — read before you plan (what rsh-3-2 actually built)

This task declares `rsh-3-2` as a dependency (alongside `rsh-2-2`) precisely because its readme deliverable documents the filter rsh-3-2 built and closes the rsh-3-review L3 coordination note about rsh-3-2's work — the dependency graph now encodes the edge the deliverable actually needs.

Phase 3's `rsh-3-2` (passed, Outcome B) bounded the previously-unbounded content-type migration sweep into internal chunks and added the operator-facing tuning filter you must document. The concrete surface, verified against the current pro plugin:

- **Filter name (exact, byte-for-byte):** `sek_migrations_sweep_chunk_size`
- **Applied by:** `RestController::migrationsSweepChunkSize()` (private helper) in class `SEKPro\RestController`, file `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`.
- **Default chunk size:** `100` (constant `MIGRATIONS_SWEEP_CHUNK_SIZE`).
- **Clamp bounds:** the filtered value is always clamped to `[1, 200]` (`MIGRATIONS_SWEEP_MAX_BATCH = 200`). A filter callback returning `0`, a negative, or `5000` is clamped into `[1, 200]`.
- **What it tunes:** the memory-vs-throughput trade-off of the `migrations/preview` (content-type scope) and `apply-all` internal sweeps. Larger chunk = fewer round-trips but higher peak memory; smaller chunk = lower peak memory. Both routes are `manage_options`-gated.
- rsh-3-2 added the filter but **did NOT add any readme documentation for it** (grep-confirmed absent from both readme files). Documenting it here closes the open COORDINATION-NOTE recorded as rsh-3-review L3.

Read the current state of that filter before writing the readme prose — do not assume the constant names or clamp bounds from this section alone:

- `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — locate `migrationsSweepChunkSize()` and the `MIGRATIONS_SWEEP_CHUNK_SIZE` / `MIGRATIONS_SWEEP_MAX_BATCH` constants; confirm the exact filter string, default, and clamp bounds you will name in the readme.

## Step 1 — Read these files at runtime (relocate by structural marker, not by the advisory line numbers)

The line numbers below are advisory (task-creation-time state); relocate each site by its structural marker.

- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `admin_post_*` registrations (~lines 91–94): `sek_save_config` → `ConfigFormHandler::handleSubmission`, `sek_create_config` → `AdminPages::handleCreateConfig`, `sek_import_demo` → `DemoContentHandler::handleImport`, `sek_remove_demo` → `DemoContentHandler::handleRemove`. These are the plan's named four — but treat them as a floor, not the whole set (see the enumeration step below).
- `site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php` — `handleSubmission()` (~line 20): nonce `wp_verify_nonce($_POST['sek_config_nonce_field'], 'sek_config_nonce')` (~24–25), capability `current_user_can('manage_options')` (~31). Note the nonce read is a **direct `$_POST` access** (no `wp_unslash`/`sanitize_text_field`) — the optional-normalization candidate.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — `handleCreateConfig()` (~line 907): nonce `wp_verify_nonce($_POST['sek_create_config_nonce_field'], 'sek_create_config_nonce')` (~912), capability (~918) — the second direct `$_POST` normalization candidate. **Also** locate the GET-nonce admin-action handler near ~1094 (`wp_verify_nonce($_GET['_wpnonce'], 'sek_config_action')` + `current_user_can('manage_options')` ~1098) — this is a delete/config action the plan did NOT enumerate; it belongs in your sweep table.
- `site/web/app/plugins/section-editor-kit/includes/DemoContentHandler.php` — `handleImport()` (~line 34) and `handleRemove()` (~line 70): each verifies a nonce (~38 / ~74) using the `sanitize_text_field(wp_unslash(...))` idiom (the reference idiom for the optional normalization) and a `current_user_can('manage_options')` (~46 / ~82).
- `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — confirm `handleTemplateRedirect()` verifies `wp_verify_nonce($nonce, 'wp_rest')` (~61) and `current_user_can('edit_post', $postId)` (~68). This is the non-REST preview rewrite endpoint; include it in the sweep as a nonce-gated non-REST surface even though it is not an `admin_post` action.
- `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — confirm `save()` verifies the `sek_save_data` nonce (~36) and `current_user_can('edit_post', $postId)` (~45). Include it in the sweep for completeness (it is the `_sek_data` save handler, nonce-gated). Note its nonce read (`$_POST['sek_data_nonce']`, ~36) is a **third direct, un-normalized `$_POST` read** — Step 4 lists it alongside the two the plan named — so it is also a normalization candidate, not merely a "confirm nonce-gated" entry. Do not assume the normalization surface is a fixed count: the sweep table should surface every un-normalized nonce read it finds.
- `site/web/app/plugins/section-editor-kit/readme.txt` — the free plugin readme (short; read it live). This is where you add the DoS-responsibility section. The plan's Phase 5 file list places the DoS docs in this free-plugin readme.

## Step 2 — The CSRF/nonce confirmation sweep (independent enumeration)

Do NOT trust the plan's list of four handlers as complete. Run an inventory-independent enumeration and reconcile every hit to a disposition — the inventory is a floor whose gaps are invisible to an inventory-anchored check (lesson `enumerate-then-reconcile-for-completeness-contracts`, applied here to the CSRF handler surface). Concretely:

- Enumerate the handler surface with a ripgrep sweep over the free plugin: search for `admin_post_`, `admin_action_`, `wp_verify_nonce`, and `check_admin_referer` (use the Grep tool or `rg`; `grep` is aliased to `rp` and will fail). Cross-reference each `admin_post_*` registration in `section-editor-kit.php` to its handler method, and each `wp_verify_nonce`/`check_admin_referer` call to the handler it guards.
- For every handler that processes a state-changing request from a form or admin action (POST or GET-with-nonce), add a row to the evidence table. This MUST include the GET-nonce delete-config action at `AdminPages.php:~1094` — a handler the plan did not name. Reconcile any non-state-changing or read-only hit explicitly (disposition `n/a — read-only` or similar) rather than dropping it.
- Emit the evidence table in the generator-result handoff with this shape (one row per handler):

```
| Handler (class::method) | Hook / trigger | Nonce action + verify line | Capability check line | Disposition |
```

Disposition is `covered` (nonce + capability both present and correct) for every handler you expect; if any handler is missing a nonce or a capability check, that is a genuine finding — record it as `GAP` with the specifics and surface it prominently (it would be the one real fix this task uncovers). Based on the current code every handler is expected to be `covered`; the table's value is that the coverage is now auditable by structure, not asserted in prose.

## Step 3 — The readme DoS-responsibility section

Add a section to `site/web/app/plugins/section-editor-kit/readme.txt` (match the file's existing heading/section conventions — read it first; it is short). The section must convey, in prose appropriate to a plugin readme:

- Network-level / volumetric DoS (traffic floods, connection exhaustion) is a **host and edge responsibility** — mitigated at the CDN / WAF / reverse-proxy / web-server layer, not inside plugin PHP. This is a deliberate scope decision: an in-application rate-limiter on an uncached WordPress site converts a CPU flood into a `wp_options` write flood and makes the problem worse (this is why rate-limiting was consciously dropped from this spec in favour of bounding per-request work). Keep this rationale brief and operator-facing; do not lift the spec's internal wording verbatim.
- The plugin's own contribution to availability is **bounding the work per request** (input caps, list `LIMIT`s, and internal chunking of administrative sweeps — Phase 3's work), not throttling.
- Name the operator-tuning seam explicitly: the `sek_migrations_sweep_chunk_size` filter lets an operator tune the memory-vs-throughput trade-off of the content-type migration sweeps; its value is clamped to `[1, 200]` with a default of `100`. Present it as the public knob that sits alongside the host/edge stance. (Verify the exact filter name, default, and clamp against the pro `RestController` source per the Predecessor Output section before writing — do not paraphrase the filter string.)

Keep the readme edit surgical and idiomatic to `readme.txt` (WordPress plugin readme format: `== Section ==` / `= Subsection =` headings, plain text). Do not restructure the file.

## Step 4 — Optional: normalize the direct `$_POST` nonce reads

Only if it lands cleanly: change the direct `$_POST` nonce reads to the unslash+sanitize idiom the `DemoContentHandler` pair already uses. There are **three** such reads, not two — do not treat the count as fixed; whatever your Step 2 sweep surfaces as an un-normalized nonce read is a candidate:

- `ConfigFormHandler::handleSubmission` (~line 24): `wp_verify_nonce($_POST['sek_config_nonce_field'], 'sek_config_nonce')` → read the nonce via `sanitize_text_field(wp_unslash($_POST['sek_config_nonce_field']))` before passing to `wp_verify_nonce`, preserving the `isset()` guard.
- `AdminPages::handleCreateConfig` (~line 912): the same normalization for `$_POST['sek_create_config_nonce_field']` / `sek_create_config_nonce`.
- `PostMeta::save` (~line 36): the same normalization for `$_POST['sek_data_nonce']` / `sek_save_data` — this read is also direct and un-normalized. (The plan named only the first two; the sweep surfaces this third one.)

The nonce **action strings and verification semantics must be identical** after the change — this is a read-hygiene normalization (matching the sibling handlers), not a change to what is verified. If normalizing risks any behavioural change, skip it and record the decision in the handoff. Do not touch the GET-nonce read at `AdminPages.php:~1094` unless it too is a trivial parity normalization you are confident in; state your decision either way.

This is a cross-cutting nonce-idiom change — apply it consistently to every site you normalize in the same edit, and record in the handoff which sites you normalized and which you left (grep-first discipline for security-constant/idiom changes).

## Step 5 — Validate

- **Docker preflight before `make test`** (`php-test` gate): confirm the stacks are up with `make ps`; if down, `make up SITE=free && make up SITE=premium`, then `make isAccessible`. If `make up` is denied by the sandbox, fall back to `make ps` / `make isAccessible` as a liveness signal and note it. If you brought the stacks up, `make down` afterward.
- Run `make test` (the `php-test` command from `.context/praxis/config/commands.json` — do not hardcode). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). Both suites must be green — no baseline-red pass-through (lesson `test-failures-never-out-of-scope`, weight 5): a failing test, even one classified pre-existing, is fixed in scope or escalated as a blocker, never passed through.
- Because this task's code change is at most a cosmetic nonce-read normalization (no new test is required for it — the existing handler tests already exercise the nonce path), the `make test` run is a **non-regression** gate. If you made no code change (confirmation + readme only), still run `make test` to prove the readme/handoff work regressed nothing.
- PHP/readme changes need **no bundle rebuild** (PHP-FPM reads source at request time; readme.txt is not compiled). Confirm with `git diff --name-only` that zero `.ts`/`.tsx` files are in your diff (A5).

## Boundaries — what you do and do not do

- You DO: enumerate the CSRF handler surface independently and emit the nonce/cap evidence table; add the readme DoS-responsibility section naming the `sek_migrations_sweep_chunk_size` filter + `[1, 200]` clamp; optionally normalize the direct `$_POST` nonce reads the sweep surfaces (currently three — see Step 4).
- You do NOT: change any `permission_callback` (Phase 1); touch the sanitizer wiring (rsh-2-2) or pagination (rsh-3-2); edit any theme `.blade.php` (that is rsh-5-2); add render-time kses anywhere; touch React/TypeScript (A5); run `git commit` (the orchestrator owns commits).

## Output

Return the generator-result handoff per `.context/praxis/templates/handoff/generator-result.md`. Include:

- **What was implemented** and the **Files changed** list (absolute paths) — if the only change was the readme (confirmation + docs, no normalization), say so plainly.
- The **CSRF/nonce confirmation evidence table** (the load-bearing deliverable), with every enumerated handler reconciled to a disposition. State explicitly that the enumeration was inventory-independent (you swept for handlers, you did not just transcribe the plan's four) and name the handler(s) beyond the plan's four that the sweep surfaced (expect at least the `AdminPages` GET-nonce delete-config action).
- The **readme section** added, quoting the sentence that names the `sek_migrations_sweep_chunk_size` filter and its `[1, 200]` clamp — this closes the rsh-3-review L3 coordination note; say so.
- If you normalized the `$_POST` nonce reads: which sites, confirmation the nonce actions/semantics are unchanged, and confirmation of the final `make test` counts across both suites. If you skipped normalization: the rationale.
- **Deviations** (state "None." if you followed the task exactly).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
