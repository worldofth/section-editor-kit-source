# Review Fix: Phase 3 (Iteration 1)

## Routing

Inline execution. Decision 1 (Code) was SKIP, so no code remediation. Decision 2 (Lessons) and Decision 3 (Templates) were all APPROVE, applied inline as enumerated below.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: ftc-3-1 prompt cited "23 existing field-type YAMLs" (actual: 37) | Low | Deferred (prevention codified) | Human SKIP on code; prevention shape applied via T3 (create-tasks + create-spec file-count-reference guidance) |
| L2: ftc-3-1 evaluator Phase X.1 row-6 quoted-pattern sweep under-counted unquoted prose hits | Low | Deferred (prevention codified) | Human SKIP on code; prevention shape applied via T2 (evaluator/prompt.md sweep-pattern guidance) |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L1 | Low | Human chose to skip (no code defect landed; generator self-reported in Acceptance Reasoning); prevention codified in T3 |
| L2 | Low | Human chose to skip (no code defect landed; evaluator self-corrected via direct Read); prevention codified in T2 |

## Lesson Changes Applied

- **`schema-generation-invariant` (weight 1 → 2)** — applied as per Decision 2.
  - `.context/praxis/lessons/index.yaml`: bumped `weight: 1` to `weight: 2`; rewrote `summary` to reflect the broadened discipline (now covers FieldTypeConfig and any TS source-of-truth schema surface, not just SectionConfig/PostTypeConfig); cited the ftc-3-1 successful application explicitly in the summary.
  - `.context/praxis/lessons/schema-generation-invariant.md`: rewrote the detail file end-to-end. Added a "Second successful application — ftc-3-1 (field-type-coverage-audit Phase 3)" paragraph documenting the FieldTypeConfig pipeline extension, the untracked-NEW-file verification, and the two-step verify (`generate:schema` then `check:schema`). Extended "When it applies" with a pipeline-extension bullet (covering new TS source-of-truth interfaces plus their generated artefacts). Extended "Counter-examples" with the `allOf/if/then` → `oneOf` post-processor reference (do not hand-edit; change `scripts/post-process-schema.js` instead). Extended "How to verify" with the independent `check:schema` step for pipeline-extension tasks. Rewrote "Validation" section to record both triggering / re-application cases (cef-5-2 origin + ftc-3-1 re-application), name weight 2 explicitly, and articulate the soft-reading basis for the 1 → 2 promotion (a second independent successful application across a distinct schema-pipeline task validates the discipline as repeatable and load-bearing).

## Template Catalogue Changes Applied

- **T1 — `templates/generator/general.md`**: inserted new paragraph `**Schema-pipeline checklist (schema-pipeline-extension tasks).**` immediately after the existing "Build step before browser validation" paragraph. Enumerates the six gating files (`scripts/generate-schema.js`, `scripts/check-schema-freshness.js`, `scripts/lint-config-core.js`, `scripts/lint-config.js`, `package.json`, `scripts/post-process-schema.js`) with one-line role descriptions per file. Names the post-process file as the canonical "easy to miss" entry and cites ftc-3-1's one-extra-pipeline-iteration cost as the origin precedent.

- **T2 — `templates/evaluator/prompt.md`**: appended new bullet `**Quoted-vs-unquoted sweep-pattern selection (cross-source / cross-surface identifiers).**` to the Search-Tool Discipline blockquote, immediately after the PCRE look-ahead/look-behind bullet. Prescribes the unquoted-form pattern (with fallback Read confirmation) for identifiers appearing in both code (quoted) and prose (unquoted), and requires expected-hits annotations align to the sweep pattern's actual matching shape. Cites ftc-3-1 evaluator row-6 as the origin precedent.
  - **Placement note**: Recommendation T2 framing was "evaluator/prompt.md Phase X sweep block" but canonical evaluator/prompt.md has no Phase X — that's task-specific to the ftc-3-1 evaluator. The Search-Tool Discipline blockquote is the canonical home for cross-template sweep-pattern guidance; this placement preserves the recommendation's intent (universally-applicable sweep-pattern selection rule) while binding it to the canonical evaluator template's actual structure. The bullet is co-located with related sweep-pattern guidance (literal-brace search, `-`-prefixed pattern handling, PCRE look-around), which is the most discoverable location for future evaluators.

- **T3 — `.frameworks/praxis/routes/create-tasks/SKILL.md`**: inserted new H2 `## File-Count References in Task Titles and Briefs (ftc-3-review T3)` directly before the existing `## Playwright vs agent-browser — Browser-Gate Pre-Pinning` section. Names the two acceptable shapes (non-numeric set-reference like "all existing field-type YAMLs in `<directory>`"; live-read-and-cite via `ls <directory> | wc -l` at task-authoring time) and the unacceptable shape (unverified-number quote). Cites ftc-3-1's "23 vs 37" friction as the origin precedent.

- **T3 — `.frameworks/praxis/routes/create-spec/SKILL.md`**: inserted new paragraph `**File-count references in spec prose (ftc-3-review T3).**` inside Phase 5 spec.md authoring guidance, immediately after the existing "Recursive descent contract (section-scoped features)" paragraph. Applies the same discipline (non-numeric set-references or live-read-and-cite) to spec-time prose authoring (Acceptance Criteria, Implementation Phases, Functional Requirements, anywhere the spec asserts cardinality). Cites the same ftc-3-1 origin (downstream task briefs inherit staleness when spec prose embeds unverified counts).

- **Composition diagram sync**: reviewed; no changes needed. T1 and T2 are content additions inside existing templates (`generator/general.md` at composition-diagram.md line 680; `evaluator/prompt.md` at composition-diagram.md line 701). Both catalogue entries already exist and remain accurate after the content additions. T3 modifies skill route files outside the template catalogue's scope. No new template files were added, deprecated, or renamed; the `Template Reference` list and per-category subsections in `templates/composition-diagram.md` are unchanged.

## Validation

Validations are per-discipline-edit verifications (no code-state files touched, so no type-check / lint / test / build runs were triggered). All edits verified via Read against the modified files:

| Check | Status | Notes |
|---|---|---|
| `lessons/index.yaml` `schema-generation-invariant` weight 1 → 2 | PASS | Read confirms `weight: 2` and extended summary citing ftc-3-1 |
| `lessons/schema-generation-invariant.md` detail-file rewrite | PASS | Read confirms second-application paragraph + Validation section names weight 2 promotion + both cases cited |
| T1 `templates/generator/general.md` Schema-pipeline checklist landed | PASS | Paragraph inserted; six gating files enumerated; ftc-3-1 precedent cited |
| T2 `templates/evaluator/prompt.md` sweep-pattern bullet landed | PASS | Bullet appended inside Search-Tool Discipline block; ftc-3-1 row-6 precedent cited |
| T3 `create-tasks/SKILL.md` file-count-reference H2 landed | PASS | New H2 placed before Playwright/agent-browser section; ftc-3-1 precedent cited |
| T3 `create-spec/SKILL.md` file-count-reference paragraph landed | PASS | New paragraph inserted in Phase 5 spec.md authoring; ftc-3-1 precedent cited |
| Composition diagram sync | PASS | Reviewed; no changes required (no template file adds/removes/renames) |
| Scope containment | PASS | Zero `.ts`/`.tsx`/`.php`/`package.json`/`commands.json` files modified; pure markdown/YAML edits only |

## Re-Review Recommendation

Re-review is **not required** for this round. All review-fix actions are lessons + templates edits whose effect lands on the next dispatch rather than on a Phase 3 deliverable already in scope. The Phase 3 code state is unchanged from review time (Decision 1 SKIP), so re-reviewing against the post-fix state would surface no new findings. Phase 3 closure can proceed directly via the documentation/orchestrator advancing `ftc-3-review` to `status: passed` and `next_task` to `ftc-4-1`.

## Files Modified

- `.context/praxis/lessons/index.yaml` (lesson entry edit)
- `.context/praxis/lessons/schema-generation-invariant.md` (detail file rewrite)
- `.context/praxis/templates/generator/general.md` (T1 — Schema-pipeline checklist paragraph)
- `.context/praxis/templates/evaluator/prompt.md` (T2 — sweep-pattern guidance bullet)
- `.frameworks/praxis/routes/create-tasks/SKILL.md` (T3 — File-Count References H2)
- `.frameworks/praxis/routes/create-spec/SKILL.md` (T3 — file-count references in spec prose paragraph)
- `.context/praxis/specs/field-type-coverage-audit/progress/session-007.md` (new session entry)
- `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` (session-007 registration + total_sessions / last_session bumped to 7)
