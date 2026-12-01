# Code Review: rest-security-hardening - Phase 6: Full-surface hardening review

## Summary

Phase 6 is the pre-ship verification phase. It contains one implementation task — `rsh-6-1` — plus this review. `rsh-6-1` adds **no** hardening; it verifies and documents the cumulative Phase 1–5 diff against three evidence contracts:

1. An inventory-independent pre-ship grep proving no in-codebase programmatic caller invokes the three raised global-section writes at `edit_posts` (acceptance criterion; A4 defense-in-depth).
2. A five-part scanner-checklist walk citing a landed artefact + guarding test per CVE category.
3. A live agent-browser end-to-end role matrix (Contributor / Author / Editor / Administrator) confirming no legitimate caller regressed.

The review's job is to certify that this evidence is **sound, inventory-independent, and complete** — not to re-run the full-spec audit (`rsh-review-full`, Phase 999 owns that). I re-ran the load-bearing enumerations and spot-checks against live source independently.

The headline of the phase is a **plan-vs-reality correction handled correctly**: the task briefing, and this review's own pre-authored scaffold (`rsh-6-review/review/prompt.md:30`), describe the hero `<style>` block-padding residual as an OPEN, unfixed follow-up requiring a `COORDINATION-NOTE (open)` token. Live source shows it was already **CLOSED** by commit `61478561` (the Phase 5 review's "fix all" human override), one commit before `rsh-6-1` began. `rsh-6-1` correctly detected the stale framing via `handoff-runtime-read`, verified the closure against live source, and emitted a `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)` token instead. I independently confirmed this closure below. **The stale expectation is the prompt's error, not `rsh-6-1`'s** — I do not flag `rsh-6-1` for emitting `(closed)` rather than `(open)`.

No production code changed. The `rsh-6-1` commit (`ef852ff5`) touches zero `.php`/`.ts`/`.tsx` files — only handoffs, indexes, the session file, and 8 evidence screenshots. A5 intact.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `progress/session-015.md` | new (+86) | PASS — deviation session; accurate plan-vs-reality narrative |
| `progress/index.yaml` | +12/-? | PASS — session 015 registered |
| `tasks/index.yaml` | +19/-? | PASS — rsh-6-1 → passed, deviation recorded, lessons expanded |
| `tasks/rsh-6-1/handoffs/generator-result-1.md` | new (+147) | PASS — grep + checklist + role-matrix evidence, pinned headers |
| `tasks/rsh-6-1/handoffs/evaluator-result-1.md` | new (+128) | PASS — independent re-run of load-bearing claims |
| `tasks/rsh-6-1/handoffs/documentation-result-1.md` | new (+114) | PASS (minor count mislabel — see L2) |
| `tasks/rsh-6-1/handoffs/screenshots/*.png` (8) | new | PASS — evidence artefacts, reviewed by evaluator |
| Production `.php` / `.ts` / `.tsx` | **0 files** | PASS — A5 intact (verification task) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript/JSX touched (A5; verification sweep) |
| Lint | N/A | As above |
| Tests | PASS | free: 665 tests / 3296 assertions / 1 skipped; premium: 313 tests / 1647 assertions; exit 0. Both suites, unconditional (`premium-suite-default-test`). Confirmed in generator + evaluator handoffs; no baseline-red pass-through. |
| Build | N/A | No bundle rebuild |
| Browser (agent-browser role matrix) | PASS | Four roles cell-complete; evaluator independently re-drove the 403/201/204 REST probes and the fixture render checks |

I did not re-run `make test` (both stacks are down and the phase-boundary green gate was already independently confirmed twice — generator + evaluator — with matching counts). The verification evidence is a documentation deliverable; re-running Docker would add no signal the two prior independent runs did not establish.

## What's Good

- **The stale-scaffold detection is exemplary.** `rsh-6-1` did exactly what a verification task should: it treated the briefing's "Predecessor Output" as a map, not truth, re-read live source per `handoff-runtime-read`, and caught that the residual the whole Phase-6 scaffold expected to be open had already closed. It then documented the correction prominently in the generator handoff, the deviation session, and a greppable closed-token — so this review would not re-carry an already-resolved item. This is the lesson corpus working as designed.
- **Inventory-independence is real, not asserted.** I reproduced the enumeration: `rg 'global-sections'` (standard exclusions) = **371** matches (handoff claims 371); `wp_remote_post|wp_remote_request` = **0** hits repo-wide (no outbound REST surface exists at all). The reconciliation table uses the pinned header verbatim and every match is dispositioned to one of five classes.
- **Two independent verification layers.** The evaluator did not rubber-stamp — it created its own throwaway users, ran its own `sage` activate/restore cycle, drove its own REST probes, and curled the fixture pages itself. Generator and evaluator agree cell-by-cell.
- **Correct handling of the WP required-arg-before-permission trap.** Both the grep and the role matrix account for WP core validating required args before `permission_callback`, so a naive param-less probe returning 400 was not mistaken for a permission bypass. This is a subtle false-negative that a lazier sweep would have shipped.
- **Environment discipline held.** `sage` activated to reach the gated routes and restored to `starterkit`; sanitization tested as Contributor/Author (not Editor, who holds `unfiltered_html`); all throwaway users/rows/app-passwords cleaned up and verified removed by both agents.

---

## Section 1: Code Findings

Phase 6 reviews evidence, not a code change. No hardening gap, un-gated route, missed sanitizer callsite, unbounded query, or reachable traversal surfaced in `rsh-6-1`'s sweep or in my independent re-verification. There are **no Critical and no High findings** — the ship gate is clean. Two Low documentation-accuracy nits follow.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

Note on A3 (assessed, not a finding): the prompt allows a "stale-vs-premature A3 handling" as at most a Medium. `rsh-6-1` left A3 (`save-time-only sanitization acceptable for v1`) at `Pending` with an explicit recorded rationale (session-015 § Assumption Validation Log Update): the role-matrix evidence is indirect support (the save-time boundary neutralizes stored `<script>` while render stays pass-through) but not a direct demonstration that no migration of pre-existing content is required, so closure belongs to the full-spec review. This is a defensible, documented deferral — not a stale unchanged row — so it is not a finding. See the AVL Closure Audit appendix.

### Low (L)

**L1 — `register_activation_hook` bonus-seam undercount ("only two" when three exist).** `generator-result-1.md:32` states the WP-CLI/cron/activation seam found "only two `register_activation_hook` calls exist (`UsageTable::install`, `GlobalSectionsTable::install`)." An independent re-run finds a third: `site/web/app/plugins/section-editor-kit/section-editor-kit.php:103` → `[\SEK\PreviewController::class, 'onActivation']`. The evaluator already caught this (evaluator-result-1.md § Feedback) and traced `PreviewController::onActivation()` to a preview-rewrite-rule registration + `ClipboardTable::install()` — **zero** relevance to the global-sections REST surface. This is the third, bonus, defense-in-depth seam, not the primary `global-sections` reconciliation table (which I reproduced at 371/371). The security conclusion (no activation-hook caller invokes the raised writes at `edit_posts`) is unaffected. It is a documentation-accuracy inaccuracy in a completeness-claiming artefact, so it is worth recording; failure mode is a future reader trusting the "only two" count. Fix is a one-line correction to acknowledge the third (irrelevant, dispositioned) hook. Not worth a review-fix cycle on its own.

**L2 — "52-row reconciliation table" count mislabel.** `documentation-result-1.md:5,30` and the commit message describe the grep reconciliation as a "52-row" table. The actual table in `generator-result-1.md` (§ Step 1) has roughly 19–21 disposition rows. The "52" appears to conflate row count with total match/ref volume. Cosmetic; the table itself is complete and correctly headed. Failure mode: a future reader cross-referencing "52 rows" against the artefact finds a mismatch and doubts the evidence. Fix is a one-word correction in the documentation summary. Non-blocking.

### Process Observations

#### Common Friction Points

- **TinyMCE Code/Visual mode-sync trap (count 3).** Typing a script payload into a wysiwyg field's raw "Code" mode via agent-browser then saving directly silently discarded the content: WP's classic editor runs `tinymce.triggerSave()` on submit, copying the (stale, empty) iframe into the textarea and overwriting the typed raw HTML. Fix: switch back to "Visual" (forcing `switchEditors.go()`) before submitting. `rsh-6-1`'s generator notes this bit `rsh-2-2`'s evaluator too — a repeat across two tasks, so systemic.
- **Stale accessibility-tree refs after snapshot re-scope (count 2).** Switching between full-page and selector-scoped snapshots resets `@eN` ref numbering; reusing a ref across scope changes fails or mis-targets. Consistent with the project memory note on scoping wysiwyg snapshots.
- **WP REST required-arg validation runs before `permission_callback` (count 1).** A param-less create probe returned 400 `rest_missing_callback_param`, not 403 — a false "bypass" signal. Corrected by supplying valid required args before probing.

#### Effective Patterns

- Application-password + `curl -u` REST probes exercised the real `permission_callback` code path for all four roles with no fragile nonce/cookie plumbing — worked first try.
- Two parallel research subagents (grep sweep + checklist walk) returned clean, independently-verifiable cited tables on first dispatch; one caught the stale hero-`<style>` framing unprompted, while the main thread drove the stateful browser session concurrently.
- `wp eval` / `wp post meta get` for DB reads avoided TLS-cert friction from `wp db query`.

#### Prompt Improvement Recommendations

- Codify the TinyMCE Code→Visual resync gotcha in the browser-testing config (see Section 3, Recommendation 2) — it has now bitten two separate tasks.
- The phase-review / task scaffolds should not hard-code an expected coordination-note **state** (`open` vs `closed`) for a residual a predecessor phase may resolve mid-spec (see Section 3, Recommendation 1) — the stale `(open)` expectation in this review's own scaffold is the concrete evidence.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`rsh-6-1`'s prescribed lessons (tasks/index.yaml): `enumerate-then-reconcile-for-completeness-contracts`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `test-failures-never-out-of-scope`, `playwright-concurrent-dispatch-shared-docker-race`, `handoff-runtime-read`, `spec-assumption-verification`, `fixture-isolation-for-round-trip-tests`, `agent-git-discipline`, `premium-suite-default-test`.

| Lesson | Self-reported | Code/evidence confirms? |
|---|---|---|
| `handoff-runtime-read` (w5) | Re-read live source for every cited claim; caught the stale hero-residual framing | CONFIRMED — I reproduced the closure at commit `61478561` (`git show --stat` shows `SectionDataSanitizer.php` +75/-4 + test +53); the detection was only possible by not trusting the briefing. Star application of the phase. |
| `enumerate-then-reconcile-for-completeness-contracts` (w3) | Inventory-independent sweep + two orthogonal seams reconciled to a pinned-header table | CONFIRMED — 371 matches reproduced; 0 `wp_remote_*`; pinned header verbatim; durable greppable closed-token emitted (the lesson's "land it where the downstream sweep scans" half). |
| `spec-assumption-verification` (w3) | Hero residual assumption re-verified against live source, not baked in | CONFIRMED — the assumption held but in a *closed* state, exactly the "verify what you assert" discipline. |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (w4) | Whole role matrix via agent-browser from main thread, never Playwright, never delegated Task | CONFIRMED — no Playwright surface exercised by generator or evaluator; screenshots + live HTTP only. |
| `fixture-isolation-for-round-trip-tests` (w5) | Reused rsh-2-2 fixtures read-only; all throwaway state cleaned up + verified | CONFIRMED — evaluator independently verified `wp user list` shows only the original pair; `sek_global_sections` row count 0. |
| `test-failures-never-out-of-scope` (w5) | Both suites required green, nothing deferred | CONFIRMED — both green, no baseline-red pass-through. |
| `premium-suite-default-test` (w2) | `make test` ran both suites unconditionally | CONFIRMED — counts recorded for both. |
| `agent-git-discipline` (w3) | No `git commit` run by the agent; read-only status/diff only | CONFIRMED — orchestrator committed `ef852ff5`. |
| `playwright-concurrent-dispatch-shared-docker-race` (w4) | Not exercised (no Playwright run) | PREVENTIVE — correctly no-op; the matrix deliberately used agent-browser, so the concurrency hazard never arose. Prescription was defensible as a guard even though it did not fire. |

No lesson was claimed-but-contradicted; no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The phase's standout behaviour (detecting and correcting a stale mid-spec scaffold assumption) is already fully covered by the intersection of `handoff-runtime-read` and `spec-assumption-verification` — `rsh-6-1` is a textbook application of both, not a novel pattern. Minting a new lesson would duplicate existing coverage.
- **Weight adjustment (optional, low-confidence): consider raising `handoff-runtime-read` if not already at ceiling.** It is already weight 5 (ceiling), so no change is possible — noting only that this phase is a strong additional data point for its value.
- **No deprecations or merges.** All nine prescribed lessons were either genuinely applied or correctly preventive.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`rsh-6-1` has a `task-creation-result.md`. The task author's intent was a verification-sweep adaptation of `generator/general.md` producing two pinned-header tables + a role matrix, with an explicit A5 scope guard (a production code change is a Critical finding).

- **Prompt effectiveness**: HIGH. The generator produced exactly the intended shape — two pinned-header tables, one-row-per-role matrix, checklist with cited artefact+test per category. The three post-review refinements the task author applied pre-dispatch (one-row-per-role table, explicit Contributor provisioning, `read-route-caller` disposition class) all paid off: the matrix is cell-complete, a throwaway Contributor was provisioned/removed, and legitimate read-route callers were correctly filed as `read-route-caller` rather than mis-escalated as the Critical `programmatic-edit_posts-caller` blocker.
- **Prompt issues**: One systemic flaw, not the generator's fault — the prompt's briefing (and this review's scaffold) hard-coded the hero residual as OPEN. The predecessor Phase 5 review closed it between task-creation and dispatch. `handoff-runtime-read` in the prompt is what saved it. See Recommendation 1.
- **Template catalogue usage**: `standard-pipeline.yaml` + adapted `generator/general.md` + adapted `evaluator/prompt.md` + `documentation/deviation.md`. The deviation-documentation template was the right choice — it gave the sweep the latitude to carry the plan-vs-reality finding as a first-class deviation.
- **Validations accuracy**: `[php-test, browser]` was correct and complete; `type-check`/`lint`/`build` correctly stripped as N/A for a no-code-change sweep. The evaluator's Critical-finding scope guard on any production code change is a good fit and was satisfied vacuously (zero code changed).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-6-1 | `templates/base/standard-pipeline.yaml` | Verification-sweep adaptation of `generator/general.md`; evaluator re-pointed from "did the code land" to "is the evidence complete + cited" with a production-code-change Critical guard; Mode-B empty static context (runtime-read list) | Documentation used `deviation.md` (not `standard.md`) to carry the plan-vs-reality finding — appropriate, not a defect |

### Pattern Observations

- **Customisation candidates**: The "verification-sweep adaptation of `generator/general.md`" has now appeared as an ad-hoc customisation in a pre-ship-gate task. If future specs routinely close with a pre-ship verification sweep, a dedicated `generator/verification-sweep.md` variant (pinned-header reconciliation table + checklist + A5/no-code-change scope guard baked in) would remove the per-task re-adaptation. Single occurrence so far — a candidate to watch, not yet actionable (threshold is 2+ tasks).
- **Context removal candidates**: None — Mode-B carried no unused static context files.
- **Optional step candidates**: None.
- **Handoff format candidates**: The two pinned-header tables parsed cleanly downstream (the evaluator reconciled against them without friction). No revision needed.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/review/phase-review.md` § `## Phase-Specific Adaptation` (and, for task authors, `templates/generator/general.md` § the predecessor-output / assumption-baseline guidance).
- **Change**: Add a short directive: when a review or generator scaffold references a known residual/coordination-note carried from a predecessor phase, it must NOT hard-code the expected note **state** (`open` vs `closed`) as a pass/fail assertion. Instead phrase the check as "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token and assess the disposition" — because a predecessor phase's review-fix can close the residual between scaffold authoring and task dispatch.
- **Evidence**: `rsh-6-1` — the task briefing, the generator prompt (`generator/prompt.md:29,115`), the evaluator prompt (`evaluator/prompt.md:48`), and this review's own scaffold (`rsh-6-review/review/prompt.md:30`, `review-fix.md:17`) all hard-coded `COORDINATION-NOTE (open)` and instructed flagging its absence as a finding. The residual had closed at commit `61478561` one commit before dispatch. Only `handoff-runtime-read` prevented a false finding.
- **Rationale**: In phased execution, an interim phase review can resolve a carried item mid-spec; a scaffold that asserts a frozen state manufactures a spurious finding (or, worse, causes a reviewer to demand re-opening an already-fixed surface). Asserting the *token exists and is dispositioned* is state-robust; asserting the *state* is not.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/config/commands.json` § the classic-theme / `browser-testing` section (the wysiwyg-interaction guidance).
- **Change**: Add a named gotcha: after typing a payload into a TinyMCE field's raw "Code" mode via agent-browser, the editor MUST be switched back to "Visual" (forcing `switchEditors.go()` to push raw HTML into the iframe) BEFORE the outer form is submitted, or `tinymce.triggerSave()` silently overwrites the typed raw text with the stale iframe content on save.
- **Evidence**: `rsh-6-1` process-reflection-generator (count 3, cost several silent empty-save cycles) explicitly notes this also bit `rsh-2-2`'s evaluator (which worked around it by writing the hidden `sek_data` field directly). Two independent tasks hit the same trap.
- **Rationale**: A codified gotcha turns a multi-cycle silent failure into a one-line procedure, saving browser-matrix time on every future save-through-the-editor round-trip test.

---

## Phase 6-Specific Analyses

### Five-Part Scanner Checklist Audit (rsh-6-1)

I spot-checked authorization, SQL preparation, and the output-escaping residual against live source; the other two rows I confirmed against cited artefacts + test names present in the green suite.

| Category | Hardening (landed artefact) | Guarding test | Evidence cited? | Verdict |
|---|---|---|---|---|
| Authorization (incl. object-level) | `manageOptionsPermission()` gates the three global-section writes: create (CREATABLE, RestController.php:610), PATCH update (EDITABLE, :718), DELETE (DELETABLE, :765); reads stay `editPostsPermission` — list (:590), resolve (:667), single (:703), usage (:787); free-plugin render-content keeps per-object `edit_post($id)` | `RestControllerTest.php:2557/2583` (create editor-403/admin-200), `:2607/2631` (PATCH), `:2652/2679` (DELETE), `:2705–2771` (reads accept edit_posts) | Yes | PASS — I confirmed each route's method+permission at the register_rest_route callsite (create=CREATABLE→manage_options, update=EDITABLE→manage_options, delete=DELETABLE→manage_options; all reads→edit_posts). Exactly the three writes raised, no read over-gated. |
| Input sanitization | Shared `SectionDataSanitizer::sanitize()` (SectionDataSanitizer.php:123) wired at all 4 write callsites, gated on `!current_user_can('unfiltered_html')`; render stays pass-through (`sek_text()` unchanged) | `PostMetaTest.php:183/202` (top-level + nested-depth strip); `SanitizationWiringTest.php` (8 wiring tests) | Yes | PASS — cited; corroborated live by the Contributor/Author strip evidence in the role matrix. |
| Output escaping | `esc_url()` / `sanitize_hex_color()` at href/src/style-color sites across sage/starterkit/starterkit-classic; hero `<style>` block-padding residual **CLOSED** (see below) | `SectionDataSanitizerTest.php:450/465/484` (block-padding valid-preserved / css-rule-injection-rejected / disallowed-units-rejected) | Yes | PASS — residual carried with disposition + greppable closed-token. |
| SQL preparation (no-regression) | `GlobalSectionsRepository::list()` — `$wpdb->prepare()` with `LIMIT %d` appended last, single table ref (no reopen); `ClipboardRepository` `LIMIT %d` via prepare; content-type sweep uses `get_posts()`/WP_Query (no raw `$wpdb` reopen exposure) | `RestControllerTest.php:656`, `ClipboardRepositoryTest.php:353`, `Migrations/RestEndpointsBoundTest.php` | Yes | PASS — I read `GlobalSectionsRepository::list()` seam; single table reference, prepared, `LIMIT %d` positional-order-safe (`mysql-temporary-table-reopen` hazard-free). |
| Resource limits | `resolve` ids[] capped 100 (>100→400); `value_override` capped 64KB; migrations offset/batch_size inert-when-absent, clamped [1,200]; clipboard + global-sections list LIMITs | `RestControllerTest.php:1148/1172/1212/1239`; `Migrations/RestEndpointsBoundTest.php:115–341` | Yes | PASS — cited artefact + tests per category. |

**Output-escaping residual disposition.** The hero `<style>` block-padding residual is recorded with an explicit disposition and a greppable coordination-note token — but as `(closed: rsh-5-review, from rsh-5-2/phase-5-review M1)`, NOT `(open)`. I independently verified the closure: `SectionDataSanitizer.php` excludes `block-padding` from `PASS_THROUGH_TYPES` (line 80, inline comment at :72–76 pointing to the validator), dispatches to `neutralizeBlockPadding()` at :307–309, and enforces `CSS_DIMENSION_PATTERN` (:93) in the validator at :367–396. `git show --stat 61478561` confirms `SectionDataSanitizer.php` (+75/-4) and `SectionDataSanitizerTest.php` (+53) were that commit's only production changes, landing before `rsh-6-1` began. Per this review's coordination-note carry-forward duty: this residual is **CLOSED**; nothing to re-carry. The stale `(open)` expectation in this review's scaffold (`prompt.md:30`) is a scaffold error, correctly pre-empted by `rsh-6-1` — not a `rsh-6-1` finding.

### Programmatic-Caller Grep Audit (rsh-6-1)

| Check | Result |
|---|---|
| Enumeration inventory-independent? | YES — started from raw `rg 'global-sections'` string sweep (not a suspected-file list), then traced each hit's caller code + two orthogonal seams (dispatch/outbound-REST; WP-CLI/cron/activation) |
| Seams searched (route-path literals + dispatch seams) | `global-sections` literal (371 matches); `rest_do_request|wp_remote_(post|request)|->dispatch\(`; `WP_CLI::add_command|wp_schedule_event|wp_schedule_single_event|register_activation_hook|add_action('cron` |
| Total matches reconciled | 371 (reproduced independently — 371/371); 0 `wp_remote_*` hits repo-wide; the reconciliation table dispositions every class (route-def, react-admin-caller, read-route-caller, test, docs/comment, dead-code) |
| `programmatic-edit_posts-caller` count | **0** (acceptance criterion met; A4 defense-in-depth re-confirmed) |

The two real production write-callers (`RowActions.tsx` DELETE, `global-sections-edit.js` POST/PATCH) both run only on admin screens independently registered at `manage_options` (`AdminPages.php:78`, `:89`) — the PHP menu capability matches the REST `permission_callback` capability, so no orphaned `edit_posts`-level write caller exists. Legitimate `edit_posts` callers all hit the deliberately-unraised READ routes (correctly filed `read-route-caller`). One inaccuracy in the bonus activation-hook seam (L1) does not touch this contract.

### Role-Matrix Regression Audit (rsh-6-1)

`sage` was activated to reach the gated routes and RESTORED to `starterkit` (confirmed by both generator and evaluator via `wp theme list`). Sanitization was tested as Contributor/Author, never Editor (single-site Editor holds `unfiltered_html`, so a strip-test there validates the wrong path). agent-browser throughout; no Playwright.

| Role | Global-section writes | In-editor reads | Sanitization / render | Verdict |
|---|---|---|---|---|
| Contributor (`rsh6-contributor`) | Blocked — real `rest_forbidden` 403 on POST/PATCH/DELETE (app-password REST probe, valid required args supplied); no admin menu | Read tab reachable (matrix-08) — reads deliberately unraised | Fresh LIVE save-through-the-editor: `<script>` wrapper stripped, inert text + legit `<p>` survive, `window.__RSH6_CONTRIB_XSS` undefined. Nested-depth is composite (Author `cp2`, re-verified live) — disclosed | PASS — no regression; composite nested-depth disclosed (see note) |
| Author (`sam-ellery-demo`) | N/A by design (structurally identical to Contributor; admin-menu absence confirmed) | Global Sections tab lists the probe section; live GET → 200 (matrix-06) | Re-verified live on fixture post #29: top-level + nested-depth strip (both XSS globals undefined), CP3 legit rich HTML intact, CF7 `[contact-form-7]` renders a working `<form>` | PASS |
| Editor (`rsh6-editor`) | Blocked — real `rest_forbidden` 403 on all three writes; no admin menu (matrix-07) | Read tab reachable (matrix-07) | Intentionally deferred — Editor holds `unfiltered_html`; strip-test here would validate the trusted-bypass path, not the gate | PASS — correct deferral, not a gap |
| Administrator (`admin`) | Works end-to-end via real admin UI on `sage`: create→`?notice=saved`, edit(PATCH)→saved, delete→row gone/0 DB rows; parallel REST probe 201/PATCH-200/204 (matrix-04, -05) | N/A (strict superset of lower roles) | Re-verified live on fixture post #30: raw `<script>`/`<form>`/styled `<p>` round-trip byte-intact, script executes — correct `unfiltered_html` bypass (matches `the_content`), not a regression (matrix-02) | PASS |

No regressed cell, no editor-only sanitization test, no unrestored theme. The Contributor nested-depth composite (relying on the Author fixture's already-nested `cp2` payload, on the grounds that `SectionDataSanitizer`'s `!current_user_can('unfiltered_html')` gate has no role-specific branching so Contributor and Author exercise byte-identical code) was honestly disclosed in the handoff as composite rather than a literal Contributor-authored nested test. I judge the composite evidence **sufficient**: the sanitizer's code path is provably role-agnostic below the `unfiltered_html` gate, the top-level Contributor strip WAS run live, and the nested case was verified live for a non-admin user (Author). Not a finding.

### Assumption Validation Log Closure Audit

| Row | Status | Handling in rsh-6-1 | Verdict |
|---|---|---|---|
| A3 (save-time-only sanitization acceptable for v1) | Pending | Left `Pending` with explicit rationale (session-015 § AVL Update): role-matrix evidence is indirect support for the save-time boundary, but direct "no migration needed" closure belongs to the full-spec review | OK — defensible documented deferral, not a stale unchanged row; the prompt caps this at Medium and this handling is below that bar |
| A4 (no programmatic caller of raised routes) | Confirmed (Phase 1) | Corroborated by the zero-caller pre-ship grep; no status flip (already Confirmed at Phase 1); optional Outcome-cell "re-confirmed Phase 6" annotation left to reviewer discretion | OK — corroboration noted, no second flip required (matches the prompt's instruction) |
| A1/A2/A5/A6 | Confirmed | No change; no contradiction surfaced | OK |

A5 re-verified by me at the commit level (`ef852ff5` touches zero production `.php`/`.ts`/`.tsx`), consistent with its Confirmed status.

---

## Recommendation: APPROVE

`rsh-6-1`'s pre-ship evidence is sound, inventory-independent, and complete. I independently reproduced the load-bearing enumerations (371/371 `global-sections` matches; 0 `wp_remote_*`; 0 programmatic `edit_posts` callers), spot-checked three of the five checklist categories against live source (authorization gating, SQL preparation, the block-padding closure), and confirmed the role matrix is cell-complete across four roles via agent-browser with correct environment discipline (`sage` activated + restored; sanitization tested as Contributor/Author not Editor). No hardening gap, un-gated route, missed sanitizer callsite, unbounded query, or reachable traversal surfaced — the ship gate is clean.

The phase's defining event — the hero `<style>` block-padding residual being already CLOSED (commit `61478561`) rather than open as the entire Phase-6 scaffold assumed — was detected and corrected exactly as the lesson corpus prescribes (`handoff-runtime-read` + `spec-assumption-verification`), and I verified the closure myself. Per the orchestrator's coordination note and my own live-source check, `rsh-6-1` is correct to emit `(closed)` and I do not flag it for the absent `(open)` token; the stale expectation is this review scaffold's error, addressed as Section 3 Recommendation 1.

The only findings are two non-blocking Low documentation-accuracy nits (L1: activation-hook bonus-seam undercount, already caught by the evaluator and security-irrelevant; L2: "52-row" table mislabel). Neither affects the security conclusion nor warrants a review-fix cycle; both can be swept into a future touch. A5 intact (zero production code changed). Both PHPUnit suites green. No open coordination notes remain to carry forward.

APPROVE.
