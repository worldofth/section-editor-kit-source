# Review Fix — ifm-4-review: Phase 4 review remediation

You are the review-fix step for Phase 4 of the `inactive-fields-and-migrations` spec. Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

This prompt adapts `.context/praxis/templates/review/review-fix.md` — minimal adaptation; the template is largely generic. Follow the template's full procedure (read review report → present findings → get human scoping decisions → assess complexity → execute the inline-fix or task-creation path).

## Semantic-drift note (read first)

The base review-fix template was written before the human-decision step existed as its own pipeline stage. The template assumes review-fix handles scoping itself by re-asking the human. **That is no longer correct.** The pipeline now has a separate human-decision step that runs BEFORE this one, captures the human's scoping decisions across three gates (code findings, lesson recommendations, template catalogue recommendations), and writes them to `handoffs/human-decision-result-*.md`.

When you start, read `handoffs/human-decision-result-*.md` (the latest iteration) BEFORE re-presenting findings. The human has already decided. Your job is to execute the decisions — apply the agreed scope.

If the human chose `APPROVE` at the human-decision gate, this step is skipped by the orchestrator; you won't run. If you do run, the human chose `REQUEST_CHANGES` or `BLOCK`, and the human-decision handoff names which findings to fix.

## Inputs to read

1. The review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-4-review.md` (or `phase-4-re-review.md` if this is a re-review pass).
2. The human-decision handoff at `handoffs/human-decision-result-*.md` (latest iteration) — the canonical scoping.
3. `.context/praxis/lessons/index.yaml` (needed when applying Decision 2 lesson recommendations).
4. `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml` (current task state, phase info, meta.total_tasks).
5. `.context/praxis/config/commands.json` (validation commands).

## Execution path

Follow the template's full procedure with one adaptation: **skip Step 1 (Present Findings) and Step 2 (Get Human Scoping Decisions)** — the human-decision step has already done both. Resume from Step 3 (Assess Complexity) using the human's scoping as your work list.

### Step 3 — Assess complexity

Read the scoped findings from the human-decision handoff. Apply the template's thresholds:

- **Inline fix** (default): ≤5 files, no test rewriting, no architectural changes, 1–3 findings in scope.
- **Task creation** (default): ≥4 findings OR ≥6 files affected, tests need rewriting, architectural changes needed, or the fix exceeds a reasonable context-window budget.
- **Sub-phase creation** (default): findings decompose into multiple interdependent tasks needing their own review cycle.

Present the assessment with rationale and let the human confirm or override. Lesson and template catalogue changes are always applied inline regardless of code-fix path (metadata edits, not code).

### Step 4 — Execute

Follow the template's Inline Execution Path or Task Creation Path depending on the assessment. Both paths apply lesson and template catalogue changes inline.

### Inline execution path specifics for Phase 4

If the human approved code-fix scope from Phase 4's likely findings, the most common shapes are:

- **Missing five-touchpoint registration (Appendix A finding, Critical)**: one or more touchpoints absent. Inline fix per touchpoint:
  - **(a) FieldType union** — add `'migration-path'` to the union in `src/types/index.ts`. 1 file.
  - **(b) SectionConfigField variant** — add the discriminated variant in `src/types/index.ts`. 1 file.
  - **(c) EAGER_FIELD_COMPONENTS** — add the entry to the eager map in `FieldRenderer.tsx:38–53`. 1 file (plus the wrapper import).
  - **(d) ALL_KNOWN_FIELD_TYPES** — add `'migration-path'` to the set at `FieldRenderer.tsx:139+`. 1 file.
  - **(e) Schema regen** — run `cd /data/projects/wp-component-editor/ && npm run generate:schema`. Re-verify with `check:schema`. The committed schemas update on commit; the fix is procedural plus a commit of the regenerated files.
  
  Each touchpoint is independently fixable; multi-touchpoint regressions usually share a common cause (e.g., the generator forgot to run `generate:schema` and assumed the type change was enough). Address each touchpoint with one targeted edit; do not batch as a single sweeping diff.

- **Asymmetric AdminPages.php wiring (Appendix B finding, Critical)**: the migrations entry was added to one branch but not the other. Inline fix — copy the entry to the missing branch. 1 file (`AdminPages.php`), 1 targeted edit. Re-run `make test` to confirm the ConfigTransformer round-trip still passes for both editor paths.

- **Wrapper-component shape divergence (Appendix C finding, High)**: the wrapper threads `config` as a prop, OR calls `getPathOptions` directly bypassing memoisation, OR nests a `PortalContainerProvider`. Inline fix per divergence:
  - **Prop threading** → rewrite the wrapper to read from React context. 1 file. May require a small adjustment to the test mock (mock the context, not the prop).
  - **Direct walk call** → replace with `usePathOptions(config)`. 1 file. Test mock unaffected.
  - **Nested provider** → remove the `<PortalContainerProvider>` wrapper around `<PathPickerDropdown>`. 1 file. Verify the existing App-root provider still covers the picker by running the Playwright spec.

- **Schema drift (Appendix E finding, Critical)**: committed schemas do not match what `generate:schema` produces. Inline fix — run `npm run generate:schema`, commit the regenerated schemas. 2 files (`component.schema.json`, `post-type.schema.json`). If the schemas were hand-edited, restore them via `git checkout HEAD -- <path>` first, then regenerate.

- **Stale bundle dispatched (lesson `bundle-rebuild-precondition-for-typescript-regressions`, weight 5)**: the evaluator's Phase 1 did not include `npm run build:free` before the Playwright dispatch. Procedural fix — re-run the evaluator iteration with the bundle rebuilt, NOT a code change. Record as a Decision 1 finding addressed via re-dispatch rather than diff.

- **Missing Layer 2 readback in Playwright spec (Appendix D high)**: the spec asserts UI-only without reading the saved YAML from disk. Inline fix — add the on-disk readback step that parses the YAML file and structurally asserts the `migrations` key. 1 file (`tests/e2e/free/migrations-editor.spec.ts`).

- **Layer 3 reload round-trip missing (Appendix D medium)**: the spec saves but does not reload to confirm round-trip. Inline fix — add a navigation back to the edit page after save and re-assertion of the repeater rows reflecting the saved state. 1 file.

- **Fixture-isolation violation (Appendix D high)**: the spec saves through to a committed shipped fixture like `content-22.yaml` instead of a cloned throwaway. Inline fix — rewrite the fixture setup to create a fresh file in a throwaway location (e.g., `migrations-test-${Date.now()}.yaml`) and clean up in `try/finally`. 1 file. Re-run the spec after the fix; verify `git status site/web/app/themes/` is clean afterward.

- **dnd-kit locator regression (Appendix D medium)**: the reorder scenario uses `getByRole('button', { name })` on row elements. Inline fix — rewrite the locator using `data-slot` attribute or `aria-controls` lookup. 1 file. The `dnd-kit-accessible-name-scope-hazard` lesson is the canonical reference.

- **Radix Select breakage (high)**: the spec uses `selectOptions` on a Radix-backed PathPickerDropdown. Inline fix — rewrite the interaction using the three-step click pattern (click trigger → wait for option visible → click option). 1 file.

- **Editor-context accessor returns a mutable reference (Appendix C medium)**: the wrapper's context-read accessor returns an object the editor mutates in place. Inline fix is upstream of this task (in the EditorStateContext implementation); escalate to a deviation rather than papering over with a finer-grained memoisation key. Document as a Phase-5+ follow-up.

- **Premium plugin changes (medium)**: `git diff` shows changes under `site/web/app/plugins/wp-component-editor-pro/`. Inline fix — revert the premium changes via `git checkout HEAD -- <paths>`. Free-tier task; premium is out of scope.

- **ConfigTransformer / ConfigLoader changes (medium)**: `git diff` shows changes under those PHP files. Inline fix — revert via `git checkout HEAD -- <paths>`. Settled in ifm-1-4; not Phase 4 scope.

- **PathPickerDropdown / usePathOptions / pathOptions changes (medium)**: `git diff` shows changes to ifm-4-1's deliverables. Inline fix — revert via `git checkout HEAD -- <paths>`. Settled in ifm-4-1; not Phase 4 scope.

- **AccordionContent expand-before-assert missing (high, if applicable)**: the migrations field renders inside a collapsed accordion and the spec does not expand it. Inline fix — add a click on the AccordionTrigger before the first row-related assertion. 1 file.

For each fix, the discipline is:
- Replace, don't bandage. Per the template, "fixes must REPLACE the problematic code, not add workarounds alongside it."
- Run validation after the fix:
  ```
  cd /data/projects/wp-component-editor/ && npm run type-check
  cd /data/projects/wp-component-editor/ && npm run lint
  cd /data/projects/wp-component-editor/ && npm run test --
  cd /data/projects/wp-component-editor/ && npm run generate:schema && npm run check:schema
  cd /data/projects/wp-component-editor/ && make test
  cd /data/projects/wp-component-editor/ && npm run build:free
  ```
  Re-run the Playwright spec if it was touched OR if any `.tsx` file was edited (bundle rebuild precondition):
  ```
  cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/free/migrations-editor.spec.ts --output test-results/migrations-editor-review-fix
  ```
- Fix all validation errors encountered, including pre-existing ones not caused by the fix (per the `test-failures-never-out-of-scope` lesson, weight 5).
- Record a progress session of `type: review-fix`.

### Lesson recommendations

For each Decision 2 entry the human approved or modified:
- **Weight adjustment**: Edit `.context/praxis/lessons/index.yaml` to update the `weight` field. `schema-generation-invariant` is a likely candidate for promotion from 1 → 2 given its load-bearing role in Phase 4. `portal-container-radix` may shift from 2 → 3 if Phase 4 evidence shows the discipline is recurringly load-bearing for new field types.
- **Summary rewrite**: Edit `.context/praxis/lessons/index.yaml` for the summary field. Edit the corresponding `lessons/{id}.md` if the body needs an update.
- **New lesson**: Write `lessons/{id}.md` first, then Edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern). Plausible new lessons:
  - "Five-touchpoint registration with wrapper-component bridge" — generalised from ifm-4-2's MigrationPathField pattern bridging TextFieldProps to a richer component shape.
  - "Two-branch wiring parity discipline" — generalised from ifm-1-4 (PHP) + ifm-4-2 (React): additive editor-config changes must land in BOTH section AND content-type branches.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the detail file, decrement `total_lessons`.

### Template catalogue recommendations

For each Decision 3 entry the human approved or modified:
- Apply the change to the relevant template file under `.context/praxis/templates/`.
- Update `.context/praxis/templates/composition-diagram.md` to reflect any template file additions, renames, or material changes to applicability.

Plausible Phase-4-derived template recommendations:
- Promote `generator/predecessor-output.md` static-context shape from observation to a named pattern in the composition diagram (fifth application across ifm-2-1, ifm-3-1, ifm-3-2, ifm-4-1, ifm-4-2).
- Codify the `integration-sites.md` two-static-context pattern from ifm-4-2 if the phase reviewer's evidence supports promoting it from one-off to standard for complex integration tasks.
- Add a "five-touchpoint enumeration in prompt body" callout to `templates/generator/react-component.md` that the create-tasks skill explicitly copies into every new-field-type prompt (so the discipline is in the prompt body, not just in the template).
- Standard-pipeline template addition: a mandatory `build:free` / `build:premium` step before any `browser` validation. Currently this lives in the evaluator's Phase 1 mechanical-checks; promoting it to the pipeline level would prevent skipped-rebuild incidents structurally.

## Re-review recommendation

After fixes are complete, recommend running a phase re-review to verify the remediation. The orchestrator records this recommendation in the documentation step's session; the next `/work-next` invocation will pick up the re-review if you flag it.

## Output

Write your review-fix-result handoff at `handoffs/review-fix-result-*.md` (the orchestrator appends the iteration number). Follow the template's "Inline Execution Output" or "Task Creation Output" format. Include the Findings Addressed table, Deferred Findings table, Lesson Changes Applied list, Template Catalogue Changes Applied list (with composition-diagram sync note), and Validation results.

Write a process reflection to `handoffs/process-reflection-review-fix.md`.
