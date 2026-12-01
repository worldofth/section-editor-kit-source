# Human Decision — fr-3-review: Phase 3 (init route)

Recorded from the main-conversation decision gate. The reviewer's verdict was APPROVE with 1 Medium + 2 Low non-blocking findings; the human elected to remediate all of them.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

Verdict: **REQUEST_CHANGES** — route to review-fix.

Scope: apply **all** review findings.

- **M1** (Medium) — inline-embedded copies of the four Phase 2 infra files carry no drift-guard. Apply the recommended remediation (reciprocal cross-reference / drift-guard so a future un-mirrored edit to `playground/` is caught).
- **L1** (Low) — spec Data Models phrases root-level `playground/index.html` nav shell as if per-target; SKILL correctly implements root-level. Apply the one-word spec-prose clarification (fix Data Models phrasing, not the SKILL, since the SKILL is already correct).
- **L2** (Low) — absent-then-lay-down branch unexercised in this dogfood repo. Add the residual-risk note for first fresh adoption.

### Phase-3 Sidebar resolution (part of Decision 1)

- **Portability**: accepted — Appendix A verdict clean; zero subject/project identifiers, no literal target baked into any scaffold instruction (scaffold bodies use `{subject}`/`{target}`). No live leak.
- **Scaffold-parity**: accepted — Appendix B per-path table byte-matches spec Data Models. (L1 is a spec-prose phrasing clarification, not a real path drift.)
- **Idempotence**: accepted — refusal block present, non-clobbering, spans both trees; shared Phase 2 infra handled without duplication/overwrite.
- **Playground-instantiation decision**: confirmed — the present-then-skip / absent-then-lay-down resolution is defensible for both the dogfooding project and a fresh adopter, and is actually reflected in the SKILL body (not merely claimed in the handoff).

## Decision 2 — Lessons: APPROVE

Adopt the emerging lesson `inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2, category architecture) capturing the present-then-skip pattern's drift trade-off. Apply inline in review-fix per the base template.

## Decision 3 — Template Catalogue: APPROVE

Adopt both reviewer-recommended template updates:
1. File-specific banned-substring heads-up for embedded-copy tasks.
2. The spec-prose location phrasing recommendation.

Apply inline in review-fix per the base template.

## Routing

REQUEST_CHANGES → review-fix (apply M1/L1/L2 + approved lessons + approved templates) → documentation.
