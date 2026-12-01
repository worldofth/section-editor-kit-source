# Review-Fix Result — ftc-7.5-review (Iteration 1)

## Summary

All three human-approved scoping decisions applied inline. No task creation; no sub-phase. The full fix set lands as ≤30 lines of doc / template edits plus the deletion of two duplicate screenshot artefacts. All validations clean.

- **Decision 1 (Code Findings)**: REQUEST_CHANGES → M1, M2, L1 all fixed inline.
- **Decision 2 (Lessons)**: Approved → `cross-source-schema-parity` summary sharpened with a fourth sub-discipline (renamed-identifier prose sweep); detail file extended in lockstep.
- **Decision 3 (Templates)**: Approved → R1 (evaluator/prompt.md free-bundle preflight note), R2 (generator/refactor.md "Touch the Audit-Time Twin" step), R3 (agent-browser SKILL.md URL-quoting common-pattern) all landed.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1 — Coverage table Column Glossary stale `compound-fields` reference | Medium | Fixed | `.context/praxis/diagrams/architecture/field-type-coverage.md` line 31: `compound-fields` → `compound-fields-premium`. One-word edit; data rows already correct, this brings the legend prose into parity. |
| M2 — Prevention diagram cross-reference names old spec.md heading | Medium | Fixed | `.context/praxis/diagrams/architecture/field-type-addition-surface.md` line 237: `(after Phase 5)` → `(after Phase 7.5)`. The reviewer offered "drop the parenthetical for future-proofing" as an alternative, but the human-decision handoff explicitly named "(after Phase 7.5)" as the target text; applied per human instruction. Heading verified against `spec.md` line 136 (matches "(after Phase 7.5)"). |
| L1 — Duplicate checkpoint screenshots | Low | Fixed | Deleted `checkpoint-02-free-picker-three-types-visible.png` (byte-identical to checkpoint-01 by md5 `af30f2e7...`) and `checkpoint-04-premium-picker-coverage-intact.png` (byte-identical to checkpoint-03 by md5 `ec092c59...`). Updated `tasks/ftc-7.5-1/handoffs/evaluator-result-1.md` `browser_checkpoints` block from four entries to two, merging each pair's descriptive content into the surviving entry's `description` field. Added a one-line review-fix note below the YAML block explaining the consolidation so the historical record is interpretable. Two distinct artefacts remain (one per site), each with a unique md5 and a fully descriptive filename. |

## Deferred Findings

None. The human's Decision 1 named M1, M2, and L1; all three are fixed.

## Lesson Changes Applied

- **`cross-source-schema-parity` (weight 5, no weight change)** — Summary sharpened from "Three subdisciplines" to "Four subdisciplines". The fourth sub-discipline is the renamed-identifier prose sweep, with verbatim wording aligned to the reviewer's proposed text from Section 2 Action 2 and naming both Phase 7.5 misses (M1 coverage-table glossary, M2 prevention-diagram cross-reference) as the authoring evidence. Both the index.yaml `summary` field and the detail file (`lessons/cross-source-schema-parity.md`) `Discipline` numbered list updated; the detail file's discipline section now has a fifth numbered item that elaborates the operational shape (when the prose sweep is needed, what indicators trigger it, what grep-pattern forms to include). Weight remained at 5 — the reviewer's recommendation explicitly stated no weight change because the lesson is already at the maximum and the misses are localised, not systemic.
- No new lessons authored. Per the reviewer's Section 2: "No new lessons recommended. All findings in this phase are downstream applications of existing lessons."
- No deprecations or merges.
- No weight bump for `discovery-first-scope-expansion-vs-phase-boundary-deferral` (Section 2 Action 3 was advisory — "defensible, but not urgent — leave for now and revisit at full-spec review"). Human-decision approved Section 2 in aggregate but Action 3 was framed as "consider", and the reviewer's own recommendation was to leave the weight at 3 pending full-spec review. Holding at weight 3 per the reviewer's stated recommendation.

## Template Catalogue Changes Applied

- **R1 — `templates/evaluator/prompt.md`** (Bundle Freshness Check subsection): Added a "Phase 1 `npm run build` only rebuilds the premium profile" paragraph immediately after the subsection's framing prose and before the `stat -c` mechanical check. The paragraph names the trigger condition (build-profile / feature-flag / group-membership-affecting source files in the diff), prescribes `npm run build:free` (and `npm run build:premium`) as the proactive remediation, and cites `field-type-coverage-audit ftc-7.5-1` as the reference. The freshness check's downstream `stat -c` block remains the catch-all for any stale-bundle case; the new note is the proactive shape that prevents the round-trip when build-profile / feature-flag files appear in the diff.

- **R2 — `templates/generator/refactor.md`**: Added a new top-level subsection `### Touch the Audit-Time Twin Artefact (Coverage/Audit-Table Gap Closures)` between the existing `### Docker-Layout / Volume-Mount Audit ...` subsection and the prior "What's Being Removed — Annotate Git-Tracking Status" content (positioned to flow logically with the other audit / sweep disciplines). The subsection lists the mechanical four-step touch-the-table procedure, names the stale-cell-accumulation failure mode, cites `field-type-coverage-audit ftc-7.5-1` as the reference, and explicitly composes with `cross-source-schema-parity` (weight 5) so the lesson and the template-procedure point at each other.

- **R3 — `.claude/skills/agent-browser/SKILL.md`** (Common Patterns section): Added a new `### URL Quoting (zsh)` subsection as the first entry under Common Patterns. Provides a correct/wrong code-block example, names the failure mode (`no matches found` from zsh glob expansion of `?`), generalises to `&` and `file://` URLs with query-shaped fragments, and prescribes "default to double-quoting any URL the agent-browser CLI receives."

- **Composition-diagram sync status**: Reviewed and unchanged. R1 and R2 modify the body content of existing templates (`templates/evaluator/prompt.md` and `templates/generator/refactor.md`); neither template's purpose, applicability, or selection criteria changed. The composition-diagram's subsections for these two templates remain accurate. R3 is a docs edit to an out-of-tree skill file (`.claude/skills/agent-browser/SKILL.md`) and falls outside the composition-diagram's scope.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` → `tsc -b --noEmit` clean exit; no output |
| Lint | PASS | `npm run lint` → `eslint .` clean exit; no output |
| Tests | PASS | `npm run test -- --run` → 130 test files / 2037 tests / 0 failures (21.62s) |
| Build | N/A | No source-code edits in the fix; bundle behaviour unchanged. (Validation list was advisory under the prompt's "markdown-only edits don't compile" carve-out; ran the three mechanical checks above as the baseline-sanity pass.) |

## Cross-Source Parity Re-Verification (Spot-Check)

After applying M1 and M2, re-ran the spot-check that would have caught both misses if the prose-sweep sub-discipline had been in place:

- `rg "'compound-fields'"` across `.context/praxis/diagrams/architecture/` and `.context/praxis/specs/field-type-coverage-audit/spec.md` → zero hits for the standalone group-name reference in prose. The remaining hits are to `compound-fields-free` / `compound-fields-premium` (the live group names) and to archive-spec narrative under `.context/praxis/specs/archive/` (correctly historical, left alone).
- `rg "after Phase 5"` across the two diagram files + spec.md → zero hits for the renamed-heading cross-reference. The remaining `Phase 5` mentions in `field-type-addition-surface.md` and `spec.md` are correctly historical narrative about Phase 5 itself (the migration of 11 misplaced premium YAMLs) and not cross-references to a renamed heading.

Both M1 and M2 are now closed at the prose-sweep level.

## Files Changed

- `.context/praxis/diagrams/architecture/field-type-coverage.md` — M1 fix (legend prose)
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — M2 fix (cross-reference heading)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/evaluator-result-1.md` — L1 fix (browser_checkpoints consolidation + explanatory note)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/screenshots/checkpoint-02-free-picker-three-types-visible.png` — deleted (L1)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-7.5-1/handoffs/screenshots/checkpoint-04-premium-picker-coverage-intact.png` — deleted (L1)
- `.context/praxis/lessons/index.yaml` — summary update for `cross-source-schema-parity` (Action 2)
- `.context/praxis/lessons/cross-source-schema-parity.md` — discipline list item #5 added (Action 2)
- `.context/praxis/templates/evaluator/prompt.md` — R1 (Bundle Freshness Check note on Phase 1 build-only-premium)
- `.context/praxis/templates/generator/refactor.md` — R2 (Touch the Audit-Time Twin subsection)
- `.claude/skills/agent-browser/SKILL.md` — R3 (URL Quoting common pattern)

## Recommend Re-Review

Yes — Phase 7.5 was REQUEST_CHANGES with two Medium and one Low finding all surfacing inside doc-corpus prose; the inline fixes are bounded but a confirmatory re-review pass through `phase-7.5-re-review.md` would close the loop and let the orchestrator advance to Phase 8 (kitchen-sink extension) with explicit APPROVE-ready provenance.

## What This Review-Fix Did NOT Do

- Did NOT run `git add` / `git commit` / `git push` — orchestrator owns commits.
- Did NOT spawn sub-agents.
- Did NOT modify any historical handoffs / progress sessions other than the targeted L1 consolidation of `evaluator-result-1.md`'s `browser_checkpoints` block (the L1 finding is specifically about that block's accuracy; consolidating from 4 stale entries to 2 honest ones is the fix the reviewer prescribed).
- Did NOT bump any other lesson weights — per Section 2 Action 3 the reviewer recommended leaving `discovery-first-scope-expansion-vs-phase-boundary-deferral` at weight 3 pending full-spec review.
- Did NOT create new lessons — per Section 2: "No new lessons recommended."
- Did NOT modify `templates/composition-diagram.md` — the R1/R2 edits are in-template content changes that don't shift template purpose, applicability, or selection; R3 is out-of-tree (agent-browser skill).
