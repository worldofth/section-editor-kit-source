# Evaluator — rsh-5-1: CSRF confirmation table + readme DoS-responsibility docs

You are an evaluator. You run the mechanical PHP gate and a qualitative review of the deliverable in a single assessment. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

This task's `validations` array (in `.context/praxis/specs/rest-security-hardening/tasks/index.yaml`) is `[php-test]`. Run ONLY that check. `type-check`, `lint`, and `build` are `not-applicable` (no TypeScript is touched — assumption A5). `browser` is `not-applicable` — this is a confirmation-plus-readme deliverable with an at-most-cosmetic PHP normalization; there is no user-facing UI flow to drive (Phase 6 owns the end-to-end role matrix). Record the not-applicable checks as such, do not run them. Read commands from `.context/praxis/config/commands.json`; do not hardcode.

## Phase 1 — Mechanical check (`php-test`)

**Docker preflight (mandatory, every iteration):**

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

All idempotent. Both sites up (the premium suite runs through the free bootstrap). If a preflight command fails, capture output verbatim, set `php-test` to `failed` with a preflight-failure note, verdict `iterate` (or `fail` on iteration 3).

Then run `make test` (the `php-test` command). This runs **both** free and premium PHPUnit suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` in the Makefile — lesson `premium-suite-default-test`). This task's only possible code change is a cosmetic nonce-read normalization in two free-plugin handlers, so `make test` is here as a **non-regression** gate: both suites must be green. The existing handler tests already exercise the nonce paths — no new test is required for the normalization, and its absence is not a finding. Capture output; if it exceeds the inline preview, Read the persisted log near end-of-file for the summary block.

A passing verdict requires **green** across both suites. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing check — even one classified `baseline: true` — is NOT pass-eligible; it is `iterate` (or `fail` on iteration 3) with the failure as a finding. Green is green, red is red, no yellow. Capture any failure verbatim. If the mechanical check fails, skip the qualitative review and write the result.

## Phase 2 — Qualitative review

The load-bearing deliverables here are the confirmation evidence table (in the handoff) and the readme section, not code. Review both against the diff and the handoff. Use `git status` + `git diff` and read the readme and any changed PHP directly.

- **CSRF/nonce evidence table completeness (the primary deliverable).** Confirm the generator's handoff contains a per-handler evidence table (handler → hook/trigger → nonce action + verify line → capability check line → disposition) and that the enumeration was **inventory-independent** — the generator must have swept for handlers (`admin_post_`, `admin_action_`, `wp_verify_nonce`, `check_admin_referer`), not merely transcribed the plan's four. Independently re-run that sweep yourself over the free plugin and reconcile: every `admin_post_*` registration in `section-editor-kit.php` and every nonce-gated state-changing handler must appear as a row. In particular, confirm the table includes the GET-nonce delete-config action in `AdminPages.php` (~1094, `sek_config_action` nonce) that the plan did NOT name — its omission is a completeness finding (lesson `enumerate-then-reconcile-for-completeness-contracts`: a sweep that only re-lists the plan's inventory does not certify coverage). Confirm each row's disposition is `covered` (or a genuine `GAP` with specifics). If any handler is genuinely missing a nonce or capability check and the table records it as `covered`, that is a correctness finding.
- **Readme DoS-responsibility section accuracy.** Confirm `site/web/app/plugins/section-editor-kit/readme.txt` gained a section stating network-level DoS is a host/edge (WAF/CDN) responsibility, that the plugin's contribution is bounding per-request work (not throttling), and that it names the `sek_migrations_sweep_chunk_size` filter with its `[1, 200]` clamp and default of `100`. Verify the filter string, default, and clamp against the pro `RestController` source (`migrationsSweepChunkSize()` / `MIGRATIONS_SWEEP_CHUNK_SIZE` / `MIGRATIONS_SWEEP_MAX_BATCH`) — a wrong filter name, a wrong clamp, or a mis-stated default is a finding (this section closes the rsh-3-review L3 coordination note and must be accurate). Confirm the readme edit is idiomatic to `readme.txt` format and did not restructure the file.
- **Optional normalization correctness (if applied).** If the generator normalized any of the direct `$_POST` nonce reads the sweep surfaces (currently three: `ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, and `PostMeta::save`'s `$_POST['sek_data_nonce']`) to `sanitize_text_field(wp_unslash(...))`, confirm for **each site it changed** that the nonce **action strings and verification semantics are unchanged** — the change reads the nonce differently but verifies exactly the same action. The `isset()` guard must survive. A change that alters what is verified, or that normalizes some sites and silently leaves others without recording the decision, is a finding. If the generator skipped normalization (on any or all sites), confirm the handoff records the rationale — skipping is acceptable (it is optional hygiene); the count is a floor, not a required set.
- **No scope creep.** Confirm no `permission_callback` change (Phase 1), no sanitizer-wiring edit (rsh-2-2), no pagination change (rsh-3-2), no theme `.blade.php` edit (rsh-5-2), no render-time kses added anywhere, and no `.ts`/`.tsx` (A5). A silent React edit is a Critical finding. The diff should be at most the readme + two small nonce-read normalizations.

## Output

Write the evaluator-result handoff per `.context/praxis/templates/handoff/evaluator-result.md` — status per check (`type-check`/`lint`/`build`/`browser` = `not-applicable`; `test` per outcome), verbatim error output for any failure, qualitative feedback (especially: did the CSRF sweep independently surface the fifth handler, and is the readme filter documentation accurate), and the verdict. Then write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
