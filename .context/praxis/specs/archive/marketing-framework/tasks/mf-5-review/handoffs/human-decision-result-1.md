# Human Decision Result — mf-5-review (Phase 5: Living-Document Routes)

Recorded in the orchestrator's main conversation thread, 2026-07-22. All three decision gates completed. Review-fix must honour this scope verbatim and never re-ask.

## Decision 1: Code Findings

```
Decision 1: REQUEST_CHANGES [M1]
```

- **M1 fix direction**: **(a) — soften the log route's claim** (`log/SKILL.md:172`, `:196`) to match the orchestrator's actually-implemented cadence-status behaviour (Element 3 computes and displays the log tier's standing; there is no lazy-walk log step and no `/marketing log` dispatch shape). The already-reviewed Phase 4 orchestrator (`marketing/SKILL.md`) is **not** to be modified. Direction (b) — extending the orchestrator's lazy-walk/dispatch — was presented and not chosen.
- **Coordination note**: on landing the M1 fix, flip mf-5-1's coordination-note token to `(closed: phase-5-review)` per the review's instruction.
- **AVL**: No AVL movement was recommended; no ratification line applies.

## Decision 2: Lessons

```
No lesson recommendations — proceeding.
```

Human response: approve (no lesson changes; both prescribed lessons confirmed effective as presented).

## Decision 3: Template Catalogue

```
T1: Approve
T2: Approve
```

- **T1**: Add a leading-dash `rg -F` (`--`/`-e`) callout to the evaluator/review Search-Tool Discipline note (three consecutive agents hit this friction on `- key: text` patterns).
- **T2**: Add a note to `generator/skill-implementation.md` bounding cross-SKILL behavioural claims to the sibling's actually-implemented surface (the M1 finding class).

## Routing

Decision 1 REQUEST_CHANGES triggers review-fix for code remediation (M1, direction (a) only). Decision 3's T1 and T2 are applied by review-fix inline in the same pass. The closure-phase live-regression sidebar does not apply.
