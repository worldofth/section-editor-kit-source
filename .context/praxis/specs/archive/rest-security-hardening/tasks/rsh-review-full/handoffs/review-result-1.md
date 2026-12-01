# Full-Spec Review Result — rsh-review-full: rest-security-hardening

## Verdict: REQUEST_CHANGES

Gated **solely** on one non-terminal AVL row (M1). The security substance is complete, coherent, and ships-ready; the block is a one-cell `spec.md` bookkeeping flip, not a hardening remediation.

## Findings by Severity

- Critical: 0
- High: 0
- Medium: 1 (M1 — gating)
- Low: 2 (L1, L2 — non-blocking, may be future work)

## Findings

| ID | Sev | Title | Review-fix action? |
|----|-----|-------|--------------------|
| M1 | Medium (gating) | AVL row A3 is non-terminal (`Pending`) at closure | **YES — required.** Flip `spec.md:57` A3 → `Confirmed`, `Validated When: Phase 6 (rsh-6-1)`, `Validation Method` = role-matrix save-time-boundary demonstration (stored non-admin `<script>` neutralized on render; **no** stored-content migration performed; mirrors `the_content` save-only semantics), `Outcome` = save-time-only sanitization acceptable for v1. Confirming evidence already exists (rsh-6-1 role matrix); this is bookkeeping only. |
| L1 | Low | No end-to-end test that a compound `value_override` survives unmutated (carried from phase-3-review L1) | Optional. `manage_options`-gated, tested at common path. Future test-coverage hardening. |
| L2 | Low | Inert client-driven offset pagination is OFFSET-over-a-mutable-set; concurrent-mutation skew uncommented (phase-3-review L2) | Optional. Inert for all current single-shot callers, admin-gated. Docblock note or keyset revisit if a client adopts the cursor. |

No review-fix action is required for L1/L2. Only M1 must be actioned to lift the gate.

## AVL Terminal-State Result

Five of six rows terminal (A1/A2/A4/A5/A6 = `Confirmed`). **A3 is the sole `Pending` row** ("Save-time-only sanitization — no migration of already-stored content — is acceptable for v1, mirroring `the_content`"), all three validation cells empty (`-`) at `spec.md:57`. Its confirming evidence landed in Phase 6 (rsh-6-1 role matrix) but the row was never flipped. **A3's disposition: flip to `Confirmed`** (evidence supports it now) — this is the M1 review-fix action. A5 independently re-verified: `git diff db611d0b~1..HEAD --name-only` shows zero `.ts`/`.tsx` files.

## Coordination-Note Closure Sweep Result

`rg -n 'COORDINATION-NOTE \(open\)'` returns **no live emitted `(open)` register token** — every hit is descriptive scaffold prose or a quoted grep command. Both genuine notes are closed at source:
- rsh-3-review L3 (`sek_migrations_sweep_chunk_size` docs) → `(closed: phase-5-review)` at `project-plan.md:195`.
- **Hero `<style>` block-padding residual → CLOSED, not open.** Verified against live source: `block-padding` excluded from `PASS_THROUGH_TYPES`, routed to `neutralizeBlockPadding()` (`SectionDataSanitizer.php:308`) + `CSS_DIMENSION_PATTERN` (`:93,394`), landed by commit `61478561` (Phase 5 "fix all" override), guarded by `SectionDataSanitizerTest.php:450,465,484` (green in closure run). rsh-6-1 correctly emitted `COORDINATION-NOTE (closed: rsh-5-review, from rsh-5-2/phase-5-review M1)`.

**Disposition:** defensible and correct — genuinely resolved in-tree, never ship-blocking, not silently dropped. No open note ships into closure. No finding.

## Validation at HEAD

- `make test` (both suites): **exit 0**. Free suite 665 tests / 3296 assertions / 1 pre-existing env skip; premium suite 313 tests / 1647 assertions (fully run — premium-suite-default-test satisfied). No failures, no errors.
- A5: zero `.ts`/`.tsx` in the spec diff (`db611d0b~1..HEAD`) — constraint holds.
- Dual-write sweep: all six canonical `reviews/phase-{1..6}-review.md` present.
- Five-part checklist: all five categories PASS against live source (authorization, input sanitization, output escaping, SQL preparation no-regression, resource limits).

## Full Report

`.context/praxis/specs/rest-security-hardening/reviews/full-spec-review.md`
