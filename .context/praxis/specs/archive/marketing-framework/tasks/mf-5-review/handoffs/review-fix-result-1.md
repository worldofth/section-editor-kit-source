# Review Fix: Phase 5 — Living-Document Routes (mf-5-review)

Inline execution path. All work landed in a single wave on the Phase 5 fix surface; no escalation, no task/sub-phase creation.

## Scope Honoured (quoting the human-decision record)

From `handoffs/human-decision-result-1.md`:

- **Decision 1: REQUEST_CHANGES [M1]**, fix direction **(a)**: "soften the log route's claim (`log/SKILL.md:172`, `:196`) to match the orchestrator's actually-implemented cadence-status behaviour … The already-reviewed Phase 4 orchestrator (`marketing/SKILL.md`) is **not** to be modified. Direction (b) … was presented and not chosen."
- Coordination note: "on landing the M1 fix, flip mf-5-1's coordination-note token to `(closed: phase-5-review)`."
- **Decision 2: Lessons** — "No lesson recommendations — proceeding." (no lesson changes)
- **Decision 3: Template Catalogue** — "T1: Approve / T2: Approve", "applied by review-fix inline in the same pass."
- **AVL** — "No AVL movement was recommended; no ratification line applies."

Honoured verbatim: only the log route was touched for M1 (the orchestrator was left untouched); T1 and T2 applied inline; no lesson edits; no AVL row moved.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: log route overclaims the orchestrator's suggestion/dispatch behaviour | Medium | Fixed | Softened the two describers in `log/SKILL.md` (Boundaries paragraph; What-This-Route-Does-NOT-Do bullet) to the orchestrator's true behaviour — it *computes and surfaces the weekly log tier's standing (current/due) in its Element 3 cadence-status block* via the bounded heading read — while keeping the "not user-initiated only" boundary and explicitly disclaiming the top-suggestion/dispatch relationship the orchestrator does not implement. Removed the inaccurate "paired with the shame-free catch-up framing named in the orchestrator's Element 3" cross-reference (that framing is review-specific). Orchestrator NOT modified. |

**Seam-wave scope**: the suggestion-surface drift is described only in the log route. The `review` route's own describer (`review/SKILL.md:228`) asserts the orchestrator surfaces/dispatches overdue *reviews* — accurate against the orchestrator's lazy-walk step 1 and `/marketing review` dispatch shape — so it needed no change. No cross-describer wave; no Phase 4 escalation.

**Coordination note**: mf-5-1's `COORDINATION-NOTE (open)` flipped to `(closed: phase-5-review)` in the source session (`progress/session-017.md:46`, with a disposition paragraph) and in the greppable mirror the documentation step emitted to `tasks/mf-5-1/handoffs/documentation-result-1.md:27`, so future sweeps do not re-surface a closed note. (Phase 3's measurement-note precedent carried no full-token handoff mirror, so only its session was flipped there; mf-5-1 emitted the full token to its handoff, hence the extra mirror flip.)

## Deferred Findings

None. M1 was the only code finding; no Low findings existed. Nothing skipped.

## Lesson Changes Applied

None (Decision 2: no lesson recommendations). `cross-source-schema-parity` and `conversational-vs-autonomous` confirmed effective as-is; no weight or summary edits.

## Template Catalogue Changes Applied

- **T1** — leading-dash `rg -F` (`--`/`-e`) callout, added to two files:
  - `.context/praxis/templates/evaluator/prompt-markdown-only.md` — new bullet in the existing Search-Tool Discipline block (after Literal-brace).
  - `.context/praxis/templates/review/phase-review.md` — new `### Search-Tool Discipline` subsection under `## How to Work` (the template had no such section; it runs many independent `rg -F` greps in its coordination-note sweep and appendices). Carries the `grep`→`rp` alias note plus the leading-dash callout.
- **T2** — cross-SKILL behavioural-claim bounding, added to `.context/praxis/templates/generator/skill-implementation.md` (How to Work, before "Read existing files for conventions"): distinguishes a sibling route's read / compute-and-display / suggest / dispatch surfaces; directs verification against the specific claimed surface, not an adjacent read surface; states relationships at true strength; names the M1 origin.
- **Composition diagram sync**: reviewed, **no changes needed**. T1 and T2 are in-place additions to existing template files — no template file was created, renamed, removed, or had its purpose/applicability materially changed — so `templates/composition-diagram.md` requires no update.

## Validation

No mechanical validations apply — all touched files are markdown infrastructure (one SKILL, three templates, two progress/handoff records); no runtime source under `src/` or a plugin tree changed, so no phase-closure gate re-run is triggered. Per the established `validations: []` convention, the verification surface is the review's independent grep suite, re-run scoped to what was touched. Commands and results:

- Gate-count, log route:
  `rg -n "Wait for user to explicitly approve moving forward" log/SKILL.md` → 2 hits (lines 122, 178, both negation-prose); `rg --pcre2 -c '(?<!no ")Wait for user…' log/SKILL.md` → 0 unmatched ⇒ **0 live gates**. PASS.
- Gate-count, review route:
  `rg -c "Wait for user to explicitly approve moving forward" review/SKILL.md` → **3**. PASS.
- Refusal closing-sentences:
  log `rg -c "No log entry was written\." log/SKILL.md` → **4** (≥4); review `rg -c "No review file was written\." review/SKILL.md` → **6** (≥5). PASS.
- Debt-ledger / guilt-vocab sweep (log route):
  `rg -ni "debt ledger|cumulative miss|miss count|backfill|failure|guilt|shame" log/SKILL.md` → **0 hits**. PASS.
- Portability grep (both routes):
  `rg -i "wp-component-editor|wce-config|wp-admin|npm run|make up|make down|make ps|site/web/app|tom-hopkins" log/SKILL.md review/SKILL.md` → **0 hits**. PASS.
- Appendix A anti-grep (underscored variants, log route):
  `rg -n "framework_id|race_stage|grace_days|start_date|end_date|one_line" log/SKILL.md` → **0 hits**. PASS.
- Edit confirmation:
  `rg -c "surfaces this route as its top suggestion" log/SKILL.md` → **0** (overclaim removed); both reconciling phrases present (1 each).
- Coordination-note clean-sweep:
  `rg -n "^\s*[-\`]?\s*COORDINATION-NOTE \(open\):" progress tasks` → **0 emitted open-note tokens**; both mf-5-1 markers now `closed: phase-5-review`. Remaining `(open)` grep hits are template/prompt/mechanism-description prose only.

## Escalations / Follow-On Tasks

None. M1 landed entirely on the Phase 5 fix surface (log route) under direction (a). No orchestrator edit, no Data-Models/init/definition edit, no Phase 4 SKILL edit — no escalation triggered. No follow-on task or sub-phase.

## Progress Session

Recorded at `progress/session-019.md` (`type: review-fix`), registered in `progress/index.yaml` (session 19, `total_sessions`/`last_session` → 19).

## Recommend Re-Review

A dedicated re-review is not required. M1 was a contained prose reconciliation on a single surface; the gate-contract split (log 0 / review 3), both refusal inventories, the debt-ledger sweep, portability, the log-route anti-greps, and the coordination-note sweep all re-pass post-fix. The Phase 5 documentation step can advance `current_phase` → 6 / `next_task` → mf-6-1 and re-carry the three seam verdicts verbatim for Phase 6's authors.
