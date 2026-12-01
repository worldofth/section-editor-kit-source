# Code Review: field-type-coverage-audit - Phase 1: Coverage Table

## Summary

Phase 1 lands the load-bearing artefact for the rest of the `field-type-coverage-audit` spec: `.context/praxis/diagrams/architecture/field-type-coverage.md`, a hand-maintained 43-row × 11-column reference table snapshotting every member of the `FieldType` union against the touchpoint surface that defines a "complete" field-type addition. The phase contains a single implementation task (ftc-1-1) that authored the baseline; the deliverable is markdown-only, so the validation surface is structural and accuracy-based rather than runtime. The two-pass-acceptance-audit lesson was applied at both generator and evaluator boundaries; this review is the third independent re-walk per Appendix A.

The table's baseline records 55 ❌ cells across four categories that downstream phases close: 11 premium YAMLs misplaced in the free plugin directory (Phase 5), 1 missing `global-section` YAML (Phase 6), 3 intentional system-field YAML absences (auto-uuid, migration-path, section-picker — Phase 10 confirmed-intentional), and 40 kitchen-sink absences (Phase 8). Spec assumption A5 was correctly moved from `Pending` to `Confirmed` by the documentation step.

This is iteration 1 of the review. No previous review exists for Phase 1.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/diagrams/architecture/field-type-coverage.md` | new, 105 lines | PASS — load-bearing deliverable; reality-audit confirms accuracy |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | +1/-1 | PASS — Assumption Validation Log row A5 moved Pending → Confirmed |
| `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` | +2/-2 | PASS — ftc-1-1 status pending → passed; next_task updated to ftc-1-review |
| `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` | +12/-2 | PASS — session 001 registered with lessons_applied [two-pass-acceptance-audit] |
| `.context/praxis/specs/field-type-coverage-audit/progress/session-001.md` | new | PASS — standard session shape; lesson application narrated |
| `tasks/ftc-1-1/handoffs/generator-result-1.md` | new | PASS — substantive Acceptance Reasoning with Pass 2 evidence |
| `tasks/ftc-1-1/handoffs/evaluator-result-1.md` | new | PASS — all S/P/Q/A phases pass; Po skipped with rationale |
| `tasks/ftc-1-1/handoffs/documentation-result-1.md` | new | PASS — A5 audit step executed |
| `tasks/ftc-1-1/handoffs/process-reflection-{generator,evaluator,documentation}.md` | new | PASS — three reflections, friction patterns recorded |
| `tasks/ftc-1-1/handoffs/index.yaml` | +12/-1 | PASS — three step entries registered |

Diff scope: only the deliverable, the spec.md A5 row, task-folder bookkeeping artefacts, and progress/index entries. No source code, YAML configs, build profiles, or sibling diagrams modified. Scope is clean.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exits 0; output is empty (no diagnostics). Phase 1 changes no source code, so unchanged from baseline. |
| Lint | PASS | `npm run lint` exits 0; output is empty. Unchanged from baseline. |
| Tests | N/A (not run) | Phase 1 is markdown-only; the task's `validations` array is `[]` and the evaluator declared test as `not-applicable`. No test surface to regress. The prompt's "expected unchanged from baseline" expectation holds vacuously. |
| Build | N/A (not run) | Same rationale as tests. The deliverable is not consumed by the build pipeline. |

The two heavyweight gates (type-check, lint) were run as the prompt requires. Tests and build are not regressed because Phase 1 modifies no source code; the explicit "test failures are never out of scope" discipline is satisfied because there is nothing for the markdown-only change to break.

## What's Good

- **Two-pass-acceptance-audit applied with substance at both boundaries.** The generator's Pass 2 ran four sets of 5-row spot-checks (feature-flag-ambient, YAML-location, React-component, feature-group) with verbatim Bash commands quoted in the handoff. The evaluator's Phase A re-ran 3 independent spot-checks against `vite-plugins/feature-flags.d.ts` and confirmed cell content. The lesson application is auditable, not boilerplate.
- **Cell annotations preserve design distinctions.** The table distinguishes `❌` (gap to close) from `N/A (intentional)` and from `N/A (eager; group-controlled)` — the third category captures the design decision that fields in EAGER_FIELDS skip per-field flag generation. Marking those cells `❌` would have been factually wrong. The legend documents the distinction up front, and an explicit "Notes on eager fields in FIELD_GROUPS" sub-section reinforces it for readers who skim.
- **Spec rationalisation surfaced and resolved cleanly.** The spec preamble's stale "34" count was caught during the task-creation fix-pass and corrected to the runtime authoritative count of 43; the generator's runtime read confirmed 43 with no further drift. The "the union wins if it drifts" caveat was respected.
- **Known-gaps section cites closing phases by task ID.** Phase 5 (`ftc-5-1`), Phase 6 (`ftc-6-1`), and Phase 8 (`ftc-8-1` free, `ftc-8-2` premium) are named with explicit task references, so a reader who lands on the table from elsewhere has the downstream-phase pointers without consulting the spec or project plan.
- **Forward-pointing "How to Update" section closes the maintenance loop.** Points at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (Phase 2's deliverable) with an explicit "until Phase 2 lands, consult `spec.md`" fallback. The maintenance discipline is named, not assumed.
- **Process reflections surface concrete prompt-improvement signals.** The evaluator reflection flagged two specific prompt issues (the `^| ` row-count regex collapsing across multiple GFM tables; the `| global-section ` literal pattern silently failing because the table uses backtick-quoted handles). Both are actionable improvements rather than vague complaints.

---

## Section 1: Code Findings

### Critical (C)

No critical findings.

### High (H)

No high findings. Appendix A's reality-audit confirmed row count parity, all 11 misplaced-premium annotations, the global-section row's `missing ❌` cell, and 5 spot-check rows against source-of-truth.

### Medium (M)

No medium findings. Frontmatter parity holds, A5 was moved from Pending to Confirmed, and all three body sections (Legend / Known Gaps / How to Update) are present with the prescribed shape.

### Low (L)

**L1: Generator handoff cites an imprecise row-count verification command.** The generator's Acceptance Reasoning section (a) states the command `rg -c '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md` returns 58 and explains the surplus over 43 by attributing it to the column-glossary and known-gaps tables. This is acknowledged by the generator as imprecise. The evaluator's reflection (process-reflection-evaluator.md) confirms the same issue: the evaluator-prompt's `rg -c '^\| '` pattern returns 56 (not 43), forcing a manual line-range inspection (lines 39–81) to confirm the data-row count directly. The deliverable itself is unaffected — the count is correct — but the prompts should specify the more precise pattern `^\| \`[a-z]` (which targets only the data-table rows because their first column is a backtick-quoted lowercase handle, returning exactly 43 as I confirmed in this review). This Low does not require a fix to the deliverable; it is routed to Section 3 as a prompt-improvement recommendation. (Severity: Low because the count is correct; the imprecision is in the verification recipe, not in the artefact.)

### Process Observations

#### Common Friction Points

- **Multi-table GFM files break the `^\| ` row-count regex** (evaluator). The evaluator prompt assumed a one-table file; the deliverable has three tables (Column Glossary, Coverage Table, Known-Gaps prose with sub-table). The generator's variant of the same regex returned 58, the evaluator's returned 56, and neither equalled the prescribed 43. Both agents recovered via direct line-range inspection or context-aware reasoning, but the prescribed counting recipe is fragile.
- **Backtick-quoted handles defeat the literal-pattern grep for `global-section`** (evaluator). The evaluator prompt's `| global-section ` pattern silently returned no output because the table uses `` | `global-section` | `` (backticks). The evaluator recovered by using `rg -F 'global-section'` (unscoped) and reading line 52 directly. The "silent no-output" failure mode is the danger: if the evaluator had not cross-checked, the absent row signal would not have surfaced.
- **`project-plan.md` exceeds the Read-tool's 25k-token limit** (generator). The generator hit the limit on first read of `project-plan.md` and retried with `limit:150`. Recovery was clean (single retry), but pre-specifying the limit or a line range in the prompt would save the retry.
- **`COMPOUND_OBJECT_TYPES` / `COMPOUND_ARRAY_TYPES` required a secondary Read** (generator). The two sets are imported from `src/lib/sectionsDataLayer.ts` and referenced by name in `FieldRenderer.tsx`; the generator needed a separate Grep + Read into `sectionsDataLayer.ts` to enumerate set members. Recovery was quick (~30s), but a one-line context note in the prompt would eliminate the round-trip.

#### Effective Patterns

- **Parallel Read calls for canonical source files** (generator). The generator's primary source-file reads (`FieldRenderer.tsx`, `feature-flags.ts`, `feature-flags.d.ts`, `vite.config.ts`, build profiles) all completed in parallel on first attempt. The "static context declined" decision was correct — the canonical files are short and stable at task-execution time.
- **Glob for component file enumeration** (generator). `src/components/fields/*Field.tsx` returned all 42 component files in a single Glob call; cross-referencing against the 43-handle roster (minus `tab` by design) produced an immediate parity check with no retries.
- **`ls site/web/app/plugins/wp-component-editor*/configs/field-types/<handle>.yaml`** (generator, evaluator). The wildcard sweeps both free and pro directories in one shell call, and the result tells the reader unambiguously which directory the YAML lives in (or whether it is absent). Both Pass 2 (generator) and Q5 (evaluator) used this pattern with no friction; promote in future prompts.
- **`rg -F '__FEATURE_FIELD_<HANDLE>__'`** (generator, evaluator). Literal-fragment grep against `vite-plugins/feature-flags.d.ts` returned cleanly on first attempt for every handle tested. Cell verifications via this pattern produced zero friction.

#### Prompt Improvement Recommendations

- **Replace `^\| ` with a data-row-specific anchor.** The data-table rows in the deliverable all start with `` | ` `` (pipe-space-backtick). Updating the row-count verification command in both the generator prompt and the evaluator prompt (`templates/generator/general.md`'s acceptance section, and `templates/evaluator/prompt-markdown-only.md`'s Phase A guidance) to `rg -c '^\| \`[a-z]'` would return exactly 43 for this deliverable. Document the constraint in the prompt (the data table must use backtick-quoted handles as the first column) so future tables built from this template inherit the same counting recipe.
- **Replace the literal `| <handle> ` global-section pattern with a context-tolerant fragment.** The evaluator prompt's `rg '| global-section '` silently no-matched because the table uses backticks. Updating to `rg '^\| .global-section.'` (regex with one-char wildcards) or just `rg -F 'global-section'` and reading the line, would surface the row even if the future table author switches between backtick / no-backtick formatting. Cite this update in the `prompt-markdown-only.md` Phase A guidance.
- **Pre-specify `limit:` for large markdown reads in the task-creation context.** For tasks that consult `project-plan.md` (which is typically ≥25k tokens for medium-and-larger specs), the generator prompt could include a one-line "read only the Phase N section, e.g., lines 1-80" hint. The generator's reflection cites exactly this gap.
- **Embed COMPOUND_OBJECT_TYPES / COMPOUND_ARRAY_TYPES enumeration in the generator-prompt static context.** Their set members are short (10 + 4 entries) and stable; embedding them as a static fragment (lines 16-27 of `sectionsDataLayer.ts`) would eliminate the generator's secondary Read round-trip. The marginal benefit is small (~30s) but every elimination of "go fetch a known-stable detail" friction compounds across the spec.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**Task ftc-1-1 — `two-pass-acceptance-audit` (weight 3):**

- **What was prescribed**: `two-pass-acceptance-audit` only. No other lessons on this task.
- **What was self-reported**: The generator handoff (`generator-result-1.md` lines 124-135 + lines 146-148) describes Pass 1 as a systematic walk over 14 source files producing the 43-row table, and Pass 2 as an independent re-read with four sets of 5-row spot-checks per column type (feature-flag-ambient, YAML-location, React-component via Glob, feature-group). The evaluator's Phase A applied the lesson at its own boundary: Pass 1 (handoff substantiveness check — confirmed Acceptance Reasoning was substantive with no boilerplate) and Pass 2 (independent re-read of the deliverable with 3 fresh spot-checks against `vite-plugins/feature-flags.d.ts`).
- **What the evidence shows**: The handoff substantiveness check passes — Pass 2 evidence in the generator handoff names concrete handles (`address`, `global-section`, `shortcode`, `wysiwyg`, `calendar` for feature-flag-ambient; `post-object`, `shortcode`, `global-section`, `text`, `auto-uuid` for YAML-location) with quoted Bash command outputs. The independent re-walk for this review (Appendix A) confirmed the table's accuracy on every check I ran: 43-row parity, 11 misplaced-premium annotations all present, global-section row correct, 5 spot-check rows match source-of-truth, frontmatter parity holds, body structure complete, A5 moved to Confirmed. The lesson was applied with substance at both generator and evaluator boundaries; the dual-boundary application caught zero cell errors, which is the correct outcome for a careful Pass 1 walk.

The lesson alignment is fully satisfied. No discrepancy between prescription and application.

### Suggested Actions

- **No new lessons recommended.** The phase's deliverable shape (hand-maintained reference table from canonical source files) is well-covered by the existing `two-pass-acceptance-audit` lesson; no new pattern surfaced that warrants its own lesson.
- **No weight adjustment recommended.** The lesson is currently weighted 3. It successfully caught the failure mode it was designed for (handoff-vs-file divergence) at both boundaries; zero adjustments needed. The lesson detail file's "When it applies" section already names this task shape (markdown deliverable, qualitative acceptance, enumerable contract); the application here reinforces rather than refines the lesson.
- **Consider promoting `two-pass-acceptance-audit` to weight 4** *only if* a third spec exhibits the same generator/evaluator dual-boundary application pattern successfully. The lesson detail file notes "promoting from emerging once a third spec exhibits the same pairing"; `frameworks-and-routes` and `field-type-coverage-audit` are two; one more would close the promotion threshold. Defer the decision until ftc-10-1 (which also prescribes the lesson) lands — that gives this same spec a second data point, after which the third-spec threshold is the next gate.
- **No summary rewrite needed.** The one-liner is clear; the detail file's structure is intact.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ftc-1-1 task design** (from `task-creation-result.md`):

- **Prompt effectiveness**: The generator produced exactly the prescribed structure — frontmatter shape matches sibling architecture diagrams, H1 + intro + Column Glossary + 43-row data table + Notes sub-sections + Known Gaps + How to Update. The 43-handle roster embedded in the prompt as an anchor prevented enumeration drift; the runtime-count caveat triggered nothing (the union matched the embedded roster exactly). Two-pass workflow surfaced zero cell errors, which is the expected outcome for a careful Pass 1 walk.
- **Prompt issues**: Two surfaced via process reflections (both Low severity, routed below as prompt-improvement recommendations): the `^\| ` row-count pattern collapsing across multi-table GFM files, and the `| global-section ` literal pattern failing silently against backtick-quoted handles. Neither caused a cell error; both were recovered with manual inspection. A small-but-real wall-clock cost to the evaluator.
- **Template catalogue usage**: The task-creation reasoning selected `templates/generator/general.md` (markdown-from-source-walking shape) and `templates/evaluator/prompt-markdown-only.md` (empty-validations + qualitative-acceptance). Both selections matched the actual task shape exactly. Phase A (two-pass acceptance audit) was correctly invoked because the lessons array contained `two-pass-acceptance-audit` AND the deliverable had an enumerable contract. Phase Po (portability grep) was correctly skipped with documented rationale (project-bound praxis content). Phase 1 (mechanical checks) was correctly dropped per the markdown-only variant.
- **Validations accuracy**: The empty `validations` array was correct — there is no automated runtime check that applies to a markdown reference table. The two-pass-acceptance-audit at the evaluator boundary is the substitute, and it caught the failure modes a runtime test would have caught (table-vs-codebase divergence). Phase 10's `ftc-10-1` re-walks the same table and would re-catch a baseline error there too, providing a second backstop.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-1-1 | `templates/base/standard-pipeline.yaml` (inferred — generator → evaluator → documentation with two-pass audit) | Phase 1 dropped (markdown-only); Phase Po skipped (project-bound content); Phase A invoked (lessons array contains two-pass-acceptance-audit + enumerable contract) | None — generator output matches `general.md` structure; evaluator output matches `prompt-markdown-only.md` Phase S/P/Q/A shape; documentation output matches `standard.md` shape including Step 3a (Assumption Validation Log Audit) and Step 4 (Diagram Evaluation) |

Manifest file was not directly read (the prompt did not cite a path for ftc-1-1's manifest.yaml; the task folder contains `index.yaml` rather than `manifest.yaml`). Pipeline inference is from the handoff entries plus process-reflection structure.

### Pattern Observations

- **Customisation candidates**: None at the phase level. The base pipeline + markdown-only evaluator variant + standard documentation produced a clean pass with zero structural deviations.
- **Context removal candidates**: None. The task declined static context (the generator's documented decision per the canonical-file rationale) and the runtime reads all worked on first attempt for the primary source files. No context file was staged that was then unused.
- **Optional step candidates**: None. Phase 1 (mechanical), Phase Po (portability), and Phase A (two-pass audit) handling is already correctly variant-driven by the markdown-only evaluator template.
- **Handoff format candidates**: None. The generator's `Acceptance Reasoning` section, the evaluator's Phase A two-pass output, and the documentation step's A5 audit-log update all parsed cleanly downstream.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` (Phase A guidance) and `templates/generator/general.md` (Acceptance Reasoning section)
- **Change**: Replace the row-count verification command `rg -c '^\| '` with `rg -c '^\| \`[a-z]'` for deliverables whose data-table rows use backtick-quoted lowercase handles as the first column. Add a note: "If the deliverable contains multiple GFM tables, the unscoped `^\| ` pattern collapses across them; the data-row-specific anchor avoids the false-positive count."
- **Evidence**: ftc-1-1's generator reported `^\|` returning 58 against an expected 43 (process-reflection-generator.md is silent on this but the handoff's verification narrative acknowledges the surplus). The evaluator's reflection (process-reflection-evaluator.md, "Phase A Pass 2 row-count regex mismatch") explicitly flags the same friction at the evaluator boundary: the prescribed command returned 56, requiring fall-back to line-range inspection. The data-row-anchor regex I ran during this review (`rg -c '^\| \`[a-z]'`) returns exactly 43.
- **Rationale**: The current prescribed recipe forces an extra inspection step at both generator and evaluator boundaries when the deliverable has multiple tables. The data-row-anchor is one keystroke longer and removes the fallback step entirely. Cost is negligible; correctness improves.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` (Phase S6 / Phase A spot-check guidance) and any future field-type-coverage-table prompt
- **Change**: Where the prompt suggests literal-string grep against a specific table row (e.g., `rg '| global-section '`), document the backtick-quoting convention and update the suggested pattern to `rg '^\| .global-section.'` (regex with one-char wildcards bracketing the handle) OR `rg -F 'global-section'` followed by direct line-range read.
- **Evidence**: ftc-1-1's evaluator reflection (process-reflection-evaluator.md, "global-section row grep returned no output") explicitly documents this friction. The literal pattern silently no-matched — the "silent" property is the danger because a future evaluator could (in principle) miss the row's absence.
- **Rationale**: Silent-no-output failure modes are the worst kind in an audit context because they masquerade as "absence confirmed". A wildcard or context-tolerant pattern returns the row regardless of formatting choice, surfacing the cell content for direct verification.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` (or any task-creation skill that frames a "walk multiple canonical source files into a single markdown deliverable" task)
- **Change**: When the prompt directs reading `project-plan.md`, suggest a `limit:N` (e.g., `limit:150`) OR cite an approximate line range (e.g., "lines 1-80 of project-plan.md for Phase N context"). Same for any other ≥25k-token markdown file the generator must consult.
- **Evidence**: ftc-1-1's generator reflection (process-reflection-generator.md, "Multi-part file read for large project-plan.md") explicitly flags this friction.
- **Rationale**: One retry per task adds up across a 26-task spec. A one-line prompt hint eliminates the retry entirely. Cost is negligible; throughput improves.

---

## Phase 1-Specific Analyses

### Appendix A — Coverage Table Reality-Audit

This appendix operationalises the coverage-table-vs-codebase parity concern flagged in the prompt's Phase-Specific Focus Areas. Each sub-check below was independently re-run by this review against the source-of-truth files; the appendix's purpose is to catch anything both prior passes (generator Pass 2 and evaluator Phase A) might have missed and to confirm the spec's load-bearing baseline holds.

#### A1 — Row count vs FieldType union

```
cd /data/projects/wp-component-editor/ && awk 'NR>=40 && NR<=65' src/types/index.ts | rg -o "'[a-z][a-z-]*'" | sort -u | wc -l
→ 43
```

```
cd /data/projects/wp-component-editor/ && rg -c '^\| `[a-z]' .context/praxis/diagrams/architecture/field-type-coverage.md
→ 43
```

FieldType union runtime member count: 43. Coverage table data rows: 43. Parity confirmed. **Pass.**

(The data-row-specific anchor `^\| \`[a-z]` returns exactly 43 because the data table is the only sub-table whose first column starts with a backtick-quoted lowercase handle. This is the recipe I'd promote in Recommendation 1 above.)

#### A2 — Misplaced-premium-YAMLs annotation count

```
cd /data/projects/wp-component-editor/ && rg -c -F 'should be pro' .context/praxis/diagrams/architecture/field-type-coverage.md
→ 12
```

12 ≥ 11 required. The 12th hit is in the "Known Gaps" prose listing the 11 handles, leaving exactly 11 in-table cell annotations.

Per-handle verification:
```
for handle in post-object taxonomy user menu address map location link icon block-padding oembed; do
  rg -F "$handle" .context/praxis/diagrams/architecture/field-type-coverage.md | rg -F 'should be pro'
done
→ All 11 handles return a `free ❌ (should be pro)` row annotation.
```

All 11 misplaced premium YAMLs are annotated in the table. Phase 5's migration scope is fully captured. **Pass.**

#### A3 — Global-section row exists and flags the gap

```
cd /data/projects/wp-component-editor/ && rg -n '^\| `global-section' .context/praxis/diagrams/architecture/field-type-coverage.md
→ 52:| `global-section` | premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | global-sections | missing ❌ | ❌ |
```

Exactly one hit. YAML-location cell contains `missing ❌`. Tier `premium`, Eager/Lazy `lazy`, feature flags `✅`, feature group `global-sections`, kitchen-sink `❌`. Phase 6's scope is fully captured. **Pass.**

#### A4 — Five-row spot-check against source-of-truth

**`text`** (line 76, table cells: `free | eager | ✅ | ✅ | N/A | N/A (eager; group-controlled) | N/A (eager; group-controlled) | core-fields | free ✅ | ✅ (both)`):
```
rg -n -F "'text'" src/components/fields/FieldRenderer.tsx
→ 149:  'text', 'email', 'number', 'password', 'url', 'textarea', 'range',   (in ALL_KNOWN_FIELD_TYPES; also in EAGER_FIELD_COMPONENTS earlier)
ls site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml
→ present
rg -n -F "type: text" tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml
→ both fixtures contain `type: text` lines
```
All cells confirmed correct. **Pass.**

**`post-object`** (line 64, table cells: `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-relational | free ❌ (should be pro) | ❌`):
```
rg -n -F '__FEATURE_FIELD_POST_OBJECT__' vite-plugins/feature-flags.d.ts vite.config.ts
→ both files contain the constant declaration
rg -n -F "'post-object'" vite-plugins/feature-flags.ts
→ 15:  'wordpress-relational': ['post-object', 'taxonomy', 'user', 'menu'],
ls site/web/app/plugins/wp-component-editor*/configs/field-types/post-object.yaml
→ site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml   (in free dir — confirms misplacement)
```
All cells confirmed correct. **Pass.**

**`tab`** (line 73, table cells: `free | N/A (control-plane; consumed by TabsField) | N/A | ✅ | N/A | N/A (system) | N/A (system) | N/A | N/A (intentional; control-plane internal) | ❌`):
```
ls src/components/fields/TabField.tsx
→ No such file or directory     (matches `N/A` for React component cell)
ls site/web/app/plugins/wp-component-editor*/configs/field-types/tab.yaml
→ no matches found              (matches `N/A (intentional; control-plane internal)` cell)
```
Confirmed via FieldRenderer.tsx line 216 ("Special case: tab types are consumed internally by TabsField, never rendered directly") and the absence of `tab` from EAGER_FIELD_COMPONENTS / LAZY_FIELD_COMPONENTS / FIELD_GROUPS. All cells consistent with design intent. **Pass.**

**`global-section`** (line 52, table cells: `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | global-sections | missing ❌ | ❌`):
```
rg -n -F '__FEATURE_FIELD_GLOBAL_SECTION__' vite-plugins/feature-flags.d.ts vite.config.ts
→ both files contain the constant declaration
ls site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml
→ No such file or directory     (free dir confirmed absent)
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml
→ No such file or directory     (pro dir confirmed absent — confirms `missing ❌`)
```
All cells confirmed correct. Phase 6's scope is fully captured. **Pass.**

**`shortcode`** (line 71, table cells: `premium | lazy | ✅ | ✅ | ✅ | ✅ | ✅ | wordpress-shortcodes | pro ✅ | ❌`):
```
rg -n -F '__FEATURE_FIELD_SHORTCODE__' vite-plugins/feature-flags.d.ts vite.config.ts
→ both files contain the constant declaration
ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml
→ present                       (pro dir — the audit's reference for what Phase 5 will look like once migrated)
```
All cells confirmed correct. **Pass.**

Five-row spot-check: all five rows match source-of-truth on every audited cell.

#### A5 — Frontmatter shape parity

The deliverable's frontmatter (lines 1-11) has fields in this order: `title`, `type`, `status`, `created`, `updated`, `spec`, `changelog`. The sibling `.context/praxis/diagrams/architecture/overall-architecture.md` (lines 1-7) has the identical field set in the same order (with `spec:` empty rather than populated, which is expected for a project-wide diagram vs a spec-owned diagram). `wordpress-integration-bridge.md` (lines 1-11) has the same field set populated identically to the new deliverable.

`type: reference` vs `type: flowchart`: the prompt's appendix A5 explicitly names this as an acceptable variant ("`reference` for hand-maintained reference tables"). The deliverable is the project's first `reference`-typed diagram; future hand-maintained tables would inherit this convention.

`changelog:` has one entry dated 2026-05-26 with a substantive reason ("Initial coverage table authored by ftc-1-1; baseline snapshot before Phase 5 migration, Phase 6 global-section YAML, Phase 7 dropdown fix, Phase 8 kitchen-sink extension"), matching sibling-diagram conventions.

**Pass.** No drift to flag.

#### A6 — Legend / Known-gaps / How-to-update completeness

- **Legend (Column Glossary, lines 17-31)**: Present. Per-column definitions of ✅, ❌, `N/A`, with sub-categorisation (`free ❌ (should be pro)`, `missing ❌`, `N/A (eager; group-controlled)`, `N/A (system)`, `N/A (control-plane)`). Distinguishes intentional absence from gap-to-close. **Pass.**

- **Known Gaps and the Phases That Close Them (lines 95-101)**: Present. Lists 11 misplaced-premium YAMLs (with all 11 handles named) → Phase 5 (`ftc-5-1`); 1 global-section YAML → Phase 6 (`ftc-6-1`); 3 intentional system-field absences (auto-uuid, migration-path, section-picker) → Phase 10 confirmed-intentional; 40 kitchen-sink absences → Phase 8 (`ftc-8-1` free, `ftc-8-2` premium). Phase 7 (dropdown fix) is correctly noted as not a coverage-table cell. **Pass.**

- **How to Update This Table (lines 103-105)**: Present. Names Phase 2's prevention diagram by path with explicit fallback ("until Phase 2 lands, consult `spec.md` in the same spec directory"). Describes the update procedure (flip cell to ✅, update `updated` date, append changelog entry). **Pass.**

All three sections present with prescribed shape.

#### A7 — Assumption Validation Log row A5

```
rg -n -F 'A5' .context/praxis/specs/field-type-coverage-audit/spec.md
→ 66:| A5 | Phase 1's coverage table is the canonical missing-field list | Assumed (high confidence) | Confirmed | Phase 1 (ftc-1-1) | Hand-walk of FieldType union + FIELD_GROUPS + kitchen-sink fixtures into the coverage table at .context/praxis/diagrams/architecture/field-type-coverage.md | 43-row baseline authored; 55 ❌ cells enumerated across 4 categories (11 misplaced-premium-YAMLs, 1 missing global-section YAML, 3 intentional system-field absences, 40 kitchen-sink absences); two-pass audit applied at both generator and evaluator boundaries |
```

A5 moved from `Pending` to `Confirmed`. Validated When: Phase 1 (ftc-1-1). Validation Method and Outcome columns are substantive. The documentation step's Step 3a (Assumption Validation Log Audit) executed correctly. **Pass.**

#### Appendix A — Summary (Findings Roll-up)

| Sub-check | Finding count | Severity bucket | Routed to |
|-----------|---------------|-----------------|-----------|
| A1 (row count) | 0 | — | — |
| A2 (misplacement count) | 0 | — | — |
| A3 (global-section row) | 0 | — | — |
| A4 (five-row spot-check) | 0 | — | — |
| A5 (frontmatter parity) | 0 | — | — |
| A6 (legend / known-gaps / how-to-update) | 0 | — | — |
| A7 (Assumption Log A5) | 0 | — | — |

Total findings from Appendix A: 0. The table's load-bearing baseline holds. The two prior passes (generator Pass 2 + evaluator Phase A) caught everything they were supposed to; this third independent re-walk found nothing they missed.

---

## Recommendation: APPROVE

The Phase 1 deliverable lands with the prescribed shape and accurate content. The two-pass-acceptance-audit lesson was applied with substance at both generator and evaluator boundaries, and the third re-walk in this review (Appendix A) confirmed zero cell errors and zero structural deviations. The spec's Assumption Validation Log was updated to reflect Phase 1's outcome. Type-check and lint gates are green.

Three Low-severity prompt-improvement recommendations surfaced from the process reflections — these are routed to Section 3 as template-catalogue improvements that future tasks (including ftc-10-1's coverage-table re-walk) will benefit from. None requires a fix to the Phase 1 deliverable itself; they are forward-looking refinements to the prescribed verification recipe.

- **APPROVE**: Phase 1 closes cleanly. Phase 2 (ftc-2-1) is unblocked. Recommendation 1–3 (Section 3) are low-priority template tweaks that can land alongside any future review-fix pass; they do not gate Phase 2.
