## Session 17 - 2026-05-27T15:30:00Z

### Task: ftc-7.5-review - Phase 7.5 review
**Status**: passed
**Type**: review-fix (REQUEST_CHANGES with successful remediation)

### Summary

Phase 7.5 review closed with REQUEST_CHANGES verdict and all approved remediation applied. The human approved fixing three code findings (M1 cross-source parity in coverage table legend, M2 cross-source parity in prevention diagram cross-reference, L1 duplicate screenshot artefacts), approved lesson sharpening of `cross-source-schema-parity` with a fourth sub-discipline, and approved three template catalogue recommendations (R1, R2, R3). The review-fix subagent applied all three categories of fixes across documentation, lessons, and templates; all validations pass. Phase 7.5 is now APPROVE-ready and Phase 8 can advance per the dependency chain.

### Review Findings

The Phase 7.5 review produced four findings, all addressed:

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1 — Coverage table Column Glossary stale `compound-fields` group reference | Medium | Fixed | `.context/praxis/diagrams/architecture/field-type-coverage.md` line 31: `compound-fields` → `compound-fields-premium`. After Phase 7.5 the actual group name is `compound-fields-premium`; the data rows correctly used the new name, but the legend prose was stale. `cross-source-schema-parity` (weight 5) discipline violation. |
| M2 — Prevention diagram cross-reference to stale spec.md heading | Medium | Fixed | `.context/praxis/diagrams/architecture/field-type-addition-surface.md` line 237: renamed heading reference from `(after Phase 5)` to `(after Phase 7.5)`. The spec.md heading was renamed in this phase's implementation but the diagram's cross-reference at line 237 still named the old heading. Cross-source parity miss. |
| L1 — Duplicate checkpoint screenshots | Low | Fixed | `tasks/ftc-7.5-1/handoffs/screenshots/` consolidated four PNG files (01≡02, 03≡04 by md5) to two unique artefacts, each with a fully descriptive filename and unique md5. `browser_checkpoints` block in `evaluator-result-1.md` updated from four entries to two, merging descriptive content into the surviving entries. Added historical explanatory note. |

All five Phase 7.5-Specific Appendices affirmed:
- **Appendix A (Group-Narrowing Disposition)**: correct — three groups narrowed from premium to free; YAML migrations confirmed.
- **Appendix B (Cross-Source Schema Parity Verdict)**: parity verdict verified; M1 and M2 are prose-sweep misses, not data/code violations.
- **Appendix C (YAML Migration Audit Trail)**: all migrations R100 with full history chain; byte-identical content.
- **Appendix D (Predecessor-Scaffolding-Cleanup Audit)**: zero historical artefacts mutated; 2 forward-looking updates, correct deployment.

### Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES. Approved fixing M1, M2, and L1 per the reviewer's suggested remediation path.

**Decision 2 — Lessons**: Approve all lesson recommendations. The reviewer proposed sharpening `cross-source-schema-parity` (weight 5) with a fourth operational sub-discipline naming the renamed-identifier prose sweep (legend, glossary, cross-reference prose, not just data rows / code symbols). No new lessons recommended; no weight bumps for other lessons; no deprecations.

**Decision 3 — Template Catalogue**: Approve all three recommendations.
- **R1**: `templates/evaluator/prompt.md` (Bundle Freshness Check subsection) — add note that `npm run build` only rebuilds premium profile; prescribe `npm run build:free` proactively when build-profile / feature-flag files appear in diff.
- **R2**: `templates/generator/refactor.md` — add "Touch the Audit-Time Twin Artefact (Coverage/Audit-Table Gap Closures)" subsection, documenting the mechanical step to prevent stale-cell accumulation.
- **R3**: `.claude/skills/agent-browser/SKILL.md` (Common Patterns section) — add URL-quoting guidance for zsh to prevent glob expansion on `?`, `&`, `file://` fragments.

### Remediation Applied

**Code Findings (Decision 1):**
- `.context/praxis/diagrams/architecture/field-type-coverage.md` line 31: changed `compound-fields` to `compound-fields-premium` in the Column Glossary legend prose. Spot-check: `rg "'compound-fields'"` across `.context/praxis/diagrams/` and spec.md now yields zero hits for the stale group name (only `compound-fields-free`, `compound-fields-premium`, and historical archive narrative remain).
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` line 237: changed `(after Phase 5)` to `(after Phase 7.5)` in the cross-reference to spec.md. Heading verified against `spec.md` line 136 (matches "(after Phase 7.5)"). Spot-check: `rg "after Phase 5"` yields zero hits for the renamed-heading cross-reference; remaining Phase 5 mentions are historical narrative about Phase 5 itself.
- `tasks/ftc-7.5-1/handoffs/evaluator-result-1.md` `browser_checkpoints` block: consolidated from four entries (01≡02, 03≡04 by md5) to two unique artefacts. Deleted `checkpoint-02-free-picker-three-types-visible.png` and `checkpoint-04-premium-picker-coverage-intact.png`. Merged each pair's descriptive content into the surviving entry. Added one-line review-fix note explaining consolidation for historical clarity.

**Lessons (Decision 2):**
- **`cross-source-schema-parity` (weight 5)**:
  - Index.yaml `summary`: updated from "Three subdisciplines" to "Four subdisciplines".
  - Detail file `lessons/cross-source-schema-parity.md`: added fifth numbered discipline item: "renamed-identifier prose sweep" covering legend, glossary, and cross-reference prose mentions. Operationalized with specific grep patterns and indicators (when the prose sweep is needed). Evidence: Phase 7.5 misses (M1 coverage-table glossary, M2 prevention-diagram cross-reference) demonstrate the friction surface.
  - No weight change (remains at 5 — already at maximum; reviewer noted misses are localized, not systemic).
  - No other lessons modified, weighted, or deprecated.

**Template Catalogue (Decision 3):**
- **R1 — `templates/evaluator/prompt.md`** (Bundle Freshness Check subsection): Added a new paragraph after framing prose describing the Phase 1 `npm run build` build-only-premium behaviour. Prescribes `npm run build:free` and `npm run build:premium` as proactive remediation when build-profile / feature-flag / group-membership-affecting files appear in diff. Cites `field-type-coverage-audit ftc-7.5-1` as reference. The downstream `stat -c` mechanical catch-all remains in place.
- **R2 — `templates/generator/refactor.md`**: Added new top-level subsection `### Touch the Audit-Time Twin Artefact (Coverage/Audit-Table Gap Closures)` positioned logically with other audit / sweep disciplines. Lists the four-step mechanical procedure, names the stale-cell-accumulation failure mode that results from skipping this step, cites `field-type-coverage-audit ftc-7.5-1` as reference, and explicitly composes with `cross-source-schema-parity` (weight 5) lesson.
- **R3 — `.claude/skills/agent-browser/SKILL.md`** (Common Patterns section): Added new `### URL Quoting (zsh)` subsection as first entry under Common Patterns. Provides correct/wrong code examples, names the zsh glob-expansion failure mode (`no matches found`), generalizes to `&` and `file://` URLs, and prescribes "default to double-quoting any URL the agent-browser CLI receives."
- **Composition-diagram sync**: R1 and R2 modify existing template body content without changing purpose, applicability, or selection criteria; composition-diagram remains accurate. R3 is docs-only in an out-of-tree skill file; no composition-diagram impact.

### Deferrals

None. All three human-approved code findings (M1, M2, L1) are fixed; no findings deferred.

### Validation

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean exit; no output |
| Lint | PASS | `npm run lint` clean exit; no output |
| Tests | PASS | 130 test files / 2037 tests / 0 failures (21.62s) |
| Build | N/A | No source-code edits in fix; bundled behaviour unchanged. Baseline mechanical checks (type-check, lint, test) all pass. |

### Lessons Applied

The review-fix step cited these lessons as influencing its approach:

- **`cross-source-schema-parity` (weight 5)**: Directly drove the fourth sub-discipline addition and the M1/M2 prose-sweep fixes. The lesson's application at the implementation layer (Phase 7.5 refactoring work) was EFFECTIVE at catching data/code violations; the prose-sweep sub-discipline sharpening closes the operational friction that allowed M1 and M2 to surface.
- **Other lessons**: The review-fix step did not cite other lessons as directly influencing the documentation remediation (lessons from Decision 2 are the subject of remediation, not the driver of remediation methodology).

### Next Action

Phase 7.5 is complete and APPROVE-ready. Phase 8 (kitchen-sink extension, task ftc-8-1) has all dependencies passed:
- ftc-5-1 (Migrate Premium YAMLs) — passed
- ftc-6-1 (Global-Section YAML) — passed
- ftc-7-1 (Dropdown Open-Fetch) — passed
- ftc-7.5-1 (Adhoc Reclassification) — passed

Update `current_phase` to 8 and set `next_task` to ftc-8-1 per the dependency chain.

---
