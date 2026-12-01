# Code Review: sek-brand-application - Phase 1: Rename ledger (Re-Review, iteration 3)

## Summary

This is the third-iteration re-review (verification pass) of the rename ledger, verifying review-fix iteration 2 (`review-fix-result-2.md`). That review-fix remediated the re-review-2 residual M1 — three approved undispositioned `wce` forms — and, executing the human-decision's mandate to "re-run the full inventory-independent distinct-token enumeration to confirm the ledger is dry," proactively dispositioned **two further same-class forms** its FULL enumeration surfaced (`wce:*` postMessage protocol and `WCE_PM_CAPTURE`), flagging both for explicit ratification. Five new rename rows were added; the ledger now claims 122 rename rows (91 / 28 / 3).

My independent verification confirms the remediation is accurate and complete on everything it was asked to do:

- **All five new rows verify against live source** at their cited lines (see Validation Results). The three approved rows are correct; the two beyond-scope rows are correct.
- **The two beyond-scope dispositions are RATIFIED.** `wce:update`/`wce:status`/`wce:scroll` is a genuine production cross-iframe message protocol whose omission would be a silent-break HIGH-class miss — dispositioning it (rather than deferring) was the right call, not gold-plating. `WCE_PM_CAPTURE` is a genuine e2e instrumentation sibling of already-rowed forms. Both are correctly rowed (kind/boundary/assignment) and correctly dispositioned.
- **Counts reconcile exactly**: `rg -c` gives sba-2-1=91, sba-2-2=28, sba-2-3=3 → 122 rename rows, + 1 `pending | none` = 123. Zero `OPEN` new_form rows. The atomic-group extension (`wce-global-sections-edit-form` → PHP↔JS pairs) is correct; the `wce:*` protocol's atomicity is documented in-row (JS↔iframe, not PHP↔JS) rather than in that group — the right placement.
- **No-rename discipline held**: `git status` shows nothing outside `.context/`.

My own full enumeration **reproduces iter-5's numbers exactly** (668 included files → 226 distinct `wce` tokens, 7 `wpce` tokens, colon-inclusive forms all accounted, `wpce[:.]` = 0). At the distinct-token level the ledger is dry. Going one level deeper — per-occurrence, since `rg -oi | sort -u` collapses distinct KINDS that share a token string — surfaces exactly one genuinely-undispositioned distinct form (`wce-section`, an **inert, unstyled, unselected** CSS class in a theme test-fixture block) plus a wording gap in the consolidated test-var row (a few CLI/vitest temp-dir prefixes fall outside its literal "both plugins' tests/ trees" scope). Both are mechanical, zero-external-contract, and **fully forced-to-rename by Phase 2's zero-grep gate regardless of a row** — materiality has dropped from the iter-2 residuals (which included a silent-break php-js pair) to purely cosmetic. This is a **Low** finding, logged as an awareness note; it does not, on its own, warrant a fourth review-fix cycle. Recommendation: **APPROVE** (with the residual logged); the trivial-fix alternative is presented for the human gate.

## Re-Review Status

### Previous Findings Verification

| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| re-review-2 M1 #1: `wce-global-sections-edit-form` php-js DOM-id pair undispositioned | Medium (approved "fix") | RESOLVED | Rowed (ledger line 94), kind `class`/boundary `php-js`/sba-2-1. Live-verified: `AdminPages.php:401` echoes `<form id="wce-global-sections-edit-form">` ↔ `admin/global-sections-edit.js:4` `getElementById(...)` ↔ `tests/AdminPagesTest.php:315,317` asserts it. Added to the PHP↔JS pairs atomic-change group (line 219). |
| re-review-2 M1 #2: `__wcePreviewCleanup`/`wceWindow`/`WceWindow` production window augmentation undispositioned | Medium (approved "fix") | RESOLVED | Rowed (line 101), boundary `none`/sba-2-1. Live-verified: `src/preview/preview.ts:38` (`interface WceWindow`), `:39` (`__wcePreviewCleanup?`), `:44` (`wceWindow` cast), `:45-47,242` (assign/read/clear). |
| re-review-2 M1 #3: `wce_env_path` e2e mu-plugin PHP local undispositioned | Medium (approved "fix") | RESOLVED | Rowed (line 103), boundary `none`/sba-2-2. Live-verified: `tests/e2e/mu-plugin/wce-e2e-fixtures.php:13` (`$wce_env_path = getenv(...)`), `:14` (consumed in the `WCE_E2E_FIXTURES_DIR` define). |

### Beyond-Scope Dispositions — Ratification (the review-fix's own request)

| Row | Verdict | Assessment |
|---|---|---|
| `wce:update` / `wce:status` / `wce:scroll` live-preview postMessage protocol (line 102) | **RATIFIED — correctly rowed AND correctly dispositioned** | Live-verified: union literals `types.ts:9,15,20`; emit/guard/case sites `preview.ts:63,210,213,216`; parent send/listen `usePreview.ts:57,173`; `App.tsx:124`. This is a genuine **production** cross-iframe protocol behind a `startsWith('wce:')` guard; a partial rename silently breaks live preview with no compile-time signal, and it is **invisible to the canonical `wce[a-zA-Z_-]*` enumeration** (the `:` delimiter is outside the char class) — only a colon-inclusive sweep surfaces it. Dispositioning it rather than deferring was **correct and important**, not over-reach: this was the highest-stakes form the full enumeration surfaced. Boundary `none` but ATOMIC (documented in-row, JS↔iframe within one bundle), sba-2-1. The row's note on `wce:ready`/`wce:error` being `usePreview.test.ts` `it()`-description prose (verified: lines 106/216/250) that carries the prefix and renames with it is accurate. |
| `WCE_PM_CAPTURE` Playwright postMessage-capture log tag (line 85) | **RATIFIED — correctly rowed AND correctly dispositioned** | Live-verified: `spot-check-live-preview-fragment-update.spec.ts:154,217,350` and `kitchen-sink.spec.ts:330,370,435` (`console.log('[WCE_PM_CAPTURE]', …)`, `startsWith('[WCE_PM_CAPTURE]')`, `/\[WCE_PM_CAPTURE\] wce:/`). Sibling of the already-rowed `__wceCapturedPostMessages__`/`__wcePatchedPostMessage__` e2e instrumentation, same two files; boundary `none`/sba-2-2. Present in the canonical enumeration (as `wce_pm_capture`) but overlooked by the iter-2 reconcile. Lower stakes than the protocol but a genuine form; dispositioning it keeps the ledger honestly dry. |

Both beyond-scope additions were the right call. The review-fix correctly (a) flagged them as beyond the human's literally-named three, (b) explained the disposition rationale, and (c) requested ratification rather than burying them.

### New Issues from Remediation

No regressions. The five added rows are internally consistent (assignments, boundaries, atomic-group membership); no existing row was damaged; the summary/sweep-record/changelog were updated coherently. The one new observation is not a regression but a residual instance of the token-collapse blind spot the reconcile method carries — see L1.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.../rename-ledger.md` | +5 rows (117→122), PHP↔JS group +1 member, summary/sweep-record/changelog updates | PASS — remediation accurate; one inert-cosmetic residual (L1) remains, backstopped |
| `.../progress/index.yaml` + `session-003.md` | +session-003 (review-fix, iter 2) | PASS |
| `.../tasks/sba-1-review/handoffs/*` | review-fix-result-2 / human-decision-result-2 / review-result handoffs | PASS — audit trail |

All changed paths are under `.context/`; no source/config/test/docker/docs file touched (scope check PASS).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only phase; no code changed |
| Lint | N/A | markdown-only phase; no code changed |
| Tests | N/A | markdown-only phase; no code changed |
| Build | N/A | markdown-only phase; no code changed |
| Scope check (working tree vs `1b43c615`) | PASS | `git status --porcelain` shows nothing outside `.context/` — no-rename discipline held |
| Row-count reconcile | PASS | `rg -c '\| pending \| sba-2-1 \|'`=91, sba-2-2=28, sba-2-3=3 → 122 rename rows; + `pending \| none`=1 → 123 total. Zero `\| OPEN \|` new_form rows. Matches the Task-assignment summary. |
| New-row live-verification (all 5) | PASS | `wce-global-sections-edit-form` (AdminPages.php:401 ↔ global-sections-edit.js:4 ↔ AdminPagesTest.php:315,317); preview.ts window-aug (38-47,242); `wce_env_path` (wce-e2e-fixtures.php:13-14); `wce:*` protocol (types.ts:9,15,20 / preview.ts:63,210,213,216 / usePreview.ts:57,173 / App.tsx:124); `WCE_PM_CAPTURE` (two spec files, 3 sites each) — all reproduce exactly |
| Full inventory-independent enumeration (this reviewer) | PASS (token-level) | 668 included files; **226 distinct `wce` tokens**, **7 `wpce`**, colon-inclusive `wce` all accounted (`wce:update/status/scroll` rowed; `wce.js`/`wce.yml` rowed; `wce:ready`/`wce:error`/`wce:/` = protocol prose/matchers), `wpce[:.]` = 0 — reproduces iter-5 exactly |
| Per-occurrence dryness (beyond token collapse) | WARN | One distinct undispositioned form surfaces (`wce-section` inert CSS class) + a consolidated-row wording gap (CLI/vitest temp prefixes) — both inert/mechanical/zero-grep-backstopped; see L1 |

## What's Good

- **The `wce:*` protocol catch is the highlight.** Faced with a "confirm the ledger is dry" mandate, the review-fix ran a genuinely colon-inclusive sweep and found a production cross-iframe protocol that the canonical char-class enumeration structurally cannot see. That is exactly the enumerate-then-reconcile discipline working as intended, and dispositioning it (atomic, sba-2-1) prevented a silent live-preview break in Phase 2. It also honestly documented *why* the canonical sweep missed it.
- **Every one of the five rows is accurate, not merely present.** I independently reproduced each row's cited locations against live source; all match.
- **Intellectual honesty on the two beyond-scope forms** — flagged as beyond the human's named three, rationale given, ratification explicitly requested rather than silently folded in. This is the right way to widen scope mid-remediation.
- **Counts, atomic-group membership, changelog, and sweep-record all updated coherently** — the bookkeeping is trustworthy, and the `wce:*` atomicity was correctly documented in-row (JS↔iframe) rather than mis-filed into the PHP↔JS group.
- **No-rename discipline held again** — working tree is `.context/`-only across the review-fix session.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The re-review-2 residual M1 (Medium) is fully RESOLVED; the two beyond-scope forms are ratified. No new high-severity issue.

### Medium (M)

None. (The residual below is graded Low, not Medium, because — unlike the iter-2 residuals which included a silent-break php-js pair — every remaining form is inert/mechanical, carries no external contract, and is force-renamed by the zero-grep gate regardless of a row.)

### Low (L)

**L1 — The distinct-token reconcile is token-level dry, but a per-occurrence pass surfaces one inert undispositioned form and a consolidated-row wording gap.** The reconcile method (`rg -oi 'wce[a-zA-Z_-]*' | sort -u`, reconcile each distinct token to a disposition) collapses distinct *kinds* that share a token string; a token that maps to one row can have other occurrences (different kind, different file) not covered by that row. Two instances survive iter-5's reconcile:

| Residual | Where (verified live) | Nature / gap | Risk |
|---|---|---|---|
| `wce-section` (standalone CSS class) | `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php:1` — `<div class="wce-section mass-migration-test">` | The distinct token `wce-section` reconciles to the `wce-section.blade.php` *filename* row (the `@include('partials.wce-section', …)` occurrences), but this is a separate **CSS class** occurrence in a different file. Verified **inert**: no `.wce-section` selector and no JS `querySelector`/`getElementsByClassName('wce-section')` anywhere (0 hits) — unstyled, unselected decorative markup on a theme e2e-fixture block. Theme scope → sba-2-1, same task/commit as the blade-partial renames. | Very low — cosmetic; mechanical `wce`→`sek` yields `sek-section`; no consumer, no atomic partner. Zero-grep forces the rename regardless. |
| CLI/vitest temp-dir prefixes: `wce-dir-` (`cli/tests/lib/sections.test.js`), `wce-edit-type-` (`cli/tests/commands/edit-type.test.js`), `wce-test-` (`vite-plugins/feature-flags.test.ts`) | `mkdtemp`/`os.tmpdir()` prefix strings in CLI + build-tooling test files | The consolidated PHPUnit test-var row (line 71) is scoped "within both plugins' `tests/` trees" and even names `wce-add-section-`/`wce-add-type-` (which actually live in `cli/tests/`), but its literal scope excludes CLI/vitest test trees. These prefixes are clearly within the row's stated *catch-all intent* ("mechanical find-replace is safe for all of them") but outside its literal wording. | Negligible — ephemeral runtime temp-dir name prefixes, zero external contract, mechanical. Zero-grep forces rename. |

Fix (additive, trivial): add a `wce-section` `class`/`none`/sba-2-1 row (or a note on the `wce-section.blade.php` row that the token also appears as a CSS class in `mass-migration-test.blade.php`), and broaden the consolidated test-var row's scope clause to read "both plugins' `tests/` trees **plus the repo-root `cli/tests/`, `tests/e2e/`, and `vite-plugins`/`src` test files**." Then re-run the enumerate-then-reconcile sweep.

Proportionality note: this is Low, not Medium, and does not on its own compel a fourth cycle. The iter-2 residuals were escalated to Medium because one (`wce-global-sections-edit-form`) was a cross-boundary silent-break. Nothing here is uncovered-AND-silent-break: `wce-section` is inert, the temp prefixes are ephemeral, and Phase 2's zero-grep gate *forces* both to be renamed to reach zero — so a missing row poses no incremental risk over the backstop. Logging these as awareness notes to sba-2-1 (theme block) and sba-2-2 (CLI) is a defensible close.

### Process Observations

#### Common Friction Points

Single implementation task (`sba-1-1`) plus three review-fix sessions; no cross-task friction. The one systemic observation persists across all three review iterations: **distinct-token reconcile has an inherent floor.** Each iteration the sweep declares "dry," and each next reviewer's deeper look finds one more form of steadily-diminishing materiality (iter-1: a systematic class; iter-2: three genuine forms incl. a silent-break pair; iter-3: one inert cosmetic class). The root cause is stable — `sort -u` on a char-class token stream cannot distinguish "token covered by row X (kind A, file P)" from "same token also occurs as kind B in file Q." The truly-dry certification needs a per-occurrence (or per-file-per-kind) pass for any token whose row's `locations_sample` does not enumerate all of that token's occurrence files.

#### Effective Patterns

- **Colon-inclusive sweeping caught a production protocol the canonical char class cannot see.** This is the single most valuable move in the review-fix and should be preserved as a named step: for any completeness-contract enumeration, run a delimiter-inclusive pass (`stem[:.]…`) alongside the canonical `stem[a-zA-Z_-]*` pass, because message-protocol prefixes and dotted filenames live outside the identifier char class.
- **Flag-then-ratify for mid-remediation scope widening** — the review-fix widened scope beyond the human's named three, but surfaced it explicitly for ratification. Correct pattern; preserve it.

#### Prompt Improvement Recommendations

- The Phase E / audit.md reconcile step already prescribes reconcile-against-the-full-enumeration (the iter-2 sharpening). One further clause would close L1's mode: **for each distinct token whose disposition is a single row, confirm that row's `locations_sample` (or note) covers every FILE the token occurs in; where a token appears in files of more than one kind/scope, each needs its own disposition.** Apply only if a future completeness-contract task recurs — do not churn the just-added templates now.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`sba-1-1` prescribed `spec-assumption-verification` (weight 3); the iter-2 review-fix session (`session-003`) records `lessons_applied: [enumerate-then-reconcile-for-completeness-contracts, spec-assumption-verification]`.

- **`spec-assumption-verification`**: applied genuinely — all five new rows were live-grep verified before recording, and I independently re-confirmed each. Confirmed effective. No weight change.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 2): applied well this round — the FULL git-ls-files-driven enumeration (not family-seeded) is exactly what the lesson prescribes, and it is what caught `wce:*` and `WCE_PM_CAPTURE` (both missed by the iter-2 family/reconcile). L1 is not a flaw in the lesson but the next layer down (token-collapse vs per-occurrence), which the lesson's "reconciled row-by-row" already implies but does not spell out at the occurrence level. The lesson as written stands.

### Suggested Actions

- **No new lessons.** L1 is the same completeness-contract pattern one level finer; it is captured by the existing lesson plus the Section 3 template sharpening. No new lesson is warranted.
- **No weight changes.** `enumerate-then-reconcile-for-completeness-contracts` at weight 2 is now demonstrated across three iterations catching progressively-finer residuals; it is earning its keep, but a single spec's repeated application is not yet grounds to raise it — leave at 2 and revisit if it prevents a miss in a second, unrelated spec.
- **No summary rewrites, deprecations, or merges.** The lesson remains correctly distinguished from `spec-assumption-verification`.

The human-decision (`human-decision-result-2.md`) explicitly closed lesson scope for this round ("No lesson recommendations in the re-review — proceeding"). Nothing here reopens it.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

The review-fix step carries no `task-creation-result.md` of its own; the assessment carries forward from the first review, whose Section 3 diagnosis (the completeness gap was a missing acceptance step, not a wrong template selection) the three review-fix iterations have now borne out. The two approved template changes (evaluator Phase E, generator `audit.md` reconcile-companion) install that step; iter-5 exercised it and it worked (it drove the FULL enumeration that caught the beyond-scope forms).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| sba-1-1 (review-fix iter-2) | inline review-fix (markdown-only surface) | none new | Applied inline; no pipeline re-run — appropriate for a five-row additive markdown edit |

### Pattern Observations

Single-task phase; the one recurring pattern is the completeness-contract verification shape, now codified in templates.

- **Customisation candidates**: none (no template needed customisation across 2+ tasks).
- **Context removal candidates**: none.
- **Optional step candidates**: none.
- **Handoff format candidates**: the review-fix → re-review handoff format worked well — `review-fix-result-2.md`'s explicit "beyond the named three — flagged for ratification" section made the ratification target unambiguous. Preserve.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` (Phase E) and `templates/generator/audit.md` (reconcile-companion).
- **Change**: Two clauses. (a) Add a **delimiter-inclusive** enumeration pass (`stem[:.]…`) alongside the canonical `stem[a-zA-Z_-]*` pass — the char class misses colon-joined protocol prefixes and dotted filenames (this round's `wce:*` protocol was invisible to the canonical pass). (b) Add a **per-occurrence** clause: for any token whose disposition is a single row, confirm that row covers every file the token occurs in; a token appearing as multiple kinds/scopes needs a disposition per kind (this round's `wce-section` CSS class collapsed onto a filename row).
- **Evidence**: iter-5 (this chain) — the colon sweep caught `wce:*` (a production silent-break protocol); the per-occurrence gap left `wce-section` (inert CSS class) and CLI/vitest temp prefixes technically undispositioned after a token-level "dry" claim.
- **Rationale**: closes both residual modes with clauses, not new templates — apply only when a future completeness-contract task recurs; do not churn the templates now.

---

## Phase 1-Specific Analyses

### Appendix 1 — Independent completeness re-sweep (verification)

Reproduced the iter-5 method exactly: built the included-path set with `git ls-files | rg -v '<ledger exclusions>'` → **668 files**; `rg -oiI 'wce[a-zA-Z_-]*' … | tr A-Z a-z | sort -u` → **226 distinct tokens** (matches iter-5); `wpce` → **7** (`wpce`, `wpce-core`, `wpce-free`, `wpce-premium`, `wpce_pro`, `wpce_text_value`, `wpce_text_value_filter` — all rowed); colon-inclusive `wce[:.]` → `wce:update/status/scroll` (rowed), `wce.js`/`wce.yml` (rowed filenames), `wce:ready`/`wce:error` (protocol prose), `wce:/` (e2e matchers); `wpce[:.]` → **0**.

- **`wpce` stratum — clean.** All 7 tokens dispositioned.
- **`cf-` stratum — clean** (unchanged from iter-2; not re-swept in depth as no `cf-` rows changed this round). `cf-section-editor` complex rowed, `cf-turnstile` keep-forever, `cf-analysis`/`cf-nqry` documented false positives.
- **`wce` stratum — token-level dry.** All 226 tokens map to a row, the consolidated PHPUnit test-var/method-name/temp-prefix tail, the Lockfile note (`wcefhra`/`wceok` confirmed live in `package-lock.json` + `sage/package-lock.json`), the generated-`wce.js`-bundle note, a verified-absent placeholder, or a keep-forever/scope-boundary entry. The five iter-5 additions all verify live.
- **Per-occurrence residue (L1)**: `wce-section` CSS class (`mass-migration-test.blade.php`, inert) and CLI/vitest temp prefixes (`wce-dir-`, `wce-edit-type-`, `wce-test-`) outside the consolidated row's literal scope. Both mechanical, backstopped.

Verdict: the three approved residuals and the two beyond-scope forms are resolved and accurate; the ledger is token-level dry; one inert per-occurrence residual (Low) remains.

### Appendix 2 — Atomic-change-group audit (delta verification)

The PHP↔JS pairs group (line 219) was correctly extended: `wce-global-sections-edit-form` added as a genuine member (PHP `<form id>` echo ↔ plain-JS `getElementById` on submit ↔ PHP test assertion, all sba-2-1, same commit). Verified against source. The `wce:*` protocol is atomic too but JS↔iframe within one bundle, not PHP↔JS — correctly documented in-row rather than added to this group. Handshake and three-layer env-var groups unchanged from prior PASS, undisturbed. **PASS.**

### Appendix 3 — Task-assignment sanity (delta verification)

Each of the five new rows carries exactly one `assigned_task` (3 → sba-2-1: form DOM-id, window aug, `wce:*` protocol; 2 → sba-2-2: `wce_env_path` e2e local, `WCE_PM_CAPTURE` e2e tag). Assignments match Phase-2 boundaries (runtime identity → sba-2-1; e2e infra → sba-2-2). Row-count reconcile: 91 + 28 + 3 = 122, matching the summary; + 1 `pending | none` = 123 total pending. `OPEN` new_form rows = 0. **PASS.**

### Appendix 4 — Beyond-scope ratification (see Re-Review Status table)

Both `wce:*` and `WCE_PM_CAPTURE` verified live, correctly rowed, correctly dispositioned. **RATIFIED.** The `wce:*` disposition was materially important (production silent-break); `WCE_PM_CAPTURE` is a genuine e2e sibling. Neither should be reverted.

### Appendix 5 — Count / bookkeeping verification

Task-assignment summary (117→122, sba-2-1 88→91, sba-2-2 26→28, sba-2-3 3), Sweep Record (iter-5 full canonical reconcile + colon-inclusive rows), and frontmatter changelog (iter-5 entry) all present and internally consistent with the row set. `session-003.md` present and registered (`total_sessions: 3`). **PASS.**

---

## Recommendation: APPROVE

The review-fix did exactly what the human gate asked and did it accurately. All three approved residual forms are RESOLVED and live-verified; the two beyond-scope forms it proactively surfaced are RATIFIED — the `wce:*` postMessage-protocol catch in particular prevented a production silent-break that the canonical enumeration structurally could not see, so dispositioning it was the right call, not over-reach. Counts reconcile exactly (122 = 91/28/3, zero OPEN), the atomic group is correctly extended, the bookkeeping is coherent, and the no-rename discipline held. My independent full enumeration reproduces iter-5's numbers and the ledger is dry at the distinct-token level across all three strata.

The single remaining residual (L1) is one inert, unstyled, unselected CSS class (`wce-section` in a theme e2e-fixture block) plus a wording gap covering a few CLI/vitest temp-dir prefixes — all mechanical, zero-external-contract, and **force-renamed by Phase 2's zero-grep gate whether or not a row exists**, so a missing row poses no incremental risk over the backstop. Materiality has fallen decisively from the iter-2 residuals (which included a cross-boundary silent-break pair) to purely cosmetic. Escalating a fourth review-fix cycle for it has poor cost/benefit.

Because this task is a human-review gate (`requires_human_review: true`), the final call is the human's. Two defensible paths, in order of my recommendation:

1. **APPROVE, logging L1 as awareness notes** to sba-2-1 (rename the `wce-section` class in `mass-migration-test.blade.php` with the other theme blade renames) and sba-2-2 (the CLI/vitest temp prefixes travel with those files) — the zero-grep gate enforces both. Phase 2 (sba-2-1/2-2/2-3) is unblocked. **This is my recommendation.**
2. **One final micro-fix**: add a `wce-section` CSS-class row + broaden the consolidated test-var row's scope wording, then a trivial confirming re-review. Intellectually cleanest for the exhaustiveness contract, but for a single inert class and a wording nit.

Either is sound; the residual is real and reproducible but has crossed the threshold from "material distinct form" to "inert, backstopped tail."
