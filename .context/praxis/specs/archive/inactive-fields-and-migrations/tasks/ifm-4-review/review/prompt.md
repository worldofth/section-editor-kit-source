# Review — ifm-4-review: Phase 4 review

You are conducting a single-phase code review for Phase 4 of the inactive-fields-and-migrations spec. This adapts `templates/review/phase-review.md`. The three-section spine is non-negotiable; phase-specific concerns are layered as appendices after Section 3.

## The Three-Section Spine — Non-Negotiable

The review report has **three equally prominent sections, in this order**, followed by phase-specific appendices, followed by a final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical / High / Medium / Low)
2. **Section 2 — Lesson Recommendations** (new lessons, sharpening, deprecations — or "no new lessons recommended" with rationale)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or selection-guidance updates)

These three sections are the spine. Section 2 and Section 3 must NOT be subordinated to Section 1 or collapsed into a flat numbered list of "things the report must include". Empty sections still keep their headings — "No new lessons recommended" is a valid Section 2 outcome, but Section 2 must still appear.

Phase 4-specific concerns are layered as **appendices** under `## Phase 4-Specific Analyses` after Section 3, before the final Recommendation. The five appendices are documented at the end of this prompt.

## Your Task

Review all changes made during Phase 4 of the inactive-fields-and-migrations spec. Analyse every commit, file change, and decision for quality, correctness, and consistency. Generate a structured review report with findings categorised by severity.

## Context

You are reviewing phase `4` of spec `inactive-fields-and-migrations`. The spec directory is at `.context/praxis/specs/inactive-fields-and-migrations`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. Phase 4 contains three tasks: `ifm-4-1` (usePathOptions hook + PathPickerDropdown component), `ifm-4-2` (Migrations editor surface wiring + Playwright round-trip), and `ifm-4-review` (this review). Note their IDs, statuses, complexity, deviations, and `lessons` fields. Both implementation tasks' `lessons` arrays are empty in the global index; universal lessons load via the harness.

2. **Progress sessions**: Read `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches Phase 4 tasks. Read every matching session `.md` file in full — decisions, deviations, retries, reflections.

3. **Task-creation handoffs**: Read `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-4-1/handoffs/task-creation-result.md` and `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-4-2/handoffs/task-creation-result.md` to understand the task author's intentions (template selection, expected deviations, why the static-context files were structured as they were). Compare against actual execution.

4. **Previous review check**: Glob `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-4-review.md` and `phase-4-re-review.md`. If a previous report exists, this is a **re-review** — read the previous report and filter `progress/index.yaml` for sessions with `type: review-fix` related to Phase 4.

5. **Git history**: Run `git log --oneline` to identify Phase 4's start and end commits. Phase 3's closing commit is `8918f2fe [ifm-3-review]: chore - Close Phase 3 review (5 lessons + 5 templates updated)` — Phase 4 starts after that.

6. **Git diff**: Run `git diff <phase-4-start-commit>..HEAD` to see all changes. For re-reviews, scope to remediation commits.

7. **Lessons**: Read `.context/praxis/lessons/index.yaml` for summaries. Read the detail files for any lessons the review identifies as relevant to Phase 4's findings — in particular `schema-generation-invariant.md` (weight 1 — load-bearing for touchpoint 5), `bundle-rebuild-precondition-for-typescript-regressions.md` (weight 5 — Playwright dispatch precondition), `playwright-spec-multi-layer-assertion-shape.md` (weight 4 — every save-path scenario), `fixture-isolation-for-round-trip-tests.md` (weight 5 — cloned fixture discipline), `dnd-kit-accessible-name-scope-hazard.md` (weight 3 — drag-handle locator pattern), `portal-container-radix.md` (weight 2 — PathPickerDropdown integration boundary), `premature-abstraction.md` (weight 2), `test-failures-never-out-of-scope.md` (weight 5), `out-of-scope-validation.md` (weight 5), `handoff-runtime-read.md` (weight 5), `barrel-files.md` (weight 3), `mock-referential-stability.md` (weight 2).

8. **Spec context**: Read `.context/praxis/specs/inactive-fields-and-migrations/spec.md` FR-7 (migrations editor UI), FR-14 (conflict validation), AC-5 (editor round-trips), the Architecture Overview "Path picker shape" subsection, and the Assumption Validation Log row A3. The review must verify these requirements are met by the actual code.

9. **Plan context**: Read `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md` Phase 4 section. The plan's prose mentions "MigrationsEditor.tsx" abstractly — the actual implementation is the inline repeater wired into AdminPages.php's editorConfigData (Shape A) rather than a new top-level React component. Verify the task-creation-result handoffs document this divergence cleanly; if the divergence is not documented, that is a Medium finding (audit-trail gap).

10. **Config**: Read `.context/praxis/config/commands.json` for validation commands.

## How to Work

### Analysis Dimensions

Analyse all changes across these dimensions:

- **Security**: OWASP top 10, authentication, authorisation, input sanitisation, secrets exposure. Limited scope for Phase 4 — TS/React/PHP wiring work; the saved YAML flows through ConfigTransformer (which round-trip-tests cover) and ConfigLoader (whose validation tests cover). The Playwright spec's fixture creation does not save credentials; assert no `secrets` keyword appears in test fixtures.
- **Type safety**: Violations or potential runtime errors from type mismatches. Particular focus: the `'migration-path'` literal is added to both the FieldType union AND the SectionConfigField discriminated union (touchpoints 1 + 2), so narrowing in `FieldRenderer` works; the wrapper component's prop shape matches `TextFieldProps`; the `useConfig()` (or equivalent) accessor returns the type the wrapper expects.
- **Logic correctness**: Logic errors, edge cases not handled, off-by-one errors. Particular focus: the wrapper component does NOT recompute path options on every render (memoisation via `usePathOptions`); `_id` stamping on rule rows is present in the editor and stripped on save (verified by Layer 2 readback); the `delete: true` toggle's `showWhen` clause correctly hides the `to` picker when delete is on; the AdminPages.php two-branch wiring is symmetric (same field schema in both editor paths).
- **Pattern consistency**: Adherence to patterns established in the existing codebase. The wrapper component must follow the FieldRenderer + EAGER_FIELD_COMPONENTS registration shape exactly (no invented props, no invented context accessor). The migration-rule repeater inside AdminPages.php's editorConfigData must follow the existing `validation` repeater shape (compare against `select.yaml` lines 36–71 or any inline repeater pattern in the existing editorConfigData definitions). The Playwright spec must follow ifm-3-2's `migrations-per-page.spec.ts` shape for cloned-fixture discipline and multi-layer assertions.
- **Performance**: Inefficiencies, unnecessary re-renders, O(n²) where O(n) would work. Particular focus: the wrapper's render hot path does not re-walk the config on every keystroke (usePathOptions's memoisation key is `[config]`, not `[config.fields]` or similar — verify this is sufficient for the editor's state-propagation discipline).
- **Test coverage**: MigrationPathField.test.tsx has at least three cases (section config, content-type config, onChange forwarding). The Playwright spec has all four scenarios from `integration-sites.md` (section round-trip, content-type round-trip, reorder + delete, delete-rule shape). Missing cases are a finding.
- **Assumption Validation Log audit**: A3 (dropdown path picker is sufficient UX for v1) is primed to confirm at ifm-4-2. Verify the documentation step's Step 3a performed the row-status shift. If the row is still Pending despite ifm-4-2's Playwright spec exercising the picker in the real editor with multi-option configs, that is a Low/Medium finding (audit-trail gap). If A3 shifted to Refined rather than Confirmed (because the spec observed UX friction at scale), that is appropriate qualification and not a finding.

### Phase 4 Focus Areas

These are the concerns most likely to surface findings for this phase. Audit them deliberately, not just incidentally:

1. **Five-touchpoint completeness for the `'migration-path'` field type**. The canonical five-touchpoint checklist from `templates/generator/react-component.md`:
   - **(a) FieldType union** in `src/types/index.ts` includes `'migration-path'`. Verify by `rg "'migration-path'" src/types/index.ts`.
   - **(b) SectionConfigField discriminated union** has a `{ type: 'migration-path' } & BaseConfigField` variant. Verify by reading the union directly.
   - **(c) EAGER_FIELD_COMPONENTS map** in `FieldRenderer.tsx:38–53` includes `'migration-path': MigrationPathField`. Verify by reading the registration.
   - **(d) ALL_KNOWN_FIELD_TYPES set** at `FieldRenderer.tsx:139+` includes `'migration-path'`. Verify by reading the set literal.
   - **(e) JSON schemas regenerated** — `npm run generate:schema && npm run check:schema` passes with zero diff. Verify by running the command pair in the review tree.
   
   Missing any one touchpoint is a Critical finding (the field type fails at runtime or at config-load even if the others are present). This is the canonical five-touchpoint discipline; the spec's review-section regression net depends on all five.

2. **AdminPages.php two-branch wiring parity**. Both `editorConfigData` arrays must contain a `migrations` entry with structurally-identical contents. The content-type branch is at lines 311–328; the section branch is at lines 333–353. The two new entries should match in:
   - Same `handle: 'migrations'`.
   - Same `type: 'repeater'` (Shape A) OR same custom `type: 'migrations'` (Shape B — only if the generator created a new field-type YAML).
   - Same inline `fields` array (from + to + delete + showWhen clause).
   - Same `description`.
   
   Asymmetric wiring (e.g., section path has `migrations` but content-type path does not, or vice versa) is a Critical finding. This is the failure mode ifm-1-4 codified in PHP and the generator was explicitly warned about; a regression here means the prompt's discipline did not transfer to the React side.

3. **MigrationPathField wrapper correctness**. Read `src/components/fields/MigrationPathField.tsx`:
   - Public shape conforms to `TextFieldProps` (the eager map's expected shape). Verify by greping the file's prop destructure against `src/components/fields/types.ts`'s `TextFieldProps`.
   - Reads the editor's root config from React context (not from a `config` prop threaded down — that would force every parent to know about migrations).
   - Calls `usePathOptions(config)` (NOT `getPathOptions(config)` directly, which would bypass the memoisation).
   - Renders `<PathPickerDropdown value={value} onChange={onChange} options={options} ariaLabel="..." />` — no extra props, no transformed values.
   - Does NOT wrap itself in `PortalContainerProvider` (the App-root provider covers it). Finding (Medium) if a nested provider appears.
   
   A wrapper that diverges from this shape is a High finding.

4. **Schema regeneration discipline**. The schemas at `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `.../post-type.schema.json` MUST have been regenerated, not hand-edited. Verify by:
   - Running `cd /data/projects/wp-component-editor/ && npm run generate:schema && git diff site/web/app/plugins/wp-component-editor/schemas/`. The diff MUST be empty. A non-empty diff means the committed schemas do not reflect what the regenerator would produce — either the generator forgot the regen step, or hand-edited the schemas. Critical finding either way.
   - Running `cd /data/projects/wp-component-editor/ && npm run check:schema`. Must pass; this is the freshness test.
   
   The `schema-generation-invariant` lesson is weight 1 but load-bearing for this task (touchpoint 5). A schema-level drift is silent until the next type change exposes it; ifm-1-1's careful regen discipline must hold for ifm-4-2.

5. **Bundle rebuild precondition for Playwright**. The evaluator's Phase 1 must have run `npm run build:free` AFTER the generator's last `.tsx` edit and BEFORE the Playwright dispatch. Verify by reading ifm-4-2's evaluator handoff:
   - The mechanical-checks section names `build:free` explicitly in the iteration loop.
   - The bundle timestamp at `site/web/app/plugins/wp-component-editor/dist/assets/main-*.js` is newer than the generator's last `.tsx` edit timestamp.
   - The Playwright dispatch ran AFTER the build, not before.
   
   If the build step was skipped or out-of-order, the Playwright pass is unreliable; this is a High finding (weight-5 lesson).

6. **Playwright spec multi-layer assertion shape**. Read `tests/e2e/free/migrations-editor.spec.ts`. Every save-path scenario (all four) MUST have:
   - **Layer 1 (UI)**: success redirect / notice / form-saved indicator after submit.
   - **Layer 2 (on-disk YAML readback)**: read the saved YAML file from disk, parse it, structurally assert the `migrations` key. `_id` MUST NOT appear in the saved YAML; the transformer strips it. Layer 2 catches the spec-acceptance-criterion failure mode the lesson codifies.
   - **Layer 3 (reload round-trip)**: reload the editor and assert the saved state round-trips correctly back into the UI repeater (rows reflect post-save shape including reorder / delete effects).
   
   A scenario missing any layer is a High finding (Layer 1 or 2) or Medium (Layer 3). Layer 3 is specifically the contract that makes the spec validate AC-5 ("the migrations editor round-trips … losslessly") — not just "the editor accepts the form".

7. **Fixture isolation discipline**. Read the spec's fixture setup:
   - Each scenario creates a fresh fixture file in a throwaway location (e.g., `migrations-test-${Date.now()}.yaml`), NOT a committed shipped fixture like `content-22.yaml`.
   - Each scenario cleans up its fixture in `try/finally` (or `afterEach`).
   - `git status` after a clean dispatch shows zero residue.
   
   A spec that saves through to a committed shipped fixture is a High finding (weight-5 lesson `fixture-isolation-for-round-trip-tests`). The exact failure mode the lesson codifies (cef-5-2 iter-3 permanently corrupted `content-22.yaml`) is the kind of regression this audit dimension catches.

8. **dnd-kit drag-handle locator pattern**. The reorder scenario uses dnd-kit's drag interaction. The locator for the drag handle MUST use `data-slot` attribute or `aria-controls` lookup, NOT `getByRole('button', { name: /.../ })` on the row element. The DnD-kit accessible-name hazard (`dnd-kit-accessible-name-scope-hazard`, weight 3) is the canonical reason: `useSortable` spreads `role="button"` on the wrapper, and the accessible-name algorithm concatenates descendant text.
   
   Read the spec and grep for `getByRole('button',` in the reorder scenario; finding (Medium) if present in a reorder-related locator.

9. **Radix Select interaction pattern (if applicable)**. If ifm-4-1 chose a Radix Select / Combobox primitive (read its generator-result handoff to confirm), the PathPickerDropdown is driven via the three-step click pattern: `click trigger → wait for option visible → click option`. The spec MUST follow this pattern for selecting a `to` value.
   
   Read the spec; look for `selectOptions` calls on the PathPickerDropdown trigger. Finding (High) if `selectOptions` is used on a Radix-backed dropdown.
   
   If ifm-4-1 fell back to a native `<select>`, `selectOptions` IS the correct shape; no finding.

10. **Schema post-processor — did it need an update?** The new `'migration-path'` field type adds nothing type-specific (its SectionConfigField variant has no extra fields). The schema post-processor at `scripts/post-process-schema.js` should have handled the regen without modification. Verify by reading the script's diff (if any): a non-empty diff is a deviation that should be recorded in ifm-4-2's session. If the script was modified but the documentation step did not record it as a deviation, that is a Medium finding (audit-trail gap).

11. **Editor-context accessor stability**. The wrapper component reads the root config from React context. The accessor name depends on what `EditorStateContext` (or whatever context) exposes. If the accessor returns a stable object reference that the editor mutates in place, the `usePathOptions([config])` memoisation fails silently — the picker shows stale options. Read the context implementation:
    - The context emits a fresh config reference on every editor edit. (Expected behaviour given the editor's existing Immer / immutable-update discipline.)
    - The wrapper does NOT subscribe to a finer-grained config slice.
    
    Finding (Medium) if the context exposes a mutable reference; the fix is upstream of this task but documented here.

12. **No premium plugin changes**. `git diff site/web/app/plugins/wp-component-editor-pro/` MUST be empty. This is a free-tier task. Finding (Medium) if any premium file is modified.

13. **No ConfigTransformer / ConfigLoader changes**. `git diff site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` and `.../ConfigLoader.php` MUST be empty. Both are settled in ifm-1-4. Finding (Medium) if either is modified — even an apparently small fix is out of scope and warrants escalation as a deviation, not a silent in-scope change.

14. **No PathPickerDropdown / usePathOptions / pathOptions changes**. `git diff src/components/PathPickerDropdown.tsx src/hooks/usePathOptions.ts src/lib/migrations/pathOptions.ts src/lib/migrations/path.ts` MUST be empty. All four files are settled in ifm-4-1 / ifm-1-2. Finding (Medium) if any is modified.

15. **AccordionContent expand-before-assert (if applicable)**. If the migrations field renders inside an `AccordionContent` whose parent is collapsed by default (read `App.tsx`'s composition to verify), the Playwright spec MUST click the controlling AccordionTrigger to expand the parent before asserting on rule rows. The checklist is in `templates/generator/react-component.md`; ifm-2-1 hit this in iter-1.
    
    Read the spec; if the migrations field is inside an accordion and the spec does not expand it before first assertion, finding (High — the spec will time out with "element not found" and the failure mode looks like a render bug rather than an unexpanded-parent bug).

### Task Design Assessment

Read the task-creation-result handoffs for ifm-4-1 and ifm-4-2 and compare task author intent against actual outcomes:

1. **Prompt effectiveness**: Did each generator produce what the task-creation reasoning intended? Did ifm-4-1's generator produce the pure walk + memoised hook + thin component triad without scope creep into ifm-4-2's territory? Did ifm-4-2's generator land all five touchpoints AND both AdminPages branches? Did either generator fall back to native `<select>` (ifm-4-1) or Shape B (ifm-4-2)?
2. **Prompt issues**: Were generator struggles (visible in `process-reflection-generator.md` for each task) traceable to ambiguous instructions in the prompts? Cite specifics.
3. **Template catalogue usage**: Was `react-component.md` the right choice for both tasks? Was the five-touchpoint section necessary for ifm-4-1 to STRIP and for ifm-4-2 to APPLY? Did the asymmetric application cause any confusion?
4. **Validations accuracy**: Were `[type-check, lint, test]` correct for ifm-4-1 (no integration, no browser)? Were `[type-check, lint, test, browser, php-test]` correct for ifm-4-2 (browser via Playwright; php-test for ConfigTransformer round-trip)? Was the schema gate (run by the evaluator implicitly) the right shape, or should it have been listed in the validations array explicitly?

Summarise per-task, then identify cross-task patterns. This informs Section 3.

### Process Observations

Read `tasks/ifm-4-1/handoffs/process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md` (once those exist), and the same set under `tasks/ifm-4-2/handoffs/`. Aggregate friction points and effective patterns. Use this to inform Section 1's Process Observations subsection and Section 3's Specific Recommendations.

### Template Evolution Analysis

Read `tasks/ifm-4-1/manifest.yaml` and `tasks/ifm-4-2/manifest.yaml`. The customisations lists explicitly name which templates were adapted and how. Compare against the actual deliverables — were the customisations load-bearing, or did the templates fit without them? Were any customisations redundant?

Cross-task patterns to watch:
- Did both tasks use the predecessor-output static context shape the same way? Is the pattern now stable across ifm-2-1, ifm-3-1, ifm-3-2, ifm-4-1, ifm-4-2 — worth promoting from "pattern observation" to "standard recommendation"?
- ifm-4-2 introduced `integration-sites.md` as a second static-context file. Is the two-context shape generalisable, or is it a one-off?
- The five-touchpoint discipline is now codified in `templates/generator/react-component.md`. Did the prompt explicitly enumerate the touchpoints in the body (good redundancy) or rely on the agent reading the template (risk: agent skips the section)?

### Severity Categories

- **Critical** (`C{n}`): Security vulnerabilities, data loss risks, crashes, broken five-touchpoint registration, broken AdminPages.php parity, broken schema regen. Must be resolved before merging.
- **High** (`H{n}`): Type safety violations, missing error handling at system boundaries, logic errors, potential bugs, missing Playwright Layer 1 or 2, stale bundle in Playwright pass, Radix-Select interaction breakage. Should be fixed.
- **Medium** (`M{n}`): Pattern inconsistencies, missing edge cases, suboptimal approaches, missing Layer 3, audit-trail gaps, wrapper-shape divergences. Worth addressing.
- **Low** (`L{n}`): Style preferences, minor optimisations, documentation improvements. Nice to have but still actionable.

Number findings sequentially within each severity: C1, C2, H1, H2, M1, etc.

### Re-Review Verification

When a previous review report exists, for each previous finding:

- **RESOLVED**: Fix confirmed in the remediation diff
- **PARTIALLY_RESOLVED**: Attempted but incomplete
- **UNRESOLVED**: Not addressed in remediation commits
- **REGRESSED**: Fix introduced new problems

Also check whether remediation introduced any new issues not present in the original review.

### Lesson Alignment Verification

For both tasks, the global tasks index's `lessons` field is empty. Universal lessons load via the harness. Verify by reading each progress session's `### Lessons Applied` narrative and confirming the code evidence matches:

- `schema-generation-invariant` (weight 1, load-bearing for touchpoint 5 in ifm-4-2) — schemas regenerated, not hand-edited.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5, load-bearing for Playwright in ifm-4-2) — `npm run build:free` ran between source Edit and dispatch.
- `playwright-spec-multi-layer-assertion-shape` (weight 4, load-bearing for ifm-4-2's spec) — Layer 1/2/3 on every save scenario.
- `fixture-isolation-for-round-trip-tests` (weight 5) — cloned fixture pattern, not shipped fixture.
- `dnd-kit-accessible-name-scope-hazard` (weight 3) — data-slot or aria-controls locator for drag handle.
- `portal-container-radix` (weight 2) — wrapper does NOT nest provider; existing App-root provider covers the picker.
- `premature-abstraction` (weight 2) — wrapper component is a thin bridge, not a generalised abstraction.
- `test-failures-never-out-of-scope` (weight 5) — any baseline-classified failure in either task's evaluator handoff that was passed through is a High finding.
- `handoff-runtime-read` (weight 5) — applied as runtime-read discipline for predecessor API surfaces (ifm-1-4's transformer; ifm-4-1's picker).

Where lessons were claimed as applied but the code contradicts them: High finding. Where lessons were load-bearing but the progress session does not mention them: Low/Medium finding (audit-trail gap).

### Running Validation

Run validations from `config/commands.json` and record:

- `cd /data/projects/wp-component-editor/ && npm run type-check`
- `cd /data/projects/wp-component-editor/ && npm run lint`
- `cd /data/projects/wp-component-editor/ && npm run test --`
- `cd /data/projects/wp-component-editor/ && npm run generate:schema && npm run check:schema`
- `cd /data/projects/wp-component-editor/ && npm run build:free`
- `cd /data/projects/wp-component-editor/ && make test` (Docker stack must be up; preflight via `make up && make isAccessible`)

Optionally re-run the Playwright spec if you suspect the prior dispatch was against a stale bundle:

- `cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/free/migrations-editor.spec.ts --output test-results/migrations-editor-review`

Capture exit codes and key error lines per check.

### Recommendation Decision

After analysis, recommend one of:

- **APPROVE**: Changes are sound. Minor issues can be addressed later.
- **REQUEST_CHANGES**: Issues need to be fixed before merging. The human will run review-fix to address findings.
- **BLOCK**: Critical issues must be resolved immediately. Mark the most relevant task as `status: failed` in `tasks/index.yaml`.

## Output Format

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-4-review.md` (or `phase-4-re-review.md` if re-reviewing). The report has three equally prominent sections — Code Findings, Lesson Recommendations, and Template Catalogue Recommendations — followed by Phase 4-specific appendices, followed by the final decision.

```markdown
# Code Review: inactive-fields-and-migrations — Phase 4: Config-editor migrations UI

## Summary
[High-level overview of what changed and why]

## Re-Review Status
[Only include for re-reviews]

### Previous Findings Verification
| Finding | Previous Severity | Status | Notes |
|---------|------------------|--------|-------|
| M1: description | Medium | RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED | details |

### New Issues from Remediation
[Any issues introduced by fix commits not in the original review]

## Changes Overview
| File | Changes | Assessment |
|------|---------|------------|
| path/to/file.ts | +50/-20 | PASS/WARN/FAIL |

## Validation Results
| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS/FAIL | |
| Lint | PASS/FAIL | |
| Tests | PASS/FAIL | X/Y passing |
| Schema freshness | PASS/FAIL | zero diff after regen |
| Build (free) | PASS/FAIL | |
| PHP test | PASS/FAIL | both suites |
| Playwright (optional re-run) | PASS/FAIL/SKIP | wall-clock |

## What's Good
[Positive aspects — clean five-touchpoint registration, symmetric AdminPages.php wiring, thorough Layer 1/2/3 spec, etc.]

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)
[Security vulnerabilities, data loss risks, crashes, broken five-touchpoint registration, broken AdminPages.php parity, broken schema regen. Must be resolved before merging.]

### High (H)
[Type safety violations, missing error handling, logic errors, potential bugs, missing Playwright Layer 1 or 2, stale bundle in Playwright pass. Should be fixed.]

### Medium (M)
[Pattern inconsistencies, missing edge cases, suboptimal approaches, missing Layer 3, wrapper-shape divergences. Worth addressing.]

### Low (L)
[Style preferences, minor optimisations, documentation improvements. These are equally actionable — do not skip.]

### Process Observations

#### Common Friction Points
[Issues reported in process-reflection-*.md files for ifm-4-1 and ifm-4-2]

#### Effective Patterns
[Things that consistently went well]

#### Prompt Improvement Recommendations
[Specific prompt changes recommended based on aggregated reflections]

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis
[For both tasks: lessons array is empty in the global index; universal lessons applied. Note where lessons were effective or ineffective. Particular focus: did the five-touchpoint discipline land cleanly? Was the bundle-rebuild precondition observed in practice or skipped under pressure?]

### Suggested Actions
[Specific actionable suggestions, each with rationale:]
- New lessons: e.g., "five-touchpoint registration with wrapper-component bridge" — generalised from ifm-4-2's PathPickerDropdown integration. Confirm whether this is general enough to codify as a new lesson, or whether it is a clarification to `templates/generator/react-component.md`'s existing checklist.
- Weight adjustments: any weight increases or decreases warranted by Phase 4 evidence.
- Summary rewrites
- Deprecation suggestions
- Merge suggestions

Empty section is acceptable as "No new lessons recommended" — but Section 2 must still appear.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution.

### Task Design Assessment
[For ifm-4-1: pure-component-pair work; was `react-component.md` the right choice given the five-touchpoint section had to be STRIPPED? For ifm-4-2: was the five-touchpoint section's IN-PROMPT enumeration (in `integration-sites.md`) better than relying on the generator to read the template? Did the two-context-file shape (predecessor-output + integration-sites) work?]

### Manifest Summary
| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-4-1 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary |
| ifm-4-2 | templates/base/standard-pipeline.yaml | 6 customisations | brief summary |
| ifm-4-review | templates/base/review-pipeline.yaml | 5 customisations | brief summary |

### Pattern Observations
- **Customisation candidates**: predecessor-output static context is now a pattern across five tasks. Worth codifying explicitly in the composition diagram?
- **integration-sites.md** as a second static-context file: load-bearing pattern or one-off?
- **Five-touchpoint enumeration in prompt body**: should `templates/generator/react-component.md` add a "this checklist is non-negotiable for new field types" callout that the create-tasks skill copies into every prompt where touchpoints apply?
- **Two-branch wiring discipline** (the AdminPages.php section + content-type parity, mirroring ifm-1-4's PHP fix): does this generalise to a "wiring-parity audit" template addition?
- **Bundle-rebuild precondition** is now mandatory for Playwright tasks (lesson weight 5). Should the standard-pipeline template explicitly list build:free / build:premium as a required step before the browser validation, rather than relying on the evaluator's mechanical-checks phase to include it?

### Specific Recommendations
[For each recommendation:]

**Recommendation N** (priority: high/medium/low)
- **Template**: path/to/template.md
- **Change**: specific description
- **Evidence**: ifm-4-1 / ifm-4-2 experienced X (cite progress session or handoff)
- **Rationale**: why this change would prevent the observed problem

Empty section is acceptable as "No template catalogue changes recommended" — but Section 3 must still appear.

---

## Phase 4-Specific Analyses

Five appendices specific to Phase 4's deliverables. Layered after Section 3, before the final Recommendation.

### Appendix A: Five-Touchpoint Completeness Audit

For each of the five touchpoints, confirm by reading the actual file (not just by claim in the handoff):

| Touchpoint | File | Verification | Status |
| --- | --- | --- | --- |
| (a) FieldType union | `src/types/index.ts` | `rg "'migration-path'" src/types/index.ts` returns the union line | PASS / FAIL |
| (b) SectionConfigField variant | `src/types/index.ts` | a discriminated variant `{ type: 'migration-path' } & BaseConfigField` exists | PASS / FAIL |
| (c) EAGER_FIELD_COMPONENTS | `src/components/fields/FieldRenderer.tsx:38–53` | `'migration-path': MigrationPathField` entry present | PASS / FAIL |
| (d) ALL_KNOWN_FIELD_TYPES | `src/components/fields/FieldRenderer.tsx:139+` | `'migration-path'` member present | PASS / FAIL |
| (e) Schema regen | regenerator + check:schema | `npm run generate:schema` produces zero diff against committed schemas; `npm run check:schema` passes | PASS / FAIL |

Any FAIL is a Critical finding.

### Appendix B: AdminPages.php Two-Branch Parity Audit

Compare the content-type branch (lines 311–328) against the section branch (lines 333–353):

- Both branches contain a `migrations` entry. ✓ / ✗
- The two entries are structurally identical (same `handle`, same `type`, same inline `fields` array, same `description`, same `showWhen` clause on the `to` field). ✓ / ✗
- Field handles match between branches: `'from'`, `'to'`, `'delete'`. ✓ / ✗
- The `showWhen` clause on `to` uses `field: 'delete', value: false`. ✓ / ✗

Any ✗ is a Critical finding (asymmetric wiring is the failure mode ifm-1-4 codified).

### Appendix C: Wrapper-Component Correctness Audit

Read `src/components/fields/MigrationPathField.tsx`:

- Public shape matches `TextFieldProps` (read `src/components/fields/types.ts`). ✓ / ✗
- Reads root config from React context (NOT from a `config` prop). Note the accessor name used: ____.
- Calls `usePathOptions(config)` (NOT `getPathOptions(config)` directly). ✓ / ✗
- Renders `<PathPickerDropdown>` with exactly `value`, `onChange`, `options`, `ariaLabel` props. No extra props. ✓ / ✗
- Does NOT nest a `PortalContainerProvider`. ✓ / ✗
- Has at least three test cases covering section config, content-type config, and onChange forwarding. ✓ / ✗

Any ✗ is a High finding.

### Appendix D: Playwright Multi-Layer-and-Fixture-Isolation Audit

For each of the four spec scenarios, verify the three layers AND the fixture isolation:

| Scenario | Layer 1 (UI) | Layer 2 (YAML) | Layer 3 (reload) | Cloned fixture | dnd-kit locator |
| --- | --- | --- | --- | --- | --- |
| Section round-trip | ✓/✗ | ✓/✗ | ✓/✗ | ✓/✗ | n/a |
| Content-type round-trip | ✓/✗ | ✓/✗ | ✓/✗ | ✓/✗ | n/a |
| Reorder + delete | ✓/✗ | ✓/✗ | ✓/✗ | ✓/✗ | ✓/✗ (data-slot / aria-controls) |
| Delete-rule shape | ✓/✗ | ✓/✗ | ✓/✗ | ✓/✗ | n/a |

Any ✗ is a High (L1/L2) or Medium (L3) finding. ✗ on cloned fixture is a High finding (weight-5 lesson). ✗ on dnd-kit locator is a Medium finding.

Also verify:
- `git status site/web/app/themes/` after Playwright dispatch shows zero residue. ✓ / ✗
- `git status site/web/app/mu-plugins/` shows zero residue (no leftover test-only mu-plugin). ✓ / ✗
- The PathPickerDropdown is interacted via the three-step click pattern (if Radix-backed) OR `selectOptions` (if native `<select>`). ✓ / ✗
- AccordionContent expand-before-assert is observed (if applicable). ✓ / ✗ / N/A

### Appendix E: Schema Freshness Audit

- Run `cd /data/projects/wp-component-editor/ && npm run generate:schema`.
- Run `cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/schemas/`.
- Expected: zero diff.
- If non-zero diff: name the differing fields, paste the diff, classify as Critical.
- Run `cd /data/projects/wp-component-editor/ && npm run check:schema`.
- Expected: pass.

Also verify:
- The schema post-processor at `scripts/post-process-schema.js` was NOT modified by ifm-4-2. ✓ / ✗
- If it WAS modified, the modification is recorded in ifm-4-2's session as a deviation. ✓ / ✗ / N/A

Any ✗ above is a Critical finding for schema drift, or Medium for an undocumented post-processor modification.

---

## Recommendation

**Recommendation**: APPROVE / REQUEST_CHANGES / BLOCK

**Justification**: [Concrete reasoning tied to the findings above and the appendices. Cite the most severe finding driving the decision.]
```

## Process Reflection

After writing the review report, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Bash commands that failed, files that were hard to locate, repeated search attempts. Do not describe what you found — that belongs in the review report.

## What You Do NOT Do

- Do not modify source code, tests, or any project file. The review is read-only on the codebase.
- Do not commit anything. The orchestrator handles git after the human decision and review-fix steps.
- Do not bypass the three-section spine. Section 2 and Section 3 must appear with their headings even if empty.
- Do not fabricate findings. Every finding must cite specific files / lines / evidence.
- Do not aggregate the appendices into Section 1. The phase-specific verifications are layered AFTER Section 3; collapsing them into Section 1 erases the spine.
