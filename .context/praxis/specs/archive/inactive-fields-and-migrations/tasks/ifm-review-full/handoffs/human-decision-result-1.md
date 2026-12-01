# Human Decision Result — ifm-review-full

Decisions recorded for the full-spec review of `inactive-fields-and-migrations`. Reviewer recommendation was APPROVE with optional review-fix to address M1–M4 + H1. User opted for `REQUEST_CHANGES` with selective scope plus a severity promotion (L3 → carry into in-scope fix; treat as Medium-severity now).

## Decision 1: Code Findings — `REQUEST_CHANGES`

Selective scope. Fix the following items only:

| ID | Action | Notes |
|---|---|---|
| H1 | **FIX** | Propagate Phase 7 review to canonical `reviews/phase-7-review.md` (dual-write retroactively). Copy from `tasks/ifm-7-review/handoffs/review-result-1.md`. |
| M1 | **SKIP** | spec.md Implementation Phases table — leave Phase 7.5 row off. (User-skipped; the comment in tasks/index.yaml is sufficient narrative.) |
| M2 | **SKIP** | project-plan.md Phase 7.5 section — leave absent. (User-skipped.) |
| M3 | **FIX** | spec.md A6 Current Status — drop "(TS side)" parenthetical; update Validated When to cite Phase 5 (ifm-5-2) as well. |
| M4 | **FIX** | Add a PHPUnit test pinning `SectionDescent::setAtPath` empty-path no-op semantics. (User chose test-pin remediation; not `\LogicException` throw.) |
| **L3 → escalated** | **FIX in-scope** | **User direction:** "we need to highlight this more, as i said during the review we needed to fix this because i do assume that a field could be called values. And we need to handle that." The wrapper-shape detection in `src/main.tsx` (lines 69–87) must correctly handle the case where a user defines a field whose handle is literally `values` (compound/object-typed). Treat as Medium-severity now; do not defer to follow-up. |
| L1 | **SKIP** | Live agent-browser verification on posts 222/224 — synthetic Playwright spec is treated as sufficient closure-gate. |
| L2 | **SKIP** | Depth-guard documentation already resolved at HEAD. |
| L4 | **SKIP** | Free bundle file-count baseline in `commands.json` — defer to next edit. |

Implicit L5 (deviation_tracking counter off by ~1): not in approved scope; skip.

## Decision 2: Lessons — Both Approved

| ID | Action |
|---|---|
| L-Weight-1: `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4 | **APPROVE** |
| L-Weight-2: `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` 2 → 3 | **APPROVE** |

## Decision 3: Template Catalogue — Approved (T1–T3)

| ID | Action |
|---|---|
| T1: Codify dual-write retroactive sweep in `templates/review/full-spec-review.md` | **APPROVE** |
| T2: Codify Playwright-vs-agent-browser gating in `templates/init/create-tasks/*` | **APPROVE** |
| T3: Add "live-regression closure verification" step to human-decision template | **APPROVE** |
| T4: Deviation-budget appendix codification | (reviewer-deferred; not in scope) |

## Routing

- **Decision 1 = REQUEST_CHANGES** → review-fix step runs with the scope above (H1, M3, M4, L3-escalated).
- **Decision 2 + Decision 3 entries** → review-fix applies lesson index weight updates AND template catalogue updates regardless of Decision 1 path.
- **Documentation step** runs after review-fix; closes `ifm-review-full` as `passed` after review-fix succeeds.
- After ifm-review-full closes, `ifm-final` dispatches (active.yaml → completed.yaml move).

## L3 Promotion Rationale (Recorded for Generator Context)

User stated during human-decision: *"we need to highlight this more, as i said during the review we needed to fix this because i do assume that a field could be called values. And we need to handle that."*

The review report's L3 framing was: "trigger requires (a) a user to name a field literally `values` and (b) that field to be a compound/object-typed (tabs/repeater) field." User confirms (a) is a realistic assumption — therefore (a)+(b) is a realistic failure mode and the silent-data-loss risk must be closed in this spec, not deferred to a successor.

Generator scope for L3 fix:
1. Examine `src/main.tsx` lines 69–87 wrapper-shape detection.
2. Devise a detection mechanism that does not collide with a user-defined field handle of `values`. Likely shape: a sentinel key (e.g., `__wceVersion` or `_wce_wrapper: true`) emitted by `HiddenInput.tsx` when serialising the wrapper shape, and matched on parse; OR a structural disambiguation (the wrapper-shape `values` is an object with sections array vs a user field of type `tabs/repeater` whose payload has known field-type discriminators).
3. Add a Vitest regression test in `src/lib/sectionsDataLayer.test.ts` pinning the case: a field handle literally `values` of type `tabs` (or `repeater` or `children`) with payload data — must serialise + reload + reconcile correctly, no data loss.
4. Re-emit schemas if `HiddenInput.tsx` serialisation shape changes.

The fix must NOT break existing legacy-flat-payload reload paths.
