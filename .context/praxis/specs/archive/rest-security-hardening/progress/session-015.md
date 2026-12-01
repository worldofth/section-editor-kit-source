# Session 015 - 2026-09-29T00:00:00Z DEVIATION SESSION

## Task: rsh-6-1 - Pre-ship grep for programmatic callers + five-part checklist walk + end-to-end role matrix
**Status**: passed
**Complexity**: 2hr (estimate met)

## What was done

The documentation step recorded the generator and evaluator results for the Phase 6 pre-ship verification sweep. No production hardening code was added or modified (A5 confirmed intact) — this task verified and documented the cumulative Phase 1–5 diff against three evidence contracts: (1) an inventory-independent grep proving no in-codebase programmatic caller invokes the three raised global-section writes at `edit_posts`; (2) a five-part scanner-checklist walk citing a landed artefact + guarding test per CVE category; (3) a live agent-browser end-to-end role matrix (Contributor / Author / Editor / Administrator) confirming no legitimate caller regressed.

Both PHPUnit suites ran green (free: 665 tests / 3296 assertions / 1 skipped; premium: 313 tests / 1647 assertions; exit 0). The generator independently ran the full agent-browser role matrix from the main thread (not delegated), provisioning throwaway users and cleanup to validate the endpoint capability boundaries across four roles. The evaluator independently re-ran the grep completeness contract (371 matches, 0 outbound calls) and re-verified the role-matrix load-bearing cells (Contributor/Editor 403 on raised writes, Administrator succeeds, reads stay at edit_posts for all non-admin roles).

Coordination notes: one, recording the hero `<style>` block-padding residual's disposition as closed (recorded below).

## Deviations from Plan

**Expected approach:**
The task briefing describes the hero `<style>` block-padding residual as an open, unfixed follow-up. The pre-authored `rsh-6-review/review/prompt.md` scaffold instructs the future reviewer to confirm a `COORDINATION-NOTE (open)` token. Both documents assume the residual was deferred from Phase 5 to Phase 6.

**Reality required:**
Live-source verification (independently confirmed against SectionDataSanitizer.php and its test file) shows the residual was **closed one commit before this task started** — commit 61478561 (`[rsh-5-review]: chore - Mark Phase 5 review passed, record session-014`), the immediate parent of this repo's HEAD when rsh-6-1 was dispatched. The Phase 5 review's own "fix all" human override moved `block-padding` out of `PASS_THROUGH_TYPES` and added the `neutralizeBlockPadding()` validator + whitelist at lines 307-309, 367-385 of SectionDataSanitizer.php, guarded by three passing tests (SectionDataSanitizerTest.php lines 450, 465, 484).

**Why the deviation:**
The task prompt's briefing and the pre-authored review scaffold were both accurate as of task-creation time but the repo had moved on by dispatch time. The generator's own handoff ("Major discovery: the task's own briefing describes this as open, unfixed... Live-source verification shows it was already closed by commit 61478561") correctly identified this plan-vs-reality gap. The deviation is not a generator error — it is correct handling of a stale upstream assumption discovered at task runtime.

**What assumption was wrong:**
The assumption that the Phase 5 review decision was "defer the hero residual to Phase 6." In reality, the Phase 5 review's "fix all" override decision fixed it in scope. The assumption was documented correctly at task-creation time but became stale when the interim Phase 5 review executed.

**What this teaches us:**
A verification task's assumption-validation baseline (the checklist, the coordination-note template, the review scaffold) can drift between task creation and dispatch when predecessor phases execute mid-spec. This is not a planning failure — it is the natural consequence of phased execution: the scaffold authored at rsh-6-1's creation time (which happened AFTER rsh-5-review closed) reflected rsh-5-review's state, but rsh-6-1's dispatch happened AFTER rsh-5-review's fix landed. The correct handling is to verify the assumption against live source at task runtime (per lesson `handoff-runtime-read` and `spec-assumption-verification`), not to trust the briefing's framing. The generator's handoff correctly identified this, and the documentation step's obligation is to record the corrected framing for the phase review: the residual is CLOSED, not open, and the coordination note should be emitted as `(closed: rsh-5-review)`, not `(open)`.

**Impact on remaining tasks:**
The phase-review prompt (`rsh-6-review/review/prompt.md`) was pre-authored to expect a `COORDINATION-NOTE (open)` token and was told to flag its absence as a finding. That scaffold is now **stale** — the correct expectation is a `COORDINATION-NOTE (closed: rsh-5-review)` token (or an absence of the open token if the review prompt does not refresh). The phase-review step will need to re-interpret the scaffold against the actual evidence rather than treating the pre-authored template as canonical.

## Disposition Shifts

**Reinforced patterns:**
- Specification scaffolds (pre-authored review prompts, task-briefing assumptions) can drift when predecessor execution alters the setup. A verification task's first obligation is to re-validate assumptions against live source, not to trust the briefing's framing unconditionally.
- Live-source verification (grepping actual code, reading actual test files) is the canonical arbiter when a handoff contradicts a briefing. The generator correctly prioritized the live source over the briefing's narrative.
- Completeness contracts (the zero-caller grep, the five-part checklist, the role matrix) are robust to assumption-drift because they verify the actual state, not a predicted state.

**Challenged patterns:**
- Task-briefing assumptions (the coordination-note state, the task scaffold descriptions) are load-bearing documentation but can silently drift when phase execution moves faster than documentation refresh. A carry-forward mechanism (handoff-runtime-read at task dispatch, not at briefing creation) would catch this earlier.

**New patterns emerged:**
- None that are specific to this task. The pattern here (stale scaffold) is a meta-observation about the handoff process, not a system-level discovery.

## Validations

- **php-test**: PASS (free-plugin: 665 tests / 3296 assertions / 1 skipped; premium-plugin: 313 tests / 1647 assertions; both suites exit 0)
- **browser**: PASS (agent-browser role matrix: Contributor/Editor 403 on raised writes, Administrator succeeds 201/204, reads 200 for all roles, sanitization strip/admin round-trip verified live on fixture pages)
- **lint**: not-applicable (verification task, no TypeScript/JSX touched)
- **typecheck**: not-applicable (no TypeScript touched)
- **build**: not-applicable (no bundle rebuild needed)

## Lessons Applied

- **`handoff-runtime-read`** (weight 5): re-read `spec.md` and live source for every claim in Steps 1–2 rather than trusting the task prompt's "Predecessor Output" summary verbatim — this is precisely what surfaced the hero `<style>` residual's stale framing. The generator's approach of independently re-verifying the main claims is the correct discipline for a verification task.

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3): the pre-ship grep ran an inventory-independent enumeration (raw string sweep + two orthogonal seams) and reconciled every match to exactly one disposition (52 rows of the reconciliation table spanning test callers, production callers, dead code, docs/comments, and build config). Completeness claim (0 `programmatic-edit_posts-caller` rows) backed by the full table, not sampling.

- **`test-failures-never-out-of-scope`** (weight 5): both PHPUnit suites were required green at the phase boundary with no baseline-red pass-through. Both suites ran to completion and showed no failures.

- **`premium-suite-default-test`** (weight 2): `make test` ran both suites unconditionally per the harness default, and both counts (665 free, 313 premium) are recorded in the handoff and this session.

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): the entire role matrix ran via agent-browser driven from the main thread, not Playwright and not a delegated Task. Throwaway users (rsh6-contributor, rsh6-editor on premium; rsh6-contributor on free) were provisioned, used for capability probes, and fully deleted before cleanup verification.

- **`spec-assumption-verification`** (weight 3): the hero `<style>` residual assumption was explicitly re-verified against live source (SectionDataSanitizer.php line 80 PASS_THROUGH_TYPES exclusion, lines 307-309 dispatch to neutralizeBlockPadding, lines 367-385 validator + CSS_DIMENSION_PATTERN whitelist) rather than baked into the narrative. The assumption held in reality but in a closed state, not an open one.

- **`fixture-isolation-for-round-trip-tests`** (weight 5): reused the committed-in-spirit rsh-2-2 fixtures (posts #29/#30, CF7 form) read-only rather than re-seeding; all throwaway state (3 users, 1 global-section row, app passwords, theme activation) was fully cleaned up and verified removed before task completion.

- **`agent-git-discipline`** (weight 3): no `git commit` was run at any point; the orchestrator owns all git operations. All git status/diff/diff-stat calls were read-only verification.

## Assumption Validation Log Update

Assumption A3 ("Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content`") remains `Pending` at this phase. The end-to-end role matrix demonstrates that the save-time boundary (SectionDataSanitizer, wired into all _sek_data write paths per Phase 2) neutralizes stored `<script>` while render stays pass-through (raw `sek_text()` shortcode still renders). This is grounded composite evidence supporting the assumption's validity, but it is not a full closure: the evidence is indirect (role matrix demonstrating the pipeline works) rather than direct (evidence that no migration is needed). Phase 6 is the natural confirmation point for A3 given that the full-surface review is happening now, but the evidence synthesis and closure are more properly the domain of the full-spec review (rsh-review-full). A3 disposition: no row edit at this phase; remains `Pending` and will be resolved at full-spec closure if appropriate.

Assumption A4 ("no programmatic caller of the raised routes") was already `Confirmed` from Phase 1 (rsh-1-1 established the zero-caller baseline). The pre-ship grep in rsh-6-1 directly re-confirms A4 via the inventory-independent enumeration: zero `programmatic-edit_posts-caller` rows found. Updating A4 row: adding Phase 6 corroborating evidence to an already-Confirmed row per the `research-finding-corrects-assumption` pattern (the finding is not new confirmation but defense-in-depth re-verification). No row-status change; remains `Confirmed`. If desired, the row could note "re-confirmed Phase 6 (rsh-6-1) via pre-ship grep, zero outbound-REST-call hits repo-wide" in the Outcome or Validation Method cells for audit fidelity — consult the phase reviewer's intent on whether to edit the row or leave it as-is (already Confirmed is sufficient for closure).

## Coordination Notes

COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1): hero `<style>` block-padding CSS-rule-injection residual — closed by commit 61478561 (SectionDataSanitizer::neutralizeBlockPadding() + CSS_DIMENSION_PATTERN whitelist at includes/SectionDataSanitizer.php:93,307-309,367-385), landing before rsh-6-1 began. Guarded by SectionDataSanitizerTest.php:450,465,484 (all three pass in the green 665-test free-suite run this task recorded). rsh-6-1's own task briefing and the pre-authored rsh-6-review/review/prompt.md scaffold both still describe this as open; this note corrects the framing so the full-spec closure sweep does not re-carry an already-resolved item as outstanding.

## Next action

Documentation step completes. Task rsh-6-1 transitions from pending to passed. The next pending task whose dependencies are satisfied is rsh-6-review (depends on rsh-6-1, now passed).
