# Session 16 — rsh-6-review Documentation Step (Phase 6 Review)

## Summary

Phase 6 review documentation completed with the phase verdict **APPROVED**. The review step found no Critical, High, or Medium severity findings; two Low-severity documentation accuracy issues (activation-hook undercount in generator report, "52-row" vs. "21-row" table count mislabel) were flagged by the reviewer and both were corrected by the review-fix step. The human decision directed "fix all" on code findings (scope: L1 + L2 documentation corrections), approved lesson recommendations (none recommended), and approved both template catalogue recommendations (one Rec 1 on coordination-note scaffolding language, one Rec 2 on TinyMCE Code→Visual resync gotcha). Review-fix applied all four edits (two documentation accuracy corrections to rsh-6-1 handoffs, two template directives to phase-review.md + general.md, one commands.json entry). Phase 6 is now clean and all prerequisites for the Phase 999 full-spec review have been met.

## Review Findings

**Severity Distribution**: Zero Critical, Zero High, Zero Medium, Two Low.

- **L1 — activation-hook undercount** (generator-result-1.md:32): The generator report stated "only two `register_activation_hook` calls exist (`UsageTable::install`, `GlobalSectionsTable::install`)". A third call exists at `site/web/app/plugins/section-editor-kit/section-editor-kit.php:103` → `[\SEK\PreviewController::class, 'onActivation']`, which registers a preview rewrite rule and `ClipboardTable::install()`. The finding is security-irrelevant to the global-sections REST surface (and noted explicitly in the disposition as no-op for this contract). The zero-programmatic-caller conclusion is unaffected. **Status**: Fixed via documentation accuracy correction in rsh-6-1 handoff.

- **L2 — "52-row reconciliation table" mislabel** (documentation-result-1.md:5,30): The prose describes a grep disposition table as "52 rows"; the actual table in generator-result-1.md § Step 1 has 21 rows (within the human-reviewer's ~19–21 estimate band). Three prose occurrences corrected to "21-row" across summary, key-findings, and lessons-applied sections. **Status**: Fixed via documentation accuracy correction in rsh-6-1 handoff.

Neither Low carries forward to future phases; both were pure documentation accuracy issues with no load-bearing security scope.

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES ("fix all"). The human approved both L1 + L2 documentation-accuracy corrections for remediation. BLOCK not invoked; no task marked failed. No production code involved (A5 remains intact per git `show --name-only` verification).

**Decision 2 — Lessons**: APPROVE (no new lessons recommended). Standout behaviour (the `handoff-runtime-read` lesson catching the stale coordination-note assumption, the `spec-assumption-verification` lesson guiding live-source verification) is already covered by the existing lesson suite; no weight changes possible, `handoff-runtime-read` already at ceiling 5; no deprecations/merges. Nothing to apply to `lessons/index.yaml`.

**Decision 3 — Template Catalogue**: APPROVE BOTH.
- **Rec 1 (high)** — `templates/review/phase-review.md` + `templates/generator/general.md`: Add a directive that review/generator scaffolds referencing a carried coordination-note residual must NOT hard-code the expected note state (`open`/`closed`) as a pass/fail assertion. Instead phrase checks as "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token and assess the disposition." The rsh-6-1 / commit `61478561` case is the concrete evidence: the hero residual was CLOSED by Phase 5 review but the Phase 6 scaffold incorrectly expected it open.
- **Rec 2 (medium)** — `.context/praxis/config/commands.json`: Add a `browser-testing.wysiwyg-code-visual-resync` entry documenting the TinyMCE Code→Visual resync gotcha (bit rsh-6-1 + rsh-2-2): after typing into a field's raw "Code" mode via agent-browser, you MUST switch back to "Visual" (forcing `switchEditors.go()`) before submitting the outer form, or `tinymce.triggerSave()` silently overwrites the raw HTML with stale iframe content on save. The note carries the `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` strict-mode scoping tip and the direct-field-write alternative.

## Remediation Applied

Review-fix scope ran per the human decision; all four edits applied before the documentation step.

**L1 — activation-hook undercount corrected** (rsh-6-1 generator-result-1.md:32): Acknowledged the third `register_activation_hook` at `PreviewController::onActivation`, noted it registers a preview rule + clipboard table, documented security-irrelevance to global-sections REST, confirmed all three are no-op for the programmatic-caller contract. The zero-caller conclusion holds unchanged.

**L2 — "52-row reconciliation table" mislabel corrected** (rsh-6-1 documentation-result-1.md:5,30,83): Corrected three prose occurrences from "52" to "21". The actual disposition table at generator-result-1.md § Step 1 spans 21 rows (lines 37–57). Left untouched: the proposed commit-message block in the handoff (lines ~97–107), which is preserved to match the already-committed rsh-6-1 commit message (historical record).

**Rec 1 — coordination-note scaffolding language** (templates/review/phase-review.md, templates/generator/general.md): Added bolded directives within the "Open coordination-note sweep" section step 9 (phase-review.md) and "Predecessor Handoff Runtime Read" § (general.md). The directive bans hard-coding expected note state and prescribes the state-robust phrasing "confirm the residual is dispositioned with a greppable `COORDINATION-NOTE (open|closed: ...)` token, then assess the disposition," with the rsh-6-1 / commit `61478561` origin as evidence. The general.md companion note tells the generator to treat a prompt-asserted note state as advisory (like a line number), verify against live source, emit the token in the state live source supports, and document any correction.

**Rec 2 — TinyMCE Code→Visual resync gotcha** (`.context/praxis/config/commands.json`): Added `browser-testing.wysiwyg-code-visual-resync` entry. States that after typing into a field's raw "Code" mode via agent-browser, you MUST switch back to "Visual" (forcing `switchEditors.go()`) before submitting the outer form, or `tinymce.triggerSave()` silently overwrites typed raw HTML with stale iframe content on save. Notes the rsh-6-1 + rsh-2-2 recurrence, carries the `snapshot -s '#wp-wysiwyg-{editor-id}-wrap'` strict-mode-match scoping tip, names the write-the-hidden-sek_data-field-directly alternative. JSON re-validated (parses cleanly).

## Deferrals

No findings deferred. Both L1 + L2 were documentation issues with zero production-code scope; L1 carry-forward to future phases is unnecessary (security-irrelevant to REST surface, explicitly dispositioned; the role matrix and grep already confirmed the zero-caller gate). No follow-on tasks created.

## Follow-on Tasks

None. The four edits from the template catalogue (Rec 1 + Rec 2) are proactive catalogue enhancements for future phase tasks, not blockers for this spec.

## Lessons Applied

None. The review-fix step cited `handoff-runtime-read` and `spec-assumption-verification` as standout performers (they caught the stale scaffold's coordination-note assumption) but these are existing lessons in the spec's lesson suite, not new recommendations. No new lessons to apply or update; no `lessons/index.yaml` edits made.

## Validation

**No test re-run required.** The review-fix scope touches zero production `.php`/`.ts`/`.tsx`/`.js` and zero test files. All four edits are documentation/template/config-metadata (rsh-6-1 handoff `.md` evidence files, two template `.md` files, one commands.json config). Both PHPUnit suites' outcomes deterministically unchanged from the phase-boundary green baseline (free 665/3296/1-skipped; premium 313/1647). No bundle rebuild applies. A5 remains intact (`git show --name-only ef852ff5` confirms zero `.ts`/`.tsx` touched by rsh-6-1 commit).

## Coordination-Note Sweep

No open coordination notes remain to carry forward. The review confirmed that the hero `<style>` block-padding residual was already CLOSED by commit `61478561` (Phase 5 review's "fix all" override, the commit immediately before rsh-6-1 began). The `SectionDataSanitizer.php` change (+75/-4 in commit `61478561`) excludes `block-padding` from `PASS_THROUGH_TYPES` and dispatches to `neutralizeBlockPadding()` (:307-309) with CSS_DIMENSION_PATTERN validation (:93, :367-396). rsh-6-1 correctly emitted `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)`. Only descriptive prose references to coordination notes remain in scaffold/instruction files (review prompts, generator/evaluator descriptions); no open register tokens in production code or handoffs.

## Assumption Validation Log

**A3** (Save-time-only sanitization acceptable for v1): Left `Pending` with a documented deferral rationale (Phase 5 review documentation correctly noted that closure belongs to the full-spec review, as an equally valid A3 confirmation point). The deferral is defensible; no row update made here. The full-spec review will confirm A3 at its own completion boundary.

**A4** (No programmatic caller of the raised routes): Corroborated. rsh-6-1's inventory-independent programmatic-caller grep reproduced independently by the reviewer confirmed `programmatic-edit_posts-caller` count = 0 (acceptance criterion met). A4 is re-confirmed, no row update needed.

**A1/A2/A5/A6**: All Confirmed across their respective phases. No updates in this review cycle.

## Phase Boundary

Phase 6 is now complete and clean. All prerequisites (rsh-1-review through rsh-5-review all `passed`) have been met. Current-phase remains 6. Next pending task by priority: `rsh-review-full` (Phase 999 full-spec review), which depends on all six phase reviews. The five-part checklist, programmatic-caller grep, role-matrix agent-browser run, and both PHPUnit suites all passed. The ship gate is clean.

## Re-review Recommendation

Re-review NOT required. None of the four edits touched the load-bearing grep/checklist/role-matrix evidence or escalated a hardening finding. The security conclusion is unchanged; the ship gate stays clean; the original review's APPROVE recommendation stands on the corrected artefacts. The next phase boundary opens with `rsh-review-full`.
