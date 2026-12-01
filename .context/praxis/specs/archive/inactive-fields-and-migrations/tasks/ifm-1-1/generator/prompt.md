# Generator — ifm-1-1: MigrationRule type + handle pattern constraint + schema regen + one-shot handle-pattern lint

You are a generator implementing the data-model and schema groundwork for the Inactive Fields and Migrations spec. This is Phase 1, Task 1 — the foundation everything downstream consumes. Read the context files provided to you (lessons, progress index, task plan) before starting. Working directory: `/data/projects/wp-component-editor/`.

## What you are building

Four coordinated changes that together add the `MigrationRule` shape and the handle-pattern delimiter discipline to the codebase, end-to-end:

1. **TypeScript types** in `src/types/index.ts`:
   - Add a `MigrationRule` discriminated union of two shapes:
     ```typescript
     type MigrationRule =
       | { from: string; to: string }      // move
       | { from: string; delete: true }    // drop
     ```
     `delete: true` is mutually exclusive with `to`. Model the shape on the existing `ValidationRule` interface at lines 88–96 — same surface area, but use a TypeScript discriminated union (not a single interface with optional fields) so the schema generator can emit a JSON `oneOf` for it.
   - Add an optional `migrations?: MigrationRule[]` field to both `SectionConfig` (lines 1133–1153) and the post-type config interface. Note: the codebase exports a `PageTypeConfig` interface at lines 1163–1171 — check what name the schema generator script actually targets (`scripts/generate-schema.js` references `PostTypeConfig`); reconcile by either renaming or adding both. Grep for usages to determine the canonical name before writing.

2. **JSON schema post-processor** in `scripts/post-process-schema.js`:
   - Add a new post-processing rule that walks both `component.schema.json` and `post-type.schema.json` and adds `"pattern": "^[a-zA-Z_][a-zA-Z0-9_-]*$"` to every `handle` field's schema entry. The post-processor already iterates both schemas (lines 12–23) — add the rule alongside `allowStringHandlesInSectionsField` and `convertIfThenToOneOf`.
   - The pattern reserves `.` as the dotted-path delimiter that downstream tasks (ifm-1-2 path utility, ifm-3-1 runner) rely on.

3. **One-shot lint script** at a new `scripts/lint-handle-pattern.js`:
   - Walk every YAML config in the repo (sections at `site/web/app/themes/sage/resources/views/blocks/`, post-types at `site/web/app/themes/sage/config/post-types/`, field-type configs at `site/web/app/plugins/wp-component-editor/configs/field-types/`) and extract every `handle:` value.
   - Validate each against `^[a-zA-Z_][a-zA-Z0-9_-]*$`. Report violations as `<file>: handle "<value>" does not match pattern`.
   - Exit code 0 if all handles comply; non-zero otherwise. Print a clear "all handles compliant" line on success so the evaluator can grep for it.
   - **Run the lint script BEFORE adding the pattern to the JSON schemas.** Discovery first, then enforcement. If any handle violates, STOP and report the violation in your handoff under Deviations — do NOT auto-rename; this is a real-data finding that needs human input on what to do.

4. **Regenerated schemas**:
   - After the type changes AND the post-processor changes AND a clean lint run, regenerate both JSON schemas via `npm run generate:schema`. Diff both `component.schema.json` AND `post-type.schema.json` and confirm both gained the `migrations` definition and the `handle` pattern constraint.
   - The `scripts/lint-config.test.ts > schema freshness` test (lines 160–174) enforces that committed schemas equal generator output — if you hand-edit either schema, this test will fail.

## Order of operations

The order is load-bearing — get this wrong and you'll either break an existing config silently or fail the schema-freshness test mid-task:

1. Grep `src/types/index.ts` for `PostTypeConfig` and `PageTypeConfig` — reconcile the naming first (which one is exported, which one does the generator script consume).
2. Add `MigrationRule` and the `migrations?` field to both interfaces.
3. Write `scripts/lint-handle-pattern.js`.
4. Run `node scripts/lint-handle-pattern.js` against the current YAML configs. If it fails — STOP, report, do not continue. The handle-pattern audit IS this task's discovery-first prerequisite; the schema regeneration in step 6 will hard-break loading of any violating config.
5. Add the handle-pattern rule to `scripts/post-process-schema.js`.
6. Run `npm run generate:schema` to regenerate both schemas.
7. Run `npm run lint:config` to confirm existing YAML still validates against the tightened schemas.
8. Run `npm run test -- scripts/lint-config.test.ts` to verify schema freshness passes.

## Lessons to apply

Two lessons are prescribed. Internalise them before editing.

**`schema-generation-invariant`** (weight 1): Never hand-edit `component.schema.json` or `post-type.schema.json`. The schemas are derived from TypeScript types via `npm run generate:schema`; hand-edits drift one schema from the other and from the types, and the `schema freshness` test will fail. The script processes both schemas in sync. If you find yourself wanting to "just edit the schema directly because it's a small change," stop — change the post-processor instead, then regenerate.

**`data-layer-context-flow`** (weight 5): This lesson primarily targets ifm-1-3 (top-level lostValues persistence), but applies obliquely here: the `migrations?` field is read by the data layer at load time (ConfigLoader in PHP, schema validator in TS) and at runtime (the migration runner in Phase 3). Adding the type to `SectionConfig` and `PostTypeConfig` is the *first* of three entry points; the runner and the editor UI will be the others. The invariant for this task: the type must be reachable wherever the data layer reads config shape — that means the JSON schemas (validation), the TypeScript types (TS-side load), and via the regeneration script (sync between the two). Do not hand-edit either side without the other.

## Output format

When you finish, write your generator-result handoff at `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`:

- **What was implemented** — describe the four coordinated changes and their order.
- **Files changed** — every file path with a one-line description (TypeScript types, post-processor, new lint script, regenerated schemas).
- **Deviations** — say "None" if you followed the plan exactly. If the handle-pattern lint surfaced any violations in existing configs, that IS a deviation — name each violating file and handle, and describe what you did (typically: stop and surface, do NOT auto-rename).
- **Lessons applied** — for each prescribed lesson (`schema-generation-invariant`, `data-layer-context-flow`), state whether you applied it and how.

After completing all implementation work, also write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (failed Edits, search retries, schema-generator surprises) — not on what you implemented.

## Boundaries

You do not run validation gates (the evaluator does that). You do not write progress entries or update task status (the documentation step does). You do not run `git commit` (the orchestrator does). You may run `git diff` to confirm shape before handing off.

Working directory for every command: `/data/projects/wp-component-editor/`.
