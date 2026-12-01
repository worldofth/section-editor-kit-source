# Review — rsh-5-review: Phase 5 (CSRF audit, DoS docs & escaping hygiene)

You are conducting a single-phase code review of Phase 5 of the `rest-security-hardening` spec. Phase 5 confirms nonce coverage on the non-REST handlers, documents host/edge ownership of network DoS, and brings the starter-kit templates' output escaping up to standard as pedagogy backstopped by the Phase 2 save sanitizer. It contains two implementation tasks — `rsh-5-1` (CSRF confirmation evidence table + readme DoS-responsibility docs naming the `sek_migrations_sweep_chunk_size` filter) and `rsh-5-2` (starter-kit escaping sweep across three themes / two dialects) — plus this review.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template and follow its methodology, its Context Loading Procedure, its severity scheme (`C{n}`/`H{n}`/`M{n}`/`L{n}`), and its **Output Format verbatim**. The template's three-section spine is non-negotiable and is the structural contract here:

- `## Section 1: Code Findings`
- `## Section 2: Lesson Recommendations`
- `## Section 3: Template Catalogue Recommendations`

with the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) before Section 1, and the `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` at the end. Do not re-author the report shape — the base template owns it. This prompt adds Phase 5's focus areas and one phase-specific appendix.

Spec: `rest-security-hardening`. Spec path: `.context/praxis/specs/rest-security-hardening`. Phase number: `5`. Phase title: CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene.

## Phase 5 focus areas (layer these onto the standard dimensions)

### rsh-5-1 — CSRF confirmation + readme DoS docs

- **The CSRF confirmation is auditable-by-table and inventory-independent.** rsh-5-1's value is a per-handler nonce/capability evidence table, produced by an INDEPENDENT enumeration of the handler surface (`admin_post_`, `admin_action_`, `wp_verify_nonce`, `check_admin_referer`), not a transcription of the plan's named four. Re-run that enumeration yourself over the free plugin and confirm every nonce-gated state-changing handler is reconciled. The GET-nonce delete-config action in `AdminPages.php` (~1094, `sek_config_action` nonce) that the plan did NOT name must appear in the table — its omission is a completeness finding (`enumerate-then-reconcile-for-completeness-contracts`: re-listing the plan's inventory does not certify coverage). If any handler is genuinely missing a nonce or capability check and was recorded `covered`, that is a High/Critical correctness finding.
- **The readme names the filter accurately.** Confirm `site/web/app/plugins/section-editor-kit/readme.txt` gained a DoS-responsibility section stating network DoS is a host/edge (WAF/CDN) responsibility, that the plugin's contribution is bounding per-request work (not throttling), and that it names the `sek_migrations_sweep_chunk_size` filter with the correct `[1, 200]` clamp and default `100`. Verify the filter string/clamp/default against the pro `RestController` source (`migrationsSweepChunkSize()`). A wrong filter name, clamp, or default is a finding — this section closes the rsh-3-review L3 coordination note and must be accurate.
- **Optional $_POST normalization preserves semantics.** If rsh-5-1 normalized any of the direct `$_POST` nonce reads the sweep surfaces (currently three: `ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, `PostMeta::save`), confirm the nonce action strings and verification semantics are unchanged at each changed site. A skip (with rationale), on any or all sites, is acceptable — it is optional hygiene; the count is a floor, not a required set, so do not flag a skip as a finding.

### rsh-5-2 — starter-kit escaping sweep

- **Completeness across all three themes AND both dialects.** The sweep must reconcile sage (Blade), starterkit (Blade), AND starterkit-classic (classic PHP, `blocks/*.php`, NOT `resources/views/blocks/*.blade.php`). The plan enumerated only the two Blade themes; a sweep that omits the starterkit-classic PHP tree is a completeness finding (the plan's inventory is a floor; the classic tree was never in it). Confirm the handoff's reconciliation sweep table uses the pinned header verbatim and reconciles every `rg 'sek_text|href=|src=|style='` match across all three roots.
- **url-in-href uses esc_url in BOTH dialects — including the classic anti-pattern.** Confirm url-field values reaching `href`/`src` are wrapped in `esc_url()` in Blade (`{{ esc_url(...) }}`) and in classic PHP (`<?= esc_url(...) ?>`), and that the classic theme's `esc_html($url)`-in-href anti-pattern (which does NOT strip `javascript:`, same gap as Blade's `{{ }}`) was corrected to `esc_url`. A url-in-href still using bare `{{ }}` or `esc_html` is a finding. Confirm color-in-`style` uses `sanitize_hex_color` (or justified `esc_attr`).
- **The intentional raw sek_text sinks are NOT kses'd (the wpi-6-4 guard — correctness-first).** Confirm every `{!! sek_text(...) !!}` / `<?= sek_text(...) ?>` sink is STILL raw and carries a save-sanitizer-backstopped comment. Any kses/escaping added around a `sek_text` sink is a High/Critical correctness finding — it re-introduces the CF7/shortcode-breaking `wpi-6-4` bug. Confirm `helpers.php` `sek_text()` is byte-unchanged.
- **@foreach shapes confirmed against React components.** For any `@foreach`/loop-variable classified safe, confirm the sweep table's "Source-of-truth checked" column names the React field component consulted (SectionsField.tsx / ChildrenField.tsx / repeater / compound-field). A loop-var classified safe on Blade/PHP static analysis alone is a finding (cef-7-4 precedent).
- **agent-browser, not Playwright.** Confirm the rsh-5-2 reality-test used agent-browser (a `javascript:` url neutralized, color bounded, rich `sek_text` content still rendering), not an in-task Playwright spec (`live-user-reproductions-belong-to-agent-browser-not-playwright`). A Playwright spec authored in-task is a finding (carve to a downstream task).

### Cross-cutting (both tasks)

- **`premium-suite-default-test` + `test-failures-never-out-of-scope`.** Confirm `make test` ran BOTH suites green at the phase boundary — no baseline-red pass-through.
- **Scope discipline / A5.** Confirm zero `.ts`/`.tsx` in either task's diff, no `permission_callback` change (Phase 1), no sanitizer-wiring edit (rsh-2-2), no pagination change (rsh-3-2). A silent React edit is a Critical finding.

## Assumption Validation Log

Phase 5 is where **A3** ("Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content`", currently `Assumed (medium confidence)` / `Pending`) bears on evidence — the escaping sweep is the pedagogy layer that A3's save-time boundary backstops, and rsh-5-2's browser spot-check demonstrates the save-time neutralization end-to-end while render stays pass-through. Confirm rsh-5-2's documentation either refined A3 toward `Confirmed` (if its evidence genuinely bore on the save-time-vs-migration decision) or correctly left it Pending for Phase 6 with a recorded rationale. A stale A3 row where the evidence clearly bore on it, OR a premature A3 flip the evidence does not support, is at most a Medium finding (the backstop framing is cheap regardless). Phase 5 does not own A1/A2/A4/A5/A6 — do not expect changes to those rows.

## Phase-specific appendix (after Section 3, before the Recommendation)

Under a single `## Phase 5-Specific Analyses` header, include the following (layered onto the spine — do NOT promote to top-level sections competing with Sections 1–3):

### CSRF/Nonce Coverage Table (rsh-5-1)

One row per non-REST admin-action / nonce-gated handler, making the confirmation auditable at a glance:

| Handler (class::method) | Hook / trigger | Nonce action + verify | Capability | Disposition |
|---|---|---|---|---|

Rows must include the four `admin_post` handlers (`ConfigFormHandler::handleSubmission`, `AdminPages::handleCreateConfig`, `DemoContentHandler::handleImport`, `DemoContentHandler::handleRemove`), the GET-nonce delete-config action in `AdminPages.php`, and the nonce-gated non-REST surfaces (`PreviewController::handleTemplateRedirect`, `PostMeta::save`). Any handler with a missing nonce or capability recorded as `covered` is a finding here and in Section 1. Add a one-line note confirming the readme documents `sek_migrations_sweep_chunk_size` + `[1,200]` (closing rsh-3-review L3).

### Escaping-Sweep Reconciliation Audit (rsh-5-2)

Confirm the sweep's completeness and correctness across the three themes and two dialects:

| Theme (dialect) | href/src → esc_url | color-in-style → sanitize_hex_color | raw sek_text sinks intact + annotated | Verdict |
|---|---|---|---|---|

One row per theme (sage Blade / starterkit Blade / starterkit-classic PHP). Cite whether the classic-PHP tree was reconciled and whether the `esc_html`-in-href anti-pattern was corrected. Any theme with an un-swept dialect, a missed href site, or a kses'd `sek_text` sink is a finding recorded here and in Section 1.

## Output

Save the report to `.context/praxis/specs/rest-security-hardening/reviews/phase-5-review.md` (or `phase-5-re-review.md` if a prior report exists — this is then a re-review; scope the diff to remediation commits per the template). Populate all three spine sections (Section 2 and Section 3 keep their required sub-headers even when the outcome is "no new lessons recommended" / "no template changes recommended"). End with the `## Recommendation` decision.
