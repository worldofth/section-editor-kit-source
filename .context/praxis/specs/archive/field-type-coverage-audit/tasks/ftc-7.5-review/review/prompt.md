# Review Prompt — ftc-7.5-review

You are conducting the Phase 7.5 review of the `field-type-coverage-audit` spec. Phase 7.5 is an adhoc reclassification phase shipped between Phase 7 (dropdown UX fix) and Phase 8 (kitchen-sink extension). It contains a single substantive task (`ftc-7.5-1`) that reclassified three field types (`block-padding`, `link`, `icon`) from premium-tier to free-tier via build-profile + feature-flag-group split + YAML re-migration + cross-source documentation synchronisation.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template first for the universal review disciplines: the three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is **non-negotiable** and must appear in your report verbatim with equal prominence; the pre-spine headers (Summary, Changes Overview, Validation Results, What's Good) must precede Section 1; the sub-headers within Sections 2 and 3 (Prescribed vs Applied Analysis + Suggested Actions for Section 2; Task Design Assessment + Manifest Summary + Pattern Observations + Specific Recommendations for Section 3) must appear under their respective sections.

The sections below specialise the template with phase-specific focus areas. They **add to** the spine; they do not replace it.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## Context Loading

Follow the master template's Context Loading Procedure (steps 1-8). The specifics for Phase 7.5:

1. **Task index**: read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Phase 7.5's tasks: `ftc-7.5-1` (implementation) and `ftc-7.5-review` (this task).
2. **Progress sessions**: read `progress/index.yaml`; filter for sessions with `task_id: ftc-7.5-1`. Read every matching session `.md` file.
3. **Task-creation handoff**: read `tasks/ftc-7.5-1/handoffs/task-creation-result.md` to understand what the task author intended. This handoff names the load-bearing decisions (group-narrowing approach, cross-source synchronisation deliverables, predecessor-scaffolding cleanup classification).
4. **Generator and evaluator handoffs**: read the latest iteration of `tasks/ftc-7.5-1/handoffs/generator-result-*.md` and `evaluator-result-*.md`. The generator's "Lessons applied" section is the source for the Section 2 Prescribed-vs-Applied analysis.
5. **Previous review check**: glob `reviews/phase-7.5-review.md`. If a previous review exists, this is a re-review (verification pass after remediation). Adapt per the master template's Re-Review Verification discipline.
6. **Git history**: `git log --oneline` to identify Phase 7.5's commits. Phase 7.5 starts after the last Phase 7 commit (sha `09a82266` per repo state at task-authoring time — re-verify at execution; the actual commit boundary may differ).
7. **Git diff**: `git diff <phase-7-end-commit>..HEAD` for the full Phase 7.5 diff.
8. **Lessons**: read `lessons/index.yaml`. Read detail files for each of the six lessons prescribed in ftc-7.5-1: `refactors-replace`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `predecessor-scaffolding-cleanup-at-contract-shift`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `feature-flag-constants-live-in-two-places`, `cross-source-schema-parity`.
9. **Config**: read `.context/praxis/config/commands.json` for validation commands; re-run type-check, lint, test, build, lint-config-field-types at review time to confirm green.

## Phase-Specific Focus Areas

These focus areas inform Section 1's findings (code-level findings → Section 1) and Sections 2/3 (lessons + template catalogue → those sections). They do NOT become top-level sections in the report — the three-section spine is the report's only top-level structure outside Summary / Changes Overview / Validation Results / What's Good / appendices.

### Focus area F1 — Group-narrowing decision quality

ftc-7.5-1's load-bearing decision was splitting `compound-fields` into `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location) rather than enabling the broader group in `free.yaml`. Assess:

- Did the generator implement the split as prescribed by the prompt's Scope Decision section? If the generator chose a different shape (per-field overrides outside the group system, broad group enablement with React-side filtering, etc.), assess whether the chosen shape is structurally clean and preserves the "group membership = tier classification" invariant.
- Are the new group names consistent with the existing build-profile conventions? Bikeshed concerns are Low; structural concerns (the split breaks an existing consumer) are High.
- Did the generator sweep for stale `compound-fields` references repository-wide? Stale references in tests / build scripts / TypeScript types are High findings.

### Focus area F2 — Cross-source schema parity

The reclassification requires three cross-source artefacts to be updated in lockstep: the coverage table (`field-type-coverage.md`), the spec.md data-model table (lines 138-144), and the prevention diagram (`field-type-addition-surface.md`). Per the `cross-source-schema-parity` lesson (weight 5, fundamental), divergence between these sources is a load-bearing parity finding.

Assess:
- Coverage table: do the three reclassified field types' rows show Tier = `free` and YAML location = `free ✅`?
- Spec data-model table: are the three reclassified field types in the Free row (and removed from the Pro row)?
- Prevention diagram: if the diagram has per-field enumeration, are the three reclassified types reflected correctly?

If any artefact diverges from the implemented state, route as Section 1 finding (High severity — the parity discipline is weight 5, and downstream consumers like Phase 8's kitchen-sink author depend on accurate spec text).

### Focus area F3 — Predecessor scaffolding cleanup

ftc-5-1 shipped an "11 premium YAMLs" enumeration that ftc-7.5-1 partially invalidates (3 of the 11 reclassified to free). Per the `predecessor-scaffolding-cleanup-at-contract-shift` lesson (weight 2), the generator was instructed to discriminator-grep for the stale enumeration and classify each hit (stale enumeration → update; historical narrative → leave; forward-looking docs → update).

Assess:
- Did the generator's classification table in the handoff name every relevant hit?
- Did the generator correctly distinguish historical artefacts (must NOT edit) from forward-looking docs (must update)? Edits to historical artefacts are Medium findings (history mutation).
- Did any forward-looking doc retain the stale enumeration unchanged? That's a Medium finding (incomplete cleanup).

### Focus area F4 — Browser-gate sufficiency

Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), the dual-site agent-browser scenario is the browser-gate for this task. Phase 8 owns the kitchen-sink coverage carve.

Assess:
- Did the generator authoring stay within the agent-browser boundary? Any Playwright spec authored in this task's diff is a Critical scope violation.
- Did the evaluator's Scenario A (free site) confirm the three reclassified types APPEAR + the eight still-premium types do NOT appear?
- Did the evaluator's Scenario B (premium site) confirm all 14 picker-eligible types appear (regression-net for the group-split's effect on premium coverage)?
- Were screenshots captured at the asymmetric proof points (`checkpoint-02-free-picker-three-types-visible.png`, `checkpoint-04-premium-picker-coverage-intact.png` or equivalent)?

### Focus area F5 — Feature-flag-constants two-place discipline

Per `feature-flag-constants-live-in-two-places` (weight 2), any new compile-time constant requires both ambient `.d.ts` declaration and `vite.config.ts` define block entry.

Assess:
- Did the generator verify the per-field ambient + define constants for `__FEATURE_FIELD_BLOCK_PADDING__`, `__FEATURE_FIELD_LINK__`, `__FEATURE_FIELD_ICON__` remain intact?
- If the generator introduced new group-level constants (e.g., `__FEATURE_GROUP_COMPOUND_FIELDS_FREE__`), are they declared in BOTH places? Missing either side is a High finding (the build will produce a runtime ReferenceError or compile-time TS2304).

### Focus area F6 — Refactor discipline (introduce-new-then-delete-old)

Per `refactors-replace` (weight 4), the group split must remove the old `compound-fields` standalone entry entirely — no fallback, no dual-path, no compatibility shim.

Assess:
- `rg compound-fields` repository-wide should return zero hits for the standalone group identifier (outside historical artefacts in handoffs, progress sessions, pre-existing lessons that record the old shape).
- Did the generator update all call sites in the same task? Cross-task scaffolding cleanup may also apply if a Phase 5 / Phase 6 artefact references the old group name.

## Output Format — Spine + Appendices

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-7.5-review.md` (or `phase-7.5-re-review.md` if this is a re-review).

Follow the master template's Output Format scaffold verbatim with the four pre-spine headers (Summary / Changes Overview / Validation Results / What's Good), then Section 1 / Section 2 / Section 3 with their prescribed sub-headers, then a `## Phase 7.5-Specific Analyses` block containing four appendices, then `## Recommendation`.

### Phase 7.5-Specific Analyses (appendices)

**Appendix A — Group-Narrowing Disposition.** Captures the structural verdict on the `compound-fields` group split. Tabulate: (a) the new group names chosen by the generator, (b) the group membership distribution (which fields in `compound-fields-free`, which in `compound-fields-premium`), (c) the build-profile state in `free.yaml` and `premium.yaml`, (d) the result of the repository-wide `rg compound-fields` sweep (zero hits expected outside historical artefacts). If the generator chose a different shape than the prescribed group-split (e.g., per-field overrides), document the chosen shape and assess its quality.

**Appendix B — Cross-Source Schema Parity Verdict.** Independent reviewer re-read of the three cross-source artefacts (coverage table, spec.md data-model, prevention diagram). Tabulate per artefact: (a) the relevant rows / sections after the generator's edits, (b) the expected post-Phase-7.5 state, (c) verdict (MATCH / DIVERGE). Any DIVERGE row is a Section 1 Code Finding at High severity. The appendix is the load-bearing parity audit — without it, the spine alone does not surface the cross-source contract.

**Appendix C — YAML Migration Audit Trail.** Confirms the three YAML migrations preserve git history. Run `git log --follow site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml` (and the same for `link.yaml`, `icon.yaml`) — the chain should reach back through ftc-5-1's commit (`a29c4ca4` per repo state at task-authoring time; re-verify) to the pre-Phase-5 free-plugin location. Tabulate the rename chain for each file. Confirm content invariance: `git show <ftc-7.5-1-commit>:<new-path>` should match the pre-commit content (only the path changed, not the content). Any content drift is a Medium finding (the migration should be a clean rename, not a rename-plus-edit).

**Appendix D — Predecessor-Scaffolding-Cleanup Audit.** Independent reviewer grep for "11 premium" / "11 misplaced" / specific YAML basename enumerations in `.context/praxis/specs/field-type-coverage-audit/` and the broader `.context/praxis/` tree. For each hit, classify (historical / forward-looking) per the three-category framework from the task prompt. Compare against the generator's classification table. Disagreements at the actionable level (the reviewer thinks a hit should be edited; the generator left it; or vice versa) escalate as Medium findings. Confirm zero historical artefacts were mutated (edits to ftc-5-1's handoffs, progress sessions, task-creation-result are the canonical mutation failure mode).

## Recommendation

After the spine + appendices, recommend one of:

- **APPROVE**: Changes are sound; no findings at Critical or High; remediation is not needed before the spec proceeds to Phase 8.
- **REQUEST_CHANGES**: Issues need fixing; the human-decision step routes to review-fix for remediation.
- **BLOCK**: Critical issues must be resolved immediately; the most relevant task is marked `status: failed`.

For Phase 7.5, the canonical BLOCK candidates are:
- The reclassification didn't land at all in the free build (Scenario A failed; the three reclassified types still don't appear in the free picker).
- The group split broke premium coverage (Scenario B failed; one or more fields missing from the premium picker).
- Out-of-scope edits to React components, PHP, or Playwright specs.

Canonical REQUEST_CHANGES candidates:
- Cross-source parity divergence (Appendix B has DIVERGE rows).
- Predecessor-scaffolding-cleanup mis-classification (Appendix D has disagreements).
- Stale `compound-fields` references in forward-looking docs (incomplete cleanup per refactors-replace).

Canonical APPROVE: green mechanical gates, both browser scenarios pass, all four appendices return MATCH / CLEAN, zero High/Critical findings, Medium/Low findings (if any) deferrable.

Do not subordinate any of the three spine sections to the others. Each must appear with equal prominence. The phase-specific appendices come AFTER Section 3, BEFORE Recommendation, under a single `## Phase 7.5-Specific Analyses` header.
