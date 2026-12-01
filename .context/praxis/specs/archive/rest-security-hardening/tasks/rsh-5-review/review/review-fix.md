# Review Fix — rsh-5-review: Phase 5 (CSRF audit, DoS docs & escaping hygiene)

You remediate the approved findings from the Phase 5 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-5-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 5 specifics — likely fix shapes

- **An incomplete CSRF confirmation sweep** — re-run the inventory-independent enumeration (`admin_post_`, `admin_action_`, `wp_verify_nonce`, `check_admin_referer`) over the free plugin and add the missing handler row(s) to the evidence table, in particular the GET-nonce delete-config action in `AdminPages.php` if it was omitted. If a handler is genuinely missing a nonce or capability check, that is a real fix (add the nonce/cap), not a table edit — treat as correctness-first.
- **An inaccurate readme filter name/clamp** — correct `site/web/app/plugins/section-editor-kit/readme.txt` so it names `sek_migrations_sweep_chunk_size` with the correct `[1, 200]` clamp and default `100`, verified against the pro `RestController::migrationsSweepChunkSize()` source. This section closes rsh-3-review L3 and must be accurate.
- **An incomplete escaping sweep** — reconcile the missed surface. Most likely the starterkit-classic PHP tree (`blocks/*.php`) was under-swept, or a url-in-href site (in either dialect) was left with bare `{{ }}` / `esc_html`. Apply `esc_url()` (both dialects) / `sanitize_hex_color` uniformly to the missed sites and add the sweep-table rows.
- **A kses'd `sek_text` sink (wpi-6-4 re-introduction) — correctness-first / possibly Critical.** If any `{!! sek_text(...) !!}` / `<?= sek_text(...) ?>` sink was wrapped in `wp_kses_post`/`esc_html`, REVERT it to raw and restore the save-sanitizer-backstopped comment; kses at that sink breaks CF7 and all shortcodes (pinned by `test_wce_text_preserves_form_elements`). Confirm `helpers.php` `sek_text()` is byte-unchanged.
- **A `$_POST` normalization that altered nonce semantics** — restore the exact nonce action string and verification the handler had before; the normalization is read-hygiene only, not a change to what is verified.
- **A stale/premature A3 row** — flip or un-flip `spec.md`'s A3 row per the actual evidence (Confirmed only if the escaping/browser evidence genuinely bore on the save-time-vs-migration decision; otherwise leave Pending for Phase 6 with a recorded rationale).
- **A silent React change violating A5** — the most serious shape. If any `.tsx`/`.ts` was edited in either task, REVERT it; A5 is a hard spec constraint (Phase 5 is server/template-only).

**A kses'd `sek_text` sink, a genuinely un-nonced state-changing handler, or a silent A5-violating React change are the findings that could be Critical/BLOCK** — treat them as correctness-first, not cosmetic.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). If a fix touched a theme template's render behaviour (an escaping change, a reverted `sek_text` sink), re-run the agent-browser spot-check (agent-browser, NOT Playwright — `live-user-reproductions-belong-to-agent-browser-not-playwright`): a `javascript:` url neutralized, color bounded, and rich `sek_text` content still rendering. PHP/template changes need no bundle rebuild (PHP-FPM reads source at request time); readme.txt is not compiled.

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review (usually yes for any fix touching a render/escaping path or a nonce/capability gate).
