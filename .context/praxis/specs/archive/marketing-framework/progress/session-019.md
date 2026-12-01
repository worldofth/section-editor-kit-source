## Session 19 - 2026-07-22T00:00:00Z

### Task: mf-5-review - marketing-framework: Phase 5 review-fix (Living-Document Routes)

**Status**: passed
**Type**: review-fix
**Complexity**: 1 hr

### Scope honoured (from human-decision-result-1)

- **Decision 1: REQUEST_CHANGES [M1]** — fix direction **(a) only**: soften the `log` route's claim to match the orchestrator's actually-implemented cadence-status behaviour. The already-reviewed Phase 4 orchestrator (`.frameworks/marketing/routes/marketing/SKILL.md`) was **NOT** modified. Direction (b) — extending the orchestrator's lazy-walk/dispatch — was presented at the gate and not chosen.
- **Coordination note**: flip mf-5-1's note token to `(closed: phase-5-review)` on landing.
- **Decision 2: Lessons** — no lesson changes (both prescribed lessons confirmed effective).
- **Decision 3: Template catalogue** — T1 and T2 both approved, applied inline in this pass.
- **AVL**: no row movement recommended; no ratification line applies.

### What was done

**M1 (Medium) — log route overclaimed the orchestrator's suggestion/dispatch behaviour.** Softened the two describers in `.frameworks/marketing/routes/log/SKILL.md` (Boundaries paragraph, formerly line 172; What-This-Route-Does-NOT-Do bullet, formerly line 196). Both previously asserted the orchestrator's lazy-walk "surfaces this route as its top suggestion" and paired it with Element 3's catch-up framing. The shipped orchestrator does neither: its lazy-walk carries no `/marketing log` step and no `/marketing log` dispatch shape, and Element 3's catch-up offer is review-specific (a review pre-fill offer). The reconciled prose now states the true, weaker relationship — the orchestrator *computes and surfaces the weekly log tier's standing (current or due) in its Element 3 cadence-status block*, derived from the bounded read of this route's dated headings — while keeping the route's "not user-initiated only" boundary (it does not import the brand `check` route's user-initiated-only stance) and explicitly disclaiming the top-suggestion/dispatch relationship the orchestrator does not implement.

The removed "always paired with the shame-free catch-up framing named in the orchestrator's Element 3" cross-reference was itself inaccurate for the log tier (that framing is the review pre-fill catch-up), so it was dropped rather than re-pointed.

**Seam-wave scope check.** The suggestion-surface drift is described only in the log route. The `review` route's own describer (`review/SKILL.md:228`) claims the orchestrator surfaces/dispatches overdue *reviews* — which is accurate (orchestrator lazy-walk step 1 + dispatch shape `/marketing review`), so it needed no change. No cross-describer wave and no Phase 4 escalation was required.

**Coordination note closed.** Flipped mf-5-1's `COORDINATION-NOTE (open)` → `(closed: phase-5-review)` in the source session (`progress/session-017.md:46`) with a disposition paragraph, and in the note's greppable mirror in `tasks/mf-5-1/handoffs/documentation-result-1.md:27` so future review sweeps do not re-surface a closed note. (The Phase 3 measurement-note precedent carried no full-token mirror in its handoff, so only the session needed flipping there; mf-5-1's documentation step did emit the full token to the handoff, hence the mirror flip here.)

**Template catalogue (T1, T2) applied inline.**
- **T1** — leading-dash `rg -F` (`--`/`-e`) callout. Added to the Search-Tool Discipline block of `.context/praxis/templates/evaluator/prompt-markdown-only.md` (after the Literal-brace note). The phase-review template had no Search-Tool Discipline section, so a concise one was added to `.context/praxis/templates/review/phase-review.md` under `## How to Work` (the `grep`→`rp` alias note plus the leading-dash callout), since that review runs many independent `rg -F` greps in its sweep and appendices.
- **T2** — cross-SKILL behavioural-claim bounding. Added a "Bound cross-SKILL behavioural claims to the sibling's implemented surface" guidance block to `.context/praxis/templates/generator/skill-implementation.md` (in How to Work, before "Read existing files for conventions"). It distinguishes a sibling's read / compute-and-display / suggest / dispatch surfaces, directs verification against the specific claimed surface (not an adjacent read surface), and names the M1 origin.

**Composition-diagram sync**: reviewed, no change needed. T1 and T2 are in-place additions to existing template files; no template file was created, renamed, removed, or had its purpose/applicability materially changed, so `templates/composition-diagram.md` requires no update.

### Files changed

- `.frameworks/marketing/routes/log/SKILL.md` — M1 fix: softened two suggestion/dispatch describers to match the orchestrator's cadence-status behaviour.
- `.context/praxis/specs/marketing-framework/progress/session-017.md` — coordination-note token flipped to closed + disposition paragraph.
- `.context/praxis/specs/marketing-framework/tasks/mf-5-1/handoffs/documentation-result-1.md` — greppable note mirror flipped to closed.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1 leading-dash `rg -F` callout.
- `.context/praxis/templates/review/phase-review.md` — T1 new Search-Tool Discipline note.
- `.context/praxis/templates/generator/skill-implementation.md` — T2 cross-SKILL behavioural-claim bounding block.

### Validations

No mechanical validations apply — every touched file is markdown infrastructure (SKILL, templates, progress/handoff records); no runtime source under `src/` or a plugin tree changed, so no closure gate re-run is triggered. Per the established mf-2..mf-5 convention (`validations: []`), the verification surface is the review's independent grep suite, re-run scoped to the touched routes:

- **Gate-count (Requirement 11 split)**: log route — 2 `Wait for user to explicitly approve moving forward` hits, both negation-prose (lines 122, 178); PCRE negative-look-behind returns 0 unmatched ⇒ **0 live gates**. Review route — `rg -c` = **3**. PASS both directions.
- **Refusal closing-sentence counts**: log `No log entry was written.` = **4** (≥4); review `No review file was written.` = **6** (≥5). PASS.
- **Debt-ledger / guilt-vocab sweep (log route)**: `debt ledger|cumulative miss|miss count|backfill|failure|guilt|shame` = **0 hits**; the M1 edit introduced no ledger/failure vocabulary. PASS.
- **Portability grep (both routes)**: `wp-component-editor|wce-config|wp-admin|npm run|make up|make down|make ps|site/web/app|tom-hopkins` = **0 hits**. PASS.
- **Appendix A anti-grep (underscored variants, log route)**: `framework_id|race_stage|grace_days|start_date|end_date|one_line` = **0 hits**. PASS.
- **Edit confirmation**: overclaim phrase `surfaces this route as its top suggestion` = 0 remaining; both new reconciling phrases present (1 each).
- **Coordination-note clean-sweep**: 0 emitted `COORDINATION-NOTE (open):` tokens remain across `progress/` + `tasks/`; both mf-5-1 markers now read `closed: phase-5-review`. Remaining `(open)` grep hits are all template/prompt/mechanism-description prose.

### Escalations / follow-on

None. M1 landed entirely on the Phase 5 fix surface (log route) per direction (a); no Phase 4 escalation, no follow-on task, no sub-phase.

### Lessons Applied

Task `lessons` array is empty. No lessons prescribed for the review-fix step; none applied. (Decision 2 confirmed no lesson changes.)

### Next action

Route to the Phase 5 documentation step (haiku) to record the phase-review pass, advance `current_phase` → 6 and `next_task` → mf-6-1, and re-carry the three seam verdicts verbatim for Phase 6's authors. Recommend a re-review is not required — M1 was a contained prose reconciliation; the gate-contract, refusal, portability, and seam checks all re-pass.

---
