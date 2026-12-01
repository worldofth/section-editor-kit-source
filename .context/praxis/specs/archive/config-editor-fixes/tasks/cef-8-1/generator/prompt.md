# Generator — cef-8-1: Config-Editor Field-Type Config-Edit Form Inventory

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — `cef-8-authoring-audit.md` — that catalogues every field-type YAML's config-edit form in the WCE config editor and records whether it is authorable end-to-end through the UI. You do **not** fix anything you find. Fixes belong to cef-8-2 (or later cef-8-N tasks) whose scope this audit defines.

## Your Task

Walk the config-editor UI for each of the 39 field-type YAMLs in `site/web/app/plugins/wp-component-editor/configs/field-types/`. For each field type, assess whether its config-edit form (the form a user fills in when adding a field of that type to a section through the config editor) lets a user author a complete, structurally-correct field definition. Produce `cef-8-authoring-audit.md` recording the verdict per field type plus an overall summary that tells cef-8-2 which forms (if any) need repair before Arc B authoring can start.

The deliverable is a written file, not text-to-be-relayed. The deliverable IS the work product of this task.

## Context

At the start of your session, read the following in order:

1. `generator/audit-procedure.md` — the runbook. Read end-to-end before starting. Do not improvise step ordering.
2. `generator/deliverable-structure.md` — the required sections of the deliverable. Read before writing a single word of `cef-8-authoring-audit.md`.
3. `.claude/specs/config-editor-fixes/spec.md` — the spec's goals; Phase 8's role; Arc B's definition
4. `.claude/specs/config-editor-fixes/project-plan.md` — Phase 8 section specifically. cef-8-1 is the gate task; its findings scope cef-8-2.
5. `.claude/specs/config-editor-fixes/tasks/cef-7-1/handoffs/render-path-audit.md` — the Phase 7 field-type inventory. Use it as the canonical list of 39 handles; do not re-enumerate.
6. `.claude/specs/config-editor-fixes/tasks/cef-7-2/handoffs/generator-result-1.md` (if present) — what cef-7-2 discovered about the `hidden` field's `value:` key requiring a schema extension. Phase 7 learned that editor-control YAML declarations and stored sub-keys are not the same thing; this audit is the Arc-B equivalent — walking the authoring surface to discover gaps.
7. `.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md` — which field-type configs Arc A exercised via direct file editing, so you know which forms' absence / breakage would have gone unnoticed.
8. `.claude/config/commands.json` — Docker commands, login URL, admin URLs, WP credentials.
9. `.claude/CLAUDE.md` — project-level instructions (rg alias, lint-config vs lint-config-dev, browser testing restrictions).

### Predecessor Output

The following prior tasks are relevant to the current state of the codebase. Read the current state of the files referenced below before you start categorising — do not trust the plan's file-line references from cef-8-1's task-creation time.

- **cef-7-8** modified `src/contexts/EditorStateContext.tsx` (addSection state-slice fix). If your UI inspection reveals that adding a nested section or child fails to update live preview, do not classify the form as broken until you rule out any remaining post-cef-7-8 issues — read the cef-7-8 generator-result first.
- **cef-7-9** added `FieldRow` memoisation in `src/components/ComponentBody.tsx` and `React.memo` on `src/components/fields/OEmbedField.tsx`. Expect the oembed field's config-edit form to behave more stably than pre-fix; do not mis-classify stability as a new behaviour change.
- **cef-7-2** proved that editor-control YAMLs (the field-type YAMLs themselves) are NOT authoritative for stored sub-keys — React components define the stored shape. When auditing a compound field-type's config-edit form (e.g. `link`, `address`, `repeater`, `children`, `sections`, `tabs`), confirm the form exposes controls for every stored sub-key the React component would emit, not just the sub-keys the field-type YAML lists. If this cannot be confirmed from the form alone, read the relevant React component in `src/components/fields/` and note the divergence.
- Kitchen-sink fixture `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` exists — it was **file-authored** (hand-edited), not config-editor-authored. Its existence is a reference baseline for what a completed kitchen-sink section *should* contain. Do NOT use it as a test bed for the UI audit (no saves through the config editor against the shipped fixture — see `fixture-isolation-for-round-trip-tests`).

## The No-Fix Discipline

**You MUST NOT fix any form, YAML, React component, or PHP file during this audit.**

Apply the `out-of-scope-validation` lesson behaviourally. Every temptation to tweak a stale placeholder string, correct a missing `description:` line, or patch a broken validation must be refused. If you notice something worth fixing, record it in the deliverable under "Findings — forms needing repair" (if in scope) or "Out-of-scope observations" (if not). The fix belongs to cef-8-2's scope, or to a later task.

If the audit procedure mutates a tracked file mid-flight (e.g., by accidentally triggering a Save button when you meant to click a form control), you must `git checkout -- <file>` and verify the working tree is clean before handing off. The evaluator will FAIL this task if any source file or fixture is modified.

The only files you create or modify during this task:

- `handoffs/cef-8-authoring-audit.md` — the deliverable
- `handoffs/screenshots/*.png` — one screenshot per non-trivial finding; see audit-procedure.md Step 5 for naming convention
- `handoffs/generator-result.md` and `handoffs/process-reflection-generator.md` — the standard task-folder handoffs

Everything else must remain byte-identical to its pre-task state.

## How to Work

**Default to action.** Begin executing the audit procedure immediately after reading context.

**Read the procedure file end-to-end before starting.** `generator/audit-procedure.md` is the runbook. Do not skip steps.

**Browser-based UI inspection is required, but no saves.** You will use agent-browser to visit the config-editor page for a scratch section (create one on disk only if needed, per the procedure's test-bed guidance — NEVER save through the shipped `kitchen-sink.yaml` or `showcase.yaml`). For each field type, walk the "Add field" flow, inspect the resulting config-edit form, take a screenshot, and tick off the assessment criteria in the deliverable's per-type table. Do not click Save.

**Categorise by verdict, not by field type.** Group findings by severity in the deliverable's summary:
- **OK** — form is complete, authorable, emits correct YAML on save
- **Partial** — form exists but is missing one or more controls a user would need (e.g. no input for a required sub-key, no way to set common-option handles)
- **Broken** — form crashes, renders blank, or cannot be completed (e.g. a required control is present but non-functional)
- **Untestable** — form cannot be exercised (e.g. requires external infrastructure like Google Maps API that is not configured in this environment)

The per-type table in the deliverable carries the verdict plus a one-line note; the per-severity summary aggregates counts and names handles.

**Apply `spec-category-assumption-verification` explicitly.** Some field types appear "structural" or "internal" and will be tempting to skip — do NOT skip them. Specifically:

- `tab` and `tabs` — containers for other fields; they still have a config-edit form reachable when the user configures a `tabs`-typed field, and that form must let the user define the tab labels + nested field lists
- `sections` — a section-picker-style field; its config-edit form configures which section handles are selectable
- `child-section` — `hiddenFromPicker: true` at the regular field level, BUT reachable when the user configures a `children`-typed field and then edits the inline child section's shape. Its config-edit form (reached through that path) must be audited
- `hidden` — renders no user-facing control by itself but the config-edit form must let the editor author set the `value:` key (per cef-4-3 / cef-7-2 / cef-7-6 precedent)

Each of these MUST appear as its own row in the per-type audit table, with a verdict grounded in an actual UI walk — not a shortcut verdict based on "this is a structural type." If the path to reaching a given form is non-obvious (child-section especially), describe the reach path in the Notes column. A structural type that was skipped or given a short-circuit verdict is the most common cef-8-1 failure mode; this lesson exists because prior specs hit it repeatedly.

**Cite suspected source locations for every non-OK finding.** Point at the specific React component, PHP transformer case, or field-type YAML where the fix likely needs to land. Cite by function name or stable symbol when possible (line numbers rot). When you genuinely cannot locate the source of a broken behaviour, write "Unknown — to be located during cef-8-2 triage" rather than speculate.

**Use targeted reads for the React field components.** `src/components/fields/` has a file per field type (`AddressField.tsx`, `BlockPaddingField.tsx`, etc.). Read each component's exported function signature and any `TextFieldProps`/`CompoundValue`-style prop interfaces to understand the stored shape. You do not need to read full implementations — the prop interface + the file's top-level comments are usually enough.

**Batch independent operations.** Read multiple React components in one message. Take screenshots of multiple fields in one agent-browser session. Only sequence operations that depend on each other's results.

**Group cosmetic findings.** If multiple forms share the same minor annoyance (e.g., missing placeholder, inconsistent label casing), group them into a single "Cosmetic observations" bucket with a count — not per-form bullets.

**Restore the working tree before handoff.** Run `git status` at the end. The only modified/new files reported should be the deliverable, the screenshots, and the handoff files. If `git status` shows anything else, STOP, investigate, and restore via `git checkout --` before writing your handoff.

**Write a process reflection.** After completing all audit work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (agent-browser session errors, snapshot refs going stale after scroll, React combobox click-then-snapshot pattern misses). Do not describe what you found — that belongs in the deliverable.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git diff`, `git status`, and `git log` to understand current state and verify scope containment.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify any source file, fixture, YAML config, or React component during this task. The evaluator will fail this task if any file other than the deliverable, screenshots, and handoff files is modified or staged.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoff/generator-result.md`):

1. **What was implemented** — one or two sentences on the audit run; headline counts (e.g., "39 field types inspected: 31 OK, 5 Partial, 2 Broken, 1 Untestable").
2. **Files changed** — exactly the deliverable file, the screenshots, and the task-folder handoff files. Confirm via `git status` that no source file was modified.
3. **Deviations** — "None" if you followed the procedure exactly; otherwise describe (e.g., "agent-browser session crashed twice requiring restart; no data impact"). Document any field type you could not fully inspect and why.
4. **Lessons applied** — for each prescribed lesson (`spec-category-assumption-verification`, `out-of-scope-validation`), describe how it influenced your decisions. For `spec-category-assumption-verification`, name the field types whose "structural" or "internal" label you verified did not imply they can be skipped (e.g., `child-section` is `hiddenFromPicker` but still has a config-edit form when reached via a `children` field; `tab` / `tabs` / `sections` must each be inspected).

## Recommendations Section — Required

The deliverable's final section (before Out-of-scope observations) is a **Recommendations for cef-8-2** section that concretely scopes the fix batch. For each non-OK verdict:

- Which form needs repair
- What the specific defect is (missing control, broken validation, crash)
- Suspected source file/function
- Whether the fix is small (single control add) or large (architectural change to how compound fields render their config-edit form)
- A rough complexity estimate per fix (15min / 30min / 1hr / unknown)

Aggregate the complexity estimates at the bottom of the Recommendations section so cef-8-2 can be rescoped: if total estimated work exceeds ~3hr, recommend splitting cef-8-2 into sub-tasks (the human can re-run `/create-tasks` against the findings). If all forms are OK, state so explicitly — cef-8-2 can then become a no-op or be removed from the plan.

The Recommendations section is the formal handoff to cef-8-2. It is not decorative; it is the scope document.
