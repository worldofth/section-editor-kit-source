# Review — ftc-1-review: Phase 1 review (Coverage Table)

You are conducting a single-phase code review for Phase 1 of the `field-type-coverage-audit` spec. Phase 1 has one implementation task — `ftc-1-1`, which authored `.context/praxis/diagrams/architecture/field-type-coverage.md`, a hand-maintained reference table snapshotting every field type's compliance against the touchpoint surface. The base methodology is `templates/review/phase-review.md`; this prompt adapts that template with one phase-specific appendix.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Phase Context

- **Spec**: `field-type-coverage-audit` (a hybrid audit + remediation + UX-fix + infrastructure-hardening spec)
- **Phase**: 1 — Coverage Table
- **Phase tasks**: `ftc-1-1` (implementation) + this review
- **Spec path**: `.context/praxis/specs/field-type-coverage-audit/`
- **Phase deliverable**: `.context/praxis/diagrams/architecture/field-type-coverage.md`
- **Prescribed lesson on ftc-1-1**: `two-pass-acceptance-audit` (weight 3) — load-bearing for the table's accuracy
- **Validations on ftc-1-1**: `[]` (markdown deliverable, no automated runtime check)

## Phase-Specific Focus Areas

In addition to the standard review methodology (analysis dimensions, task design assessment, template evolution analysis, lesson alignment, severity categories), this phase has two phase-specific concerns the reviewer must explicitly verify:

1. **Coverage-table-vs-codebase parity.** The table's accuracy is the load-bearing acceptance signal — if the baseline ❌ cells do not match reality, downstream phases plug the wrong gaps and the spec's whole audit-and-close arc lands on a bad foundation. The two-pass-acceptance-audit lesson was applied at both generator and evaluator boundaries during ftc-1-1; this review is the third independent re-walk. Appendix A below operationalises this concern.

2. **Misplaced-premium-YAMLs and global-section-gap annotation completeness.** Phase 5 will migrate 11 YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) from the free plugin's directory to the pro plugin's directory; the migration scope is read from this coverage table. A missing annotation on any of the 11 handles leaks straight into a Phase 5 oversight. Phase 6 authors `global-section.yaml`; a missing or wrong row for `global-section` causes the same kind of leak. Appendix A audits the count.

## Context Loading Procedure

Follow the base template's context loading procedure, scoping to Phase 1:

1. Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Identify the Phase 1 tasks (`ftc-1-1` and this review). Note statuses, complexity, deviations, and the `lessons` array on `ftc-1-1`.

2. Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` is `ftc-1-1`. Read every matching session `.md` file (likely just one for a clean pass, more if there were retries).

3. Read `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/task-creation-result.md` to understand the task author's intentions.

4. Read all of `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-*.md` (latest iteration if multiple), `evaluator-result-*.md`, and `documentation-result-*.md`. Also read the three `process-reflection-*.md` files.

5. Check for a previous review report: glob `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md` and `phase-1-re-review.md`. If a previous report exists, this is a re-review (verification pass after remediation).

6. Run `cd /data/projects/wp-component-editor/ && git log --oneline -20` to find the Phase 1 commits.

7. Run `cd /data/projects/wp-component-editor/ && git diff <phase-start-commit>..HEAD` to see all changes. The expected diff scope is the new file under `.context/praxis/diagrams/architecture/field-type-coverage.md` plus the task-folder handoff artefacts and progress/index entries. Re-review scoping: if this is a re-review, scope the diff to remediation commits only.

8. Read `.context/praxis/lessons/index.yaml` for lesson summaries. For the prescribed lesson `two-pass-acceptance-audit`, read the detail file at `.context/praxis/lessons/two-pass-acceptance-audit.md`.

9. Read `.context/praxis/config/commands.json` for validation commands.

10. Read the deliverable `.context/praxis/diagrams/architecture/field-type-coverage.md` in full. This is the load-bearing artefact under review.

11. Read `.context/praxis/specs/field-type-coverage-audit/spec.md` (sections: Architecture Overview > Coverage table row shape; Acceptance Criteria; Assumption Validation Log row A5) and `project-plan.md` Phase 1 section.

## Analysis Dimensions

Follow the base template's analysis dimensions. The dimensions most likely to surface findings on a markdown-only deliverable are:

- **Pattern consistency**: Does the coverage table's frontmatter shape match the sibling architecture diagrams (`overall-architecture.md`, `wordpress-integration-bridge.md`)? Does the body structure (H1 + intro + legend + table + "Known gaps" + "How to update") match the prompt's prescribed shape?
- **Assumption validation log**: Phase 1 validates spec assumption A5 ("Phase 1's coverage table is the canonical missing-field list"). Was the row updated from `Pending` to `Confirmed` (or another lifecycle state)? If not, that's a Medium finding per the base template's "Assumption validation log" dimension.
- **Test coverage**: Inapplicable for a pure-markdown deliverable; the two-pass-acceptance-audit lesson is the discipline that substitutes for runtime test coverage.

Security, type safety, performance, and logic correctness are inapplicable for this phase's markdown-only surface; do not invent findings in these dimensions.

## Task Design Assessment

Read `tasks/ftc-1-1/handoffs/task-creation-result.md` and compare the task author's stated intentions against the actual execution:

1. **Prompt effectiveness**: Did the generator produce the table with the prescribed structure (frontmatter shape, H1 + intro + legend + N-row table where N matches the FieldType union's runtime member count — 43 at task-creation time — + Known gaps + How to update)? Where did the generator follow the prompt faithfully, and where did it deviate?

2. **Prompt issues**: Were any generator struggles traceable to ambiguous or missing instructions? Cite specific friction from `process-reflection-generator.md`.

3. **Template catalogue usage**: Was `generator/general.md` the right template for a hand-walk-yielding-a-single-markdown-artefact task? Was `evaluator/prompt-markdown-only.md` the right evaluator variant? Were Phase A (two-pass acceptance audit) and Phase Po skip both correctly applied?

4. **Validations accuracy**: Was the empty `validations` array on `ftc-1-1` correct? Did Phase A catch the failure modes a runtime test would have caught? Or did the evaluator's two-pass audit miss something a future Phase 10 re-walk could discover?

Cite specific friction observations from the process reflections; route any prompt improvement recommendations to Section 3 (Template Catalogue Recommendations).

## Lesson Alignment Verification

The task's `lessons` array is `[two-pass-acceptance-audit]`. Three-step verification:

1. **What was prescribed**: `two-pass-acceptance-audit` (weight 3).
2. **What was self-reported**: The generator's handoff should state Pass 1 authored the table and Pass 2 spot-checked 5 rows per column with verbatim Bash commands. The evaluator's handoff should state Phase A ran with Pass 1 (handoff substantiveness) and Pass 2 (independent re-read).
3. **What the evidence shows**: Re-read both handoffs; confirm the Pass 2 work actually happened (look for concrete row IDs spot-checked, concrete Bash commands quoted, concrete cell adjustments if any).

A handoff that claims `lessons_applied` but does not show Pass 2 evidence is a Lesson Alignment finding (Medium).

## Process Observations

Read the three `process-reflection-*.md` files for `ftc-1-1` (generator, evaluator, documentation). Aggregate the tool-call friction patterns. Common Phase 1 friction patterns to look for:

- Multi-Read iterations across the 14 source files (Read tool returning partial content, needing re-Reads to assemble the column data)
- `rg` patterns that needed refinement for the 374-cell spot-check
- Frontmatter shape drift between the new file and the sibling architecture diagrams
- Two-pass workflow friction (Pass 2 surfacing cell adjustments that required mid-flight edits)

Route observations to Section 1 sub-section "Process Observations" and Section 3 "Pattern Observations".

## Validation Results

Run validation commands from `config/commands.json`:

- **Type-check** (`npm run type-check`): unchanged from baseline expected — the coverage table is markdown, not source code.
- **Lint** (`npm run lint`): unchanged from baseline expected.
- **Tests** (`npm run test --`): unchanged from baseline expected.
- **Build** (`npm run build`): unchanged from baseline expected.

The expected result on all four is "unchanged from baseline" — Phase 1 modifies no source code. A regression in any of these is an out-of-scope finding pointing at environment drift or a generator scope-creep that needs to be caught. Per `test-failures-never-out-of-scope` (weight 5), any red gate must be flagged regardless of whether this phase caused it.

## Severity Categories and Output Format

Follow the base template's three-section spine VERBATIM. The output report saved to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md` has:

- Pre-spine headers: `## Summary`, (optional `## Re-Review Status` if re-review), `## Changes Overview`, `## Validation Results`, `## What's Good`
- **Section 1: Code Findings** with `### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)` and `### Process Observations` (sub-sections: Common Friction Points, Effective Patterns, Prompt Improvement Recommendations)
- **Section 2: Lesson Recommendations** with `### Prescribed vs Applied Analysis` and `### Suggested Actions`
- **Section 3: Template Catalogue Recommendations** with `### Task Design Assessment`, `### Manifest Summary` (table), `### Pattern Observations`, `### Specific Recommendations`
- `## Phase 1-Specific Analyses` containing Appendix A (see below)
- Final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`

Findings use the severity-prefix-and-number scheme (`C1`, `H1`, `M1`, `L1`) per Section 1's structure. Empty severities still keep their headings (e.g., `### Critical (C)` with body "No critical findings.").

Section 2 and Section 3 are NOT subordinated to Section 1. Each is equally prominent. Empty sections still keep their headings. "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear in the report.

---

## Appendix A — Coverage Table Reality-Audit

**Purpose**: independently re-walk every row of `.context/praxis/diagrams/architecture/field-type-coverage.md` against the source-of-truth files it cites. This is the third pass on the table's accuracy (after the generator's Pass 2 self-audit and the evaluator's Phase A two-pass audit). At review level, the value is in catching anything both prior passes missed and in confirming the spec's load-bearing baseline holds.

This appendix appears AFTER Section 3 and BEFORE the final `## Recommendation` block. Do not let it balloon into a pseudo-spine section — the spine remains non-negotiable.

### A1 — Row count vs FieldType union

Read `src/types/index.ts` lines 39–65 (verify the actual range at review time; the offsets are advisory). Count the literal members of the `FieldType` union. Reliable counting command:

```
cd /data/projects/wp-component-editor/ && awk 'NR>=40 && NR<=65' src/types/index.ts | rg -o "'[a-z][a-z-]*'" | sort -u | wc -l
```

At task-creation time this returned **43** — the spec's earlier "34" framing was stale and is being corrected by ftc-1-1's deliverable. If the runtime count is something other than 43 at review time, that's a legitimate signal of either (a) a sibling spec landing a field-type addition/removal since ftc-1-1 ran, or (b) ftc-1-1 mis-counted. Read ftc-1-1's generator-result handoff Deviations section to discriminate.

Then count the coverage table's data rows:

```
cd /data/projects/wp-component-editor/ && rg -c '^\| [a-z]' .context/praxis/diagrams/architecture/field-type-coverage.md
```

The leading `| ` plus lowercase first-character regex targets data rows (the field-type handles are all lowercase) and naturally excludes the separator row (`|---|...`) which has no space after the pipe. The count should match the FieldType union's runtime member count. A divergence the generator or evaluator did not catch is a Critical or High finding (the table's row contract is broken).

### A2 — Misplaced-premium-YAMLs annotation count

Run:

```
cd /data/projects/wp-component-editor/ && rg -c -F 'should be pro' .context/praxis/diagrams/architecture/field-type-coverage.md
```

MUST equal at least 11 (one annotation per misplaced premium handle: post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed). Run individual checks per handle to confirm each is annotated:

```
cd /data/projects/wp-component-editor/ && for handle in post-object taxonomy user menu address map location link icon block-padding oembed; do
  echo "=== $handle ==="
  rg -F "$handle" .context/praxis/diagrams/architecture/field-type-coverage.md | rg -F 'should be pro'
done
```

A missing annotation on any of the 11 handles is a High finding (Phase 5's migration scope is read from this table; a missing annotation produces a Phase 5 oversight). Quote the row and the surrounding context.

### A3 — Global-section row exists and flags the gap

Run:

```
cd /data/projects/wp-component-editor/ && rg -n '^\| global-section' .context/praxis/diagrams/architecture/field-type-coverage.md
```

MUST return exactly one hit. Read that row's cells. The YAML-location column must contain `missing` and ❌. A row that omits the `missing` annotation, or omits the ❌, is a High finding (Phase 6's scope is read from this row).

### A4 — Five-row spot-check against source-of-truth

Pick 5 rows from across the table — at minimum the canonical bellwethers below. For each, verify the row's cells against the source-of-truth files by running the prescribed Bash commands and quoting the results.

- **`text`** (a core field): tier `free`, eager (`EAGER_FIELD_COMPONENTS`), no feature flag (group is `core-fields` which has a `__FEATURE_GROUP_CORE_FIELDS__` group flag but no per-field flag), `<HANDLE>.yaml` exists in free directory.
  ```
  rg -n -F "'text'" src/components/fields/FieldRenderer.tsx
  ls site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml
  ```

- **`post-object`** (a premium relational field): tier `premium`, lazy, feature flag `__FEATURE_FIELD_POST_OBJECT__`, group `wordpress-relational`, YAML currently in free (the misplacement), kitchen-sink coverage typically ❌.
  ```
  rg -n -F '__FEATURE_FIELD_POST_OBJECT__' vite-plugins/feature-flags.d.ts vite.config.ts
  rg -n -F "'post-object'" vite-plugins/feature-flags.ts
  ls site/web/app/plugins/wp-component-editor*/configs/field-types/post-object.yaml
  ```

- **`tab`** (control-plane internal): most cells `N/A` (no React component of its own — consumed by TabsField), no YAML by design.
  ```
  ls src/components/fields/TabField.tsx 2>&1
  ls site/web/app/plugins/wp-component-editor*/configs/field-types/tab.yaml 2>&1
  ```

- **`global-section`** (the Phase 6 gap): tier `premium`, lazy, feature flag `__FEATURE_FIELD_GLOBAL_SECTION__`, group `global-sections`, YAML `missing ❌`.
  ```
  rg -n -F '__FEATURE_FIELD_GLOBAL_SECTION__' vite-plugins/feature-flags.d.ts vite.config.ts
  ls site/web/app/plugins/wp-component-editor*/configs/field-types/global-section.yaml 2>&1
  ```

- **`shortcode`** (the wpi-6 reference case): tier `premium`, lazy, feature flag `__FEATURE_FIELD_SHORTCODE__`, group `wordpress-shortcodes`, YAML in pro (the only premium YAML currently in the right place — the audit's reference for what Phase 5 will look like once migrated).
  ```
  rg -n -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts vite.config.ts
  ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml
  ```

For each cell that contradicts the source-of-truth, capture the cell value AND the contradicting evidence. Cell contradictions are High findings (Phase 10 would re-catch them, but at higher cost).

### A5 — Frontmatter shape parity

Read the first ~20 lines of `.context/praxis/diagrams/architecture/field-type-coverage.md` and compare against the first ~20 lines of `overall-architecture.md` and `wordpress-integration-bridge.md`. Confirm field set parity (`title`, `type`, `status`, `created`, `updated`, `spec`, `changelog`), indentation parity, and changelog-entry shape parity. The `type` value differs intentionally (`reference` vs `flowchart`); record this as an acceptable variant. Other drift is a Medium finding.

### A6 — Legend / Known-gaps / How-to-update completeness

Verify the body has three sections after the table:

- **Legend** (under H2 or a bolded sub-section): explains ✅, ❌, `N/A` semantics. A missing or vague legend is a Medium finding.
- **Known gaps and the phases that close them** (H2): explicitly names Phase 5 (premium YAML migration), Phase 6 (global-section YAML), Phase 8 (kitchen-sink extension). Phase 7 (dropdown fix) is not a coverage-table cell but may be mentioned. A section that lists gaps without citing closing phases is a Medium finding.
- **How to update this table** (H2): closes the maintenance loop. Pointer at Phase 2's prevention diagram (`field-type-addition-surface.md`) is preferred; a TODO note or a pointer at `spec.md` is acceptable until Phase 2 lands. Missing section is a Medium finding.

### A7 — Assumption Validation Log row A5

Read `.context/praxis/specs/field-type-coverage-audit/spec.md`'s Assumption Validation Log. Row A5 ("Phase 1's coverage table is the canonical missing-field list") should have moved from `Pending` to `Confirmed` after ftc-1-1's clean pass. If the row is still `Pending`, the documentation step missed Step 3a (Assumption Validation Log Audit) — a Medium finding (drives a small Edit to `spec.md`, not a code change).

### Appendix A — Summary (Findings Roll-up)

This sub-section summarises the appendix's seven sub-checks (A1–A7) as a single tally. It is the close of Appendix A, not a peer of A1–A7 — its role is to feed Section 1 / Section 2 / Section 3 with a consolidated view of what the reality-audit surfaced.

Tally per-severity:

| Sub-check | Finding count | Severity bucket (Critical / High / Medium / Low) | Routed to |
|-----------|---------------|---------------------------------------------------|-----------|
| A1 (row count) | N | C or H if mismatch, none if match | Section 1 |
| A2 (misplacement count) | N | H if below 11 | Section 1 |
| A3 (global-section row) | N | H if row missing or annotation wrong | Section 1 |
| A4 (five-row spot-check) | N | H per cell contradiction | Section 1 |
| A5 (frontmatter parity) | N | M per drift | Section 1 |
| A6 (legend / known-gaps / how-to-update) | N | M per missing section | Section 1 |
| A7 (Assumption Log A5) | N | M if still Pending | Section 1 |

Critical/High findings here typically map to Section 1 Critical or High findings (so a Critical in A1 = C-something in Section 1). Medium and Low findings here may be routed to Section 1 Medium / Low or to Section 2 / Section 3 as appropriate.

The recommendation surfaces in the final `## Recommendation` block (immediately after Appendix A closes) per the base template's verdict scheme (APPROVE / REQUEST_CHANGES / BLOCK). Appendix A itself is not a recommendation surface — it feeds the spine sections; the spine sections feed the Recommendation.

---

## Output Format

Save the report to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-review.md`. If this is a re-review, save to `.context/praxis/specs/field-type-coverage-audit/reviews/phase-1-re-review.md` instead (preserves the original as audit trail).

The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by Appendix A and the final decision. Do not subordinate any section to the others. Use the structural scaffold from the base template (`.context/praxis/templates/review/phase-review.md`) Output Format block byte-for-byte, with Appendix A inserted under `## Phase 1-Specific Analyses`.
