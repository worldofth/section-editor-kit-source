# Integration Sites: Static-Context-File Template

This is NOT a generator prompt itself. It is a reusable shape for per-task **static context files** that map every concrete integration site a task must touch, alongside the generator prompt. Copy this template into a task folder as `generator/integration-sites.md`, then customise it with the actual file:line references for the task.

## When to use this template

Use this shape when:

- The task touches **three or more integration sites** across the codebase (e.g., a new field type requires five touchpoints; a new cross-cutting feature spans React + PHP + schema regen; a new editor surface needs both section + content-type branches plus a wrapper component plus a tests file).
- The integration sites are non-obvious from the task brief alone — file paths and line ranges shorten the generator's discovery loop.
- The five-touchpoint discipline (or equivalent multi-site invariant) applies and missing a single site produces a delayed-failure error.

Do NOT use when:

- The task touches one or two well-known files (a normal task brief is enough).
- The task brief itself already enumerates every site with file:line precision (the integration-sites file would be redundant).
- The "where" of the work is the task's defining question and overrides a prose plan (use `templates/generator/architectural-decision-context.md` for plan-correction static context).

## Required Sections

A complete `integration-sites.md` enumerates each site as a numbered section. For each site:

- Name the file with its **absolute path** (per `templates/generator/predecessor-output.md` Path Format discipline).
- Quote the surrounding code with line numbers so the generator can locate the edit point without grep.
- State what to add (or what is already there if the site is a read-only reference).
- Call out the failure mode if the site is missed.

## Companion Callouts

These callouts apply to common integration-site patterns. Include the relevant ones inline at the touchpoint they apply to; the listing here is the canonical reference.

### React-editor-context accessor disambiguation (T2 — ifm-4-review)

When the task references an editor context accessor in pseudocode or in a touchpoint description, name the shape it returns explicitly:

- `ConfigContext.config` (read via `useConfig()`) — the editor **form schema** (`editorConfigData`). Its `config.fields` are the editor's own meta-fields like `label`, `handle`, `templatePath`.
- `EditorStateContext.values` (read via `useEditorState()`) — the **runtime field values**. `values['content']` is the array of user-defined sections / fields the user is currently authoring.

The two are routinely confused because both can be paraphrased as "the root config." When the consumer needs user-defined field handles (the *content* of the section / post-type being edited), read from `EditorStateContext.values['content']`. When the consumer needs the editor's own form fields (label, handle, template path), read from `useConfig().config.fields`.

Phrase examples to disambiguate in the touchpoint:

```markdown
> Read `useEditorState().values['content']` (NOT `useConfig().config.fields`) to derive
> the list of user-defined field handles. `useConfig()` returns the editor form schema,
> which lists editor meta-fields like `label`/`handle`/`templatePath` — not the user's
> section fields.
```

Reference: ifm-4-2 generator iter-1 wrote `MigrationPathField` against `useConfig()`, got editor meta-fields instead of the user's section fields, and had to rewrite the component entirely. ifm-4-review Recommendation 2.

### Playwright readiness-guard selector callout (T1 — ifm-4-review)

When the task includes a Playwright spec that targets a PHP-rendered admin page (i.e., the page is a PHP form whose React surface mounts inside it), the spec's readiness guard MUST NOT use a CSS selector like `button[type="submit"]`. WordPress's PHP admin forms render the submit button as `<input type="submit">`, not `<button type="submit">`. The CSS selector never matches and the spec hangs with `waitForSelector` timeouts that cost ~30 s per affected test.

Use `getByRole('button', { name: '<React-rendered label>' }).waitFor()` instead. The first React-rendered button to mount is a reliable signal that the React app has booted, AND it's typically a button the test will subsequently interact with (e.g., "Add entry" for repeater scenarios), so the readiness guard does double duty.

Example:

```typescript
// Wait for the React editor to mount before interacting with form fields.
await page.getByRole('button', { name: 'Add entry' }).waitFor()
```

Reference: ifm-4-2 generator iter-1 lost ~120 s of Playwright wall-clock (4 tests × 30 s) to this failure mode across one spec. ifm-4-review Recommendation 1.

### Two-branch wiring parity (general)

When a task adds an entry to one branch of an `editorConfigData`-style structure (or any other multi-branch config), the same entry MUST land in every parallel branch. The canonical example is `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`: the file has separate `editorConfigData` arrays for the section editor and the content-type editor. A migrations entry added only to one branch produces an asymmetric editor surface that passes unit tests (which typically exercise one branch at a time) but breaks the other editor at runtime.

State the parity invariant in the integration-sites file: "this entry MUST appear identically in both the section branch AND the content-type branch — same handle, same type, same fields array, same `showWhen` clause, same description."

Reference: ifm-1-4 codified the PHP-side discipline; ifm-4-2 transferred it cleanly to the React side. Both reviews held parity as a Critical-class invariant.

## Anti-Patterns

This file is NOT:

- A copy of the task prompt — that goes in the prompt or the task brief.
- A generic lesson — generic lessons live in `.context/praxis/lessons/` so they apply to all tasks.
- A plan-correction static context — that uses `templates/generator/architectural-decision-context.md`'s shape instead.

This file IS the concrete enumeration of every site a task must touch, with file:line precision and per-site failure-mode callouts.

## Example

The canonical worked example is `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-4-2/generator/integration-sites.md`. It enumerates:

- Five new-field-type touchpoints (FieldType union, SectionConfigField variant, EAGER_FIELD_COMPONENTS, ALL_KNOWN_FIELD_TYPES, schema regen).
- Two `AdminPages.php` `editorConfigData` branches (section + content-type), with the two-branch parity invariant stated.
- The wrapper-component bridging requirement (see `templates/generator/react-component.md` for the discipline).
