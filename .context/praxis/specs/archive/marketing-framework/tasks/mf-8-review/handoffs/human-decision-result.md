# Human Decision — mf-8-review (Phase 8: Behavioural validation)

Recorded at the in-pipeline human-decision gate. The reviewer's recommended verdict was APPROVE (no required fixes); the human overrode Decision 1 to fix the single Low, and ratified the reviewer's lessons and template dispositions.

## Decision 1 — Code Findings: **REQUEST_CHANGES** (scope: L1 only)

The human directed "code: fix L1." Route **L1** into review-fix; no other finding is in scope (there are no Critical/High/Medium findings, and the two informational Low items are governance/template dispositions handled under Decisions 2 and 3, not Decision 1).

- **L1 — AVL row A6's Scenario (a) grounding clause cites no explicit observation number** (Appendix B / Behavioural-S4; Section 1 Low). As landed in `spec.md`, A6's Validation Method grounds its Scenario (a) half in concrete facts but names no numbered observation (unlike its Scenario (e) "observation #3" half).
  - **Fix directive:** make A6's Scenario (a) grounding cite explicit numbered observation(s). Scenario (a)'s checklist has no single row named "cycle-subtree granularity," so the correct one-logical-change fix is to point the Scenario (a) clause at the specific observation rows that collectively demonstrate cycle-scoped resolution — Scenario (a) observation #2 (cadence arithmetic resolving under `cycles/2026/reviews/…`) and observation #6 (completeness model reading `cycles/2026/sessions/…`) — so the clause names numbered observations rather than only prose facts. Apply the same numbered-observation grounding to the mirrored A6 row in `generator/validation-evidence.md`'s "Assumption Validation Log — proposed transitions" table so the deliverable and `spec.md` stay consistent (schema-parity). This is a citation-granularity refinement only — do **not** change A6's status (stays **Confirmed**) or its substantive claim.
  - **Boundary:** edits are confined to the A6 row in `spec.md` and the mirrored A6 row in `validation-evidence.md`. Do not touch any other AVL row, any SKILL file, or any `.frameworks/` file.

## Decision 2 — Lessons: **APPROVE** (reviewer recommendation ratified; no action in review-fix)

Ratify the reviewer's lesson recommendation as stated: **no new lessons, no weight adjustments** applied in this phase. The informational lessons-governance note — the `out-of-scope-validation` index-vs-detail weight drift (`lessons/index.yaml` weight 5 vs `lessons/out-of-scope-validation.md` weight 4) — is **deferred to a lessons-governance pass or mf-review-full**, exactly as the reviewer recommended (it is outside Phase 8's edit boundary). Review-fix applies **no** lesson edits.

## Decision 3 — Template Catalogue: **APPROVE** (reviewer recommendations accepted and deferred; no action in review-fix)

Ratify the reviewer's template recommendations as accepted governance items, **not applied in this phase's review-fix**:

- **Recommendation 1** (low priority): add an `ls`→`eza` mtime-inspection note (`stat -c '%y'` / `command ls`, not `ls --time-style`) and a "Read spec.md before the first Edit" note to `templates/generator/general.md` / `templates/documentation/deviation.md`. Recorded for a governance pass; not applied here (framework-template edits outside this spec's Phase 8 boundary).
- **Recommendation 2** (low priority): reconcile the `out-of-scope-validation` weight drift — the same item as Decision 2's governance note; deferred to governance / mf-review-full.

Review-fix applies **no** template edits.

## Routing summary for review-fix

- Apply exactly one code fix: **L1** (A6 Scenario (a) citation granularity), edited in `spec.md` and mirrored in `validation-evidence.md`, per the fix directive above. Honour this scope verbatim; do not re-ask and do not expand.
- Decision 2: no lesson edits.
- Decision 3: no template edits.
