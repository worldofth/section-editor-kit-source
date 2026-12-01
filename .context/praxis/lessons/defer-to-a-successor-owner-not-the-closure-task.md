# Defer to a successor owner, not the closure task

**What we learned**: When a phase review defers a note whose surface no planned phase owns, address it at that gate to the post-spec owner who can act (official launch, a named successor spec, product backlog, handbook maintenance), never to the spec's `*-final` task. A note addressed to the closure task is re-carried at every later gate and lands on a bookkeeping task that cannot do the work.

**Origin story**: go-live gl-review-full (full-spec review Section 2, Suggested Action 1; finding M1; Section 3 Rec 1). At closure, all 23 live coordination notes in `progress/session-057.md:90-112` were addressed `→ gl-final`. Eleven of them had been re-carried three times (sessions 030 → 046 → 053 → 057), because phase-review step 9's option (c) "re-carry to a later phase" was the only way to defer a note whose surface (the official launch, the wp.org submission, Pro on sale, handbook upkeep, dev fixtures) belonged to no planned phase. Note-volume bookkeeping was the documentation steps' dominant friction (15 steps), including a 290 KB sweep output at gl-7.5-review. At gl-review-full task creation (2026-11-20) the maker made gl-final bookkeeping only, which left every one of the 23 notes with no owner who would act: the closure review had to re-plan the register into five post-spec owner tokens and a `follow-up.md`. The precedent is plugin-directory-submission's pds-review-full, which reconciled 97 `(open)` copies.

**When it applies**:
- A phase review (or any documentation step) defers a finding whose fix belongs to an event or owner after the spec closes: address the note to that owner group at the gate, once, and give the owner group a durable home (`follow-up.md` or the successor spec's plan).
- A note whose surface a not-yet-run phase will act on: keep re-carrying it to that phase (phase-review step 9 option (c)); this lesson does not change that.
- The full-spec review's register audit: a note addressed to `<prefix>-final` whose final task's manifest scope does not name that work is a finding.

**Inserted-task route** (public-source-launch psl-3-review, Section 2 Suggested Action 5). A note addressed to the next phase's task creation (`[<review> → <phase> task creation]`) is acceptable when that creation step runs before the work is due. The first documentation step after the task is inserted re-addresses the note to the inserted task id and closes the original as superseded. Evidence: psl-2-review addressed the Yoast-bridge note to `psl-3 task creation`; Phase 3 task creation inserted psl-3-4a, session-016 re-addressed the note to psl-3-4a, and session-021 closed all five copies with the live check. The route worked end to end.

**Counter-examples**:
- A closure task whose manifest scope explicitly names the work (for example "flip the pds session-033 token once the stub is verified"): addressing that one note to it is correct.
- A deferral with no owner at all (no planned phase, no post-spec event): record it as a product-backlog item rather than inventing an owner.

**Validation**: One spec-scale instance (go-live, 23 notes, 11 re-carried three times), plus the plugin-directory-submission precedent (97 copies). Paired with the template change in `templates/review/phase-review.md` step 9 and `templates/documentation/review.md` (disposition (d), "Re-address to a post-spec owner"). Weight 2, category process.
