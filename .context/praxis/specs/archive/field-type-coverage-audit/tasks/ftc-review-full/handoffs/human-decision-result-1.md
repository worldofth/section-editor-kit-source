# Human Decision Result — ftc-review-full

## Step

human-decision (main-thread, orchestrator-mediated)

## Status

REQUEST_CHANGES — Decision 1 with explicit per-finding scoping; Decisions 2 + 3 approve catalogue evolution; Closure-Phase Sidebar resolved as (b) waive live verification.

## Decision 1: Code Findings — REQUEST_CHANGES

Five Medium findings + two Low findings surfaced. Per-finding verdicts:

- **M1 — `add-field-type-yaml.md` template missing → Path A (author the template).**
  - Path A authorisation: lift the FieldTypeConfig shape checklist, canonical category list verbatim, picker-visibility rule, common-fields-block pattern, and free/pro directory placement rule from ftc-6-1's prompt body with light editing. Reference `.context/praxis/diagrams/architecture/field-type-addition-surface.md` and `.context/praxis/diagrams/architecture/field-type-coverage.md` as authoritative context for the template's content — both diagrams now provide better cross-source grounding than were available at Phase 6 review time.
  - Output path: `.context/praxis/templates/generator/add-field-type-yaml.md`.
  - Closes the Phase 6 carryforward inline at full-spec review-fix.

- **M2 — ftc-7-1 absent from ftc-10-1 Pass 1 enumeration → fix inline.**
  - Add a Pass 1 subsection to `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-10-1/handoffs/generator-result-1.md` for ftc-7-1 explicitly stating the no-coverage-table-column context. Use the language suggested in M3 of the full-spec review (one paragraph).
  - Closes the Phase 10 review M1 carryforward.

- **M3 — Recipe-file drift in `field-type-yaml-recipes.md` → Path B (replace prose with canonical-source pointers).**
  - Path B authorisation: replace the recipe-file prose with a short pointer to the canonical live YAML + the live schema source. Apply the same shim-pointer pattern to `fixture-instance-registration.md` if it carries equivalent shape-prose drift (Phase 8 review noted the related global-section REST shape drift).
  - Cost: ~20 lines per file replaced with ~5-line pointers per file.
  - Closes the Phase 8 review M1 carryforward and prevents future kitchen-sink-extension generators burning on the same drift.

- **M4 — predecessor-output.md scope-statement drift → fix inline.**
  - Add a "Scope Expansion Record" appendix at the bottom of `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-9-1/generator/predecessor-output.md` pointing at the deviation entry. Use the language suggested in M4 of the full-spec review (one paragraph).
  - Closes the Phase 9 review M1 carryforward.

- **M5 — Full-spec review scheduling deviation → Path B (accept M5 as process observation; close M2 separately above).**
  - M5 itself becomes a process observation recorded in this handoff and propagated to the documentation step's session note. No spec.md amendment in scope for this review-fix; the follow-on-spec recommendation (amend future spec's Review Triggers list to specify "full-spec review BEFORE the final closure phase's review-fix lands") is the durable artefact.
  - No file edits for M5 itself.

- **L1 — `tab` row symbol inconsistency → accept as-is.**
  - Glossary-defensible; the inline annotations resolve ambiguity at the reader level. Accepted out-of-scope per Phase 10 review's original disposition. No edits.

- **L2 — `feature-flag-constants-live-in-two-places` lesson narrative incomplete → fix inline.**
  - Append a "Phase 7.5 of field-type-coverage-audit (ftc-7.5-1)" precedent paragraph to `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md` describing the group-constant-split application. Cite the canonical `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__` / `__FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__` lockstep at `vite.config.ts:34-35` and `vite-plugins/feature-flags.d.ts:6-7`.
  - Closes the lesson-precedent hygiene gap.

### Phase 8 review path-reference-verification preflight rule

Phase 8 review carryforward (Section 3 R2 in the full-spec review) flagged that the preflight rule's landing in `create-next-tasks` SKILL.md was unconfirmed. This is NOT in scope for review-fix; flagged here for the documentation step to record as a follow-up verification action.

## Decision 2: Lessons — Approve

Catalogue evolution recommendations from Section 2:

- 2 new lessons authored in-spec: `feature-flag-constants-live-in-two-places` (weight 2), `audit-procedure-as-template-deliverable` (weight 4) — already landed.
- 3 weight bumps already landed: `schema-generation-invariant` 1→2, `playwright-spec-multi-layer-assertion-shape` 4→5, `regression-net-chain-pair-and-reachability` 4→5.
- 3 candidates queued for next compact-lessons cycle.

**Verdict: Approve.** The catalogue evolved in-spec; no new actions required at review-fix beyond L2 above (which is a lesson-detail narrative append, dispatched as part of Decision 1's L2 fix).

## Decision 3: Template Catalogue — Approve

No new template catalogue recommendations beyond what's already addressed by M1 (the missing `add-field-type-yaml.md` template, which is being authored in Decision 1's M1 fix as Path A).

**Verdict: Approve.** No additional template work required beyond M1.

## Closure-Phase Sidebar — Resolution (b): Waive live verification

The synthetic Playwright spec `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` is the closure-time pin for the Phase 7 dropdown UX fix. The agent-browser closures at ftc-5-1, ftc-6-1, ftc-7-1, and ftc-7.5-1 time stand as the live-verification trace. Live verification waived; the regression-net invariant verification (baseline → reverted → restored asset-hash chain) is byte-equivalent at the hook level to the live agent-browser reproductions.

Reference: lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4).

## Routing

Decision 1 is REQUEST_CHANGES with scoped fixes → the pipeline continues to `review-fix` for the M1, M2, M3, M4, L2 inline remediations. M5 is recorded as a process observation. L1 is accepted out-of-scope.

After review-fix completes, the pipeline routes to `documentation` for the closure session note + commit message authoring.

## Next Step

review-fix
