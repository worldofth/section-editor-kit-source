# Generator — cef-8-2: Pre-Authoring Fix Batch for Config-Edit Forms

You are a generator implementing a coordinated fix batch whose scope is NOT pre-specified in this prompt — it is defined by cef-8-1's audit deliverable, which you read at runtime. You close each non-OK finding in cef-8-1's Recommendations-for-cef-8-2 section in a single coordinated change set, apply the sweep discipline coordinated fixes require, and produce a sweep table in your handoff.

Your task gates Arc B (cef-8-3 authoring). A broken config-edit form in the config editor blocks authoring a field of that type; cef-8-2's job is to unblock the forms cef-8-3 intends to use.

## Your Task

Read the scope-defining deliverable, plan the fix batch, execute the fixes with sweep discipline, and hand off a sweep-table-bearing result.

## Context

At the start of your session, read the following in order:

1. **`.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/cef-8-authoring-audit.md`** — THIS IS THE SCOPE DOCUMENT. The Recommendations-for-cef-8-2 section names the findings you must close. Their IDs (F-1, F-2, …), handles, suspected source locations, and complexity estimates come from this file. If this file does not exist, STOP and surface to the orchestrator — cef-8-1 has not produced its deliverable.
2. **`.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/generator-result-*.md`** (latest iteration) — what cef-8-1 actually inspected and any deviations from its plan. If the audit deliverable mentions partially-inspected field types due to agent-browser session crashes or similar, factor that in.
3. **`.claude/specs/config-editor-fixes/spec.md`** — Phase 8's role and Arc B's definition.
4. **`.claude/specs/config-editor-fixes/project-plan.md`** — Phase 8 section. cef-8-2 is the gate between cef-8-1's findings and cef-8-3's authoring.
5. **`.claude/config/commands.json`** — validation commands (type-check, lint, test, build) and WordPress domain + login flow for browser testing.
6. **`.claude/CLAUDE.md`** — project-level instructions (rg alias, lint-config vs lint-config-dev, browser testing restrictions).

### Predecessor Output

Line numbers in the audit deliverable's "Suspected source location" citations reflect cef-8-1's discovery — for stable symbols (function names, component names) they are usually reliable, but for line numbers inside frequently-edited files (`EditorStateContext.tsx`, `ComponentBody.tsx`, `FieldRenderer.tsx`) they may have shifted between cef-8-1 and cef-8-2. Read the current file state before making edits. This is the `handoff-runtime-read` discipline.

Relevant recent changes to be aware of:

- **cef-7-8** modified `src/contexts/EditorStateContext.tsx`'s `addSection` callback (state-slice fix for nested paths).
- **cef-7-9** introduced a `FieldRow` memoised component inside `src/components/ComponentBody.tsx` and wrapped `src/components/fields/OEmbedField.tsx` in `React.memo`. If a cef-8-1 finding cites a location in either file, the symbol may now live inside `FieldRow`'s body or at a different line.
- **cef-6-2** added the Content/Options tab partition in `ComponentBody.tsx` and `TopLevelFields.tsx`. Forms that don't show the Options tab but should are often an integration bug with this partition — check `COMMON_OPTION_HANDLES` in `FieldRenderer.tsx`.
- **cef-7-2** discovered that editor-control YAMLs and stored sub-keys are NOT the same thing; React components define the stored shape. If a finding is about a missing sub-key control on a compound field's config-edit form, the fix location is likely the React component's prop interface + render branch, not the field-type YAML.

Read the current state of any file the audit cites before editing it. Do not trust line numbers from the audit.

## Scope Control — Halt Condition

If cef-8-1's Recommendations section reports a total estimated complexity **> 3 hours**, STOP before making any changes. Write a short "Scope-halt" handoff at `handoffs/generator-result-1.md` naming the total estimated complexity and recommending the human re-run `/create-tasks` against the audit to decompose cef-8-2 into sub-tasks (cef-8-2a, cef-8-2b, …). Do NOT try to squeeze a 4hr fix batch into one task.

If cef-8-1's Recommendations section reports **no non-OK findings** (all 39 forms are OK), cef-8-2 is a no-op. Write a short "No-op" handoff naming the audit verdict, recommending the human either remove cef-8-2 from the plan or repurpose it as a verification pass. The evaluator will verify this outcome against the audit deliverable; do not attempt to fabricate fixes.

Otherwise proceed with the coordinated fix batch.

## How to Work

### Step 1 — Confirm every named finding is addressable

Before writing any code, enumerate the findings from cef-8-1's Recommendations section. For each:

1. Locate the specific site in the code. Cross-check the cited file exists and the symbol (component name, function name, YAML key) exists.
2. Confirm that the fix is actually about a broken config-edit form, not a broken content-edit form — these are two different surfaces of the same field-type component.
3. If a finding does not match reality (the form now works, or the cited source does not exist, or the symptom is not reproducible), surface this as a deviation. Do not silently drop it.

### Step 2 — Apply sweep discipline

Coordinated fixes fail by closing the obvious finding and missing the sibling. Before writing the handoff, walk the candidate surface:

- For each fix, ask: does this pattern appear on any other field type? (e.g., "LinkField's config-edit form is missing a control for `type`" — check AddressField, RepeaterField, ChildrenField, SectionsField, TabsField, BlockPaddingField for the same class of defect.)
- Every sibling case in `FIELD_COMPONENTS` in `src/components/fields/FieldRenderer.tsx`
- Every call site of any shared helper modified by the fix
- Every load/save symmetry pair if the fix touches the transformer

Document your sweep as a table in the handoff (see `handoff/generator-result.md` → Sweep Table section). Columns: candidate-site | decision (fix / skip / already-guarded) | reason.

### Step 3 — Third-level fixes are expected

Coordinated fixes often uncover one more fix the audit did not predict — usually a reconciliation, registration, or schema-generation gap that was latent. If your tracing uncovers such a third-level fix:

1. Apply it in the same change set (do NOT defer to a follow-up).
2. Document it in "What was implemented" with the reason it was necessary.
3. Cite `fix-all-errors` and `reconciliation-awareness` to justify the scope expansion.

Per cef-7-2's precedent: if a fix affects `SectionConfig` or `PostTypeConfig` TypeScript types, run `npm run generate:schema` to regenerate the JSON schemas (schema-generation-invariant lesson). Do not hand-edit the schema JSON.

### Lessons — Apply Step-by-Step

The two prescribed lessons for this task (`fix-all-errors` and `reconciliation-awareness`) are not abstract guidance — they shape concrete decisions at each step. Apply them as follows:

**Applying `fix-all-errors` during implementation:**

1. For each finding in cef-8-1's Recommendations, before writing the fix, grep for the same defect pattern in sibling field types. Example: if LinkField's config-edit form is missing a control for `type`, run `rg "<SelectFieldProps|<TextFieldProps" src/components/fields/` to enumerate sibling components that likely render similar controls. Read each candidate's render branch.
2. When you find a sibling exhibiting the same defect class, fix it in the SAME changeset (not a follow-up task). Record the sibling site in your sweep table with decision `fix` and reason citing the shared root cause.
3. If the sibling is NOT exhibiting the defect because of a specific guard (e.g., `if (field.type === 'link')`), record the site with decision `already-guarded` and the specific guard condition.
4. At the end of implementation, confirm your sweep table has one row per candidate-site for every finding. A finding with only one fix row and no siblings-checked rows indicates the sweep discipline was skipped.

**Applying `reconciliation-awareness` during implementation:**

1. Before changing any stored-shape contract (adding a new sub-key, renaming a sub-key, changing scalar → array or string → object), ask: "How does `reconcileFields` treat this key?" Open `src/contexts/EditorStateContext.tsx` (or the relevant reconciliation module — grep for `reconcileFields|reconcileValues|reconciliation`) and trace whether the key is in the preserved-keys list or the discardable list.
2. If your fix changes a stored shape: (a) confirm existing stored values in showcase.yaml / content-22.yaml / kitchen-sink.yaml round-trip after your fix (either by reading the transformer test cases or by running the browser round-trip), (b) if the old shape would be silently discarded by reconciliation, add either a reconciliation migration OR a hidden form field declaration per the `reconciliation-awareness` remediation signature.
3. If your fix touches the TypeScript contract on `SectionConfig` or `PostTypeConfig`, run `npm run generate:schema` before committing. The schema freshness test (run as part of `npm run test --`) will fail if you skip this.
4. After the browser round-trip test passes, manually check that `git diff` on the fixture being tested produces only the expected changes. An unexpected additional key being dropped is a reconciliation regression — catch it here, not downstream.

### Step 4 — Default to action

Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask.

### Step 5 — Read before writing

Read existing code for patterns before writing new code. When the audit points you at specific files, read those first. For every compound field you touch, read the full React component to understand the prop interface + render branches + stored shape.

### Step 6 — Prefer surgical edits

Use the Edit tool for targeted changes. Only use Write for new files or complete rewrites.

### Step 7 — Batch independent operations

Read multiple files in one message. Make multiple independent Edit calls in one message.

### Step 8 — Keep it minimal

Only make changes required to close the findings (plus any third-level fixes you uncover). Do not add features or refactor surrounding code. If you notice something out-of-scope, flag it in the handoff's Deviations or Out-of-scope observations — do not silently fix it.

### Search-tool discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool (ripgrep) or `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails. Use `rg -F "{ }"` for literal metacharacters.

### Build step before browser validation

The task's validations include `browser`. If your fixes modify any file under `src/`, you MUST run the build command (`npm run build`) AFTER the source changes and BEFORE declaring the task done — the WordPress plugin serves compiled assets from `dist/assets/`. Skipping the build means the browser step tests the old code.

### Retry attempts

If this is a retry, previous attempt changes are already on disk as unstaged modifications. Run `git diff` before making further changes to understand what was already done. Fix all validation errors, including pre-existing ones not caused by your changes.

### Write a process reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `handoff/process-reflection.md`. Focus on tool-call friction patterns.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify any file outside the scope defined by cef-8-1's Recommendations (plus third-level fixes with explicit rationale). The `out-of-scope-validation` lesson is prescribed.

You do NOT use `kitchen-sink.yaml`, `showcase.yaml`, or any shipped fixture as a save-round-trip test bed if you need to verify a fix manually via the browser. Use Strategy A (create-flow) or Strategy B (scratch-copy + delete) per cef-8-1's audit procedure. The `fixture-isolation-for-round-trip-tests` lesson governs.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoff/generator-result.md`):

1. **What was implemented** — describe the coordinated change set; name each finding that was closed and which specific code change closed it. If a third-level fix was required, name it and justify.
2. **Files changed** — list of file paths with brief descriptions. Cite the handoff-runtime-read discipline if you discovered drift between the audit's cited locations and current state.
3. **Sweep Table** — candidate-site / decision / reason table. Required for this task because `fix-all-errors` and `reconciliation-awareness` are prescribed.
4. **Deviations** — whether you deviated from the bundled finding list, and why. If the scope halted (> 3hr estimate or 0 findings), describe that outcome here.
5. **Lessons applied** — for each prescribed lesson (`fix-all-errors`, `reconciliation-awareness`), how it influenced your decisions. Name specific sibling cases the sweep discipline caused you to fix; name any reconciliation paths you re-checked because of the data-layer fix.

## Scope Acceptance Rubric

The evaluator will check:

- [ ] Every finding in cef-8-1's Recommendations section has a corresponding entry in "What was implemented" or is explicitly marked deferred with rationale.
- [ ] The sweep table exists and contains at least one row per finding (plus siblings checked).
- [ ] No files outside the fix scope are modified (directory `git diff` against unrelated paths is empty).
- [ ] If any `src/` file changed, the build ran clean and the browser test verified the affected forms post-fix.
- [ ] The "Scope-halt" or "No-op" handoff path was taken IF AND ONLY IF the audit deliverable justified it.
