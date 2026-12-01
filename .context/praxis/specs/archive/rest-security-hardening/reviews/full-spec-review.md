# Full-Spec Review: rest-security-hardening

## Executive Summary

The spec hardens the `sek/v1` REST surface (plus the `_sek_data` write path and the Blade/preview render path) to a marketplace-defensible standard across five scanner-real CVE categories, and it did so cleanly: the server-side hardening is coherent end-to-end, both PHPUnit suites are green at HEAD (free 665 / premium 313), and the load-bearing A5 constraint (zero React/TypeScript edits) holds across the entire spec diff. Every one of the five CVE categories is closed with a landed artefact and a guarding test verified against live source, and all six phase reviews returned APPROVE. The single item preventing an unconditional APPROVE is a bookkeeping gate, not a security gap: AVL row **A3 is still `Pending`** at closure despite its confirming evidence (the Phase 6 role matrix) already existing — a non-terminal assumption row at spec close is a documented gating finding (ar-review-full M1 precedent). The remediation is a one-cell `spec.md` flip; the hardening itself is sound and ships-ready.

## Changes Overview

Production source (per-file, `db611d0b~1..HEAD`); tests and template/docs omitted for brevity but assessed.

| File | Changes | Assessment |
|------|---------|------------|
| section-editor-kit/includes/SectionDataSanitizer.php (new) | +421 | PASS — field-type-aware recursive sanitizer; `match($type)` neutralizers; block-padding CSS-dimension whitelist |
| section-editor-kit-pro/includes/RestController.php | +624/-… | PASS — 3 write routes → `manageOptionsPermission`; ids[] cap; value_override validate; paginated sweep; sanitizer wiring |
| section-editor-kit/includes/PostMeta.php | +58/-… | PASS — decode → config-resolve → sanitize (gated on `!unfiltered_html`) → re-encode at the one raw-string callsite |
| section-editor-kit-pro/includes/GlobalSectionsRepository.php | +32/-… | PASS — `LIST_LIMIT` (500) via prepared `LIMIT %d`; sanitize on create/update |
| section-editor-kit/includes/ClipboardRepository.php | +22/-… | PASS — `LIST_LIMIT` (100) via prepared `LIMIT %d` |
| section-editor-kit/includes/ConfigFileManager.php | +23 | PASS — `.yaml`/`.yml` extension whitelist in `validatePath` (guards write/duplicate/rename) |
| section-editor-kit/includes/SectionRenderer.php | +9 | PASS — `containsDangerousToken` reached by the shared `isAllowedPath` gate (Blade `view()` path) |
| section-editor-kit/includes/AdminPages.php, ConfigFormHandler.php | +5/+5 | PASS — nonce-read idiom normalization (Phase 5 CSRF confirmation) |
| section-editor-kit/readme.txt | +8 | PASS — host/edge DoS-responsibility section; names `sek_migrations_sweep_chunk_size` filter + `[1,200]` clamp |
| section-editor-kit/section-editor-kit.php | +2/-… | PASS — bootstrap wiring |
| sage/ (5), starterkit/ (13), starterkit-classic/ (13) Blade+PHP blocks | — | PASS — `esc_url`/hex-validated color escaping sweep; raw `sek_text` sinks left intentional + commented |

Zero `.ts`/`.tsx` files appear anywhere in the spec diff (A5 verified).

## What's Good

- **A single, well-factored security boundary.** The `SectionDataSanitizer` is the architectural centrepiece and it is done right: one shared helper (N≥3 callsites → factored, not inlined), field-type-aware via a `match($type)` neutralizer (`wp_kses_post` for wysiwyg/textarea, `esc_url_raw` for url/oembed to kill the `javascript:`/`data:` scheme, `sanitize_hex_color` for color, `sanitize_text_field` default), recursing the config tree by the same `sections`/`children`/`tabs`/`repeater` discriminators as `reconcileFields`. The `unfiltered_html` gate is kept at every callsite (`PostMeta.php:76`, `RestController.php:2725/2793`) so the recursion is a pure, fully unit-testable transform.
- **The render-time pass-through was preserved deliberately.** The `sek_text` sink is untouched; the boundary lives at save time, matching WP core's `the_content` semantics and preserving the `wpi-6-4` CF7/shortcode fix. The Phase 2 browser reality-test proved strip-at-save / materialize-at-render end-to-end.
- **The authorization seam is greppable and minimal.** Exactly the three global-section writes (create `608`, update `716`, delete `763`) route through `manageOptionsPermission`; the reads (list `588`, single-GET `701`, `resolve` `665`, `usage` `785`) stay on `editPostsPermission`. No later phase silently re-gated a route.
- **Disciplined deviation handling.** The one A5-tension point (rsh-3-2 pagination) was resolved through the three-outcome framework to Outcome B, preserving the byte-identical single-shot wire contract via inert-when-absent optional params — a genuinely elegant way to bound per-request work without touching React. The `inert-when-absent-optional-rest-params` lesson was minted from it.
- **Evidence hygiene.** rsh-6-1's pre-ship sweep (programmatic-caller grep, five-part checklist, role matrix) is thorough, and the plan-vs-reality correction on the hero `<style>` residual (detected stale-briefing via `handoff-runtime-read`, verified the closure against live source) is exemplary.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — AVL row A3 is non-terminal (`Pending`) at spec closure.**
`spec.md:57` records A3 ("Save-time-only sanitization — no migration of already-stored content — is acceptable for v1, mirroring `the_content`") with `Current Status: Pending` and empty (`-`) `Validated When` / `Validation Method` / `Outcome` cells, while A1/A2/A4/A5/A6 are all terminal (`Confirmed`). A `Pending` assumption row shipped into a closed spec is a documented gating finding (ar-review-full M1 precedent: a non-terminal A-row blocked APPROVE until remediated). This is bookkeeping, not a hardening gap — the confirming evidence already exists: Phase 6's rsh-6-1 role matrix demonstrated that the save-time boundary neutralizes a stored `<script>` on render while the render path stays pass-through, with **no migration of already-stored content performed** and no legitimate caller regressed, which is precisely A3's claim. The assumption is validated in substance; only the log cell is stale.
**Review-fix action (required to lift the gate):** flip `spec.md:57` A3 to `Confirmed`, `Validated When: Phase 6 (rsh-6-1)`, with a `Validation Method` citing the role-matrix save-time-boundary demonstration (stored non-admin `<script>` neutralized on render; no stored-content migration; mirrors `the_content` save-only semantics) and an `Outcome` recording that save-time-only sanitization is acceptable for v1.

### Low (L)

**L1 — No end-to-end round-trip test that a compound `value_override` survives unmutated (carried from phase-3-review L1).**
`value_override` gained a type-union + `wp_json_encode`-byte-length `validate_callback` (`RestController.php:448`, 65536-byte cap) and is tested at its common path (oversized→400, within-bound≠400), but no test pins that a compound/nested override passes through `setValueAtPath` unmutated after the schema now admits multi-type sanitization. The path is `manage_options`-gated and tested at its common shape; non-blocking. Suitable as a future test-coverage hardening.

**L2 — Inert client-driven offset pagination is OFFSET-over-a-mutable-set (carried from phase-3-review L2).**
The optional offset/batch params added for future client looping page over a mutable post set; the concurrent-mutation skew (rows shifting between pages) is uncommented. The params are inert for every current single-shot caller and the path is `manage_options`-gated, so no client exercises it today; non-blocking. Worth a docblock note or a keyset revisit if/when a client adopts the cursor.

### End-to-End Data Flow Analysis

The primary data — the `_sek_data` / `section_data` section-instance JSON — flows: **write boundary** (`PostMeta::save` for post meta; `RestController::writePostData` for migrations apply/apply-all; `GlobalSectionsRepository` create/update for the custom table) → **config resolution** (`ConfigLoader::getConfigForPostType` / the section's own config) → **`SectionDataSanitizer::sanitize($data, $fields)`** gated on `!current_user_can('unfiltered_html')` → **persist** (`update_post_meta(wp_slash(wp_json_encode(...)))` / prepared table write) → **render pass-through** (`sek_text`, untouched). Every producer is matched to a consumer: the sanitizer consumes exactly the shape the writers hold (PostMeta decodes the one raw-string callsite first; the pro callsites already hold decoded arrays), and the field-type→neutralizer mapping is derived from the resolved config, not stored, so no new data is produced that a later phase must consume. No dead ends. The four write callsites named in the plan are all wired (verified in source); the render path is confirmed pass-through (no kses added at `sek_text`).

### Cross-Phase Consistency

Naming and patterns hold across phases. The `manageOptionsPermission()` / `editPostsPermission()` method-callable idiom is used consistently (Phase 1) and no later phase reverted to inline closures for the raised routes. The `LIMIT %d` / `LIMIT %d OFFSET %d` prepared-query idiom (Phase 3) matches the proven `usage/rebuild` pattern. The Phase 5 starter-kit escaping sweep is consistent with — not contradicting — the Phase 2 save-time boundary: attribute-context sites (`href`, inline `style`) get `esc_url`/hex-validation; the raw `{!! sek_text() !!}` sinks are left intentional and commented as save-sanitizer-backstopped, so pedagogy and the boundary agree. Block-padding is handled identically at both the sanitizer (excluded from `PASS_THROUGH_TYPES`, routed to `neutralizeBlockPadding` + `CSS_DIMENSION_PATTERN`) and the theme layer.

### Completeness Check

Everything the spec/plan described was built: 3 permission raises, the shared sanitizer at 4 callsites, ids[] cap (100) + value_override validate + 2 list `LIMIT`s + migration pagination, Blade `containsDangerousToken` parity + `ConfigFileManager` `.yaml`/`.yml` whitelist, CSRF confirmation + DoS readme + 3-theme escaping sweep, and the Phase 6 evidence sweep. Explicitly out-of-scope items (SQL-injection hardening — surface already clean; rate-limiting — replaced by input-bounding) are correctly absent and are not completeness gaps. Unplanned-but-justified additions: the block-padding `<style>`-element neutralizer (landed at commit `61478561` under the Phase 5 "fix all" override) and the starterkit-classic PHP tree (13 files) surfaced by rsh-5-2's inventory-independent enumeration — both recorded as pre-approved completeness findings.

### Component Boundary Analysis

The free→pro plugin boundary is clean: the sanitizer lives in the free plugin (`SEK\SectionDataSanitizer`) and the pro callsites reach it via the `plugins_loaded` cross-plugin contract (the existing version-compat guard covers the dependency direction). No overlapping responsibility (one sanitizer, not per-callsite copies), no gap (all four write paths covered), no stale reference. The render gate `isAllowedPath` is shared by both `PreviewController::renderFragments` and `SectionRenderService::renderSectionInstance`, so the Blade traversal fix lands once for both entry points.

### Previous Review Integration

All six phase reviews returned APPROVE. Deferred/non-blocking items tracked to disposition: phase-3-review **L3** (`sek_migrations_sweep_chunk_size` operator docs) → **closed by rsh-5-1** (readme "Availability & DoS Scope" names the filter + `[1,200]` clamp + default 100; source token flipped to `(closed)`). phase-3-review **L1** and **L2** remain open as genuinely non-blocking, inert/admin-gated notes (carried here as L1/L2). phase-5-review's coordination-note flip (`project-plan.md:195`) was applied. No phase-review finding fell through the cracks.

### Spec Fidelity

Implementation matches the specification. Intentional, recorded deviations: rsh-3-2 Outcome B (pre-approved, A5-preserving; the deliberate omission of the schema `default` key to keep params inert-when-absent is documented as budget-counted deviation `[1]`) and rsh-5-2's scope expansion to the starterkit-classic tree + the `esc_html($url)`-in-href anti-pattern (both pre-approved in the task brief). No silent drift detected. The one fidelity nit is administrative, not implementational: A3's log row was never flipped despite its evidence landing (M1).

### Process Observations

#### Systemic Friction Points
The recurring cross-phase friction was **stale-briefing / pre-authored-scaffold drift**: a downstream task's prompt or a pre-authored review scaffold asserted a residual's *state* (the hero `<style>` note as `(open)`) that a predecessor phase had already changed. It surfaced in rsh-6-1 (task briefing + rsh-6-review scaffold both hard-coded `(open)`; live source showed `(closed)` at commit `61478561`). Only `handoff-runtime-read` discipline prevented a false finding. This same class produced the A3 gap in the opposite direction — evidence landed but the log cell was never updated.

#### Phase-over-Phase Improvement
Process quality improved across phases: the three-outcome diagnostic (Phase 3) and the inventory-independent enumeration (Phase 5) show later tasks internalizing completeness/verification discipline, and rsh-6-1 caught the stale scaffold precisely because the runtime-read lesson had been reinforced through Phases 2–5.

#### Step-Specific Patterns
Evaluator reflections consistently added independent live-source verification (e.g. rsh-6-1's evaluator independently ran `git show --stat 61478561` rather than trusting the generator's closure claim), which is the intended evaluator behavior. No step-specific prompt defect recurred.

#### Prompt Improvement Recommendations
Both remediations are already in flight (see Section 3): phase-review/generator scaffolds were amended (session-016 Rec 1) to ban hard-coding an expected coordination-note *state*. The complementary gap this review surfaces is an AVL-flip checkpoint at the confirming phase — an assumption whose evidence lands should be flipped in the same task, not left for closure to catch. Recommend a one-line directive in the phase-review template's context-loading step: "if this phase is an assumption's `Validated When` target, confirm the AVL row was flipped to terminal in `spec.md`."

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Lessons prescribed across the spec were applied and the code confirms the self-reports:
- `section-callsites-must-mirror-reconciliations-recursive-descent` (w5) — confirmed: the sanitizer recurses by `sections`/`children`/`tabs`/`repeater`, not enumerated paths (`SectionDataSanitizer.php`).
- `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (w3) — confirmed: one shared helper, four callsites.
- `premium-suite-default-test` (w2) — confirmed: `make test` runs both suites unconditionally; premium ran fully (313 tests, not skipped) at HEAD.
- `test-failures-never-out-of-scope` (w5) — confirmed: both suites green at every phase boundary and at closure.
- `three-outcome-diagnostic-framework` (w5) + `spec-assumption-verification` (w3) — confirmed: rsh-3-2 verified the React caller shape empirically before selecting Outcome B.
- `inert-when-absent-optional-rest-params` — minted from rsh-3-2 and correctly applied (schema omits `default`).
- `handoff-runtime-read` — confirmed: rsh-6-1 caught the stale hero-residual framing.
- `enumerate-then-reconcile-for-completeness-contracts` / `sweep-table-in-handoff` — confirmed across rsh-5-1/5-2/6-1.
- `protected-seam-for-untestable-global-helper` (w2) — confirmed: the Blade `view()` seam reused for testability.

### Suggested Actions

- **New lesson (recommended):** *"Flip an assumption's AVL row to terminal in the same task that validates it, not at closure."* Cross-phase evidence: A3's confirming evidence landed in Phase 6 (rsh-6-1 role matrix) but the `spec.md` row still reads `Pending` at closure (this review's M1); the ar-review-full M1 precedent shows this recurs across specs and gates APPROVE every time. Weight 3, category process. This is the highest-value new lesson from the spec.
- **Weight adjustment:** none warranted — the prescribed weights tracked realized risk well (the two weight-5 lessons, recursive-descent and test-failures, were both load-bearing and applied).
- **No deprecations or merges** identified; all prescribed lessons were either applied or minted this spec.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis
Across tasks carrying `task-creation-result.md` handoffs, prompt effectiveness was high and template selection matched task shape (`generator/general.md` for every server-side PHP/Blade/docs task — correct: no JSX, not praxis infra, not pure refactors; `evaluator/prompt.md` throughout). Notable strengths: rsh-3-1's generator read `handleMigrationsApply`/`setValueAtPath` to choose a permissive `value_override` type-union rather than an over-tight scalar (avoiding false-rejects of compound overrides); rsh-3-2's prompt carried the three-outcome scaffold as prose (not a code path), which the generator used to reach and document Outcome B. Validations arrays were accurate — the evaluator caught what it should (capability divergence on both halves, nested-depth script neutralization, CF7 survival) without being too strict or too loose.

#### Cross-Phase Task Design Patterns
- **Prompt quality evolution:** improved — later tasks (Phase 5/6) inherited enumeration and runtime-read discipline from earlier phases' handoffs.
- **Task-creation handoff usefulness:** earlier handoffs were useful downstream (e.g. rsh-2-2's callsite map informed the Phase 5 escaping sweep's understanding of the save-time backstop).
- **create-next-tasks review loop effectiveness:** the loop caught real issues (phase-5-review's coordination-note flip; phase-3-review's L1/L2/L3 triage) without over-firing.
- **Systemic task design patterns:** the one recurring catalogue-level gap is the scaffold-state-hardcoding pattern, already remediated (below).

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| rsh-1-1 | 1 | generator/general.md + evaluator | capability-divergence test clone + browser role matrix | none |
| rsh-2-1 | 2 | generator/general.md | field-type-coverage context; DemoImporter descent model | none |
| rsh-2-2 | 2 | generator/general.md | callsite-map context; browser reality-test | none |
| rsh-3-1 | 3 | generator/general.md | bound-test pattern | none |
| rsh-3-2 | 3 | generator/general.md | three-outcome-categorisation context | Outcome-B pagination; schema `default` omission |
| rsh-4-1 | 4 | generator/general.md | protected-seam for `view()` | none |
| rsh-5-1 | 5 | generator/general.md | sweep-table; coordination-note closure | none |
| rsh-5-2 | 5 | generator/general.md | inventory-independent enumeration | scope expansion to starterkit-classic (pre-approved) |
| rsh-6-1 | 6 | generator/general.md | five-part checklist + role matrix + grep | hero-residual plan-vs-reality correction |

### Cross-Phase Template Usage

**Template: generator/general.md** (used in all 9 implementation tasks across 6 phases)
- Followed structure consistently; deviations were content-driven (three-outcome prose in rsh-3-2, enumeration in rsh-5-2), not structural mismatches.
- Evolution assessment: well-suited — no evidence any task needed a different base template.

### Customisation Frequency
| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| sweep-table-in-handoff + inventory-independent enumeration | 3 | rsh-5-1, rsh-5-2, rsh-6-1 | keep as customisation (already lesson-backed; phase-appropriate) |
| capability/behaviour divergence test-both-halves | 2 | rsh-1-1, rsh-2-2 | keep as customisation |

No customisation appeared in 3+ tasks in a way that argues for base-template incorporation beyond what the existing lessons already carry.

### Composition Diagram Accuracy
Template selections were consistently correct; the composition diagram's criteria (`generator/general.md` for server-side PHP/Blade/docs) chose the right template every time. No systematic misselection.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `templates/review/full-spec-review.md` (and, complementarily, `templates/review/phase-review.md`)
- **Change**: Add an explicit AVL terminal-state checkpoint to the phase-review context-loading step: "If this phase is listed as an assumption's `Validated When` target, confirm that row was flipped to a terminal status in `spec.md` within this phase — do not defer the flip to closure."
- **Evidence**: A3's confirming evidence landed in Phase 6 (rsh-6-1) but `spec.md:57` still read `Pending` at full-spec review (this review's M1); the ar-review-full M1 precedent shows the same miss recurring across specs.
- **Rationale**: Catching the flip at the validating phase prevents every closure review from having to raise (and gate on) a stale AVL row.

**Recommendation 2** (priority: low, scope: cross-template) — *already applied this spec.*
- **Template**: `templates/review/phase-review.md` + `templates/generator/general.md`
- **Change**: Ban hard-coding a coordination-note's expected *state* (`open`/`closed`) as a pass/fail assertion; phrase as "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: …)` token, then assess the disposition."
- **Evidence**: rsh-6-1 / commit `61478561` — the hero residual closed between scaffold authoring and dispatch; only `handoff-runtime-read` prevented a false finding.
- **Rationale**: Recorded here for completeness; session-016 already landed this change.

---

## Phase 999-Specific Analyses

### Dual-Write Retroactive Sweep

Mechanical sweep over `reviews/` against `tasks/index.yaml` `meta.phases` (1–6):

| Phase | Canonical `reviews/phase-{N}-review.md` | Status |
|---|---|---|
| 1 | phase-1-review.md | PRESENT |
| 2 | phase-2-review.md | PRESENT |
| 3 | phase-3-review.md | PRESENT |
| 4 | phase-4-review.md | PRESENT |
| 5 | phase-5-review.md | PRESENT |
| 6 | phase-6-review.md | PRESENT |

All six canonical phase-review files exist. No missing-canonical / handoff-only finding. Phase 999 is the closure phase (this review) and correctly has no `phase-999-review.md`.

### Five-Part Scanner Checklist Closure Re-Walk

Each row grounded in a landed artefact + guarding test, verified against live source (spot-checked ≥2 citations directly):

| Category | Hardening (landed artefact) | Guarding test | Verified at closure? | Verdict |
|---|---|---|---|---|
| Authorization (incl. object-level) | `RestController.php` — create `608`, update `716`, delete `763` → `manageOptionsPermission` (`837`); reads (list `588`, GET `701`, resolve `665`, usage `785`) → `editPostsPermission`; per-object `edit_post($id)` unchanged | `RestControllerTest.php` capability-divergence pairs (editor→403 / admin→200) + positive read tests | YES — routes+methods+permissions read from live source | PASS |
| Input sanitization | `SectionDataSanitizer.php` — `match($type)` (wysiwyg/textarea→`wp_kses_post`, url/oembed→`esc_url_raw`, color→`sanitize_hex_color`, default→`sanitize_text_field`); gated `!unfiltered_html` at `PostMeta.php:76`, `RestController.php:2725/2793` | `SectionDataSanitizerTest.php` (per-type + nested-depth) + `SanitizationWiringTest.php` (per-callsite) | YES — entry, gate, callsites confirmed in source | PASS |
| Output escaping | `neutralizeBlockPadding` + `CSS_DIMENSION_PATTERN` (`SectionDataSanitizer.php:93,308,394`); starter-kit `esc_url`/hex-validated color across sage/starterkit/starterkit-classic; raw `sek_text` sinks intentional | `SectionDataSanitizerTest.php:450,465,484` (block-padding) — all green in the 665-test run | YES — block-padding whitelist + theme sweep confirmed | PASS |
| SQL preparation (no-regression) | Clipboard `LIMIT %d` prepared (`ClipboardRepository.php:64-71`); global-sections `LIMIT %d` appended-last prepared (`GlobalSectionsRepository.php:104-112`); sweep `SELECT ID … LIMIT %d OFFSET %d` prepared (`RestController.php:874`) — all single-table refs (no self-join/UNION → `mysql-temporary-table-reopen`-safe) | `RestEndpointsBoundTest.php`, repository list tests (seed>LIMIT → bounded) | YES — every new/modified query read; all `prepare()`d, single-ref | PASS |
| Resource limits | ids[] cap `RESOLVE_IDS_MAX_LENGTH=100`; value_override 64KB validate (`RestController.php:448`); list `LIMIT`s (clipboard 100 / global 500); migration pagination `next_offset`/`complete` | `RestControllerTest.php` (over-cap→400; oversized override→400) + bound tests | YES — cap constants + validate callbacks confirmed | PASS |

No un-gated route, missed sanitizer callsite, unbounded query, or reachable traversal surfaced. No BLOCK-severity hardening gap.

### Assumption Validation Log Terminal-State Audit

| Assumption | Status at HEAD | Terminal? | Action |
|---|---|---|---|
| A1 — config loadable at every write callsite | Confirmed (Phase 2 rsh-2-2) | YES | none |
| A2 — `wp_kses_post` allowlist sufficient | Confirmed (Phase 2 rsh-2-2) | YES | none |
| A3 — save-time-only sanitization acceptable for v1 | **Pending** | **NO** | **M1 — review-fix: flip to Confirmed with Phase 6 (rsh-6-1) role-matrix evidence (no stored-content migration; render pass-through; mirrors `the_content`)** |
| A4 — raising writes to `manage_options` breaks no caller | Confirmed (Phase 1 rsh-1-1) | YES | none |
| A5 — no React/TS changes | Confirmed (Phase 1; re-confirmed Phase 3) | YES | none — independently re-verified: `git diff db611d0b~1..HEAD --name-only` shows zero `.ts`/`.tsx` |
| A6 — Blade `view()` traversal reachable, fix real | Confirmed (Phase 4 rsh-4-1) | YES | none |

Five of six terminal; A3 is the sole non-terminal row and is this review's gating finding (M1).

### Coordination-Note Closure Sweep

`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/rest-security-hardening` returns **no emitted `(open)` register token** in any handoff, session, or planning doc. Every hit is either descriptive prose in scaffold/instruction files (review prompts, generator/evaluator descriptions) or a quoted grep command — not a live open token.

Two genuine coordination notes existed; both are closed at source:
1. **rsh-3-review L3** (`sek_migrations_sweep_chunk_size` operator docs) → `project-plan.md:195` reads `COORDINATION-NOTE (closed: phase-5-review, from rsh-3-review L3)`; readme names the filter + `[1,200]` clamp + default 100.
2. **The hero `<style>` block-padding residual** (the known candidate from the prompt) → **CLOSED**, not open. Verified against live source: `SectionDataSanitizer.php` excludes `block-padding` from `PASS_THROUGH_TYPES` and routes it to `neutralizeBlockPadding()` (`:308`) with `CSS_DIMENSION_PATTERN` validation (`:93,394`), landed by commit `61478561` (the Phase 5 review's "fix all" override, one commit before rsh-6-1 began), guarded by `SectionDataSanitizerTest.php:450,465,484` (all green in the closure run). rsh-6-1 correctly emitted `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)`.

**Disposition assessment:** the hero `<style>` residual's disposition is defensible and correct — it is genuinely resolved in-tree (not deferred as a post-ship follow-up and not silently dropped). It was never ship-blocking, and it is now closed with a landed artefact and passing tests. No open note ships into closure. No finding.

---

## Recommendation: REQUEST_CHANGES

The security substance of the spec is complete, coherent, and marketplace-defensible: all five CVE categories are closed with landed artefacts and guarding tests verified against live source, both PHPUnit suites are green at HEAD (free 665 incl. 1 pre-existing env skip; premium 313, fully run — not skipped), the A5 hard constraint holds with zero `.ts`/`.tsx` edits across the entire spec diff, all six canonical phase reviews exist and returned APPROVE, and no open coordination note survives into closure. There is no Critical or High code finding and no ship-blocking hardening gap.

The verdict is **REQUEST_CHANGES** solely because AVL row **A3 is non-terminal (`Pending`) at closure** (M1) — a documented gating condition (ar-review-full M1 precedent: a `Pending` A-row blocks APPROVE until remediated). This is a one-cell bookkeeping remediation, not a security remediation: A3's confirming evidence (the Phase 6 role matrix) already exists, so the required review-fix is to flip `spec.md:57` A3 to `Confirmed` with `Validated When: Phase 6 (rsh-6-1)` and a `Validation Method`/`Outcome` citing the save-time-boundary demonstration (stored non-admin `<script>` neutralized on render; no stored-content migration; mirrors `the_content` save-only semantics). The two Low findings (L1 compound-`value_override` round-trip coverage; L2 OFFSET-over-mutable-set on the inert paging path) are non-blocking and may be addressed as future work. Once A3 is flipped to terminal, this spec is APPROVE-ready and clear to close.
