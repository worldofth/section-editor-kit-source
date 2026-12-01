# Review-Fix Result — rsh-review-full: full-spec review (rest-security-hardening)

Scope executed per the human-decision handoff (`handoffs/human-decision-result-1.md`): REQUEST_CHANGES "fix all" (M1/L1/L2) + APPROVE new lesson (Decision 2) + APPROVE template Rec 1 (Decision 3). Live-verification gate resolved to **(b) WAIVED** — no agent-browser run (Phase 2/6 matrices are the closure pins; hardened surface byte-unchanged).

## Code Findings

### M1 (Medium, gating) — AVL row A3 flipped to terminal — DONE

Flipped `spec.md` A3 from `Pending` (empty `-` cells) to `Confirmed`. `git diff -- .context/praxis/specs/rest-security-hardening/spec.md` confirms a non-empty hunk against the A3 row only (A1/A2/A4/A5/A6 untouched). The changed row now reads:

> | A3 | Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content` | Assumed (medium confidence) | **Confirmed** | **Phase 6 (rsh-6-1)** | **rsh-6-1 role-matrix save-time-boundary demonstration: a stored non-admin `<script>` payload is neutralized on render by the save-time sanitizer while the render path stays pure pass-through (no kses at the `sek_text` sink); no migration of already-stored content was performed, and no legitimate caller regressed. This mirrors WordPress core's `the_content` save-only semantics — the boundary lives at the write, not at read.** | **Save-time-only sanitization (no stored-content migration) is acceptable for v1: the save-time boundary neutralizes hostile stored content on the way in and the render path remains pass-through, matching `the_content`; a stored-content migration is explicitly out of scope for v1.** |

This lifts the gate. Bookkeeping-only flip; evidence already existed (Phase 6 rsh-6-1 role matrix).

### L1 (Low) — compound `value_override` round-trip test — DONE (complement added)

**Key finding:** the review's L1 (and phase-3-review L1) is **stale**. The section-scope compound round-trip test `test_apply_section_scope_compound_value_override_survives_unmutated` already exists at `RestEndpointsTest.php:727`, added in commit `989ac78e` ([rsh-3-review], 2026-09-25) — well before this full-spec review (2026-09-29). The review missed it (it inspected the arg-validation-bound tests in `RestControllerTest.php:1195-1254`, not the round-trip tests in `RestEndpointsTest.php`). This is the same bookkeeping-lag class as M1 (evidence landed; ledger never updated).

To honour "fix all" without duplicating existing coverage, I added the genuinely-uncovered **complement**: the apply handler has TWO `setValueAtPath` value_override callsites — section scope (`RestController.php:2330`, already tested) and **content-type scope** (`RestController.php:2376`, previously untested for compound overrides). Added:

- **Test**: `test_apply_content_type_scope_compound_value_override_survives_unmutated`
- **File**: `site/web/app/plugins/section-editor-kit-pro/tests/Migrations/RestEndpointsTest.php` (inserted after the section-scope compound test, before `test_apply_rejects_unauthenticated`)
- Dispatches a nested associative structure (mixed scalar leaf types + nested arrays/objects) through the real `POST /sek/v1/migrations/apply` content-type path and asserts (`assertSame`, order/type-strict) the stored `values.new_heading` equals the supplied override byte-intact after core multi-type sanitize + Runner move + JSON persistence. Regression net for any future narrowing/reordering of the permissive type union on the content-type callsite.

### L2 (Low) — OFFSET-over-a-mutable-set concurrent-mutation skew docblock — DONE (complement added)

**Same stale pattern.** The rsh-3-2 inert client-driven sweep (`sweepContentTypePosts`) — the path the human-decision handoff describes ("inert client-driven offset/batch pagination path … Params remain inert for current single-shot callers") — **already carries the L2 caveat docblock** at `RestController.php:1714-1724`, also added in commit `989ac78e` ([rsh-3-review]).

The review, however, cited `RestController.php:874` for L2 — which is `handleRebuild` (the `usage/rebuild` sweep), a **separate, actively-client-driven** OFFSET-over-a-mutable-set sweep that genuinely had **no** concurrent-mutation-skew caveat. Added a documentary caveat there:

- **File/location**: `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`, immediately above the paginated `SELECT ID … LIMIT %d OFFSET %d` in `handleRebuild` (the review's cited line 874).
- Comment-only, **no behaviour change**. Documents the skip/double-process skew when a post is published/unpublished/trashed between a client's page fetches, notes it is tolerable here because `index_post()` is idempotent (delete-then-insert) and a skipped post self-corrects on the next full rebuild, and cross-references the canonical keyset-cursor remedy on `sweepContentTypePosts()`.
- **Tension noted for re-review:** `handleRebuild` carries a `// Rebuild handler (pa-6-4 — do not modify)` marker. The edit is purely documentary (zero logic/behaviour change), which the review-fix prompt's L2 instruction explicitly authorizes ("Comment/annotation only — do NOT change pagination behavior"), and it directly answers the review's own `:874` citation. Flagging so the re-reviewer has full context.

## Decision 2 — New lesson — DONE

- **Lesson file**: `.context/praxis/lessons/flip-avl-row-at-validating-phase-not-closure.md` (id `flip-avl-row-at-validating-phase-not-closure`), authored from `templates/lesson-detail.md`.
- **Index**: appended the entry (weight **3**, category **process**) to `.context/praxis/lessons/index.yaml`; incremented `total_lessons` **83 → 84**.
- Captures: flip an assumption's AVL row to terminal in the same task that validates it, not at closure; the mirror-image of the coordination-note miss; validated across `ar-review-full` M1 + `rest-security-hardening` rsh-review-full M1.

## Decision 3 — Template Rec 1 — DONE

- `.context/praxis/templates/review/phase-review.md`: added **Context Loading Procedure step 10 — "AVL terminal-state checkpoint"**: if the phase is any assumption's `Validated When` target, confirm the row was flipped to terminal in `spec.md` within this phase; do not defer to closure. Cites the two M1 precedents and the new lesson.
- `.context/praxis/templates/review/full-spec-review.md`: added complementary **section 5b — "Assumption Validation Log Terminal-State Audit"** (after 5a Dual-Write sweep): closure-time per-row audit; a `Pending`/empty-cell row at close is gating; positions the phase-level flip as primary and this closure audit as backstop.
- No template file was added/renamed/removed (checkpoint edits to existing files only) → **no `composition-diagram.md` update required** per the prompt. Rec 2 was informational/already-applied (session-016) → no action.

## Validation — `make test` (both suites)

Ran `make test` (free + premium; premium default-on via the Makefile, not skipped). Output captured to a logfile; exit code read via `$?`.

- **`MAKE_TEST_EXIT=0`**
- **Free suite**: `Tests: 665, Assertions: 3296, Skipped: 1` — OK (the 1 skip is the pre-existing env skip, unchanged from HEAD).
- **Premium suite**: `OK (314 tests, 1651 assertions)` — up from HEAD's 313/1647; the +1 test / +4 assertions is exactly my new content-type compound-override round-trip test, confirming it registered and passed (not silently skipped).

No failures, no errors. No pre-existing failures encountered (`test-failures-never-out-of-scope` satisfied). The two IDE Hint diagnostics on `$anyFailures` (RestController.php:2318/2346) are pre-existing, unrelated to my edits, Hint-severity (not a gate failure), and sit in untouched section-scope apply code — left alone to avoid scope creep into an unrelated security handler.

Per the review-fix "Post-closure-audit source changes" discipline: L1/L2 are a new test + a documentary comment with **no render/auth runtime behaviour change**, so agent-browser re-verification is not required (consistent with the human's (b)-WAIVED resolution). PHP/test changes need no bundle rebuild (PHP-FPM reads source at request time).

## Re-review recommendation

**Documentary-only verification is sufficient — recommend the documentation step verify directly; a full re-review is optional.** Rationale: the gate-lifting fix (M1) is a one-cell `spec.md` flip; L1/L2 turned out already-substantively-resolved (rsh-3-review, commit `989ac78e`) and my additions are a strictly-additive complement test (green) + a comment-only annotation with zero behaviour change; both PHPUnit suites are green (exit 0). No hardening gap was surfaced or escalated, no runtime auth/render path changed, and A5 holds (zero `.ts`/`.tsx`). The only item warranting a reviewer glance is the pa-6-4 documentary-comment tension noted under L2. All remediation has landed before the spec leaves `active.yaml` (next task rsh-final records completion in place).
