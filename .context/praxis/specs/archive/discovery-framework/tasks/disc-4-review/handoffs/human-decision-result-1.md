# Human Decision Result — disc-4-review (iteration 1)

## Decision 1: Code Findings — REQUEST_CHANGES

Scope: fix **H1, M1, M2, L1**.

The human confirmed that M1 and M2 are components of the same schema-parity issue that H1 addresses (hyphen-vs-underscore schema divergence rooted in the Phase-3/Phase-4 cross-authoring gap), and treated them as part of the H1 resolution. L1 (formal verdict keyword missing from disc-4-2 Recommendations) is included in the fix scope.

- H1 (HIGH) — Resolve Element 4 appendix schema divergence between discovery-identity SKILL.md and init's session template. Canonical schema must be settled once; both discovery-identity/SKILL.md and `.frameworks/discovery/templates/scaffolds/session-template.md` (and any related scaffold) must conform.
- M1 (MEDIUM) — Align `preferences.yaml` key `prompt_for_session_notes_at_close` with the settled Element 4 convention (component of H1 fix).
- M2 (MEDIUM) — Transition spec.md Assumption Validation Log A1 to "Refined" status.
- L1 (LOW) — Add the formal BLOCK/REQUEST_CHANGES/APPROVE keyword to disc-4-2's `generator/findings.md` Recommendations section (bring the template gap closed at the finding-site).

Phase 5 replication readiness: gated on H1 resolution per the review report's F6 verdict.

## Decision 2: Lessons — APPROVED

L1 (review report's lesson candidate): **Approve** — add `cross-source-schema-parity` as a new lesson. Skills that document schemas overlapping with init templates must cross-check at authoring time, not audit time. H1's root cause is exactly this gap. Apply as written.

## Decision 3: Template Catalogue — APPROVED

All four template-catalogue recommendations from the review report: **Approve** — apply as written.

1. Promote a new `generator/session-skill.md` sub-template combining skill-implementation + create-spec + pause patterns, for use by disc-5-1, disc-5-2, disc-5-3.
2. Add an "Autonomous-vs-Live Boundary" section to `generator/audit.md` for future conversational-skill audits.
3. One-line evaluator clarification on untracked-file Read vs git diff.
4. Prompt-level guidance on Bash probe batch-isolation and subagent heredoc write alternative.

## Routing

Decision 1 is REQUEST_CHANGES with scoped findings. Review-fix runs and applies H1 + M1 + M2 + L1 code fixes plus the approved Decision 2 and Decision 3 changes inline.
