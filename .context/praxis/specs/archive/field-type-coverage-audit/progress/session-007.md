## Session 7 - 2026-05-26T16:00:00Z

### Task: ftc-3-review - Phase 3 review (Field-Type JSON Schema)
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 3 review of `field-type-coverage-audit` concluded with APPROVE verdict on all findings and human decisions. The review covered the Phase 3 deliverable (ftc-3-1: the new `FieldTypeConfig` TypeScript interface, the schema-pipeline extension through `generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, and `post-process-schema.js`, plus the generated `field-type.schema.json` artefact and the wired `lint:config:field-types` validation). Reviewer recorded zero Critical / High / Medium findings; two Low findings (L1 stale "23 YAMLs" prompt count, L2 row-6 sweep-pattern false-negative) were both already self-reported by the generator/evaluator with no code defect landed. Three lessons verified applied (`schema-generation-invariant`, `cross-source-schema-parity`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`). Appendix A schema-pipeline parity audit all-clean across A.1–A.5.

### Review Verdict

**APPROVE** (no code remediation; lessons + templates only)

Human-decision confirmed all three Decision points as APPROVE / SKIP:

- **Decision 1 (Code Findings)**: SKIP — no code remediation required; L1 and L2 are prompt-side process observations already self-reported.
- **Decision 2 (Lesson Recommendations)**: APPROVE — promote `schema-generation-invariant` weight 1 → 2 + update detail file.
- **Decision 3 (Template Catalogue Recommendations)**: APPROVE all three (T1: generator/general.md Schema-pipeline checklist; T2: evaluator/prompt.md sweep-pattern guidance; T3: create-tasks + create-spec file-count-reference guidance).

### Review Findings

**Critical / High / Medium**: None.

**Low**:
- **L1** (ftc-3-1 prompt cited "23 existing field-type YAMLs"; actual is 37): generator surfaced the discrepancy in Acceptance Reasoning (d) and process-reflection; all 37 validated cleanly. Deferred per human SKIP decision; prevention codified in T3.
- **L2** (ftc-3-1 evaluator Phase X.1 row-6 used quoted-pattern sweep `rg -Fn "'field-type'"` that under-counts unquoted prose hits): evaluator correctly identified the false-negative, confirmed via direct Read, and rated PASS. Deferred per human SKIP decision; prevention codified in T2.

### Review-Fix Actions Applied

Review-fix scoped to lessons + templates only (Decision 1 SKIP). All four edits landed cleanly with zero remediation retries. No code-state files touched.

**Lesson Actions (Decision 2)**:

- **File**: `.context/praxis/lessons/index.yaml`
  - **Change**: Updated `schema-generation-invariant` entry — bumped `weight: 1` to `weight: 2` and rewrote `summary` to reflect the scaled-beyond-SectionConfig/PostTypeConfig discipline (now covers FieldTypeConfig and any future TS source-of-truth schema surface).
  - **Verification**: Read the entry confirms weight: 2 and summary cites the second application in ftc-3-1.

- **File**: `.context/praxis/lessons/schema-generation-invariant.md`
  - **Change**: Rewrote detail file end-to-end to reflect the broadened discipline. Added a "Second successful application — ftc-3-1" paragraph documenting the FieldTypeConfig pipeline extension, the untracked-NEW-file verification, and the two-step verify (`generate:schema` then `check:schema`). Extended "When it applies" with a pipeline-extension bullet. Extended "Counter-examples" with the `allOf/if/then` → `oneOf` post-processor reference. Extended "How to verify" with the independent `check:schema` step for pipeline-extension tasks. Rewrote "Validation" section to record both triggering cases (cef-5-2 origin + ftc-3-1 re-application) and articulate the soft-reading basis for the weight 1 → 2 promotion.
  - **Verification**: Read the file confirms the second-application paragraph is present and the Validation section names weight 2 with both cases cited.

**Template Catalogue Actions (Decision 3)**:

- **T1 — File**: `.context/praxis/templates/generator/general.md`
  - **Change**: Inserted new paragraph `**Schema-pipeline checklist (schema-pipeline-extension tasks).**` directly after the existing "Build step before browser validation" guidance. Enumerates the six gating files for schema-pipeline-extension tasks (`generate-schema.js`, `check-schema-freshness.js`, `lint-config-core.js`, `lint-config.js`, `package.json`, `post-process-schema.js`) with a one-line role description per file. Cites ftc-3-1 as the origin precedent (one extra pipeline iteration cost when `post-process-schema.js` was omitted).
  - **Verification**: Grep for "Schema-pipeline checklist" in `templates/generator/general.md` returns 1 hit.

- **T2 — File**: `.context/praxis/templates/evaluator/prompt.md`
  - **Change**: Appended a new bullet `**Quoted-vs-unquoted sweep-pattern selection**` to the Search-Tool Discipline blockquote (immediately after the PCRE look-ahead/look-behind bullet). Names the false-negative mode (quoted-pattern sweep under-counts unquoted prose hits), prescribes the unquoted-form-with-fallback-Read shape, and requires expected-hits annotations align to the sweep pattern's actual matching shape. Cites ftc-3-1 evaluator row-6 as the origin precedent.
  - **Verification**: Grep for "Quoted-vs-unquoted sweep-pattern" in `templates/evaluator/prompt.md` returns 1 hit inside the Search-Tool Discipline block.
  - **Placement note**: Recommendation framing was "evaluator/prompt.md Phase X sweep block" but canonical evaluator/prompt.md has no Phase X (those are task-specific to ftc-3-1). The Search-Tool Discipline block is the canonical home for cross-template sweep-pattern guidance; the placement preserves the recommendation's intent (universally-applicable sweep-pattern selection rule) while binding it to the canonical evaluator template's actual structure.

- **T3 — File**: `.frameworks/praxis/routes/create-tasks/SKILL.md`
  - **Change**: Inserted new H2 `## File-Count References in Task Titles and Briefs (ftc-3-review T3)` directly before the existing `## Playwright vs agent-browser — Browser-Gate Pre-Pinning` section. Names the two acceptable shapes (non-numeric set-reference; live-read-and-cite) and the unacceptable shape (unverified-number quote). Cites ftc-3-1 as the origin precedent.
  - **Verification**: Grep for "File-Count References in Task Titles" returns 1 hit.

- **T3 — File**: `.frameworks/praxis/routes/create-spec/SKILL.md`
  - **Change**: Inserted new paragraph `**File-count references in spec prose (ftc-3-review T3).**` inside Phase 5 spec.md authoring guidance, immediately after the "Recursive descent contract" paragraph. Applies the same discipline (non-numeric set-references or live-read-and-cite) to spec-time prose authoring (Acceptance Criteria, Implementation Phases, Functional Requirements). Cites the same ftc-3-1 origin.
  - **Verification**: Grep for "File-count references in spec prose" returns 1 hit inside Phase 5.

### Composition Diagram Sync

Reviewed; no changes needed. T1 and T2 are content additions inside existing templates (`generator/general.md` and `evaluator/prompt.md`), both of which already have catalogue entries at lines 680 and 701 of `templates/composition-diagram.md`. T3 modifies skill route files outside the template catalogue's scope. No new template files were added, deprecated, or renamed; the composition diagram's catalogue listing is unchanged.

### Validations

All review-fix edits passed verification:

| Check | Result | Notes |
|-------|--------|-------|
| Lesson index entry: weight 1 → 2 | PASS | `schema-generation-invariant` entry now `weight: 2` with extended summary |
| Lesson detail file rewrite | PASS | Second-application paragraph present; Validation section names both cases with weight 2 promotion rationale |
| T1 generator/general.md Schema-pipeline checklist | PASS | Paragraph landed; six gating files enumerated; ftc-3-1 precedent cited |
| T2 evaluator/prompt.md sweep-pattern guidance | PASS | Bullet appended inside Search-Tool Discipline block; ftc-3-1 row-6 precedent cited |
| T3 create-tasks file-count-reference guidance | PASS | New H2 landed before Playwright/agent-browser section; ftc-3-1 precedent cited |
| T3 create-spec file-count-reference guidance | PASS | New paragraph inside Phase 5 spec.md authoring; ftc-3-1 precedent cited |
| Composition diagram sync | PASS | Reviewed; no changes needed (no template adds/removes/renames) |
| No code-state files touched | PASS | Zero `.ts`/`.tsx`/`.php`/`package.json`/`commands.json` files modified |

### Lessons Applied

- `schema-generation-invariant` (weight 1 → 2, category architecture) — the lesson itself was the subject of the Decision 2 promotion. The review-fix updated both the index entry and the detail file to record ftc-3-1 as the second successful application and to broaden the discipline beyond SectionConfig/PostTypeConfig to any TS-source-of-truth schema surface.

### Task Status and Index Updates

Task `ftc-3-review` to be marked **status: passed** in `tasks/index.yaml` with `failure_count: 0` and `last_failure_reason` cleared. Top-level `next_task` advances to `ftc-4-1` (Phase 4: Loader Error Surfacing, depends on the committed `field-type.schema.json` from Phase 3).

### Re-Review Recommendation

Re-review is not required for this round. All review-fix actions are lessons + templates edits whose effect lands on the next dispatch rather than on a deliverable already in scope. The Phase 3 code state is unchanged from review time (Decision 1 SKIP), so a re-review against the post-fix state would surface no new findings. Phase 3 closure can proceed directly.

### Process Observations

The review-fix scope was unambiguous (Decision 1 SKIP + Decision 2/3 verbatim approvals), so no code remediation routing decisions were needed. T2's "Phase X sweep block" framing did not map directly to the canonical evaluator/prompt.md (which has no Phase X — that's task-specific to ftc-3-1); the Search-Tool Discipline block was the canonical home, and the placement note in the handoff documents the resolution for future reviewers. All other edits landed at the first-named anchor with zero re-targeting.
