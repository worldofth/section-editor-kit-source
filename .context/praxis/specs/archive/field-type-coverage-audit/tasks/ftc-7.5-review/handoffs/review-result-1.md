# Review Result — ftc-7.5-review (Iteration 1)

## Verdict

**REQUEST_CHANGES**

Two Medium cross-source-parity findings (M1, M2) require remediation before Phase 7.5 closes. One Low finding (L1) is informational. No Critical or High findings. All mechanical validations re-run at review time pass; the dual-site agent-browser browser-gate passed cleanly.

## Report Location

`/data/projects/wp-component-editor/.context/praxis/specs/field-type-coverage-audit/reviews/phase-7.5-review.md`

The report follows the master template's three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) with the four pre-spine headers (Summary / Changes Overview / Validation Results / What's Good) and the Phase 7.5-specific appendices (A Group-Narrowing Disposition / B Cross-Source Schema Parity Verdict / C YAML Migration Audit Trail / D Predecessor-Scaffolding-Cleanup Audit) appended after Section 3.

## Findings Summary

| Severity | Count | IDs |
|---|---|---|
| Critical | 0 | — |
| High | 0 | — |
| Medium | 2 | M1, M2 |
| Low | 1 | L1 |

### M1 — Coverage table Column Glossary references stale `compound-fields` group name

`.context/praxis/diagrams/architecture/field-type-coverage.md` line 31 (Column Glossary, "Feature group" row) reads `appear in **two** groups: \`compound-fields\` and \`google-maps\``. After Phase 7.5 the actual group name is `compound-fields-premium`. The data rows correctly use the new name; the legend was missed. `cross-source-schema-parity` (weight 5) discipline violation.

Fix: one-word edit (`compound-fields` → `compound-fields-premium`).

### M2 — Prevention diagram references stale spec.md heading

`.context/praxis/diagrams/architecture/field-type-addition-surface.md` line 237 (Cross-references → Phase 5 free→pro YAML migration) reads `see \`spec.md\` Architecture Overview "Free/pro YAML topology (after Phase 5)"`. The spec.md heading was renamed to "after Phase 7.5" in this phase's diff; the cross-reference at line 237 still names the old heading. The phrase "11 misplaced premium YAMLs" in the same sentence is correctly defensible as historical narrative about Phase 5 itself, but the heading reference is drift.

Fix: edit `(after Phase 5)` → `(after Phase 7.5)` or drop the parenthetical for future-proofing.

### L1 — Duplicate checkpoint screenshots

`tasks/ftc-7.5-1/handoffs/screenshots/` contains four PNG files but only two distinct images (checkpoint-01 ≡ checkpoint-02 by md5; checkpoint-03 ≡ checkpoint-04 by md5). The factual evidence is intact (one frame per site) but the four filenames imply four unique proof points. Recommend deduplicating to two filenames or capturing two genuinely distinct frames per site.

## What Passed

- All five mechanical validations (type-check, lint, test 130 files / 2037 tests, build, lint:config:field-types) clean at review time.
- Dual-site agent-browser scenario passed asymmetrically: free site shows three reclassified types + hides all eight still-premium types; premium site shows all 39 picker entries.
- All three YAML migrations R100 with full history chain (e1775138 → 714e61f6 → cev2-1-x). Byte-identical content; pure renames.
- Zero hits for the standalone `compound-fields` group key in production code (`src/`, `vite-plugins/`, `build-profiles/`); `refactors-replace` introduce-new-then-delete-old discipline executed cleanly at the code level.
- Two-place feature-flag-constants updates in lockstep across `feature-flags.d.ts` and `vite.config.ts` for the two new group constants.
- Zero historical artefacts mutated; the predecessor-scaffolding-cleanup discriminator-grep classification (2 forward-looking updates, all historical narrative left unchanged) cross-checks correctly.
- spec.md Free/pro YAML topology table + AC#6 + follow-up prose all updated to post-Phase-7.5 state.

## Lesson Disposition

All six prescribed lessons demonstrably fired in the diff. Five marked EFFECTIVE (refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift, live-user-reproductions-belong-to-agent-browser-not-playwright, feature-flag-constants-live-in-two-places, discovery-first-scope-expansion-vs-phase-boundary-deferral). One marked EFFECTIVE-WITH-GAPS (cross-source-schema-parity — bulk of targets MATCH; two prose-level parity misses surface as M1 and M2).

Section 2 of the report suggests a sub-discipline sharpening on `cross-source-schema-parity` (weight 5) to add a fourth operational sub-discipline: "renamed-identifier sweep across legend, glossary, and cross-reference prose, not just data rows / code symbols". The M1/M2 misses are exactly this shape — the prophylactic would close the friction surface.

## Template Catalogue Recommendations

Three recommendations in Section 3:

- **R1** (medium): add an evaluator-template note that `npm run build` (Phase 1 mechanical check) builds only the premium profile; build:free must run explicitly when source changes touch build-profile or feature-flag files.
- **R2** (medium): add a "touch the audit-time twin artefact" step to refactor.md generators when the deliverable closes ❌ cells in a coverage/audit table — prevents stale-cell accumulation.
- **R3** (low): one-line addition to the agent-browser skill's common-patterns docs on URL-quoting for query-parameter URLs in zsh.

## Suggested Remediation Path

Route to review-fix. The remediation diff is ≤6 lines of doc edits:

- Edit `field-type-coverage.md` line 31: `compound-fields` → `compound-fields-premium`
- Edit `field-type-addition-surface.md` line 237: `(after Phase 5)` → `(after Phase 7.5)` (or drop the parenthetical)
- Optional L1: deduplicate or rename `checkpoint-01..04-*.png` so each filename has a unique payload

No source-code change required. After remediation, Phase 7.5 is APPROVE-ready and Phase 8 (kitchen-sink extension) can begin per the dependency chain.

## Human Decision Gate

Per the canonical REQUEST_CHANGES routing in the master template and the project's `pause-at-create-next-tasks review decision gate` discipline: present these findings to the human, wait for APPROVE / REQUEST_CHANGES / REDO direction. Do NOT pre-apply any of the suggested remediations.
